## The idea in one minute

When a user says checkout is slow, you have a question and no answer yet. Observability is the ability to answer new questions from the data your system emits, without shipping new code. It rests on three signal types. Metrics are numbers aggregated over time: cheap to store, quick to query, good for "is something wrong". Traces follow one request across services: good for "where did this request wait". Logs are discrete events with detail: good for "what exactly happened in this case". Each answers a different question, and a shared trace ID links them.

Alerts are the other half. A page should mean that a user is hurt now. An alert on CPU at 80 percent wakes someone for a state that may be harmless. An alert on the error budget burning fast points at the thing users feel.

## How it works

A request enters the API. The service records a histogram of its duration and a counter of errors, and opens a span for the outbound call to the database. The span carries the trace ID, and the same ID is written into each log line for that request. The metric shows that p99 has risen, the trace shows an 800 ms wait on one database call, and the log shows the lock timeout for that exact request.

Label choice decides what the metrics store costs. Every unique combination of label values is a separate time series. A label carrying user IDs creates one series per user, and storage and query cost grow with it. Keep labels to bounded sets such as the route template, the method and the status class:

```text
http_server_request_duration_seconds_bucket{route="/orders/{id}", method="GET", status_class="5xx", le="0.5"}
  bounded:    route template, method, status class          OK
  unbounded:  user_id, order_id, raw URL, email address     cardinality explosion
```

Two methods shape dashboards. RED (rate, errors, duration) suits request-driven services. USE (utilisation, saturation, errors) suits resources such as CPU, disks and connection pools. Saturation is the signal people forget. A growing queue warns you before a resource reaches 100 percent.

OpenTelemetry gives one set of APIs and one protocol, OTLP, for all three signals, so you can change back ends without rewriting instrumentation. It does not decide what is worth measuring.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Metrics | Low detail; labels must stay bounded | You need trends, dashboards and alerts |
| Traces | Sampling at volume; tail sampling needs a collector with memory | A request crosses several services |
| Logs with trace IDs | High volume and storage cost | You need the exact event behind one request |
| Symptom alerts (SLO burn) | Can be slower than a resource alert for a sharp cause | Users feel the failure and you page only for that |
| Cause alerts (CPU, disk) | Frequent noise and false pages | The cause is a hard limit that stops service, such as a full disk |

## Where it breaks

- **A label explodes the metrics store.** A team adds customer_id to a request histogram. The series count goes from thousands to millions, queries time out and the bill rises. Fix: remove the label, and put the ID on a span attribute or a log line.
- **Head sampling drops the trace you need.** A 1 percent head sample keeps about one in a hundred errors, decided before the request finishes. Fix: keep every error trace with tail sampling in a collector, or sample by rule.
- **Alerts get muted.** A CPU alert fires every night at a scheduled batch job that is harmless. People mute the channel, and the real page is lost with it. Fix: alert on user impact, and delete every alert that nobody acted on last month.
- **An incident with no commander.** Five engineers debug in five threads, and the status page says nothing for an hour. Fix: name an incident commander, a communications lead and a scribe at the start, and keep one timeline.
- **A postmortem that names a person.** The report says an engineer deployed without checking, and the next incident is hidden from the team. Fix: describe the conditions that let the mistake reach users, and the actions that would catch it. A blameless postmortem keeps the facts and drops the blame.

## What AI gets wrong here

- It proposes a metric for every field of the request. Ask for the set of values each label can take, and reject any label whose set is unbounded.
- It logs user emails and tokens, because the example input contained them. Check every log statement against a list of fields that must never be logged.
- It makes CPU and memory alerts the first page. Ask which user-visible symptom each alert protects.
- It treats OpenTelemetry as a storage product. Check that the collector and the storage choice are separate decisions in your design.
- It writes a postmortem that sounds complete and names a root cause it never checked. Compare each claim with the timeline and the log lines.

## In the interview

Begin with the question: "What do users see, and which signal shows it first?" Name the three signals and what each answers. Then describe how you would page: a symptom alert from the SLO, a dashboard by RED and saturation, and a trace to find the slow hop. For a live incident, name the roles, the first five minutes, and the rule that mitigation comes before root cause. End with the postmortem: a timeline, the contributing conditions, and actions with an owner and a date.
