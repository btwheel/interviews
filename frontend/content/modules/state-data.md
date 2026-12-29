## The idea in one minute

Most state in a frontend app is not really client state. It is a copy of data that lives on a server, a value that belongs in the URL, or a bit of interface that only one component needs. Putting each kind in the right place removes most of the code that exists only to keep copies in sync. The hard part is then server state: it can go stale, requests can finish in the wrong order, and a write must be undone when it fails.

## How it works

Sort every piece of state into one of four places before you write code:

- **Local state** for interface details that one component owns, such as whether a menu is open.
- **URL state** for anything a user should be able to share or refresh, such as filters, the page number or the selected tab.
- **Server state** for data that the backend owns. The client holds a cache, keyed by the request, with a timestamp and a status.
- **Global client state** for rare cases that span unrelated parts of the app, such as the signed-in user's preferences.

Server state works as a cache with three rules. A stale-while-revalidate read shows the cached value at once and refetches in the background. Concurrent requests for one key are shared. A write invalidates the keys it affects, so the next read fetches fresh data.

An optimistic update applies the change to the cache before the server answers, so the interface feels immediate:

```text
1. snapshot the cached value
2. apply the change locally and render it
3. send the write
4a. on success: replace the entry with the server's answer
4b. on failure: restore the snapshot and show the error
```

Race conditions appear when two responses come back out of order. A search for "ab" can finish after a search for "abc". Abort the older request with an AbortController, or store the query with the response and ignore any response whose query is no longer current.

Normalisation stores each entity once, by id, and lets lists refer to ids. An edit to one product then updates every list that shows it, instead of leaving a stale copy in each.

## Choices and trade-offs

| Approach | What it costs | Choose it when |
| --- | --- | --- |
| Offset pagination | Items shift when the list changes, so rows repeat or disappear | The list is small and rarely changes |
| Cursor pagination | Cannot jump to an arbitrary page number | The list grows and changes while users read it |
| Optimistic update | Rollback code and a visible correction on failure | The action is frequent and the failure is rare |
| Pessimistic update | The user waits for the server | A wrong result would be costly, such as a payment |
| Server-state library | A dependency and a cache to understand | Many components read the same remote data |
| Normalised store | More code to read entities and write references | The same entity appears in many places |

## Where it breaks

- **A form that copies server data into local state.** The form shows the old value after a refetch, and the user saves stale data. Initialise the form once, and reset it when the source changes.
- **A stale list after a write.** The item is updated on the server, but the list cache still holds the old copy. Invalidate the list key in the write's success handler.
- **An optimistic update that never rolls back.** The failure path only shows an error, so the item looks saved. Restore the snapshot in the error branch.
- **Offset pages that duplicate rows.** A new item arrives before page two loads, so the last row of page one appears again. Use a cursor, or de-duplicate by id.

## What AI gets wrong here

- It puts all data in one global store by default. Ask which part is server state and which is UI state, and keep them apart.
- It writes an optimistic update with no rollback. Ask for the failure path and check that it restores the snapshot.
- It assumes responses arrive in request order. Ask how a late response is ignored, then test with a slow network.
- It writes a "normalised" store with duplicated copies. Check that each entity has one home and that every reference uses its id.

## In the interview

Start by naming the kinds of state: local, URL, server and global. Then say where the data comes from and who owns it. For a server-backed list, describe the cache key, the stale-while-revalidate read and the invalidation after a write.

A solid close: "For the write I would apply it optimistically, keep the snapshot, roll back on error, and invalidate the list key on success. I would test the slow-response case by delaying the first request and checking that the newer result wins."
