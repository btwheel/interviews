> [!SUMMARY] In 60 seconds
>
> - An LLM gateway sits between your apps and the model providers. It holds the provider keys.
> - It gives one place for virtual keys, budgets, rate limits, fallbacks and spend records.
> - Retry only failures that can succeed. Cap the number of attempts.
> - Scale a queueing gateway on request rate per pod. CPU stays low while requests wait.
> - Make each timeout longer than the one inside it. Stream long responses.
> - Load test against a fake provider with a fixed delay. Use an environment of its own.

## Overview

An LLM gateway is one service between your apps and the model providers. An LLM is a large language model, the AI that writes text. A provider is the company that runs the model. Every application calls the gateway with its own key. The gateway holds the provider keys. It chooses the route. It enforces budgets and rate limits. It retries or falls back when a provider fails. It records tokens, cost and latency for each call. Tokens are the small pieces of text a model reads and writes. Your applications do not need to know which provider they use.

A common setup runs LiteLLM as this gateway on Kubernetes. Kubernetes is the system that runs and scales containers. The main decisions are separate environments (testing, development, staging and production), virtual keys, scaling on request throughput instead of CPU, and load tests against a fake provider. This lesson walks through those decisions and the mechanics behind them. You will learn to explain the design, repeat the scaling argument and design a load test yourself.

By the end you can:
- Explain why testing, development, staging and production are separate
- Repeat the CPU vs request-rate scaling argument
- Design a load test with a fake provider

## Engineering context

Imagine ten internal services. Each one calls OpenAI, Anthropic and AWS Bedrock models. Each service has its own provider key in its own configuration. Three problems follow quickly:

- Finance asks how much the AI features cost last month. Nobody can answer by team. The keys are shared, and the logs are in different places.
- One service has a loop. It retries a failed call with no limit. It spends the monthly budget in one night. The other nine services then fail with provider rate-limit errors too.
- A provider has an outage in one region. Every service must be changed and redeployed to switch models.

A gateway fixes all three. Keys and budgets live in one place. They attribute spend to a team. The rate limit and the budget apply before the provider sees the request. A model alias such as `chat-default` can point to a different provider. You do not need an application deploy. A model alias is a short name that the gateway maps to a real model. The cost of this design is one more network hop. It is also one more service to run well.

## Technical deep dive

### Why a gateway

A gateway is a policy point. It is the one place for every model call. Authentication, routing, budget checks, retries and telemetry all happen there. Telemetry means the logs and metrics about each call. The other option is a client library in each service. That works until the second team needs a different budget. It also works until the third team needs a provider switch. Then every service needs a change.

> [!ANALOGY] Think of it like
>
> A company switchboard takes every incoming call on one number. It routes each call to the right desk. It also logs the minutes. The analogy breaks because a switchboard only connects a call. A gateway also enforces budgets. It can change the route for every caller at once.

The trade-offs are concrete. The gateway adds a hop, so it adds latency. It adds a shared failure domain. If it goes down, every AI feature stops. It needs its own database for keys and spend. It also needs its own scaling. The benefit is that policy changes take effect in one deploy. Reduce the failure domain risk with several replicas. Replicas are copies of the service. Add a pod disruption budget too. Add readiness checks that wait for the database and cache. LiteLLM exposes `/health/readiness` for this.

> [!INTERVIEW] In the interview
>
> You may be asked what breaks when the gateway goes down. A strong answer names the shared failure domain. Then it gives replicas, a disruption budget and readiness checks as the fix.

This config file sets one model alias. Services call the alias. The gateway picks the real provider behind it:

```yaml
model_list:
  - model_name: chat-default
    litellm_params:
      model: openai/gpt-4o
      api_key: os.environ/OPENAI_API_KEY
```

> [!KEY] Key idea
>
> The gateway is one place for keys, routing, budgets and telemetry. It adds one hop. It also becomes a shared failure domain.

### Virtual keys and budgets

A virtual key is a key the gateway gives to a team, service or environment. The application sends the virtual key. The gateway maps it to a set of rules. The rules say which models it may call. They set a spend budget. They can set request and token limits. They also set a team or alias label. The label is used for attribution. The real provider key never leaves the gateway.

```mermaid
flowchart LR
  A["Service with virtual key"] --> G["Gateway checks rules"]
  G -->|"allowed"| P["Provider with real key"]
  G -->|"blocked"| E["Error to service"]
```

