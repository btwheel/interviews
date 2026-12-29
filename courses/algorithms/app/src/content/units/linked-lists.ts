import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'linked-lists',
  title: 'Linked lists',
  phase: 2,
  icon: 'link',
  prereqs: ['two-pointers'],
  summary: 'A list of nodes where each node points to the next one: rewire pointers instead of moving values.',
  why: 'Linked lists test pointer discipline: careful rewiring, dummy heads and fast/slow pointers. The fast/slow idea returns in cycle detection and tree problems, and the list-plus-map pair behind LRU caches appears in many design questions.',
  outcomes: [
    'Draw a linked list and step through a pointer change before writing the code.',
    'Reverse a list in place and explain why the three pointers prev, cur and next are needed.',
    'Use a dummy head to remove or merge nodes without special cases for the first node.',
    'Find the middle or the k-th node from the end with one pass using fast and slow pointers.',
    'Combine a hash map and a doubly linked list to get O(1) get and put for an LRU cache.',
  ],
  signals: [
    '"Reverse", "reorder", "swap pairs": rewire next pointers with prev, cur and next.',
    '"Middle", "k-th from the end", "cycle", "palindrome": fast and slow pointers.',
    '"Merge two sorted": a dummy head and a tail pointer that appends the smaller node.',
    '"Remove the n-th" or "remove value": a dummy head so removing the first node is normal.',
    '"Digits stored in reverse order" added together: walk both lists with a carry.',
    '"Least recently used", "evict", "O(1) get and put": hash map plus doubly linked list.',
  ],
  terms: [
    { term: 'Node', tr: 'Düğüm', meaning: 'A small object holding a value and a pointer to the next node. A list is nothing more than nodes linked together.' },
    { term: 'Singly linked list', tr: 'Tek yönlü bağlı liste', meaning: 'Each node points only forward. You can walk from the head to the end, never backwards.' },
    { term: 'Pointer (reference)', tr: 'İşaretçi (referans)', meaning: 'A variable that holds the address of a node. Changing node.next changes what the list contains.' },
    { term: 'Dummy head', tr: 'Sahte baş düğüm', meaning: 'An extra node placed before the real head. It gives the first real node a predecessor, so it needs no special case.' },
    { term: 'Fast and slow pointers', tr: 'Hızlı ve yavaş işaretçi', meaning: 'Two pointers moving at different speeds (usually 2 and 1). Their gap or meeting point reveals the middle or a cycle.' },
    { term: 'Cycle', tr: 'Döngü', meaning: 'A list whose last next points back to an earlier node, so walking it never reaches null.' },
    { term: 'In place', tr: 'Yerinde', meaning: 'Changing the existing nodes instead of building a new structure. It keeps extra space at O(1).' },
    { term: 'Doubly linked list', tr: 'Çift yönlü bağlı liste', meaning: 'Each node also has a prev pointer, so a node can be removed in O(1) when you already hold it.' },
  ],
  template: {
    title: 'Walk and rewire with a dummy head',
    js: String.raw`function solve(head) {
  const dummy = new ListNode(0, head)
  let prev = dummy
  let cur = head
  while (cur) {
    prev = cur
    cur = cur.next
  }
  return dummy.next
}

// Fast and slow pointers
let slow = head
let fast = head
while (fast && fast.next) {
  slow = slow.next
  fast = fast.next.next
}`,
    py: String.raw`def solve(head):
    dummy = ListNode(0, head)
    prev = dummy
    cur = head
    while cur:
        prev = cur
        cur = cur.next
    return dummy.next

# Fast and slow pointers
slow = fast = head
while fast and fast.next:
    slow = slow.next
    fast = fast.next.next`,
  },
  complexity: [
    { op: 'Access the k-th node', time: 'O(k)', space: 'O(1)' },
    { op: 'Search by value', time: 'O(n)', space: 'O(1)' },
    { op: 'Insert or delete after a node you already hold', time: 'O(1)', space: 'O(1)' },
    { op: 'Reverse the whole list', time: 'O(n)', space: 'O(1)' },
    { op: 'Middle with fast and slow pointers', time: 'O(n)', space: 'O(1)' },
    { op: 'LRU get and put (hash map + doubly linked list)', time: 'O(1)', space: 'O(capacity)' },
  ],
  resources: [
    { kind: 'article', title: 'Linked list cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/linked-list/', source: 'Tech Interview Handbook', why: 'Short list of the pointer patterns and the corner cases interviewers check.', minutes: 10 },
    { kind: 'article', title: 'Linked List Data Structure', url: 'https://www.geeksforgeeks.org/linked-list-data-structure/', source: 'GeeksForGeeks', why: 'Diagrams of insert and delete for singly, doubly and circular lists with code in several languages.', minutes: 15 },
    { kind: 'video', title: 'Data Structures Easy to Advanced Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'The linked list chapters draw each pointer change, which is what you need before the reverse problem.', minutes: 60 },
    { kind: 'docs', title: 'OrderedDict', url: 'https://docs.python.org/3/library/collections.html#collections.OrderedDict', source: 'Python docs', why: 'move_to_end and popitem give an LRU cache for free in Python. Useful to know, even though the lesson builds it by hand.', minutes: 8 },
    { kind: 'interactive', title: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Linked list section with short video walkthroughs of the same problems in this unit.', minutes: 30 },
  ],
  problems: [
    {
      id: 'reverse-linked-list',
      title: 'Reverse Linked List',
      difficulty: 'easy',
      pattern: 'Three-pointer rewire',
      source: { site: 'LeetCode', slug: 'reverse-linked-list' },
      lists: ['blind75'],
      statement: 'Given the `head` of a singly linked list, reverse the list and return the new head.\n\n**Example:** `[1,2,3,4,5]` becomes `[5,4,3,2,1]`.\n\n**Constraints:** the list has 0 to 5000 nodes.',
      fn: 'reverseList',
      params: [{ name: 'head', type: 'ListNode' }],
      returns: 'ListNode',
      tests: [
        { args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
        { args: [[1, 2]], expected: [2, 1] },
        { args: [[7]], expected: [7], note: 'single node' },
        { args: [[1, 2, 2, 1]], expected: [1, 2, 2, 1], note: 'palindrome stays the same' },
        { args: [[-1, 0, 3, -5]], expected: [-5, 3, 0, -1], note: 'negatives' },
        { args: [[]], expected: [], note: 'empty list' },
      ],
      hints: [
        'Reversing means every node must point to the node that came before it instead of the one after it.',
        'Walk the list with three pointers: prev (already reversed part), cur (the node you are rewiring) and next (saved before you overwrite cur.next).',
      ],
      solution: {
        js: String.raw`function reverseList(head) {
  let prev = null
  let cur = head
  while (cur) {
    const next = cur.next
    cur.next = prev
    prev = cur
    cur = next
  }
  return prev
}`,
        py: String.raw`def reverseList(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev`,
      },
      explanation: 'Save `next` before touching `cur.next`, because the rewire destroys the only link forward. Then point `cur` backwards, move `prev` and `cur` one step forward and repeat. When `cur` is null, `prev` is the new head. The same loop also works recursively, but it uses O(n) call stack.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'middle-of-the-linked-list',
      title: 'Middle of the Linked List',
      difficulty: 'easy',
      pattern: 'Fast and slow pointers',
      source: { site: 'LeetCode', slug: 'middle-of-the-linked-list' },
      statement: 'Given the `head` of a singly linked list, return the middle node as the head of the rest of the list. If there are two middle nodes, return the second one.\n\n**Example:** `[1,2,3,4,5]` returns the list `[3,4,5]`. `[1,2,3,4,5,6]` returns `[4,5,6]`.\n\n**Constraints:** the list has 1 to 100 nodes.',
      fn: 'middleNode',
      params: [{ name: 'head', type: 'ListNode' }],
      returns: 'ListNode',
      tests: [
        { args: [[1, 2, 3, 4, 5]], expected: [3, 4, 5] },
        { args: [[1, 2, 3, 4, 5, 6]], expected: [4, 5, 6], note: 'even length, take the second middle' },
        { args: [[1]], expected: [1], note: 'single node' },
        { args: [[1, 2]], expected: [2] },
        { args: [[10, 20, 30]], expected: [20, 30] },
        { args: [[5, 6, 7, 8, 9, 10, 11]], expected: [8, 9, 10, 11] },
      ],
      hints: [
        'You could count the nodes first and walk again, which takes two passes. Can one pass find the middle?',
        'Move slow one step and fast two steps per round. When fast reaches the end, slow is at the middle.',
      ],
      solution: {
        js: String.raw`function middleNode(head) {
  let slow = head
  let fast = head
  while (fast && fast.next) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}`,
        py: String.raw`def middleNode(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow`,
      },
      explanation: 'Fast covers two nodes for every one that slow covers, so when fast is at the end, slow has covered half the distance. The loop checks `fast.next` before moving two steps, which is what makes an even-length list stop on the second middle. Returning `slow` gives the whole tail from there.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'merge-two-sorted-lists',
      title: 'Merge Two Sorted Lists',
      difficulty: 'easy',
      pattern: 'Dummy head and tail pointer',
      source: { site: 'LeetCode', slug: 'merge-two-sorted-lists' },
      lists: ['blind75'],
      statement: 'You are given the heads of two lists, `list1` and `list2`, each sorted in increasing order. Merge them into one sorted list made by splicing together the nodes of the two lists, and return its head.\n\n**Example:** `[1,2,4]` and `[1,3,4]` merge to `[1,1,2,3,4,4]`.\n\n**Constraints:** each list has 0 to 50 nodes.',
      fn: 'mergeTwoLists',
      params: [{ name: 'list1', type: 'ListNode' }, { name: 'list2', type: 'ListNode' }],
      returns: 'ListNode',
      tests: [
        { args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
        { args: [[], [0]], expected: [0], note: 'one empty' },
        { args: [[1, 3], [2]], expected: [1, 2, 3] },
        { args: [[5], [1, 2, 4]], expected: [1, 2, 4, 5], note: 'second list is longer' },
        { args: [[-3, -1], [-2, 0, 4]], expected: [-3, -2, -1, 0, 4], note: 'negatives' },
        { args: [[2, 2], [2]], expected: [2, 2, 2], note: 'equal values' },
      ],
      hints: [
        'Keep a pointer to the last node of the merged list. Each step appends whichever head is smaller.',
        'Create a dummy node so the first append is the same code as every other append. When one list runs out, attach the other one.',
      ],
      solution: {
        js: String.raw`function mergeTwoLists(list1, list2) {
  const dummy = new ListNode()
  let tail = dummy
  let a = list1
  let b = list2
  while (a && b) {
    if (a.val <= b.val) {
      tail.next = a
      a = a.next
    } else {
      tail.next = b
      b = b.next
    }
    tail = tail.next
  }
  tail.next = a ?? b
  return dummy.next
}`,
        py: String.raw`def mergeTwoLists(list1, list2):
    dummy = ListNode()
    tail = dummy
    a, b = list1, list2
    while a and b:
        if a.val <= b.val:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a if a else b
    return dummy.next`,
      },
      explanation: 'The nodes are reused, so no new nodes are allocated. The dummy head means the first node is attached the same way as all the others. Using `<=` keeps the order stable. The leftover tail of the non-empty list is already sorted, so one assignment finishes the job.',
      complexity: { time: 'O(n + m)', space: 'O(1)' },
    },
    {
      id: 'remove-nth-node-from-end-of-list',
      title: 'Remove Nth Node From End of List',
      difficulty: 'medium',
      pattern: 'Fast and slow with a gap',
      source: { site: 'LeetCode', slug: 'remove-nth-node-from-end-of-list' },
      lists: ['blind75'],
      statement: 'Given the `head` of a linked list, remove the `n`-th node counted from the end of the list, and return the head.\n\n**Example:** `[1,2,3,4,5]` with `n = 2` becomes `[1,2,3,5]`.\n\n**Follow-up:** can you do it in one pass?',
      fn: 'removeNthFromEnd',
      params: [{ name: 'head', type: 'ListNode' }, { name: 'n', type: 'number' }],
      returns: 'ListNode',
      tests: [
        { args: [[1, 2, 3, 4, 5], 2], expected: [1, 2, 3, 5] },
        { args: [[8, 9, 10], 2], expected: [8, 10] },
        { args: [[1, 2], 1], expected: [1], note: 'remove the last node' },
        { args: [[1, 2], 2], expected: [2], note: 'remove the head' },
        { args: [[1, 2, 3], 3], expected: [2, 3], note: 'the head is the n-th from the end' },
        { args: [[10, 20, 30, 40], 2], expected: [10, 20, 40] },
        { args: [[1, 2, 3, 4, 5], 5], expected: [2, 3, 4, 5] },
      ],
      hints: [
        'If you knew the length you could walk to the node before the target. Can a second pointer find that node without counting?',
        'Move a fast pointer n steps ahead, then move fast and slow together until fast reaches the last node. Slow is then just before the node to remove.',
      ],
      solution: {
        js: String.raw`function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head)
  let fast = dummy
  let slow = dummy
  for (let i = 0; i < n; i++) fast = fast.next
  while (fast.next) {
    fast = fast.next
    slow = slow.next
  }
  slow.next = slow.next.next
  return dummy.next
}`,
        py: String.raw`def removeNthFromEnd(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next`,
      },
      explanation: 'Start both pointers on the dummy node and move `fast` n steps first. The gap between them is now n nodes. Moving both together until `fast` is the last node leaves `slow` on the node before the target. The dummy node makes removing the head work like removing any other node.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'palindrome-linked-list',
      title: 'Palindrome Linked List',
      difficulty: 'easy',
      pattern: 'Middle, reverse second half, compare',
      source: { site: 'LeetCode', slug: 'palindrome-linked-list' },
      statement: 'Given the `head` of a singly linked list, return `true` if its values read the same forwards and backwards, and `false` otherwise.\n\n**Example:** `[1,2,2,1]` returns `true`. `[1,2]` returns `false`.\n\n**Follow-up:** can you do it in O(n) time and O(1) extra space?',
      fn: 'isPalindrome',
      params: [{ name: 'head', type: 'ListNode' }],
      returns: 'boolean',
      tests: [
        { args: [[1, 2, 2, 1]], expected: true },
        { args: [[1, 2]], expected: false },
        { args: [[1]], expected: true, note: 'single node' },
        { args: [[1, 2, 3, 2, 1]], expected: true, note: 'odd length, middle node ignored' },
        { args: [[1, 2, 3, 4]], expected: false },
        { args: [[1, 0, 0]], expected: false, note: 'first and last differ' },
        { args: [[9, 9, 9, 9]], expected: true, note: 'all equal' },
      ],
      hints: [
        'You can copy the values into an array and compare it with its reverse. That is O(n) space. Can you avoid the copy?',
        'Find the middle with fast and slow pointers, reverse the second half in place, then compare it with the first half node by node.',
      ],
      solution: {
        js: String.raw`function isPalindrome(head) {
  let slow = head
  let fast = head
  while (fast && fast.next) {
    slow = slow.next
    fast = fast.next.next
  }
  let prev = null
  let cur = slow
  while (cur) {
    const next = cur.next
    cur.next = prev
    prev = cur
    cur = next
  }
  let a = head
  let b = prev
  while (b) {
    if (a.val !== b.val) return false
    a = a.next
    b = b.next
  }
  return true
}`,
        py: String.raw`def isPalindrome(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    prev = None
    cur = slow
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    a, b = head, prev
    while b:
        if a.val != b.val:
            return False
        a = a.next
        b = b.next
    return True`,
      },
      explanation: 'A palindrome is equal to its own reverse. Reverse the second half and walk both halves together. For an odd length the middle node is compared with itself, which is harmless. The second half is reversed in place, so the list is changed by this function; a production answer would reverse it back before returning.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'reorder-list',
      title: 'Reorder List',
      difficulty: 'medium',
      pattern: 'Split, reverse, interleave',
      source: { site: 'LeetCode', slug: 'reorder-list' },
      lists: ['blind75'],
      statement: 'You are given the head of a singly linked list `L0 -> L1 -> ... -> Ln`. Reorder it in place to `L0 -> Ln -> L1 -> Ln-1 -> L2 -> Ln-2 -> ...`. You may not change the values inside the nodes; only the nodes themselves may be rewired.\n\n**Example:** `[1,2,3,4]` becomes `[1,4,2,3]`.',
      fn: 'reorderList',
      params: [{ name: 'head', type: 'ListNode' }],
      returns: 'ListNode',
      inPlace: 0,
      tests: [
        { args: [[1, 2, 3, 4]], expected: [1, 4, 2, 3] },
        { args: [[1, 2, 3, 4, 5]], expected: [1, 5, 2, 4, 3] },
        { args: [[1]], expected: [1], note: 'single node' },
        { args: [[1, 2]], expected: [1, 2], note: 'two nodes stay as they are' },
        { args: [[1, 2, 3]], expected: [1, 3, 2] },
        { args: [[10, 20, 30, 40, 50, 60]], expected: [10, 60, 20, 50, 30, 40] },
      ],
      hints: [
        'The result alternates between the front of the list and the back. The back half is easier to reach if you reverse it.',
        'Split the list at the middle, reverse the second half, then splice nodes one from each half in turn.',
      ],
      solution: {
        js: String.raw`function reorderList(head) {
  let slow = head
  let fast = head
  while (fast.next && fast.next.next) {
    slow = slow.next
    fast = fast.next.next
  }
  let prev = null
  let cur = slow.next
  slow.next = null
  while (cur) {
    const next = cur.next
    cur.next = prev
    prev = cur
    cur = next
  }
  let a = head
  let b = prev
  while (b) {
    const aNext = a.next
    const bNext = b.next
    a.next = b
    b.next = aNext
    a = aNext
    b = bNext
  }
}`,
        py: String.raw`def reorderList(head):
    slow = fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next
    prev = None
    cur = slow.next
    slow.next = None
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    a, b = head, prev
    while b:
        a_next, b_next = a.next, b.next
        a.next = b
        b.next = a_next
        a, b = a_next, b_next`,
      },
      explanation: 'Three known techniques combined: the middle (fast and slow), in-place reversal, and a merge of two lists by alternating. Cutting the list at `slow` before reversing matters, otherwise the first half would keep a link into the reversed part. The loop variable `fast.next and fast.next.next` stops with `slow` at the end of the first half for both odd and even lengths.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'add-two-numbers',
      title: 'Add Two Numbers',
      difficulty: 'medium',
      pattern: 'Digit-by-digit with carry',
      source: { site: 'LeetCode', slug: 'add-two-numbers' },
      lists: ['blind75'],
      statement: 'Two non-empty linked lists represent two non-negative integers. Each node holds one digit, and the digits are stored in reverse order, so the first node is the ones digit. Add the two numbers and return the sum as a linked list in the same form.\n\n**Example:** `[2,4,3]` (342) plus `[5,6,4]` (465) gives `[7,0,8]` (807).',
      fn: 'addTwoNumbers',
      params: [{ name: 'l1', type: 'ListNode' }, { name: 'l2', type: 'ListNode' }],
      returns: 'ListNode',
      tests: [
        { args: [[2, 4, 3], [5, 6, 4]], expected: [7, 0, 8] },
        { args: [[0], [0]], expected: [0] },
        { args: [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], expected: [8, 9, 9, 9, 0, 0, 0, 1], note: 'carry grows the result' },
        { args: [[1], [9, 9]], expected: [0, 0, 1], note: 'carry creates a new node' },
        { args: [[2], [9]], expected: [1, 1] },
        { args: [[5], [5]], expected: [0, 1] },
        { args: [[1, 8], [0]], expected: [1, 8], note: 'one list runs out early' },
      ],
      hints: [
        'Add the digits in the same order the lists are stored: head first is the ones column, so you can add as you walk.',
        'Keep a carry. Each step adds the two current digits (0 if a list has ended) plus the carry, writes sum % 10, and carries sum / 10. Keep going while either list or the carry is left.',
      ],
      solution: {
        js: String.raw`function addTwoNumbers(l1, l2) {
  const dummy = new ListNode()
  let tail = dummy
  let carry = 0
  let a = l1
  let b = l2
  while (a || b || carry) {
    const sum = (a ? a.val : 0) + (b ? b.val : 0) + carry
    carry = sum >= 10 ? 1 : 0
    tail.next = new ListNode(sum % 10)
    tail = tail.next
    a = a ? a.next : null
    b = b ? b.next : null
  }
  return dummy.next
}`,
        py: String.raw`def addTwoNumbers(l1, l2):
    dummy = ListNode()
    tail = dummy
    carry = 0
    while l1 or l2 or carry:
        total = carry
        if l1:
            total += l1.val
            l1 = l1.next
        if l2:
            total += l2.val
            l2 = l2.next
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
    return dummy.next`,
      },
      explanation: 'Reverse storage is a gift: the lists already start at the ones digit, so you add in the same order you walk. The loop runs while there is any digit or a carry left, which handles lists of different lengths and a final carry that adds a new node. The sum is at most 19, so the carry is always 0 or 1.',
      complexity: { time: 'O(max(n, m))', space: 'O(max(n, m))' },
    },
    {
      id: 'lru-cache',
      title: 'LRU Cache',
      difficulty: 'medium',
      pattern: 'Hash map plus doubly linked list',
      source: { site: 'LeetCode', slug: 'lru-cache' },
      lists: ['blind75'],
      statement: 'Design a cache of fixed capacity that holds integer keys and values. Implement a class `LRUCache` with a constructor that takes the capacity, a `get(key)` method that returns the value or `-1` when the key is missing, and a `put(key, value)` method that inserts or updates a key.\n\nWhen the cache is full and a new key is added, evict the least recently used key first. A `get` or an update counts as a use. Both operations must run in O(1) average time.',
      kind: 'class',
      fn: 'LRUCache',
      params: [{ name: 'capacity', type: 'number' }],
      methods: [
        { name: 'get', params: [{ name: 'key', type: 'number' }], returns: 'number' },
        { name: 'put', params: [{ name: 'key', type: 'number' }, { name: 'value', type: 'number' }], returns: 'void' },
      ],
      returns: 'any',
      tests: [
        { args: [['LRUCache', 'put', 'put', 'get', 'put', 'get', 'put', 'get', 'get', 'get'], [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]], expected: [null, null, null, 1, null, -1, null, -1, 3, 4] },
        { args: [['LRUCache', 'put', 'get', 'put', 'get'], [[1], [2, 1], [2], [3, 2], [2]]], expected: [null, null, 1, null, -1], note: 'capacity one' },
        { args: [['LRUCache', 'put', 'put', 'put', 'get', 'get'], [[2], [1, 1], [1, 5], [2, 2], [1], [2]]], expected: [null, null, null, null, 5, 2], note: 'update does not grow the cache' },
        { args: [['LRUCache', 'put', 'put', 'put', 'get', 'put', 'get', 'get', 'get'], [[3], [1, 1], [2, 2], [3, 3], [2], [4, 4], [1], [3], [4]]], expected: [null, null, null, null, 2, null, -1, 3, 4], note: 'a get protects a key from eviction' },
        { args: [['LRUCache', 'get', 'put', 'get'], [[2], [5], [5, 9], [5]]], expected: [null, -1, null, 9], note: 'missing key' },
        { args: [['LRUCache', 'put', 'get'], [[1], [0, 0], [0]]], expected: [null, null, 0], note: 'key zero' },
      ],
      hints: [
        'A hash map finds a key in O(1), but it cannot tell you which key is oldest. You also need an order of use.',
        'Keep the nodes in a doubly linked list ordered from most to least recently used. A node can be unlinked and moved to the front in O(1) because it knows its prev and next.',
        'Use two sentinel nodes so unlinking and inserting never need an empty-list case. On overflow, drop the node just before the tail sentinel and remove its key from the map.',
      ],
      solution: {
        js: String.raw`class LRUCache {
  constructor(capacity) {
    this.capacity = capacity
    this.map = new Map()
    this.head = { key: 0, value: 0, prev: null, next: null }
    this.tail = { key: 0, value: 0, prev: null, next: null }
    this.head.next = this.tail
    this.tail.prev = this.head
  }
  unlink(node) {
    node.prev.next = node.next
    node.next.prev = node.prev
  }
  pushFront(node) {
    node.next = this.head.next
    node.prev = this.head
    this.head.next.prev = node
    this.head.next = node
  }
  get(key) {
    const node = this.map.get(key)
    if (!node) return -1
    this.unlink(node)
    this.pushFront(node)
    return node.value
  }
  put(key, value) {
    const existing = this.map.get(key)
    if (existing) {
      existing.value = value
      this.unlink(existing)
      this.pushFront(existing)
      return
    }
    if (this.map.size === this.capacity) {
      const lru = this.tail.prev
      this.unlink(lru)
      this.map.delete(lru.key)
    }
    const node = { key, value, prev: null, next: null }
    this.map.set(key, node)
    this.pushFront(node)
  }
}`,
        py: String.raw`class _Node:
    def __init__(self, key=0, value=0):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.map = {}
        self.head = _Node()
        self.tail = _Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    def _unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _push_front(self, node):
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        node = self.map.get(key)
        if node is None:
            return -1
        self._unlink(node)
        self._push_front(node)
        return node.value

    def put(self, key, value):
        node = self.map.get(key)
        if node is not None:
            node.value = value
            self._unlink(node)
            self._push_front(node)
            return
        if len(self.map) == self.capacity:
            lru = self.tail.prev
            self._unlink(lru)
            del self.map[lru.key]
        node = _Node(key, value)
        self.map[key] = node
        self._push_front(node)`,
      },
      explanation: 'The map gives O(1) access to any node, and the list keeps the order of use. Touching a key moves its node to the front, so the back of the list is always the least recently used key. Because the list is doubly linked, a node can be removed from the middle without scanning. The sentinel head and tail make every case look the same.',
      complexity: { time: 'O(1) per get and put', space: 'O(capacity)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Linked List Cycle', slug: 'linked-list-cycle', difficulty: 'easy', lists: ['blind75'] },
    { site: 'LeetCode', title: 'Linked List Cycle II', slug: 'linked-list-cycle-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Intersection of Two Linked Lists', slug: 'intersection-of-two-linked-lists', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Remove Linked List Elements', slug: 'remove-linked-list-elements', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Odd Even Linked List', slug: 'odd-even-linked-list', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Swap Nodes in Pairs', slug: 'swap-nodes-in-pairs', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Copy List with Random Pointer', slug: 'copy-list-with-random-pointer', difficulty: 'medium', lists: ['blind75'] },
    { site: 'LeetCode', title: 'Sort List', slug: 'sort-list', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Partition List', slug: 'partition-list', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Reverse Nodes in k-Group', slug: 'reverse-nodes-in-k-group', difficulty: 'hard', lists: ['blind75'] },
  ],
  quiz: [
    { q: 'Why does reversing a linked list in place use O(1) extra space?', options: ['It copies the nodes into an array', 'It rewires each next pointer and reuses the same nodes', 'It sorts the list first', 'Nodes are stored side by side in memory'], answer: 1, explain: 'Only three pointers are needed, whatever the length of the list. Nothing is copied.' },
    { q: 'A slow pointer moves one step and a fast pointer moves two. When fast reaches the last node, where is slow?', options: ['At the head', 'Near the middle', 'At the last node', 'They never meet'], answer: 1, explain: 'Fast covers twice the distance, so slow has covered half the list.' },
    { q: 'Why do many list solutions start with a dummy head?', options: ['It makes the list faster', 'The first real node is handled like every other node, so removing or replacing the head needs no special case', 'It stores the length of the list', 'Linked lists require it'], answer: 1, explain: 'With a dummy head, the result is always dummy.next, even when the head itself changes.' },
    { q: 'What does reading the k-th node of a linked list cost?', options: ['O(1)', 'O(log n)', 'O(k)', 'O(n²)'], answer: 2, explain: 'Nodes are not indexed, so you walk k steps from the head.' },
    { q: 'Why does an LRU cache pair a hash map with a doubly linked list?', options: ['Maps cannot store numbers', 'The map finds a node in O(1) and the list unlinks and moves a node in O(1) because each node knows its neighbours', 'Lists keep themselves sorted', 'It uses less memory than an array'], answer: 1, explain: 'Each structure does the job the other cannot: the map finds, the list orders. A singly linked list would need a scan to remove a node.' },
  ],
}
