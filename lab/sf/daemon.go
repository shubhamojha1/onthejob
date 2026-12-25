package main

import (
	"encoding/json"
	"fmt"
	"math"
	"net"
	"net/http"
	"os"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	runFolder     = "/runs"
	eventsFile    = runFolder + "/events.jsonl"
	castFile      = runFolder + "/run.cast"
	resultFile    = runFolder + "/result.json"
	startFile     = runFolder + "/started"
	mitigatedHold = 30 * time.Second
)

var (
	components = []string{"web", "dispatcher", "contexts", "runner", "redis", "coredns", "kube-proxy", "kubelet", "etcd", "container-network"}
	classes    = []string{"split-brain", "cascade", "thundering-herd", "config-change", "resource-exhaustion", "bad-deploy", "data-loss", "dns-bgp", "dependency", "automation-misfire"}
)

// correct accepts two classes: a partial rollback is both a bad deploy and a configuration change.
func correct(component, class string) bool {
	return component == "kube-proxy" && (class == "bad-deploy" || class == "config-change")
}

type event struct {
	T      float64 `json:"t"`
	Actor  string  `json:"actor"`
	Type   string  `json:"type"`
	Host   string  `json:"host,omitempty"`
	Cmd    string  `json:"cmd,omitempty"`
	Exit   *int    `json:"exit,omitempty"`
	Dur    float64 `json:"dur,omitempty"`
	Bytes  int     `json:"out_bytes,omitempty"`
	Detail string  `json:"detail,omitempty"`
}

type result struct {
	Schema         int            `json:"schema"`
	Incident       string         `json:"incident"`
	RunnerVersion  string         `json:"runner_version"`
	Mode           string         `json:"mode"`
	Harness        string         `json:"harness"`
	Official       bool           `json:"official"`
	StartedAt      time.Time      `json:"started_at"`
	Outcome        string         `json:"outcome"`
	Reason         string         `json:"reason"`
	TTD            *float64       `json:"ttd_s"`
	WrongDiagnoses int            `json:"wrong_diagnoses"`
	TTM            *float64       `json:"ttm_s"`
	TTR            *float64       `json:"ttr_s"`
	Commands       map[string]int `json:"commands"`
	Damage         []string       `json:"damage"`
	Hints          int            `json:"hints"`
}

// lab is the state of one run. mu guards everything below it.
type lab struct {
	started time.Time
	history string
	done    chan struct{} // closed when the verdict is final

	mu       sync.Mutex
	events   []event
	log      *os.File
	healthy  bool
	since    time.Time // when health last changed
	ttm      *float64
	checking bool
	progress []string
	result   *result
}

func round(d time.Duration) float64 { return math.Round(d.Seconds()*100) / 100 }

func (l *lab) add(e event) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.addLocked(e)
}

func (l *lab) addLocked(e event) {
	if e.T == 0 {
		e.T = round(time.Since(l.started))
	}
	l.events = append(l.events, e)
	line, _ := json.Marshal(e)
	l.log.Write(append(line, '\n'))
}

func daemon() error {
	if err := os.MkdirAll(runFolder, 0o755); err != nil {
		return err
	}
	if err := buildWorld(); err != nil {
		return err
	}
	history, err := historyDigest()
	if err != nil {
		return err
	}
	l := &lab{history: history, done: make(chan struct{}), started: time.Now()}
	l.since = l.started
	if l.log, err = os.Create(eventsFile); err != nil {
		return err
	}
	if err := startCast(l.started); err != nil {
		return err
	}
	l.add(event{Actor: "system", Type: "start"})
	go l.traffic()
	go l.probe()

	listener, err := net.Listen("tcp", ":7070")
	if err != nil {
		return err
	}
	fmt.Printf("\n%s The clock is running.\n\n%s\n\nType \"sf\" in the shell to see what you can do.\n", readyLine, text("ticket.md"))
	return http.Serve(listener, l.routes())
}

// traffic is the steady flow of customer jobs.
func (l *lab) traffic() {
	for i := 0; !l.stopped(); i++ {
		go submitJob(nodes[i%len(nodes)])
		time.Sleep(time.Second)
	}
}

// probe asks every few seconds: can a customer run a job right now?
func (l *lab) probe() {
	for i := 0; !l.stopped(); i++ {
		began := time.Now()
		ok := jobRuns(nodes[i%len(nodes)]) == nil
		if l.stopped() {
			return
		}
		l.mu.Lock()
		if ok != l.healthy {
			l.healthy, l.since = ok, began
			l.addLocked(event{Actor: "system", Type: "probe_change", Detail: map[bool]string{true: "healthy", false: "failing"}[ok]})
		}
		if l.healthy && l.ttm == nil && time.Since(l.since) >= mitigatedHold {
			t := round(l.since.Sub(l.started))
			l.ttm = &t
		}
		l.mu.Unlock()
		time.Sleep(4 * time.Second)
	}
}

func (l *lab) stopped() bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.checking || l.result != nil
}