*The provider key is used only inside the gateway, so a service never holds it.*

Budgets have two properties worth stating in an interview. A budget is checked before a call, using the estimated cost. It is checked again after the call. The second check uses the actual usage that the provider returns. A budget can be exceeded by the size of one call. So set budgets with extra room below the limit. Alert before the limit is reached. Spend attribution is only as good as the key discipline. A shared key makes the report wrong without any error.

> [!WARNING] Watch out
>
> A shared key still works, so nothing fails when attribution goes wrong. Issue one key per team or service. Label each one.

Rotate keys on a schedule. Rotating means replacing a key with a new one. Store keys in the gateway's own database or in Vault. Vault is a secrets store. Alert when a new key is created or a budget changes. LiteLLM alert types include `new_virtual_key_created`, `virtual_key_updated` and `virtual_key_deleted`.

This command issues a virtual key. It sets a model list, a budget and a team label. It uses the proxy's key endpoint:

```bash
curl -X POST "$GATEWAY_URL/key/generate" \
  -H "Authorization: Bearer $MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["chat-default"], "max_budget": 50, "metadata": {"team": "search"}}'
```

> [!KEY] Key idea
>
> A virtual key maps each caller to its models, budget and label. The real provider key never leaves the gateway.

### Rate limits and quotas

A rate limit controls how fast a key or a deployment can send requests. A quota controls how much it can spend or use over a period. Providers set their own rate limits. These are usually in requests per minute and tokens per minute. The gateway should set a stricter limit for each key. Then one team cannot use up the provider limit that other teams share.

A limit that is hit should return `429 Too Many Requests` with a clear message. The client then waits before it tries again. A quota that is used up should return a different error. Then the client knows whether to wait or stop. Keep the two errors different in the error body. If retries treat them the same, they either keep sending requests to an empty budget, or they give up too early.

These are two different error bodies. The client can tell "wait" from "stop". The values are examples:

```text
HTTP 429
{"error": {"type": "rate_limit_exceeded", "message": "60 requests per minute for key team-search. Retry after 12 s."}}

HTTP 429
{"error": {"type": "budget_exceeded", "message": "Key team-search has spent its monthly budget. Do not retry."}}
```

> [!KEY] Key idea
>
> A rate limit tells the client to wait. A used-up quota tells it to stop. Return different errors so retries can tell them apart.

### Retries and fallbacks

Retry only failures that can work on a second try:

| Failure | Retry | Why |
|---|---|---|
| 429 from a rate limit | Yes, with backoff | Capacity comes back after a short wait |
| 500, 502, 503, 504 | Yes, with backoff | Short-lived provider or proxy failure |
| Client timeout | Yes, once or twice | The first try may still finish and cost money |
| 400 invalid request | No | The same request fails again |
| 401 or 403 | No | Fix the key, not the request |
| Budget exceeded | No | Retrying spends nothing and changes nothing |

> [!WARNING] Watch out
>
> A retry after a client timeout can pay for the same tokens twice. The first try may still finish on the provider side. Keep timeout retries few.

Use exponential backoff with full jitter. Exponential backoff means each wait is longer than the last one. Full jitter means each wait is random. Wait a random time between zero and the backoff cap. The cap is the longest wait allowed. Full jitter spreads out retries from many clients. They do not all come back at the same moment. Cap the total attempts too. Every attempt can cost money.

> [!ANALOGY] Think of it like
>
> Calling a busy phone line again. Waiting a random moment before each call stops everyone calling back at once. You stop after a few tries. The analogy breaks because a failed model call can still bill you for the tokens it used. A busy signal never does.

A fallback changes the route, not the request. The gateway tries the next model in a chain when the first one fails. Gateways often call this a fallback chain. A fallback must keep the output format compatible. Test the chain with the same golden questions as the primary model. A golden question is a test question with a known right answer. A model swap can change how tool calls are formatted. A tool call is when the model asks the app to run a function.

```mermaid
flowchart LR
  R["Request"] --> A["Primary model"]
  A -->|"fails"| B["Fallback model"]
  B -->|"fails"| X["Error returned"]
```

*A fallback sends the same request to the next model in the chain.*

This code retries with full jitter. It has a cap on attempts. It retries only on a timeout:

