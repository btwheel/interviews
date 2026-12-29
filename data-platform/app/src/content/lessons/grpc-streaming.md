> [!SUMMARY] In 60 seconds
>
> - gRPC runs over HTTP/2. It uses protobuf for the schema. It has four call types. Bidirectional streaming is for long sessions.
> - The field number is the identity on the wire. Never reuse a number. Reserve removed numbers and names.
> - A load balancer can close an idle stream. The connection can still be healthy. So the app needs its own ping and pong.
> - A reconnect resumes from a saved cursor. It removes duplicate messages by message id. So a dropped stream loses nothing.
> - Respect the transport's ready signal. A queue with no limit removes backpressure.
> - Pick the tool by traffic type. Streams to clients, public APIs and durable events each need a different tool.

## Overview

gRPC is a remote procedure call framework. It runs over HTTP/2. It uses Protocol Buffers, called protobuf, for the schema and the wire format. It supports four call types: unary, server streaming, client streaming and bidirectional streaming. Bidirectional streaming needs the most care in production. A long-lived stream works with idle timers, load balancers, deadlines and reconnects.

This lesson covers three things. First, the schema rules that keep clients and servers compatible. Second, the streaming modes, and the deadline and status model. Third, how a load balancer can close an idle stream, how to reconnect without losing messages, and how flow control stops a fast sender. A support chat is the production example. It is described in prose and diagrams first. The simplest gRPC call, a unary call, is the starting point.

By the end you can:
- Write a proto with a bidi stream
- Explain why an LB can kill idle gRPC streams and how heartbeats fix it
- Explain cursor-based resume

## Engineering context

A user opens a support chat on a phone. The app needs a live channel. Agent messages, AI replies, file upload progress and read receipts all use it. Polling wastes battery and adds delay. A WebSocket would work. A team can also choose gRPC for chat messages, AI responses and file uploads, so there is one transport. Each chat has one bidirectional stream.

Other fintech products have the same pattern. Examples are a trade status feed, a deposit state stream, or an order book update channel. Each one has a long-lived connection. Messages must arrive in order. The client disconnects when the network changes. A load balancer sits between the client and the server. The design questions are always the same. How does the schema change over time? How do you detect that a link is dead? How does a reconnect resume? How do you handle a slow client?

## Technical deep dive

### Protobuf schema and evolution

A protobuf message is a list of fields. On the wire, each field is a key and a value. The key is the field number plus a wire type. The wire type tells the reader how to read the value. Field names are not sent in binary form. So renaming a field does not break binary compatibility. The number is the identity.

Compatibility rules that matter in a code review:

- Never change the number of an existing field. Old clients and servers read it as a different field.
- Adding a field is safe. Old readers ignore numbers they do not know. New readers see the default value for a missing field.
- To remove a field, delete it. Then reserve its number and name, so no future field reuses them.
- Changing a field's type usually breaks things. Changing `int32` to `int64` is safe on the wire in some cases only. Do not rely on it.
- Enum zero values: the first value must be zero. The zero value is the default for a missing enum.
- `optional` in proto3 gives field presence. So you can tell "not set" apart from "zero".
- `oneof` allows at most one of several fields to be set. Use it for a frame type with several bodies.
- `map<K, V>` and `repeated` are fine. Avoid `google.protobuf.Any`. It hides the type from the schema.

> [!ANALOGY] Think of it like
>
> Think of a paper form with numbered questions. A retired question number is never printed again. So an old form cannot be read as a new question. The analogy breaks down. A paper form is filled in once. A wire message is read by old and new code side by side for years.

The reserve statement is the most important habit. For example, `reserved 20 to max;` inside an `Employee` message. This blocks new fields above 19 unless someone makes a deliberate change. For a removed field:

```proto
message ServerFrame {
  oneof body {
    ChatMessage message = 1;
    Pong pong = 2;
    ErrorFrame error = 3;
  }
  reserved 4, 5;
  reserved "old_delivery_flag";
}
```

> [!WARNING] Watch out
>
> Renumbering a field to tidy the schema breaks old clients silently. They decode the new number as the old field. No compile step flags it.

The reserved numbers and names stop a future field from taking the old wire identity. Without them, an old client that still sends field 4 can be read as a new field with a different meaning.

> [!KEY] Key idea
>
> The field number is the identity on the wire. Never reuse a number. Reserve removed numbers and names.

### Streaming modes