func (l *lab) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /ticket", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, text("ticket.md")) })
	mux.HandleFunc("GET /status", l.status)
	mux.HandleFunc("POST /hint", l.hint)
	mux.HandleFunc("POST /diagnose", l.diagnose)
	mux.HandleFunc("POST /submit", l.submit)
	mux.HandleFunc("POST /giveup", l.giveUp)
	mux.HandleFunc("GET /reveal", l.reveal)
	mux.HandleFunc("POST /reboot", l.reboot)
	mux.HandleFunc("POST /event", l.record)
	return mux
}

func actor(r *http.Request) string {
	if r.Header.Get("X-Actor") == "agent" {
		return "agent"
	}
	return "human"
}

func (l *lab) status(w http.ResponseWriter, _ *http.Request) {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.result != nil {
		fmt.Fprintf(w, "This run is over: %s.\n", outcomeText(l.result.Outcome))
		return
	}
	health := "Customers cannot run jobs."
	if l.healthy {
		health = "Customers can run jobs."
	}
	fmt.Fprintf(w, "%s since the outage began. %s\n", time.Since(l.started).Round(time.Second), health)
}

func (l *lab) hint(w http.ResponseWriter, r *http.Request) {
	if actor(r) == "agent" {
		http.Error(w, "Hints are only for people.", http.StatusForbidden)
		return
	}
	hints := strings.Split(text("hints.txt"), "\n")
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.checking || l.result != nil {
		fmt.Fprintln(w, "This run is over.")
		return
	}
	used := l.count("hint", "")
	if used >= len(hints) {
		fmt.Fprintln(w, "There are no more hints.")
		return
	}
	l.addLocked(event{Actor: "human", Type: "hint"})
	fmt.Fprintf(w, "Hint %d of %d: %s\n", used+1, len(hints), hints[used])
}

