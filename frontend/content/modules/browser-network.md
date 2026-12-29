## The idea in one minute

Every page starts as a request. Before the browser can show anything, it resolves the host name, opens a secure connection, waits for the first byte, parses what arrives and turns it into pixels. Each step has its own cost and its own owner. When a page is slow or a request fails, the quickest route to the cause is to name the step where the time or the error appears.

## How it works

The browser runs these stages in order, though many overlap:

```text
DNS -> TCP -> TLS -> request -> first byte -> download -> parse -> DOM + CSSOM -> layout -> paint -> composite
```

DNS turns the host into an address, and a cached answer skips the lookup. TCP takes one round trip to open. TLS 1.3 completes a full handshake in one round trip, while TLS 1.2 needs two. On a path where one round trip takes 100 ms, the handshake alone costs about 100 ms before the request leaves. Connection reuse removes most of this cost for later requests.

HTTP/2 sends many requests as streams over one TCP connection. A lost TCP packet still stalls all of them, which is why HTTP/3 runs over QUIC on UDP. Caching decides whether a request happens at all. A response that is still fresh is reused without asking the server:

```http
Cache-Control: public, max-age=31536000, immutable
```

That line suits a file whose name contains a hash of its content, because a change produces a new name. The HTML that points to such files needs a different policy, usually `Cache-Control: no-cache` with an `ETag`. The browser must then revalidate the HTML with the server, which answers `304 Not Modified` when nothing changed.

While the HTML arrives, the parser builds the DOM and starts the preload scanner, which requests resources early. Stylesheets block rendering. A classic script in the head blocks the parser. `defer` and module scripts run after the document is parsed, so they do not hold up the first paint.

CORS is a rule about reading responses. An origin is the scheme, host and port. For a simple cross-origin request, the browser sends the request and the server runs its code. The browser then hides the response from the page unless the server's `Access-Control-Allow-Origin` header allows that origin. A request with a JSON content type or a custom header first sends a preflight `OPTIONS` request, and the real request is skipped if the preflight fails.

## Choices and trade-offs

| Technique | What it costs | Choose it when |
| --- | --- | --- |
| Long `max-age` with hashed file names | Old files stay on disk and caches until they expire | Assets are built with content hashes |
| `no-cache` with `ETag` | One round trip to revalidate on each use | The resource changes and must stay current |
| `no-store` | Every use downloads again | Responses hold private or sensitive data |
| `preconnect` to a known API origin | An early connection that may go unused | The first request to a third-party origin is late |
| `defer` on application scripts | Script runs later, after parsing | Code does not need to run before the first paint |
| Narrow CORS allow-list | Each new front end needs a server change | Only known origins read the API |

## Where it breaks

- **Blank page after a deploy.** The HTML was cached with a long `max-age`, so it points to a script that the new release removed. Keep the HTML revalidated and let only hashed assets live long.
- **A CORS error after adding a header.** An `Authorization` header makes the request non-simple, so a preflight appears. The server does not answer `OPTIONS` with the allowed header, and the browser never sends the real request.
- **Credentials with a wildcard origin.** The server returns `Access-Control-Allow-Origin: *` while the request sends cookies. The browser refuses the response, because credentialed requests need an exact origin.
- **Slow first load on mobile only.** A render-blocking stylesheet from a third party sits in the head. The page waits for it on every visit, and the cause is invisible on a fast desktop network.

## What AI gets wrong here

- It says CORS protects the server from attackers. It does not. The server still runs the request, and CORS only controls what the page may read.
- It recommends `Access-Control-Allow-Origin: *` to fix every error. That fails with credentials, and it widens access for everyone.
- It claims HTTP/2 removes head-of-line blocking. It removes it at the HTTP level, but TCP loss still delays the connection.
- It puts `no-cache` on everything, or reads it as "never store". Check the header against the RFC, because the meaning is "revalidate before use".

## In the interview

Give the path in order: resolve, connect, request, response, parse, render. Then say where your symptom sits. "The first byte takes 1.4 seconds, so this is the server or the CDN, not the bundle." That sentence proves you can separate phases, which is the skill being tested.

Close with the control you would add. For a CORS problem, the fix belongs on the server, and you would allow the exact origins, the methods and the headers the client sends, then check the preflight response in the network panel. Name the header you checked, and the request that proved the fix.
