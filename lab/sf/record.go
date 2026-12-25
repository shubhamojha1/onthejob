package main

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"strconv"
	"strings"
	"syscall"
	"time"
	"unicode/utf8"

	"github.com/creack/pty"
	"golang.org/x/term"
)

func isTerminal() bool { return term.IsTerminal(int(os.Stdin.Fd())) }

func startCast(started time.Time) error {
	header := fmt.Sprintf(`{"version":2,"width":120,"height":32,"timestamp":%d,"title":"%s"}`+"\n", started.Unix(), incidentID)
	if err := os.WriteFile(castFile, []byte(header), 0o644); err != nil {
		return err
	}
	return os.WriteFile(startFile, []byte(strconv.FormatInt(started.UnixNano(), 10)), 0o644)
}

// cast adds output to the recording, in asciinema's format.
type cast struct {
	started time.Time
	file    *os.File
	rest    []byte // the start of a character whose other bytes have not arrived yet
}

func openCast() (*cast, error) {
	b, err := os.ReadFile(startFile)
	if err != nil {
		return nil, fmt.Errorf("no outage is running. Start one first")
	}
	nanos, err := strconv.ParseInt(string(b), 10, 64)
	if err != nil {
		return nil, err
	}
	file, err := os.OpenFile(castFile, os.O_APPEND|os.O_WRONLY, 0o644)
	return &cast{started: time.Unix(0, nanos), file: file}, err
}

func (c *cast) Write(p []byte) (int, error) {
	data := append(c.rest, p...)
	end := len(data)
	for back := 1; back < utf8.UTFMax && back <= len(data); back++ {
		if i := len(data) - back; utf8.RuneStart(data[i]) {
			if !utf8.FullRune(data[i:]) {
				end = i
			}
			break
		}
	}
	c.rest = append([]byte(nil), data[end:]...)
	if end > 0 {
		line, _ := json.Marshal([]any{round(time.Since(c.started)), "o", string(data[:end])})
		c.file.Write(append(line, '\n'))
	}
	return len(p), nil
}

func postEvent(e event) {
	body, _ := json.Marshal(e)
	if resp, err := http.Post(localAPI+"/event", "application/json", bytes.NewReader(body)); err == nil {
		resp.Body.Close()
	}
}

// The shell's settings print these around every command. They never reach the screen.
const (
	markStart = "\x1b]7770;"
	markEnd   = "\x07"
)

// marks removes the markers from a stream and reports what they say.
type marks struct {
	out  io.Writer
	seen func(kind, value string)
	hold []byte // a marker that has not fully arrived
}

func (m *marks) Write(p []byte) (int, error) {
	data := append(m.hold, p...)
	m.hold = nil
	for len(data) > 0 {
		i := bytes.Index(data, []byte(markStart))
		if i < 0 {
			keep := partial(data)
			m.hold = append([]byte(nil), data[len(data)-keep:]...)
			_, err := m.out.Write(data[:len(data)-keep])
			return len(p), err
		}
		if i > 0 {
			if _, err := m.out.Write(data[:i]); err != nil {
				return len(p), err
			}
		}
		data = data[i:]
		j := bytes.Index(data, []byte(markEnd))
		if j < 0 {
			m.hold = append([]byte(nil), data...)
			return len(p), nil
		}
		kind, value, _ := strings.Cut(string(data[len(markStart):j]), ";")
		m.seen(kind, value)
		data = data[j+len(markEnd):]
	}
	return len(p), nil
}

// partial returns how many bytes at the end of data could be the start of a marker.
func partial(data []byte) int {
	for n := min(len(markStart)-1, len(data)); n > 0; n-- {
		if bytes.HasSuffix(data, []byte(markStart[:n])) {
			return n
		}
	}
	return 0
}

// shell opens the player's shell on the jumpbox and records it. The recording is
// made here, outside the jumpbox, so a player cannot change it.
func shell() error {
	if !isTerminal() {
		return fmt.Errorf("this needs a terminal: docker exec -it %s sf shell", runnerName)
	}
	recording, err := openCast()
	if err != nil {
		return err
	}
	cmd := exec.Command("docker", "exec", "-it", "-e", "TERM=xterm-256color", jumpboxName, "bash", "--rcfile", "/etc/sf/bashrc")
	screen, err := pty.Start(cmd)
	if err != nil {
		return err
	}
	defer screen.Close()

	resize := make(chan os.Signal, 1)
	signal.Notify(resize, syscall.SIGWINCH)
	go func() {
		for range resize {
			pty.InheritSize(os.Stdin, screen)
		}
	}()
	resize <- syscall.SIGWINCH

	before, err := term.MakeRaw(int(os.Stdin.Fd()))
	if err != nil {
		return err
	}
	defer term.Restore(int(os.Stdin.Fd()), before)
	go io.Copy(screen, os.Stdin)

	var running string
	var began time.Time
	filter := &marks{out: io.MultiWriter(os.Stdout, recording), seen: func(kind, value string) {
		switch {
		case kind == "C":
			b, _ := base64.StdEncoding.DecodeString(value)
			running, began = strings.TrimSpace(string(b)), time.Now()
			// Commands are logged when they start, so ones still running at submit are counted.
			if running != "" {
				postEvent(event{Actor: "human", Type: "cmd", Host: "jumpbox", Cmd: running})
			}
		case kind == "D" && running != "":
			exit, _ := strconv.Atoi(value)
			postEvent(event{Actor: "human", Type: "cmd_end", Host: "jumpbox", Cmd: running, Exit: &exit, Dur: round(time.Since(began))})
			running = ""
		}
	}}
	io.Copy(filter, screen) // ends when the shell closes
	return nil
}
