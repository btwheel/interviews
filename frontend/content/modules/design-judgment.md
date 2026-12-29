## The idea in one minute

When code is cheap, the expensive part of a screen is deciding what it should say, what the user should do first, and what happens when the data is missing or wrong. Design judgement for an engineer is the ability to make those calls with reasons, to read a generated screen and see what is wrong with it, and to push back when a design asks the product to do something it cannot. You do not need to be a designer. You need the vocabulary and the habit of checking each state.

## How it works

Judge a screen in a fixed order. First, the hierarchy: what is the one thing the user came to do, and does it look like the main thing? Second, the states: empty, loading, error, partial, and the normal case. Third, the words: are the labels verbs that name the result, and do the errors say what to do next? Fourth, spacing and alignment, which should follow a scale so that similar things look similar.

```text
Screen: Invoices
1. Primary action: "New invoice" is the largest button. Correct.
2. States:
   empty    -> "No invoices yet" with "Create invoice" as the only action
   loading  -> skeleton rows with the same heights as real rows
   error    -> "Invoices did not load. Try again." with a retry button
   partial  -> totals shown; the failed section says "Payments unavailable"
3. Copy:  "Save" not "Submit"; "Delete invoice?" names the object
4. Spacing: 8 px scale; no value between 12 and 16 px
```

A review written this way names one problem per line, with the state or element it affects. A vague review such as "make it cleaner" gives the designer nothing to act on.

## Choices and trade-offs

| Pattern | What it costs | Choose it when |
| --- | --- | --- |
| Skeleton loading | Code to match the real layout, which drifts over time | The layout is known and loads in a second or two |
| Spinner | Gives no sense of what is coming | The area is small or the wait is brief |
| Inline error | Takes space in the form or the list | The fix belongs to one field or one row |
| Full-page error | Blocks everything, including what still works | The whole screen cannot show anything useful |
| Confirmation dialog | Adds a step and interrupts flow | The action is destructive and cannot be undone |

## Where it breaks

- **Every state is designed for the happy path.** The empty list shows a blank white area, and the error shows a code. Make each state a line item in the review, not an afterthought.
- **The primary button competes with the secondary one.** Two solid buttons of equal weight force the user to read. Make one filled, the other text or outlined.
- **Copy describes the system, not the user.** "Request failed with status 500" tells the user nothing. Say what happened and what to do next.
- **Spacing drifts by one pixel.** Each component is correct alone, and the page looks uneven. Use the token scale and review new values.
- **A design needs data the backend does not return.** A "last seen" line with no timestamp in the API cannot be built. Raise it before the design is approved.

## What AI gets wrong here

- It fills every card with a number, a badge and an icon. Catch it by asking which of these the user needs to decide, and removing the rest.
- It invents a metric or a status label the product does not have. Catch it by checking every label against the data contract.
- It writes errors such as "Something went wrong". Catch it by asking what the user should do after reading the message.
- It uses one font weight for everything and calls the hierarchy done. Catch it by squinting at the screen or viewing it at a smaller size.

## In the interview

When an interviewer shows a screen, start with the user's job: "What is the person trying to do here, and how often?" Then go through the hierarchy, the states and the words, in that order. When you push back on a design, do it with the reason and an alternative: "This asks the user to compare six numbers at once. Could we show the two that drive the decision and link to the rest?" Name the trade-off you accept, such as a simpler screen that hides detail behind one extra tap.

A good closing line: "I would not sign off this screen until the empty, error and partial states are designed, because those are the states users see on their worst day."
