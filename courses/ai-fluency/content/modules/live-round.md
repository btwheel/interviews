## The idea in one minute

A live round tests how you work, more than what you produce. With AI allowed, the tool does the typing. You do the framing, the checks and the decisions, and you show them out loud. The round lasts about an hour, so time management is part of the test. Your aim is to show that you can direct the tool, notice when it is wrong, and explain what you accepted and why.

## How it works

Plan the hour in five blocks, and check the clock at the end of each one:

```text
0-5    frame:   restate the task, ask which tools are allowed, ask what done looks like
5-15   read:    the code, the file or the brief, before any prompt
15-45  work:    small guided prompts, one check after each, one decision said aloud
45-55  verify:  run it or recount it, test one edge case, cut what you cannot explain
55-60  close:   what you did, what you left out, what you would do next
```

Public accounts point the same way. Canva says it looks at how candidates break down ambiguous requirements, make technical decisions, and find and fix issues in AI-generated code. Candidate reports from Meta's AI-enabled coding round say that reading the existing code first helped, that small guided prompts worked better than whole-solution requests, and that approach counted for more than finishing every part. These are reports, not the employers' scoring sheets. Some employers forbid real-time AI altogether, so ask first.

Two walk-throughs show the same shape. An engineer is asked to fix a checkout bug where a discount applies twice after a refresh. They read the cart code, find the discount written both to state and to the URL, and prompt: "In cart.ts, the discount is applied in two places. Show both lines and say which one runs on refresh. Change nothing yet." After the answer, they make one fix, run the test, and say aloud why the second write is removed. A non-engineer is given a product launch brief and a budget sheet. They read both first, then ask the model for one checkable step: total spend by channel. They recount it with a pivot table, find one line in a different currency, and say so before building the plan. They reduce the social plan to a sketch and state why.

## Choices and trade-offs

| Approach | What the interviewer sees | Choose it when |
| --- | --- | --- |
| Whole-solution prompt | A fast result with little visible reasoning | Almost never; the interviewer learns nothing from it |
| Small guided prompts | Steps, checks and decisions | The default for most of the round |
| Work by hand | Your own speed and precision | A step is quicker to do yourself than to describe |
| Stop and talk | Your reasoning on a trade-off | The answer turns on a choice the interviewer may want to hear |

## Where it breaks

- **You accept a long answer and cannot explain one line.** Symptom: silence when asked why. Cause: you accepted before reading. Fix: read it line by line, ask the model to explain one part, and cut what you cannot explain.
- **You run out of time on the last of five parts.** Cause: no time plan. Fix: check the clock at each milestone, and cut scope out loud at the midpoint.
- **The model invents a function that does not exist.** Symptom: an error on the first run. Cause: the prompt had no real code in it. Fix: paste the real excerpt, ask again, and run the result.
- **You keep prompting after the answer is obvious.** Cause: the tool has become a habit. Fix: make the obvious decision by hand, and say so.

## What AI gets wrong here

- It writes code that compiles but ignores the existing names and style. Ask for the nearest existing example first.
- It defends its own output with confidence. Ask it which case it did not test.
- It summarises a file it only partly read. Ask it to list the rows or lines it used.
- It answers an easier question than the one you asked. Restate the question and check that the answer matches it.

## In the interview

Use about 60 to 90 seconds for "How did you use AI in the round?" Start with the rules: "I asked which tools were allowed, then read the material before I prompted." Then the method: "I worked in small steps, checked each result by running or recounting it, and said aloud each change I accepted." Finish with the honest close: "I did not finish one part, so I cut it out loud and listed what I would do next." If the interviewer forbids real-time AI, follow the rule, and say that you will work without it.
