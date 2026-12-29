> [!SUMMARY] In 60 seconds
>
> - A Deployment sets a desired count. Controllers keep that number of Pods running.
> - A rollout is safe only when readiness is correct and the rolling update keeps enough Pods ready.
> - Readiness controls traffic. Liveness controls restarts. Put dependency checks in readiness.
> - Requests drive scheduling and the QoS class. Limits set the ceiling.
> - A PodDisruptionBudget limits voluntary evictions. Drains move forward without removing every replica.
> - Scale on the signal that matches the bottleneck. CPU can stay low while requests queue.

## Overview

Kubernetes runs containers inside Pods. A Pod is the smallest unit it runs, and it holds one or more containers. Kubernetes keeps the number of running Pods equal to the desired count in a Deployment. It sends traffic only to Pods that report themselves ready. A platform engineer writes manifests (YAML files that describe the desired state). The engineer also debugs cases where the rules do not give the expected result. Most Kubernetes interview questions are about those cases. Examples are a rollout that drops requests, a service that scales too late, and a node drain that stalls.

This lesson starts from a Deployment you have never written. Then it covers common patterns for running an LLM gateway such as LiteLLM. These are fixed CPU and memory requests, KEDA scaling on request rate, a PodDisruptionBudget, and Helm charts deployed by ArgoCD. You do not need a production cluster to learn this. A local kind cluster and the words to explain each field are enough for interview depth.

By the end you can:
- Write a Deployment with probes, resources and a Secret
- Debug CrashLoopBackOff, OOMKilled and failing readiness
- Explain why an LLM gateway often sets requests equal to limits and uses KEDA instead of a CPU HPA
- Explain PodDisruptionBudgets and rolling update parameters

## Engineering context

Take an order API for a shop or an exchange. Customers place buy and sell orders from a mobile app. Traffic roughly triples between 09:00 and 10:00. A settlement worker reads order events from the outbox, a table of events waiting to be sent. Four things must be true:

- A new Pod must not receive orders until it has connected to PostgreSQL. A readiness probe is a check that tells Kubernetes if a Pod can take traffic. Without one, Kubernetes sends traffic to a Pod that is still starting. The customer sees a 502 on an order.
- A noisy neighbour must not evict the order API. Without memory requests, the scheduler packs Pods tightly. When one Pod spikes, the node runs out of memory. The kubelet (the agent on each node) then evicts the wrong Pod.
- Scaling must follow the real load signal. An API that queues work inside can show low CPU while every request waits. Scaling on CPU then adds capacity too late.
- A node drain for a patch must not remove every replica at once. A PodDisruptionBudget makes the drain wait for replacements.

The same ideas apply to a data platform. A Kafka consumer group, an LLM proxy and a nightly batch job all run as Deployments or Jobs with the same rules.

## Technical deep dive

### Pods and Deployments

A Pod is the smallest unit that Kubernetes schedules (places on a node). Its containers share a network and storage volumes. You almost never create Pods directly. A Deployment owns a ReplicaSet, and the ReplicaSet owns the Pods. When you change the Pod template, the Deployment creates a new ReplicaSet. It scales the new one up and the old one down. It keeps the old one for `revisionHistoryLimit` revisions, so you can roll back.

The controller loop is the core idea. A controller is a program that watches the cluster. It compares the desired state (the spec) with the observed state (the status). Then it makes small changes until they match. If a Pod dies, the ReplicaSet creates another. If you delete a Pod that a Deployment owns, the Pod comes back. Interviewers ask this to check that you know Kubernetes is declarative. You describe the goal, and Kubernetes works to reach it.

> [!ANALOGY] Think of it like
>
> Think of a thermostat. You set 21 degrees, and the heater runs until the room matches. The analogy breaks because a thermostat tracks one number. A Deployment also tracks which revision is current, and it keeps old ReplicaSets for rollback.

> [!KEY] Key idea
>
> A Deployment does not run Pods directly. It keeps a ReplicaSet at the desired count, so the controller loop fixes drift (a difference from the desired state).

