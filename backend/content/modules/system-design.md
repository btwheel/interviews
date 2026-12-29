## The idea in one minute

A system design round tests judgement under vagueness. The interviewer gives you a sentence, such as "design a URL shortener", and watches how you turn it into a system. Strong candidates ask questions first, estimate the load, define the API and the data, draw a simple design, and then spend most of the time on the one or two parts that are hard.

It tests how you reason when facts are missing. Say your assumptions aloud, and revise them when the interviewer changes them.

## How it works

Follow the steps in order, and keep time. A typical 45-minute round gives about 5 minutes to requirements, 5 to estimates, 5 to the API and data, 10 to the high-level design and 20 to deep dives. Adjust to the signals you get.

The worked example is a URL shortener.

**Requirements.** Functional: create a short link from a long URL, and redirect from a short link. Non-functional: redirects are read-heavy and need low latency, links do not expire unless the owner sets an expiry, and the service keeps working when one component fails. Out of scope: analytics and custom domains. Say these out loud and ask.

**Estimates.** These are assumptions, not facts. Suppose 100 million new links a month. That is about 40 writes per second on average. With a 100:1 read ratio, reads are about 4,000 per second. A link record of about 500 bytes gives about 600 GB per year of data.

**API.** `POST /links` takes the long URL and returns the short code. `GET /{code}` answers with a redirect. A 301 can be cached by browsers for a long time, so a later change may never reach them. A 302 is not cached that way, so changes and analytics keep working, at the cost of one request per click.

**Data.** One lookup by key, so a key-value store fits well. A relational database also works at this size with an index on the code. Choose by the access pattern.

**Code generation.** Seven base62 characters give 62 to the power of 7, about 3.5 trillion codes. A counter never collides, but it needs a coordinated ID source. Random codes need a uniqueness check on write.

**High-level design.** A client reaches a CDN or load balancer, then stateless app servers, then a cache, then the store. Reads try the cache first. Writes go to the store.

```text
client -> CDN / load balancer -> app servers (stateless)
                                   |                |
                             cache (cache-aside)   key-value store (replicated)
create: app server allocates a code block from the ID service, writes the row
read:   cache hit -> 301/302;  miss -> store read -> fill cache -> redirect
```

**Deep dives.** Pick the hardest parts. Usually that is a hot link that concentrates traffic on one cache node, and the ID source. For each, state the failure and what you give up.

## Choices and trade-offs

| Decision | What it costs | Choose it when |
| --- | --- | --- |
| 301 redirect | Browsers cache it, so later changes do not reach them | Links never change and you want the least load |
| 302 redirect | Every click reaches your service | You need analytics, edits or expiry |
| Counter encoded in base62 | A coordinated ID source | You want no collisions and can run the ID service |
| Random code with a uniqueness check | An extra check on each write, and rare retries | You do not want codes that reveal the volume |
| Cache in front of the store | Staleness, and one more system to operate | Reads dominate and the data changes rarely |
| Relational database | Scaling writes takes more work | Relations and transactions matter more than raw key throughput |

## Where it breaks

- **A hot link.** One link goes viral, and a single cache node takes all of its traffic. Cause: uneven keys. Fix: replicate hot keys across cache nodes, or serve those redirects from a CDN with a short TTL.
- **Duplicate links from a retry.** The client times out on `POST`, retries, and two codes are created for one URL. Fix: an idempotency key on create, so a retry with the same key returns the first result.
- **A cache stampede after a restart.** The cache empties, and every app server reads the store for the same popular keys at once. Fix: coalesce concurrent misses for one key, and warm the popular keys before traffic returns.
- **A single ID counter.** One counter service stops, and every create fails. Fix: give each app server a block of IDs, so it can keep creating codes for a while without asking.
- **Reused codes.** A code is reclaimed and reused, and an old bookmark now opens a different site. Fix: never reuse a code.

## What AI gets wrong here

- It starts drawing components before any requirement is stated. Ask for the questions first, and check that its estimates use the numbers you gave.
- It presents its estimates as facts. Mark each one as an assumption, then ask what would change if it were ten times larger.
- It adds a queue, a cache and a second database to a service that does one lookup by key. Ask which requirement each component serves.
- It picks a 301 without asking whether links can change. Check the redirect status against the requirement.
- It generates codes without addressing collisions or reuse. Ask how a code is created and what happens on a conflict.

## In the interview

Open with two or three questions that change the design: the scale, the read to write ratio, and whether links expire. State your assumptions and do the arithmetic out loud. Sketch the API and the data in a minute each. Draw the simple path first, then name the two hardest parts and go deep on one of them, usually the hot key or the ID source. For each part, say what can fail and what you give up. End with what you would monitor first: redirect latency at p99, the error rate, and the cache hit ratio.
