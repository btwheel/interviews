import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'dp-1d',
  title: 'Dynamic programming: 1D',
  phase: 5,
  icon: 'grid',
  prereqs: ['recursion', 'hashing'],
  summary: 'Solve a problem once for each prefix or amount, store the answers, and reuse them instead of recomputing the same branches.',
  why: 'Dynamic programming (DP) turns exponential recursion into a table with one row per state. Most "count the ways", "minimum cost" and "longest" questions on a line of items are 1D DP. The 2D and advanced DP units reuse the same steps: define a state, write the recurrence, fill a table.',
  outcomes: [
    'Define a DP state in words before writing any formula, such as "best answer for the first i houses".',
    'Turn a plain recursion into a memoised version and then into a bottom-up table, and explain why each step is faster.',
    'Write the recurrence and base cases for a 1D problem and check them on a tiny input by hand.',
    'Reduce the table to two or three variables when each state only needs the last one or two.',
  ],
  signals: [
    '"Count the ways" or "minimum cost" or "maximum profit" over a line of items: a 1D table indexed by position.',
    '"Take it or skip it" with an adjacency rule (no two neighbours): dp[i] depends on dp[i-1] and dp[i-2].',
    'A recursion that calls the same sub-problem many times (for example fib(n-1) and fib(n-2)): add a memo.',
    '"Make amount X from coins" or "split this string into words": a table over amounts or string positions.',
    'Only the last one or two answers are used: roll them into variables and drop the array.',
  ],
  terms: [
    { term: 'Dynamic programming', tr: 'Dinamik programlama', meaning: 'Solving a problem by combining answers to smaller versions of the same problem, saving each answer so it is computed once.' },
    { term: 'Overlapping subproblems', tr: 'Çakışan alt problemler', meaning: 'The same smaller question is needed many times. This is what makes plain recursion slow and DP worth it.' },
    { term: 'Optimal substructure', tr: 'Optimal alt yapı', meaning: 'The best answer for the whole problem is built from best answers for its parts.' },
    { term: 'State', tr: 'Durum', meaning: 'What one table entry means, in words. For example dp[i] = the best answer using only the first i items.' },
    { term: 'Recurrence', tr: 'Yineleme bağıntısı', meaning: 'The formula that gives dp[i] from earlier entries, such as dp[i] = dp[i-1] + dp[i-2].' },
    { term: 'Base case', tr: 'Taban durumu', meaning: 'The entries you know without any formula, such as dp[0] = 1. Every recurrence needs them to stop.' },
    { term: 'Memoization', tr: 'Ezberleme (memoization)', meaning: 'Top-down DP: a recursive function that stores each result the first time it computes it.' },
    { term: 'Tabulation', tr: 'Tablolama', meaning: 'Bottom-up DP: fill the table from the base cases upward with a loop, with no recursion.' },
    { term: 'Rolling variables', tr: 'Kayan değişkenler', meaning: 'Keeping only the last one or two table entries in variables, so space drops from O(n) to O(1).' },
  ],
  template: {
    title: 'Memo, then table, then rolling variables',
    js: String.raw`// 1. Top-down: recurse, store each answer the first time.
const memo = new Map()
function solve(i) {
  if (i < 2) return baseValue(i)              // base cases
  if (memo.has(i)) return memo.get(i)
  const best = combine(solve(i - 1), solve(i - 2))
  memo.set(i, best)
  return best
}

// 2. Bottom-up: the same recurrence as a loop.
const dp = new Array(n + 1).fill(0)
dp[0] = baseValue(0)
dp[1] = baseValue(1)
for (let i = 2; i <= n; i++) dp[i] = combine(dp[i - 1], dp[i - 2])
return dp[n]

// 3. Rolling: only two values are needed.
let prev2 = baseValue(0), prev1 = baseValue(1)
for (let i = 2; i <= n; i++) [prev2, prev1] = [prev1, combine(prev1, prev2)]
return prev1`,
    py: String.raw`# 1. Top-down: recurse, store each answer the first time.
@lru_cache(maxsize=None)
def solve(i):
    if i < 2:
        return base_value(i)
    return combine(solve(i - 1), solve(i - 2))

# 2. Bottom-up: the same recurrence as a loop.
dp = [0] * (n + 1)
dp[0], dp[1] = base_value(0), base_value(1)
for i in range(2, n + 1):
    dp[i] = combine(dp[i - 1], dp[i - 2])
return dp[n]

# 3. Rolling: only two values are needed.
prev2, prev1 = base_value(0), base_value(1)
for _ in range(2, n + 1):
    prev2, prev1 = prev1, combine(prev1, prev2)
return prev1`,
  },
  complexity: [
    { op: 'Plain recursion, Fibonacci style (no memo)', time: 'O(2^n)', space: 'O(n) call stack' },
    { op: 'Memoised top-down (n states, O(1) work each)', time: 'O(n)', space: 'O(n) memo + stack' },
    { op: 'Bottom-up table', time: 'O(n)', space: 'O(n)' },
    { op: 'Rolling variables (last two values)', time: 'O(n)', space: 'O(1)' },
    { op: 'Coin change: amounts times coin types', time: 'O(amount × k)', space: 'O(amount)' },
    { op: 'Longest increasing subsequence, O(n²) table', time: 'O(n²)', space: 'O(n)' },
  ],
  resources: [
    { kind: 'video', title: 'Dynamic Programming - Learn to Solve Algorithmic Problems & Coding Challenges', url: 'https://www.youtube.com/watch?v=oBt53YbR9Kk', source: 'freeCodeCamp', why: 'Walks from recursion to memoisation to a table with clear diagrams of the subproblem tree.', minutes: 180 },
    { kind: 'article', title: 'Dynamic Programming', url: 'https://www.geeksforgeeks.org/dynamic-programming/', source: 'GeeksforGeeks', why: 'Overlapping subproblems and optimal substructure, with worked examples in several styles.', minutes: 15 },
    { kind: 'article', title: 'Dynamic programming cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/', source: 'Tech Interview Handbook', why: 'The short list of DP patterns to recognise, with the questions that use them.', minutes: 10 },
    { kind: 'docs', title: 'functools.lru_cache', url: 'https://docs.python.org/3/library/functools.html#functools.lru_cache', source: 'Python docs', why: 'The built-in memo decorator. Useful in Python answers, but explain the cache in an interview.', minutes: 6 },
    { kind: 'interactive', title: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Dynamic programming problems in order of difficulty, each with a video walkthrough.', minutes: 20 },
  ],
  problems: [
    {
      id: 'climbing-stairs',
      title: 'Climbing Stairs',
      difficulty: 'easy',
      pattern: 'Fibonacci recurrence',
      source: { site: 'LeetCode', slug: 'climbing-stairs' },
      lists: ['neetcode150', 'top150'],
      statement: 'You are climbing a staircase with `n` steps. Each move you climb 1 or 2 steps. Return how many distinct ways you can reach the top.\n\n**Example:** `n = 3` returns `3`: 1+1+1, 1+2 and 2+1.\n\n**Constraints:** `1 <= n <= 45`',
      fn: 'climbStairs',
      params: [{ name: 'n', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [1], expected: 1 },
        { args: [2], expected: 2 },
        { args: [3], expected: 3 },
        { args: [4], expected: 5 },
        { args: [5], expected: 8 },
        { args: [10], expected: 89 },
        { args: [30], expected: 1346269, note: 'a larger case' },
      ],
      hints: [
        'To stand on step n you must have come from step n-1 (one step) or step n-2 (two steps). How many ways does each of those take?',
        'ways(n) = ways(n-1) + ways(n-2), with ways(1) = 1 and ways(2) = 2. Only the last two values are needed.',
      ],
      solution: {
        js: String.raw`function climbStairs(n) {
  let prev = 1
  let cur = 1
  for (let i = 2; i <= n; i++) {
    const next = prev + cur
    prev = cur
    cur = next
  }
  return cur
}`,
        py: String.raw`def climbStairs(n):
    prev = cur = 1
    for _ in range(2, n + 1):
        prev, cur = cur, prev + cur
    return cur`,
      },
      explanation: 'The last move onto step n is either a 1-step from n-1 or a 2-step from n-2, and those two groups of paths do not overlap. So the counts add up, giving the Fibonacci numbers. A plain recursion repeats the same calls over and over; a loop that keeps the last two counts does the job in O(n) time and O(1) space.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'min-cost-climbing-stairs',
      title: 'Min Cost Climbing Stairs',
      difficulty: 'easy',
      pattern: 'Minimum cost recurrence',
      source: { site: 'LeetCode', slug: 'min-cost-climbing-stairs' },
      lists: ['neetcode150'],
      statement: 'Step `i` has a cost `cost[i]`. You pay that cost when you leave the step. You may start on step 0 or step 1 for free. The top is one position past the last index. Return the smallest total cost to reach the top.\n\n**Example:** `cost = [10,15,20]` returns `15`: start on step 1, pay 15, then climb two steps to the top.\n\n**Constraints:** `2 <= cost.length <= 1000`',
      fn: 'minCostClimbingStairs',
      params: [{ name: 'cost', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[10, 15, 20]], expected: 15 },
        { args: [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], expected: 6 },
        { args: [[10, 15]], expected: 10, note: 'the smaller start wins' },
        { args: [[5, 3]], expected: 3 },
        { args: [[1, 2, 3, 4]], expected: 4 },
        { args: [[0, 0, 0, 0]], expected: 0, note: 'free steps' },
      ],
      hints: [
        'Let dp[i] be the least cost to reach position i. From where can you arrive at position i?',
        'dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2]). Both starting positions cost 0, so dp[0] = dp[1] = 0. The answer is dp[n].',
      ],
      solution: {
        js: String.raw`function minCostClimbingStairs(cost) {
  let a = 0
  let b = 0
  for (let i = 2; i <= cost.length; i++) {
    const next = Math.min(b + cost[i - 1], a + cost[i - 2])
    a = b
    b = next
  }
  return b
}`,
        py: String.raw`def minCostClimbingStairs(cost):
    a = b = 0
    for i in range(2, len(cost) + 1):
        a, b = b, min(b + cost[i - 1], a + cost[i - 2])
    return b`,
      },
      explanation: 'Let dp[i] be the cheapest way to reach position i, where the top is position n. You arrive at i from i-1 (after paying for step i-1) or from i-2 (after paying for step i-2), so dp[i] is the smaller of those two. Starting on step 0 or 1 costs nothing, which sets the base cases. Only the last two values are needed, so the loop keeps two variables.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'house-robber',
      title: 'House Robber',
      difficulty: 'medium',
      pattern: 'Take or skip',
      source: { site: 'LeetCode', slug: 'house-robber' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'You plan to rob houses along a street. House `i` holds `nums[i]` money. Robbing two adjacent houses sets off the alarm, so you cannot rob both. Return the most money you can rob.\n\n**Example:** `nums = [2,7,9,3,1]` returns `12`: rob houses with 2, 9 and 1.\n\n**Constraints:** `1 <= nums.length <= 100`',
      fn: 'rob',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 3, 1]], expected: 4, note: '1 + 3' },
        { args: [[2, 7, 9, 3, 1]], expected: 12 },
        { args: [[2, 1, 1, 2]], expected: 4, note: 'the two 2s at the ends' },
        { args: [[1]], expected: 1 },
        { args: [[5, 5]], expected: 5, note: 'neighbours: only one' },
        { args: [[4, 1, 1, 4, 2, 1]], expected: 9 },
      ],
      hints: [
        'For house i you either rob it, and then cannot use house i-1, or you skip it. What does the best answer look like for each choice?',
        'Let best(i) = max(best(i-1), best(i-2) + nums[i]). Keep the last two values in variables.',
      ],
      solution: {
        js: String.raw`function rob(nums) {
  let prev2 = 0
  let prev1 = 0
  for (const x of nums) {
    const cur = Math.max(prev1, prev2 + x)
    prev2 = prev1
    prev1 = cur
  }
  return prev1
}`,
        py: String.raw`def rob(nums):
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
      },
      explanation: 'Going house by house, the best total so far is either the best without the current house (prev1), or the current house plus the best before the previous house (prev2 + x). Taking the larger of the two is the recurrence. Those two numbers are the only state the recurrence needs, so the code uses two variables instead of an array. Empty streets are not in the constraints, but the code returns 0 for them anyway.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'house-robber-ii',
      title: 'House Robber II',
      difficulty: 'medium',
      pattern: 'Circle: two lines',
      source: { site: 'LeetCode', slug: 'house-robber-ii' },
      lists: ['neetcode150', 'top150'],
      statement: 'This is House Robber with the houses in a circle: the first and last house are neighbours, so they cannot both be robbed. Return the most money you can rob.\n\n**Example:** `nums = [2,3,2]` returns `3`: rob only the middle house.\n\n**Constraints:** `1 <= nums.length <= 100`',
      fn: 'rob',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 3, 2]], expected: 3 },
        { args: [[1, 2, 3, 1]], expected: 4 },
        { args: [[1, 2, 3]], expected: 3 },
        { args: [[1]], expected: 1, note: 'one house, no neighbour' },
        { args: [[1, 1]], expected: 1 },
        { args: [[200, 3, 140, 20, 10]], expected: 340 },
        { args: [[4, 1, 1, 4, 2, 1]], expected: 8 },
      ],
      hints: [
        'If the first and last house are both robbed, they are neighbours. So the answer skips at least one of them.',
        'Solve House Robber twice: once on nums without the last house, and once on nums without the first house. The larger result is the answer.',
      ],
      solution: {
        js: String.raw`function rob(nums) {
  if (nums.length === 1) return nums[0]
  const line = (lo, hi) => {
    let prev2 = 0
    let prev1 = 0
    for (let i = lo; i <= hi; i++) {
      const cur = Math.max(prev1, prev2 + nums[i])
      prev2 = prev1
      prev1 = cur
    }
    return prev1
  }
  return Math.max(line(0, nums.length - 2), line(1, nums.length - 1))
}`,
        py: String.raw`def rob(nums):
    if len(nums) == 1:
        return nums[0]

    def line(lo, hi):
        prev2 = prev1 = 0
        for i in range(lo, hi + 1):
            prev2, prev1 = prev1, max(prev1, prev2 + nums[i])
        return prev1

    return max(line(0, len(nums) - 2), line(1, len(nums) - 1))`,
      },
      explanation: 'Breaking the circle at one house gives a straight street. If the answer uses the first house, it cannot use the last one, so it is an answer on nums[0..n-2]. If it does not use the first house, it is an answer on nums[1..n-1]. Those two cases cover every legal plan, so the answer is the larger of the two House Robber results. A single house is a special case, because the two ranges would be empty.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'coin-change',
      title: 'Coin Change',
      difficulty: 'medium',
      pattern: 'Table over amounts',
      source: { site: 'LeetCode', slug: 'coin-change' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'You have coins of several denominations, with an unlimited supply of each. Given `amount`, return the fewest coins that add up to exactly that amount, or `-1` if it cannot be done.\n\n**Example:** `coins = [1,2,5]`, `amount = 11` returns `3`: 5 + 5 + 1.\n\n**Constraints:** `1 <= coins.length <= 12`, `0 <= amount <= 10^4`',
      fn: 'coinChange',
      params: [{ name: 'coins', type: 'number[]' }, { name: 'amount', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 5], 11], expected: 3 },
        { args: [[2], 3], expected: -1, note: 'odd amount, only 2s' },
        { args: [[1], 0], expected: 0, note: 'amount zero needs no coins' },
        { args: [[1], 2], expected: 2 },
        { args: [[1, 3, 4], 6], expected: 2, note: 'greedy would take 4+1+1, but 3+3 is better' },
        { args: [[2, 5, 10, 1], 27], expected: 4 },
        { args: [[2, 2], 3], expected: -1 },
      ],
      hints: [
        'Let fewest[a] be the fewest coins that make amount a. What is the last coin you could have used?',
        'fewest[a] = 1 + min(fewest[a - coin]) over every coin that fits. fewest[0] = 0. Use Infinity to mean "not reachable".',
      ],
      solution: {
        js: String.raw`function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity)
  dp[0] = 0
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount]
}`,
        py: String.raw`def coinChange(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return -1 if dp[amount] == float('inf') else dp[amount]`,
      },
      explanation: 'Each amount is a sub-problem: the fewest coins for `a` is one more than the fewest for `a - coin`, minimised over every coin. Filling the table from 1 up to `amount` means each smaller amount is ready when it is needed. Starting every entry at infinity marks amounts that cannot be made. The greedy rule "always take the largest coin" fails for coins 1, 3 and 4 with amount 6, which is why the table checks every coin. Time is amount times the number of coins.',
      complexity: { time: 'O(amount × k)', space: 'O(amount)' },
    },
    {
      id: 'decode-ways',
      title: 'Decode Ways',
      difficulty: 'medium',
      pattern: 'Last one or two digits',
      source: { site: 'LeetCode', slug: 'decode-ways' },
      lists: ['neetcode150', 'top150'],
      statement: 'A message is encoded so that `"1"` means A, `"2"` means B, and so on up to `"26"` meaning Z. Given a string `s` of digits, return how many ways it can be decoded. A single `"0"` is not a letter, and a string with a leading zero such as `"06"` has no valid decoding.\n\n**Example:** `s = "12"` returns `2`: "AB" (1 then 2) or "L" (12).\n\n**Constraints:** `1 <= s.length <= 100`, digits only.',
      fn: 'numDecodings',
      params: [{ name: 's', type: 'string' }],
      returns: 'number',
      tests: [
        { args: ['12'], expected: 2 },
        { args: ['226'], expected: 3, note: '2 2 6, 22 6 and 2 26' },
        { args: ['06'], expected: 0, note: 'leading zero' },
        { args: ['0'], expected: 0 },
        { args: ['10'], expected: 1, note: 'only 10 works, because a lone 0 is invalid' },
        { args: ['27'], expected: 1, note: '27 is above 26' },
        { args: ['100'], expected: 0 },
        { args: ['11106'], expected: 2 },
      ],
      hints: [
        'Look at the digit you are on, and the two-digit number ending at it. Each one can extend a decoding that already exists.',
        'ways[i] = (ways[i-1] if s[i] is not "0") + (ways[i-2] if s[i-1..i] is between 10 and 26). Start with ways for the empty prefix = 1.',
      ],
      solution: {
        js: String.raw`function numDecodings(s) {
  let prev2 = 1
  let prev1 = s[0] === '0' ? 0 : 1
  for (let i = 1; i < s.length; i++) {
    let cur = 0
    if (s[i] !== '0') cur += prev1
    const two = Number(s.slice(i - 1, i + 1))
    if (two >= 10 && two <= 26) cur += prev2
    prev2 = prev1
    prev1 = cur
  }
  return prev1
}`,
        py: String.raw`def numDecodings(s):
    prev2 = 1
    prev1 = 0 if s[0] == '0' else 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != '0':
            cur += prev1
        two = int(s[i - 1:i + 1])
        if 10 <= two <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,
      },
      explanation: 'At each position there are two ways to finish a decoding: the current digit stands alone (allowed only when it is not 0), or it joins the previous digit into a two-digit code (allowed only for 10 to 26). Each option adds the ways counted at the matching earlier position. A leading zero makes the whole string 0 ways, which the first line handles. The zero case is the classic trap: "0" can only join the digit before it, as in "10" or "20".',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'word-break',
      title: 'Word Break',
      difficulty: 'medium',
      pattern: 'Prefix can be split',
      source: { site: 'LeetCode', slug: 'word-break' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given a string `s` and a list of words `wordDict`, return `true` if `s` can be split into one or more words, each taken from `wordDict`. A word may be used more than once.\n\n**Example:** `s = "leetcode"`, `wordDict = ["leet","code"]` returns `true`.\n\n**Constraints:** `1 <= s.length <= 300`, `1 <= wordDict.length <= 1000`, lowercase letters only.',
      fn: 'wordBreak',
      params: [{ name: 's', type: 'string' }, { name: 'wordDict', type: 'string[]' }],
      returns: 'boolean',
      tests: [
        { args: ['leetcode', ['leet', 'code']], expected: true },
        { args: ['applepenapple', ['apple', 'pen']], expected: true, note: 'a word can repeat' },
        { args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], expected: false },
        { args: ['a', ['a']], expected: true },
        { args: ['a', ['b']], expected: false },
        { args: ['aaaaaaa', ['aaaa', 'aaa']], expected: true, note: '4 + 3' },
        { args: ['abcd', ['a', 'abc', 'b', 'cd']], expected: true, note: 'several valid splits' },
      ],
      hints: [
        'Ask a smaller question: can the first i letters be split? Then the whole string is the question for i = length.',
        'ok[i] is true if some earlier ok[j] is true and s.slice(j, i) is in the dictionary. Use a Set so each lookup is O(1).',
      ],
      solution: {
        js: String.raw`function wordBreak(s, wordDict) {
  const words = new Set(wordDict)
  const ok = new Array(s.length + 1).fill(false)
  ok[0] = true
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (ok[j] && words.has(s.slice(j, i))) {
        ok[i] = true
        break
      }
    }
  }
  return ok[s.length]
}`,
        py: String.raw`def wordBreak(s, wordDict):
    words = set(wordDict)
    ok = [False] * (len(s) + 1)
    ok[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if ok[j] and s[j:i] in words:
                ok[i] = True
                break
    return ok[len(s)]`,
      },
      explanation: 'The table has one entry for every prefix length. An empty prefix is splittable by definition. A prefix of length i is splittable when there is a split point j where the prefix up to j is splittable and the piece from j to i is a word. The answer is the entry for the full length. Putting the words in a Set keeps each membership test O(1). The cost is O(n²) substring checks, which is fine for n up to 300.',
      complexity: { time: 'O(n² × L)', space: 'O(n + total word length)' },
    },
    {
      id: 'longest-increasing-subsequence',
      title: 'Longest Increasing Subsequence',
      difficulty: 'medium',
      pattern: 'Best ending here',
      source: { site: 'LeetCode', slug: 'longest-increasing-subsequence' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given an integer array `nums`, return the length of the longest strictly increasing subsequence. A subsequence keeps the original order but may skip elements.\n\n**Example:** `nums = [10,9,2,5,3,7,101,18]` returns `4`: for example 2, 3, 7, 101.\n\n**Constraints:** `1 <= nums.length <= 2500`',
      fn: 'lengthOfLIS',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
        { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
        { args: [[7, 7, 7, 7]], expected: 1, note: 'strictly increasing, so equal values do not count' },
        { args: [[1]], expected: 1 },
        { args: [[1, 2, 3, 4, 5]], expected: 5 },
        { args: [[5, 4, 3, 2, 1]], expected: 1 },
        { args: [[4, 10, 4, 3, 8, 9]], expected: 3 },
      ],
      hints: [
        'Let dp[i] be the length of the longest increasing subsequence that ends at index i.',
        'For each i, look at every j < i with nums[j] < nums[i] and take the best dp[j] + 1. Start every dp value at 1, because a single item counts.',
      ],
      solution: {
        js: String.raw`function lengthOfLIS(nums) {
  const dp = new Array(nums.length).fill(1)
  let best = 0
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1)
    }
    best = Math.max(best, dp[i])
  }
  return best
}`,
        py: String.raw`def lengthOfLIS(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)`,
      },
      explanation: 'The answer is not always the last entry, because the longest run can end anywhere. So dp[i] records the best run that ends exactly at i, and the answer is the largest dp value. Each i extends the best run from any smaller, smaller-valued index. This is O(n²). A faster O(n log n) version exists with patience sorting; it is covered in the advanced DP unit.',
      complexity: { time: 'O(n²)', space: 'O(n)' },
    },
    {
      id: 'maximum-product-subarray',
      title: 'Maximum Product Subarray',
      difficulty: 'medium',
      pattern: 'Track max and min',
      source: { site: 'LeetCode', slug: 'maximum-product-subarray' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'Given an integer array `nums`, find the contiguous subarray with the largest product and return that product. The subarray must have at least one element.\n\n**Example:** `nums = [2,3,-2,4]` returns `6`, from `[2,3]`.\n\n**Constraints:** `1 <= nums.length <= 2 * 10^4`, values fit in a 32-bit integer.',
      fn: 'maxProduct',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 3, -2, 4]], expected: 6 },
        { args: [[-2, 0, -1]], expected: 0 },
        { args: [[-2, 3, -4]], expected: 24, note: 'two negatives make a positive' },
        { args: [[2]], expected: 2 },
        { args: [[-2]], expected: -2, note: 'single negative' },
        { args: [[0, 2]], expected: 2 },
        { args: [[-2, -3, -4]], expected: 12 },
        { args: [[2, -5, -2, -4, 3]], expected: 24 },
      ],
      hints: [
        'A negative number can turn the smallest product so far into the largest one. So what must you remember at each step?',
        'Keep both the largest and the smallest product of a subarray that ends here. Multiplying by a negative swaps them.',
      ],
      solution: {
        js: String.raw`function maxProduct(nums) {
  let best = nums[0]
  let hi = nums[0]
  let lo = nums[0]
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i]
    const a = hi * x
    const b = lo * x
    hi = Math.max(x, a, b)
    lo = Math.min(x, a, b)
    best = Math.max(best, hi)
  }
  return best
}`,
        py: String.raw`def maxProduct(nums):
    best = hi = lo = nums[0]
    for x in nums[1:]:
        hi, lo = max(x, hi * x, lo * x), min(x, hi * x, lo * x)
        best = max(best, hi)
    return best`,
      },
      explanation: 'Unlike sums, a product can flip sign. A very negative product times a negative number becomes a large positive one. So the code tracks `hi`, the largest product of a subarray ending here, and `lo`, the smallest. For each new number x, the candidates are x itself (starting fresh), hi * x and lo * x. Both are needed because x may be negative. A zero resets both to zero, which the same formula handles.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Fibonacci Number', slug: 'fibonacci-number', difficulty: 'easy' },
    { site: 'LeetCode', title: 'N-th Tribonacci Number', slug: 'n-th-tribonacci-number', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Palindromic Substrings', slug: 'palindromic-substrings', difficulty: 'medium', lists: ['top150'] },
    { site: 'LeetCode', title: 'Longest Palindromic Substring', slug: 'longest-palindromic-substring', difficulty: 'medium', lists: ['blind75', 'neetcode150', 'grind75', 'top150'] },
    { site: 'LeetCode', title: 'Partition Equal Subset Sum', slug: 'partition-equal-subset-sum', difficulty: 'medium', lists: ['blind75', 'neetcode150'] },
    { site: 'LeetCode', title: 'Perfect Squares', slug: 'perfect-squares', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Combination Sum IV', slug: 'combination-sum-iv', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Delete and Earn', slug: 'delete-and-earn', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Longest String Chain', slug: 'longest-string-chain', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Word Break II', slug: 'word-break-ii', difficulty: 'hard' },
    { site: 'HackerRank', title: 'The Coin Change Problem', slug: 'coin-change', difficulty: 'medium', lists: ['hackerrank-kit'] },
    { site: 'LeetCode', title: 'Minimum Cost For Tickets', slug: 'minimum-cost-for-tickets', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'What is a DP state?', options: ['The final answer only', 'A plain description of what one table entry means, such as "best answer for the first i houses"', 'A loop counter', 'The recursion stack'], answer: 1, explain: 'Defining the state in words first is the step that makes the recurrence obvious.' },
    { q: 'Plain recursion for Fibonacci is exponential. What does memoisation change?', options: ['It removes the base cases', 'Each sub-problem is computed once and then looked up', 'It uses a heap', 'It makes the recursion iterative'], answer: 1, explain: 'Overlapping subproblems are the reason. Storing each answer turns repeated calls into table lookups.' },
    { q: 'House Robber: why is the recurrence best(i) = max(best(i-1), best(i-2) + nums[i])?', options: ['It sorts the houses', 'Either skip house i (best up to i-1) or rob it (no house i-1, so best up to i-2)', 'It always robs the largest house', 'It uses a Set of robbed houses'], answer: 1, explain: 'Robbing house i rules out house i-1, so the best before it is the answer up to i-2.' },
    { q: 'Coin Change with coins 1, 3, 4 and amount 6. Why does "always take the largest coin" fail?', options: ['The coins are not sorted', 'It takes 4 then 1 then 1 (3 coins), but 3 + 3 uses only 2', 'Amounts must be even', 'Greedy never works for coins'], answer: 1, explain: 'Greedy commits to 4 too early. The table checks every coin for each amount, so it finds 3 + 3.' },
    { q: 'Decode Ways: why does the string "06" have zero decodings?', options: ['Two digits are never allowed', 'A leading 0 cannot start a code, and 0 alone is not a letter', 'The answer for odd lengths is zero', 'Only 1 to 9 are allowed'], answer: 1, explain: 'Letters are 1 to 26 with no leading zeros, so a digit 0 must join the digit before it.' },
    { q: 'Maximum Product Subarray keeps both a max and a min. Why?', options: ['To sort the products', 'A negative number can turn the smallest product so far into the largest one', 'To handle empty subarrays', 'Products cannot be compared'], answer: 1, explain: 'Multiplying by a negative swaps the largest and smallest, so both must be tracked.' },
  ],
}