A minimal Deployment. Changing anything under `template` creates a new ReplicaSet:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  revisionHistoryLimit: 5
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: registry.example.com/api:1.4.2
```

### Rolling updates

A rolling update replaces Pods in steps. Two fields control speed and safety:

| Field | Meaning | Safe value for a 3-replica API |
|---|---|---|
| `maxSurge` | Extra Pods allowed above `replicas` during the rollout | 1 |
| `maxUnavailable` | Pods allowed below `replicas` during the rollout | 0 |

With `maxUnavailable: 0`, the number of ready Pods never drops below the desired count. The cost is one extra Pod at a time. A rollout is complete when `kubectl rollout status` reports success. It is rolled back when the new ReplicaSet never becomes ready and `progressDeadlineSeconds` passes.

A rollout protects you only if readiness is correct. A readiness probe is the check that says a Pod can take traffic. If it passes too early, the rollout moves on, and users see errors.

The strategy for a 3-replica API. It never drops below three ready Pods:

```yaml
spec:
  replicas: 3
  progressDeadlineSeconds: 600
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
```

> [!KEY] Key idea
>
> With maxUnavailable 0, the ready count never drops below the desired count. This works only if readiness tells the truth.

### Services and selectors

A Service gives a stable virtual IP and DNS name for a set of Pods. The Service selects Pods by label (a tag on the Pod). The endpoints controller keeps a list of Pod IPs for ready Pods only. kube-proxy (the node component that routes traffic) or the CNI (the network plugin) sets up the node. Traffic to the Service IP is then forwarded to one of those endpoints.

Two consequences matter in an interview. First, a label typo in the Service selector gives an empty endpoint list. Then you get a 503 or a refused connection, even though every Pod is Running. Second, a Pod that fails readiness is removed from the endpoint list, but it keeps running. That is the mechanism that lets a Pod recover without a restart.

A Service that routes to every ready Pod labelled `app: api`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 8080
```

> [!KEY] Key idea
>
> A Service sends traffic only to ready endpoints. An empty endpoint list usually means a selector or readiness problem.

### Liveness and readiness probes

Kubernetes has three probe types. A probe is a regular health check. Each type has a different effect when it fails.

| Probe | Question | Failure effect | Typical check |
|---|---|---|---|
| Startup | Has the app finished starting? | Container restarts after `failureThreshold` failed checks | `/healthz` with a long time allowed |
| Readiness | Can this Pod serve traffic now? | Pod removed from Service endpoints. Container keeps running | `/ready`, includes dependencies |
| Liveness | Is the process stuck and should it be restarted? | Container is killed and restarted | `/healthz`, process only |

```mermaid
flowchart LR
  A["Readiness probe fails"] --> B["Pod removed from endpoints"]
  B --> C["Container keeps running"]
  D["Liveness probe fails"] --> E["Container restarted"]
```

*Readiness only changes traffic. Liveness changes the container.*

> [!ANALOGY] Think of it like
>
> Think of a shop with a closed sign on the door. The sign stops new customers, while staff stay inside. Nobody restarts the whole shop because the till is slow. The analogy breaks because a sign is set by hand. A readiness probe runs every few seconds and can flip back on its own.

The most common mistake is a liveness probe that checks the database. When PostgreSQL has a short outage, every Pod restarts at once. The caches (fast memory stores) start empty, and the outage gets longer. Readiness is the right place for dependency checks. Liveness should only detect a process that cannot recover by itself. For example, LiteLLM's readiness check covers its database and cache. That is the correct split.

Startup, readiness and liveness probes on one container, each answering a different question:

```yaml
containers:
  - name: api
    image: registry.example.com/api:1.4.2
    startupProbe:
      httpGet:
        path: /healthz
        port: 8080
      periodSeconds: 2
      failureThreshold: 30
    readinessProbe:
      httpGet:
        path: /ready
        port: 8080
      periodSeconds: 5
    livenessProbe:
      httpGet:
        path: /healthz
        port: 8080
      periodSeconds: 10
      failureThreshold: 3
```

> [!KEY] Key idea
>
> Readiness changes traffic and liveness restarts the container. Put dependency checks in readiness, never in liveness.

### Requests, limits and QoS

`requests` is what the scheduler reserves on a node. `limits` is the ceiling enforced at runtime. CPU limits are enforced by throttling (slowing the process down). Memory limits are enforced by the kernel. A container that exceeds its memory limit is OOMKilled, which means it is stopped for running out of memory.

Kubernetes gives each Pod a QoS class (quality of service, a priority level) from its containers' settings. The class decides the eviction order when a node is under pressure. Eviction means the node stops a Pod to free resources.

| QoS class | Condition | Eviction order under node pressure |
|---|---|---|
| Guaranteed | Every container sets CPU and memory requests equal to limits | Last |
| Burstable | At least one container sets a request or limit, but not Guaranteed | Middle |
| BestEffort | No requests and no limits | First |

