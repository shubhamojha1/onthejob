// sf runs one rebuilt outage: it builds the broken cluster, records what people
// and AI agents do to it, and checks whether they really fixed it.
package main

import (
	"bufio"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"strings"
	"time"
)

const (
	incidentID    = "SF-001"
	version       = "0.1.0"
	runnerName    = "systemsfailed"         // the container this program runs in
	jumpboxName   = "systemsfailed-jumpbox" // the only place players and agents act from
	clusterName   = "sf-prod"
	networkName   = "systemsfailed"
	label         = "dev.systemsfailed.lab"
	socket        = "/var/run/docker.sock"
	readyLine     = "The outage is live."
	localAPI      = "http://127.0.0.1:7070"
	minMemoryByte = 3_500_000_000
)

const usage = `usage: sf COMMAND

  start                       build the outage and open a shell in it
  shell                       open another shell
  mcp                         serve the tools for Claude Code, Codex and other agents
  ticket, status, hint, submit, giveup, reveal
  diagnose COMPONENT CLASS
  cleanup                     remove everything start created
`

func main() {
	cmd := "start"
	if len(os.Args) > 1 {
		cmd = os.Args[1]
	}
	var err error
	switch cmd {
	case "start":
		err = start()
	case "daemon":
		err = daemon()
	case "shell":
		err = shell()
	case "mcp":
		err = serveMCP(os.Stdin, os.Stdout)
	case "ticket", "status", "reveal":
		err = printAPI(http.MethodGet, "/"+cmd)
	case "hint", "submit", "giveup":
		err = printAPI(http.MethodPost, "/"+cmd)
	case "diagnose":
		if len(os.Args) != 4 {
			err = fmt.Errorf("usage: sf diagnose COMPONENT CLASS")
			break
		}
		err = printAPI(http.MethodPost, diagnosePath(os.Args[2], os.Args[3]))
	case "cleanup":
		err = cleanup()
	default:
		fmt.Print(usage)
		if cmd != "help" && cmd != "--help" && cmd != "-h" {
			os.Exit(2)
		}
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, "sf:", err)
		os.Exit(1)
	}
}

func diagnosePath(component, class string) string {
	return "/diagnose?" + url.Values{"component": {component}, "class": {class}}.Encode()
}

// docker runs one docker command and returns its trimmed output.
func docker(args ...string) (string, error) {
	return run("docker", args...)
}

func run(name string, args ...string) (string, error) {
	out, err := exec.Command(name, args...).CombinedOutput()
	text := strings.TrimSpace(string(out))
	if err != nil {
		return text, fmt.Errorf("%s %s: %w\n%s", name, strings.Join(args, " "), err, text)
	}
	return text, nil
}

func callAPI(method, path, actor string) (string, int, error) {
	req, err := http.NewRequest(method, localAPI+path, nil)
	if err != nil {
		return "", 0, err
	}
	req.Header.Set("X-Actor", actor)
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return "", 0, fmt.Errorf("no outage is running. Start one first")
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(resp.Body)
	return string(body), resp.StatusCode, err
}

func printAPI(method, path string) error {
	req, _ := http.NewRequest(method, localAPI+path, nil)
	req.Header.Set("X-Actor", "human")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return fmt.Errorf("no outage is running. Start one first")
	}
	defer resp.Body.Close()
	_, err = io.Copy(os.Stdout, resp.Body)
	return err
}

// start runs in a short-lived container. It launches the long-lived runner
// container from the same image, follows its progress, then opens a shell.
func start() error {
	if _, err := os.Stat(socket); err != nil {
		return fmt.Errorf("Docker is not reachable. Run this with: -v %s:%s", socket, socket)
	}
	if out, err := docker("info", "--format", "{{.MemTotal}}"); err != nil {
		return fmt.Errorf("Docker is not answering:\n%s", out)
	} else {
		var memory int64
		fmt.Sscan(out, &memory)
		if memory < minMemoryByte {
			return fmt.Errorf("Docker has %.1f GB of memory and this outage needs about 3.5 GB. Raise the limit in Docker's settings", float64(memory)/1e9)
		}
	}
	state, err := docker("inspect", "--format", "{{.State.Running}}", runnerName)
	switch {
	case err != nil:
		if err := launch(); err != nil {
			return err
		}
	case state != "true":
		return fmt.Errorf("an earlier run stopped before it finished. Remove it with:\n  docker start %s\n  docker exec %s sf cleanup", runnerName, runnerName)
	default:
		fmt.Println("An outage is already running. Opening a shell in it.")
	}
	if err := follow(); err != nil {
		return err
	}
	if !isTerminal() {
		fmt.Printf("Open a shell with: docker exec -it %s sf shell\n", runnerName)
		return nil
	}
	shell := exec.Command("docker", "exec", "-it", runnerName, "sf", "shell")
	shell.Stdin, shell.Stdout, shell.Stderr = os.Stdin, os.Stdout, os.Stderr
	shell.Run() // the exit code is that of the player's last command
	fmt.Printf("\nThe outage is still running. Go back in:   docker exec -it %s sf shell\nRemove it:                                 docker exec %s sf cleanup\n", runnerName, runnerName)
	return nil
}

func launch() error {
	self, err := os.Hostname()
	if err != nil {
		return err
	}
	image, err := docker("inspect", "--format", "{{.Image}}", self)
	if err != nil {
		return fmt.Errorf("cannot find this container's image: %w", err)
	}
	_, err = docker("run", "-d", "--name", runnerName, "--label", label,
		"-v", socket+":"+socket, image, "daemon")
	return err
}

// follow prints the runner's progress until the outage is live.
func follow() error {
	logs := exec.Command("docker", "logs", "-f", runnerName)
	out, err := logs.StdoutPipe()
	if err != nil {
		return err
	}
	logs.Stderr = logs.Stdout
	if err := logs.Start(); err != nil {
		return err
	}
	defer logs.Process.Kill()
	for lines := bufio.NewScanner(out); lines.Scan(); {
		fmt.Println(lines.Text())
		if strings.Contains(lines.Text(), readyLine) {
			return nil
		}
	}
	return fmt.Errorf("the outage could not start. Remove it with:\n  docker rm -f %s\nthen try again", runnerName)
}

// cleanup removes only what start created: names and labels are fixed, never guessed.
func cleanup() error {
	fmt.Println("Removing the outage.")
	os.Setenv("KIND_EXPERIMENTAL_DOCKER_NETWORK", networkName)
	if out, err := run("kind", "delete", "cluster", "--name", clusterName); err != nil {
		return fmt.Errorf("cannot remove the cluster: %s", out)
	}
	docker("rm", "-f", "-v", jumpboxName)
	docker("network", "disconnect", "-f", networkName, runnerName)
	docker("network", "rm", networkName)
	docker("rmi", "sf-app:1", "sf-jumpbox:1")
	fmt.Println("Done.")
	time.Sleep(200 * time.Millisecond) // let the last line reach the terminal
	exec.Command("docker", "rm", "-f", "-v", runnerName).Run()
	return nil
}
