## The idea in one minute

A language model does not look facts up, and it does not think the way you do. It reads text as tokens, sees only what fits in its context window, learned its patterns from data up to a cutoff date, and writes each next token by sampling from probabilities. Most surprising behaviour comes from one of those four facts. Learn them before you judge a tool.

## How it works

Text becomes tokens first. A token is a piece of text, often a whole word, sometimes part of one or a punctuation mark. Limits and prices count tokens, not pages.

```text
"Summarise the contract" -> [Summar] [ise] [ the] [ contract]   (illustrative split)

one request  = system instructions + earlier messages + pasted files + your question
               all of it must fit inside the context window
one reply    = tokens written one at a time, each sampled from a probability distribution
```

The split above is illustrative. Real splits differ by model and by language.

Every reply token is chosen from probabilities shaped by everything in the request. Sampling picks among the likely options, so two runs of the same prompt can take different paths and end with different wording. Some products expose a temperature setting that controls how much the choice varies.

Training data sets what the model learned, and it stops at a cutoff date. Anything later is unknown unless a tool supplies it. A model can also write a fluent answer about something it never saw. That is called hallucination, and it follows from generating likely text. The model is not checking a database when it writes.

Reasoning models spend extra tokens on intermediate steps before the visible answer. That helps on multi-step problems and adds time and cost. Images, scans and charts are converted into a form the model can process, so small text and dense tables can be misread.

## Choices and trade-offs

| Choice | What it does | Choose it when |
| --- | --- | --- |
| Lower randomness | Makes output more repeatable | You need the same format on every run, such as a parsing step |
| Reasoning model | Works through steps before it answers | The task has several dependent steps, such as an allocation with linked assumptions |
| Standard model | Faster and cheaper | The task is short and easy to check, such as rewriting one paragraph |
| Start a new chat | Removes old material from the window | The conversation has drifted or mixes two topics |
| Paste the source | Puts the text in the window | The answer must come from one known document |
| Retrieval tool | Fetches matching passages for a question | The source is larger than the window and you can say what to search for |

## Where it breaks

- **Long chats drift.** A rule set at the start of a 200-message session can lose weight against newer text. Symptom: the model ignores a formatting rule it followed earlier. Fix: restate the rule, or start a fresh chat with a short summary.
- **Invented sources.** Asked for a case or a paper, the model may produce one that does not exist. Symptom: a citation that looks right and cannot be found. Fix: require a source you can open, then open it.
- **Stale knowledge.** A law amended after the cutoff gets answered from the old text. Symptom: a plausible rule that is out of date. Fix: paste the current text and tell the model to use only that.
- **Arithmetic from memory.** Totals over long lists go wrong. Symptom: figures that do not add up. Fix: use a tool that calculates, or check the sum yourself.

## What AI gets wrong here

- It explains its own reasoning as if it had checked it. A fluent explanation is not evidence, so check each step against the source.
- It sounds equally sure whether it knows or not. Ask it to mark what it is unsure of, then verify those parts first.
- It treats the context window as memory. Something pasted 150 messages ago may be missing or weighted less, so paste the key text again.
- It gives a version number or a price from training data. Check the vendor's current page.

## In the interview

Explain the mechanism before the symptom. For example: "The model predicts its reply from the request in front of it, so anything outside the context is invisible to it. When a long task gives a wrong answer, I first check what the model had access to, then whether the claim traces to a source I can open."

Keep it to about 75 seconds: the mechanism, one symptom, one fix, and the check you run. Say that the model generates text. Avoid saying that it thinks or knows, because the interviewer will ask what evidence sits behind those words.
