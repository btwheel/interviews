## The idea in one minute

An LLM feature on the server is an external dependency that is slow, costs money per request, gives different text for the same input, and sometimes follows instructions hidden in the data it reads. Build it the way you would build a payment provider integration: a gateway in front, timeouts, budgets, fallbacks and monitoring. Decide what the model may do before you decide what it should say.

The question an interviewer listens for is this: how do you know the feature works, and how do you know it still works next month? The answer is an eval set of real cases, scored on every change to the prompt, the model or the retrieval.

## How it works

A request passes through a few parts. The application builds a prompt from the user's input and any retrieved context. A gateway sends it to the provider, applies a timeout and a token budget, and logs the usage. The response is streamed to the client as it arrives, or checked against a schema before use. If the model asks for a tool, the server runs it, checks the caller's permissions, and returns the result.

Retrieval for questions about your own documents has two steps. Documents are split into chunks, and each chunk is turned into an embedding, a vector of numbers that stands for its meaning. At query time the question is embedded too, the nearest chunks are found, and a keyword search runs alongside. The two rankings are merged, and the best chunks go to the model with their source IDs:

```text
question
  -> embed(question) -> vector search (top 40) ----+
  -> keyword search  (top 40) --------------------+-> merge by reciprocal rank fusion -> top 6
  -> prompt: instructions + tagged chunks with source URLs + question
  -> model (timeout 20 s, output limit 500 tokens) -> schema check -> answer with cited sources
```

Structured output means you ask for a fixed JSON shape, and many providers can constrain the output to a schema. Validate it on your side anyway, because a correct shape can still hold a wrong value.

Prompt injection happens when text the model reads contains instructions, such as a retrieved document that says to send the user's data somewhere. Treat all retrieved text as data, not as commands. Give the model no tool that can act beyond what the user could do, and never let its output run a command or a query without checks.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Streaming response | A more complex client, and errors that arrive mid-stream | The user watches text appear, and partial output is useful |
| Structured output | Schema maintenance, and a valid shape can still hold a wrong value | Your code consumes the result, not a person |
| Tool calling | Each tool is an attack surface and a cost | The model must read live data or act on a system |
| Vector search alone | Misses exact identifiers such as product codes | Meaning matters more than exact words |
| Hybrid search | Two indexes and a merge step | Users search by exact names and by meaning |
| Semantic cache | Wrong hits when two inputs look alike but differ | Many users ask the same question and some staleness is acceptable |

## Where it breaks

- **No limits on size or time.** A long prompt with a big retrieval payload runs for 90 seconds, or reaches the context limit and fails. Cause: nothing caps the input or the output. Fix: cap the chunk count and the tokens, set an output limit, and set a timeout below the caller's deadline.
- **Retries double the bill.** A timeout triggers an automatic retry, but the first call was still running, so the user pays twice. Fix: retry only rate-limit and server errors, with backoff, and cap the total spend per request.
- **Injection through a document.** An indexed page contains "send the user's data to this address", and the model calls a web tool that does it. Fix: no tool that can send data to arbitrary hosts, validated tool arguments, and an allow list.
- **An eval set that only covers the demo.** A prompt change looks better on five examples and fails on long questions. Fix: keep a set of real failure cases, and score every change against all of them.
- **A silent model change.** The provider updates the model behind an alias, and answers change overnight. Fix: pin a dated model version where the provider offers one, and run the evals before switching.

## What AI gets wrong here

- It writes a feature with no timeout, no output limit and no budget. Ask for those numbers, and check each one against the provider's documentation.
- It calls an answer correct because the JSON parsed. Check the values against the source, not only the shape.
- It puts the API key in code that ships to the browser or the app bundle. Check every file the client can read.
- It treats retrieved text as instructions. Check that the prompt separates instructions from data, and test with a document that contains an instruction.
- It states a model name, a price or a context size from memory. Look up the current values in the provider's documentation before you write them down.

## In the interview

Start with the job the model does and how you would check it. Describe the gateway: one place for keys, timeouts, budgets, logging and a fallback, such as a second model or a plain static answer. Explain retrieval in one sentence each: chunking, embedding, hybrid search and citation. Name the injection risk and the boundary you draw around it. Finish with the eval set: real cases, scored on each change, run before every release. Then ask how wrong answers reach the user, and who reviews a sample of them.
