> [!SUMMARY] In 60 seconds
>
> - Observability means you can answer new questions about a running system. You do this with its telemetry, the data the system sends about itself.
> - Metrics show how much and how often. Logs show what happened. Traces show where the time went.
> - Use RED for services that handle requests. Use USE for resources such as pools and queues.
> - Read counters with rate. Use the matching query for gauges and histograms.
> - Alert on the error budget burn rate of an SLI (a number that measures what users feel). Do not alert on CPU or on every single error.
> - Data pipelines need freshness and completeness SLIs as well as uptime.

## Overview

Observability is the ability to answer a new question about a running system. You answer it from telemetry, which is the data a system sends about itself. You do not need to ship new code. In practice there are three signal types. Metrics are numbers over time. Logs are single records of one event. Traces show the path of one request across services. Prometheus is the common metrics system in Kubernetes setups. The rest of this lesson uses its data model (how it stores data) and its query language.

Service level objectives (SLOs) turn those signals into a contract. An SLI (service level indicator) is a number that measures what users experience. An SLO sets a target for an SLI. The error budget is the amount of failure that the target allows. Alerts should fire when the budget is spent too fast. They should not fire on every spike. Postmortems (written reports after an incident) make sure the same failure does not come back.

By the end you can:
- Add a counter, a gauge and a histogram to a consumer (a program that reads messages)
- Write PromQL, the Prometheus query language, for error rate, p95 latency and consumer lag
- Define freshness, completeness and correctness SLIs for a data pipeline
- Compute an error budget and write a blameless postmortem

## Engineering context

Consider a trades pipeline. Orders are written to PostgreSQL, a database. An outbox relay (a process that sends saved events onward) publishes them to Kafka, a message system. A consumer writes them to the warehouse, a large database for reports. A daily report reads the warehouse. Each stage can fail in a different way. Each failure looks different to a user:

- The API returns 500s for 2 percent of order requests. A 500 means a server error. This is an availability problem, meaning the service is not working for some users. A request-level metric shows it at once.
- The consumer falls 40 minutes behind Kafka. Orders are accepted but do not reach the warehouse. Only consumer lag, the count of messages not yet processed, shows this.
- The daily report is built from yesterday's data because the batch (a job that runs on a schedule) did not run. Every request succeeds, so availability looks perfect. But the data is stale, which means old. Only a freshness SLI catches it.
- The report includes 9,800 trades instead of 10,000. Nothing fails. Only a completeness check against the source count catches it.

A platform engineer must choose what to measure. The engineer sets a target for each one. The engineer wakes someone up only for the problems that threaten a target. Data platform job posts often measure the role by uptime (how much time the service works) and incident recurrence (the same kind of incident happening again). So this lesson is written around those outcomes.

## Technical deep dive

### Metrics, logs and traces

A metric is a number with a timestamp (the time it was taken) and labels (tags). Metrics are cheap to store. They are easy to combine. They answer "how much" and "how often". A log is one event with context. Logs answer "what happened for this request". Logs are expensive at high volume. A trace records one request as a tree of spans (timed steps) across services. Traces answer "where did the time go" for one request.

> [!ANALOGY] Think of it like
>
> A car has a speedometer and a fuel gauge. You watch these numbers over time. A warning light that says a door is open is one event with context. A trip record that shows each stop on one journey is a trace. The analogy breaks. A car dashboard does not sample every 30 seconds. It also does not lose its history when the car is parked.

Use metrics for alerts and dashboards. Use logs for detail after an alert. Use traces to find which hop (one service call) is slow. A common mistake is to alert on logs. Alerts based on logs are hard to make accurate. They also cost more at scale. The rule of thumb: an alert should come from a metric with a known error budget.

The same slow checkout, seen through each signal. The values are examples:

```text
metric  checkout_request_duration_seconds p95 = 2.4s over 5m, route="/pay"
log     level=warn msg="payment call slow" request_id=9f3a trace_id=4bd7 duration_ms=2310
trace   checkout /pay 2.61s
          auth.verify        0.04s
          orders.reserve     0.11s
          payments.charge    2.34s   <- slow hop
```

> [!KEY] Key idea
>
> Use metrics to alert. Use logs to explain. Use traces to find the slow hop. Each signal answers a different question.

### RED and USE methods

RED is for services that handle requests. It has three parts. **R**ate is the number of requests. **E**rrors are the fraction of requests that fail. **D**uration is the latency distribution, which means how long requests take. Apply it to every API (a way for programs to call a service) and every consumer that handles messages as requests.

