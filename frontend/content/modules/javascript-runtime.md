## The idea in one minute

JavaScript in the browser runs on one thread. Your code, the event handlers and the promise callbacks take turns with the browser's work: layout, paint and input. The event loop decides who goes next. Most bugs that look random, such as a stale value, an update after unmount or a click that lands late, come from a wrong guess about that order or about who still holds a reference.

## How it works

The loop takes one task from the task queue, runs it to completion, then drains the microtask queue completely before it takes another task. The browser may render between tasks, but never in the middle of one.

```text
run one task -> drain all microtasks -> maybe render -> next task
tasks:       setTimeout, click and input events, network callbacks
microtasks:  promise callbacks, queueMicrotask, MutationObserver
```

A promise callback never runs synchronously, even when the promise is already resolved. So code after `.then()` always runs before the `.then()` callback, and a timer callback always waits for the current task and its microtasks to finish.

Closures capture variables, not values. A function created in a loop that uses `var` sees one shared variable, while `let` gives each iteration its own binding. `this` is set by the call site, not by where the function was written. Arrow functions take `this` from the enclosing scope, which is why they suit callbacks and class fields.

For cancellation, `AbortController` gives a signal that fetch and event listeners understand. A search box that starts a new request on each keystroke should abort the previous one and ignore any late answer:

```js
let controller
async function search(query) {
  controller?.abort()
  controller = new AbortController()
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
    return await res.json()
  } catch (error) {
    if (error.name !== 'AbortError') throw error
  }
}
```

An aborted fetch rejects with an `AbortError`. Treat that as a normal outcome, not as a failure.

## Choices and trade-offs

| Technique | What it costs | Choose it when |
| --- | --- | --- |
| Debounce | The result arrives after a pause, so feedback is late | The final value matters, such as a search query |
| Throttle | Some intermediate events are dropped on purpose | You need regular updates, such as scroll position |
| `AbortController` for stale requests | Each caller must handle the abort error | A newer request makes the old answer useless |
| `queueMicrotask` | Runs before the browser can render or handle input | You must finish a small step before the next paint |
| `setTimeout` to yield | Adds delay between chunks | A long loop must let input run in between |

## Where it breaks

- **A memory leak from a listener.** A component adds a `window` listener and never removes it. Each mount adds one more, and the handler keeps the old component's data alive. Remove it in the cleanup, or pass an `AbortSignal` to `addEventListener` and abort it on unmount.
- **A timer that keeps firing.** An interval is created in a closure and its id is lost. Store the id and clear it when the work ends.
- **Out-of-order responses.** Two searches run. The second answer arrives first, and the first answer then overwrites it. Abort the old request or compare the query before you set state.
- **A detached DOM tree held by a closure.** A cache keeps a reference to removed nodes. The page memory grows with each navigation.

## What AI gets wrong here

- It says `setTimeout(fn, 0)` runs "immediately". It runs after the current task and every queued microtask, which can be much later.
- It writes a debounce that loses the last call, or one that fires on the leading edge when the requirement needed the trailing edge. Ask for the exact behaviour and test the last call.
- It uses `this` in an arrow function inside an object method and expects the object. Check where `this` comes from.
- It adds `AbortController` to a request and forgets that the caller must catch the `AbortError`. Run the cancel path once and read the console.

## In the interview

Describe the model before the fix: one thread, tasks, microtasks, render opportunities. Then name the symptom and the order that causes it. "The second response wins because the first arrives last. I will abort the earlier request and ignore its result."

A strong close: "I would reproduce the race with a slow network throttle, add the abort, and confirm that the stale result never reaches the state. Then I would check the listener count in a heap snapshot after navigating back and forth."
