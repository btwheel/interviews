## The idea in one minute

An AI feature in the UI is a stream of untrusted text, arriving slowly, that may stop halfway, call a tool, or refuse. The frontend's job is to make that visible and safe. The user should see progress within moments, be able to stop it, and never receive markup or an action they did not approve. Most of the engineering is in the states between "nothing yet" and "done": partial text, a pending tool call, a cut-off answer, an error that a retry may or may not fix.

## How it works

Most model APIs stream the answer as server-sent events over one HTTP response, or as chunked JSON. The browser's `EventSource` only sends GET requests, so a chat that posts its prompt needs `fetch` with a readable stream instead.

```ts
const controller = new AbortController();

const res = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages }),
  signal: controller.signal,
});

const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
let buffer = "";
for (;;) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += value;
  // split on blank lines, parse each event, append its text to the message
}
```

Keep the stream state in one place: idle, streaming, tool pending, complete, cut off, failed. Each state has its own UI. Calling `abort()` stops the local reader, but it does not prove that the server stopped generating, so the backend must handle that too.

## Choices and trade-offs

| Option | What it costs | Choose it when |
| --- | --- | --- |
| Plain text stream | Simple, but incomplete Markdown flickers | The answer is short prose |
| Incremental Markdown parser | More code, and it must tolerate open fences | Answers contain code, lists or tables |
| Render only at completion | Users wait with no feedback | Output is structured data, not text a person reads as it arrives |
| Tool calls shown as steps | More UI states to design | The user should see or approve each action |

## Where it breaks

- **Tokens arrive in a burst at the end.** A proxy buffers the response. Turn off buffering for that route, or send the stream with the headers your proxy documents.
- **A retry sends a tool call twice.** The model asked to create an order, the connection dropped, and the retry created a second one. Give each action an idempotency key and check it on the server.
- **Half a code fence swallows the page.** The parser saw an opening fence and no closing one. Render the open block as plain code until the fence closes.
- **Model output becomes markup.** A rich-text renderer accepts raw HTML from the answer. Treat output as untrusted, sanitise it, and never pass it to `innerHTML`.
- **The user navigates away and the stream keeps writing.** The component unmounts, the reader stays open, and it updates a dead state. Abort on unmount.

## What AI gets wrong here

- It uses `EventSource` for a POST request, which does not work. Catch it by checking the HTTP method in the first call.
- It shows a spinner for twenty seconds and no text. Ask for the first-token state and a visible cancel control.
- It retries every error, including refusals and invalid requests. Catch it by listing which error classes the code retries, and why.
- It treats a citation as proof. Catch it by opening the cited passage and checking that the claim appears in it.

## In the interview

Start with the user's experience: what they see in the first second, and what happens when the answer is wrong or stops. Then describe the stream: how tokens arrive, how you keep the state explicit, and how cancel works end to end. Name one safety control, such as sanitising the output or requiring approval before a write. Finish with the trade-off you accept, for example a simpler renderer that flickers less in exchange for a little less formatting while the answer streams.

A good closing line: "I would show the first token quickly, let the user stop at any point, and require approval before the assistant changes any data."