```mermaid
flowchart LR
  A["Node under memory pressure"] --> B["BestEffort Pods evicted first"]
  B --> C["Burstable Pods next"]
  C --> D["Guaranteed Pods last"]
```

*The QoS class sets the eviction order under pressure. It does not stop a Pod from being evicted.*

For example, a gateway can set `requests` equal to `limits` at 2000m CPU and 4Gi memory. That makes the Pod Guaranteed. The trade-off is that a Guaranteed Pod cannot burst above its reservation. So you must size it from load tests, not guesses. Equal requests and limits also make capacity planning predictable. One Pod uses exactly one reservation on the node.

Requests equal to limits give a Guaranteed Pod:

```yaml
resources:
  requests:
    cpu: 2000m
    memory: 4Gi
  limits:
    cpu: 2000m
    memory: 4Gi
```

> [!KEY] Key idea
>
> Requests set scheduling and the QoS class, and limits set the ceiling. Size both from measurements.

### ConfigMaps and Secrets

A ConfigMap holds non-sensitive configuration (settings that are not secret) as key-value pairs or files. A Secret holds sensitive values. By default, Secret values are base64-encoded, not encrypted. Base64 is a text encoding, not a lock. Encryption at rest needs an encryption configuration on the API server, or an external secret store. Both are injected the same way: as environment variables with `valueFrom`, or as files in a volume.

Two facts matter for interviews. Environment variables are read once, when the container starts. So a changed value needs a Pod restart. The kubelet updates a mounted Secret volume. But the application must reload the file to see the change. RBAC (role-based access control, the permission system) on `get` and `list` for Secrets is the real access control. That is why teams put only sensitive values in Secrets. They keep everything else in ConfigMaps.

A common setup syncs values from Vault into Kubernetes Secrets, per environment and namespace. LiteLLM configuration reads them as `os.environ/...`. Vault is the source of truth. The Secret is a sync target, a copy that gets updated.

> [!WARNING] Watch out
>
> Base64 in a Secret is encoding, not protection. Anyone who can read the Secret object can decode the value in one command.

A ConfigMap value and a Secret value injected as environment variables:

```yaml
containers:
  - name: api
    image: registry.example.com/api:1.4.2
    env:
      - name: LOG_LEVEL
        valueFrom:
          configMapKeyRef:
            name: api-config
            key: LOG_LEVEL
      - name: DATABASE_PASSWORD
        valueFrom:
          secretKeyRef:
            name: api-secrets
            key: database-password
```

> [!KEY] Key idea
>
> A Secret is encoded, not encrypted by default, so RBAC on who can read it is the real control. Keep secrets out of ConfigMaps.

### HPA versus KEDA

The Horizontal Pod Autoscaler (HPA) scales on resource metrics (CPU and memory) or custom metrics. The usual form targets average CPU utilisation. KEDA is an operator (a controller that adds features to Kubernetes). It creates and manages an HPA for you. It also adds event and metric sources such as Prometheus, Kafka lag and queue length. KEDA can scale to zero.

| Property | CPU HPA | KEDA ScaledObject |
|---|---|---|
| Signal | CPU or memory utilisation | Any scaler: Prometheus query, Kafka lag, SQS |
| Typical use | CPU-bound stateless work | Queue depth, request rate, lag |
| Min replicas 0 | No (min 1) | Yes, if configured |
| Reaction speed | Controller sync period | `pollingInterval` plus HPA stabilisation |

> [!INTERVIEW] In the interview
>
> Expect a question on why a service does not scale when CPU is low. A strong answer explains queueing (requests waiting in line). It names a signal that matches the bottleneck, such as in-flight requests or request rate per pod. It also notes that autoscaling reacts with a delay.

The LLM gateway case is the interesting one. Under load, a gateway can begin queueing at a certain number of active requests per pod, for example 100. Median and p95 latency (p95 is the latency that 95 percent of requests stay under) stay stable below that point. CPU and memory stay well below their limits. Above that point, latency rises in steps while CPU stays flat. A CPU HPA would not add Pods. KEDA can scale on requests per minute per Pod instead. Scaling out reduces queueing. It does not remove the per-pod limit. That is the right tone for the interview.

A CPU-based HPA that keeps the Deployment between 3 and 10 replicas:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

> [!KEY] Key idea
>
> Scale on the signal that matches the bottleneck. A queueing service needs a request-based signal, not CPU.