USE is for resources such as CPUs, disks, connection pools and queues. A connection pool is a set of open database connections. USE has three parts. **U**tilisation is how busy the resource is. **S**aturation is the work waiting for it. **E**rrors are its failures. A connection pool at 100 percent utilisation with a growing wait queue is saturated, even if CPU is low. This is the same problem as the LiteLLM queueing case in the Kubernetes lesson.

The three RED signals for one service, written in PromQL:

```promql
sum(rate(http_requests_total{job="orders-api"}[5m]))
sum(rate(http_requests_total{job="orders-api", code=~"5.."}[5m]))
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket{job="orders-api"}[5m])))
```

> [!KEY] Key idea
>
> RED shows what users feel from a service that handles requests. USE shows whether a resource is running out of capacity.

### Prometheus data model

Prometheus stores time series. A time series is a list of values over time. A series is identified by a metric name and a set of key-value labels. For example: `http_requests_total{service="orders-api", code="500"}`. Each series is a list of `(timestamp, float64)` samples. A sample is one value with its time. Labels create dimensions, which are ways to split the data. Every unique combination of label values is a new series. High-cardinality labels (labels with many possible values), such as user IDs or order IDs, create very many series. They can use up all the memory. Put user IDs in logs or traces, not in metric labels.

> [!WARNING] Watch out
>
> A user ID label looks safe in development. In production, it can use up all the memory. Keep IDs in logs or traces.

Prometheus scrapes `/metrics` over HTTP at a fixed interval. A scrape is one read of the data. The interval is typically 15 or 30 seconds. The scrape is pull-based, so Prometheus pulls the data. A dead target (a service Prometheus reads from) shows up as a missing series and a failed `up` metric. This is useful. `up == 0` is a signal on its own.

```mermaid
sequenceDiagram
  participant P as Prometheus
  participant S as Service
  loop Every scrape interval
    P->>S: GET /metrics
    S-->>P: Text samples
  end
```

*Prometheus pulls each target on a schedule. A dead target shows up as a missing series.*

Three series of one metric. Each new label value makes a new series. So a user ID label grows without limit:

```text
http_requests_total{service="orders-api", code="200"}                   series 1
http_requests_total{service="orders-api", code="500"}                   series 2
http_requests_total{service="orders-api", code="500", user_id="u_8841"} series 3 (one per user)
```

> [!KEY] Key idea
>
> A series is a metric name plus its labels. Prometheus pulls samples on a schedule. So a missing series is a signal on its own.

### Counter, gauge and histogram

| Type | Goes up and down | Use for | Query with |
|---|---|---|---|
| Counter | No, it only resets to zero on restart | Requests, errors, events processed | `rate` or `increase` |
| Gauge | Yes | Queue depth, last success time, pool size | The value itself |
| Histogram | Its buckets are counters | Latency, spread of sizes | `histogram_quantile` over `rate` of buckets |

Never query a raw counter. Its value is a total since start. That is almost never what you want. A gauge that stores "seconds since last success" is a common mistake. It needs the current time to be computed. Store the timestamp of the last success instead. Then compute the age in the query.

> [!ANALOGY] Think of it like
>
> A counter is like a car odometer. It only goes up. A gauge is like the fuel needle. It moves both ways. A histogram is like sorting trips into distance bands. You count how many trips fall in each band. The analogy breaks. You read speed from an odometer only by comparing two readings over time. The `rate` query does that for a counter.

The three metric types, added with the Python client:

```python
from prometheus_client import Counter, Gauge, Histogram

REQUESTS = Counter("http_requests", "Requests handled", ["code"])
QUEUE_DEPTH = Gauge("queue_depth", "Messages waiting")
LATENCY = Histogram("http_request_duration_seconds", "Request latency",
                    buckets=(0.1, 0.25, 0.5, 1, 2.5, 5))

REQUESTS.labels(code="200").inc()
QUEUE_DEPTH.set(42)
LATENCY.observe(0.31)
```

> [!KEY] Key idea
>
> Counters only go up, so query them with rate. A gauge gives the current value. A histogram needs buckets (value ranges) to answer latency questions.

### PromQL rate and increase

`rate(v[5m])` returns the average increase per second of a counter over a 5-minute window. A window is the time range the query looks at. The `rate` function also corrects for counter resets on restart. `increase(v[1h])` returns the total increase over a 1-hour window. Use `rate` for dashboards and alerts. Use `increase` for "how many failed in the last hour".

