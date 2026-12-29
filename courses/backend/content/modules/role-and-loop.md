## The idea in one minute

A backend loop now tests whether you can own a service, not only whether you can solve a puzzle. In a sample of 268 backend job posts from 55 companies, collected on 28 December 2026, "ownership" appears in 86% of posts and "reliability" in 80%. "Scalability" follows at 75%. Languages come lower: Python in 47%, Go in 41%, Java in 21%.

Read that as a ranking of what teams worry about. A reply that opens with a language list answers a narrower question than the one most posts ask.

## How it works

A common loop has four parts: a recruiter screen, one or two technical rounds (often coding, sometimes debugging), a system design round, and a behavioural round about past work. Companies differ in names and order, so treat this as a map, not a rule.

Each repeated line in a post points at a round. Map the lines before you prepare anything:

```text
Post line                    Evidence to bring                    Round that tests it
"own services end to end"    an incident you led, or a launch     behavioural, system design
"design for scale"           a design you defended, with numbers  system design
"reliability and SLOs"       an alert you changed, and why        system design, deep dive
"Python or Go services"      code you wrote and can explain       coding
```

A strong story has four beats: the context in one sentence, the decision you made, the number before and after, and the change you would make next. Use your own numbers. This shape uses invented values to show the order only:

```text
Context: checkout API paged the on-call engineer about 40 times a month.
Decision: capped retries at two, added jitter, and set a timeout budget per call.
Result: pages fell to 6 a month the next quarter.
Next: an SLO on checkout errors, so the next change is measured.
```

## Choices and trade-offs

| Choice | What it costs | Choose it when |
| --- | --- | --- |
| Lead with an incident story | You need a real incident you led or shaped | The post stresses on-call, incidents or reliability |
| Lead with a design story | You must defend trade-offs under follow-up questions | The post stresses system design or architecture |
| Prepare for one language | It narrows your reach, and interviewers often test concepts | The first paragraph of the post names that language |
| Prepare for concepts | You translate them into the team's stack | The post lists several languages, or none |
| Ask about AI rules first | It costs one written question | The policy is unclear, or the round may allow tools |

## Where it breaks

- **The story has no number.** Symptom: the interviewer asks "how much" and you answer with adjectives. Cause: you remember the work, not its result. Fix: keep one line per project with a metric, written when the result is known.
- **Keyword shortlisting.** Symptom: you skip a post because it asks for Kubernetes (43%) and you lack it. Cause: you read every line as a hard requirement. Fix: count the repeated lines you can show with evidence, and apply when that count is high.
- **Assuming AI is allowed.** Symptom: you use an assistant in a round that bans it, which damages trust in the rest of the loop. Cause: policies differ by company and by round. Fix: ask the recruiter in writing before the round, and keep the reply.
- **The rehearsed script.** Symptom: a word-for-word answer that falls apart at the first follow-up. Cause: you memorised the timeline. Fix: practise the decision and its trade-off instead.

## What AI gets wrong here

- **It invents metrics for your history.** Catch it by checking every number against your own records. If you cannot find the source, delete the number.
- **It writes a polished incident story you never lived.** Catch it by answering the follow-up questions yourself. Delete any claim you cannot defend.
- **It treats a job post as a complete list.** Give it a post and it weights every line equally. Catch it by counting the repeated lines yourself.
- **It says every company allows AI in interviews.** Catch it by reading the company's own statement, or by asking.
- **It turns a tutorial into "expert" status.** Catch it by asking what you would do if a pod restarts in a loop at 3 a.m. The answer must use your experience, not the tutorial's steps.

## In the interview

For "tell me about a system you owned", speak for 60 to 90 seconds. Give one sentence of context. Name the decision and why it was yours. Give the number before and after. Finish with the next change you would make and what you would do differently.

When the round touches AI, ask first: "Is AI tool use allowed in this round, and if so, which kinds?" A clear answer shows you read the rules. The question itself shows you plan a session before you start it.