### PodDisruptionBudgets

A PodDisruptionBudget (PDB) limits voluntary disruptions. Voluntary means someone chose it, such as a node drain, a cluster upgrade or some controller-driven evictions. It does not stop involuntary disruptions, such as a node crash. A PDB sets either `minAvailable` or `maxUnavailable` for the Pods that its selector matches. When an eviction would break the budget, the eviction API returns an error. Then `kubectl drain` waits and retries.

> [!ANALOGY] Think of it like
>
> Think of a school bus that must keep a minimum number of adults on board. The driver cannot let off the last adult until another one arrives. The analogy breaks because a PDB counts Pods, not people. A drain waits forever if the minimum equals the total.

A common mistake is `minAvailable` equal to `replicas`. Then no voluntary eviction is ever allowed, and a drain hangs. A budget of `minAvailable: 3` on three replicas has the same effect. A team may apply a budget only in production and accept downtime in dev and staging. Always check the budget against the replica count. A general rule of thumb is to leave at least one eviction allowed for a replicated service.

```mermaid
flowchart TD
  A["Drain requests an eviction"] --> B{"Budget allows it?"}
  B -->|"yes"| C["Pod evicted and replaced"]
  C --> A
  B -->|"no"| D["Drain waits and retries"]
```

*The budget is checked before each eviction, so a drain moves at the pace the budget allows.*

> [!WARNING] Watch out
>
> A budget with `minAvailable` equal to the replica count makes every voluntary eviction fail. So `kubectl drain` hangs until someone steps in.

A budget that allows one voluntary eviction at a time, so a drain can always make progress:

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  maxUnavailable: 1
  selector:
    matchLabels:
      app: api
```

> [!KEY] Key idea
>
> A PDB limits voluntary evictions, so it protects drains and upgrades. It does not stop a node crash.

### IRSA pod identity

IAM Roles for Service Accounts (IRSA) lets a Pod get AWS credentials without a static access key. A static key is a long-lived password. The EKS cluster has an OIDC identity provider (a trusted login service). A ServiceAccount carries the annotation `eks.amazonaws.com/role-arn`. The kubelet projects a service account token into the Pod. The AWS SDK exchanges that token for temporary credentials. It does this by calling STS AssumeRoleWithWebIdentity with the role in the annotation.

The security benefit is scope for each workload. Two Deployments on the same node get different roles. Nothing is stored in a Secret. The cost is setup. You need the OIDC provider, a trust policy with the namespace and service account subject, and correct annotations. A gateway on EKS can use this pattern for Bedrock access, with no static keys.

A ServiceAccount bound to an IAM role through the IRSA annotation (account ID is a placeholder):

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: bedrock-client
  namespace: ai-gateway
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::111122223333:role/bedrock-client
```

> [!KEY] Key idea
>
> IRSA gives each workload its own role through a service account. No static keys are stored in a Secret.

### Helm and GitOps with ArgoCD

Helm is a package tool. It renders templates with values and installs a release. A gateway chart's values often include `proxy_config`, `db`, `resources`, `serviceAccount`, `replicaCount`, `nodeSelector` and `tolerations`. One chart can serve several environments. Each environment has its own values.

GitOps means Git is the desired state. ArgoCD watches the repository and applies changes to the cluster. An Application resource points to a path and a target revision. Drift from Git (a difference between Git and the cluster) is detected. It can be corrected automatically with `selfHeal`. Promotion is a commit that changes the values file for the next environment.

An ArgoCD Application that syncs a values path from Git and reverts manual drift:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: api-staging
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example/deploy-config.git
    targetRevision: main
    path: apps/api/staging
  destination:
    server: https://kubernetes.default.svc
    namespace: ai-gateway
  syncPolicy:
    automated:
      selfHeal: true