```python
import random
import time

def full_jitter_delay(attempt: int, base: float = 0.5, cap: float = 30.0) -> float:
    return random.uniform(0, min(cap, base * 2 ** attempt))

def call_with_retries(send, max_attempts: int = 3):
    for attempt in range(max_attempts):
        try:
            return send()
        except TimeoutError:
            if attempt == max_attempts - 1:
                raise
            time.sleep(full_jitter_delay(attempt))
```

> [!KEY] Key idea
>
> Retry only failures that can succeed on a second try. Use capped, jittered backoff. Never retry a budget error.

### Streaming and timeouts

Timeouts exist at several layers: the client, the gateway, the load balancer and the provider. Each layer must be longer than the layer inside it. If not, the outer layer cuts the request while the inner one still works. A request that finishes after the load balancer's idle timeout fails. This happens even though the provider answered. An idle timeout is how long a connection can stay silent before it is closed.

Streaming changes the timeout math. An idle timeout counts time with no bytes on the connection. A streamed response sends tokens as the model makes them. So the connection stays active. A non-streamed response sends nothing until it is complete. A 60-second generation then triggers a 60-second idle timeout. A response that uses RAG and tools can take 15 to 20 seconds or more, so stream it. RAG is retrieval-augmented generation. The app first looks up documents, then asks the model.

An ingress for LLM calls often needs a long idle timeout, for example 600 seconds. The router timeout is set separately. Measure each layer. A timeout that is too short causes retries and double spend. A timeout that is too long holds connections and capacity.

> [!WARNING] Watch out
>
> A timeout set longer than the ingress idle timeout means the load balancer cuts the connection first. The client then sees a confusing reset. Check each layer in order.

Timeouts get longer as you go outward. Each outer layer waits longer than the one inside it. The values are examples:

```text
provider call timeout      120 s   innermost
gateway upstream timeout   150 s
load balancer idle         600 s   resets on every streamed token
client read timeout        660 s   outermost
```

> [!KEY] Key idea
>
> Each timeout layer must be longer than the layer inside it. Streaming stops the idle timeout from firing during a long generation.

### Autoscaling on request rate

CPU is the wrong signal for an LLM gateway. The proxy accepts requests. It queues the ones it cannot serve now. Then it waits on the provider. CPU stays low while requests wait. A load test shows this. Latency rises in steps. CPU and memory barely change.

> [!ANALOGY] Think of it like
>
> A supermarket with one till open. Counting the cashiers' hands tells you nothing. The length of the queue tells you when to open another till. The analogy breaks because a shop queue is visible to everyone. The gateway's queue sits inside the process. It shows up only in request metrics.

A better signal is the number of active or recent requests per pod. KEDA reads a Prometheus query. Then it scales the deployment. An example query is:

```promql
max(
  sum by (k8s_pod_name) (
    rate(litellm_proxy_total_requests_metric_total{service_name="litellm", name="acompletion"}[2m]) * 60
  )
)
```

Two details to explain in an interview. The query takes the busiest pod. So one hot pod triggers scale-out, even if the average is low. Scale-out means adding pods. The query uses requests per minute. But the queueing point is usually measured in concurrent active requests. Concurrent means happening at the same time. These are related, but they are not the same unit. Converting between them needs the request duration. A careful answer says so.

> [!INTERVIEW] In the interview
>
> You may be asked why you would not scale an LLM gateway on CPU. A strong answer explains queueing while CPU stays low. It names request-based scaling with KEDA. It says the threshold must be measured on your own version.

KEDA only reduces queueing. It does not remove it. Per-pod concurrency limits still apply. Scaling out only spreads the load. Set `cooldownPeriod` high enough to avoid flapping. Flapping means scaling up and down again and again. Also set a PodDisruptionBudget. It keeps enough replicas during node maintenance. For example, set `minAvailable: 3` in production.

> [!KEY] Key idea
>
> CPU is the wrong signal for a gateway that queues. Scale on requests per pod. Measure the queueing point on your own version.

### Token and cost observability

A gateway measures what the provider charges for. Token counts come from the provider's usage fields in each response. Cost is tokens multiplied by a price table. The gateway holds that table. Keep the price table in configuration. Version it. Update it when providers change prices. Stale prices give wrong spend reports, and nobody sees an error.

