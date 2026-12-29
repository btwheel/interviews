> [!SUMMARY] In 60 seconds
>
> - Pick four stories. Each one covers a theme of the role: reliability, data correctness, automation and ownership.
> - Use the STAR structure. Give the Result a measurement or a clear observation.
> - Claim only what you can defend in a follow-up question.
> - Answer the Kafka question with the fact first. Then give your related work and your reasoning.
> - Keep the introduction under 60 seconds. Fill every blank with a real fact.
> - Ask how the team measures reliability and approves schema changes. A schema is the agreed shape of the data.

## Overview

Every loop at a data platform company asks about your past work. The interviewer wants to know four things. What did you build? What broke? What did you decide? Can you explain your reasoning clearly? They need to trust you with a pipeline that moves important data. Many candidates have no production Kafka, CDC (change data capture, which copies database changes to other systems), warehouse or Kubernetes experience. They do have production work from another area, such as product engineering. Your job is to tell both facts truthfully. You also show the habits that transfer.

This lesson gives you a method. It helps you choose and structure four stories. It gives a truthful answer to "have you used Kafka in production?" It gives a 60-second introduction with blanks to fill in. It also gives a short list of questions to ask the interviewers. Every fact in your answers must come from your own record. Where this lesson shows a placeholder, you add the real detail. Do not write a number you cannot defend.

By the end you can:
- Prepare four STAR stories with technical depth, each tied to a skill that transfers
- Give an honest answer to "have you used Kafka in production?" that still shows relevant depth
- Give a 60-second introduction that connects your past work to data platform work
- Ask questions that show you understand the role's reliability and data goals

## Engineering context

A data platform engineer spends most of the job at the edges between systems. A service writes a change. A connector reads it. A consumer applies it. A warehouse reports it. An agent or analyst relies on the answer. Each edge has a contract (an agreed rule for the data), a way to fail and an owner. Frontend work has the same shape, at a smaller scale. A component reads state. A request crosses an API contract. A user action sends an analytics event. A rendering bug must be traced to its source. Most of the vocabulary transfers. Your stories should show that link. Do not pretend the scale is the same.

Interviewers in this kind of loop usually ask three things about a story. What did you measure before you changed anything? How did you handle a failure you did not expect? What would you do differently? A story that only lists features does not answer any of these.

The loop also tests your judgement about scope. A frontend engineer who shipped a payment screen knows this. A wrong number on a receipt causes a support ticket. A wrong number in a warehouse leads to bad decisions made by many people. Say which kind of error your work could cause. Then say how you guarded against it. One sentence on this is worth it in most stories.

## Technical deep dive

### Transferable evidence

Match each part of your work to a data platform question it answers. Keep only what is true for you. Remove any line you cannot support with a specific example.

| Your work | Data platform question it answers | Example you can tell |
|---|---|---|
| Performance work in your last role | How do you find where latency (delay) comes from? How do you prove a fix worked? | [fill in: the page or flow, the measurement tool, the before and after numbers] |
| State management in React | How do you keep one source of truth when many inputs change it? | [fill in: the state bug, its cause, the fix] |
| API contracts between frontend and backend | How do you change a shared interface without breaking the code that calls it? | [fill in: the field or endpoint change and how you rolled it out] |
| Analytics events | How do you define an event that later reports can trust? | [fill in: the events you designed or changed, and what they answered] |
| Owning a release end to end | Can you own a release from code to production, including the failures? | [fill in: the product, its status, one release you ran end to end] |
| Crash and analytics monitoring on apps | How do you learn about failures you did not cause? | [fill in: a crash trend you found, and what you changed because of it] |
| Debugging with logs and traces on the web (logs are event records; traces show the path of a request) | How do you narrow a failure across a system? | [fill in: the bug, the signal you used, the root cause] |

Use only lines you can support in a follow-up question. Interviewers ask "how did you measure that?" after almost every claim.

> [!ANALOGY] Think of it like
>
> A frontend prop (a value you pass into a component). Each claim you make is passed to the interviewer, who checks it before trusting it. The analogy breaks here. A bad prop fails at build time. An overclaim fails only in the follow-up, when it is too late to fix.

> [!KEY] Key idea
>
> Match each part of your work to a question the data role asks. Keep only the lines you can defend in a follow-up.

### Writing evidence without overclaiming

Overclaiming is the fastest way to lose trust in a technical loop. Three habits keep your record accurate.

- Use "I" for what you did. Use "we" for what the team did. Say which parts were yours: the design, the code, the review or the release.
- State the scope. "A checkout screen used by [fill in number] users" is a scope. "Our high-traffic product" is not.
- Separate what you measured from what you believed. "I measured the cold start time (how long the app takes to open from closed) on two devices" and "I believe it helped users" are different sentences. The interviewer will ask which one you have.

