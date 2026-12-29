## The idea in one minute

A frontend system design round asks you to design a user interface and the data behind it, in about an hour, out loud. The interviewer does not want the prettiest layout. They want to see you turn a vague product request into requirements, a data contract, a component tree, a state plan, and a list of what fails. Good answers are ordered: they ask before they draw, they name the expensive parts, and they stop each decision where the next one begins.

## How it works

Work in this order and say the order aloud. Requirements first: who uses it, on which devices, how fresh the data must be, and what happens when the network fails. Then the API and the data shape, because the UI follows the data. Then the component boundaries and where each piece of state lives. Then performance, accessibility and failure states. Take the worked example of an autocomplete field.

```text
Input (combobox)
  |-- debounce keystrokes, abort the previous request
  |-- cache: query -> results, least recently used, bounded size
  v
GET /api/suggest?q=...&limit=8  ->  [{ id, label, group }]
  |
Listbox (role=listbox)
  |-- options with stable ids, aria-activedescendant for focus
  |-- keyboard: arrow keys, Enter selects, Escape closes
  v
onSelect(id) -> parent owns the chosen value
```

Two details separate a strong answer. The response for an old query must never overwrite the list for the current query, so each request is aborted or ignored when a newer one starts. The input keeps focus while the list updates, and the list announces its count through a live region, so keyboard and screen reader users are not lost.

## Choices and trade-offs

| Design choice | What it costs | Choose it when |
| --- | --- | --- |
| Debounce the request | Results lag a little behind typing | The server is expensive or the results change little per keystroke |
| Client cache of results | Memory, and stale results until expiry | Users repeat queries, such as deleting a character and typing it again |
| Server-side ranking | A round trip for every query | The ranking uses data the client does not have |
| Virtualised list | Harder focus and find-in-page | The result set can be very large, which the limit normally prevents |
| Optimistic selection | A rollback path is needed | The selection has no server check before it is shown |

## Where it breaks

- **An old response replaces the new list.** The slow request for "ca" arrives after "cat". Abort the older request, and compare the query before you set state.
- **The list flickers on every keystroke.** Each query clears the list before the new one arrives. Keep the previous results visible until the new ones arrive, and show a small pending mark.
- **Composition input breaks.** Languages that use an input method send intermediate text. Honour the composition events, and do not send a request for each partial string.
- **Focus leaves the field.** The list is rendered in a portal and takes focus on mount. Keep focus in the input and move only the virtual pointer.
- **The cache grows without limit.** A long session fills memory. Bound the cache by size.

## What AI gets wrong here

- It draws the component tree first and never asks about requirements. Ask it for three clarifying questions before any design.
- It sets a fixed debounce without a reason. Ask it what the server cost is and what the user sees while waiting.
- It forgets the race between responses. Catch it by typing quickly in the browser with throttling on.
- It treats accessibility as a checklist at the end. Ask it where focus sits after each key press and check the answer in the accessibility tree.

## In the interview

Use the order: requirements, data, components, state, performance, accessibility, failure. Spend the first five minutes on questions, and say what you are assuming. Draw the data contract before the boxes. Name one place where state lives and why, and one place where it does not. Then pick two deep dives, the race condition and the keyboard model, and explain each with its failure and its fix. Close with the trade-off you would revisit at scale.

A good closing line: "I would ship it with the cache bounded and the race handled, then measure the request rate before I add server ranking."