| Mode | Client sends | Server sends | Typical use |
|---|---|---|---|
| Unary | One message | One message | Request and response, a simple `Hello` call |
| Server streaming | One message | Many messages | Feed, progress updates, large result sets |
| Client streaming | Many messages | One message | Upload, batch ingest |
| Bidirectional | Many messages | Many messages | Chat, collaborative edit, live control channels |

In HTTP/2 terms, each RPC is one stream on a shared connection. A bidi RPC is one stream that stays open for the whole session. The client and the server can both write, in any order. Neither side waits for the other to finish. So flow control and liveness matter more for bidi than for unary.

The four modes as method signatures in one service. The `stream` keyword marks the side that sends many messages:

```protobuf
service ChatService {
  rpc GetConversation (ConversationRequest) returns (Conversation);
  rpc WatchFeed (FeedRequest) returns (stream FeedItem);
  rpc UploadTranscript (stream TranscriptChunk) returns (UploadSummary);
  rpc Chat (stream ClientFrame) returns (stream ServerFrame);
}
```

> [!KEY] Key idea
>
> A bidirectional stream is one long RPC on a shared connection. So flow control and liveness matter more than they do for unary calls.

### Deadlines and status codes

A deadline is an absolute time. The call must finish by then. The client sets it. It is sent in the `grpc-timeout` header. So each hop can reduce the time left when it passes the call on. Servers should check the context for cancellation. They should stop work when the deadline passes.

For a long-lived bidi stream, the deadline covers the whole stream. A chat session can last hours. So it needs no deadline, or a deadline far in the future. This is why a stream's liveness is handled by heartbeats, not by deadlines.

> [!WARNING] Watch out
>
> A deadline copied from a unary call onto a chat stream ends a healthy session when the timer fires. This happens even while messages are flowing.

Status codes are the error model. These are the codes you see most often:

| Code | Number | Meaning | Retry |
|---|---|---|---|
| OK | 0 | Success | Not applicable |
| CANCELLED | 1 | The caller cancelled | Only if the caller wants |
| INVALID_ARGUMENT | 3 | The request is malformed | No |
| DEADLINE_EXCEEDED | 4 | The deadline passed | Maybe, if the operation is idempotent |
| NOT_FOUND | 5 | Resource missing | No |
| PERMISSION_DENIED | 7 | Authenticated, not allowed | No |
| RESOURCE_EXHAUSTED | 8 | Quota or memory limit | With backoff |
| UNAUTHENTICATED | 16 | Missing or invalid credentials | After refreshing credentials |
| UNAVAILABLE | 14 | Transport or server not reachable | Yes, with backoff and an idempotent call |
| INTERNAL | 13 | Server bug | Rarely helpful |

An idempotent call is safe to repeat. Doing it twice gives the same result as doing it once.

A good handler returns `INVALID_ARGUMENT` for an empty name, with a message. Use a specific code, not `UNKNOWN` or `INTERNAL`. Then the client knows whether to retry.

A unary call with a five-second deadline in grpc-java. The deadline goes with the call to every hop:

```java
ChatServiceGrpc.ChatServiceBlockingStub stub =
    ChatServiceGrpc.newBlockingStub(channel).withDeadlineAfter(5, TimeUnit.SECONDS);
Conversation conversation = stub.getConversation(request);
```

> [!KEY] Key idea
>
> A deadline limits the whole call. A long-lived stream needs heartbeats for liveness, not a deadline.

### HTTP/2 and load balancing

HTTP/2 sends many streams over one TCP connection. It compresses headers with HPACK. It uses binary framing. Flow control works per stream and per connection. The default starting window is 65,535 bytes (RFC 9113). The receiver sends `WINDOW_UPDATE` frames to open more window. GOAWAY announces a graceful shutdown. PING frames test that the link is alive.

Load balancing causes most production gRPC problems:

- **Layer 4 (connection-level)** balancing picks a backend when the TCP connection opens. All streams on that connection stay on one backend. A few long-lived clients can send all the load to one pod.
- **Layer 7 (stream-level)** balancing understands HTTP/2. It can route each stream on its own. This needs a proxy that speaks gRPC, such as Envoy or a service mesh.
- **Client-side balancing** keeps several connections. The client picks a backend, for example with a round-robin policy.

Choose the layer on purpose. Some balancers close idle connections and ignore HTTP/2 keepalive PING. You then have to work around that.

Frames on one HTTP/2 connection. Each RPC is a stream with its own id (illustrative trace):

