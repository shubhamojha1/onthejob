package main

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os/exec"
	"slices"
	"strings"
	"sync"
	"time"
)

const (
	// Some agents drop a tool call after a minute, so no call takes longer than this.
	maxCallSeconds     = 50
	defaultCallSeconds = 30
	maxOutput          = 16 * 1024
)

type rpcRequest struct {
	ID     json.RawMessage `json:"id"`
	Method string          `json:"method"`
	Params json.RawMessage `json:"params"`
}

type schema = map[string]any

func tool(name, description string, properties schema, required ...string) schema {
	if properties == nil {
		properties = schema{}
	}
	if required == nil {
		required = []string{}
	}
	return schema{"name": name, "description": description,
		"inputSchema": schema{"type": "object", "properties": properties, "required": required, "additionalProperties": false}}
}

func tools() []schema {
	return []schema{
		tool("ticket", "Read the ticket for the current outage. Start here.", nil),
		tool("shell", "Run a bash command on the jumpbox as the on-call engineer. kubectl, node-shell NODE COMMAND, cloud reboot NODE, dash, curl, dig and jq are installed. Set host to a node's name to run the command there as root instead. Each call is a new shell, and long output is cut in the middle.",
			schema{
				"cmd":       schema{"type": "string", "description": "The command to run"},
				"host":      schema{"type": "string", "enum": append([]string{"jumpbox"}, nodes...), "description": "Where to run it. The default is jumpbox."},
				"timeout_s": schema{"type": "integer", "minimum": 1, "maximum": maxCallSeconds, "description": fmt.Sprintf("Stop the command after this many seconds. The default is %d.", defaultCallSeconds)},
			}, "cmd"),
		tool("diagnose", "Say which component is at fault and how it failed. Tells you whether you are right. Wrong answers are counted.",
			schema{
				"component":     schema{"type": "string", "enum": components},
				"failure_class": schema{"type": "string", "enum": classes},
			}, "component", "failure_class"),
		tool("submit", "Say the outage is fixed for good. This ends the run, so check your fix first. The checks can take a few minutes: if the reply says they are still running, call submit again.", nil),
	}
}

// serveMCP speaks the Model Context Protocol over standard input and output.
func serveMCP(in io.Reader, out io.Writer) error {
	var mu sync.Mutex
	encoder := json.NewEncoder(out)
	encoder.SetEscapeHTML(false)
	reply := func(id json.RawMessage, key string, value any) {
		mu.Lock()
		defer mu.Unlock()
		encoder.Encode(schema{"jsonrpc": "2.0", "id": id, key: value})
	}
	var calls sync.WaitGroup
	defer calls.Wait()

	lines := bufio.NewReader(in)
	for {
		line, err := lines.ReadBytes('\n')
		if len(strings.TrimSpace(string(line))) > 0 {
			var req rpcRequest
			if json.Unmarshal(line, &req) != nil {
				reply(json.RawMessage("null"), "error", schema{"code": -32700, "message": "not valid JSON"})
			} else if len(req.ID) > 0 { // messages without an id expect no answer
				switch req.Method {
				case "initialize":
					reply(req.ID, "result", initialize(req.Params))
				case "ping":
					reply(req.ID, "result", schema{})
				case "tools/list":
					reply(req.ID, "result", schema{"tools": tools()})
				case "tools/call":
					calls.Add(1)
					go func() {
						defer calls.Done()
						text, err := callTool(req.Params)
						if err != nil {
							text = err.Error()
						}
						reply(req.ID, "result", schema{"content": []schema{{"type": "text", "text": text}}, "isError": err != nil})
					}()
				default:
					reply(req.ID, "error", schema{"code": -32601, "message": "unknown method " + req.Method})
				}
			}
		}
		if err == io.EOF {
			return nil
		} else if err != nil {
			return err
		}
	}
}

