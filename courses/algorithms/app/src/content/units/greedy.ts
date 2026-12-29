import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'greedy',
  title: 'Greedy',
  phase: 5,
  icon: 'greedy',
  prereqs: ['sorting', 'heaps'],
  summary: 'Make the locally best choice at each step and never go back, because for these problems that choice is provably safe.',
  why: 'Greedy answers are short and fast, often O(n log n) or O(n). Interviewers use them to check that you can prove an idea, not just guess it. Interval scheduling, Dijkstra, Huffman coding and Kruskal in later units all rely on the same proof style.',
  outcomes: [
    'Explain what makes a greedy choice safe and state an exchange argument in one or two sentences.',
    'Sort the input and match items in one pass (cookies to children, cards to groups).',
    'Track a running value such as a Kadane sum or the farthest reachable index, updating it in one loop.',
    'Spot a case where greedy fails (coins 1, 3, 4 for amount 6) and switch to dynamic programming.',
  ],
  signals: [
    '"Maximise or minimise a total" where the choices can be ordered by one rule: sort, then take them in that order.',
    '"Largest sum of a contiguous part": Kadane. Keep a running sum and drop it when it turns negative.',
    '"Can I reach the end" with jump lengths: track the farthest index you can reach so far.',
    '"Fewest jumps, stops or refills": count windows and jump only when you reach the end of the current window.',
    '"Use a limited resource well" (cookies, gas, cards): match the smallest item that still works.',
    'Greedy looks right but you cannot argue why: try a small counter-example first. If one exists, use DP.',
  ],
  terms: [
    { term: 'Greedy choice', tr: 'Açgözlü seçim', meaning: 'At each step take the option that looks best right now, and never reconsider it.' },
    { term: 'Local and global optimum', tr: 'Yerel ve genel optimum', meaning: 'Local is best for the current step. Global is best for the whole answer. Greedy works when local choices add up to the global best.' },
    { term: 'Exchange argument', tr: 'Değiş tokuş argümanı', meaning: 'A proof: take any optimal answer, swap in the greedy choice, and show the answer does not get worse. Repeat until the answer is the greedy one.' },
    { term: 'Sort first', tr: 'Önce sırala', meaning: 'Sorting puts the choices in the order where the greedy rule is safe to apply one at a time.' },
    { term: 'Invariant', tr: 'Değişmez', meaning: 'A fact that stays true after every step, such as "reach is the farthest index I can get to so far".' },
    { term: 'Kadane algorithm', tr: 'Kadane algoritması', meaning: 'Finds the largest subarray sum in one pass by keeping the best sum that ends at each index.' },
    { term: 'Priority queue (heap)', tr: 'Öncelik kuyruğu', meaning: 'A structure that returns the smallest (or largest) item in O(log n). Greedy often needs the best remaining item fast.' },
    { term: 'Subarray', tr: 'Alt dizi', meaning: 'A run of neighbouring elements with no gaps. Unlike a subsequence, you cannot skip inside it.' },
  ],
  template: {
    title: 'Sort, then take the safe choice in one pass',
    js: String.raw`function solve(items) {
  // 1. Sort by the key that makes the local choice safe.
  const sorted = [...items].sort((a, b) => a.key - b.key)
  // 2. Walk once. Take each option that still fits, and keep a running total.
  let total = 0
  for (const item of sorted) {
    if (fits(item, total)) total += item.value
  }
  return total
}

// Kadane: the best sum that ends here, and the best seen so far
let cur = nums[0], best = nums[0]
for (let i = 1; i < nums.length; i++) {
  cur = Math.max(nums[i], cur + nums[i])
  best = Math.max(best, cur)
}`,
    py: String.raw`def solve(items):
    # 1. Sort by the key that makes the local choice safe.
    ordered = sorted(items, key=lambda x: x.key)
    # 2. Walk once. Take each option that still fits, and keep a running total.
    total = 0
    for item in ordered:
        if fits(item, total):
            total += item.value
    return total

# Kadane: the best sum that ends here, and the best seen so far
cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)`,
  },
  complexity: [
    { op: 'Sort the input (JS and Python use O(n log n) comparison sorts)', time: 'O(n log n)', space: 'O(n)' },
    { op: 'One greedy pass after sorting', time: 'O(n)', space: 'O(1)' },
    { op: 'Kadane: one pass with two running values', time: 'O(n)', space: 'O(1)' },
    { op: 'Greedy with a heap (n pushes and pops)', time: 'O(n log n)', space: 'O(n)' },
    { op: 'Jump Game: one pass with a farthest-reach value', time: 'O(n)', space: 'O(1)' },
  ],
  resources: [
    { kind: 'article', title: 'Greedy Algorithms', url: 'https://www.geeksforgeeks.org/greedy-algorithms/', source: 'GeeksforGeeks', why: 'Activity selection and fractional knapsack, with a short note on when greedy fails.', minutes: 12 },
    { kind: 'course', title: 'USACO Guide', url: 'https://usaco.guide/', source: 'USACO Guide', why: 'Competitive-programming course with greedy sections that spend time on proofs, not only code.', minutes: 30 },
    { kind: 'docs', title: 'Array.prototype.sort', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort', source: 'MDN', why: 'JavaScript sort compares strings by default, so numbers need the (a, b) => a - b comparator. This trips up many greedy solutions.', minutes: 8 },
    { kind: 'docs', title: 'heapq', url: 'https://docs.python.org/3/library/heapq.html', source: 'Python docs', why: 'The standard min-heap. Store negatives to get a max-heap.', minutes: 8 },
    { kind: 'interactive', title: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Greedy problems in a sensible order, each with a walkthrough video.', minutes: 20 },
  ],
  problems: [
    {
      id: 'assign-cookies',
      title: 'Assign Cookies',
      difficulty: 'easy',
      pattern: 'Sort and match',
      source: { site: 'LeetCode', slug: 'assign-cookies' },
      lists: ['top150'],
      statement: 'Child `i` needs a cookie of at least size `g[i]` to be content. Cookie `j` has size `s[j]`. Each child takes at most one cookie, and each cookie goes to at most one child. Return the largest number of content children.\n\n**Example:** `g = [1,2,3]`, `s = [1,1]` returns `1`.\n\n**Constraints:** `0 <= g.length, s.length <= 3 * 10^4`',
      fn: 'findContentChildren',
      params: [{ name: 'g', type: 'number[]' }, { name: 's', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 3], [1, 1]], expected: 1 },
        { args: [[1, 2], [1, 2, 3]], expected: 2 },
        { args: [[10, 9, 8], [10, 9, 8]], expected: 3, note: 'equal sizes' },
        { args: [[3, 3], [2, 4]], expected: 1, note: 'a cookie that is too small is skipped' },
        { args: [[1, 2, 3, 4, 5], [1, 1, 1, 1]], expected: 1 },
        { args: [[], [1, 2]], expected: 0, note: 'no children' },
        { args: [[5], []], expected: 0, note: 'no cookies' },
      ],
      hints: [
        'Which child should get a cookie first? Think about the least greedy child you can satisfy.',
        'Sort both lists. Walk the cookies from smallest to largest and give each one to the least greedy child it can satisfy.',
      ],
      solution: {
        js: String.raw`function findContentChildren(g, s) {
  const greed = [...g].sort((a, b) => a - b)
  const size = [...s].sort((a, b) => a - b)
  let child = 0
  for (let cookie = 0; cookie < size.length && child < greed.length; cookie++) {
    if (size[cookie] >= greed[child]) child++
  }
  return child
}`,
        py: String.raw`def findContentChildren(g, s):
    greed = sorted(g)
    size = sorted(s)
    child = 0
    for cookie in size:
        if child < len(greed) and cookie >= greed[child]:
            child += 1
    return child`,
      },
      explanation: 'Sorting both lists makes the choice obvious. The smallest cookie that satisfies the least greedy child is always the right pairing: a bigger cookie might be needed by a greedier child later, so using the small one now never hurts. A cookie that is too small for the current child is simply skipped. Each cookie and each child is visited once after sorting.',
      complexity: { time: 'O(n log n + m log m)', space: 'O(n + m)' },
    },
    {
      id: 'maximum-subarray',
      title: 'Maximum Subarray',
      difficulty: 'medium',
      pattern: 'Kadane running sum',
      source: { site: 'LeetCode', slug: 'maximum-subarray' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given an integer array `nums`, find the contiguous subarray with at least one element that has the largest sum, and return that sum.\n\n**Example:** `nums = [-2,1,-3,4,-1,2,1,-5,4]` returns `6`, from the subarray `[4,-1,2,1]`.\n\n**Constraints:** `1 <= nums.length <= 10^5`',
      fn: 'maxSubArray',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
        { args: [[1]], expected: 1, note: 'single element' },
        { args: [[5, 4, -1, 7, 8]], expected: 23, note: 'all positive after the first' },
        { args: [[-3, -1, -2]], expected: -1, note: 'all negative: pick the largest single item' },
        { args: [[-2, -1]], expected: -1 },
        { args: [[0]], expected: 0 },
        { args: [[-1, 3, -2, 5, -4]], expected: 6 },
      ],
      hints: [
        'Brute force tries every start and end: O(n²) or O(n³). Can you extend the best sum that ends at the previous index instead?',
        'For each index, the best subarray ending there is either the number alone or that number added to the best sum ending just before it.',
      ],
      solution: {
        js: String.raw`function maxSubArray(nums) {
  let cur = nums[0]
  let best = nums[0]
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i])
    best = Math.max(best, cur)
  }
  return best
}`,
        py: String.raw`def maxSubArray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
      },
      explanation: 'Let `cur` be the best sum of a subarray that ends at the current index. Either that subarray starts fresh at this number, or it extends the previous `cur`. Keep the larger of the two. Any time `cur` drops below zero it only hurts the future sums, and the max step drops it automatically. `best` records the largest `cur` seen. The start value must be `nums[0]`, not 0, so an all-negative array returns its largest element.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'jump-game',
      title: 'Jump Game',
      difficulty: 'medium',
      pattern: 'Farthest reach',
      source: { site: 'LeetCode', slug: 'jump-game' },
      lists: ['neetcode150', 'top150'],
      statement: 'You start at index 0. Each value `nums[i]` is the largest jump you may make forward from index `i`. Return `true` if you can reach the last index.\n\n**Example:** `nums = [2,3,1,1,4]` returns `true`. `nums = [3,2,1,0,4]` returns `false`, because every route lands on index 3, where the jump is 0.\n\n**Constraints:** `1 <= nums.length <= 10^4`',
      fn: 'canJump',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'boolean',
      tests: [
        { args: [[2, 3, 1, 1, 4]], expected: true },
        { args: [[3, 2, 1, 0, 4]], expected: false },
        { args: [[0]], expected: true, note: 'already at the last index' },
        { args: [[0, 1]], expected: false, note: 'stuck at the first index' },
        { args: [[2, 0, 0]], expected: true, note: 'reaches the last index with zero jumps to spare' },
        { args: [[1, 0, 1, 0]], expected: false },
        { args: [[5, 0, 0, 0, 0, 0]], expected: true },
      ],
      hints: [
        'You do not need the path, only whether the last index is reachable. Which single number describes everything reachable so far?',
        'Track reach, the farthest index you can get to. If you ever stand on an index greater than reach, you are stuck.',
      ],
      solution: {
        js: String.raw`function canJump(nums) {
  let reach = 0
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false
    reach = Math.max(reach, i + nums[i])
  }
  return true
}`,
        py: String.raw`def canJump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
    return True`,
      },
      explanation: 'Every index up to `reach` can be visited, because each one is reachable from some earlier index. The loop walks those indices and pushes `reach` forward as far as each jump allows. If the loop meets an index beyond `reach`, that index can never be visited, so the answer is false. You do not have to pick the jumps; keeping the farthest reach is enough, which is why this runs in one pass.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'jump-game-ii',
      title: 'Jump Game II',
      difficulty: 'medium',
      pattern: 'Jump windows',
      source: { site: 'LeetCode', slug: 'jump-game-ii' },
      lists: ['neetcode150', 'top150'],
      statement: 'The array is the same as in Jump Game, and the last index is always reachable. Return the minimum number of jumps needed to reach the last index.\n\n**Example:** `nums = [2,3,1,1,4]` returns `2`: jump from index 0 to 1, then from 1 to 4.\n\n**Constraints:** `1 <= nums.length <= 10^4`',
      fn: 'jump',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 3, 1, 1, 4]], expected: 2 },
        { args: [[2, 3, 0, 1, 4]], expected: 2 },
        { args: [[0]], expected: 0, note: 'single element needs no jump' },
        { args: [[1, 2]], expected: 1 },
        { args: [[1, 1, 1, 1]], expected: 3 },
        { args: [[5, 9, 3, 2, 1, 0, 2, 3, 3, 1, 0, 0]], expected: 3, note: 'a longer case where the best jump is not the biggest number' },
      ],
      hints: [
        'Think in windows: after k jumps you can reach every index up to some end. Which index do you need to jump from to extend that window?',
        'Keep end (the edge of the current window) and far (the farthest index reachable from anywhere in the window). When you reach end, spend one jump and set end to far.',
      ],
      solution: {
        js: String.raw`function jump(nums) {
  let jumps = 0
  let end = 0
  let far = 0
  for (let i = 0; i < nums.length - 1; i++) {
    far = Math.max(far, i + nums[i])
    if (i === end) {
      jumps++
      end = far
    }
  }
  return jumps
}`,
        py: String.raw`def jump(nums):
    jumps = end = far = 0
    for i in range(len(nums) - 1):
        far = max(far, i + nums[i])
        if i == end:
            jumps += 1
            end = far
    return jumps`,
      },
      explanation: 'Each jump takes you from one window to the next. Inside the current window the best next jump is whichever index reaches farthest, so `far` records that while you scan. When the scan hits `end`, the window must close and you spend one jump to move the window to `far`. We stop before the last index because we only need to reach it, not jump from it. Each index is visited once, so the cost is O(n). Greedy is safe here: a longer first jump never leaves you with a worse window.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'gas-station',
      title: 'Gas Station',
      difficulty: 'medium',
      pattern: 'Reset the tank',
      source: { site: 'LeetCode', slug: 'gas-station' },
      lists: ['neetcode150', 'top150'],
      statement: 'There are `n` stations on a circular road. Station `i` gives `gas[i]` units of fuel. Driving from station `i` to the next one costs `cost[i]` units. You start with an empty tank at one station. Return the index you can start from to complete one full circle, or `-1` if no start works. The answer is unique when it exists.\n\n**Example:** `gas = [1,2,3,4,5]`, `cost = [3,4,5,1,2]` returns `3`.\n\n**Constraints:** `1 <= n <= 10^5`',
      fn: 'canCompleteCircuit',
      params: [{ name: 'gas', type: 'number[]' }, { name: 'cost', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], expected: 3 },
        { args: [[2, 3, 4], [3, 4, 3]], expected: -1 },
        { args: [[5, 1, 2, 3, 4], [4, 4, 1, 5, 1]], expected: 4 },
        { args: [[5], [5]], expected: 0, note: 'one station, exact fuel' },
        { args: [[2, 2, 2, 2], [2, 2, 2, 2]], expected: 0, note: 'all equal' },
        { args: [[4, 5, 2, 6, 5, 3], [3, 2, 7, 3, 2, 9]], expected: -1, note: 'some stretch works, but total fuel is short' },
        { args: [[1], [2]], expected: -1 },
      ],
      hints: [
        'Let gain[i] = gas[i] - cost[i]. If the total of all gains is negative, no start can finish.',
        'If your tank goes negative when starting at s, then no start between s and the failing index can work either. Restart after the failing index.',
      ],
      solution: {
        js: String.raw`function canCompleteCircuit(gas, cost) {
  let total = 0
  let tank = 0
  let start = 0
  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i]
    total += gain
    tank += gain
    if (tank < 0) {
      start = i + 1
      tank = 0
    }
  }
  return total < 0 ? -1 : start
}`,
        py: String.raw`def canCompleteCircuit(gas, cost):
    total = tank = start = 0
    for i in range(len(gas)):
        gain = gas[i] - cost[i]
        total += gain
        tank += gain
        if tank < 0:
            start = i + 1
            tank = 0
    return -1 if total < 0 else start`,
      },
      explanation: 'Two facts make this greedy. First, if the total gain is negative, the circle cannot be completed from any start, so return -1. Second, if starting at `s` runs dry at station `j`, every start from `s` to `j` also runs dry, because each of them reaches `j` with less fuel than `s` did. So the next candidate is `j + 1`. Since a valid start exists whenever the total is non-negative, the last candidate you reach is the answer.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'hand-of-straights',
      title: 'Hand of Straights',
      difficulty: 'medium',
      pattern: 'Smallest card first',
      source: { site: 'LeetCode', slug: 'hand-of-straights' },
      lists: ['neetcode150'],
      statement: 'Alice has cards with integer values in `hand`. She wants to split them into groups of `groupSize` cards, where each group holds consecutive values (for example 3, 4, 5). Return `true` if she can do it.\n\n**Example:** `hand = [1,2,3,6,2,3,4,7,8]`, `groupSize = 3` returns `true`: groups [1,2,3], [2,3,4] and [6,7,8].\n\n**Constraints:** `1 <= hand.length <= 10^4`',
      fn: 'isNStraightHand',
      params: [{ name: 'hand', type: 'number[]' }, { name: 'groupSize', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [[1, 2, 3, 6, 2, 3, 4, 7, 8], 3], expected: true },
        { args: [[1, 2, 3, 4, 5], 4], expected: false, note: 'five cards cannot form groups of four' },
        { args: [[1], 1], expected: true },
        { args: [[1, 2], 1], expected: true, note: 'group size one always works' },
        { args: [[1, 1, 2, 2, 3, 3], 3], expected: true },
        { args: [[1, 1, 2, 3], 2], expected: false, note: 'a duplicate has no partner' },
        { args: [[1, 2, 3, 5], 2], expected: false, note: 'gap at 4' },
      ],
      hints: [
        'The smallest card left must start a group, or it can never be used. Which group should it start?',
        'Count each value. Visit the values in ascending order; for each value that still has cards, remove that many cards from the next groupSize values.',
      ],
      solution: {
        js: String.raw`function isNStraightHand(hand, groupSize) {
  if (hand.length % groupSize !== 0) return false
  const count = new Map()
  for (const x of hand) count.set(x, (count.get(x) ?? 0) + 1)
  const values = [...count.keys()].sort((a, b) => a - b)
  for (const start of values) {
    const c = count.get(start)
    if (c === 0) continue
    for (let k = start; k < start + groupSize; k++) {
      const have = count.get(k) ?? 0
      if (have < c) return false
      count.set(k, have - c)
    }
  }
  return true
}`,
        py: String.raw`def isNStraightHand(hand, groupSize):
    if len(hand) % groupSize != 0:
        return False
    count = Counter(hand)
    for start in sorted(count):
        c = count[start]
        if c == 0:
            continue
        for k in range(start, start + groupSize):
            if count[k] < c:
                return False
            count[k] -= c
    return True`,
      },
      explanation: 'The smallest value still in the hand must begin a group, because nothing smaller can be placed before it. So for each value in ascending order, the number of groups that start there is its remaining count `c`. Those `c` groups each take one card of every value from `start` up to `start + groupSize - 1`. If any of those values has fewer than `c` cards, the hand fails. Counts are updated in place, so each value is handled once per group start. The length check rules out hands that cannot be split evenly.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'partition-labels',
      title: 'Partition Labels',
      difficulty: 'medium',
      pattern: 'Last occurrence',
      source: { site: 'LeetCode', slug: 'partition-labels' },
      lists: ['neetcode150', 'top150'],
      statement: 'Split the string `s` into as many parts as possible so that every letter appears in at most one part. Return the lengths of the parts, in order.\n\n**Example:** `s = "ababcbacadefegdehijhklij"` returns `[9,7,8]`.\n\n**Constraints:** `1 <= s.length <= 500`, lowercase English letters only.',
      fn: 'partitionLabels',
      params: [{ name: 's', type: 'string' }],
      returns: 'number[]',
      tests: [
        { args: ['ababcbacadefegdehijhklij'], expected: [9, 7, 8] },
        { args: ['eccbbbbdec'], expected: [10], note: 'every letter is linked, so one part' },
        { args: ['a'], expected: [1] },
        { args: ['abc'], expected: [1, 1, 1], note: 'no letter repeats' },
        { args: ['aaaa'], expected: [4] },
        { args: ['abab'], expected: [4], note: 'letters interleave' },
      ],
      hints: [
        'Find the last position of every letter first. A part cannot end before the last occurrence of any letter inside it.',
        'Walk the string keeping end, the furthest last-occurrence seen in the current part. When the index equals end, the part closes.',
      ],
      solution: {
        js: String.raw`function partitionLabels(s) {
  const last = new Map()
  for (let i = 0; i < s.length; i++) last.set(s[i], i)
  const sizes = []
  let start = 0
  let end = 0
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last.get(s[i]))
    if (i === end) {
      sizes.push(end - start + 1)
      start = i + 1
    }
  }
  return sizes
}`,
        py: String.raw`def partitionLabels(s):
    last = {c: i for i, c in enumerate(s)}
    sizes = []
    start = end = 0
    for i, c in enumerate(s):
        end = max(end, last[c])
        if i == end:
            sizes.append(end - start + 1)
            start = i + 1
    return sizes`,
      },
      explanation: 'The cut after index `i` is safe only when no letter on the left appears on the right. Track `end`, the largest last-occurrence of any letter seen in the current part. When the scan index reaches `end`, every letter used so far is finished, so cutting here gives the most parts possible. Cutting as early as possible is the greedy choice, and it is safe for the same reason: any earlier cut would split a letter.',
      complexity: { time: 'O(n)', space: 'O(1) for a fixed alphabet' },
    },
    {
      id: 'valid-parenthesis-string',
      title: 'Valid Parenthesis String',
      difficulty: 'medium',
      pattern: 'Range of open brackets',
      source: { site: 'LeetCode', slug: 'valid-parenthesis-string' },
      lists: ['neetcode150'],
      statement: 'A string `s` contains `(`, `)` and `*`. A `*` can act as `(`, as `)`, or as an empty string. Return `true` if some choice for every `*` makes `s` a valid parentheses string: every `(` is closed by a later `)`, and every `)` has an earlier `(` to close it.\n\n**Example:** `s = "(*)"` returns `true`. `s = "(*))"` returns `true`.\n\n**Constraints:** `1 <= s.length <= 100`',
      fn: 'checkValidString',
      params: [{ name: 's', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['()'], expected: true },
        { args: ['(*)'], expected: true },
        { args: ['(*))'], expected: true },
        { args: ['('], expected: false },
        { args: [')('], expected: false, note: 'a close before any open' },
        { args: ['(*'], expected: true, note: 'the star closes the bracket' },
        { args: ['((*'], expected: false, note: 'two opens, one star' },
        { args: ['(()*'], expected: true },
        { args: ['*)'], expected: true },
      ],
      hints: [
        'Do not choose each star yet. Track the range of possible numbers of open brackets: from lo (all stars empty or close) to hi (all stars open).',
        'For (, both lo and hi go up by 1. For ), both go down by 1. For *, lo goes down by 1 (it may close) and hi goes up by 1 (it may open). Clamp lo at 0 and stop if hi becomes negative.',
      ],
      solution: {
        js: String.raw`function checkValidString(s) {
  let lo = 0
  let hi = 0
  for (const c of s) {
    if (c === '(') {
      lo++
      hi++
    } else if (c === ')') {
      lo--
      hi--
    } else {
      lo--
      hi++
    }
    if (hi < 0) return false
    lo = Math.max(lo, 0)
  }
  return lo === 0
}`,
        py: String.raw`def checkValidString(s):
    lo = hi = 0
    for c in s:
        if c == '(':
            lo += 1
            hi += 1
        elif c == ')':
            lo -= 1
            hi -= 1
        else:
            lo -= 1
            hi += 1
        if hi < 0:
            return False
        lo = max(lo, 0)
    return lo == 0`,
      },
      explanation: 'Instead of choosing what each star means, keep the lowest and highest number of open brackets that any choice could leave. `hi` counts every star as `(`; if it ever goes below zero, even the most generous choice has too many closes. `lo` counts every star as `)`, but it cannot go below zero, because an extra close with nothing open is simply a star left empty. At the end the string is valid exactly when `lo` can be zero. Keeping a range is a greedy bookkeeping trick: it never picks a star, but the range is exact.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'candy',
      title: 'Candy',
      difficulty: 'hard',
      pattern: 'Two passes, left then right',
      source: { site: 'LeetCode', slug: 'candy' },
      lists: ['top150'],
      statement: 'Children stand in a line with ratings `ratings`. Give each child at least one candy. A child with a higher rating than a direct neighbour must get more candies than that neighbour. Return the smallest total number of candies you need.\n\n**Example:** `ratings = [1,0,2]` returns `5`, with candies 2, 1, 2.\n\n**Constraints:** `1 <= ratings.length <= 2 * 10^4`',
      fn: 'candy',
      params: [{ name: 'ratings', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 0, 2]], expected: 5 },
        { args: [[1, 2, 2]], expected: 4, note: 'equal neighbours need no extra candy' },
        { args: [[1]], expected: 1 },
        { args: [[1, 2, 3, 4, 5]], expected: 15, note: 'rising line' },
        { args: [[5, 4, 3, 2, 1]], expected: 15, note: 'falling line' },
        { args: [[1, 3, 2, 2, 1]], expected: 7 },
        { args: [[1, 6, 10, 8, 7, 3, 2]], expected: 18, note: 'a peak that needs both passes' },
      ],
      hints: [
        'Each child has two neighbours, and each rule only looks at one side. Can you satisfy the left rule first and then fix the right rule?',
        'Pass 1 (left to right): if a child is rated higher than the left neighbour, give one more than the left neighbour. Pass 2 (right to left): if a child is rated higher than the right neighbour, keep the larger of the current amount and one more than the right neighbour.',
      ],
      solution: {
        js: String.raw`function candy(ratings) {
  const n = ratings.length
  const give = new Array(n).fill(1)
  for (let i = 1; i < n; i++) {
    if (ratings[i] > ratings[i - 1]) give[i] = give[i - 1] + 1
  }
  for (let i = n - 2; i >= 0; i--) {
    if (ratings[i] > ratings[i + 1]) give[i] = Math.max(give[i], give[i + 1] + 1)
  }
  return give.reduce((a, b) => a + b, 0)
}`,
        py: String.raw`def candy(ratings):
    n = len(ratings)
    give = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            give[i] = give[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            give[i] = max(give[i], give[i + 1] + 1)
    return sum(give)`,
      },
      explanation: 'A single pass cannot satisfy both neighbours, because a child may need more than the child to its left and more than the child to its right. Doing the two directions separately, and taking the larger requirement each time, handles both. The left pass fixes every "higher than the left" rule and never gives more than needed. The right pass only raises a value when a "higher than the right" rule demands it, and it never lowers one, so the left rule still holds. Each pass is a local decision that is provably minimal.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Lemonade Change', slug: 'lemonade-change', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Best Time to Buy and Sell Stock II', slug: 'best-time-to-buy-and-sell-stock-ii', difficulty: 'medium', lists: ['top150'] },
    { site: 'LeetCode', title: 'Remove K Digits', slug: 'remove-k-digits', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Task Scheduler', slug: 'task-scheduler', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum Number of Arrows to Burst Balloons', slug: 'minimum-number-of-arrows-to-burst-balloons', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Queue Reconstruction by Height', slug: 'queue-reconstruction-by-height', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Boats to Save People', slug: 'boats-to-save-people', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Wiggle Subsequence', slug: 'wiggle-subsequence', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Remove Duplicate Letters', slug: 'remove-duplicate-letters', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum Add to Make Parentheses Valid', slug: 'minimum-add-to-make-parentheses-valid', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Two City Scheduling', slug: 'two-city-scheduling', difficulty: 'medium' },
    { site: 'HackerRank', title: 'Greedy Florist', slug: 'greedy-florist', difficulty: 'medium', lists: ['hackerrank-kit'] },
  ],
  quiz: [
    { q: 'What must be true for a greedy choice to be safe?', options: ['The input is small', 'Some optimal answer can always include the greedy choice', 'The answer is a count', 'A heap is used'], answer: 1, explain: 'The exchange argument proves this: take any optimal answer, swap in the greedy choice, and the answer does not get worse.' },
    { q: 'Coins are 1, 3 and 4, and the amount is 6. Greedy takes 4, then 1, then 1 (three coins). Why is that not optimal?', options: ['Greedy never uses the coin 1', 'Taking 4 first blocks the better split 3 + 3 (two coins)', 'The coins are not sorted', 'Greedy is always optimal for coins'], answer: 1, explain: 'Greedy fails here because the first choice ruled out a better total. Coin change needs DP for arbitrary coins.' },
    { q: 'In Kadane, what does the running value cur mean?', options: ['The best sum anywhere so far', 'The best sum of a subarray that ends at the current index', 'The sum of all numbers so far', 'The index of the maximum'], answer: 1, explain: 'cur is the best subarray that must end here. best stores the largest cur seen.' },
    { q: 'In Jump Game II, why do we spend a jump only when i reaches end?', options: ['Jumping early wastes indices', 'end is the edge of the current window, and far already holds the farthest index reachable from inside it', 'Arrays cannot be read early', 'It sorts the reach values'], answer: 1, explain: 'Inside a window, the best next step is the index that reaches farthest. We spend one jump only when we must leave the window.' },
    { q: 'Gas Station: the total gas is less than the total cost. What is the answer?', options: ['0', 'The first index', '-1', 'The index with the most gas'], answer: 2, explain: 'If total gain is negative, you run short over a full circle from any start, so no start works.' },
    { q: 'Partition Labels: why is it safe to cut the string at index i when i equals end?', options: ['The string has a space there', 'No letter used in the part appears after i', 'The part length is at least three', 'The letter at i is a vowel'], answer: 1, explain: 'end is the last occurrence of every letter in the current part. Once the scan reaches it, no letter crosses the cut.' },
  ],
}