```text
connection to backend-3 (one TCP connection, shared by all streams)
  stream 1  HEADERS :path=/chat.ChatService/Chat   DATA ...           open for the session
  stream 3  HEADERS :path=/chat.ChatService/GetConversation  DATA  END_STREAM
  WINDOW_UPDATE  stream 1  +65535
  PING           keepalive
  GOAWAY         last_stream_id=3  graceful shutdown
```

> [!KEY] Key idea
>
> A layer 4 balancer pins every stream on a connection to one backend. Choose the layer on purpose.

### Keepalive and heartbeats

HTTP/2 PING frames test that the other end is alive. gRPC shows them as keepalive settings. A client that pings too often can be refused. The server then sends a GOAWAY with `too_many_pings`. The server sets the shortest ping interval it accepts. This rule is common practice in the industry.

> [!ANALOGY] Think of it like
>
> Think of a hotel that frees an unused room after a set time. It does this even when the guest is asleep inside. Only a card swipe at the door counts as activity. A note left on the desk does not count. The analogy breaks down. A PING frame is a control message that the balancer may skip. A card swipe is a real visit.

The question is not whether PING works. The question is whether the middle box honors it. Some load balancers do not. The connection is healthy. But the balancer's idle timer does not see the PING. So it closes the connection. The application-level fix is a data message. The app sends a `Ping` every five seconds in the stream. The server replies with a `Pong`. The idle timer sees traffic. The app sees the reply. The app also learns about a dead peer. If no `Pong` comes back for a few intervals, the stream is dead.

```mermaid
flowchart TD
  A["Send Ping frame"] --> B{"Pong within timeout?"}
  B -->|"yes"| C["Wait for next interval"]
  C --> A
  B -->|"no"| D["Cancel stream and reconnect"]
```

*A heartbeat without a timeout detects nothing.*

The client needs a timeout for the heartbeat. If no `Pong` comes within, for example, three intervals, the client closes the stream. Then it reconnects. A heartbeat without a timeout detects nothing.

Transport keepalive on a grpc-java channel. The client pings every 30 seconds, even when idle. It fails the connection if a ping gets no answer within 10 seconds:

```java
ManagedChannel channel = NettyChannelBuilder.forAddress("chat.example.com", 443)
    .keepAliveTime(30, TimeUnit.SECONDS)
    .keepAliveTimeout(10, TimeUnit.SECONDS)
    .keepAliveWithoutCalls(true)
    .build();
```

> [!KEY] Key idea
>
> Application keepalive is a data message with a timeout. Transport keepalive alone may not reach the stream's idle timer.

### Reconnect with resume cursor

A dropped stream loses messages that were in flight. The client cannot know which messages it got before the drop. A cursor fixes this:

1. The server stamps each message with a cursor. The cursor goes up for each conversation. For example, it can be a database sequence or a time-ordered id.
2. The client saves the last cursor it has applied. On a phone, it writes this to durable storage as messages arrive. Durable storage keeps data after the app closes.
3. On reconnect, the client sends `after_cursor` with the last value it saved.
4. The server returns messages with a cursor greater than that value. Then it sends live messages.
5. A message near the boundary can arrive twice. The client removes duplicates by message id.

```mermaid
flowchart LR
  A["Stream drops"] --> B["Wait with full jitter"]
  B --> C["Open new stream"]
  C --> D["Send Resume with stored cursor"]
  D --> E["Server replays after cursor"]
  E --> F["Dedup by message id"]
```

*The stored cursor carries the state, so any pod can serve the reconnect.*

> [!ANALOGY] Think of it like
>
> Think of a bookmark in a novel. You reopen the book at the page where you stopped. You do not start at the beginning. The analogy breaks down. A bookmark is only a position. A cursor must also be ordered and unique for each conversation.

The reconnect delay uses exponential backoff with full jitter. It is the same formula as in the Redis lesson. Jitter means adding random time. Without jitter, every client that lost its connection at the same moment reconnects together.

> [!KEY] Key idea
>
> Resume from a saved cursor and remove duplicates by message id. A reconnect then loses no message and shows no duplicate.

The server-side replay is a query on the stored message table. It is not a stream state. Stateless pods can serve any reconnect, because the cursor carries the state. So a new deployment does not lose messages.

The reconnect delay and the duplicate check at the cursor boundary, as the client applies them (function names are illustrative):

```typescript
function fullJitterDelay(attempt: number, baseMs = 500, capMs = 30_000): number {
  return Math.random() * Math.min(capMs, baseMs * 2 ** attempt);
}

function shouldApply(frameCursor: number, lastCursor: number): boolean {
  return frameCursor > lastCursor;
}
```