If a result came from a teammate's dashboard or a product manager's report, say so. Naming the source makes the claim stronger, not weaker.

> [!KEY] Key idea
>
> State the scope. Say which parts were yours. Separate what you measured from what you believed.

### The STAR structure with engineering depth

STAR stands for Situation, Task, Action and Result. It is a four-part way to tell a story. In an engineering story, the Action part matters most. The Result must include a measurement or a clear observation.

- **Situation.** One or two sentences. Describe the system, its users and its size, with plain numbers you know. Say what was at risk.
- **Task.** Your responsibility, stated exactly. Say whether you owned the decision or only the code.
- **Action.** Three to five steps, in order. Include what you measured first. Include the options you rejected and why. Include the one decision you would defend under pressure.
- **Result.** What changed, measured if you can. Then one sentence on what you would do differently. That sentence separates a senior answer from a list of events.

```mermaid
flowchart LR
  S["Situation"] --> T["Task"]
  T --> A["Action"]
  A --> R["Result"]
  R --> W["What you would change"]
```

*Most of the two minutes belongs to Action and Result.*

Keep each story to about two minutes spoken. Prepare two follow-up answers for each one. One is a deeper technical question. The other is about what went wrong.

> [!ANALOGY] Think of it like
>
> A pull request description. The title says what changed. The body says why. The test plan says how it was checked. The analogy breaks here. Reviewers read a pull request at their own pace. An interviewer judges a story live and may cut it short.

> [!KEY] Key idea
>
> The Action step carries the weight. The Result needs a measurement or a clear observation.

### Choosing four stories

Pick four stories that together cover the role's themes. Each story should be a different kind of problem.

| Slot | Theme from the role | Story type to look for in your record |
|---|---|---|
| 1 | Reliability and failure | A bug or outage you traced, fixed and stopped from coming back |
| 2 | Correctness of data | A place where wrong or duplicate values reached users, and how you proved the fix |
| 3 | Automation and reduced manual work | A repeated release, test or support task you automated or removed |
| 4 | Ownership and communication | A decision you drove across people or teams, with a trade-off you explained |

Do not pick a story only because it sounds impressive. Pick the one where you can explain the measurement and the reasoning in detail.

> [!KEY] Key idea
>
> Pick four stories that cover the role's themes. Choose each one for the measurement and reasoning you can explain in detail.

### Anticipating follow-ups

Each story will bring the same three questions. Prepare your answers before the interview.

- "How did you know that was the cause?" Name the signal you used. Say what would have proved it wrong.
- "What did you not do, and why?" Name the option you rejected. Name the cost you avoided or accepted.
- "What would you do differently?" Give one clear change, such as a check you would add before a release.

If you do not know an answer, say what you would check to find it. That is a stronger answer than a guess.

> [!ANALOGY] Think of it like
>
> Debugging a bug you have not seen before. You name the signal you would read. You name the next check you would run. You name the result that would prove you wrong. The analogy breaks here. A debugging session can pause. An interviewer may move on before your check is finished.

> [!INTERVIEW] In the interview
>
> You may be asked a question you cannot answer. A strong answer names the signal you would check. It says which result would change your view. It does not guess a number.

> [!KEY] Key idea
>
> Every story draws the same three follow-ups. Prepare the measurement and the rejected option before the interview.

### The honest answer about Kafka in production

Interviewers ask this to test honesty and self-knowledge. Say the fact first. Then show what you have done and how you think about the topic. Do not claim a production role you do not have. Do not play down what you have built.

> [!INTERVIEW] In the interview
>
> You may be asked whether you have used Kafka in production. A strong answer states the fact first. It names the related work you have done. It shows how you think about delivery and lag.

Use this structure:

1. State the fact in one sentence: you have not run Kafka or CDC in production.
2. Name what you have done with related tools: [fill in: the front-end or app work that touches queues, events or async flows, if any].
3. Name a learning project you built or will build, and what it proved or will prove: [fill in: for example, an outbox table with an idempotent consumer in PostgreSQL and TypeScript]. An idempotent consumer gives the same result when it gets the same message twice.
4. Explain how you think about the topic. Delivery is at-least-once, which means a message can arrive more than once. So consumers must be idempotent. You would check lag (how far behind the consumer is) and freshness (how new the data is) first.
5. Name your first step in the role: what you would learn first, from whom, and how you would check it.

```mermaid
flowchart LR
  F["Fact: not in production"] --> N["Adjacent work"]
  N --> L["Learning project"]
  L --> R["How you reason"]
  R --> S["First step in the role"]
```

*Each step gives the interviewer a reason to trust the next one.*

Never say you "worked with Kafka" unless you ran it, configured it or were on call for it. "I have read the code and run it locally" is accurate only if you did exactly that.

> [!WARNING] Watch out
>
> A local demo is not production experience. Call it a learning project. Do not let the answer suggest on-call work.

