## The idea in one minute

A deployment mixes two decisions that are easy to confuse: putting new code on machines, and sending users to it. Good delivery keeps them apart. The image is built once, tested once and promoted unchanged through each environment. Traffic moves in steps, with a fast way back. Configuration comes from the environment, and infrastructure is written down, reviewed and applied the same way each time.

Cost belongs in the design too. Resource requests and limits decide how many containers fit on a node. A service with no bounds can take a whole node away from its neighbours.

## How it works

A container image is a packaged filesystem plus a start command. Kubernetes runs it inside a Pod, and three probes tell it what to do with the container:

```yaml
containers:
  - name: api
    image: registry.example.com/orders@sha256:4f3c9a...   # pinned by digest
    resources:
      requests: { cpu: "250m", memory: "256Mi" }
      limits:   { memory: "512Mi" }
    startupProbe:
      httpGet: { path: /healthz, port: 8080 }
      failureThreshold: 30
      periodSeconds: 2
    readinessProbe:
      httpGet: { path: /ready, port: 8080 }
      periodSeconds: 5
    livenessProbe:
      httpGet: { path: /healthz, port: 8080 }
      periodSeconds: 10
```

Liveness failing restarts the container. Readiness failing removes the Pod from the Service's endpoints, without a restart. The startup probe holds the other two back until the application has started. The scheduler reserves capacity by requests, not limits. Exceeding a memory limit kills the container (OOMKilled). Exceeding a CPU limit throttles it, which usually shows up as latency rather than a crash.

Delivery is a pipeline. It builds the image, runs tests, scans it, and deploys the same digest to staging and then to production. A rolling update replaces Pods in batches. A blue-green release runs two full copies and switches the router. A canary sends a small share of traffic, such as 5 percent, to the new version, and compares error rate and latency against the old one before it goes further. A feature flag separates deploy from release: the code is live but switched off until the flag is turned on for a group.

Configuration follows the twelve-factor rule: the app reads its settings from the environment at start, and secrets stay out of the image.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Rolling update | Old and new versions run side by side | The change is backward compatible and you want no extra capacity |
| Blue-green | Double capacity during the switch | The two versions cannot share traffic safely |
| Canary | Needs a traffic splitter and a metric comparison | You need evidence from real users before the full rollout |
| Feature flag | Flag debt and extra code paths to test | A change must be switched off without a redeploy |
| Infrastructure as code (Terraform, Helm, Kustomize) | State to protect, and drift to control | More than one environment must match |

## Where it breaks

- **A liveness probe that checks the database.** The database slows down, every Pod fails liveness, and the platform restarts all of them at once. Cause: a restart cannot fix a slow dependency. Fix: liveness checks only the process, and readiness checks the dependencies.
- **OOMKilled at peak.** A cache grows with traffic, the memory limit is hit, and containers restart under load. Cause: the limit was set from an idle reading. Fix: measure peak memory under a load test, set the limit above it, and bound the cache size.
- **A rollback that cannot roll back.** A migration drops a column, and the old image reads a column that no longer exists. Fix: expand and contract migrations, so the previous version still works on the new schema.
- **A flag left on for months.** The off path has rotted, and switching the flag off breaks checkout. Fix: an expiry date on every flag, and a removal task.
- **The latest tag in production.** Two nodes run different images under the same tag, and nobody knows which one serves users. Fix: deploy by digest and record it in the release.

## What AI gets wrong here

- It writes a manifest with no requests, so the scheduler packs nodes blindly. Ask for numbers from a load test, and reject any value chosen only to make the file look complete.
- It adds a liveness probe that calls the database. For each probe, ask what a restart would fix.
- It uses `latest` as the image tag. Check the image reference in the diff, and require a digest or an immutable tag.
- It puts a password in values.yaml of a Helm chart. Scan the diff for secrets before commit.
- It describes a canary with a percentage and no success criteria. Ask for the metric, the threshold and the time window.

## In the interview

Start by separating build, deploy and release, and say which of them the change touches. Describe the pipeline: one artifact, tests, a scan, and promotion by digest. Choose a rollout that matches the risk: rolling for small changes, canary when real traffic is the only real evidence, blue-green when versions cannot run together. Name the flag, its owner and its removal date. Finish with the rollback path, and check whether the data change allows it. Probes and limits often come up in follow-ups, so know which one restarts a container and which one removes it from traffic.