### Backpressure and flow control

Flow control is the brake at the protocol level. If the receiver is slow, its window fills. The sender must then wait. Application code must respect that signal. If it does not, an unlimited queue in memory bypasses the brake.

- In Java gRPC server code, a `ServerCallStreamObserver` has `isReady()` and an on-ready handler. The server sends only while `isReady()` is true.
- In Node with `@grpc/grpc-js`, a call is a Node duplex stream. `write()` returns false when its internal buffer is above the high-water mark. The high-water mark is the buffer limit. Wait for `drain` before you write more.
- An unlimited `Array.push` in front of a stream removes backpressure. Memory grows until the process fails. Use a bounded buffer. Decide what to drop, or when to wait.

Backpressure protects both sides. A slow mobile client should not make the server buffer megabytes for it. The server should slow the producer, or drop the least important update. It should also say so.

```mermaid
flowchart TD
  A["Next frame ready"] --> B{"Transport ready?"}
  B -->|"yes"| C["Send frame"]
  C --> A
  B -->|"no"| D["Wait for ready handler"]
  D --> B
```

*The server sends only while the transport reports ready.*

Writing only while the transport is ready, using the on-ready handler of a server-streaming call in Java:

```java
ServerCallStreamObserver<ServerFrame> out =
    (ServerCallStreamObserver<ServerFrame>) responseObserver;
out.setOnReadyHandler(() -> {
  while (out.isReady() && pending.hasNext()) {
    out.onNext(pending.next());
  }
});
```

> [!KEY] Key idea
>
> Respect the transport's ready signal. An unlimited queue in front of a stream removes the brake that flow control gives you.

### gRPC vs REST vs Kafka

| Property | gRPC | REST over HTTP | Kafka |
|---|---|---|---|
| Interaction | RPC, unary or streaming | Request and response, often unary | Publish and consume a log |
| Schema | Protobuf, generated stubs | OpenAPI or ad hoc JSON | Schema registry or agreed format |
| Browser support | Needs gRPC-Web or a proxy | Native | Not for browsers |
| Replay | No | No | Yes, within retention |
| Typical use | Internal calls, streams to clients | Public APIs, third-party integrations | Durable events between services |

> [!INTERVIEW] In the interview
>
> Expect a question on gRPC, REST or Kafka for a given feature. A strong answer chooses by traffic type. Streams to a client, public request and response, or durable events between services. It also names replay and browser support as the deciding factors.

A chat backend often uses all three. It sends user messages over REST to a REST integration service. It streams events to the app over gRPC. It reads agent events from Kafka. This is a practical answer to "which one?" Each one carries a different kind of traffic.

The same kind of call on each transport, from a terminal (host names and topic are placeholders):

```bash
curl -X POST https://api.example.com/v1/messages -H "Content-Type: application/json" -d '{"text": "hi"}'
grpcurl -d '{"conversation_id": "c-41"}' chat.example.com:443 chat.ChatService/GetConversation
kafka-console-consumer.sh --bootstrap-server kafka:9092 --topic agent-events --from-beginning
```

> [!KEY] Key idea
>
> Pick the transport by traffic type. Streams to clients, public APIs and durable events each fit a different tool.

## Architecture

```mermaid
sequenceDiagram
  participant App as Mobile app
  participant Pod as chat-service pod A
  participant Redis as Redis Pub/Sub
  participant PodB as chat-service pod B
  participant Kafka as Kafka chat-events
  App->>Pod: Chat stream over HTTP/2
  App->>Pod: Ping every 5 s
  Pod-->>App: Pong
  Kafka->>Pod: Agent event consumed
  Pod->>Redis: Publish for owner pod
  Redis->>PodB: Deliver to owner pod
  PodB-->>App: ChatMessage with cursor
```

- The app holds one bidi stream to a pod behind the load balancer. Application-level Ping and Pong keep the path active. They also detect a dead peer.
- Pod A consumes an agent event. Pod A does not hold the user's connection. So it publishes to Redis.
- Redis Pub/Sub delivers the event to pod B. Pod B holds the stream. It writes the message to the app.
- The message carries a cursor. If the stream drops, the app reconnects with its last cursor. It then receives anything it missed.
- Each step above is a known pattern. The exact sequence depends on your system.

## Code walkthrough

The proto below is illustrative.

### 1. Bidirectional proto with oneof frames

