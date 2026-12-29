import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'stacks-queues',
  title: 'Stacks, queues and monotonic stacks',
  phase: 2,
  icon: 'stack',
  prereqs: ['arrays-strings'],
  summary: 'A stack gives back the most recent item first, a queue gives back the oldest; choosing the right one turns many nested scans into one pass.',
  why: 'Stacks hold the "pending" work of an algorithm: open brackets, unfinished calculations, the path walked so far. Monotonic stacks answer "next bigger" questions in O(n). Trees and graphs later use the same two shapes, as the call stack for depth-first search and as a queue for breadth-first search.',
  outcomes: [
    'Explain LIFO and FIFO and pick the structure that matches the order a problem asks for.',
    'Match brackets or nested pairs with a stack in one pass.',
    'Build a queue from two stacks and explain why its operations are amortized O(1).',
    'Solve "next greater" and "previous smaller" questions with a monotonic stack.',
    'Explain why every element is pushed and popped at most once, which gives O(n) total work.',
  ],
  signals: [
    '"Matching", "nested", "balanced", "undo", "most recent" or "closest open": a stack.',
    '"Process in arrival order", "first come first served", "level by level": a queue.',
    '"Next greater", "next smaller", "how many days until", "span": a monotonic stack.',
    'Reverse Polish notation or a calculator with precedence: a stack of operands.',
    'You need the minimum or maximum of a stack in O(1): keep a second stack of running minimums.',
  ],
  terms: [
    { term: 'Stack', tr: 'Yığın', meaning: 'A list where you only add and remove at one end, called the top. Think of a pile of plates.' },
    { term: 'LIFO', tr: 'Son giren ilk çıkar', meaning: 'Last in, first out. The item pushed most recently is the first one popped.' },
    { term: 'Queue', tr: 'Kuyruk', meaning: 'A list where you add at the back and remove at the front. Think of a line at a counter.' },
    { term: 'FIFO', tr: 'İlk giren ilk çıkar', meaning: 'First in, first out. The oldest item is the first one removed.' },
    { term: 'Deque', tr: 'Çift uçlu kuyruk', meaning: 'A double-ended queue: O(1) add and remove at both ends. Python ships one as collections.deque.' },
    { term: 'Monotonic stack', tr: 'Monoton yığın', meaning: 'A stack whose values always increase (or always decrease) from bottom to top. Items that break the order are popped first.' },
    { term: 'Amortized O(1)', tr: 'Amortize O(1)', meaning: 'A single operation can be slow, but averaged over a whole sequence every operation costs constant time.' },
    { term: 'Reverse Polish notation', tr: 'Ters Lehçe gösterimi', meaning: 'Arithmetic written operator last, such as 3 4 + for 3 + 4. It needs no parentheses and is evaluated with one stack.' },
    { term: 'Call stack', tr: 'Çağrı yığını', meaning: 'The runtime stack of function calls. Recursion uses it implicitly, which is why deep recursion can overflow.' },
  ],
  template: {
    title: 'Stack pass and monotonic stack',
    js: String.raw`function solve(items) {
  const stack = [] // last in, first out; the top is the end of the array
  for (const x of items) {
    while (stack.length && stack[stack.length - 1] < x) stack.pop() // pop rule goes here
    stack.push(x)
  }
  return stack
}

// Queue: enqueue at the back, dequeue from the front with an index
const queue = []
let head = 0
queue.push(item)
const first = queue[head++]`,
    py: String.raw`def solve(items):
    stack = []  # last in, first out; the top is the end of the list
    for x in items:
        while stack and stack[-1] < x:
            stack.pop()  # pop rule goes here
        stack.append(x)
    return stack

# Queue: enqueue at the back, dequeue from the front
q = deque()
q.append(item)
first = q.popleft()`,
  },
  complexity: [
    { op: 'Push, pop, peek on an array stack', time: 'O(1)', space: 'O(n) for n items' },
    { op: 'Enqueue and dequeue on a deque or head-index queue', time: 'O(1)', space: 'O(n)' },
    { op: 'Dequeue with array shift() in JS', time: 'O(n)', space: 'O(1)' },
    { op: 'Two-stack queue, each operation', time: 'O(1) amortized', space: 'O(n)' },
    { op: 'Monotonic stack over n values', time: 'O(n) total', space: 'O(n)' },
    { op: 'Search for a value anywhere in a stack or queue', time: 'O(n)', space: 'O(1)' },
  ],
  resources: [
    { kind: 'article', title: 'Stack cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/stack/', source: 'Tech Interview Handbook', why: 'Short list of stack patterns, corner cases and the classic practice questions.', minutes: 10 },
    { kind: 'docs', title: 'Array', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array', source: 'MDN', why: 'push, pop and at() are O(1) at the end of an array. Read the shift() notes before using it as a queue.', minutes: 10 },
    { kind: 'docs', title: 'Using Lists as Stacks and Queues', url: 'https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-stacks', source: 'Python docs', why: 'Shows list as a stack and why collections.deque is the right queue in Python.', minutes: 8 },
    { kind: 'docs', title: 'collections.deque', url: 'https://docs.python.org/3/library/collections.html#collections.deque', source: 'Python docs', why: 'append, appendleft, pop and popleft are all O(1). Use it for every queue in a Python answer.', minutes: 8 },
    { kind: 'course', title: 'Practice roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Stack problems are grouped with their pattern, so you practice the same idea several times.', minutes: 5 },
  ],
  problems: [
    {
      id: 'valid-parentheses',
      title: 'Valid Parentheses',
      difficulty: 'easy',
      pattern: 'Matching with a stack',
      source: { site: 'LeetCode', slug: 'valid-parentheses' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given a string `s` made only of the characters `()[]{}`, return `true` if every opening bracket is closed by a bracket of the same type, in the correct order. Otherwise return `false`.\n\n**Example:** `s = "([)]"` returns `false`, because the `[` is still open when `)` closes the `(`.\n\n**Constraints:** `1 <= s.length <= 10^4`',
      fn: 'isValid',
      params: [{ name: 's', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['()'], expected: true },
        { args: ['()[]{}'], expected: true },
        { args: ['(]'], expected: false, note: 'wrong closing type' },
        { args: ['([)]'], expected: false, note: 'closed in the wrong order' },
        { args: ['{[]}'], expected: true, note: 'nested pairs' },
        { args: ['((('], expected: false, note: 'never closed' },
        { args: [')('], expected: false, note: 'closing bracket first' },
        { args: ['[({})]'], expected: true },
      ],
      hints: [
        'The most recently opened bracket is the first one that must close. Which structure gives you the most recent item?',
        'Push every opening bracket. When you see a closing bracket, pop and check that the popped bracket is its partner.',
      ],
      solution: {
        js: String.raw`function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' }
  const stack = []
  for (const c of s) {
    if (c in pairs) {
      if (stack.pop() !== pairs[c]) return false
    } else {
      stack.push(c)
    }
  }
  return stack.length === 0
}`,
        py: String.raw`def isValid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:
        if c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
        else:
            stack.append(c)
    return not stack`,
      },
      explanation: 'The stack holds the brackets that are still open, newest on top. A closing bracket must match the top of the stack, otherwise the nesting is broken. An empty pop means a closing bracket came with nothing open. At the end the stack must be empty, or some bracket was never closed. Each character is pushed and popped at most once.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'min-stack',
      title: 'Min Stack',
      difficulty: 'medium',
      pattern: 'Stack with a running minimum',
      source: { site: 'LeetCode', slug: 'min-stack' },
      lists: ['neetcode150'],
      statement: 'Design a stack that supports `push`, `pop`, `top`, and `getMin`. Every operation, including `getMin`, must run in constant time.\n\n- `push(val)` adds a value.\n- `pop()` removes the top value.\n- `top()` returns the top value.\n- `getMin()` returns the smallest value currently in the stack.\n\n**Example:** push -2, push 0, push -3, then `getMin()` returns -3. After `pop()`, `top()` returns 0 and `getMin()` returns -2.',
      kind: 'class',
      fn: 'MinStack',
      params: [],
      methods: [
        { name: 'push', params: [{ name: 'val', type: 'number' }], returns: 'void' },
        { name: 'pop', params: [], returns: 'void' },
        { name: 'top', params: [], returns: 'number' },
        { name: 'getMin', params: [], returns: 'number' },
      ],
      returns: 'any',
      tests: [
        { args: [['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'top', 'getMin'], [[], [-2], [0], [-3], [], [], [], []]], expected: [null, null, null, null, -3, null, 0, -2] },
        { args: [['MinStack', 'push', 'push', 'getMin', 'top'], [[], [5], [5], [], []]], expected: [null, null, null, 5, 5], note: 'duplicate minimum' },
        { args: [['MinStack', 'push', 'push', 'pop', 'getMin'], [[], [1], [2], [], []]], expected: [null, null, null, null, 1] },
        { args: [['MinStack', 'push', 'push', 'push', 'pop', 'getMin', 'pop', 'getMin'], [[], [3], [1], [2], [], [], [], []]], expected: [null, null, null, null, null, 1, null, 3], note: 'minimum restored after pop' },
        { args: [['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'getMin'], [[], [-1], [-1], [-4], [], [], []]], expected: [null, null, null, null, -4, null, -1], note: 'negatives' },
      ],
      hints: [
        'If you could only store values, finding the minimum means scanning. What extra information would make getMin a single lookup?',
        'Keep a second stack next to the first. Its top is the minimum of everything in the main stack at that moment, so push the smaller of the new value and the old minimum.',
      ],
      solution: {
        js: String.raw`class MinStack {
  constructor() {
    this.items = []
    this.mins = []
  }
  push(val) {
    this.items.push(val)
    const min = this.mins.length ? this.mins[this.mins.length - 1] : val
    this.mins.push(Math.min(val, min))
  }
  pop() {
    this.items.pop()
    this.mins.pop()
  }
  top() {
    return this.items[this.items.length - 1]
  }
  getMin() {
    return this.mins[this.mins.length - 1]
  }
}`,
        py: String.raw`class MinStack:
    def __init__(self):
        self.items = []
        self.mins = []

    def push(self, val):
        self.items.append(val)
        self.mins.append(min(val, self.mins[-1]) if self.mins else val)

    def pop(self):
        self.items.pop()
        self.mins.pop()

    def top(self):
        return self.items[-1]

    def getMin(self):
        return self.mins[-1]`,
      },
      explanation: 'Each entry of `mins` records the minimum of the stack up to that depth. Because `pop` removes from both stacks together, the minimum for any depth is still correct after a pop. Storing one value per push costs O(n) extra space, but every operation is O(1). A version that pushes only when a new minimum appears also works, but it needs a check on pop, so the paired-stack version is easier to get right under pressure.',
      complexity: { time: 'O(1) per operation', space: 'O(n)' },
    },
    {
      id: 'implement-queue-using-stacks',
      title: 'Implement Queue using Stacks',
      difficulty: 'easy',
      pattern: 'Two stacks as a queue',
      source: { site: 'LeetCode', slug: 'implement-queue-using-stacks' },
      lists: ['neetcode150', 'top150'],
      statement: 'Implement a first-in, first-out queue using only two stacks. The queue must support `push(x)`, `pop()` (removes and returns the front item), `peek()` (returns the front item without removing it) and `empty()`.\n\nYou may use only standard stack operations: push to top, pop from top, peek or pop from top, size, and is-empty.\n\n**Example:** push 1, push 2, `peek()` returns 1, `pop()` returns 1, `empty()` returns false.',
      kind: 'class',
      fn: 'MyQueue',
      params: [],
      methods: [
        { name: 'push', params: [{ name: 'x', type: 'number' }], returns: 'void' },
        { name: 'pop', params: [], returns: 'number' },
        { name: 'peek', params: [], returns: 'number' },
        { name: 'empty', params: [], returns: 'boolean' },
      ],
      returns: 'any',
      tests: [
        { args: [['MyQueue', 'push', 'push', 'peek', 'pop', 'empty'], [[], [1], [2], [], [], []]], expected: [null, null, null, 1, 1, false] },
        { args: [['MyQueue', 'empty', 'push', 'pop', 'empty'], [[], [], [7], [], []]], expected: [null, true, null, 7, true], note: 'empty at the start' },
        { args: [['MyQueue', 'push', 'push', 'push', 'pop', 'pop', 'push', 'pop', 'pop', 'empty'], [[], [1], [2], [3], [], [], [4], [], [], []]], expected: [null, null, null, null, 1, 2, null, 3, 4, true], note: 'pushes between pops keep order' },
        { args: [['MyQueue', 'push', 'pop', 'push', 'peek'], [[], [9], [], [8], []]], expected: [null, null, 9, null, 8], note: 'refill after emptying' },
        { args: [['MyQueue', 'push', 'push', 'peek', 'peek', 'pop', 'peek'], [[], [4], [5], [], [], [], []]], expected: [null, null, null, 4, 4, 4, 5], note: 'peek does not remove' },
      ],
      hints: [
        'A stack reverses order, and reversing twice gives back the original order. What if you reversed the items once, when they are needed at the front?',
        'Push into an input stack. When the output stack is empty, pour the input stack into it, which reverses the items so the oldest is on top.',
      ],
      solution: {
        js: String.raw`class MyQueue {
  constructor() {
    this.input = []
    this.output = []
  }
  push(x) {
    this.input.push(x)
  }
  pop() {
    this.move()
    return this.output.pop()
  }
  peek() {
    this.move()
    return this.output[this.output.length - 1]
  }
  empty() {
    return this.input.length === 0 && this.output.length === 0
  }
  move() {
    if (this.output.length === 0) {
      while (this.input.length) this.output.push(this.input.pop())
    }
  }
}`,
        py: String.raw`class MyQueue:
    def __init__(self):
        self.input = []
        self.output = []

    def push(self, x):
        self.input.append(x)

    def pop(self):
        self.move()
        return self.output.pop()

    def peek(self):
        self.move()
        return self.output[-1]

    def empty(self):
        return not self.input and not self.output

    def move(self):
        if not self.output:
            while self.input:
                self.output.append(self.input.pop())`,
      },
      explanation: 'New items go on `input`. When the front is needed and `output` is empty, every item moves from `input` to `output`, which reverses their order so the oldest item sits on top. Items only move once from input to output, so a single item is moved at most once, and the amortized cost of each operation is O(1). A single pop can cost O(n) when the move happens.',
      complexity: { time: 'O(1) amortized per operation', space: 'O(n)' },
    },
    {
      id: 'evaluate-reverse-polish-notation',
      title: 'Evaluate Reverse Polish Notation',
      difficulty: 'medium',
      pattern: 'Operand stack',
      source: { site: 'LeetCode', slug: 'evaluate-reverse-polish-notation' },
      lists: ['neetcode150', 'top150'],
      statement: 'You are given `tokens`, an array of strings in Reverse Polish notation. Each operator (`+`, `-`, `*`, `/`) takes the two numbers before it. Evaluate the expression and return its value.\n\nDivision truncates toward zero, so `-7 / 2` is `-3`.\n\n**Example:** `tokens = ["2","1","+","3","*"]` returns `9`, because `(2 + 1) * 3`.\n\n**Constraints:** the expression is always valid and every intermediate value fits in a 32-bit integer.',
      fn: 'evalRPN',
      params: [{ name: 'tokens', type: 'string[]' }],
      returns: 'number',
      tests: [
        { args: [['2', '1', '+', '3', '*']], expected: 9 },
        { args: [['4', '13', '5', '/', '+']], expected: 6, note: '13 / 5 truncates to 2' },
        { args: [['2', '3', '-', '4', '/']], expected: 0, note: '-1 / 4 truncates toward zero to 0' },
        { args: [['-7', '2', '/']], expected: -3, note: 'negative division truncates toward zero' },
        { args: [['3', '-4', '+']], expected: -1, note: 'negative operand' },
        { args: [['5']], expected: 5, note: 'a single number' },
        { args: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], expected: 22 },
      ],
      hints: [
        'Numbers wait on a stack until an operator needs them. Which two numbers does an operator take?',
        'Pop the right operand first, then the left one. Order matters for minus and divide.',
      ],
      solution: {
        js: String.raw`function evalRPN(tokens) {
  const stack = []
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = stack.pop()
      const a = stack.pop()
      if (t === '+') stack.push(a + b)
      else if (t === '-') stack.push(a - b)
      else if (t === '*') stack.push(a * b)
      else stack.push(Math.trunc(a / b))
    } else {
      stack.push(Number(t))
    }
  }
  return stack[0]
}`,
        py: String.raw`def evalRPN(tokens):
    stack = []
    for t in tokens:
        if t in ('+', '-', '*', '/'):
            b = stack.pop()
            a = stack.pop()
            if t == '+':
                stack.append(a + b)
            elif t == '-':
                stack.append(a - b)
            elif t == '*':
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]`,
      },
      explanation: 'Every number is pushed. An operator pops two numbers, combines them and pushes the result back, so the stack always holds the pending operands. The popped order matters: the second pop is the left operand. Python `int()` and JavaScript `Math.trunc` both round toward zero, which is the rule the problem asks for. Plain `Math.floor` would give -4 for `-7 / 2`, which is wrong here.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'daily-temperatures',
      title: 'Daily Temperatures',
      difficulty: 'medium',
      pattern: 'Monotonic stack: next greater',
      source: { site: 'LeetCode', slug: 'daily-temperatures' },
      lists: ['neetcode150', 'top150'],
      statement: 'You are given an array `temperatures` with the daily temperature. For each day, return how many days you must wait until a warmer temperature. If no warmer day follows, the answer for that day is `0`.\n\n**Example:** `temperatures = [73,74,75,71,69,72,76,73]` returns `[1,1,4,2,1,1,0,0]`.\n\n**Constraints:** `1 <= temperatures.length <= 10^5`, `30 <= temperature <= 100`.',
      fn: 'dailyTemperatures',
      params: [{ name: 'temperatures', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
        { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0], note: 'always warmer tomorrow' },
        { args: [[30, 20, 10]], expected: [0, 0, 0], note: 'always colder' },
        { args: [[70, 70, 70]], expected: [0, 0, 0], note: 'equal is not warmer' },
        { args: [[55]], expected: [0], note: 'single day' },
        { args: [[89, 62, 70, 58, 47, 47, 46, 76, 100, 70]], expected: [8, 1, 5, 4, 3, 2, 1, 1, 0, 0], note: 'long wait at the start' },
      ],
      hints: [
        'For each day, look forward for the next warmer day. Scanning forward for every day is O(n²). Can one pass answer all of them?',
        'Keep a stack of days still waiting for a warmer day. Each new temperature resolves every waiting day that is colder than it.',
      ],
      solution: {
        js: String.raw`function dailyTemperatures(temperatures) {
  const answer = new Array(temperatures.length).fill(0)
  const stack = [] // indices of days still waiting for a warmer day
  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length && temperatures[stack[stack.length - 1]] < temperatures[i]) {
      const j = stack.pop()
      answer[j] = i - j
    }
    stack.push(i)
  }
  return answer
}`,
        py: String.raw`def dailyTemperatures(temperatures):
    answer = [0] * len(temperatures)
    stack = []  # indices of days still waiting for a warmer day
    for i, t in enumerate(temperatures):
        while stack and temperatures[stack[-1]] < t:
            j = stack.pop()
            answer[j] = i - j
        stack.append(i)
    return answer`,
      },
      explanation: 'The stack holds indices whose temperatures are not beaten yet, and their temperatures never increase from bottom to top. When a warmer day arrives it is the answer for every waiting day that is colder than it, so those days are popped. A day is pushed once and popped once, so the whole pass is O(n) even though there is a while loop inside the for loop. Store indices, not temperatures, so you can compute the distance.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'next-greater-element-i',
      title: 'Next Greater Element I',
      difficulty: 'easy',
      pattern: 'Monotonic stack with a lookup map',
      source: { site: 'LeetCode', slug: 'next-greater-element-i' },
      lists: ['neetcode150'],
      statement: 'You are given two arrays of distinct integers, `nums1` and `nums2`. Every value in `nums1` also appears in `nums2`. For each value in `nums1`, find its position in `nums2` and return the first value to its right in `nums2` that is greater than it. If there is none, return `-1` for that value.\n\n**Example:** `nums1 = [4,1,2]`, `nums2 = [1,3,4,2]` returns `[-1,3,-1]`. The next greater value after 1 is 3, and nothing greater follows 4 or 2.',
      fn: 'nextGreaterElement',
      params: [{ name: 'nums1', type: 'number[]' }, { name: 'nums2', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[4, 1, 2], [1, 3, 4, 2]], expected: [-1, 3, -1] },
        { args: [[2, 4], [1, 2, 3, 4]], expected: [3, -1] },
        { args: [[1, 3, 5, 2, 4], [6, 5, 4, 3, 2, 1, 7]], expected: [7, 7, 7, 7, 7], note: 'every value is beaten by 7' },
        { args: [[9, 8], [8, 9, 10]], expected: [10, 9], note: 'answers come from later in nums2' },
        { args: [[1], [1]], expected: [-1], note: 'single value with no greater value' },
        { args: [[3], [3, 9]], expected: [9] },
      ],
      hints: [
        'The answer depends on nums2 only, not on nums1. Compute the next greater value for every value of nums2 first.',
        'Use the monotonic stack on nums2. When a value pops off the stack, the value that caused the pop is its next greater. Store the result in a map.',
      ],
      solution: {
        js: String.raw`function nextGreaterElement(nums1, nums2) {
  const next = new Map()
  const stack = []
  for (const x of nums2) {
    while (stack.length && stack[stack.length - 1] < x) next.set(stack.pop(), x)
    stack.push(x)
  }
  return nums1.map((x) => next.get(x) ?? -1)
}`,
        py: String.raw`def nextGreaterElement(nums1, nums2):
    nxt = {}
    stack = []
    for x in nums2:
        while stack and stack[-1] < x:
            nxt[stack.pop()] = x
        stack.append(x)
    return [nxt.get(x, -1) for x in nums1]`,
      },
      explanation: 'Running the monotonic stack over `nums1` would miss values that sit outside it, so the stack runs over `nums2`, where every value has its full right-hand context. Each value gets popped at most once, and the popper is its next greater. The map then answers each `nums1` lookup in O(1). Values left on the stack at the end have no greater value, which the default `-1` covers.',
      complexity: { time: 'O(n + m)', space: 'O(n)' },
    },
    {
      id: 'car-fleet',
      title: 'Car Fleet',
      difficulty: 'medium',
      pattern: 'Sort then monotonic check',
      source: { site: 'LeetCode', slug: 'car-fleet' },
      lists: ['neetcode150'],
      statement: 'There is a road of length `target`. Car `i` starts at `position[i]` and drives at a constant `speed[i]` toward the target. A car cannot pass the car in front of it. If a car catches up with the car ahead, both drive at the slower speed and form one fleet. A car that arrives at the same moment as the car ahead also joins its fleet.\n\nReturn the number of fleets that reach the target.\n\n**Example:** `target = 12`, `position = [10,8,0,5,3]`, `speed = [2,4,1,1,3]` returns `3`.',
      fn: 'carFleet',
      params: [{ name: 'target', type: 'number' }, { name: 'position', type: 'number[]' }, { name: 'speed', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]], expected: 3 },
        { args: [10, [3], [3]], expected: 1, note: 'one car' },
        { args: [100, [0, 2, 4], [4, 2, 1]], expected: 1, note: 'the front car is slowest, so everyone joins it' },
        { args: [10, [0, 4, 2], [2, 1, 3]], expected: 1, note: 'a faster car behind cannot pass' },
        { args: [10, [6, 8], [3, 2]], expected: 2, note: 'the back car arrives later' },
        { args: [10, [8, 3], [2, 2]], expected: 2, note: 'two cars at the same speed never meet' },
      ],
      hints: [
        'Only the arrival time at the target matters. Compute the time each car needs as (target - position) / speed.',
        'Sort the cars by position, closest to the target first. A car forms a new fleet only if it needs more time than the fleet in front of it.',
      ],
      solution: {
        js: String.raw`function carFleet(target, position, speed) {
  const cars = position.map((p, i) => [p, (target - p) / speed[i]])
  cars.sort((a, b) => b[0] - a[0])
  let fleets = 0
  let lead = 0
  for (const [, time] of cars) {
    if (time > lead) {
      fleets++
      lead = time
    }
  }
  return fleets
}`,
        py: String.raw`def carFleet(target, position, speed):
    cars = sorted(zip(position, speed), reverse=True)
    fleets = 0
    lead = 0
    for p, s in cars:
        time = (target - p) / s
        if time > lead:
            fleets += 1
            lead = time
    return fleets`,
      },
      explanation: 'A car that is slower than the car in front of it gets stuck behind it, so the two arrive together. Walk the cars from the one closest to the target. The first car starts the first fleet. Any car whose arrival time is greater than the current lead time cannot catch the fleet, so it starts a new fleet and becomes the lead. Cars with an arrival time at or below the lead join the fleet in front. Sorting dominates the cost.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'largest-rectangle-in-histogram',
      title: 'Largest Rectangle in Histogram',
      difficulty: 'hard',
      pattern: 'Monotonic stack: nearest smaller on both sides',
      source: { site: 'LeetCode', slug: 'largest-rectangle-in-histogram' },
      lists: ['neetcode150', 'top150'],
      statement: 'You are given an array `heights` where each value is the height of a bar of width 1 in a histogram. Return the area of the largest rectangle that fits entirely inside the histogram, made of adjacent bars.\n\n**Example:** `heights = [2,1,5,6,2,3]` returns `10`. The two bars of height 5 and 6 give a rectangle of height 5 and width 2.\n\n**Constraints:** `1 <= heights.length <= 10^5`, `0 <= heights[i] <= 10^4`.',
      fn: 'largestRectangleArea',
      params: [{ name: 'heights', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 1, 5, 6, 2, 3]], expected: 10 },
        { args: [[2, 4]], expected: 4 },
        { args: [[1]], expected: 1, note: 'single bar' },
        { args: [[0, 0]], expected: 0, note: 'zero heights' },
        { args: [[2, 2, 2, 2]], expected: 8, note: 'equal bars form one wide rectangle' },
        { args: [[5, 4, 3, 2, 1]], expected: 9, note: 'decreasing' },
        { args: [[6, 2, 5, 4, 5, 1, 6]], expected: 12, note: 'height 4 spans three bars' },
      ],
      hints: [
        'For each bar, ask how far it can stretch left and right while every bar stays at least as tall. The rectangle with that bar as the shortest side has area height times width.',
        'A stack of increasing bars finds the left and right limits in one pass. When a shorter bar arrives, every taller bar on the stack has found its right limit.',
      ],
      solution: {
        js: String.raw`function largestRectangleArea(heights) {
  const stack = [] // indices with increasing heights
  let best = 0
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i]
    while (stack.length && heights[stack[stack.length - 1]] >= h) {
      const top = heights[stack.pop()]
      const left = stack.length ? stack[stack.length - 1] + 1 : 0
      best = Math.max(best, top * (i - left))
    }
    stack.push(i)
  }
  return best
}`,
        py: String.raw`def largestRectangleArea(heights):
    stack = []  # indices with increasing heights
    best = 0
    for i in range(len(heights) + 1):
        h = heights[i] if i < len(heights) else 0
        while stack and heights[stack[-1]] >= h:
            top = heights[stack.pop()]
            left = stack[-1] + 1 if stack else 0
            best = max(best, top * (i - left))
        stack.append(i)
    return best`,
      },
      explanation: 'When a bar is popped, the current index `i` is its first shorter bar on the right, and the bar left under it on the stack is its first shorter bar on the left. The width is the gap between those two, so the rectangle is exact. A sentinel height 0 at the end empties the stack. Bars with equal height are popped too, so the widest version of a rectangle is always the one that gets measured. Every index is pushed and popped once, which gives O(n).',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Minimum Remove to Make Valid Parentheses', slug: 'minimum-remove-to-make-valid-parentheses', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Baseball Game', slug: 'baseball-game', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Backspace String Compare', slug: 'backspace-string-compare', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Asteroid Collision', slug: 'asteroid-collision', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Remove All Adjacent Duplicates In String', slug: 'remove-all-adjacent-duplicates-in-string', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Design Circular Queue', slug: 'design-circular-queue', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Online Stock Span', slug: 'online-stock-span', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Decode String', slug: 'decode-string', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Simplify Path', slug: 'simplify-path', difficulty: 'medium', lists: ['top150'] },
    { site: 'LeetCode', title: 'Basic Calculator II', slug: 'basic-calculator-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Sum of Subarray Minimums', slug: 'sum-of-subarray-minimums', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximal Rectangle', slug: 'maximal-rectangle', difficulty: 'hard' },
    { site: 'HackerRank', title: 'Balanced Brackets', slug: 'balanced-brackets', difficulty: 'easy', lists: ['hackerrank-kit'] },
  ],
  quiz: [
    { q: 'You process tasks so that the first task that arrived is handled first. Which structure fits?', options: ['Stack', 'Queue', 'Heap', 'Set'], answer: 1, explain: 'A queue is first in, first out. The oldest waiting item leaves first.' },
    { q: 'Why does a stack-based bracket check need a stack and not a counter?', options: ['A counter cannot be incremented', 'Brackets of different types must close in the reverse order they opened', 'Stacks are faster than counters', 'Counters cannot hold more than two values'], answer: 1, explain: 'The counter forgets which type opened last. In "([)]" the counts balance but the nesting is wrong, which only a stack detects.' },
    { q: 'In a two-stack queue, why is the dequeue cost amortized O(1) and not always O(1)?', options: ['Each item moves between stacks at most once, so the moves are shared over all operations', 'The stacks are sorted', 'Pop is O(n) on arrays', 'The output stack is copied every time'], answer: 0, explain: 'The move from input to output happens in one batch, but every item moves only once in its lifetime. Spread over all operations the cost is constant.' },
    { q: 'What does a monotonic stack for next greater element pop when the current value is larger than the stack top?', options: ['The current value', 'The stack top, and the current value is its next greater element', 'Nothing, it only pushes', 'The smallest value in the stack'], answer: 1, explain: 'A larger value resolves every smaller value waiting on the stack. Each popped element has found its answer.' },
    { q: 'Why is the largest-rectangle algorithm O(n) even though it has a while loop inside a for loop?', options: ['The while loop runs at most once', 'Each index is pushed once and popped once in total', 'Sorting makes the loops disjoint', 'The sentinel removes the loop'], answer: 1, explain: 'Across the whole run the number of pops cannot exceed the number of pushes, which is n + 1.' },
  ],
}
