import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'practise-with-ai',
  title: 'Practise with AI without losing the skill',
  phase: 1,
  icon: 'loop',
  prereqs: ['complexity'],
  summary: 'Use an assistant as a coach that gives hints, checks your idea and tests your code, and keep the solving steps for yourself.',
  why: 'An assistant can write a correct solution in seconds, and that is exactly the danger: you can read the answer, feel that you understood it, and still be unable to solve the next problem alone. Interviews test the solving itself, and in many interviews you will work without an assistant. This unit shows how to get help without handing over the thinking.',
  outcomes: [
    'Ask an assistant for a hint, a counterexample or a review of your idea, without asking for the full solution.',
    'Solve one problem in a fixed order: read it, write a brute force, find the idea, code it, test it, state the complexity.',
    'Check a generated solution with edge cases, a trusted slow version and a count of the loops.',
    'Notice when you are learning from the answer instead of from the problem, and switch to practice without AI.',
    'Ask the interviewer or the recruiter what AI use is allowed before an interview, and plan for the stricter case.',
  ],
  signals: [
    'You are stuck for a few minutes and want the next small step, not the whole answer.',
    'The assistant gave you code, and you cannot say why each line is there or what the loop costs.',
    'The code passes the examples in the statement, but you have not tried an empty input, a single item or a repeated value.',
    'You can read the solution but you cannot write the first line of a new problem on paper.',
  ],
  terms: [
    { term: 'Hint', tr: 'İpucu', meaning: 'A nudge toward the next idea: a question, a data structure or one small step. It does not contain the finished code.' },
    { term: 'Brute force', tr: 'Kaba kuvvet', meaning: 'The simplest correct method, often with nested loops. It is slow on big inputs, but it is a good reference answer.' },
    { term: 'Counterexample', tr: 'Karşı örnek', meaning: 'A small input where a solution gives a wrong answer. One counterexample is enough to show that a solution is wrong.' },
    { term: 'Edge case', tr: 'Sınır durumu', meaning: 'An unusual input such as an empty array, one item, zeros, negative numbers or the largest allowed size.' },
    { term: 'Trusted reference', tr: 'Güvenilen referans', meaning: 'A slow version that you understand and believe is correct. You compare a faster version with it.' },
    { term: 'Explain-back', tr: 'Geri anlatma', meaning: 'You explain the idea in your own words, then check that the explanation matches the code and the complexity.' },
  ],
  template: {
    title: 'Compare a fast version with a slow, trusted one',
    js: String.raw`// Random arrays of small integers, so equal values and doubles appear often
function randomArray() {
  const len = Math.floor(Math.random() * 8)
  return Array.from({ length: len }, () => Math.floor(Math.random() * 11) - 5)
}

// Slow but easy to trust: check every pair
function trusted(arr) {
  for (let i = 0; i < arr.length; i++)
    for (let j = 0; j < arr.length; j++)
      if (i !== j && arr[i] === 2 * arr[j]) return true
  return false
}

// Fast version, the one an assistant wrote for you
function candidate(arr) {
  const seen = new Set()
  for (const x of arr) {
    if (seen.has(x * 2) || seen.has(x / 2)) return true
    seen.add(x)
  }
  return false
}

// Keep the first input where the two versions disagree
let counterexample = null
for (let run = 0; run < 1000 && counterexample === null; run++) {
  const input = randomArray()
  if (candidate(input) !== trusted(input)) counterexample = input
}
console.log(counterexample ?? 'no difference in 1000 runs')`,
    py: String.raw`import random


def random_array():
    return [random.randint(-5, 5) for _ in range(random.randint(0, 7))]


def trusted(arr):
    for i in range(len(arr)):
        for j in range(len(arr)):
            if i != j and arr[i] == 2 * arr[j]:
                return True
    return False


def candidate(arr):
    seen = set()
    for x in arr:
        if x * 2 in seen or x / 2 in seen:
            return True
        seen.add(x)
    return False


counterexample = None
for _ in range(1000):
    data = random_array()
    if candidate(data) != trusted(data):
        counterexample = data
        break
print(counterexample if counterexample is not None else "no difference in 1000 runs")`,
  },
  complexity: [
    { op: 'Brute force, check every pair', time: 'O(n²)', space: 'O(1)' },
    { op: 'One pass, remember the values seen in a Set', time: 'O(n)', space: 'O(n)' },
    { op: 'One pass with two flags', time: 'O(n)', space: 'O(1)' },
    { op: 'Compare two versions on k random inputs', time: 'k times the cost of one run', space: 'the size of one input' },
    { op: 'Build a new array with one loop', time: 'O(n)', space: 'O(n) for the output' },
  ],
  resources: [
    { kind: 'docs', title: 'Set (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set', source: 'MDN', why: 'The methods used by the Set version. Read has and add before you trust a generated Set solution.', minutes: 8 },
    { kind: 'docs', title: 'Set types (Python docs)', url: 'https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset', source: 'Python docs', why: 'Membership tests and set operations for the Python version, so you can check each line.', minutes: 8 },
  ],
  problems: [
    {
      id: 'check-if-n-and-its-double-exist',
      title: 'Check If N and Its Double Exist',
      difficulty: 'easy',
      pattern: 'Pairs, brute force first',
      source: { site: 'LeetCode', slug: 'check-if-n-and-its-double-exist' },
      statement: 'Given an array `arr` of integers, return `true` if there are two different indices `i` and `j` such that `arr[i] == 2 * arr[j]`. Otherwise return `false`.\n\n**Example:** `arr = [10,2,5,3]` returns `true`, because `10 == 2 * 5`.\n\n**Constraints:** `2 <= arr.length <= 500`, `-10^3 <= arr[i] <= 10^3`',
      fn: 'checkIfExist',
      params: [{ name: 'arr', type: 'number[]' }],
      returns: 'boolean',
      tests: [
        { args: [[10, 2, 5, 3]], expected: true, note: 'a value is double another one' },
        { args: [[7, 1, 14, 11]], expected: true, note: 'the double comes later in the array' },
        { args: [[3, 1, 7, 11]], expected: false, note: 'no value is double another' },
        { args: [[0, 0]], expected: true, note: 'zero is the double of zero, with two different indices' },
        { args: [[0, 1]], expected: false, note: 'zero alone does not count' },
        { args: [[-4, -2]], expected: true, note: 'negative numbers' },
        { args: [[4, -2]], expected: false, note: 'the sign matters' },
      ],
      hints: [
        'The two indices must be different. What happens when the array has two zeros, or when you compare a value with itself?',
        'For each value, you need to know whether its double or its half appears somewhere else. The brute force checks every pair, and a Set lets you check one value in one step.',
      ],
      solution: {
        js: String.raw`function checkIfExist(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length; j++) {
      if (i !== j && arr[i] === 2 * arr[j]) return true
    }
  }
  return false
}`,
        py: String.raw`def checkIfExist(arr):
    for i in range(len(arr)):
        for j in range(len(arr)):
            if i != j and arr[i] == 2 * arr[j]:
                return True
    return False`,
      },
      explanation: 'The brute force tries every ordered pair of indices, so it does up to n × n checks. The condition i !== j is what stops an element from pairing with itself, which matters only for zero, because 0 == 2 × 0. A Set version does one pass: before adding a value, check whether its double or its half is already in the Set. That is O(n) time and O(n) space. Start with the brute force, prove it correct on the tests, and then compare the faster version with it.',
      complexity: { time: 'O(n²)', space: 'O(1)' },
    },
    {
      id: 'shuffle-the-array',
      title: 'Shuffle the Array',
      difficulty: 'easy',
      pattern: 'Index arithmetic',
      source: { site: 'LeetCode', slug: 'shuffle-the-array' },
      statement: 'You are given an array `nums` of `2n` elements in the form `[x1, x2, ..., xn, y1, y2, ..., yn]`. Return the array in the form `[x1, y1, x2, y2, ..., xn, yn]`.\n\n**Example:** `nums = [2,5,1,3,4,7]` and `n = 3` return `[2,3,5,4,1,7]`.\n\n**Constraints:** `1 <= n <= 500`, `nums.length == 2n`, `1 <= nums[i] <= 10^3`',
      fn: 'shuffle',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'n', type: 'number' }],
      returns: 'number[]',
      tests: [
        { args: [[2, 5, 1, 3, 4, 7], 3], expected: [2, 3, 5, 4, 1, 7] },
        { args: [[1, 2, 3, 4, 4, 3, 2, 1], 4], expected: [1, 4, 2, 3, 3, 2, 4, 1], note: 'repeated values' },
        { args: [[1, 1, 2, 2], 2], expected: [1, 2, 1, 2] },
        { args: [[1, 2], 1], expected: [1, 2], note: 'smallest input' },
        { args: [[7, 8, 9, 1, 2, 3], 3], expected: [7, 1, 8, 2, 9, 3] },
      ],
      hints: [
        'The first half is x, the second half is y. Where is x1, and where is y1?',
        'Loop i from 0 to n - 1. In each step, take nums[i] for x and nums[i + n] for y, and add both to the output in that order.',
      ],
      solution: {
        js: String.raw`function shuffle(nums, n) {
  const out = []
  for (let i = 0; i < n; i++) {
    out.push(nums[i], nums[i + n])
  }
  return out
}`,
        py: String.raw`def shuffle(nums, n):
    out = []
    for i in range(n):
        out.append(nums[i])
        out.append(nums[i + n])
    return out`,
      },
      explanation: 'The x values sit at index i and the y values sit at index i + n, so one loop over the first half reads both. The output has 2n values, so it takes O(n) space, but the work per value is constant. A common bug is to write the loop as i < nums.length, which reads past the end. Check the bound against n, not against the array length.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'monotonic-array',
      title: 'Monotonic Array',
      difficulty: 'easy',
      pattern: 'One pass, two flags',
      source: { site: 'LeetCode', slug: 'monotonic-array' },
      statement: 'An array is monotonic if it is monotone increasing or monotone decreasing. An array is monotone increasing if for all `i <= j`, `nums[i] <= nums[j]`. It is monotone decreasing if for all `i <= j`, `nums[i] >= nums[j]`. Given an integer array `nums`, return `true` if it is monotonic, otherwise return `false`.\n\n**Example:** `nums = [1,2,2,3]` returns `true`.\n\n**Constraints:** `1 <= nums.length <= 10^5`, `-10^5 <= nums[i] <= 10^5`',
      fn: 'isMonotonic',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'boolean',
      tests: [
        { args: [[1, 2, 2, 3]], expected: true },
        { args: [[6, 5, 4, 4]], expected: true, note: 'decreasing with a repeat' },
        { args: [[1, 3, 2]], expected: false },
        { args: [[1]], expected: true, note: 'one item is monotonic' },
        { args: [[1, 1, 1]], expected: true, note: 'all equal' },
        { args: [[1, 3, 2, 4]], expected: false },
        { args: [[2, 1, 2]], expected: false, note: 'down, then up' },
        { args: [[5, 1]], expected: true },
      ],
      hints: [
        'Two flags are enough: one that stays true while the array never goes down, and one that stays true while it never goes up.',
        'Compare each value with the one before it. A single step up clears the decreasing flag, and a single step down clears the increasing flag.',
      ],
      solution: {
        js: String.raw`function isMonotonic(nums) {
  let increasing = true
  let decreasing = true
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > nums[i - 1]) decreasing = false
    if (nums[i] < nums[i - 1]) increasing = false
  }
  return increasing || decreasing
}`,
        py: String.raw`def isMonotonic(nums):
    increasing = True
    decreasing = True
    for i in range(1, len(nums)):
        if nums[i] > nums[i - 1]:
            decreasing = False
        if nums[i] < nums[i - 1]:
            increasing = False
    return increasing or decreasing`,
      },
      explanation: 'Each adjacent pair is checked once, so the loop makes n - 1 comparisons. Equal neighbours clear neither flag, which is why [1, 1, 1] counts as monotonic. Using two flags is simpler than storing the direction, and it avoids the case of an array that goes up and down, which fails both flags. The space used is constant.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Two Sum', slug: 'two-sum', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Valid Palindrome', slug: 'valid-palindrome', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Plus One', slug: 'plus-one', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Move Zeroes', slug: 'move-zeroes', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Climbing Stairs', slug: 'climbing-stairs', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Reverse String', slug: 'reverse-string', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Valid Anagram', slug: 'valid-anagram', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Maximum Subarray', slug: 'maximum-subarray', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'An assistant gives you a solution that passes the two examples in the statement. What is the next step?', options: ['Submit it, since the examples pass', 'Try edge cases and compare it with a slow, trusted version on random inputs', 'Ask it to rename the variables', 'Stop checking, because the code came from a model'], answer: 1, explain: 'Examples are only two inputs. Edge cases and a trusted reference find the wrong answers that the examples miss.' },
    { q: 'Which request asks for a hint rather than the answer?', options: ['Write the full Python solution', 'Which data structure would let me check whether I have seen a value before, in one step?', 'Give me the accepted code for this problem', 'Paste the fastest solution you know'], answer: 1, explain: 'A good hint asks a question or names a tool. The solving step stays with you.' },
    { q: 'The Set version of checkIfExist is O(n) time. What is its extra space?', options: ['O(1)', 'O(n), because the Set can hold every value', 'O(log n)', 'O(n²)'], answer: 1, explain: 'The Set grows with the input, so the extra space is O(n). The time is O(n) because each value is added and checked once.' },
    { q: 'When is it a good time to work with no AI at all?', options: ['Never, AI always helps', 'When you first try a new problem, so you build the idea and the steps yourself', 'Only when the internet is down', 'Only after you have finished the problem'], answer: 1, explain: 'The first attempt is where the skill is built. Use the assistant after you have tried, to check or to learn from your mistake.' },
  ],
}