```proto
syntax = "proto3";

package chat.v1;

service ChatService {
  rpc Chat(stream ClientFrame) returns (stream ServerFrame);
}

message ClientFrame {
  oneof body {
    SendMessage send = 1;
    Ping ping = 2;
    Resume resume = 3;
  }
}

message ServerFrame {
  oneof body {
    ChatMessage message = 1;
    Pong pong = 2;
    ErrorFrame error = 3;
  }
  reserved 4, 5;
  reserved "old_delivery_flag";
}

message SendMessage {
  string client_msg_id = 1;
  string text = 2;
}

message Ping {
  int64 sent_at_ms = 1;
}

message Pong {
  int64 sent_at_ms = 1;
}

message Resume {
  string after_cursor = 1;
}

message ChatMessage {
  string id = 1;
  string cursor = 2;
  string text = 3;
}

message ErrorFrame {
  string code = 1;
  string message = 2;
}
```

Key lines:

- `rpc Chat(stream ClientFrame) returns (stream ServerFrame)` is the bidi shape. Both directions are streams.
- The `oneof body` in each frame lets one stream carry several message kinds. The receiver checks which one is set.
- `reserved` numbers and a name stop the removed `old_delivery_flag` from coming back with a new meaning.
- `client_msg_id` makes a send safe to repeat. The server stores a retry with the same id only once.

### 2. Node client with heartbeat, resume and backpressure (TypeScript)

This client uses `@grpc/grpc-js` and `@grpc/proto-loader`. It uses the retry function from the Redis lesson.

```ts
import { credentials, loadPackageDefinition, type ClientDuplexStream } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { fullJitterDelay } from './retry';

const definition = loadSync('chat.proto', {
  keepCase: true,
  longs: String,
  oneofs: true,
  defaults: true,
});
const chatPkg = loadPackageDefinition(definition) as any;
const ChatService = chatPkg.chat.v1.ChatService;

type ServerFrame =
  | { body: 'message'; message: { id: string; cursor: string; text: string } }
  | { body: 'pong'; pong: { sent_at_ms: string } }
  | { body: 'error'; error: { code: string; message: string } };

export interface CursorStore {
  load(): string;
  save(cursor: string): void;
}

const PING_EVERY_MS = 5_000;
const PONG_TIMEOUT_MS = 15_000;

export class ChatStream {
  private call?: ClientDuplexStream<unknown, ServerFrame>;
  private cursor: string;
  private attempt = 0;
  private lastPong = Date.now();
  private timer?: NodeJS.Timeout;
  private seen = new Set<string>();

  constructor(
    private readonly address: string,
    private readonly store: CursorStore,
    private readonly onMessage: (text: string) => void,
  ) {
    this.cursor = store.load();
  }

  start(): void {
    this.open();
  }

  async send(text: string): Promise<void> {
    const call = this.call;
    if (!call) throw new Error('not connected');
    const ok = call.write({ body: 'send', send: { client_msg_id: randomUUID(), text } });
    if (!ok) await once(call, 'drain');
  }

  private open(): void {
    const client = new ChatService(this.address, credentials.createInsecure());
    const call = client.Chat() as ClientDuplexStream<unknown, ServerFrame>;
    this.call = call;
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      clearInterval(this.timer);
      this.call = undefined;
      client.close();
      const wait = fullJitterDelay(this.attempt++, 100, 10_000);
      setTimeout(() => this.open(), wait);
    };

    call.on('data', (frame: ServerFrame) => {
      this.attempt = 0;
      if (frame.body === 'pong') this.lastPong = Date.now();
      if (frame.body === 'message') this.apply(frame.message);
    });
    call.on('error', close);
    call.on('end', close);

    call.write({ body: 'resume', resume: { after_cursor: this.cursor } });
    this.timer = setInterval(() => {
      if (Date.now() - this.lastPong > PONG_TIMEOUT_MS) {
        call.cancel();
        return;
      }
      call.write({ body: 'ping', ping: { sent_at_ms: String(Date.now()) } });
    }, PING_EVERY_MS);
  }

  private apply(message: { id: string; cursor: string; text: string }): void {
    if (this.seen.has(message.id)) return;
    this.seen.add(message.id);
    this.cursor = message.cursor;
    this.store.save(this.cursor);
    this.onMessage(message.text);
  }
}
```

Key lines and what to check:

