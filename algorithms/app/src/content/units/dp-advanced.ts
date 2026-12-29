import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'dp-advanced',
  title: 'Advanced DP',
  phase: 5,
  icon: 'layers',
  prereqs: ['dp-2d', 'binary-trees', 'binary-search'],
  summary: 'Apply DP to trees, to intervals of an array, to subsets of a small set, and to string matching with wildcards.',
  why: 'Interval DP, tree DP and bitmask DP look hard only because the state is not obvious. Once you can name the state, the same fill-a-table routine works. These ideas return in graph and string problems later in the course.',
  outcomes: [
    'Define a DP state over a tree node (take or skip) and combine child answers bottom-up.',
    'Solve an interval DP by trying the last item to be removed, and explain why that choice makes the sub-problems independent.',
    'Use a bitmask to represent a set of visited items and state the cost of a bitmask DP as 2ⁿ times n.',
    'Write a two-string matching DP with a clear base row and column for empty patterns.',
  ],
  signals: [
    '"Adjacent nodes cannot both be chosen" on a tree: DP over each node with two values, take or skip.',
    '"Merge or burst items in some order, the cost depends on neighbours": interval DP over [left, right].',
    '"Visit every item once, n is at most about 20": bitmask DP over the set of visited items.',
    '"Split into k groups with equal sum, n is small": backtracking with pruning, or bitmask DP.',
    '"Match a pattern with wildcards or repetition": a 2D table over prefixes of both strings.',
  ],
  terms: [
    { term: 'Interval DP', tr: 'Aralık DP', meaning: 'A DP whose state is a range [l, r] of the input. The answer for a range is built from answers for smaller ranges inside it.' },
    { term: 'Tree DP', tr: 'Ağaç DP', meaning: 'DP over a tree. Each node returns a small summary of its subtree, usually one value for each choice made at the node.' },
    { term: 'Bitmask', tr: 'Bit maskesi', meaning: 'An integer whose bits mark which items are in a set. Bit i set means item i is included.' },
    { term: 'Bitmask DP', tr: 'Bit maskesi DP', meaning: 'DP where the state includes a bitmask of the items already used. With n items there are 2ⁿ states.' },
    { term: 'Hamiltonian path', tr: 'Hamilton yolu', meaning: 'A path that visits every vertex of a graph exactly once. Finding the shortest one is the travelling salesman problem in path form.' },
    { term: 'Patience sorting', tr: 'Sabır sıralaması', meaning: 'A way to find the length of the longest increasing subsequence in O(n log n). It keeps the smallest tail value for each length.' },
    { term: 'Wildcard', tr: 'Joker karakter', meaning: 'A symbol that matches more than one possible character. In this unit ? matches one character and * matches any run of characters.' },
    { term: 'Sub-problem independence', tr: 'Alt problem bağımsızlığı', meaning: 'The answer for a sub-problem does not depend on what happens outside it. Interval DP relies on this to reuse table entries.' },
  ],
  template: {
    title: 'Interval DP over [l, r]',
    js: String.raw`function solve(a) {
  const n = a.length
  const dp = Array.from({ length: n }, () => new Array(n).fill(0))
  for (let len = 2; len < n; len++) {         // ranges by growing length
    for (let l = 0; l + len < n; l++) {
      const r = l + len
      for (let k = l + 1; k < r; k++) {         // k is the last item in (l, r) to take
        dp[l][r] = Math.max(dp[l][r], dp[l][k] + dp[k][r] + cost(l, k, r))
      }
    }
  }
  return dp[0][n - 1]
}`,
    py: String.raw`def solve(a):
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):                 # ranges by growing length
        for l in range(n - length):
            r = l + length
            for k in range(l + 1, r):          # k is the last item in (l, r) to take
                dp[l][r] = max(dp[l][r], dp[l][k] + dp[k][r] + cost(l, k, r))
    return dp[0][n - 1]`,
  },
  complexity: [
    { op: 'House Robber III (tree DP)', time: 'O(n)', space: 'O(h) for the recursion, h is the tree height' },
    { op: 'LIS count with O(n²) DP', time: 'O(n²)', space: 'O(n)' },
    { op: 'Interval DP over n items', time: 'O(n³)', space: 'O(n²)' },
    { op: 'Bitmask DP over n items (visit sets)', time: 'O(2ⁿ · n²)', space: 'O(2ⁿ · n)' },
    { op: 'Wildcard or regex matching, text m, pattern n', time: 'O(m · n)', space: 'O(m · n), or O(n) with rolling rows' },
  ],
  resources: [
    { kind: 'article', title: 'Dynamic programming cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/', source: 'Tech Interview Handbook', why: 'Short checklist of DP states and the usual problem families, including interval and tree DP.', minutes: 12 },
    { kind: 'video', title: 'Dynamic Programming - Learn to Solve Algorithmic Problems & Coding Challenges', url: 'https://www.youtube.com/watch?v=oBt53YbR9Kk', source: 'freeCodeCamp', why: 'A long course that builds DP from recursion to tables, with interval and bitmask examples.', minutes: 300 },
    { kind: 'docs', title: 'bisect', url: 'https://docs.python.org/3/library/bisect.html', source: 'Python docs', why: 'bisect_left is the O(log n) search used in the patience-sorting LIS solution.', minutes: 8 },
    { kind: 'interactive', title: 'VisuAlgo', url: 'https://visualgo.net/en', source: 'VisuAlgo', why: 'Interactive visual lessons on recursion and table-based algorithms; use the search to find the sorting and DP pages.', minutes: 15 },
    { kind: 'article', title: 'Roadmap of problems by pattern', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Grouped practice list. Work the advanced DP section after the 2D DP problems.', minutes: 5 },
  ],
  problems: [
    {
      id: 'house-robber-iii',
      title: 'House Robber III',
      difficulty: 'medium',
      pattern: 'Tree DP: take or skip',
      source: { site: 'LeetCode', slug: 'house-robber-iii' },
      statement: 'A thief robs a binary tree of houses. Two directly linked houses (a parent and a child) cannot both be robbed, or the alarm sounds. Given the `root` of the tree, return the largest total value the thief can rob.\n\nThe tree is given as a level-order array, with `null` for missing children.\n\n**Example:** `root = [3,2,3,null,3,null,1]` returns `7`: rob the root value 3, the bottom 3 and the 1.\n\n**Constraints:** the number of nodes is between 1 and 10⁴, and values are non-negative.',
      fn: 'rob',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'number',
      tests: [
        { args: [[3, 2, 3, null, 3, null, 1]], expected: 7, note: 'example' },
        { args: [[3, 4, 5, 1, 3, null, 1]], expected: 9 },
        { args: [[]], expected: 0, note: 'empty tree' },
        { args: [[5]], expected: 5, note: 'single node' },
        { args: [[2, 1, 3, null, 4]], expected: 7, note: 'take the right 3 and the 4, skip the 1 and 2' },
        { args: [[1, 2, null, 3, null, 4]], expected: 6, note: 'a chain of four: take 2 and 4 or 1 and 3, the best is 2 and 4' },
        { args: [[10, 5, 15, 1, 8, null, 7]], expected: 26, note: 'take the root with the leaves below the children' },
      ],
      hints: [
        'For one node, the choices are: rob it (then you cannot rob its children), or skip it (then the children are free).',
        'Return two numbers from every subtree: the best if this node is robbed, and the best if it is skipped.',
        'Combine: robbed = value + skipped left + skipped right; skipped = best of each child, whatever it is.',
      ],
      solution: {
        js: String.raw`function rob(root) {
  const go = (node) => {
    if (!node) return [0, 0]
    const [leftTake, leftSkip] = go(node.left)
    const [rightTake, rightSkip] = go(node.right)
    const take = node.val + leftSkip + rightSkip
    const skip = Math.max(leftTake, leftSkip) + Math.max(rightTake, rightSkip)
    return [take, skip]
  }
  const [take, skip] = go(root)
  return Math.max(take, skip)
}`,
        py: String.raw`def rob(root):
    def go(node):
        if node is None:
            return (0, 0)
        left_take, left_skip = go(node.left)
        right_take, right_skip = go(node.right)
        take = node.val + left_skip + right_skip
        skip = max(left_take, left_skip) + max(right_take, right_skip)
        return (take, skip)
    take, skip = go(root)
    return max(take, skip)`,
      },
      explanation: 'The state of a node is a pair: the best total in its subtree when the node is robbed, and when it is skipped. A robbed node forces both children to be skipped. A skipped node lets each child be taken or skipped, whichever is better. Post-order recursion gives both children\'s pairs before the parent needs them, so one pass visits each node once. The answer is the better of the root pair.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
    {
      id: 'number-of-longest-increasing-subsequence',
      title: 'Number of Longest Increasing Subsequence',
      difficulty: 'medium',
      pattern: 'DP with a count per state',
      source: { site: 'LeetCode', slug: 'number-of-longest-increasing-subsequence' },
      statement: 'Given an integer array `nums`, return the number of longest strictly increasing subsequences. A subsequence keeps the original order but may skip items.\n\n**Example:** `nums = [1,3,5,4,7]` returns `2`: the longest length is 4, and it is reached by `[1,3,5,7]` and `[1,3,4,7]`.\n\n**Constraints:** `1 <= nums.length <= 2000`.',
      fn: 'findNumberOfLIS',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 3, 5, 4, 7]], expected: 2, note: 'example' },
        { args: [[2, 2, 2, 2, 2]], expected: 5, note: 'equal values: every single item is a longest subsequence' },
        { args: [[1]], expected: 1, note: 'single item' },
        { args: [[1, 2, 3, 4]], expected: 1, note: 'already sorted: one subsequence' },
        { args: [[3, 2, 1]], expected: 3, note: 'decreasing: each item alone' },
        { args: [[1, 2, 4, 3, 5, 4, 7, 2]], expected: 3 },
        { args: [[-2, -1, 0, -1, 1]], expected: 1, note: 'negatives and a repeated value' },
        { args: [[1, 2, 3, 1, 2, 3, 1, 2, 3]], expected: 10, note: 'every 1, then 2, then 3 in order' },
      ],
      hints: [
        'For each index keep two numbers: the length of the longest increasing subsequence ending there, and how many such subsequences exist.',
        'When item j can come before item i (smaller value), either it makes a new longer length or it ties the current length and adds its count.',
        'At the end, find the largest length and add the counts of every index that reaches it.',
      ],
      solution: {
        js: String.raw`function findNumberOfLIS(nums) {
  const n = nums.length
  const len = new Array(n).fill(1)
  const cnt = new Array(n).fill(1)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] >= nums[i]) continue
      if (len[j] + 1 > len[i]) {
        len[i] = len[j] + 1
        cnt[i] = cnt[j]
      } else if (len[j] + 1 === len[i]) {
        cnt[i] += cnt[j]
      }
    }
  }
  const longest = Math.max(...len)
  let total = 0
  for (let i = 0; i < n; i++) if (len[i] === longest) total += cnt[i]
  return total
}`,
        py: String.raw`def findNumberOfLIS(nums):
    n = len(nums)
    length = [1] * n
    count = [1] * n
    for i in range(n):
        for j in range(i):
            if nums[j] >= nums[i]:
                continue
            if length[j] + 1 > length[i]:
                length[i] = length[j] + 1
                count[i] = count[j]
            elif length[j] + 1 == length[i]:
                count[i] += count[j]
    longest = max(length)
    return sum(count[i] for i in range(n) if length[i] == longest)`,
      },
      explanation: 'The usual LIS table stores only lengths. Here each index also stores how many subsequences reach that length. Ties are the key: when a predecessor gives the same length as the best so far, its count is added, because each of its subsequences extends into a new one. Strictly increasing means equal values never link, which is why the test with all 2s gives 5. The O(n²) table is simple to get right in an interview; the O(n log n) method does not keep counts this simply.',
      complexity: { time: 'O(n²)', space: 'O(n)' },
    },
    {
      id: 'russian-doll-envelopes',
      title: 'Russian Doll Envelopes',
      difficulty: 'hard',
      pattern: 'LIS in two dimensions',
      source: { site: 'LeetCode', slug: 'russian-doll-envelopes' },
      statement: 'You have envelopes described by `envelopes[i] = [w, h]`. One envelope fits inside another only if both its width and its height are strictly smaller. Return the maximum number of envelopes you can nest, one inside the next.\n\n**Example:** `envelopes = [[5,4],[6,4],[6,7],[2,3]]` returns `3`: `[2,3]` in `[5,4]` in `[6,7]`.\n\n**Constraints:** `0 <= envelopes.length <= 10⁵`, and each side is between 1 and 10⁵.',
      fn: 'maxEnvelopes',
      params: [{ name: 'envelopes', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[5, 4], [6, 4], [6, 7], [2, 3]]], expected: 3, note: 'example' },
        { args: [[[1, 1], [1, 1], [1, 1]]], expected: 1, note: 'equal envelopes cannot nest' },
        { args: [[]], expected: 0, note: 'no envelopes' },
        { args: [[[1, 3]]], expected: 1, note: 'single envelope' },
        { args: [[[4, 5], [4, 6], [6, 7], [2, 3], [1, 1]]], expected: 4 },
        { args: [[[2, 100], [3, 200], [4, 300], [5, 500], [5, 400], [5, 250], [6, 370], [6, 360], [7, 380]]], expected: 5, note: 'same width: only one of them can be in the chain' },
      ],
      hints: [
        'Sort by width first, so you only need to find a chain that is increasing in height.',
        'Two envelopes with the same width must not be chained. Sort equal widths by height in descending order so they cannot both join one increasing chain.',
        'Then the problem is the longest strictly increasing subsequence of heights, which you can solve with binary search on a list of tails.',
      ],
      solution: {
        js: String.raw`function maxEnvelopes(envelopes) {
  const sorted = [...envelopes].sort((a, b) => a[0] - b[0] || b[1] - a[1])
  const tails = []
  for (const [, h] of sorted) {
    let lo = 0
    let hi = tails.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (tails[mid] < h) lo = mid + 1
      else hi = mid
    }
    tails[lo] = h
  }
  return tails.length
}`,
        py: String.raw`def maxEnvelopes(envelopes):
    tails = []
    for _, h in sorted(envelopes, key=lambda e: (e[0], -e[1])):
        i = bisect_left(tails, h)
        if i == len(tails):
            tails.append(h)
        else:
            tails[i] = h
    return len(tails)`,
      },
      explanation: 'After sorting by width (ascending) and height (descending), any chain in the list has strictly increasing widths only if we pick at most one envelope per width. Descending heights for equal widths make the heights of one width group decrease, so the strictly increasing search on heights cannot take two of them. The tails list keeps the smallest possible last height for every chain length, and bisect finds where a new height fits. The length of the list is the answer.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'partition-to-k-equal-sum-subsets',
      title: 'Partition to K Equal Sum Subsets',
      difficulty: 'medium',
      pattern: 'Backtracking with bucket pruning',
      source: { site: 'LeetCode', slug: 'partition-to-k-equal-sum-subsets' },
      statement: 'Given an integer array `nums` and an integer `k`, return `true` if the numbers can be split into `k` non-empty groups whose sums are all equal. Each number must go in exactly one group.\n\n**Example:** `nums = [4,3,2,3,5,2,1], k = 4` returns `true`: the groups are `[5]`, `[1,4]`, `[2,3]` and `[2,3]`.\n\n**Constraints:** `1 <= k <= nums.length <= 16`, and every value is between 1 and 10⁴.',
      fn: 'canPartitionKSubsets',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [[4, 3, 2, 3, 5, 2, 1], 4], expected: true, note: 'example' },
        { args: [[1, 2, 3, 4], 3], expected: false, note: 'total 10 does not split into 3 equal parts' },
        { args: [[1, 1, 1, 1, 2, 2, 2, 2], 4], expected: true, note: 'four groups of one 1 and one 2' },
        { args: [[1], 1], expected: true, note: 'one group' },
        { args: [[5, 5, 5, 5], 2], expected: true },
        { args: [[1, 2, 3, 5], 2], expected: false, note: 'total 11 is odd' },
        { args: [[3, 3, 3, 3, 4], 2], expected: false, note: 'target 8 cannot be made from 3s and one 4' },
        { args: [[1, 2], 3], expected: false, note: 'more groups than items' },
      ],
      hints: [
        'The target for each group is total / k. If the total does not divide by k, stop at once.',
        'Place numbers one at a time, largest first. For each number, try every group that still has room for it.',
        'Two groups with the same current sum are interchangeable, so you only need to try the first of them.',
      ],
      solution: {
        js: String.raw`function canPartitionKSubsets(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0)
  if (total % k !== 0) return false
  const target = total / k
  const sorted = [...nums].sort((a, b) => b - a)
  if (sorted[0] > target) return false
  const sums = new Array(k).fill(0)
  const place = (i) => {
    if (i === sorted.length) return true
    for (let b = 0; b < k; b++) {
      if (sums[b] + sorted[i] > target) continue
      if (b > 0 && sums[b] === sums[b - 1]) continue
      sums[b] += sorted[i]
      if (place(i + 1)) return true
      sums[b] -= sorted[i]
    }
    return false
  }
  return place(0)
}`,
        py: String.raw`def canPartitionKSubsets(nums, k):
    total = sum(nums)
    if total % k != 0:
        return False
    target = total // k
    arr = sorted(nums, reverse=True)
    if arr[0] > target:
        return False
    sums = [0] * k

    def place(i):
        if i == len(arr):
            return True
        for b in range(k):
            if sums[b] + arr[i] > target:
                continue
            if b > 0 and sums[b] == sums[b - 1]:
                continue
            sums[b] += arr[i]
            if place(i + 1):
                return True
            sums[b] -= arr[i]
        return False

    return place(0)`,
      },
      explanation: 'This is backtracking, not a table, but it belongs in advanced DP because the state is a bucket sum vector. Placing the largest numbers first makes failures show up early. The skip rule removes duplicate work: if bucket b and bucket b-1 hold the same sum, they lead to identical states, so trying b-1 is enough. Without pruning the search can take exponential time, but with 16 numbers and these prunes it finishes quickly in practice. A bitmask DP over the used items is the guaranteed alternative with 2ⁿ states.',
      complexity: { time: 'O(k · 2ⁿ) in the worst case, far less with pruning', space: 'O(n + k)' },
    },
    {
      id: 'shortest-hamiltonian-path',
      title: 'Shortest Hamiltonian Path',
      difficulty: 'hard',
      pattern: 'Bitmask DP over visited sets',
      source: { site: 'Classic' },
      statement: 'There are `n` cities, numbered 0 to n-1. `dist[i][j]` is the distance from city i to city j, and the distances are symmetric. Find the shortest length of a route that visits every city exactly once. The route does not have to return to its start, and it can start anywhere.\n\nThis is the travelling salesman problem with an open path. It is not the LeetCode version, which is about a graph of words.\n\n**Example:** with `n = 3` and `dist = [[0,1,2],[1,0,3],[2,3,0]]`, the best route is `2 -> 0 -> 1` with length 3.\n\n**Constraints:** `1 <= n <= 12`.',
      fn: 'shortestHamiltonianPath',
      params: [{ name: 'n', type: 'number' }, { name: 'dist', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [3, [[0, 1, 2], [1, 0, 3], [2, 3, 0]]], expected: 3, note: 'example' },
        { args: [1, [[0]]], expected: 0, note: 'one city, nothing to travel' },
        { args: [2, [[0, 7], [7, 0]]], expected: 7, note: 'two cities' },
        { args: [4, [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]], expected: 50, note: 'the best open path is 2, 0, 1, 3' },
        { args: [4, [[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]], expected: 3, note: 'all distances equal: three steps' },
        { args: [3, [[0, 1, 100], [1, 0, 1], [100, 1, 0]]], expected: 2, note: 'the far edge is never used' },
      ],
      hints: [
        'Trying every order costs n!. Notice that the cost of the rest of the route only depends on which cities are done and which one you are standing in.',
        'State: dp[mask][last] is the shortest route that has visited exactly the cities in mask and ends at last.',
        'Start with dp[1 << i][i] = 0 for every city. Extend each state by one unvisited city. The answer is the minimum over last of dp[full][last].',
      ],
      solution: {
        js: String.raw`function shortestHamiltonianPath(n, dist) {
  const full = (1 << n) - 1
  const dp = Array.from({ length: 1 << n }, () => new Array(n).fill(Infinity))
  for (let i = 0; i < n; i++) dp[1 << i][i] = 0
  for (let mask = 1; mask <= full; mask++) {
    for (let last = 0; last < n; last++) {
      const cur = dp[mask][last]
      if (cur === Infinity) continue
      for (let next = 0; next < n; next++) {
        if (mask & (1 << next)) continue
        const nm = mask | (1 << next)
        const cand = cur + dist[last][next]
        if (cand < dp[nm][next]) dp[nm][next] = cand
      }
    }
  }
  return Math.min(...dp[full])
}`,
        py: String.raw`def shortestHamiltonianPath(n, dist):
    full = (1 << n) - 1
    INF = float('inf')
    dp = [[INF] * n for _ in range(1 << n)]
    for i in range(n):
        dp[1 << i][i] = 0
    for mask in range(1, full + 1):
        for last in range(n):
            cur = dp[mask][last]
            if cur == INF:
                continue
            for nxt in range(n):
                if mask & (1 << nxt):
                    continue
                nm = mask | (1 << nxt)
                cand = cur + dist[last][nxt]
                if cand < dp[nm][nxt]:
                    dp[nm][nxt] = cand
    return min(dp[full])`,
      },
      explanation: 'A bitmask is a compact set: bit i is 1 when city i is already on the route. The state (mask, last) is enough, because the future cost depends only on the set of visited cities and the current city. Masks are processed in increasing numeric order, which is safe because adding a bit always makes the mask bigger. There are 2ⁿ masks, n end cities, and n next cities, so the time is O(2ⁿ · n²). With n = 12 that is about 600,000 steps, which is fine. Beyond about 20 cities even this is too slow, and heuristics take over.',
      complexity: { time: 'O(2ⁿ · n²)', space: 'O(2ⁿ · n)' },
    },
    {
      id: 'minimum-cost-to-cut-a-stick',
      title: 'Minimum Cost to Cut a Stick',
      difficulty: 'hard',
      pattern: 'Interval DP on cut positions',
      source: { site: 'LeetCode', slug: 'minimum-cost-to-cut-a-stick' },
      statement: 'A wooden stick has length `n` and is marked at positions `cuts`, measured from one end (each position is between 1 and n-1). You must make every cut. The cost of one cut equals the length of the piece it cuts. You may choose the order of the cuts.\n\nReturn the minimum total cost.\n\n**Example:** `n = 7, cuts = [1,3,4,5]` returns `16`.\n\n**Constraints:** `2 <= n <= 10⁶`, `1 <= cuts.length <= 100`, the cuts are distinct.',
      fn: 'minCost',
      params: [{ name: 'n', type: 'number' }, { name: 'cuts', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [7, [1, 3, 4, 5]], expected: 16, note: 'example' },
        { args: [9, [5, 6, 1, 4, 2]], expected: 22, note: 'cuts given unsorted' },
        { args: [10, [3]], expected: 10, note: 'one cut costs the whole stick' },
        { args: [3, [2, 1]], expected: 5, note: 'two cuts in either order cost 3 + 2' },
        { args: [6, [1, 2, 3, 4, 5]], expected: 16, note: 'cut every unit: the best is a balanced split' },
      ],
      hints: [
        'Add the two ends 0 and n to the cut list and sort it. Now a piece is always the interval between two positions.',
        'Let dp[i][j] be the minimum cost to cut the piece between positions i and j. Choosing cut k inside it costs the piece length plus the two sub-pieces.',
        'Fill the table by growing interval length, the same way as matrix-chain DP.',
      ],
      solution: {
        js: String.raw`function minCost(n, cuts) {
  const pos = [0, ...[...cuts].sort((a, b) => a - b), n]
  const m = pos.length
  const dp = Array.from({ length: m }, () => new Array(m).fill(0))
  for (let len = 2; len < m; len++) {
    for (let i = 0; i + len < m; i++) {
      const j = i + len
      let best = Infinity
      for (let k = i + 1; k < j; k++) best = Math.min(best, dp[i][k] + dp[k][j])
      dp[i][j] = best + pos[j] - pos[i]
    }
  }
  return dp[0][m - 1]
}`,
        py: String.raw`def minCost(n, cuts):
    pos = [0] + sorted(cuts) + [n]
    m = len(pos)
    dp = [[0] * m for _ in range(m)]
    for length in range(2, m):
        for i in range(m - length):
            j = i + length
            best = min(dp[i][k] + dp[k][j] for k in range(i + 1, j))
            dp[i][j] = best + pos[j] - pos[i]
    return dp[0][m - 1]`,
      },
      explanation: 'Think of the last cut made inside a piece. Its cost is the piece length, and the two resulting pieces are independent, so their costs simply add. Trying every inner cut as the first one would be wrong in general, because the order of the cuts is free and the DP covers all orders through the choice of the cut that splits each interval. Adding 0 and n removes the boundary cases: each interval has two fixed ends. The answer is dp[0][last].',
      complexity: { time: 'O(c³), c is the number of cuts', space: 'O(c²)' },
    },
    {
      id: 'burst-balloons',
      title: 'Burst Balloons',
      difficulty: 'hard',
      pattern: 'Interval DP: think about the last balloon',
      source: { site: 'LeetCode', slug: 'burst-balloons' },
      statement: 'You have `n` balloons, each painted with a number in the array `nums`. Bursting balloon `i` gives `nums[left] * nums[i] * nums[right]` coins, where `left` and `right` are the balloons next to it that are still there at that moment. Treat a missing neighbour as a balloon with the value 1.\n\nBurst every balloon in some order. Return the maximum coins you can collect.\n\n**Example:** `nums = [3,1,5,8]` returns `167`.\n\n**Constraints:** `1 <= n <= 300`, and every value is between 0 and 100.',
      fn: 'maxCoins',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[3, 1, 5, 8]], expected: 167, note: 'example' },
        { args: [[1, 5]], expected: 10, note: 'burst 1 first, then 5' },
        { args: [[3]], expected: 3, note: 'one balloon' },
        { args: [[1, 1, 1]], expected: 3, note: 'every value is 1' },
        { args: [[0, 1, 0]], expected: 1, note: 'burst both zeros first (0 coins each), then the 1 sees two walls' },
        { args: [[2, 4]], expected: 12 },
        { args: [[1, 2, 3]], expected: 12, note: 'burst 2 first, then 1, then 3' },
      ],
      hints: [
        'Work out the problem backwards: which balloon is burst last in a range? Its neighbours are then the two walls, and everything else is already gone.',
        'Pad the array with a 1 on each side. Let dp[l][r] be the most coins from bursting everything strictly between walls l and r.',
        'For each k between l and r, the balloon k bursts last: dp[l][k] + dp[k][r] + nums[l] * nums[k] * nums[r].',
      ],
      solution: {
        js: String.raw`function maxCoins(nums) {
  const a = [1, ...nums, 1]
  const n = a.length
  const dp = Array.from({ length: n }, () => new Array(n).fill(0))
  for (let len = 2; len < n; len++) {
    for (let l = 0; l + len < n; l++) {
      const r = l + len
      for (let k = l + 1; k < r; k++) {
        const coins = a[l] * a[k] * a[r] + dp[l][k] + dp[k][r]
        if (coins > dp[l][r]) dp[l][r] = coins
      }
    }
  }
  return dp[0][n - 1]
}`,
        py: String.raw`def maxCoins(nums):
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):
        for l in range(n - length):
            r = l + length
            for k in range(l + 1, r):
                coins = a[l] * a[k] * a[r] + dp[l][k] + dp[k][r]
                dp[l][r] = max(dp[l][r], coins)
    return dp[0][n - 1]`,
      },
      explanation: 'Choosing the first balloon to burst is hard, because it changes the neighbours of every other balloon. Choosing the last one is easy: when it bursts, both of its neighbours are the walls, so its coin value is fixed. Everything inside the range was burst before, and the two sides are independent sub-problems. That is why the recurrence takes the max over the last balloon k. The padding with 1 makes the walls uniform, so the edge balloons need no special case. Writing out a small example by hand, such as [1, 2, 3], is the best way to see it.',
      complexity: { time: 'O(n³)', space: 'O(n²)' },
    },
    {
      id: 'wildcard-matching',
      title: 'Wildcard Matching',
      difficulty: 'hard',
      pattern: 'String DP with a star',
      source: { site: 'LeetCode', slug: 'wildcard-matching' },
      statement: 'Given a string `s` and a pattern `p`, decide whether the whole of `s` matches the whole of `p`. The pattern may contain two special characters:\n\n- `?` matches exactly one character.\n- `*` matches any sequence of characters, including the empty sequence.\n\n**Example:** `s = "adceb", p = "*a*b"` returns `true`.\n\n**Constraints:** `s` and `p` contain lowercase letters, and `p` may also contain `?` and `*`. Both may be empty.',
      fn: 'isMatch',
      params: [{ name: 's', type: 'string' }, { name: 'p', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['aa', 'a'], expected: false },
        { args: ['aa', '*'], expected: true, note: 'star matches everything' },
        { args: ['cb', '?a'], expected: false },
        { args: ['adceb', '*a*b'], expected: true, note: 'example' },
        { args: ['acdcb', 'a*c?b'], expected: false },
        { args: ['', ''], expected: true, note: 'both empty' },
        { args: ['abcdef', 'a*c?e*f'], expected: true },
        { args: ['mississippi', 'm??*ss*?i*pi'], expected: false, note: 'a long string that fails near the end' },
      ],
      hints: [
        'Let dp[i][j] be true when the first i characters of s match the first j characters of p.',
        'A ? or a matching letter moves both i and j back by one. A * can match nothing (dp[i][j-1]) or one more character of s (dp[i-1][j]).',
        'Empty s matches a pattern only if every character of the pattern is a star.',
      ],
      solution: {
        js: String.raw`function isMatch(s, p) {
  const m = s.length
  const n = p.length
  let prev = new Array(n + 1).fill(false)
  prev[0] = true
  for (let j = 1; j <= n; j++) prev[j] = prev[j - 1] && p[j - 1] === '*'
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1).fill(false)
    for (let j = 1; j <= n; j++) {
      const pc = p[j - 1]
      if (pc === '*') cur[j] = cur[j - 1] || prev[j]
      else cur[j] = prev[j - 1] && (pc === '?' || pc === s[i - 1])
    }
    prev = cur
  }
  return prev[n]
}`,
        py: String.raw`def isMatch(s, p):
    m, n = len(s), len(p)
    prev = [False] * (n + 1)
    prev[0] = True
    for j in range(1, n + 1):
        prev[j] = prev[j - 1] and p[j - 1] == "*"
    for i in range(1, m + 1):
        cur = [False] * (n + 1)
        for j in range(1, n + 1):
            pc = p[j - 1]
            if pc == "*":
                cur[j] = cur[j - 1] or prev[j]
            else:
                cur[j] = prev[j - 1] and (pc == "?" or pc == s[i - 1])
        prev = cur
    return prev[n]`,
      },
      explanation: 'Each row of the table depends only on the row above it, so two rows are enough. The star is the only tricky case: either it matches nothing, so we look at the cell to its left, or it swallows one more character of s, so we look at the cell above. Filling the first row first handles the leading stars that can match the empty string. The result is O(m · n) time, and with rolling rows O(n) space.',
      complexity: { time: 'O(m · n)', space: 'O(n) with two rows' },
    },
    {
      id: 'regular-expression-matching',
      title: 'Regular Expression Matching',
      difficulty: 'hard',
      pattern: 'String DP with repetition',
      source: { site: 'LeetCode', slug: 'regular-expression-matching' },
      statement: 'Given a string `s` and a pattern `p`, decide whether the whole of `s` matches the whole of `p`. In the pattern:\n\n- `.` matches any single character.\n- `x*` matches zero or more copies of the character `x` before it.\n\nThe pattern is always valid: every `*` follows a letter or a dot.\n\n**Example:** `s = "aab", p = "c*a*b"` returns `true`: `c*` matches nothing, `a*` matches `aa`, and `b` matches `b`.\n\n**Constraints:** `s` contains lowercase letters only, and `p` contains lowercase letters, `.` and `*`.',
      fn: 'isMatch',
      params: [{ name: 's', type: 'string' }, { name: 'p', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['aa', 'a'], expected: false },
        { args: ['aa', 'a*'], expected: true },
        { args: ['ab', '.*'], expected: true },
        { args: ['aab', 'c*a*b'], expected: true, note: 'example' },
        { args: ['mississippi', 'mis*is*p*.'], expected: false, note: 'the last dot has no character left' },
        { args: ['', 'a*'], expected: true, note: 'star matches nothing' },
        { args: ['abc', '.*c'], expected: true },
        { args: ['ab', 'a.*b.'], expected: false, note: 'the final dot needs a character that is not there' },
      ],
      hints: [
        'Let dp[i][j] be true when the first i characters of s match the first j characters of p.',
        'A normal character or a dot consumes one character from both strings. A star cancels its letter: either use it zero times (look two pattern characters back), or use it once more if the letter matches (look one character back in s).',
        'The empty string matches a pattern only when the star pairs cancel out, so fill the first row from the pattern.',
      ],
      solution: {
        js: String.raw`function isMatch(s, p) {
  const m = s.length
  const n = p.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false))
  dp[0][0] = true
  for (let j = 2; j <= n; j++) dp[0][j] = p[j - 1] === '*' && dp[0][j - 2]
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === '*') {
        dp[i][j] = dp[i][j - 2] || ((p[j - 2] === '.' || p[j - 2] === s[i - 1]) && dp[i - 1][j])
      } else {
        dp[i][j] = (p[j - 1] === '.' || p[j - 1] === s[i - 1]) && dp[i - 1][j - 1]
      }
    }
  }
  return dp[m][n]
}`,
        py: String.raw`def isMatch(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(2, n + 1):
        dp[0][j] = p[j - 1] == "*" and dp[0][j - 2]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                dp[i][j] = dp[i][j - 2] or ((p[j - 2] == "." or p[j - 2] == s[i - 1]) and dp[i - 1][j])
            else:
                dp[i][j] = (p[j - 1] == "." or p[j - 1] == s[i - 1]) and dp[i - 1][j - 1]
    return dp[m][n]`,
      },
      explanation: 'The star is the difference from wildcard matching: it attaches to the character before it, so the pattern c* is a unit of two characters. A star unit either matches zero characters (dp[i][j-2]) or matches one more character of s that equals its letter, and then s moves back one while the pattern stays put (dp[i-1][j]). Because the star can repeat, that second option reads the same row, which is why the recurrence works without any extra loop. Careful with the first row: a pattern like a*b* can match the empty string.',
      complexity: { time: 'O(m · n)', space: 'O(m · n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Binary Tree Cameras', slug: 'binary-tree-cameras', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Jump Game VI', slug: 'jump-game-vi', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Delete and Earn', slug: 'delete-and-earn', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Stone Game', slug: 'stone-game', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Unique Binary Search Trees', slug: 'unique-binary-search-trees', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum Score Triangulation of Polygon', slug: 'minimum-score-triangulation-of-polygon', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Partition Array for Maximum Sum', slug: 'partition-array-for-maximum-sum', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Longest Increasing Subsequence', slug: 'longest-increasing-subsequence', difficulty: 'medium', lists: ['blind75', 'neetcode150'] },
    { site: 'LeetCode', title: 'Edit Distance', slug: 'edit-distance', difficulty: 'medium', lists: ['blind75', 'neetcode150'] },
    { site: 'LeetCode', title: 'Palindrome Partitioning II', slug: 'palindrome-partitioning-ii', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Dungeon Game', slug: 'dungeon-game', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Count Vowels Permutation', slug: 'count-vowels-permutation', difficulty: 'hard' },
  ],
  quiz: [
    { q: 'In House Robber III, why does each node return two values instead of one?', options: ['Trees need two roots', 'One value says the best when the node is robbed, the other when it is skipped, because the choice at the parent depends on both', 'Python needs a tuple', 'To count the leaves'], answer: 1, explain: 'A parent can only use a child if the child was skipped when the parent is robbed. So the parent needs both numbers from each child.' },
    { q: 'In Burst Balloons, why is the balloon burst last used as the split point?', options: ['It is the largest value', 'Its neighbours at that moment are the range walls, so its coin value is fixed and the two sides do not affect each other', 'It is always the first in the array', 'The table is sorted by it'], answer: 1, explain: 'When the last balloon in a range bursts, only the two walls are left next to it. The sub-ranges on each side are then independent.' },
    { q: 'A bitmask DP over 20 cities has how many states, roughly?', options: ['20', '400', 'About 20 million (2²⁰ times 20)', '20 factorial'], answer: 2, explain: 'There are 2²⁰, about 1 million, masks, and n end cities for each, so about 21 million states. That is the reason bitmask DP stops near n = 20.' },
    { q: 'In Russian Doll Envelopes, why sort equal widths by height in descending order?', options: ['It makes the sort stable', 'Two envelopes with the same width must not join one chain, and descending heights stop the strict height search from taking both', 'It removes duplicates', 'It makes the widths increasing'], answer: 1, explain: 'With descending heights inside a width group, a strictly increasing chain of heights can take at most one envelope per width.' },
    { q: 'In regex matching, what does the pattern a* match?', options: ['Exactly one a', 'Zero or more a characters', 'Any character', 'A literal star after a'], answer: 1, explain: 'The star repeats the character before it zero or more times. That is different from the wildcard star in the wildcard problem, which matches any run of characters.' },
    { q: 'In Minimum Cost to Cut a Stick, why add 0 and n to the cut list?', options: ['They are the cheapest cuts', 'Every interval then has two fixed ends, so the boundary cases disappear', 'The DP needs an even count', 'They make the list sorted'], answer: 1, explain: 'The cost of an interval is its length between two positions. Adding the stick ends gives every sub-problem two fixed ends.' },
  ],
}