A useful gateway dashboard shows total requests, failed requests, success rate, cumulative spend and token consumption. It shows current requests per minute and traffic by model and provider. It shows latency at p50, p95 and p99. p50 is the middle time, where half of requests are faster. It shows latency for end-to-end and for the provider. It shows spend by model, team and key. It also has a deployment health code with three values: 0 for healthy, 1 for partial outage and 2 for complete outage.

Separate end-to-end latency from provider latency. End-to-end latency is the full time the caller waits. Provider latency is the time the provider takes. A slow gateway shows high end-to-end latency and normal provider latency. A slow provider shows high provider latency. Without both, the on-call engineer has to guess. On-call means the engineer who answers alerts out of hours.

This code finds the cost of one call. It uses the provider's usage fields. Prices are held per million tokens in configuration:

```python
def request_cost(usage: dict, prices: dict[str, dict[str, float]], model: str) -> float:
    price = prices[model]
    return (
        usage["prompt_tokens"] * price["input"]
        + usage["completion_tokens"] * price["output"]
    ) / 1_000_000
```

> [!KEY] Key idea
>
> Cost is tokens multiplied by a price table. Version the price table. Otherwise spend reports look right, but they are wrong.

### Load testing with a fake provider

A load test must measure the gateway, not the provider. A real provider adds cost, rate limits and changing latency. So the result says more about the provider than about you. Put a fake provider behind the gateway. Give it a fixed response delay. WireMock can do this. For example, set `fixedDelayMilliseconds` to 30000.

Design the test around four choices:

- Payload size and uniqueness. Random payloads avoid cache hits. So you measure real work. For example, use random payloads of 10,000 to 100,000 characters.
- Ramp profile. Increase the number of users in steps. Record latency at each step. The knee in the curve is the saturation point. Saturation means the gateway is full. For example, the knee may appear near 100 active requests per pod.
- Client timeouts. Set them longer than the expected maximum. Otherwise the load generator causes failures that come from the test setup.
- Isolation. Run the test in a separate node group. Give it its own logging and its own fake provider. Then the test does not affect production.

```mermaid
flowchart LR
  L["Locust load generator"] --> G["Gateway under test"]
  G --> F["Fake provider with fixed delay"]
  G --> M["Prometheus metrics"]
```

*Only the gateway is under test, so the latency curve reflects its own queueing.*

Report p50, p95, error rate and active requests per pod. A load test without the active request count cannot show the queueing knee.

> [!ANALOGY] Think of it like
>
> A wind tunnel for a car. The car is the gateway. The fixed airflow is the fake provider. So only the car's behaviour is measured. The analogy breaks because a wind tunnel has no traffic lights. A real provider adds rate limits. They also shape the result.

This is a WireMock stub for the fake provider. It returns a fixed 30-second delay:

```json
{
  "request": {"method": "POST", "urlPathPattern": "/v1/chat/completions"},
  "response": {
    "status": 200,
    "headers": {"Content-Type": "application/json"},
    "body": "{\"id\": \"fake-1\", \"choices\": []}",
    "fixedDelayMilliseconds": 30000
  }
}
```

> [!KEY] Key idea
>
> A load test measures the gateway only when the provider is fake, the delay is fixed, and the environment is isolated from production.

## Architecture

```mermaid
flowchart LR
  APPS["Internal workloads"] --> ING["Ingress with a long idle timeout"]
  ING --> LB["Load balancer least outstanding requests"]
  LB --> LP["LiteLLM pods min 3 max 10"]
  LP --> PG[("PostgreSQL keys and spend")]
  LP --> RD[("Redis cache")]
  LP --> PROV["Model providers"]
  LP --> PROM["Prometheus"]
  PROM --> KEDA["KEDA ScaledObject"]
  KEDA --> LP
  PROM --> GF["Grafana dashboards"]
```

- Workloads send requests with a virtual key to an internal ingress. The ingress cannot be reached from outside the network.
- The load balancer sends each request to the pod with the fewest active requests. This matters when some requests take 30 seconds and others take one second.
- Each pod checks the key. It applies budgets and limits. Then it forwards the request to the configured provider, or to a fallback.
- PostgreSQL holds keys, logs and spend. Redis holds the response cache. The cache helps less with unique long prompts.
- Prometheus scrapes each pod. Scraping means collecting its metrics. KEDA reads Prometheus and sets the replica count. Grafana shows the same data.

