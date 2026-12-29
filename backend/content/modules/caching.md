## The idea in one minute

A cache trades freshness for speed. It holds a copy of data that is expensive to compute or fetch, so that most reads skip the slow source. The copy can be stale, and that is the price. The engineering work is deciding how stale it may be, how it becomes stale, and what happens to the source when many readers miss at once.

Phil Karlton's line about the two hard problems is a useful warning. Naming and invalidation are where caches fail, and a TTL is not a substitute for invalidation. A TTL only bounds how long a wrong value can survive.

## How it works

Most application caches use cache-aside. The application reads the cache first. On a miss, it reads the source, stores the result with a TTL, and returns it. On a write, it updates the source and then deletes the cache key, so the next read reloads the new value.

```text
read:   app -> cache  --hit-->  return
                     --miss-->  app -> database -> cache.set(key, value, ttl) -> return
write:  app -> database (commit) -> cache.delete(key)
```

Delete on write, not set on write. Two writers that both set the key can leave the older value in the cache. A delete forces the next reader to load the committed value.

A miss on a hot key is where things get dangerous. When a popular key expires, hundreds of requests miss at the same moment and all query the database. This is a cache stampede. Coalescing solves it: one caller loads the value, and the others wait for that result. Within one process, a single-flight helper does this. Across many instances, you need a short-lived lock in the shared cache, taken with a command such as Redis `SET key token NX PX 5000`.

```python
def get_product(pid: str) -> dict:
    key = f"product:{pid}"
    hit = cache.get(key)
    if hit is not None:
        return hit
    with single_flight(key):
        hit = cache.get(key)
        if hit is not None:
            return hit
        row = db.fetch_product(pid)
        cache.set(key, row, ttl=300 + random.randint(0, 30))
        return row
```

The second read inside the lock catches the case where another caller loaded the value while this one was waiting. The random part of the TTL spreads expiries, so keys loaded together do not expire together.

## Choices and trade-offs

| Choice | What it costs | Choose it when |
| --- | --- | --- |
| Cache-aside | Stale until TTL or delete, and a miss costs latency | Reads dominate and occasional staleness is acceptable |
| Write-through | Every write pays for the cache too | Readers must see the newest value right after a write |
| Write-behind | Writes can be lost if the cache fails first | Write volume is extreme and loss is tolerable |
| HTTP caching with ETag | Clients still revalidate each time | Responses are large and change rarely |
| CDN caching | Purging is slower than a delete, and personal data must not leak | Public content is read from many regions |
| No cache | Every read hits the source | Data is personal, write-heavy, or must always be current |

## Where it breaks

- **A stale value survives a write.** Symptom: a price is wrong for minutes after an update. Cause: a reader loaded the old value, the writer committed and deleted the key, then the reader's set landed last. Fix: short TTL as a backstop, and versioned keys or a compare-and-set when the window matters.
- **A stampede at expiry.** Symptom: database CPU spikes at the same time every few minutes. Cause: a hot key expired and every instance missed. Fix: coalescing, jittered TTLs, or serving the stale value while one caller refreshes it.
- **An empty cache after a restart.** Symptom: the database fails right after a deploy. Cause: the whole working set misses at once. Fix: warm the top keys, limit concurrent misses, and keep a fallback path.
- **A hot key saturates one shard.** Symptom: one cache node is at 100 percent CPU while the rest are idle. Fix: an in-process copy for the hottest keys, or several copies of the key with a suffix.
- **Personal data cached publicly.** Symptom: one user sees another user's page. Cause: a shared cache stored a response marked public. Fix: `Cache-Control: private` or `no-store`, and a `Vary` header on the field that identifies the user.

## What AI gets wrong here

- **It treats a TTL as invalidation.** Catch it by writing down the staleness bound each key may have, and checking each write path against it.
- **It sets the cache after a write instead of deleting.** Catch it by testing the interleaving: a read that misses, a write that commits, then the stale set.
- **It marks authenticated responses as public.** Catch it by reviewing the `Cache-Control` and `Vary` of each route that returns user data.
- **It caches everything, including balances.** Catch it by listing the correctness requirement for each key before adding the cache.
- **It invents cache command options.** Catch it by checking the command reference for your Redis or Memcached version.

## In the interview

Answer in about 75 seconds. Name the data and its read-to-write ratio. Choose the pattern and say what it does on a write. State the staleness you accept, in seconds. Name the stampede risk and how you prevent it. Finish with the failure you would watch for, such as hit rate falling or database load rising after a deploy.

When the interviewer asks whether to cache, start with the correctness requirement, not the speed gain. A balance that must never be stale is a bad cache candidate, whatever the latency numbers say.
