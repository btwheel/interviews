## The idea in one minute

A vague request produces a confident, generic result. The fix is not a longer prompt. It is a spec: the outcome, the audience, the limits, and the test that says the work is done. Once the spec exists, you split the work into steps small enough to check, and you check each one before you let the next one start.

This is the same discipline a manager applies to a project brief. It works for a hiring plan, a campaign, a contract review or a dashboard, not only for software.

## How it works

Start by making the model ask. When a request has gaps that would change the answer, tell it to list the questions and wait. You are buying a few minutes to avoid a wrong plan.

Then write the spec in four blocks. Scope says what is in. Out of scope says what is not, because most drift comes from things nobody excluded. Acceptance criteria are yes or no tests. Assumptions are facts you did not supply, marked as such.

```text
SPEC
  outcome:      an approved first-year plan the director can take to finance
  scope:        roles, timing, data sources for three named questions
  out of scope: salaries, office space, hires outside the current region
  criteria:     total cost under the ceiling; each question has a named data source;
                every role has a start month
  assumptions:  marked ASSUMPTION, each with the person who can confirm it

PLAN
  step 1  ...  check: <a test you can run in under 15 minutes>
  step 2  ...  check: ...
```

Each step produces one thing you can inspect. A step that produces "the analysis" is too big. A step that produces "the list of data sources with owners" is small enough to check.

Spec-driven work keeps the spec in a file, not in one chat. Later sessions start from the same definition, and a change to the spec is a visible decision rather than a drift.

Delegate by risk and by your ability to judge the result. Hand the model formatting, first drafts and search across material you can check. Keep the decisions that carry consequences, such as people, money and commitments, for yourself.

## Choices and trade-offs

| Approach | What you gain | Choose it when |
| --- | --- | --- |
| Ask questions first | Fewer wrong assumptions | The request is ambiguous and the answer depends on the gaps |
| Write a spec file | A shared definition that survives sessions | The work spans several sessions or several people |
| Small steps with checks | Errors caught early and cheaply | The output is long, costly or hard to undo |
| One large generation | Speed for a trivial task | The output is short and you can judge it at a glance |
| Do it by hand | Full control and no review cost | The decision is sensitive or your judgement is the point |

## Where it breaks

- **Scope creep.** The spec omits what is out of scope, and the plan grows a payroll section nobody asked for. Symptom: the document is twice the size of the brief. Fix: write the out-of-scope list before the scope.
- **Invented numbers.** The model fills the budget with plausible figures. Symptom: a headcount cost that matches no input. Fix: forbid unsourced numbers, and mark each assumption.
- **Checks that cannot fail.** "The plan looks good" is not a check. Symptom: every step passes and the result is still wrong. Fix: write checks with a clear fail condition, such as a named owner for each source.
- **Long unreviewed runs.** An agent works for an hour on step five before anyone reads step one. Symptom: a finished result that rests on a wrong early choice. Fix: stop at each checkpoint and read the output before continuing.

## What AI gets wrong here

- It starts writing before it has enough facts, and it presents its guesses as requirements. Ask it to list questions first, and to mark assumptions.
- It produces a plan with many steps and no checks. Require a check after each step and cap the number of steps.
- It treats an acceptance criterion as a description. "The plan is complete" is not testable. Ask it to rewrite each criterion as a yes or no test.
- It changes the spec silently while it works. Ask it to list every change it made to the spec, and why.

## In the interview

Describe the sequence before the tool: "I start by asking what would change the plan. Then I write scope, out of scope and the acceptance tests. I break the work into steps with a check after each, and I review the first step before I let the model run the second. The decisions about people and budget stay with me."

Keep it to about 75 seconds. Give one example where the questions changed the plan, because a concrete example is more believable than a principle.
