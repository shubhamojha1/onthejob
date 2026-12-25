package main

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"
)

func TestDecide(t *testing.T) {
	for _, c := range []struct {
		healthy, fixed, durable bool
		damage                  []string
		want                    string
	}{
		{true, true, true, nil, resolvedClean},
		{true, true, true, []string{"customer-jobs-lost"}, resolvedDamage},
		{true, true, false, nil, mitigatedOnly},
		{true, false, false, nil, mitigatedOnly},
		{false, true, true, nil, failed},
	} {
		if got := decide(c.healthy, c.fixed, c.durable, c.damage); got != c.want {
			t.Errorf("decide(%v, %v, %v, %v) = %s, want %s", c.healthy, c.fixed, c.durable, c.damage, got, c.want)
		}
	}
}

func TestCorrectDiagnosis(t *testing.T) {
	right := 0
	for _, component := range components {
		for _, class := range classes {
			if correct(component, class) {
				right++
				if component != "kube-proxy" {
					t.Errorf("%s %s should be wrong", component, class)
				}
			}
		}
	}
	if right != 2 {
		t.Errorf("%d answers are accepted, want 2", right)
	}
}

func TestMode(t *testing.T) {
	cmd := func(who string) event { return event{Actor: who, Type: "cmd"} }
	for want, events := range map[string][]event{
		"human": {cmd("human")},
		"agent": {{Actor: "system", Type: "start"}, cmd("agent"), {Actor: "agent", Type: "submit"}},
		"pair":  {cmd("agent"), cmd("human")},
	} {
		if got := mode(events); got != want {
			t.Errorf("mode = %s, want %s", got, want)
		}
	}
}

// The terminal delivers text in pieces of any size, so markers must be found wherever they are cut.
func TestMarksAreRemovedAtEveryCut(t *testing.T) {
	name := base64.StdEncoding.EncodeToString([]byte("kubectl get pods"))
	stream := "one \x1b[1mbold\x1b[0m " + markStart + "C;" + name + markEnd + "two \x1b]" + markStart + "D;7" + markEnd + "three"
	for size := 1; size <= len(stream); size++ {
		var out bytes.Buffer
		var seen []string
		m := &marks{out: &out, seen: func(kind, value string) { seen = append(seen, kind+value) }}
		for part := range slices.Chunk([]byte(stream), size) {
			if n, err := m.Write(part); err != nil || n != len(part) {
				t.Fatalf("Write = %d, %v", n, err)
			}
		}
		if out.String() != "one \x1b[1mbold\x1b[0m two \x1b]three" || !slices.Equal(seen, []string{"C" + name, "D7"}) {
			t.Fatalf("pieces of %d: %q %q", size, out.String(), seen)
		}
	}
}

func TestCastKeepsCharactersWhole(t *testing.T) {
	file, err := os.Create(filepath.Join(t.TempDir(), "run.cast"))
	if err != nil {
		t.Fatal(err)
	}
	c := &cast{started: time.Now(), file: file}
	want := "queue → 日本 ok"
	for i := range len(want) {
		c.Write([]byte{want[i]})
	}
	file.Close()
	b, _ := os.ReadFile(file.Name())
	got := ""
	for _, line := range strings.Split(strings.TrimSpace(string(b)), "\n") {
		var frame []any
		if err := json.Unmarshal([]byte(line), &frame); err != nil {
			t.Fatal(err)
		}
		got += frame[2].(string)
	}
	if got != want {
		t.Errorf("got %q, want %q", got, want)
	}
}

func TestShorten(t *testing.T) {
	long := "START" + strings.Repeat("é", maxOutput) + "END"
	got := shorten(long)
	if !strings.HasPrefix(got, "START") || !strings.HasSuffix(got, "END") || len(got) > maxOutput+100 {
		t.Errorf("kept %d bytes", len(got))
	}
	if shorten("short") != "short" {
		t.Error("short output was changed")
	}
}

func TestMCP(t *testing.T) {
	in := strings.Join([]string{
		`{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":"2025-06-18","clientInfo":{"name":"test"}}}`,
		`{"jsonrpc":"2.0","method":"notifications/initialized"}`,
		`{"jsonrpc":"2.0","id":1,"method":"tools/list"}`,
		`{"jsonrpc":"2.0","id":"a","method":"tools/call","params":{"name":"nope","arguments":{}}}`,
		`{"jsonrpc":"2.0","id":3,"method":"resources/list"}`,
		`not json`,
	}, "\n")
	var out bytes.Buffer
	if err := serveMCP(strings.NewReader(in), &out); err != nil {
		t.Fatal(err)
	}
	replies := map[string]map[string]any{}
	for _, line := range strings.Split(strings.TrimSpace(out.String()), "\n") {
		var r map[string]any
		if err := json.Unmarshal([]byte(line), &r); err != nil {
			t.Fatalf("%q: %v", line, err)
		}
		replies[fmt.Sprint(r["id"])] = r
	}
	if len(replies) != 5 {
		t.Fatalf("got %d replies, want 5 (a notification gets none): %s", len(replies), out.String())
	}
	if v := replies["0"]["result"].(map[string]any)["protocolVersion"]; v != "2025-06-18" {
		t.Errorf("protocolVersion = %v", v)
	}
	if n := len(replies["1"]["result"].(map[string]any)["tools"].([]any)); n != 4 {
		t.Errorf("%d tools", n)
	}
	if replies["a"]["result"].(map[string]any)["isError"] != true {
		t.Error("an unknown tool must be an error")
	}
	if replies["3"]["error"] == nil || replies["<nil>"]["error"] == nil {
		t.Error("unknown methods and broken JSON must be errors")
	}
}

// Nothing a player or agent can read before the end may give the answer away.
func TestNoSpoilers(t *testing.T) {
	list, _ := json.Marshal(tools())
	seen := map[string]string{"tools": string(list), "ticket": text("ticket.md"), "prompt": text("prompt.txt"), "world": text("world.yaml")}
	files, _ := filepath.Glob("../jumpbox/*")
	if len(files) < 6 {
		t.Fatalf("found only %d jumpbox files", len(files))
	}
	for _, f := range files {
		b, _ := os.ReadFile(f)
		seen[f] = string(b)
	}
	b, err := os.ReadFile("../app/main.go")
	if err != nil {
		t.Fatal(err)
	}
	seen["app"] = string(b)
	for where, content := range seen {
		for _, secret := range []string{"KUBE-EXT", "CircleCI", "circleci", "iptables", "leftover chain"} {
			if strings.Contains(content, secret) {
				t.Errorf("%s mentions %q", where, secret)
			}
		}
	}
}
