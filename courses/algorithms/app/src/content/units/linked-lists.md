## The idea in one minute

An array stores its items side by side, so `arr[k]` jumps straight to item `k`. A linked list has no such jump. Each **node** holds a value and a pointer to the next node, and you can only walk from the head.

That costs you indexing, but it buys cheap structural changes. To insert or remove a node in the middle of an array you shift everything after it. In a list you change two pointers, and nothing else moves.

Most linked list questions are about **pointer discipline**: changing `next` links without losing part of the list. A wrong rewire does not throw an error. It silently drops nodes or creates a loop, so draw the pointers before you write code.

## How it works: nodes and pointers

A list of three nodes looks like this:

```text
head
 |
 v
[1 | *] --> [2 | *] --> [3 | null]

each box: [value | next pointer]
```

Three rules keep you safe:

1. **Save before you overwrite.** Before `cur.next = something`, store the old `cur.next` in a variable. Once the pointer is replaced, the rest of the list is unreachable from there.
2. **Know what you return.** Returning `head` is not always right. After a reversal or a removal of the first node, the new head is a different node.
3. **Draw one step.** Five minutes with a pencil sketch of the pointers finds most bugs before they reach the code.

## The dummy head

Many functions must handle the first node as a special case, because there is no node before it to rewire. A **dummy head** removes that case. You put an extra node in front of the list and return `dummy.next` at the end.

```text
dummy -> [1] -> [2] -> [3] -> null

remove the node with value 1:
dummy.next = dummy.next.next   (same code as removing any other node)
return dummy.next -> [2] -> [3]
```

The dummy costs one node. It is the cheapest way to make the head behave like every other node.

## Variant 1: reversal with three pointers

To reverse, every node must point backwards. You walk the list and flip each `next` as you pass it. Three pointers do the work:

- `prev`: the head of the already reversed part (starts as `null`),
- `cur`: the node being flipped,
- `next`: the rest of the list, saved before `cur.next` is overwritten.

```js
let prev = null
let cur = head
while (cur) {
  const next = cur.next  // save the rest first
  cur.next = prev        // flip this link
  prev = cur             // the reversed part grows by one
  cur = next            // move on
}
return prev              // prev is the new head
```

## Variant 2: fast and slow pointers

Move `slow` one step and `fast` two steps per round. When `fast` reaches the end, `slow` is at the middle. This works in one pass, without counting.

```js
let slow = head
let fast = head
while (fast && fast.next) {
  slow = slow.next
  fast = fast.next.next
}
// slow is the middle node
```

The same pair finds a **cycle**: if the list loops, `fast` eventually laps `slow` and they meet. It also finds the k-th node from the end, by moving `fast` k steps ahead first.

## Variant 3: merging and building a new list

To merge two sorted lists, keep a `tail` pointer to the last node of the result and attach whichever head is smaller. The dummy head is the starting `tail`. When one list runs out, the other one is already sorted and can be attached in one step.

```js
const dummy = new ListNode()
let tail = dummy
// ... attach nodes to tail.next and move tail forward ...
return dummy.next
```

## Worked example: reversing 1 -> 2 -> 3

Start with `prev = null`, `cur = 1`.

| Step | cur | next (saved) | cur.next becomes | prev after | Remaining list from cur |
|---|---|---|---|---|---|
| 1 | 1 | 2 | null | 1 | 1 -> null, 2 -> 3 |
| 2 | 2 | 3 | 1 | 2 | 2 -> 1 -> null, 3 |
| 3 | 3 | null | 2 | 3 | 3 -> 2 -> 1 -> null |

When `cur` is null, `prev` is node 3. Reading forward from it gives `3 -> 2 -> 1`.

The order matters. If step 1 had set `cur.next = prev` without saving `next` first, node 2 would be lost: nothing would point to it any more.

## Complexity cheat sheet

| Operation | Time | Space |
|---|---|---|
| Access the k-th node | O(k) | O(1) |
| Search by value | O(n) | O(1) |
| Insert or delete after a node you already hold | O(1) | O(1) |
| Reverse the whole list | O(n) | O(1) iterative, O(n) recursive |
| Middle, cycle, k-th from end | O(n) | O(1) |
| LRU get and put | O(1) | O(capacity) |

Recursive reversal uses one call stack frame per node. For a list of 5000 nodes that is fine, but say so if the interviewer asks about very long inputs.

## Common mistakes

- **Losing the rest of the list.** Writing `cur.next = prev` before saving `cur.next` cuts the list in two.
- **Forgetting `null` at the end.** A reversed or split list must end with `null`. A missing `null` makes an accidental cycle that loops forever.
- **Wrong loop guard for fast and slow.** `while (fast)` dereferences `fast.next` and crashes on a list of even length. Test `fast && fast.next` first.
- **Returning the old head.** After reversal, `head` points at the old first node, which is now the last node. Return `prev`.
- **Removing with no node before the target.** Removing the head needs the dummy node or a special case. Use the dummy.
- **Off-by-one on the gap.** For the n-th from the end, `fast` must move n steps ahead of `slow`, not n-1.
- **Mutating input you need later.** Reversing a half changes the original list. Say so, or restore it.

## How to spot it in an interview

- The words *reverse, reorder, swap, rotate, middle, cycle, merge, remove the n-th, palindrome* almost always mean a pointer technique.
- "Do it in one pass" or "O(1) extra space" for a list points to fast and slow pointers or an in-place rewire.
- Design questions with "evict" or "least recently used" and "O(1)" point to a hash map plus a doubly linked list.
- If the input is a list and you need random access, say that a list is the wrong structure and ask whether an array is allowed.

## What to say while solving

1. "I'll draw the pointers first, then walk the list once."
2. "I'll use a dummy head so removing or replacing the first node needs no special case."
3. "Before I overwrite `next`, I save the rest of the list in a variable."
4. "This is O(n) time and O(1) extra space, because I only move a few pointers."
5. Edge cases to name: empty list, one node, two nodes, removing the head, a list that ends right at the middle.
