## The idea in one minute

Reliability is a promise you can measure. A service level indicator (SLI) is the measurement, such as the share of requests that succeed in under 300 ms. A service level objective (SLO) is the target for that measurement over a window, such as 99.9 percent over 30 days. The gap between the target and perfect is the error budget. While budget remains, the team can ship risky changes. When it runs out, feature work waits and stability comes first.

Most outages are not one broken machine. A slow dependency holds threads, queues fill, callers retry, and the retries multiply the load. Reliability work is mostly about breaking that chain before it spreads.

## How it works

The arithmetic of an SLO is worth doing in your head. 99.9 percent over 30 days leaves about 43 minutes of full outage. 99.99 percent leaves about 4.3 minutes. Each extra nine costs far more than the one before.

Retries are the most common amplifier. If each of three layers makes three attempts, the deepest service can receive 27 calls for one user request. Retry at one layer only, and give every retry a backoff with full jitter:

```text
client --deadline 2 s--> API --deadline 1.5 s--> orders --deadline 1 s--> payments
                          |                         |
                  one retry layer only     breaker open: fail fast
retry sleep = random(0, min(cap, base * 2^attempt))      (full jitter)
```

The deadline shrinks as the request goes down the chain. Each call receives the time the user is still willing to wait, so a payment call never runs after the user has given up.

A circuit breaker has three states. Closed lets calls through. Open rejects them at once for a cooldown. Half-open lets a few trial calls through and decides from their result. A bulkhead gives each dependency its own connection pool, so one slow dependency cannot take every thread. Load shedding rejects excess requests early, with 503 or 429, because queued work the caller has already abandoned is pure waste. Graceful degradation returns a reduced but useful response, such as the page without recommendations, instead of a 500 for the whole page.

## Choices and trade-offs

| Mechanism | What it costs | Choose it when |
| --- | --- | --- |
| Retry with backoff and jitter | Slower failure, and extra load if unbounded | The error is transient and the operation is safe to repeat |
| Circuit breaker | Fast failures during open state, and a wrong trip blocks good traffic | A dependency fails in bursts and waiting makes it worse |
| Bulkhead (separate pool) | Less sharing, and idle capacity in each pool | One caller can starve the others through a shared resource |
| Load shedding | Some users get errors on purpose | Demand can exceed capacity and queueing only adds latency |
| Graceful degradation | A reduced feature set must be designed and tested | A non-critical part can fail without blocking the core task |
| Warm standby failover | Cost of idle capacity, and replication lag | The recovery time target is shorter than a rebuild |

## Where it breaks

- **Retry storm after a blip.** A payment provider restarts for ten seconds. Every client retries at the same moment, and the new instances fall over again. Cause: retries without jitter and without a budget. Fix: exponential backoff with jitter, a retry budget (for example, retries may add no more than 10 percent extra load), and a breaker.
- **Timeouts that outlive the caller.** The client gives up at 2 s, but the server keeps working for 30 s and writes the order anyway. Cause: no deadline travels with the request. Fix: pass the deadline with the request, and check it before each expensive step.
- **A breaker that trips too much.** One breaker wraps the whole client, so a slow report endpoint opens the circuit for checkout too. Fix: one breaker per operation that fails independently.
- **Failover never tested.** The standby database is 40 minutes behind, and nobody noticed because replication lag was not alerted. Cause: recovery was never exercised. Fix: scheduled game days and an alert on lag.
- **Capacity planned from averages.** CPU sits at 40 percent on average, then one email campaign doubles requests for ten minutes. Fix: plan for peak with headroom, and test the load shedder at that peak.

## What AI gets wrong here

- It adds a timeout and three retries to every call and calls the code resilient. Ask which timeout is the deadline across the whole chain, and what happens after the last retry.
- It retries every error, including 400 and 422. Check the status codes: only transient errors such as timeouts, 429 and 503 are worth a retry, and only for operations that are safe to repeat.
- It invents an SLO target without a user-facing definition. Check that each SLI is measured from the user's side of the request.
- It wraps a call in a circuit breaker that never reaches the remote service. Check with a trace or a test that the breaker wraps the call you think it does.
- It writes a disaster recovery plan with no RPO or RTO. Ask it to state both numbers, then compare them with the restore time you measured, not the one you hoped for.

## In the interview

Start with the promise: "What does the user see when this works, and what is the SLO?" Then follow one request through its dependencies and name each place it can wait. For each wait, propose the matching mechanism: a deadline, a bounded retry, a breaker, a shed threshold. Say what you deliberately give up during a failure. State the RPO and RTO for the data. Close with how you would test it: inject the fault in staging and run a game day, instead of trusting the design on paper.
