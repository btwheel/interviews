import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'dp-2d',
  title: 'Dynamic programming: 2D',
  phase: 5,
  icon: 'layers',
  prereqs: ['dp-1d'],
  summary: 'When a state needs two indexes, such as a row and a column or two positions in two strings, fill a table with one cell per pair.',
  why: 'Grid paths, string alignment and knapsack all reduce to a table of pairs. Edit distance and LCS are standard interview questions, and the knapsack loop-order idea decides every later DP variant. Advanced DP (interval and bitmask problems) builds directly on these tables.',
  outcomes: [
    'Draw the state table for a 2D problem and say what each cell means before writing the recurrence.',
    'Fill a two-sequence table (LCS, edit distance) and read the answer from the corner.',
    'Choose the loop order for 0/1 knapsack (items used once) and unbounded coin change (items reused).',
    'Reduce a 2D table to one row when a cell only needs the row above or the cell to its left.',
  ],
  signals: [
    '"Paths in a grid moving only right or down": dp[i][j] = paths from above + paths from the left.',
    '"Align two strings" or "how similar are these two sequences": a table with one row per prefix of each string.',
    '"Pick items under a capacity" with each item used once: knapsack, loop capacity backwards.',
    '"Count ways to make an amount" with unlimited coins: knapsack, loop capacity forwards.',
    '"Largest square or region of 1s in a matrix": dp cell = 1 + min of the three neighbours.',
    'Two inputs both shrink by one per step: a table of size (len1 + 1) × (len2 + 1), with an empty prefix row and column.',
  ],
  terms: [
    { term: '2D state', tr: 'İki boyutlu durum', meaning: 'A state indexed by two numbers, such as (row, column) or (prefix of s1, prefix of s2).' },
    { term: 'Grid DP', tr: 'Izgara DP', meaning: 'DP over a matrix where each cell depends on its neighbours above and to the left.' },
    { term: 'Two-sequence DP', tr: 'İki dizili DP', meaning: 'DP over two strings or arrays, with one dimension per input. LCS and edit distance are the standard examples.' },
    { term: 'Subsequence', tr: 'Altdizi (alt sıra)', meaning: 'Letters kept in their original order with gaps allowed. Unlike a substring, it does not need to be contiguous.' },
    { term: 'Knapsack', tr: 'Sırt çantası problemi', meaning: 'Choose items with weights and values to get the best value without exceeding a capacity.' },
    { term: '0/1 vs unbounded', tr: '0/1 ve sınırsız', meaning: '0/1 means each item is used at most once. Unbounded means an item can be reused as often as needed.' },
    { term: 'Edit distance', tr: 'Düzenleme mesafesi', meaning: 'The fewest inserts, deletes and replacements that turn one string into another. Also called Levenshtein distance.' },
    { term: 'Rolling row', tr: 'Kayan satır', meaning: 'Keeping only the previous row of a 2D table, which cuts space from O(m × n) to O(n).' },
  ],
  template: {
    title: 'Fill a table with one cell per pair',
    js: String.raw`// Two strings: dp[i][j] uses the first i letters of a and the first j letters of b
const m = a.length, n = b.length
const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
for (let i = 1; i <= m; i++) {
  for (let j = 1; j <= n; j++) {
    if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1
    else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
  }
}
return dp[m][n]`,
    py: String.raw`# Two strings: dp[i][j] uses the first i letters of a and the first j letters of b
m, n = len(a), len(b)
dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if a[i - 1] == b[j - 1]:
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
return dp[m][n]`,
  },
  complexity: [
    { op: 'Grid paths (m × n cells, O(1) per cell)', time: 'O(m × n)', space: 'O(m × n), or O(n) with one row' },
    { op: 'Two strings of length m and n (LCS, edit distance)', time: 'O(m × n)', space: 'O(m × n), or O(min(m, n)) with rolling rows' },
    { op: '0/1 knapsack: items × capacity', time: 'O(items × capacity)', space: 'O(capacity) with one row' },
    { op: 'Unbounded coin change: coin types × amount', time: 'O(coins × amount)', space: 'O(amount)' },
    { op: 'Largest square of 1s in an m × n matrix', time: 'O(m × n)', space: 'O(m × n)' },
  ],
  resources: [
    { kind: 'article', title: 'Longest Common Subsequence', url: 'https://www.geeksforgeeks.org/longest-common-subsequence-dp-4/', source: 'GeeksforGeeks', why: 'The LCS table, filled and traced back, with a clear walk through the match and mismatch cases.', minutes: 15 },
    { kind: 'article', title: 'Dynamic programming cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/', source: 'Tech Interview Handbook', why: 'Shows which grid and two-string patterns come up most often.', minutes: 10 },
    { kind: 'course', title: 'USACO Guide', url: 'https://usaco.guide/', source: 'USACO Guide', why: 'Knapsack sections explain why the loop order matters for 0/1 and unbounded items.', minutes: 30 },
    { kind: 'docs', title: 'Array.from', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from', source: 'MDN', why: 'Builds a 2D table with a fresh row each time. new Array(n).fill([]) shares one row between all of them, which is a classic bug.', minutes: 8 },
    { kind: 'interactive', title: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Two-dimensional DP problems in order, each with a video walkthrough.', minutes: 20 },
  ],
  problems: [
    {
      id: 'unique-paths',
      title: 'Unique Paths',
      difficulty: 'medium',
      pattern: 'Grid paths',
      source: { site: 'LeetCode', slug: 'unique-paths' },
      lists: ['neetcode150', 'top150'],
      statement: 'A robot starts at the top-left cell of an `m x n` grid and wants to reach the bottom-right cell. It can move only right or down. Return the number of different paths it can take.\n\n**Example:** `m = 3`, `n = 7` returns `28`.\n\n**Constraints:** `1 <= m, n <= 100`',
      fn: 'uniquePaths',
      params: [{ name: 'm', type: 'number' }, { name: 'n', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [3, 7], expected: 28 },
        { args: [3, 2], expected: 3 },
        { args: [1, 1], expected: 1, note: 'start is the finish' },
        { args: [1, 5], expected: 1, note: 'one row: only right moves' },
        { args: [7, 3], expected: 28, note: 'same grid turned around' },
        { args: [2, 2], expected: 2 },
        { args: [10, 10], expected: 48620, note: 'a larger case' },
      ],
      hints: [
        'Every cell in the top row and left column has exactly one path. What about a cell in the middle?',
        'A path reaches (i, j) from above or from the left, so dp[i][j] = dp[i-1][j] + dp[i][j-1].',
      ],
      solution: {
        js: String.raw`function uniquePaths(m, n) {
  const dp = Array.from({ length: m }, () => new Array(n).fill(1))
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    }
  }
  return dp[m - 1][n - 1]
}`,
        py: String.raw`def uniquePaths(m, n):
    dp = [[1] * n for _ in range(m)]
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp[m - 1][n - 1]`,
      },
      explanation: 'The first row and first column are all 1, because there is only one way to walk straight along an edge. Every other cell is the sum of the cell above it and the cell to its left, because the last move into that cell was either down or right. Filling row by row means both inputs are ready when needed. The answer is the bottom-right cell. Since each row only reads the row above, one row is enough (see the lesson).',
      complexity: { time: 'O(m × n)', space: 'O(m × n)' },
    },
    {
      id: 'minimum-path-sum',
      title: 'Minimum Path Sum',
      difficulty: 'medium',
      pattern: 'Grid, minimum cost',
      source: { site: 'LeetCode', slug: 'minimum-path-sum' },
      lists: ['neetcode150', 'top150'],
      statement: 'Given an `m x n` grid of non-negative numbers, find a path from the top-left cell to the bottom-right cell that moves only right or down and has the smallest sum. Return that sum.\n\n**Example:** `grid = [[1,3,1],[1,5,1],[4,2,1]]` returns `7`: 1, 3, 1, 1, 1.\n\n**Constraints:** `1 <= m, n <= 200`, `0 <= grid[i][j] <= 200`',
      fn: 'minPathSum',
      params: [{ name: 'grid', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], expected: 7 },
        { args: [[[1, 2, 3], [4, 5, 6]]], expected: 12 },
        { args: [[[5]]], expected: 5, note: 'one cell' },
        { args: [[[1, 2], [1, 1]]], expected: 3 },
        { args: [[[0, 0], [0, 0]]], expected: 0, note: 'all zeros' },
        { args: [[[1, 2, 3]]], expected: 6, note: 'one row' },
      ],
      hints: [
        'The cheapest way to reach a cell is its own cost plus the cheaper of the two cells it could come from.',
        'dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1]). Handle the first row and column separately, because they have only one neighbour.',
      ],
      solution: {
        js: String.raw`function minPathSum(grid) {
  const m = grid.length
  const n = grid[0].length
  const dp = Array.from({ length: m }, () => new Array(n).fill(0))
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (i === 0 && j === 0) dp[i][j] = grid[i][j]
      else if (i === 0) dp[i][j] = grid[i][j] + dp[i][j - 1]
      else if (j === 0) dp[i][j] = grid[i][j] + dp[i - 1][j]
      else dp[i][j] = grid[i][j] + Math.min(dp[i - 1][j], dp[i][j - 1])
    }
  }
  return dp[m - 1][n - 1]
}`,
        py: String.raw`def minPathSum(grid):
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            if i == 0 and j == 0:
                dp[i][j] = grid[i][j]
            elif i == 0:
                dp[i][j] = grid[i][j] + dp[i][j - 1]
            elif j == 0:
                dp[i][j] = grid[i][j] + dp[i - 1][j]
            else:
                dp[i][j] = grid[i][j] + min(dp[i - 1][j], dp[i][j - 1])
    return dp[m - 1][n - 1]`,
      },
      explanation: 'The last move into a cell is either down (from above) or right (from the left), so the cheapest route to that cell is its own cost plus the cheaper of those two. The table stores the cheapest total to every cell, and the bottom-right corner holds the answer. The first row and column have only one predecessor, which is why they get their own branches. Cost is one visit per cell.',
      complexity: { time: 'O(m × n)', space: 'O(m × n)' },
    },
    {
      id: 'longest-common-subsequence',
      title: 'Longest Common Subsequence',
      difficulty: 'medium',
      pattern: 'Two strings, match or skip',
      source: { site: 'LeetCode', slug: 'longest-common-subsequence' },
      lists: ['blind75', 'neetcode150', 'grind75'],
      statement: 'Given two strings `text1` and `text2`, return the length of their longest common subsequence. A subsequence keeps the letters in their original order but may skip any of them. Return `0` if there is none.\n\n**Example:** `text1 = "abcde"`, `text2 = "ace"` returns `3` ("ace").\n\n**Constraints:** `1 <= text1.length, text2.length <= 1000`, lowercase letters only.',
      fn: 'longestCommonSubsequence',
      params: [{ name: 'text1', type: 'string' }, { name: 'text2', type: 'string' }],
      returns: 'number',
      tests: [
        { args: ['abcde', 'ace'], expected: 3 },
        { args: ['abc', 'abc'], expected: 3 },
        { args: ['abc', 'def'], expected: 0, note: 'no shared letters' },
        { args: ['bl', 'yby'], expected: 1 },
        { args: ['oxcpqrsvwf', 'shmtulqrypy'], expected: 2 },
        { args: ['a', 'a'], expected: 1 },
        { args: ['aaaa', 'aa'], expected: 2, note: 'repeated letters' },
      ],
      hints: [
        'Compare the last letters of the two strings. If they match, can you use that letter and solve the smaller problem?',
        'If the last letters match, dp[i][j] = dp[i-1][j-1] + 1. If they do not, drop one of them: dp[i][j] = max(dp[i-1][j], dp[i][j-1]).',
      ],
      solution: {
        js: String.raw`function longestCommonSubsequence(text1, text2) {
  const m = text1.length
  const n = text2.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
    }
  }
  return dp[m][n]
}`,
        py: String.raw`def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
      },
      explanation: 'dp[i][j] is the LCS of the first i letters of text1 and the first j letters of text2. The extra first row and column hold zeros for the empty prefix, which removes the edge checks. When the two current letters match, using them is always at least as good as skipping, so the answer grows by one from the diagonal. When they differ, the answer is the better of dropping one letter. The table is the whole algorithm; to print the subsequence you trace back from the corner.',
      complexity: { time: 'O(m × n)', space: 'O(m × n)' },
    },
    {
      id: 'edit-distance',
      title: 'Edit Distance',
      difficulty: 'medium',
      pattern: 'Two strings, three operations',
      source: { site: 'LeetCode', slug: 'edit-distance' },
      lists: ['neetcode150', 'top150'],
      statement: 'Given two words `word1` and `word2`, return the fewest operations that turn `word1` into `word2`. Each operation inserts one letter, deletes one letter, or replaces one letter.\n\n**Example:** `word1 = "horse"`, `word2 = "ros"` returns `3`.\n\n**Constraints:** `0 <= word1.length, word2.length <= 500`, lowercase letters only.',
      fn: 'minDistance',
      params: [{ name: 'word1', type: 'string' }, { name: 'word2', type: 'string' }],
      returns: 'number',
      tests: [
        { args: ['horse', 'ros'], expected: 3 },
        { args: ['intention', 'execution'], expected: 5 },
        { args: ['', 'abc'], expected: 3, note: 'three inserts' },
        { args: ['abc', ''], expected: 3, note: 'three deletes' },
        { args: ['abc', 'abc'], expected: 0 },
        { args: ['a', 'b'], expected: 1 },
        { args: ['ab', 'ba'], expected: 2, note: 'there is no swap operation' },
      ],
      hints: [
        'Fill the first row and column first: turning a prefix into the empty string costs its length.',
        'If the last letters match, the cell copies the diagonal. Otherwise take 1 plus the cheapest of: replace (diagonal), delete (above), insert (left).',
      ],
      solution: {
        js: String.raw`function minDistance(word1, word2) {
  const m = word1.length
  const n = word2.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i - 1] === word2[j - 1]) dp[i][j] = dp[i - 1][j - 1]
      else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
    }
  }
  return dp[m][n]
}`,
        py: String.raw`def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
      },
      explanation: 'dp[i][j] is the edit distance between the first i letters of word1 and the first j letters of word2. If the current letters match, no edit is needed, so the cell copies the diagonal. Otherwise one edit is needed, and the three choices map to the three neighbours: replacing comes from the diagonal, deleting the letter from word1 comes from above, and inserting a letter comes from the left. The first row and column are the cost of building a prefix from nothing or deleting it entirely.',
      complexity: { time: 'O(m × n)', space: 'O(m × n)' },
    },
    {
      id: 'knapsack-01',
      title: 'Knapsack (0/1)',
      difficulty: 'medium',
      pattern: '0/1 knapsack',
      source: { site: 'Classic' },
      statement: 'You have `n` items. Item `i` has weight `weights[i]` and value `values[i]`. You have a bag that holds at most `capacity` weight. Each item can be taken at most once. Return the largest total value you can fit in the bag.\n\n**Example:** `weights = [1,3,4,5]`, `values = [1,4,5,7]`, `capacity = 7` returns `9`: take the items of weight 3 and 4.\n\n**Constraints:** `0 <= n <= 100`, `0 <= capacity <= 1000`.',
      fn: 'knapsack',
      params: [{ name: 'weights', type: 'number[]' }, { name: 'values', type: 'number[]' }, { name: 'capacity', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[1, 3, 4, 5], [1, 4, 5, 7], 7], expected: 9 },
        { args: [[2, 3, 4, 5], [3, 4, 5, 6], 5], expected: 7 },
        { args: [[5], [10], 4], expected: 0, note: 'the only item does not fit' },
        { args: [[1, 1, 1], [2, 2, 2], 2], expected: 4 },
        { args: [[10, 20, 30], [60, 100, 120], 50], expected: 220 },
        { args: [[1], [5], 0], expected: 0, note: 'zero capacity' },
        { args: [[], [], 10], expected: 0, note: 'no items' },
      ],
      hints: [
        'Let best[c] be the most value that fits in capacity c, using the items seen so far.',
        'For each item, update capacities from the largest down to the item weight: best[c] = max(best[c], best[c - weight] + value). Going down means the item is not reused.',
      ],
      solution: {
        js: String.raw`function knapsack(weights, values, capacity) {
  const best = new Array(capacity + 1).fill(0)
  for (let i = 0; i < weights.length; i++) {
    for (let c = capacity; c >= weights[i]; c--) {
      best[c] = Math.max(best[c], best[c - weights[i]] + values[i])
    }
  }
  return best[capacity]
}`,
        py: String.raw`def knapsack(weights, values, capacity):
    best = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):
            best[c] = max(best[c], best[c - w] + v)
    return best[capacity]`,
      },
      explanation: 'The table is one-dimensional here, but it is the 2D state (items used so far, capacity) with the item dimension collapsed. Each item either fits and is added to a smaller capacity, or is skipped. Looping capacity downwards means `best[c - w]` still holds the value from before this item was considered, so the item is counted at most once. Looping upwards would let the same item be reused, which is the unbounded version used in the next problem.',
      complexity: { time: 'O(n × capacity)', space: 'O(capacity)' },
    },
    {
      id: 'coin-change-ii',
      title: 'Coin Change II',
      difficulty: 'medium',
      pattern: 'Unbounded count',
      source: { site: 'LeetCode', slug: 'coin-change-ii' },
      lists: ['neetcode150'],
      statement: 'You are given an `amount` and a list of coin values. Each coin can be used any number of times. Return the number of combinations that add up to `amount`. Order does not matter, so 1 + 2 and 2 + 1 count once. Return `1` when `amount` is `0`.\n\n**Example:** `amount = 5`, `coins = [1,2,5]` returns `4`: 5; 2+2+1; 2+1+1+1; 1+1+1+1+1.\n\n**Constraints:** `1 <= coins.length <= 300`, `0 <= amount <= 5000`.',
      fn: 'change',
      params: [{ name: 'amount', type: 'number' }, { name: 'coins', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [5, [1, 2, 5]], expected: 4 },
        { args: [3, [2]], expected: 0, note: 'odd amount, only 2s' },
        { args: [10, [10]], expected: 1 },
        { args: [0, [7]], expected: 1, note: 'the empty combination' },
        { args: [4, [1, 2, 3]], expected: 4 },
        { args: [10, [2, 5, 3, 6]], expected: 5 },
      ],
      hints: [
        'Process one coin type at a time. Once a coin is processed, the table counts combinations that use only the coins so far.',
        'For each coin, go up from the coin value: ways[a] += ways[a - coin]. Going up lets a coin be used again.',
      ],
      solution: {
        js: String.raw`function change(amount, coins) {
  const ways = new Array(amount + 1).fill(0)
  ways[0] = 1
  for (const c of coins) {
    for (let a = c; a <= amount; a++) ways[a] += ways[a - c]
  }
  return ways[amount]
}`,
        py: String.raw`def change(amount, coins):
    ways = [0] * (amount + 1)
    ways[0] = 1
    for c in coins:
        for a in range(c, amount + 1):
            ways[a] += ways[a - c]
    return ways[amount]`,
      },
      explanation: 'Looping coins on the outside and amounts on the inside counts each combination exactly once, in coin order, so 2+1 and 1+2 are not counted twice. Going up in amount means `ways[a - c]` already includes combinations that used coin c, so the same coin can be used again. That reuse is the unbounded part. The answer is the number of ways to make `amount` after all coins are processed.',
      complexity: { time: 'O(coins × amount)', space: 'O(amount)' },
    },
    {
      id: 'target-sum',
      title: 'Target Sum',
      difficulty: 'medium',
      pattern: 'Sign split into subset sum',
      source: { site: 'LeetCode', slug: 'target-sum' },
      lists: ['neetcode150'],
      statement: 'You have a list of non-negative integers `nums`. Put a `+` or a `-` in front of each number, then add them all up. Return how many sign choices make the total equal to `target`.\n\n**Example:** `nums = [1,1,1,1,1]`, `target = 3` returns `5`.\n\n**Constraints:** `1 <= nums.length <= 20`, `0 <= nums[i] <= 1000`, `-1000 <= target <= 1000`.',
      fn: 'findTargetSumWays',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[1, 1, 1, 1, 1], 3], expected: 5 },
        { args: [[1], 1], expected: 1 },
        { args: [[1], 2], expected: 0, note: 'target larger than the total' },
        { args: [[1], -1], expected: 1, note: 'the minus sign alone' },
        { args: [[1, 0], 1], expected: 2, note: 'zero can take either sign' },
        { args: [[0, 0, 0, 0, 0, 0, 0, 0, 1], 1], expected: 256, note: 'eight free zeros' },
      ],
      hints: [
        'Let P be the numbers with a plus and N the numbers with a minus. P - N = target and P + N = total, so P = (total + target) / 2.',
        'Counting sign choices becomes counting subsets that sum to P. That is a 0/1 table of ways over sums from 0 to P.',
      ],
      solution: {
        js: String.raw`function findTargetSumWays(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0)
  if (Math.abs(target) > total || (total + target) % 2 !== 0) return 0
  const p = (total + target) / 2
  const ways = new Array(p + 1).fill(0)
  ways[0] = 1
  for (const x of nums) {
    for (let s = p; s >= x; s--) ways[s] += ways[s - x]
  }
  return ways[p]
}`,
        py: String.raw`def findTargetSumWays(nums, target):
    total = sum(nums)
    if abs(target) > total or (total + target) % 2:
        return 0
    p = (total + target) // 2
    ways = [0] * (p + 1)
    ways[0] = 1
    for x in nums:
        for s in range(p, x - 1, -1):
            ways[s] += ways[s - x]
    return ways[p]`,
      },
      explanation: 'Writing the sign choices as a split into a plus group P and a minus group N gives P - N = target and P + N = total. Adding the two equations gives P = (total + target) / 2, which must be a whole number and must not be negative. So the question becomes: how many subsets sum to P? That is the 0/1 counting table from the knapsack idea, with the sum as the capacity. Zeros double every count, which the table handles naturally because a zero item can join any subset.',
      complexity: { time: 'O(n × total)', space: 'O(total)' },
    },
    {
      id: 'interleaving-string',
      title: 'Interleaving String',
      difficulty: 'medium',
      pattern: 'Two strings, boolean table',
      source: { site: 'LeetCode', slug: 'interleaving-string' },
      lists: ['neetcode150'],
      statement: 'Given strings `s1`, `s2` and `s3`, return `true` if `s3` can be made by interleaving `s1` and `s2`. Interleaving keeps the letters of each string in their own order, and every letter of both strings is used exactly once.\n\n**Example:** `s1 = "aabcc"`, `s2 = "dbbca"`, `s3 = "aadbbcbcac"` returns `true`.\n\n**Constraints:** `0 <= s1.length, s2.length <= 100`, `0 <= s3.length <= 200`.',
      fn: 'isInterleave',
      params: [{ name: 's1', type: 'string' }, { name: 's2', type: 'string' }, { name: 's3', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['aabcc', 'dbbca', 'aadbbcbcac'], expected: true },
        { args: ['aabcc', 'dbbca', 'aadbbbaccc'], expected: false },
        { args: ['', '', ''], expected: true, note: 'all empty' },
        { args: ['a', '', 'a'], expected: true, note: 'one string empty' },
        { args: ['ab', 'cd', 'acbd'], expected: true },
        { args: ['ab', 'cd', 'abdc'], expected: false, note: 'd comes before c, which breaks s2 order' },
        { args: ['a', 'b', 'ba'], expected: true },
      ],
      hints: [
        'Let dp[i][j] say whether the first i letters of s1 and the first j letters of s2 can make the first i + j letters of s3.',
        'The next letter of s3 came from s1 (if dp[i-1][j] was true and the letters match) or from s2 (if dp[i][j-1] was true and the letters match). Check the lengths first.',
      ],
      solution: {
        js: String.raw`function isInterleave(s1, s2, s3) {
  if (s1.length + s2.length !== s3.length) return false
  const m = s1.length
  const n = s2.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false))
  dp[0][0] = true
  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      if (i > 0 && dp[i - 1][j] && s1[i - 1] === s3[i + j - 1]) dp[i][j] = true
      if (j > 0 && dp[i][j - 1] && s2[j - 1] === s3[i + j - 1]) dp[i][j] = true
    }
  }
  return dp[m][n]
}`,
        py: String.raw`def isInterleave(s1, s2, s3):
    if len(s1) + len(s2) != len(s3):
        return False
    m, n = len(s1), len(s2)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for i in range(m + 1):
        for j in range(n + 1):
            k = i + j - 1
            if i > 0 and dp[i - 1][j] and s1[i - 1] == s3[k]:
                dp[i][j] = True
            if j > 0 and dp[i][j - 1] and s2[j - 1] == s3[k]:
                dp[i][j] = True
    return dp[m][n]`,
      },
      explanation: 'The cell (i, j) asks whether the first i + j letters of s3 can be built from the first i letters of s1 and the first j letters of s2. Its last letter of s3 must come from s1 or from s2. Taking it from s1 needs the cell above to be reachable and the letters to match; taking it from s2 needs the cell to the left. The length check up front rules out strings of the wrong total length, which also keeps every index into s3 in range.',
      complexity: { time: 'O(m × n)', space: 'O(m × n)' },
    },
    {
      id: 'maximal-square',
      title: 'Maximal Square',
      difficulty: 'medium',
      pattern: 'Square ending here',
      source: { site: 'LeetCode', slug: 'maximal-square' },
      lists: ['neetcode150', 'top150'],
      statement: 'Given an `m x n` matrix of the strings `"0"` and `"1"`, find the largest square made only of `"1"` cells. Return its area.\n\n**Example:** `matrix = [["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]]` returns `4`: a 2 by 2 square.\n\n**Constraints:** `1 <= m, n <= 300`.',
      fn: 'maximalSquare',
      params: [{ name: 'matrix', type: 'string[][]' }],
      returns: 'number',
      tests: [
        { args: [[['1', '0', '1', '0', '0'], ['1', '0', '1', '1', '1'], ['1', '1', '1', '1', '1'], ['1', '0', '0', '1', '0']]], expected: 4 },
        { args: [[['0', '1'], ['1', '0']]], expected: 1 },
        { args: [[['0']]], expected: 0 },
        { args: [[['1']]], expected: 1 },
        { args: [[['1', '1'], ['1', '1']]], expected: 4 },
        { args: [[['1', '1', '1'], ['1', '1', '1'], ['1', '1', '1']]], expected: 9 },
      ],
      hints: [
        'Let dp[i][j] be the side of the largest all-1 square whose bottom-right corner is at (i, j).',
        'If the cell is 1, dp = 1 + min(above, left, above-left). The square is limited by its weakest neighbour.',
      ],
      solution: {
        js: String.raw`function maximalSquare(matrix) {
  const m = matrix.length
  const n = matrix[0].length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  let side = 0
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (matrix[i - 1][j - 1] === '1') {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
        side = Math.max(side, dp[i][j])
      }
    }
  }
  return side * side
}`,
        py: String.raw`def maximalSquare(matrix):
    m, n = len(matrix), len(matrix[0])
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    side = 0
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if matrix[i - 1][j - 1] == '1':
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
                side = max(side, dp[i][j])
    return side * side`,
      },
      explanation: 'A square with its bottom-right corner at (i, j) of side k needs the three cells above, to the left and diagonally up-left to be bottom-right corners of squares of side k - 1. So the largest side at (i, j) is one more than the smallest of those three. A zero cell cannot end any square, so its entry stays 0. The answer is the largest side seen, squared.',
      complexity: { time: 'O(m × n)', space: 'O(m × n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Best Time to Buy and Sell Stock with Cooldown', slug: 'best-time-to-buy-and-sell-stock-with-cooldown', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Longest Increasing Path in a Matrix', slug: 'longest-increasing-path-in-a-matrix', difficulty: 'hard', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Distinct Subsequences', slug: 'distinct-subsequences', difficulty: 'hard', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Unique Paths II', slug: 'unique-paths-ii', difficulty: 'medium', lists: ['top150'] },
    { site: 'LeetCode', title: 'Triangle', slug: 'triangle', difficulty: 'medium', lists: ['top150'] },
    { site: 'LeetCode', title: 'Longest Palindromic Subsequence', slug: 'longest-palindromic-subsequence', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Delete Operation for Two Strings', slug: 'delete-operation-for-two-strings', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum ASCII Delete Sum for Two Strings', slug: 'minimum-ascii-delete-sum-for-two-strings', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum Length of Repeated Subarray', slug: 'maximum-length-of-repeated-subarray', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Shortest Common Supersequence', slug: 'shortest-common-supersequence', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Ones and Zeroes', slug: 'ones-and-zeroes', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Count Square Submatrices with All Ones', slug: 'count-square-submatrices-with-all-ones', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Dungeon Game', slug: 'dungeon-game', difficulty: 'hard' },
    { site: 'HackerRank', title: 'Knapsack', slug: 'unbounded-knapsack', difficulty: 'medium', lists: ['hackerrank-kit'] },
  ],
  quiz: [
    { q: 'What is the first thing to decide for a 2D DP table?', options: ['The size of the table', 'What one cell means, in words', 'The loop direction', 'Whether to use recursion'], answer: 1, explain: 'Once the state is clear, the recurrence and base cases follow from it.' },
    { q: 'In a grid where you move only right or down, how many paths reach cell (i, j)?', options: ['i times j', 'The paths from above plus the paths from the left', 'Always 2', 'The Manhattan distance'], answer: 1, explain: 'The last move into the cell is either down or right, and those groups of paths do not overlap.' },
    { q: 'Why must 0/1 knapsack loop capacity from high to low?', options: ['Arrays are read backwards in JavaScript', 'So best[c - weight] still holds the value from before this item, so it is not used twice', 'To sort the values', 'It makes the table smaller'], answer: 1, explain: 'Going down keeps the earlier row intact, which is what prevents reusing the same item.' },
    { q: 'In Coin Change II, the amounts loop goes upward. What does that allow?', options: ['Counting order-sensitive sequences', 'Reusing the same coin any number of times', 'Skipping the base case', 'Making the table negative'], answer: 1, explain: 'Upward order lets ways[a - coin] already include the current coin, which is the unbounded case.' },
    { q: 'Edit Distance: when the current letters differ, which three cells does the answer depend on?', options: ['Only the cell to the left', 'The diagonal (replace), the cell above (delete) and the cell to the left (insert)', 'The first row and column only', 'The whole row'], answer: 1, explain: 'Each of the three neighbours matches one of the three edit operations.' },
    { q: 'Why does new Array(n).fill([]) break a 2D table?', options: ['It makes the rows too short', 'Every row is the same array object, so writing one row changes them all', 'fill only accepts numbers', 'Arrays cannot hold arrays'], answer: 1, explain: 'Build rows with Array.from so each one is a separate array.' },
  ],
}
