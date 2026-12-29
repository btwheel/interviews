## The idea in one minute

A fluent answer does not tell you whether it is right. A wrong date sounds exactly like a right one. Verification is therefore a plan, not a feeling: decide which claims would cost the most if they were wrong, check those against the source itself, sample the rest, and write down what you did. The interviewer is not testing whether you distrust AI. They are testing whether you know where to spend your attention, and whether you can prove what you checked.

## How it works

Start from each claim in the output and ask what kind of claim it is. Each kind has its own check.

```text
claim in the output
   |
   +-- a number, date or deadline   -> compare with the exact line in the source
   +-- a quote or a citation        -> open the source and find the words
   +-- a conclusion                 -> trace the steps back to evidence you hold
   +-- code                         -> run it, then test one edge case
   |
   v
confirmed | not in source | wrong      (never "probably")
```

The check must not depend on the model that made the claim. If the same model is asked again, it starts from the same inputs and often repeats the same error. An independent check uses a different source, a different method, or a person who has not seen the output. Record the version and date of every source you used, because a clause from a superseded draft can be checked perfectly and still be the wrong clause.

## Choices and trade-offs

| Check | How it works | Choose it when |
| --- | --- | --- |
| Re-read the source | Open the exact page or clause and compare the words | The output will be quoted, acted on or paid for |
| Recompute | Repeat the calculation in a spreadsheet or another tool | A number drives a decision or goes into a board pack |
| Independent review | A colleague checks the claims list without seeing the summary | You suspect a systematic error, not a single slip |
| Sample | Check a random selection, plus every high-stakes row | The output is long and each row carries a similar risk |
| Light check | Spot-check a few items and read the rest for sense | The output is a draft that nobody will rely on yet |

Sampling is the right tool for a long table only when a missed error is survivable. For a deadline in a contract, check every such row.

## Where it breaks

- **The check confirms the wrong thing.** Symptom: the summary matches the clause, but the clause comes from an old draft. Cause: the version was never recorded. Fix: write the document name, version and date beside each checked claim.
- **Automation bias.** Symptom: a reviewer approves forty rows after reading three. Cause: a tidy table invites trust. Fix: check a random sample and every high-stakes row, and log what was actually read.
- **A citation looks real but the page does not say it.** Cause: the model produced a plausible reference. Fix: open each link, and search for the quoted words before you accept the claim.
- **Two checks share one blind spot.** Cause: the same model reviewed its own output from the same context. Fix: use a different source, a different method, or a person.

## What AI gets wrong here

- It gives a notice period in days when the lease says months, or drops the word business. Catch it by putting the quoted clause beside each figure.
- It merges two clauses from different amendments. Catch it by listing the amendment dates and asking which wording applies on the date you need.
- It says it has verified something when it never opened the file. Ask which lines it read, and check whether those lines exist in your copy.
- It states a conclusion about intent that the text does not state. Ask for the sentence that supports it, and for what the text leaves open.

## In the interview

Use about 60 to 90 seconds. Name the risk first: "The break clause matters most, because a missed date costs the client money." Then name the check: "I would open the signed lease, quote the clause, and check the amendment date rather than trust the summary's wording." Finish with honesty: "For the rest, I would sample and record what I checked and what I did not. If I cannot confirm something, I would write that down rather than guess."