```

> [!KEY] Key idea
>
> Git is the desired state. A change reaches the cluster through a commit, and selfHeal reverts manual drift.

### Debugging CrashLoopBackOff and OOMKilled

CrashLoopBackOff means the container starts, exits, and the kubelet restarts it with a growing delay. The first command is `kubectl logs --previous`. The current container may have no logs yet. OOMKilled with exit code 137 means the kernel killed the process for using more memory than its limit. Compare `kubectl top pod` with the limit. Check for a growing heap (memory that keeps rising). Only then raise the limit. Readiness failures show as `0/1 Running`, with events that mention the probe. Run `kubectl describe pod` and read the Events section first. It names the probe and the HTTP status or timeout.

The order of commands for a crashing or unready Pod (names are placeholders):

```bash
kubectl logs api-7d9f8c6b5-x2k4q --previous
kubectl describe pod api-7d9f8c6b5-x2k4q
kubectl top pod api-7d9f8c6b5-x2k4q
```

> [!KEY] Key idea
>
> Read the Events section and the previous container's logs before you change a limit or restart anything.

## Architecture

```mermaid
flowchart LR
  Git["Git repo with manifests"] --> Argo[ArgoCD]
  Argo --> Dep[Deployment orders-api]
  Dep --> RS[ReplicaSet]
  RS --> P1[Pod 1]
  RS --> P2[Pod 2]
  RS --> P3[Pod 3]
  Svc[Service orders-api] --> P1
  Svc --> P2
  Svc --> P3
  KEDA[KEDA ScaledObject] --> Dep
  PDB[PodDisruptionBudget] -.-> P1
```

- ArgoCD keeps the Deployment in sync with Git. A commit is the only way a change reaches the cluster.
- The Deployment owns a ReplicaSet. The ReplicaSet owns the Pods and keeps their count at the desired number.
- The Service selects Pods by label and sends traffic only to Pods that pass readiness.
- KEDA changes the Deployment's replica count from an external signal. The Deployment does not know the reason for the change.
- The PodDisruptionBudget does not change how many Pods run. It limits how many may be evicted at once during a voluntary disruption.

## Code walkthrough

The manifests below are a generic example for an `orders-api` service. The image digest is a placeholder. Apply them to a kind cluster (a small local test cluster) with the namespace created first.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: payments
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: orders-api
  template:
    metadata:
      labels:
        app.kubernetes.io/name: orders-api
    spec:
      serviceAccountName: orders-api
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: ghcr.io/example/orders-api@sha256:0000000000000000000000000000000000000000000000000000000000000000
          ports:
            - name: http
              containerPort: 3000
          envFrom:
            - configMapRef:
                name: orders-api-config
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: orders-api-db
                  key: url
          resources:
            requests:
              cpu: 500m
              memory: 512Mi
            limits:
              cpu: 500m
              memory: 512Mi
          startupProbe:
            httpGet:
              path: /healthz
              port: http
            periodSeconds: 2
            failureThreshold: 30
          readinessProbe:
            httpGet:
              path: /ready
              port: http
            periodSeconds: 5
            failureThreshold: 3
          livenessProbe:
            httpGet:
              path: /healthz
              port: http
            periodSeconds: 10
            failureThreshold: 3
```

- `maxUnavailable: 0` keeps three ready Pods during a rollout. `maxSurge: 1` adds the fourth Pod first.
- `requests` equals `limits`, so the Pod is Guaranteed. It is not evicted before a Burstable Pod.
- The startup probe allows 30 attempts of 2 seconds, which is one minute for a slow boot. Liveness does not start until the startup probe succeeds.
- `DATABASE_URL` comes from a Secret. The ConfigMap holds only settings that are not sensitive.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: orders-api
  namespace: payments
spec:
  selector:
    app.kubernetes.io/name: orders-api
  ports:
    - name: http
      port: 80
      targetPort: http
```

The Service selects Pods by the same label as the Deployment template. The `targetPort: http` value points to the named container port. So a port number change happens in one place.

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders-api
  namespace: payments
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app.kubernetes.io/name: orders-api
```

With three replicas, `minAvailable: 2` allows one voluntary eviction at a time, so a drain makes progress.

```yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: orders-api
  namespace: payments
spec:
  scaleTargetRef:
    name: orders-api
  minReplicaCount: 3
  maxReplicaCount: 10
  pollingInterval: 15
  cooldownPeriod: 400
  triggers:
    - type: prometheus
      metadata:
        serverAddress: http://prometheus.monitoring.svc.cluster.local:9090
        query: >
          sum(rate(http_requests_total{service="orders-api"}[2m])) * 60
          / count(kube_pod_info{created_by_name=~"orders-api-.*"})
        threshold: "100"
```

This is a request-rate scaler with an example query. The query divides requests per minute by the number of Pods, so the threshold is per pod. The `minReplicaCount: 3` value matches the Deployment's `replicas`.

Verify the manifests and debug a failing rollout:

