## The idea in one minute

Many brute-force answers look like this: for every item, scan the rest of the array for a partner. That is two nested loops, O(n²). A hash map removes the inner loop. As you walk the array you **remember** what you have seen, keyed by the thing you will later ask about. The question "is the partner somewhere behind me?" becomes one O(1) lookup.

You pay with memory: O(n) extra space for the map. In interviews that trade is almost always welcome. Say it out loud: "I'll trade O(n) space for O(n) time."

## How a hash table works

A hash table is an array of **buckets**. To store a key it:

1. runs the key through a **hash function** that returns an integer,
2. takes that integer modulo the number of buckets to get an index,
3. stores the key (and its value) in that bucket.

```text
key "cat"  --hash-->  9_812_331  --mod 8-->  bucket 3
key "dog"  --hash-->  4_120_006  --mod 8-->  bucket 6
key "owl"  --hash-->  7_733_411  --mod 8-->  bucket 3   <- collision with "cat"

buckets: 0 [ ]  1 [ ]  2 [ ]  3 [cat, owl]  4 [ ]  5 [ ]  6 [dog]  7 [ ]
```

Lookups repeat the same steps, so finding "dog" goes straight to bucket 6 without looking at anything else.

**Collisions** happen when two keys land in the same bucket. Two common fixes:

- **Separate chaining**: each bucket holds a small list; a lookup scans that short list.
- **Open addressing**: if the slot is taken, probe the next slot (linear probing) until a free one appears.

The table keeps buckets short by growing. When the **load factor** (entries / buckets) passes about 0.75 it allocates twice the buckets and re-inserts everything. That one insert costs O(n), but it happens so rarely that the average cost per insert stays O(1). This is called **amortized O(1)**.

> **Worst case.** If every key collided, each lookup would scan one long list: O(n). Real hash functions make that unlikely, so interview answers use O(1) average. If an interviewer pushes, mention the worst case and that languages randomise hashing to resist crafted inputs.

## Set or Map?

| You need | Use | JavaScript | Python |
|---|---|---|---|
| "Have I seen x?" | Set | `new Set()`, `has`, `add` | `set()`, `in`, `add` |
| "How many times x?" | Map value -> count | `m.set(x, (m.get(x) ?? 0) + 1)` | `Counter(xs)` or `defaultdict(int)` |
| "Where did I see x?" | Map value -> index | `m.set(x, i)` | `d[x] = i` |
| "Which items belong together?" | Map key -> list | `m.get(k).push(x)` | `defaultdict(list)` |

In JavaScript prefer `Map` over a plain object: keys can be any type (numbers stay numbers), there are no inherited keys like `"constructor"`, and `size` is O(1).

## The three shapes you will write again and again

**1. Seen set: detect a repeat.**

```js
const seen = new Set()
for (const x of nums) {
  if (seen.has(x)) return true
  seen.add(x)
}
return false
```

**2. Complement lookup: find a pair.** For each `x`, the partner you need is `target - x`. Look it up among the values already passed, then record `x`.

```text
nums = [2, 7, 11, 15], target = 9

i=0  x=2   need 7   seen {}          -> store 2:0
i=1  x=7   need 2   seen {2:0}       -> found! answer [0, 1]
```

**3. Canonical key: group equivalents.** Turn each item into one fixed representation shared by all its equivalents, and use that as the key.

```text
"eat" -> "aet"     "tea" -> "aet"     "tan" -> "ant"
groups: { aet: [eat, tea, ate], ant: [tan, nat], abt: [bat] }
```

## Worked example: Longest Consecutive Sequence

Input `[100, 4, 200, 1, 3, 2]`. Sorting would work in O(n log n), but the problem asks for O(n).

1. Put everything in a Set: `{100, 4, 200, 1, 3, 2}`.
2. A value starts a run only when `value - 1` is missing. Starts here: 100 (99 missing), 200, 1. Not 4, because 3 exists.
3. From each start, count upward while the Set has the next value:
   - 100: 101 missing, length 1
   - 200: length 1
   - 1: 2, 3, 4 present, 5 missing, length 4
4. Answer 4.

Why O(n)? The inner loop only runs from starts, and runs never overlap, so across the whole algorithm it touches each value once.

## Complexity cheat sheet

| Operation | Average | Worst |
|---|---|---|
| insert / lookup / delete | O(1) | O(n) |
| build from n items | O(n) | O(n²) |
| iterate | O(n) | O(n) |

Remember the cost of building keys: sorting a word of length k is O(k log k); a 26-letter count signature is O(k).

## Common mistakes

- **Pairing an element with itself.** In Two Sum, check for the complement *before* inserting the current value.
- **Forgetting duplicates.** `[3, 3]` with target 6 must work. A map from value to index keeps the latest index; check order solves it.
- **Object keys become strings.** In JS, `obj[1]` and `obj["1"]` are the same key. Use `Map`.
- **Arrays as keys.** `new Map().set([1,2], x)` keys by reference, not by content. Convert to a string key such as `"1,2"`.
- **Mutating while iterating.** Do not delete keys from a map while looping over it unless the language allows it.

## How to spot it in an interview

- The brute force is a nested loop where the inner loop *searches* for something. Ask: "can I remember it instead?"
- The words *duplicate, unique, frequency, count, anagram, pair, group, first non-repeating* point at a Set or Map.
- An O(n) requirement on unsorted data usually means hashing (sorting would already be O(n log n)).

## What to say while solving

1. "Brute force compares every pair, O(n²) time and O(1) space."
2. "I can trade space for time: store each value in a hash map as I go, so each check is O(1)."
3. "Total O(n) time, O(n) space. Edge cases: empty input, duplicates, negative numbers."
4. If asked for O(1) space: "Sort first and use two pointers, O(n log n) time." That bridges to the next unit.
