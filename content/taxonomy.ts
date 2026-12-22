export const FAILURE_CLASSES = {
  "split-brain": {
    label: "Split-brain",
    desc: "A partition leaves two nodes both acting as primary — writes diverge.",
  },
  "cascade": {
    label: "Cascading failure",
    desc: "One component's failure overloads its neighbors until the system folds.",
  },
  "thundering-herd": {
    label: "Thundering herd",
    desc: "A synchronized surge — retries, reconnects, cache stampede — buries a resource.",
  },
  "config-change": {
    label: "Config change",
    desc: "A configuration or rule push, not a code bug, takes production down.",
  },
  "resource-exhaustion": {
    label: "Resource exhaustion",
    desc: "CPU, memory, connections, file descriptors or disk run dry.",
  },
  "bad-deploy": {
    label: "Bad deploy",
    desc: "A rollout, flag flip, or migration that wasn't safely staged.",
  },
  "data-loss": {
    label: "Data loss",
    desc: "Accidental deletion or replica divergence destroys or strands data.",
  },
  "dns-bgp": {
    label: "DNS / BGP",
    desc: "Name resolution or route withdrawal makes systems unreachable.",
  },
  "dependency": {
    label: "Dependency failure",
    desc: "An upstream or downstream service — internal or third-party — gives out.",
  },
  "automation-misfire": {
    label: "Automation misfire",
    desc: "A failover, autoscaler, or cleanup job does the wrong thing, confidently.",
  },
} as const

export type FailureClassKey = keyof typeof FAILURE_CLASSES
export type FailureClassMeta = (typeof FAILURE_CLASSES)[FailureClassKey]

export const FAILURE_CLASS_KEYS = Object.keys(FAILURE_CLASSES) as FailureClassKey[]

export function isFailureClassKey(value: unknown): value is FailureClassKey {
  return typeof value === "string" && Object.hasOwn(FAILURE_CLASSES, value)
}