The error ratio for a service (the share of requests that fail) is:

```promql
sum(rate(http_requests_total{job="orders-api", code=~"5.."}[5m]))
/
sum(rate(http_requests_total{job="orders-api"}[5m]))
```

Divide by the total, not by a fixed number. The range window must be longer than the scrape interval. It is usually at least four times the interval. Otherwise `rate` returns nothing useful.

> [!KEY] Key idea
>
> `rate` answers how fast a counter grows per second, and `increase` answers how much it grew over a window.

### histogram_quantile

A histogram exports cumulative bucket counters. Each bucket counts all values up to its limit. The limit is in the `le` label (less than or equal to). To get p95, take the rate of each bucket. Then sum by `le`. Then compute the quantile:

```promql
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket{job="orders-api"}[5m]))
)
```

The result is an estimate. It is calculated inside the bucket that holds the 95th percentile. Accuracy depends on the bucket limits. If your buckets stop at 1 second, and the real p95 is 3 seconds, the estimate stops at the top bucket, 1 second. Choose buckets around the latency targets you care about. Do not use defaults you have never checked.

> [!WARNING] Watch out
>
> Averaging p95 values across pods does not give the p95 of the service. First sum the buckets by `le`. Then call `histogram_quantile` once.

> [!KEY] Key idea
>
> Sum the buckets by `le`. Then call `histogram_quantile` once. The estimate is only as good as the bucket limits.

### Kafka consumer lag

Kafka stores messages in topics. A topic is a named stream of messages. Each topic is split into partitions, which are ordered parts. An offset is the position number of a message in a partition. A consumer group is a set of consumers that share the work. Consumer lag is the difference between the log end offset (the newest message) and the committed offset (the last message the group has marked done). It is measured for one partition. Lag is the best single signal for a consumer that keeps up or falls behind. Exporters such as kafka_exporter expose it per consumer group and topic. The exact metric name depends on the exporter. One common name is `kafka_consumergroup_lag`:

```promql
sum by (consumergroup, topic) (kafka_consumergroup_lag)
```

```mermaid
flowchart LR
  A["Log end offset 1500"] --> D{"Difference"}
  B["Committed offset 1200"] --> D
  D --> R["Lag of 300 messages"]
```

*Lag is the number of messages in the partition that the group has not committed yet.*

Lag alone does not show whether the consumer is slow or stuck. Pair it with throughput (how many messages are processed per second): `sum by (consumergroup, topic) (rate(events_processed_total[5m]))`. Lag that keeps growing while throughput is zero means a stuck consumer. It is not a slow one.

> [!ANALOGY] Think of it like
>
> Consumer lag is like the line at a bank counter. Each waiting message is a person in the queue. The consumer is the teller. The analogy breaks. A bank line is visible. Lag is a count that you only learn from the offsets.

> [!KEY] Key idea
>
> Lag is the gap between the log end and the committed offset. Read it with throughput to tell a slow consumer from a stuck one.

### Data freshness and quality SLIs

A service SLI asks whether requests succeed. A data SLI asks whether the data is correct, complete and recent. Three SLIs cover most pipelines:

- **Freshness.** The time since the last successful load. Compare it with the expected cadence (how often the load should run). The SLI is the fraction of checks where `now - last_success` is below the threshold.
- **Completeness.** Rows loaded, divided by rows expected from the source. Measure it per partition or per day.
- **Correctness.** A business rule that must always hold. For example, "every trade has a non-null instrument" (every trade names an instrument, not empty). Or "the sum of settled amounts equals the ledger total" (the ledger is the record of all money). Count the violations, the cases that break the rule.

A pipeline (a chain of data jobs) sends these as gauges and counters. Prometheus can then alert on them, just like service metrics. Freshness is a gauge that stores the timestamp of the last success:

```promql
time() - max by (pipeline) (pipeline_last_success_timestamp_seconds{pipeline="trades_daily"}) > 3600
```

This expression is true when the daily trades load is more than an hour late. The threshold must match the SLO. It must not be a random number.

> [!INTERVIEW] In the interview
>
> You may be asked how you would notice a daily report is wrong when every job succeeds. A strong answer adds freshness and completeness SLIs, each with a target. It also says that uptime alone cannot see stale or partial data.

> [!KEY] Key idea
>
> A data pipeline needs freshness and completeness SLIs. A successful job can still deliver stale or partial data.

### SLI, SLO and error budget math