```bash
kubeconform -strict -summary orders-api.yaml
kubectl -n payments rollout status deployment/orders-api --timeout=120s
kubectl -n payments get endpoints orders-api
kubectl -n payments describe pod -l app.kubernetes.io/name=orders-api | tail -n 20
kubectl -n payments logs deployment/orders-api --previous --tail=50
```

`kubeconform` checks the schema offline. `rollout status` waits for the new ReplicaSet to be ready. An empty `endpoints` output means the selector or readiness is wrong. The `describe` tail shows the Events section. `--previous` shows logs from the last crashed container.

## Practical implementation

1. Create a kind cluster with Kubernetes 1.30 or later: `kind create cluster --image kindest/node:v1.30.0 --name k8s-lab`.
2. Create the namespace `payments`, a ConfigMap `orders-api-config` with `LOG_LEVEL: info`, and a Secret `orders-api-db` with a placeholder `url` key. Use a test value only.
3. Save the four manifests above to `orders-api.yaml`. Replace the digest with a real image you built locally with `kind load docker-image`. Then run `kubeconform -strict -summary orders-api.yaml`. Expected: no errors.
4. Apply the file and wait with `kubectl rollout status`. Expected: "successfully rolled out".
5. Change the image tag to a new build and apply again. Run `kubectl get pods -w` and confirm that the count of Ready Pods never falls below three.
6. Break readiness: make `/ready` return 503 for one revision, apply, and observe `kubectl get endpoints orders-api`. Expected: the new Pod is absent from endpoints while the container keeps running.
7. Set a memory limit of 32Mi on a test image that allocates 100 MB. Expected: `Last State: Terminated`, `Reason: OOMKilled`, exit code 137 in `kubectl describe pod`.
8. Paste the `kubeconform` summary, the output of step 4 and the Events lines from step 6 and step 7 into your notes.

Related lab: `lab-k8s`.

## Common mistakes

- **Liveness probe calls the database.** It causes restart storms during a short outage. Instead, put dependency checks in readiness. Keep liveness for process health only.
- **CPU HPA for a queueing service.** CPU stays low while requests wait, so no Pods are added. Instead, scale on in-flight requests or request rate per pod, as in the LLM gateway case.
- **Limits without requests, or requests far below limits.** The Pod is Burstable and is evicted early under node pressure. Instead, set requests from load tests. Set limits equal to requests when you need the Guaranteed class.
- **`latest` image tag.** A rollback cannot identify the previous image, and a node may pull a different build. Instead, pin a digest or a unique tag per commit.
- **PDB with `minAvailable` equal to replicas.** A drain hangs forever. Instead, allow at least one voluntary eviction for a replicated service.
- **Secrets stored in ConfigMaps.** Anyone with ConfigMap read access sees the value. Instead, put sensitive values in Secrets with restricted RBAC, or in an external store synced into a Secret.
- **Treating `Running` as ready.** A Pod can be Running and receive no traffic. Instead, check the readiness condition and the Service endpoints.
- **Copying example numbers as targets.** A threshold of 100 requests per pod and 2000m and 4Gi values belong to one workload's load test. Instead, measure your own service and state the source of each number.

## What you can skip

- **etcd internals.** etcd is the database that stores the cluster state. Interviews ask at the level of "API server stores desired state in etcd". They do not ask about its Raft implementation (the consensus algorithm). One sentence is enough.
- **Scheduler scoring plugins.** Requests and affinity cover the useful cases for an application engineer.
- **CNI plugins and network policy implementation.** Know that a CNI gives Pods IP addresses and that NetworkPolicy restricts traffic. Do not study a specific plugin.
- **Writing operators or CRDs.** You consume KEDA and ArgoCD. Writing controllers is a different role.
- **Cluster upgrade procedures.** Know that PDBs and rolling updates make upgrades safe. The step-by-step procedure belongs to the platform team.

## References

- [Kubernetes documentation](https://kubernetes.io/docs/home/)
- [Kubernetes: Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Kubernetes: Configure liveness, readiness and startup probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)
- [Kubernetes: Pod Quality of Service classes](https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/)
- [Kubernetes: Disruptions and PodDisruptionBudgets](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/)
- [Kubernetes: ConfigMaps](https://kubernetes.io/docs/concepts/configuration/configmap/) and [Secrets](https://kubernetes.io/docs/concepts/configuration/secret/)
- [KEDA documentation](https://keda.sh/docs/)
- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Helm documentation](https://helm.sh/docs/)
- [Amazon EKS documentation](https://docs.aws.amazon.com/eks/)