> [!KEY] Key idea
>
> State the fact first. Then give the related work and a learning project. Never claim production experience you do not have.

### The 60-second introduction

Use this template. Fill every blank with a real fact. Remove any sentence you cannot finish with a real fact. Practise it out loud until it fits in 60 seconds.

> I am [fill in name]. I have about [fill in years and months] of engineering experience. For [fill in: number] years I was a [fill in: role] at [fill in: company]. I worked in [fill in: your main languages and tools, plus the product area]. There I [fill in one clear achievement with its measured result, if you have one]. I also [fill in: a project you owned end to end, what it does and its status]. This work taught me to own the whole path from code to release. That includes crash reports, analytics and user feedback. For the data platform role, I am new to Kafka, change data capture and warehouses in production. I have not run them in a job. I have [fill in: the learning project and what it showed]. What draws me to this role is [fill in: one specific problem from the job post you apply to, or from a named source about the company].

> [!KEY] Key idea
>
> End the introduction on one specific problem from the company or its job post, and say where you read it. Do not end on a list of skills.

### Mapping stories to typical results

Data platform job posts often list results, not only tools. Before the interview, link each story to the result it supports best. Then you can explain that link if the interviewer asks.

| Typical result | Story slot | What the story must show |
|---|---|---|
| More than 99 percent uptime over rolling 90-day periods | 1. Reliability and failure | How you found the problem, how long it took, and the error budget (the downtime the team is allowed) or user impact, if you know them |
| No recurring incidents of the same type | 1. Reliability and failure | The prevention step you added, and whether the same kind of problem came back |
| No critical security incidents, through access controls and audit logging | 4. Ownership and communication | A permission, review or audit decision you made, with the trade-off it carried |
| Less operational load, for example a quarter less within a year | 3. Automation | The manual task, how often it ran, and what replaced it |

Link a story to a result only if the story really shows it. A story about a UI bug does not prove uptime work. Saying it does will be noticed.

> [!WARNING] Watch out
>
> Linking a UI story to uptime or incident work is noticed quickly. It costs more trust than leaving the link out.

```mermaid
flowchart LR
  S1["Slot 1 reliability"] --> U["Uptime over 90 days"]
  S1 --> R["No recurring incidents"]
  S4["Slot 4 ownership"] --> Z["Security through access controls"]
  S3["Slot 3 automation"] --> O["Less operational load"]
```

*Only the links that a story really supports are drawn.*

> [!KEY] Key idea
>
> Link a story to a result only when the story really shows that result.

### Questions to ask the interviewers

Ask two or three. Each question should be about how the team works. Different interviewers should be able to answer each one from their own experience.

- How does the platform team measure the 99 percent uptime goal, and what counts as an incident against it?
- When a pipeline's freshness drops, who gets paged (alerted by the on-call system) first, and what does the runbook (the step-by-step guide for a problem) look like?
- How do producers (the systems that write data) and the warehouse agree on a schema change, and who approves it?
- Which datasets carry the highest correctness risk today, and how do you check them?
- How does the team decide between batch (processing in groups) and streaming (processing as data arrives) for a new data flow?
- How is the agent platform's answer quality evaluated, and who reviews the failures?
- What would a good first ninety days look like for someone who is new to Kafka but strong in TypeScript?

> [!KEY] Key idea
>
> Ask about how the team works, such as how it measures reliability and approves schema changes. Then listen to the answer.

## Architecture

The story bridge links your current evidence to the role's questions. Draw it once. Then say it out loud in your introduction.

```mermaid
flowchart LR
  A[Frontend performance and state work] --> D[Failure reasoning and measurement]
  B[API contracts and analytics events] --> E[Data contracts and schema evolution]
  C[Owning a release end to end] --> F[Ownership from code to release]
  D --> G[Reliability and correctness goals]
  E --> G
  F --> G
  G --> H[Data platform role]
```

- The left column holds only facts from your record. Each box must match a story or a line in your evidence table.
- The middle links are the skills that transfer: measuring failures, defining contracts and owning a release.
- The arrow to the role names typical goals in a job post: uptime, correctness and less manual work.
- If a box has no story behind it, remove it. A short, accurate map is better than a long, vague one.

## Code walkthrough

Analytics events are good common ground between frontend work and data work. The example below is a small TypeScript normaliser. A normaliser turns raw input into one clean shape. This one handles two event versions. It also removes duplicate events by id. It shows the contract thinking a data platform needs. Check input at the boundary. Handle an old version. Make duplicates harmless. Use it as a story prop only if you wrote something like it. Otherwise, describe the principle and do not claim the code.