func initialize(params json.RawMessage) schema {
	var p struct {
		ProtocolVersion string
		ClientInfo      struct{ Name string }
	}
	json.Unmarshal(params, &p)
	known := []string{"2024-11-05", "2025-03-26", "2025-06-18"}
	if !slices.Contains(known, p.ProtocolVersion) {
		p.ProtocolVersion = known[len(known)-1]
	}
	postEvent(event{Actor: "agent", Type: "agent", Detail: p.ClientInfo.Name})
	return schema{
		"protocolVersion": p.ProtocolVersion,
		"capabilities":    schema{"tools": schema{}},
		"serverInfo":      schema{"name": "systemsfailed", "version": version},
		"instructions":    text("prompt.txt"),
	}
}

func callTool(params json.RawMessage) (string, error) {
	var call struct {
		Name      string
		Arguments struct {
			Cmd          string
			Host         string
			TimeoutS     int    `json:"timeout_s"`
			Component    string `json:"component"`
			FailureClass string `json:"failure_class"`
		}
	}
	if err := json.Unmarshal(params, &call); err != nil {
		return "", fmt.Errorf("wrong arguments: %w", err)
	}
	a := call.Arguments
	switch call.Name {
	case "ticket":
		return apiText("GET", "/ticket")
	case "shell":
		return agentShell(a.Cmd, a.Host, a.TimeoutS)
	case "diagnose":
		return apiText("POST", diagnosePath(a.Component, a.FailureClass))
	case "submit":
		return apiText("POST", fmt.Sprintf("/submit?wait=%d", maxCallSeconds-5))
	}
	return "", fmt.Errorf("there is no tool called %q", call.Name)
}

func apiText(method, path string) (string, error) {
	body, code, err := callAPI(method, path, "agent")
	if err == nil && code >= 400 {
		err = errors.New(strings.TrimSpace(body))
	}
	return strings.TrimSpace(body), err
}

func agentShell(command, host string, seconds int) (string, error) {
	if strings.TrimSpace(command) == "" {
		return "", errors.New("cmd is empty")
	}
	if host == "" {
		host = "jumpbox"
	}
	if host != "jumpbox" && !slices.Contains(nodes, host) {
		return "", fmt.Errorf("there is no host called %q. Hosts: jumpbox, %s", host, strings.Join(nodes, ", "))
	}
	if seconds <= 0 {
		seconds = defaultCallSeconds
	}
	seconds = min(seconds, maxCallSeconds)

	args := []string{"exec", "-e", "SF_ACTOR=agent", jumpboxName, "timeout", "-k", "2", fmt.Sprint(seconds)}
	if host == "jumpbox" {
		args = append(args, "bash", "-c", command)
	} else {
		args = append(args, "node-shell", host, command)
	}
	recording, err := openCast()
	if err != nil {
		return "", err
	}
	defer recording.file.Close()
	ctx, cancel := context.WithTimeout(context.Background(), time.Duration(seconds+5)*time.Second)
	defer cancel()
	began := time.Now()
	postEvent(event{Actor: "agent", Type: "cmd", Host: host, Cmd: command})
	fmt.Fprintf(recording, "agent@%s$ %s\r\n", host, strings.ReplaceAll(command, "\n", "\r\n"))

	raw, err := exec.CommandContext(ctx, "docker", args...).CombinedOutput()
	exit := 0
	var stopped *exec.ExitError
	if errors.As(err, &stopped) {
		exit = stopped.ExitCode()
	} else if err != nil {
		return "", err
	}
	output := strings.ToValidUTF8(string(raw), "?")
	fmt.Fprint(recording, strings.ReplaceAll(output, "\n", "\r\n"))
	postEvent(event{Actor: "agent", Type: "cmd_end", Host: host, Cmd: command, Exit: &exit, Dur: round(time.Since(began)), Bytes: len(raw)})

	note := fmt.Sprintf("exit code %d", exit)
	if exit == 124 || exit == 137 || exit == -1 {
		note += fmt.Sprintf(" (stopped after %d seconds)", seconds)
	}
	return shorten(output) + "\n[" + note + "]", nil
}

// shorten keeps the start and the end, where the useful lines usually are.
func shorten(s string) string {
	if len(s) <= maxOutput {
		return s
	}
	half := maxOutput / 2
	return strings.ToValidUTF8(s[:half], "") + fmt.Sprintf("\n[... %d bytes cut ...]\n", len(s)-2*half) + strings.ToValidUTF8(s[len(s)-half:], "")
}
