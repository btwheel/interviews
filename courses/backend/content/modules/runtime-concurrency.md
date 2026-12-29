## The idea in one minute

A process has its own memory. Threads inside one process share that memory, which makes them cheap to talk to and easy to break. Concurrency is a way to structure many tasks in flight at once. Parallelism means that several of them run at the same instant on several cores. Most backend code spends its time waiting on a database, a network call or a disk, so the first question is always: is this work waiting or computing?

Little's law gives a quick sizing rule. Average work in flight equals throughput times average latency, written L = λW. A service that handles 200 requests per second with an average latency of 0.5 seconds keeps about 100 requests in flight. You need at least that much capacity, plus headroom.

## How it works

Three models cover most backend runtimes.

- **Threads** run in parallel on several cores. Each costs memory and scheduling time, so a few hundred are fine and a hundred thousand are not.
- **Event loops** run many tasks on one thread. A task yields while it waits for I/O. Anything that blocks, such as a synchronous driver call or a long CPU loop, stops every other task on that loop.
- **Goroutines** are Go's lightweight tasks. The runtime multiplexes many of them onto a smaller set of OS threads, so blocking I/O does not hold a thread.

Here is an asyncio call that bounds one slow dependency and cancels it when time runs out:

```python
import asyncio

async def fetch_price(client, sku: str) -> float:
    async with asyncio.timeout(0.3):
        resp = await client.get(f"/prices/{sku}")
        return resp.json()["amount"]

async def fetch_all(client, skus: list[str]):
    return await asyncio.gather(
        *(fetch_price(client, s) for s in skus),
        return_exceptions=True,
    )
```

The timeout cancels the awaited call, so the work stops instead of running on after the caller gave up. Without that, a slow dependency keeps sockets and memory busy long after the answer is useless.

Races are the other half of the story. Two requests that read a balance of 100 and each withdraw 80 both pass a check-then-act sequence. The fix is one atomic operation, such as a conditional update that changes the balance only when it is still enough. A deadlock needs four conditions at once: mutual exclusion, hold and wait, no preemption, and circular wait. Break any one, usually by taking locks in a fixed order.

## Choices and trade-offs

| Choice | What it costs | Choose it when |
| --- | --- | --- |
| Event loop with async I/O | Any blocking call stalls every task | Most of the time goes to waiting on network or disk |
| Thread pool | Memory per thread, and a limit you must set | Blocking library calls that release the GIL, or legacy code |
| Process pool | Startup cost, and data must be serialised | CPU-bound Python work that needs several cores |
| Goroutines | Shared state needs channels or locks, and care with leaks | Many concurrent I/O tasks in Go, with clear ownership |
| Bounded worker queue | Overflow must be rejected or shed | You need a predictable ceiling under load |

## Where it breaks

- **A blocking call in an async handler.** Symptom: p99 rises for every endpoint at once, while CPU looks low. Cause: a synchronous client or `time.sleep` holds the event loop. Fix: use an async driver, or move the call into a thread with `asyncio.to_thread`.
- **An unbounded queue.** Symptom: memory climbs and latency explodes under load, then the process is killed. Cause: work waits in a queue with no limit. Fix: bound the queue, set a timeout, and return a fast error when it is full.
- **No timeout on an outbound call.** Symptom: every worker waits on one slow service and the whole service stops answering. Fix: a deadline on each call, passed down through the call chain.
- **A check-then-act race.** Symptom: two requests succeed where only one should. Cause: the check and the write are separate steps. Fix: one atomic update, or a lock held across both.
- **Inconsistent lock order.** Symptom: the service hangs with no error and no crash. Fix: acquire locks in one fixed order, and use timed acquisition where the library allows it.

## What AI gets wrong here

- **It recommends threads for CPU-bound Python.** The GIL lets only one thread run Python bytecode at a time in the standard CPython build. Catch it by checking whether the slow code runs Python or waits on I/O, using a profile.
- **It puts `time.sleep` or a sync client inside an async function.** Catch it by running the service with asyncio debug mode on, which logs callbacks that run longer than 100 ms.
- **It creates a new HTTP client for every request.** Connections then never pool. Catch it by counting open sockets under load.
- **It declares a race fixed because a single test passes.** Catch it with a stress test that runs many concurrent calls, or with `go test -race` for Go code.

## In the interview

Answer in about 75 seconds. First ask whether the work is I/O-bound or CPU-bound, because that decides the tool. Then name the model you would use and the one thing that stalls it. Give a limit: a bounded pool or queue, a timeout, and what happens when the limit is hit. Finish with how you would measure the result, such as wait time in the pool and p99 before and after.

If the interviewer asks about the GIL or goroutines, keep it to one precise sentence each. Depth shows when you add the trade-off, not when you list more terms.