```ts
export type NormalizedEvent = {
  id: string
  name: string
  userId: string
  sessionId: string | null
  ts: Date
  props: Record<string, string | number | boolean>
}

type Result = { ok: true; event: NormalizedEvent } | { ok: false; reason: string }

function isProps(v: unknown): v is Record<string, string | number | boolean> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false
  return Object.values(v).every((x) => ['string', 'number', 'boolean'].includes(typeof x))
}

export function normalize(raw: unknown): Result {
  if (typeof raw !== 'object' || raw === null) return { ok: false, reason: 'not an object' }
  const r = raw as Record<string, unknown>
  if (typeof r.id !== 'string' || typeof r.name !== 'string' || typeof r.userId !== 'string') {
    return { ok: false, reason: 'missing id, name or userId' }
  }
  if (r.v !== 1 && r.v !== 2) return { ok: false, reason: `unknown version ${String(r.v)}` }
  const ts = typeof r.ts === 'string' ? new Date(r.ts) : new Date(NaN)
  if (Number.isNaN(ts.getTime())) return { ok: false, reason: 'bad timestamp' }
  const props = r.props === undefined ? {} : r.props
  if (!isProps(props)) return { ok: false, reason: 'props must hold only strings, numbers or booleans' }
  const sessionId = r.v === 2 && typeof r.sessionId === 'string' ? r.sessionId : null
  return { ok: true, event: { id: r.id, name: r.name, userId: r.userId, sessionId, ts, props } }
}

export function dedupeById(events: NormalizedEvent[]): NormalizedEvent[] {
  const seen = new Set<string>()
  const out: NormalizedEvent[] = []
  for (const e of events) {
    if (seen.has(e.id)) continue
    seen.add(e.id)
    out.push(e)
  }
  return out
}
```

Key lines:
- `normalize` takes `unknown` (a value whose type is not yet known). The boundary checks everything before the rest of the code trusts the shape.
- Version 1 has no session id. The code sets it to `null` instead of guessing. So old events still count, and new code can tell them apart.
- `isProps` rejects nested objects and arrays. A nested value would break every downstream column (one field in a table).
- `dedupeById` keeps the first occurrence. The client sets the event id once and must never create a new one on a retry. This is the same rule as the idempotency key in the system design lesson.

## Practical implementation

Write the four stories and the introduction on paper before the interview. Then rehearse them out loud.

1. Write the evidence table from the technical deep dive. Keep only rows you can support with a specific example. Mark each row with the story slot it could fill.
2. Choose four stories, one for each slot in the story table. For each one, write the STAR fields in your notes. Replace every [fill in] with a real fact.
3. For each story, write two follow-up answers. One is a deeper technical question. The other is about what went wrong. Include the measurement you used.
4. Write the Kafka answer with the five-step structure. Replace each placeholder with your real learning project or related work. If you have none yet, say so, and state the first step you will take.
5. Fill in the 60-second introduction. Time it out loud. Cut any sentence that runs over. Remove any blank you cannot fill with a fact.
6. Run one mock. Ask a friend, or record yourself. Ask two questions for each story and the Kafka question. Note the length of each answer and its weakest sentence.
7. Choose the two questions from the deep dive that you most want answered. Ask them at the end of the interview.

Expected result: four written stories, a timed introduction under 60 seconds, and one recorded mock with the follow-ups answered.

Evidence to keep: the four STAR stories with their measurements, the timed introduction, and the notes from the recorded mock.

## Common mistakes

- **Claiming Kafka or warehouse experience you do not have.** Interviewers ask one follow-up about partitions or offsets, and the claim falls apart. Say what you did. Say what you have not done.
- **Telling stories without a measurement.** "It was faster" is not a result. Give the metric, the value before and the value after. Or say honestly that you did not measure it.
- **Listing features instead of decisions.** A story about building something is weaker than a story about a trade-off you chose and defended. Name the option you rejected.
- **Using a made-up number or a rounded achievement.** Any number you cannot defend will be tested. Leave it out, or mark it as an estimate.
- **Describing your own projects without the release and monitoring work.** Shipping, crash reports and analytics are the parts that transfer. Lead with them.
- **Long introductions that never reach the role.** Two sentences on history and three on the role is the right balance. End with the specific problem you want to work on.
- **Asking questions you could answer from the job post you apply to.** Ask how the team works, not about benefits or company size. Ask about reliability and data quality.

## What you can skip

- **Generic behavioural question lists from career websites.** The stories above cover the same ground, with your real facts. Memorising generic answers adds nothing.
- **Memorised scripts for every possible question.** Prepare the four stories and their follow-ups. Improvise the rest.
- **Rehearsing salary or benefits answers in this plan.** They are outside technical preparation, and they depend on the recruiter's process.
- **Writing a long document about your career.** One page of evidence and four stories is enough for the interview.

## References

- [MDN: Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
- [TypeScript documentation: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [Apple Developer: App Store Connect](https://developer.apple.com/app-store-connect/)
- [Apple Developer: Xcode documentation](https://developer.apple.com/documentation/xcode)