## Code walkthrough

The first block is a gateway client. It sends a chat request. Each try has its own timeout. It retries only failures that can succeed. It uses full jitter. It needs Node 20 or later for global `fetch`.

```ts
const BASE = process.env.LITELLM_BASE_URL;
const KEY = process.env.LITELLM_VIRTUAL_KEY;
if (!BASE || !KEY) throw new Error('LITELLM_BASE_URL and LITELLM_VIRTUAL_KEY must be set');

const RETRYABLE = new Set([429, 500, 502, 503, 504]);

export interface ChatRequest {
  model: string;
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
  max_tokens?: number;
}

export class GatewayError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function chat(
  req: ChatRequest,
  { attempts = 3, timeoutMs = 120_000 } = {},
): Promise<unknown> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const res = await fetch(`${BASE}/chat/completions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
        body: JSON.stringify(req),
        signal: ac.signal,
      });
      if (res.ok) return await res.json();
      const err = new GatewayError(await res.text(), res.status);
      if (!RETRYABLE.has(res.status)) throw err;
      lastErr = err;
    } catch (err) {
      if (err instanceof GatewayError && !RETRYABLE.has(err.status)) throw err;
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
    if (i < attempts - 1) await sleep(Math.random() * Math.min(10_000, 500 * 2 ** i));
  }
  throw lastErr;
}
```

Key lines:
- The environment check fails at startup. A missing key would otherwise produce `401` responses that look like provider failures.
- `AbortController` gives each attempt its own timeout. Without it, a hung connection blocks the whole call.
- Only statuses in `RETRYABLE` are retried. A `400` throws on the first attempt, so the same bad request is not repeated.
- Full jitter sleeps a random time up to the capped backoff. The last attempt does not sleep before it fails.
- The timeout default is shorter than the 600-second ingress idle timeout. So the client gives up before the gateway's own timers fire.

The second block is a fake provider for load tests. It answers `POST /chat/completions` after a fixed delay. So the gateway's queueing shows up in the latency curve. It does not show up in the provider's behaviour.

```ts
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 9021);
const DELAY_MS = Number(process.env.DELAY_MS ?? 30000);

const body = JSON.stringify({
  id: 'fake-1',
  object: 'chat.completion',
  created: 0,
  model: 'fake',
  choices: [{ index: 0, message: { role: 'assistant', content: 'ok' }, finish_reason: 'stop' }],
  usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
});

createServer((req, res) => {
  if (req.method !== 'POST' || !req.url?.endsWith('/chat/completions')) {
    res.writeHead(404).end();
    return;
  }
  req.resume();
  req.on('end', () => {
    setTimeout(() => {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(body);
    }, DELAY_MS);
  });
}).listen(PORT, () => console.log(`fake provider on ${PORT}, delay ${DELAY_MS} ms`));
```

Key lines:
- The delay is configurable. You can match the production provider's latency. Or you can use a long value such as 30 seconds.
- The response includes a `usage` object. The gateway's cost tracking reads that field. So the fake must return it. Otherwise spend reports stay empty.
- The request body is read before the timer starts. The delay then models provider time, not upload time.

The third block is a WireMock stub. It is a JSON mapping. So the same delay can be set outside the code.

```json
{
  "request": { "method": "POST", "url": "/v1/chat/completions" },
  "response": {
    "status": 200,
    "bodyFileName": "responses/openai_v1_chat_response.json",
    "headers": { "Content-Type": "application/json" },
    "fixedDelayMilliseconds": 30000
  }
}
```

Key lines:
- `fixedDelayMilliseconds` is the setting that turns the stub into a slow provider.
- The URL matches the OpenAI-compatible path. Point the gateway's `api_base` at the WireMock service. Do this in the testing environment.
- The response body comes from a file. So the same stub can return different sizes in different tests.

The fourth block is a Kubernetes autoscaler. It scales on request rate read from Prometheus.

```yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: litellm-scaled-object
  namespace: data