An SLO is a target over a window, which is a fixed time period. An error budget is the allowed failure: `1 - SLO`. The budget in time is the window multiplied by that fraction.

| SLO | Window | Allowed downtime or failure |
|---|---|---|
| 99% | 90 days | 1% of 2160 h = 21.6 h |
| 99.9% | 30 days | 0.1% of 720 h = 43.2 min |
| 99.9% | 90 days | 0.1% of 2160 h = 2.16 h |

A target of ">99% uptime over rolling 90 days" allows about 21.6 hours of downtime. This holds for any 90-day window. One 6-hour outage uses about 28 percent of the budget. Two such outages in one month leave little room for a planned change.

> [!ANALOGY] Think of it like
>
> An error budget is like a monthly mobile data allowance. The SLO is the plan. The budget is the data you can use before extra charges start. Burn rate is how fast you use it. The analogy breaks. A data plan resets on a fixed billing date. An SLO window moves forward every day.

Be precise about "uptime". A request-based SLI counts failed requests, not minutes. A time-based SLI counts good minutes. The two give different numbers when traffic is uneven. An interview answer should name which one it uses.

> [!INTERVIEW] In the interview
>
> You may be asked to set an SLO for a service. A strong answer names the SLI, the window and the target. It converts the budget into minutes or requests. It says whether the SLI is request-based or time-based.

Error budget for a 99.9% SLO over 30 days, worked step by step:

```text
error budget fraction = 1 - 0.999          = 0.001
window                = 30 days * 24 h     = 720 h
budget                = 0.001 * 720 h      = 0.72 h = 43.2 min
one 20-minute outage  = 20 / 43.2          = 46 % of the budget
```

> [!KEY] Key idea
>
> The error budget is one minus the SLO, multiplied by the window. Every failure takes from it.

### Burn-rate alerts

Burn rate is how fast the budget is spent, compared with a steady rate. Burn rate 1 spends the budget exactly over the window. Burn rate 14.4 on a 30-day window spends 2 percent of the budget in one hour. That is because 14.4 times 1 hour is 14.4 hours. And 14.4 of 720 hours is 2 percent. A burn-rate alert pages (wakes up the on-call person) when the rate can threaten the budget soon. It uses two windows, so a brief spike does not page.

The multi-window pattern from the Google SRE workbook is a common industry practice. It needs both a long window and a short window to go over the threshold. So the alert stops quickly once the burn ends.

```mermaid
flowchart LR
  A["1 hour error ratio"] --> C{"Above 14.4 times budget"}
  B["5 minute error ratio"] --> D{"Above 14.4 times budget"}
  C --> E["Both true: page"]
  D --> E
```

*The page fires only when the long window and the short window both go over the threshold.*

A fast-burn page for a 99.9% SLO. Both windows must go over 14.4 times the 0.1 percent budget:

```yaml
groups:
  - name: orders-api-slo
    rules:
      - alert: OrdersApiFastBurn
        expr: |
          sum(rate(http_requests_total{job="orders-api", code=~"5.."}[1h]))
            / sum(rate(http_requests_total{job="orders-api"}[1h])) > 14.4 * 0.001
          and
          sum(rate(http_requests_total{job="orders-api", code=~"5.."}[5m]))
            / sum(rate(http_requests_total{job="orders-api"}[5m])) > 14.4 * 0.001
        labels:
          severity: page
```

> [!KEY] Key idea
>
> A burn-rate alert pages when the budget is spent fast enough to run out soon. Two windows stop brief spikes from paging.

### Blameless postmortems

A postmortem records what happened. It has the timeline (the order of events), the impact measured against the SLO, the contributing factors (the causes that added to the failure), and the actions that prevent it from happening again. Blameless means the document describes how the system allowed the failure. It does not blame a person. A postmortem that ends with "be more careful" is not finished. Each action item needs an owner, a due date, and a check that proves it works. An example check is an alert that fires in a replay test (a test that runs old events again). Another is a runbook step (written steps for a fix) that is automated.

```mermaid
flowchart LR
  I["Incident"] --> T["Timeline"]
  T --> M["Impact against the SLO"]
  M --> F["Contributing factors"]
  F --> A["Action with owner and proof"]
```

*The postmortem explains how the system allowed the failure. Each action ends in a check.*

A target of "zero recurring incidents of same type after 3 months" can only be measured if incidents are tagged by type. A tag is a label that marks the type. Without tags, you cannot say whether an incident came back.

A postmortem action item written so that it can be checked:

