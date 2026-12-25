package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"sync/atomic"
	"time"
)

// Customers reach the service from outside the cluster, through any node.
var customer = &http.Client{Timeout: 3 * time.Second, Transport: &http.Transport{DisableKeepAlives: true}}

// highestJob is the last job number customers were given. If the service forgets
// about it, accepted work was lost.
var highestJob atomic.Int64

const jobLimit = 10 * time.Second

func submitJob(node string) (int, error) {
	resp, err := customer.Post("http://"+node+":30080/jobs", "application/json", nil)
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()
	var job struct{ ID int }
	if resp.StatusCode != http.StatusAccepted {
		return 0, fmt.Errorf("the job was refused: %s", resp.Status)
	}
	if err := json.NewDecoder(resp.Body).Decode(&job); err != nil {
		return 0, err
	}
	for {
		seen := highestJob.Load()
		if int64(job.ID) <= seen || highestJob.CompareAndSwap(seen, int64(job.ID)) {
			return job.ID, nil
		}
	}
}

// jobRuns submits one job through one node and waits for it to finish.
func jobRuns(node string) error {
	id, err := submitJob(node)
	if err != nil {
		return err
	}
	for deadline := time.Now().Add(jobLimit); time.Now().Before(deadline); time.Sleep(300 * time.Millisecond) {
		resp, err := customer.Get(fmt.Sprintf("http://%s:30080/jobs/%d", node, id))
		if err != nil {
			continue
		}
		var job struct{ State string }
		json.NewDecoder(resp.Body).Decode(&job)
		resp.Body.Close()
		if job.State == "finished" {
			return nil
		}
	}
	return fmt.Errorf("a job sent through %s did not finish within %s", node, jobLimit)
}

func customersWork() error { return onEachNode(jobRuns) }
