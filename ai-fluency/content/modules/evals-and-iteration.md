## The idea in one minute

An eval is a fixed set of cases, a rule for passing each one, and the same run for every version of a prompt. Without one, a prompt change is an opinion: it reads better, so it must be better. With one, the change becomes a measured result, and you can see what it broke as well as what it fixed. The interviewer wants to hear that you build the test before you tune, and that you read the failures instead of the headline score.

## How it works

Every eval runs the same loop: fixed cases go in, each version produces outputs, a grader scores them, and the report shows the totals and the individual changes.

```text
test set (inputs + expected result or rubric)
   |
   v
run the baseline and the candidate on the same cases
   |
   v
grader: exact match | rule check | rubric score | model judge
   |
   v
pass rate per version, the cases that changed, cost and time per item
```

Three design rules follow from the loop. Use real inputs, anonymised, because invented examples are too clean. Split the set into a tuning part and a held-out part, and do not look at the held-out part until the decision. Run each case more than once when outputs vary, because a single pass tells you little about a case that sometimes fails.

## Choices and trade-offs

| Method | What it measures | Cost | Choose it when |
| --- | --- | --- | --- |
| Exact match | The output equals a known label or value | Low | There is one right answer, such as a category, an ID or a number |
| Rule check | The output has a format, a length or a required element | Low | The requirement can be written as a rule, such as valid JSON or a word limit |
| Human rubric | A person scores each criterion against written levels | High | Quality is a judgement and the set is small enough to score by hand |
| Model judge | A model scores the output against the rubric | Medium | There are too many outputs to score by hand, and you have calibrated the judge |

Start with the cheapest method that can decide the question. A model judge is attractive because it scales, but it is only as good as its calibration.

## Where it breaks

- **The score is high in the lab and low in use.** Cause: the prompt was tuned on the same cases it was scored on. Fix: keep a held-out set and do not open it until the final comparison.
- **The set goes stale.** Symptom: the eval passes while live feedback has a new kind of message. Cause: the product changed and the set did not. Fix: add a dated sample of live inputs each month, and check the coverage of each theme.
- **The judge rewards length.** Cause: the judge prefers longer answers. Fix: calibrate on human labels, score one criterion at a time, and read the disagreement cases first.
- **A better prompt costs far more.** Symptom: quality rises, but nobody noticed the token count. Cause: cost and latency were not measured. Fix: record tokens and time beside every pass rate.

## What AI gets wrong here

- It writes a test set from its own imagination, which looks neat but misses the messy inputs that real users send. Use anonymised real inputs.
- It calls a prompt improved without a before-and-after on the same cases. Ask for both runs in one table.
- It uses the same model to write the labels and to judge the output. Check agreement with a human-labelled sample.
- It reports one run as the result. Ask for repeated runs wherever outputs vary, and report how much they differ.

## In the interview

Use about 60 to 90 seconds. Start with the claim you need to test: "The new prompt should tag bug reports better without losing the others." Then describe the set: "I would build it from anonymised real messages, split it, and keep the held-out part untouched until the end." Finish with the decision rule: "I compare pass rates on the held-out set, read every case that changed from pass to fail, and check cost. If a regression touches bug reports, the new prompt does not ship."