```text
action   alert on checkout p95 when payments.charge exceeds 1 s for 5 min
owner    payments team
due      2027-01-31
proof    replay of the 2026-01-08 incident fires the alert within 5 min
```

> [!KEY] Key idea
>
> A postmortem is blameless when it describes how the system allowed the failure. Each action needs an owner, a date and a proof.

## Architecture

```mermaid
flowchart LR
  App["Service with prom-client"] --> Metrics["/metrics endpoint"]
  Pipe[Batch pipeline] --> Metrics
  Metrics --> Prom[Prometheus]
  Exp[Kafka exporter] --> Prom
  Prom --> Rules[Recording and alert rules]
  Rules --> AM[Alertmanager]
  AM --> Chat[Slack channel]
  AM --> Page[Pager for page severity]
  Prom --> Graf[Grafana dashboards]
  App --> Logs[Structured logs]
  App --> Traces[Traces]
```

- The service and the batch pipeline both expose `/metrics`. Prometheus pulls from them on a schedule.
- Recording rules calculate heavy queries in advance. Alert rules compare the results with thresholds (limit values).
- Alertmanager, the tool that groups and sends alerts, routes them. Warning alerts go to chat. Page-level alerts go to on-call.
- Grafana, a dashboard tool, reads the same Prometheus data. Dashboards are for people to look at. Alerts are for the error budget.
- Logs and traces are for investigation. They are not the source of alerts.

## Code walkthrough

The TypeScript module below adds metrics to a Kafka consumer handler (the function that processes one message) with `prom-client`, a Node.js metrics library. It uses a counter for outcomes and a histogram for latency. It assumes `prom-client` is installed. It also assumes the handler is called once per message.

```ts
import { Counter, Histogram, Registry } from 'prom-client';

export const registry = new Registry();

export const eventsProcessed = new Counter({
  name: 'events_processed_total',
  help: 'Events handled by the trades consumer, by topic and outcome',
  labelNames: ['topic', 'outcome'] as const,
  registers: [registry],
});

export const processingSeconds = new Histogram({
  name: 'event_processing_seconds',
  help: 'Time spent handling one event',
  labelNames: ['topic'] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [registry],
});

type Event = { id: string; payload: unknown };

export async function handleEvent(
  topic: string,
  event: Event,
  process: (e: Event) => Promise<void>,
): Promise<void> {
  const stopTimer = processingSeconds.startTimer({ topic });
  try {
    await process(event);
    eventsProcessed.inc({ topic, outcome: 'ok' });
  } catch (err) {
    eventsProcessed.inc({ topic, outcome: 'error' });
    throw err;
  } finally {
    stopTimer();
  }
}

export function metricsHandler() {
  return async (_req: unknown, res: { end(body: string): void; setHeader(k: string, v: string): void }) => {
    res.setHeader('Content-Type', registry.contentType);
    res.end(await registry.metrics());
  };
}
```

- The counter has the labels `topic` and `outcome`. It never uses the event ID as a label. Event IDs go to logs. A label with event IDs would create one series per event.
- The histogram buckets cover 5 ms to 5 s. Choose them around your latency target. The defaults are not tuned to your service.
- `startTimer` returns a function. Calling it records the duration. The `finally` block runs on both success and failure. So the latency includes errors.
- The error path increments the `error` count and throws the error again. The consumer's retry or dead-letter logic (the code that handles failed messages) stays in charge. The metric only shows what happened.
- `registry.metrics()` returns the text that Prometheus reads. Mount `metricsHandler` on `/metrics` in the HTTP server.

The alert rule below sets a fast burn-rate page for a 99.9% availability SLO. It compares the error ratio with 14.4 times the 0.1 percent budget. It checks a one-hour window and a five-minute window.

```yaml
groups:
  - name: orders-api-slo
    rules:
      - alert: OrdersApiFastBurn
        expr: |
          (
            sum(rate(http_requests_total{job="orders-api", code=~"5.."}[1h]))
            / sum(rate(http_requests_total{job="orders-api"}[1h]))
          ) > (14.4 * 0.001)
          and
          (
            sum(rate(http_requests_total{job="orders-api", code=~"5.."}[5m]))
            / sum(rate(http_requests_total{job="orders-api"}[5m]))
          ) > (14.4 * 0.001)
        for: 2m
        labels:
          severity: page
        annotations:
          summary: Orders API is burning the 30-day error budget at 14.4 times the normal rate
```

