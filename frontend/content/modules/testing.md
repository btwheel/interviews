## The idea in one minute

A test is a claim about behaviour that a user would notice. The best frontend tests describe what a person can see and do, and they fail when that changes. A test that checks internal state or a function call fails when the code is refactored, and passes when the screen is broken. So the first skill is choosing the level: the smallest test that can show the failure you fear. The second is keeping the suite fast and honest enough that the team trusts a red result.

## How it works

The usual split is unit tests for pure logic, component tests for a rendered unit with its real children, and end-to-end tests for a full flow in a real browser. The component level is where most frontend value sits. Query the screen the way a user would, through roles and names.

```ts
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartButton } from "./CartButton";

test("adds the item and announces the new count", async () => {
  const user = userEvent.setup();
  render(<CartButton productId="p-1" />);

  await user.click(screen.getByRole("button", { name: "Add to cart" }));

  expect(await screen.findByRole("status")).toHaveTextContent("1 item in cart");
});
```

The network is mocked at the boundary, with a tool such as Mock Service Worker, so the component's real fetch code still runs. Playwright covers the flows that cross pages, and it waits on web-first assertions that retry until the condition holds.

## Choices and trade-offs

| Level | What it costs | Choose it when |
| --- | --- | --- |
| Unit test of a pure function | Cheap and fast, but blind to rendering | The logic has rules, such as price rounding or date windows |
| Component test with a DOM | Slower, and a mocked network needs care | A component has states, forms or keyboard behaviour |
| End-to-end test in a browser | Slow and sometimes flaky, with real infrastructure | A flow spans pages, sessions or the real backend |
| Visual regression | Needs review of every intended change | Shared components whose look must not drift |

## Where it breaks

- **A test passes and the feature is broken.** It finds the button by a test id, and a modal now covers that button. The test still clicks it and passes. Prefer role and name queries, which fail when the user cannot reach the control.
- **A flaky end-to-end test.** A fixed sleep guesses the timing. Replace it with an assertion that waits for the visible result, and record the trace when it fails.
- **Mocks drift from the backend.** The mock returns a shape the server no longer sends, and both sides stay green. Use contract tests against the schema, or record real responses and refresh them.
- **A snapshot is accepted without reading.** The diff is large and the reviewer approves it. Keep snapshots small, or replace them with assertions on the parts that matter.
- **Tests share state.** One test logs in and the next depends on it. Each test should set up its own data and clean up after itself.

## What AI gets wrong here

- It tests implementation details, such as calling an internal hook or counting state updates. Catch it by changing the markup without changing the behaviour and rerunning the test.
- It queries by `data-testid` for everything. Catch it by asking which role and name the user would use.
- It mocks the component under test, so the test proves only the mock. Catch it by checking which imports the test replaces.
- It writes the test from the code it just wrote, so it confirms the bug. Write the expected behaviour from the requirement first.

## In the interview

Start with the risk: what would hurt the user if it broke? Then choose the level for that risk, and say why the other levels are too slow or too blind. Name the tools you would use and what you would mock. Explain how you keep the suite trustworthy: no fixed sleeps, isolated data, and a rule that a flaky test is fixed or removed in the same week. Finish with how you test AI-written code, by writing the behaviour first and running a mutation check to see whether the tests fail when the logic is wrong.

A good closing line: "I would write the test from the requirement, run it against the old code to see it fail, and only then accept the generated implementation."