- The client opens a new call without a deadline. A chat session is long-lived. So liveness is the heartbeat, not a deadline.
- `resume` is sent right after the stream opens. It carries the saved cursor. The server replays from that point.
- `close` is guarded by `closed`, because `error` and `end` can both fire. Without the guard, one drop opens two streams.
- The heartbeat sends a `Ping` every 5 s. If no `Pong` arrives within 15 s, `cancel()` emits an error. That runs `close` and starts the reconnect.
- The reconnect delay uses the full-jitter function. The attempt counter resets on any data from the server.
- `apply` removes duplicates by message id. A replay near the reconnect boundary may send a message twice.
- `send` waits on backpressure. If `write` returns false, it waits for `drain` before the next send. The `client_msg_id` makes a retried send safe on the server.

The client cannot see the connection state, the pod owner or the Kafka path. It only sees its own stream and its cursor.

### 3. Server replay query after a cursor (SQL)

On the server, the resume request becomes a query on the stored messages. This query is what makes stateless pods possible.

```sql
SELECT id, cursor, text
FROM chat_message
WHERE conversation_id = $1
  AND cursor > $2
ORDER BY cursor
LIMIT 500;
```

The query returns messages after the cursor, in order, in batches. The server sends them on the new stream. Then it switches to live messages. The batch limit stops one reconnect from loading a huge history. The cursor must go up on every message in a conversation. A timestamp can go backwards, and that breaks the order. A database sequence or a time-ordered id does not.

## Practical implementation

This is the gRPC lab, `lab-grpc`. It needs Node.js 20 or later, and `npm install @grpc/grpc-js @grpc/proto-loader`.

1. Write `chat.proto` from the walkthrough. Expected result: `protoc` or `buf` accepts it with no errors. The reserved statements must compile.
2. Write a small server. It answers `Ping` with `Pong`. It stores messages in memory with a cursor that goes up. When a `Resume` arrives, it replays messages after `after_cursor`. Expected result: the server starts and listens on port 50051.
3. Run the `ChatStream` client above against it. Expected result: the client logs messages, and a `Pong` arrives every 5 seconds.
4. Stop the server for 20 seconds, then start it again. Expected result: the client reconnects, sends `Resume`, and receives messages sent during the outage, without duplicates in the output.
5. Simulate a silent drop. Make the server stop answering `Ping`, but keep the socket open. Expected result: the client cancels after 15 seconds of no `Pong` and reconnects.
6. Remove the `reserved` lines from `ServerFrame`. Change field 4 to a new field, and regenerate. Explain in one sentence why old clients would break.
7. Paste the server replay output from step 4, the timing of the reconnect from step 5, and your one-sentence explanation from step 6.

## Common mistakes

- Using a deadline on a long-lived bidi stream. The stream ends when the deadline passes, even if it is healthy. Use heartbeats for liveness, and set no deadline on the stream.
- Assuming HTTP/2 keepalive is enough behind a load balancer. The balancer may ignore it and close the connection. Add an application-level PING and PONG with a timeout.
- Reconnecting without a cursor. Messages sent during the gap are lost. Save the last cursor and resume from it.
- Reconnecting without jitter. Every client that lost a connection reconnects at the same time. Use exponential backoff with full jitter.
- Writing to a stream without checking backpressure. The buffer grows until the process runs out of memory. Wait for `drain` or check `isReady()`.
- Renaming or renumbering proto fields to tidy the schema. Old clients decode the wrong field. Keep the numbers, and reserve removed ones.
- Using `Any` for flexibility. The schema no longer says what the message is. Use `oneof` with named types.
- Treating gRPC as the answer to every integration. Public REST APIs and durable events need other tools. Pick by traffic type, as in the table above.

## What you can skip

- **gRPC internals** (channel state machine, resolver and picker plugin APIs, the HTTP/2 frame layout). Know the behavior that affects your design: streams, deadlines, status codes and flow control.
- **Load-balancing policy details** (least request, ring hash, weighted round robin). Know the three layers and the connection-pinning problem. Pick the policy with the platform team.
- **gRPC-Web** and browser transports. This chat is a native mobile client, so the browser path does not matter for this lesson.

## References

- [gRPC documentation](https://grpc.io/docs/)
- [gRPC status codes](https://grpc.io/docs/guides/status-codes/)
- [gRPC deadlines](https://grpc.io/docs/guides/deadlines/)
- [gRPC keepalive](https://grpc.io/docs/guides/keepalive/)
- [Protocol Buffers proto3 language guide](https://protobuf.dev/programming-guides/proto3/)
- [Protocol Buffers style and reserved fields](https://protobuf.dev/programming-guides/dos-donts/)
- [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113)
- [Node.js stream API](https://nodejs.org/docs/latest/api/stream.html)
- [AWS Architecture Blog: Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)
- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
