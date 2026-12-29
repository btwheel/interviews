## The idea in one minute

On one machine, a failed call usually tells you what happened. Across a network, it does not. A request that times out may have failed, succeeded, or still be running. A message may arrive late, twice, or never. Distributed systems design starts from that uncertainty and asks what each part of the system does when it cannot know the answer yet.

Most of the work is choosing where the truth lives, how many copies exist, and what a reader is allowed to see while copies disagree. Clever algorithms come second. A candidate who names the failure first and the mechanism second is usually on the right track.

## How it works

Three ideas carry most of the weight.

**Partial failure.** A timeout is not a failure report. The caller must either retry with an idempotency key, or query the status of the operation before it repeats it. Without one of those, a retry can double an effect.

**Consistency models.** Linearizability means every operation appears to take effect at one instant, between its start and its end, and later reads see it. Eventual consistency only promises that copies converge when writes stop. Between those are read-your-writes and monotonic reads, which are often what users actually need. A follower that lags behind the leader is an ordinary part of asynchronous replication, so a user who saves a change and reloads may see the old value unless reads are routed to the leader for a short window.

**Consensus.** Protocols such as Raft and Paxos let a majority agree on one ordered log, which is how a cluster elects a leader and commits changes. Three nodes tolerate one failure, and five tolerate two, because a majority must remain reachable.

Fencing is the mechanism that makes a lock safe. A lock service issues a lease with a token that increases each time a lock is granted:

```text
A acquires lock, token 33
A pauses (long garbage collection, or a slow network)
the lease expires; B acquires lock, token 34, and writes
A resumes and writes with token 33
the storage rejects 33, because it has already accepted 34
```

A plain lock with an expiry cannot stop A's late write. The storage must check the token.

## Choices and trade-offs

| Choice | What it costs | Choose it when |
| --- | --- | --- |
| Single leader with synchronous replication | Writes wait for a replica, and an outage stops writes | Correctness matters more than write latency |
| Asynchronous leader-follower | Replicas can serve stale reads, and failover may lose recent writes | Reads are most of the traffic and a small loss window is acceptable |
| Consensus group for metadata | Majority writes cost a round trip among nodes | You need one agreed leader or configuration |
| Eventual replication with merge rules | Conflicts must be designed in, and last-writer-wins can drop writes | Every replica must accept writes, and merges are well defined |
| Saga of local transactions | No global rollback, and compensations can fail | A business process spans services that cannot share one transaction |
| Two-phase commit | A coordinator failure can block participants | Few participants, a trusted environment, and a short prepare window |

CAP is often quoted as "pick two of three". The correct statement is narrower: during a network partition, a system must choose between responding with possibly stale data and refusing some requests. Outside a partition, the same system can offer both. Name the operations that matter before you name the system's CAP position.

## Where it breaks

- **Split brain.** Symptom: two nodes both accept writes for the same data after a partition, and the data diverges. Cause: leader election without a majority rule. Fix: elect leaders through consensus, and fence the old leader's writes.
- **A paused lock holder.** Symptom: two workers process the same job. Cause: the lease expires during a pause, and the old holder still writes. Fix: fencing tokens checked by the storage.
- **Resharding by modulo.** Symptom: adding one node moves most of the keys and floods the network. Cause: the shard is `hash(key) mod N`. Fix: consistent hashing or a fixed set of slots that move one at a time.
- **A saga compensation fails.** Symptom: an order is cancelled in one service but the refund never happens. Cause: the compensating step failed and nothing retried it. Fix: make compensations idempotent, retry them, and route persistent failures to a queue a person reviews.
- **Ordering by wall clocks.** Symptom: a newer write loses to an older one. Cause: the newer write came from a machine whose clock runs behind. Fix: use a version or a sequence assigned by one authority, not the timestamp of each machine.

## What AI gets wrong here

- **It calls a Redis lock a correct distributed lock.** Catch it by asking what the storage does when the holder pauses past the lease. Without a fencing token, the answer is that it accepts the stale write.
- **It orders events by local time from several machines.** Catch it with a test that skews one clock by a few seconds and checks the outcome.
- **It presents CAP as a permanent choice of two.** Catch it by asking which operation is affected during a partition, and what the user sees.
- **It recommends two-phase commit across microservices by default.** Catch it by checking what happens when the coordinator fails between the prepare and commit phases.
- **It gives replication lag or latency figures without a source.** Catch it by measuring lag in your own system, or by citing the system's documentation.

## In the interview

Answer in about 75 seconds. Begin with the failure you are designing for: a timeout, a partition, or a paused worker. Name where the source of truth lives and how many copies exist. Choose the consistency level the operation needs, and say which reads may be stale. Finish with the failure path and how you would test it, such as killing a leader during a load test.

If asked to go deeper, bring fencing, quorum overlap or saga compensation into the answer, and state the assumption under which each holds.