- The long window (1 hour) shows the burn lasts. The short window (5 minutes) shows it is still happening. Both must go over the threshold.
- `for: 2m` removes noise from one scrape (a single read).
- The annotation states the result in plain words. A responder (the person who fixes the problem) should know the budget impact without opening the query.

Check the instrumented service from a shell (a command line):

```bash
curl -s http://localhost:3000/metrics | grep -E '^(events_processed_total|event_processing_seconds_bucket)' | head -n 12
```

Expected output: `events_processed_total` lines with `topic` and `outcome` labels. Also `_bucket` lines. The `_bucket` lines are cumulative, so each one includes the counts before it. Their `le` values run from 0.005 to 5, plus `+Inf`.

## Practical implementation

1. Create a folder with `package.json`. Install `prom-client` and `express`, a web server library. Add the module above as `metrics.ts`. Add a small HTTP server. It calls `handleEvent` for a simulated topic `orders.created`.
2. Expose `metricsHandler()` on `GET /metrics`. Start the server on port 3000.
3. Send 200 simulated events. Make 10 percent of them throw an error. Run the `curl` command above. Expected: the `outcome="error"` count is about one tenth of the `outcome="ok"` count.
4. Run Prometheus locally with the `prom/prometheus` image, a ready-made container. Add a scrape job for `localhost:3000`. Open the expression browser (the query page). Run the error ratio query from the PromQL section. Expected: a value near 0.1.
5. Run the `histogram_quantile` query for p95 over `event_processing_seconds_bucket`. Expected: a number between 0.005 and 5.
6. In the simulated loop, write a freshness gauge `pipeline_last_success_timestamp_seconds`. Stop the loop for 90 minutes. Then evaluate the freshness expression. Expected: true after the threshold passes.
7. Write a 5-line blameless postmortem for a failure you simulated. Include an SLO impact figure, calculated from the budget table. Expected: the figure matches the arithmetic.
8. Paste the `curl` output, the error ratio value, the p95 value and the postmortem into your notes.

Related lab: `lab-observability`. Related challenge: `mc-incidents`.

## Common mistakes

- **Alerting on CPU or on every error.** CPU does not show user impact. Alerts for every error create noise. Instead, alert on the error budget burn rate of an SLI that users feel.
- **User IDs or order IDs as metric labels.** Each unique value creates a series. Memory then grows without limit. Instead, put IDs in logs or traces. Keep labels to small fixed sets, such as topic and outcome.
- **Querying a raw counter.** The value is a total since restart. It means little alone. Instead, use `rate` or `increase` over a window longer than the scrape interval.
- **Averaging percentiles.** An average of p95 values across pods is not the p95 of the whole service. Instead, sum the histogram buckets by `le`. Then call `histogram_quantile` once.
- **Using only uptime for a data pipeline.** A job that succeeds with stale or incomplete data looks healthy. Instead, add freshness and completeness SLIs. Give each one its own target.
- **Writing "stability" as an SLO.** It cannot be measured. Instead, define the SLI as a ratio of good events to all events. State the window.
- **Postmortems with no action owner.** The same incident comes back. Instead, give each action an owner, a date and a test that proves it.
- **Dashboards without ownership.** A dashboard nobody reads has no effect on the error budget. Instead, link each alert to a runbook and to a dashboard. The team that gets paged should own them.

## What you can skip

- **Prometheus storage internals.** Know that data blocks are compacted (merged into smaller storage). Know that retention (how long data is kept) is a cost decision. You do not need the TSDB file format.
- **Tracing backend comparisons.** Know that traces show spans. Know that propagation (passing trace IDs between services) needs a shared trace context header. Vendor comparisons change too fast to help in an interview.
- **Writing exporters from scratch.** Know how to scrape and query an existing exporter, such as kafka_exporter or postgres_exporter. Writing a new one is a specialist task.
- **Grafana panel styling.** Know which panel answers which question. Pixel-level layout does not matter in an interview.
- **Log pipeline internals.** Know that logs should be structured JSON (a data format with named fields) with request and trace IDs. The shipping agent and index tuning belong to the platform team.

## References

- [Prometheus documentation](https://prometheus.io/docs/introduction/overview/)
- [Prometheus: Query functions](https://prometheus.io/docs/prometheus/latest/querying/functions/)
- [Prometheus: Histograms and summaries](https://prometheus.io/docs/practices/histograms/)
- [Prometheus: Alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)
- [Google SRE book: Service Level Objectives](https://sre.google/sre-book/service-level-objectives/)
- [Google SRE workbook: Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)
- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [Grafana documentation](https://grafana.com/docs/)
