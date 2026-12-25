// A small CI service. One binary, one role per deployment:
//
//	web         accepts jobs from customers and reports their status
//	dispatcher  takes queued jobs, fetches their secrets, hands them to a runner
//	contexts    stores job secrets
//	runner      runs jobs
package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/gomodule/redigo/redis"
)

const (
	workers      = 6
	callTimeout  = 2 * time.Second
	stuckAfter   = 20 * time.Second
	retryBackoff = time.Second
)

var pool = &redis.Pool{
	MaxIdle: workers,
	Dial: func() (redis.Conn, error) {
		return redis.Dial("tcp", "redis:6379",
			redis.DialConnectTimeout(callTimeout), redis.DialReadTimeout(10*time.Second), redis.DialWriteTimeout(callTimeout))
	},
	TestOnBorrow: func(c redis.Conn, idleSince time.Time) error {
		if time.Since(idleSince) < 5*time.Second {
			return nil
		}
		_, err := c.Do("PING")
		return err
	},
}

func do(cmd string, args ...any) (any, error) {
	c := pool.Get()
	defer c.Close()
	return c.Do(cmd, args...)
}

// Every call opens a new connection, so it always follows the current service routing.
var client = &http.Client{Timeout: callTimeout, Transport: &http.Transport{DisableKeepAlives: true}}

func call(url string) error {
	resp, err := client.Get(url)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	io.Copy(io.Discard, resp.Body)
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("%s: %s", url, resp.Status)
	}
	return nil
}

func main() {
	if len(os.Args) < 2 {
		log.Fatal("usage: app web|dispatcher|contexts|runner")
	}
	log.SetFlags(log.LstdFlags | log.LUTC)
	http.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, "ok") })
	switch role := os.Args[1]; role {
	case "web":
		http.HandleFunc("/jobs", createJob)
		http.HandleFunc("/jobs/", showJob)
		http.HandleFunc("/stats", stats)
	case "dispatcher":
		for range workers {
			go dispatch()
		}
		go requeueStuck()
	case "contexts":
		http.HandleFunc("/contexts/default", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, `{"DEPLOY_ENV":"production"}`) })
	case "runner":
		http.HandleFunc("/run", func(w http.ResponseWriter, _ *http.Request) {
			time.Sleep(150 * time.Millisecond)
			fmt.Fprintln(w, "finished")
		})
	default:
		log.Fatalf("unknown role %q", role)
	}
	log.Printf("level=info msg=started role=%s", os.Args[1])
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func fail(w http.ResponseWriter, err error) {
	log.Printf("level=error msg=%q err=%q", "request failed", err)
	http.Error(w, err.Error(), http.StatusServiceUnavailable)
}

func createJob(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "use POST", http.StatusMethodNotAllowed)
		return
	}
	// One script, so a job is either fully accepted or not accepted at all.
	id, err := redis.Int(do("EVAL", `
		local id = redis.call('INCR', 'jobs:accepted')
		redis.call('HSET', 'job:' .. id, 'state', 'queued')
		redis.call('RPUSH', 'queue', id)
		return id`, 0))
	if err != nil {
		fail(w, err)
		return
	}
	w.WriteHeader(http.StatusAccepted)
	json.NewEncoder(w).Encode(map[string]any{"id": id, "state": "queued"})
}

func showJob(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.URL.Path[len("/jobs/"):])
	if err != nil {
		http.NotFound(w, r)
		return
	}
	state, err := redis.String(do("HGET", fmt.Sprintf("job:%d", id), "state"))
	if err == redis.ErrNil {
		http.NotFound(w, r)
		return
	} else if err != nil {
		fail(w, err)
		return
	}
	json.NewEncoder(w).Encode(map[string]any{"id": id, "state": state})
}

func stats(w http.ResponseWriter, _ *http.Request) {
	v, err := redis.Ints(do("EVAL", `return {
		tonumber(redis.call('GET', 'jobs:accepted') or 0), tonumber(redis.call('GET', 'jobs:finished') or 0),
		redis.call('LLEN', 'queue'), redis.call('LLEN', 'processing')}`, 0))
	if err != nil {
		fail(w, err)
		return
	}
	json.NewEncoder(w).Encode(map[string]int{"accepted": v[0], "finished": v[1], "queued": v[2], "starting": v[3]})
}

func dispatch() {
	for {
		id, err := redis.String(do("BLMOVE", "queue", "processing", "LEFT", "RIGHT", 5))
		if err == redis.ErrNil {
			continue
		} else if err != nil {
			log.Printf("level=error msg=%q err=%q", "cannot read queue", err)
			time.Sleep(retryBackoff)
			continue
		}
		// A job can be queued twice after a rescue. Never run a finished one again.
		if fresh, err := redis.Int(do("EVAL", `
			if redis.call('HGET', 'job:' .. ARGV[1], 'state') == 'finished' then
				redis.call('LREM', 'processing', 1, ARGV[1])
				return 0
			end
			redis.call('HSET', 'job:' .. ARGV[1], 'state', 'starting', 'since', ARGV[2])
			return 1`, 0, id, time.Now().Unix())); err != nil || fresh == 0 {
			continue
		}
		if err := start(id); err != nil {
			log.Printf("level=error msg=%q job=%s err=%q", "could not start job, will retry", id, err)
			requeue(id)
			time.Sleep(retryBackoff)
		}
	}
}

func start(id string) error {
	if err := call("http://contexts/contexts/default"); err != nil {
		return err
	}
	if err := call("http://runner/run?job=" + id); err != nil {
		return err
	}
	_, err := do("EVAL", `
		redis.call('LREM', 'processing', 1, ARGV[1])
		if redis.call('HGET', 'job:' .. ARGV[1], 'state') ~= 'finished' then
			redis.call('HSET', 'job:' .. ARGV[1], 'state', 'finished')
			redis.call('INCR', 'jobs:finished')
		end`, 0, id)
	return err
}

// requeue puts a job back at the front, so jobs keep their order.
func requeue(id string) {
	do("EVAL", `
		if redis.call('LREM', 'processing', 1, ARGV[1]) == 1 then
			redis.call('HSET', 'job:' .. ARGV[1], 'state', 'queued')
			redis.call('LPUSH', 'queue', ARGV[1])
		end`, 0, id)
}

// requeueStuck rescues jobs whose dispatcher was stopped while it held them.
func requeueStuck() {
	for range time.Tick(5 * time.Second) {
		ids, _ := redis.Strings(do("LRANGE", "processing", 0, -1))
		for _, id := range ids {
			do("HSETNX", "job:"+id, "since", time.Now().Unix())
			since, err := redis.Int64(do("HGET", "job:"+id, "since"))
			if err == nil && time.Since(time.Unix(since, 0)) > stuckAfter {
				requeue(id)
			}
		}
	}
}