spec:
  scaleTargetRef:
    name: litellm
  pollingInterval: 15
  minReplicaCount: 3
  maxReplicaCount: 10
  cooldownPeriod: 400
  triggers:
    - type: prometheus
      metadata:
        serverAddress: http://prometheus.monitoring.svc.cluster.local:9090
        query: >
          max(sum by (k8s_pod_name) (rate(litellm_proxy_total_requests_metric_total{service_name="litellm",name="acompletion"}[2m]) * 60))
        threshold: "100"
```

Key lines:
- `minReplicaCount: 3` keeps capacity for the PodDisruptionBudget.
- `cooldownPeriod: 400` waits before scale-in. So a short dip does not remove pods that the next spike needs.
- The `serverAddress` here is a placeholder for your Prometheus.
- The threshold is per pod. The query takes the maximum over pods. So the busiest pod drives scale-out.

The fifth block is the load test command. It runs Locust against the gateway with a user class you write.

```bash
locust -f loadtest/locustfile.py \
  --host http://litellm-ingress.example.internal \
  --headless -u 200 -r 10 -t 15m \
  --csv results/run-200
```

Key lines:
- `-u 200 -r 10` ramps to 200 users at 10 per second. Use several runs at different user counts to find the knee.
- `--csv` writes the per-request statistics. They give you p50, p95 and failure counts.
- The host is an internal name. The test should never run against the production ingress.
- `loadtest/locustfile.py` holds the user class. It has the random payload, the `@task(5)` weight and the long client timeouts.

## Practical implementation

Build a local gateway test against a fake provider. Lab id: `lab-k8s`.

1. Start the fake provider from the second code block with `DELAY_MS=2000` on port 9021.
2. Start LiteLLM locally. Use a config that maps a model alias to `http://localhost:9021/v1` as its `api_base`. Pin the image tag your team uses. Check the field names in the LiteLLM documentation before you write the config.
3. Create a virtual key with a budget and a request limit. Use the gateway's key management endpoint. Confirm the key works with one `curl` call. Then run the same call with a key that has no budget left. Record the error code.
4. Run the gateway client from the first code block ten times in parallel. Expected result: all ten succeed. The total time is about two seconds plus overhead.
5. Set `DELAY_MS=40000` and the client `timeoutMs` to 30000. Expected result: each call fails on the client timeout. It retries the configured number of times. Then it throws.
6. Run the Locust command against localhost with 50, 100 and 200 users. Each run lasts three minutes. Record p50, p95 and the number of concurrent requests at each step. Expected result: latency stays flat up to a point. Then it rises in steps.

Evidence to paste: the step 3 output with both error codes. The step 5 output that shows retries and the final error. The Locust summary table for the three runs.

## Common mistakes

- **Giving every team the same provider key** — spend cannot be attributed, and one team can use up the budget for all — issue one virtual key per team or service and label each one.
- **Scaling an LLM gateway on CPU** — the gateway queues requests while CPU stays low, so the HPA never reacts — scale on active or recent request count per pod, for example with KEDA.
- **Retrying every error** — a 400 or a used-up budget repeats the same failure, and not retrying costs nothing — retry only 429 and 5xx responses and timeouts, with capped jittered backoff.
- **Setting the client timeout longer than the ingress timeout** — the load balancer cuts the connection first, and the client sees a confusing reset — keep each inner timeout shorter than the outer one.
- **Using a non-streamed response for long generations** — the connection looks idle for the whole generation, and an idle timeout fires — stream the response so bytes flow during generation.
- **Load testing against a real provider** — the result measures the provider's rate limits and latency, not the gateway — test against a fake provider with a fixed delay and a separate node group.
- **Reading one queueing figure as a universal number** — it holds for one version and one workload — measure the knee on your own version, payload size and provider mix.
- **Forgetting the price table** — spend reports look correct and are silently wrong after a provider price change — version the price table and alert when a model has no price.

## What you can skip

- **LiteLLM source code** — the design decisions above come from configuration and behaviour, which is what the interview asks about.
- **Helm chart internals** — the values file is enough to explain the deployment. The template language is not needed.

## References

- [LiteLLM documentation](https://docs.litellm.ai/)
- [Kubernetes documentation: Pod Disruption Budgets](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/)
- [Kubernetes documentation](https://kubernetes.io/docs/)
- [KEDA documentation](https://keda.sh/docs/)
- [Prometheus documentation](https://prometheus.io/docs/)
- [WireMock documentation](https://wiremock.org/docs/)
- [Locust documentation](https://docs.locust.io/)
