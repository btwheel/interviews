## The idea in one minute

React does two jobs with a component. Rendering calls your function to describe the UI for the current state. Committing applies the difference to the DOM. Most surprises in React come from forgetting that a render is only a calculation: it reads a snapshot of state, it may run more than once, and it must not change anything outside itself. When you keep that model in mind, keys, effects, refs and memoisation stop being magic.

## How it works

A state update does not change the variables already in the running function. It schedules a new render, and that render reads a new snapshot. An event handler therefore sees the value from the moment of the click, even if it awaits something later:

```jsx
function Counter() {
  const [count, setCount] = useState(0)
  function handleClick() {
    setCount(count + 1)
    setCount(count + 1) // still adds one: both calls read the same snapshot
  }
  return <button onClick={handleClick}>{count}</button>
}
```

Use the updater form when the next value depends on the previous one: `setCount(c => c + 1)`.

React identifies children by their position and their `key` within a parent. A list with `key={index}` reuses component state for the wrong item when items are inserted or reordered. A stable key from the data keeps the state with the item. Changing a key on a component forces a remount, which is a useful way to reset a form.

An effect runs after commit and synchronises the component with something outside React, such as a socket, a subscription or a DOM API. It is not the place for derived values. If a value can be computed from props or state during render, compute it there. Effects also run twice in development under Strict Mode, so a cleanup that is missing shows up quickly.

Refs hold a mutable value that does not cause a render. They suit DOM nodes and timers. Reading or writing `ref.current` during render breaks the render model, because the output then depends on something that React cannot track.

## Choices and trade-offs

| Technique | What it costs | Choose it when |
| --- | --- | --- |
| Move state down to the component that uses it | Props change shape when the tree is refactored | Only one subtree reads the value |
| Pass children as composition | The parent owns more of the layout | A wrapper needs to vary its content, not its logic |
| Context | Every consumer re-renders when the value changes | A few values are read across many levels, and they change rarely |
| `startTransition` | The update may show older content for a moment | A filter or a large list update must not block typing |
| `memo` and `useMemo` | Memory and a comparison on every render | A profile shows the same expensive render with equal props |
| Error boundary | A class component to write and maintain | A subtree should fail without breaking the whole page |

## Where it breaks

- **A context value that changes on every render.** The provider passes a new object literal each time, so every consumer re-renders even when nothing it reads has changed. Memoise the value or split the context.
- **A stale closure in an effect.** An interval reads `count` from the first render and never sees new values. Use the updater form, or list the dependency and clean up.
- **An effect used for a derived value.** Setting state inside an effect after each change causes an extra render and a flash of the wrong value. Compute the value during render.
- **An error boundary that misses the failure.** Errors thrown in event handlers and async code are not caught by a boundary. Handle them with try and catch and set an error state.

## What AI gets wrong here

- It wraps every handler in `useCallback` and every value in `useMemo`. Ask for the profile that justifies each one, and remove those without evidence.
- It puts fetched data in an effect and copies it into state without a reason. Ask whether the data belongs to a server-state library or to the URL.
- It lists dependencies by removing the warning rather than fixing the cause. Ask it to explain why each dependency is needed.
- It says React Compiler makes all memoisation unnecessary. It removes much of it, but the rules of React still apply, so check the compiler's output and the lint results.

## In the interview

Start with the render and commit split, then say what each hook reads and writes. "The handler reads the snapshot from the click, so two updates in one handler need the updater form." That sentence shows you can predict the output, which interviewers test directly.

A strong close: "Before I memoise, I would profile the component, check whether the state can move down, and confirm that the effect is really synchronising with something outside React."