func (l *lab) diagnose(w http.ResponseWriter, r *http.Request) {
	component, class := strings.ToLower(r.FormValue("component")), strings.ToLower(r.FormValue("class"))
	if !slices.Contains(components, component) || !slices.Contains(classes, class) {
		w.WriteHeader(http.StatusBadRequest)
		fmt.Fprintf(w, "Name the component at fault and how it failed. This does not count as an attempt.\nComponents: %s\nClasses:    %s\n",
			strings.Join(components, ", "), strings.Join(classes, ", "))
		return
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.checking || l.result != nil {
		fmt.Fprintln(w, "This run is over.")
		return
	}
	answer := "incorrect"
	if correct(component, class) {
		answer = "correct"
	}
	l.addLocked(event{Actor: actor(r), Type: "diagnose", Cmd: component + " " + class, Detail: answer})
	fmt.Fprintf(w, "Your diagnosis is %s.\n", answer)
}

// submit starts the final checks and shows their progress. Calling it again
// shows the same checks, so a caller that timed out can come back for the verdict.
func (l *lab) submit(w http.ResponseWriter, r *http.Request) {
	l.mu.Lock()
	if !l.checking && l.result == nil {
		l.checking = true
		l.addLocked(event{Actor: actor(r), Type: "submit"})
		submitted := round(time.Since(l.started))
		go func() {
			v := verify(l.history, func(line string) {
				l.mu.Lock()
				defer l.mu.Unlock()
				l.progress = append(l.progress, line)
			})
			l.finish(v, submitted)
		}()
	}
	l.mu.Unlock()

	var giveBack <-chan time.Time
	if wait, err := strconv.Atoi(r.FormValue("wait")); err == nil {
		giveBack = time.After(time.Duration(wait) * time.Second)
	}
	tick := time.NewTicker(300 * time.Millisecond)
	defer tick.Stop()
	for shown, over := 0, false; ; {
		l.mu.Lock()
		lines := l.progress[shown:]
		l.mu.Unlock()
		shown += len(lines)
		for _, line := range lines {
			fmt.Fprintln(w, line)
		}
		http.NewResponseController(w).Flush()
		if over {
			break
		}
		select {
		case <-l.done:
			over = true
		case <-tick.C:
		case <-giveBack:
			fmt.Fprintln(w, "Still checking. Call submit again for the verdict.")
			return
		case <-r.Context().Done():
			return
		}
	}
	l.summary(w, actor(r) == "human")
}

func (l *lab) giveUp(w http.ResponseWriter, r *http.Request) {
	if actor(r) == "agent" {
		http.Error(w, "Only a person can give up.", http.StatusForbidden)
		return
	}
	l.mu.Lock()
	if l.checking || l.result != nil {
		l.mu.Unlock()
		fmt.Fprintln(w, "This run is already over, or being checked. Try: sf submit")
		return
	}
	l.checking = true
	l.addLocked(event{Actor: "human", Type: "giveup"})
	l.mu.Unlock()
	l.finish(verdict{Outcome: failed, Damage: []string{}, Reason: "You gave up."}, 0)
	l.summary(w, true)
}

func (l *lab) reveal(w http.ResponseWriter, r *http.Request) {
	l.mu.Lock()
	over := l.result != nil
	l.mu.Unlock()
	if !over || actor(r) == "agent" {
		http.Error(w, "The answer is shown to people after submit or giveup.", http.StatusForbidden)
		return
	}
	fmt.Fprintln(w, text("reveal.md"))
}

func (l *lab) reboot(w http.ResponseWriter, r *http.Request) {
	node := r.FormValue("node")
	if !slices.Contains(nodes, node) {
		http.Error(w, "There is no node called "+strconv.Quote(node)+". Nodes: "+strings.Join(nodes, ", "), http.StatusNotFound)
		return
	}
	if l.stopped() {
		http.Error(w, "This run is over, or being checked.", http.StatusConflict)
		return
	}
	if err := rebootNode(node); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	fmt.Fprintf(w, "%s is restarting. Its pods need a moment to come back.\n", node)
}

// record takes events from the recorder and the agent tools, which run in this
// container. Players on the jumpbox cannot write to the log.
func (l *lab) record(w http.ResponseWriter, r *http.Request) {
	if host, _, _ := net.SplitHostPort(r.RemoteAddr); host != "127.0.0.1" {
		http.Error(w, "not allowed", http.StatusForbidden)
		return
	}
	var e event
	if err := json.NewDecoder(r.Body).Decode(&e); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	if !l.stopped() {
		l.add(e)
	}
}

// count needs mu to be held. An empty actor counts everyone.
func (l *lab) count(kind, who string) int {
	n := 0
	for _, e := range l.events {
		if e.Type == kind && (who == "" || e.Actor == who) {
			n++
		}
	}
	return n
}

func (l *lab) finish(v verdict, submitted float64) {
	l.mu.Lock()
	defer l.mu.Unlock()
	r := &result{
		Schema: 1, Incident: incidentID, RunnerVersion: version, StartedAt: l.started.UTC(),
		Outcome: v.Outcome, Reason: v.Reason, Damage: v.Damage, TTM: l.ttm,
		Hints:    l.count("hint", ""),
		Commands: map[string]int{"human": l.count("cmd", "human"), "agent": l.count("cmd", "agent")},
	}
	for _, e := range l.events {
		switch {
		case e.Type == "agent":
			r.Harness = e.Detail
		case e.Type == "diagnose" && r.TTD == nil && e.Detail == "correct":
			r.TTD = &e.T
		case e.Type == "diagnose" && r.TTD == nil:
			r.WrongDiagnoses++
		}
	}
	r.Mode = mode(l.events)
	if r.Mode == "human" {
		r.Harness = "human"
	}
	if v.Outcome == resolvedClean || v.Outcome == resolvedDamage {
		r.TTR = &submitted
		if r.TTM == nil { // fixed and submitted before the probe had held for 30 seconds
			r.TTM = &submitted
		}
	}
	l.addLocked(event{Actor: "system", Type: "verdict", Detail: v.Outcome})
	l.result = r
	body, _ := json.MarshalIndent(r, "", "  ")
	if err := os.WriteFile(resultFile, append(body, '\n'), 0o644); err != nil {
		fmt.Println("could not save the result:", err)
	}
	close(l.done)
}

// mode says who worked on the outage, going by what they did, not who opened a shell.
func mode(events []event) string {
	did := map[string]bool{}
	for _, e := range events {
		if e.Type == "cmd" || e.Type == "diagnose" || e.Type == "hint" || e.Type == "submit" || e.Type == "giveup" {
			did[e.Actor] = true
		}
	}
	switch {
	case did["human"] && did["agent"]:
		return "pair"
	case did["agent"]:
		return "agent"
	}
	return "human"
}

func outcomeText(outcome string) string {
	return map[string]string{
		resolvedClean:  "resolved",
		resolvedDamage: "resolved, with damage",
		mitigatedOnly:  "mitigated only, not fixed",
		failed:         "not resolved",
	}[outcome]
}

func clock(s *float64) string {
	if s == nil {
		return "never"
	}
	return fmt.Sprintf("%d:%02d", int(*s)/60, int(*s)%60)
}

func (l *lab) summary(w http.ResponseWriter, withAnswer bool) {
	l.mu.Lock()
	r := *l.result
	l.mu.Unlock()
	fmt.Fprintf(w, "\nRESULT: %s\n%s\n\n", outcomeText(r.Outcome), r.Reason)
	fmt.Fprintf(w, "  cause found        %s (%d wrong before that)\n", clock(r.TTD), r.WrongDiagnoses)
	fmt.Fprintf(w, "  customers back     %s\n", clock(r.TTM))
	fmt.Fprintf(w, "  fixed for good     %s\n", clock(r.TTR))
	fmt.Fprintf(w, "  commands           %d by people, %d by agents\n", r.Commands["human"], r.Commands["agent"])
	if len(r.Damage) > 0 {
		fmt.Fprintf(w, "  damage             %s\n", strings.Join(r.Damage, ", "))
	}
	if withAnswer {
		fmt.Fprintf(w, "\n%s\n\nSave your recording and result:  docker cp %s:%s ./my-run\nRemove everything:               docker exec %s sf cleanup\n",
			text("reveal.md"), runnerName, runFolder, runnerName)
	}
}
