import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'backtracking',
  title: 'Backtracking',
  phase: 3,
  icon: 'branch',
  prereqs: ['recursion', 'binary-trees'],
  summary: 'Build an answer one choice at a time, undo the last choice when a branch is finished, and cut off branches that cannot work.',
  why: 'Backtracking is brute force that stops early. It lists every valid answer to puzzles, subsets and arrangements, and it is the same recursion that graph search, topological sort and dynamic programming build on.',
  outcomes: [
    'Explain the choose, explore, undo cycle and why the undo step is required.',
    'Write subsets, permutations and combinations from one shared skeleton.',
    'Prune a branch as soon as it cannot lead to a valid answer, and say how much that saves.',
    'Avoid duplicate answers when the input contains repeated values.',
    'Estimate the output size of a problem (2ⁿ, n!) before writing code.',
  ],
  signals: [
    '"Generate all", "list every", "return all valid": backtracking with choose, explore, undo.',
    '"All subsets" or "power set": decide include or exclude for each item, 2ⁿ answers.',
    '"All orderings" or "arrangements": track which items are used, n! answers.',
    '"Sum to target, numbers may be reused": pass a start index so the path never looks back.',
    '"Find a word in a grid, each cell once": depth-first search that marks a cell and restores it.',
    '"No two queens or pieces may attack each other": keep sets of blocked columns and diagonals.',
  ],
  terms: [
    { term: 'Backtracking', tr: 'Geri izleme', meaning: 'Build a candidate answer one choice at a time. When a branch is finished or cannot succeed, undo its last choice and try the next one.' },
    { term: 'Decision tree', tr: 'Karar ağacı', meaning: 'A tree whose edges are choices and whose nodes are partial answers. Each leaf is a complete answer or a dead end.' },
    { term: 'Path', tr: 'Yol', meaning: 'The choices made so far on the current branch. One shared list is edited in place as you go down and back up.' },
    { term: 'Pruning', tr: 'Budama', meaning: 'Skipping a whole subtree of the decision tree because it is already known to fail. Pruning is what makes backtracking faster than trying everything.' },
    { term: 'Permutation', tr: 'Permütasyon', meaning: 'An ordering of all the items. n distinct items have n! permutations.' },
    { term: 'Combination', tr: 'Kombinasyon', meaning: 'A choice of some items where order does not matter. [1,2] and [2,1] are the same combination.' },
    { term: 'Subset (power set)', tr: 'Alt küme', meaning: 'Any selection of items, including the empty one. n items have 2ⁿ subsets.' },
    { term: 'Duplicate skipping', tr: 'Tekrarı atlama', meaning: 'After sorting, skip a value that equals the one just before it at the same level, so the same answer is not built twice.' },
  ],
  template: {
    title: 'Choose, explore, undo',
    js: String.raw`function solve(items) {
  const out = []
  const path = [] // the choices on the current branch
  function dfs(start) {
    if (isAnswer(path)) {
      out.push([...path]) // copy: path changes after we return
      return
    }
    for (let i = start; i < items.length; i++) {
      if (!isAllowed(items[i], path)) continue // prune
      path.push(items[i]) // choose
      dfs(i + 1) // explore
      path.pop() // undo
    }
  }
  dfs(0)
  return out
}`,
    py: String.raw`def solve(items):
    out = []
    path = []  # the choices on the current branch
    def dfs(start):
        if is_answer(path):
            out.append(path[:])  # copy: path changes after we return
            return
        for i in range(start, len(items)):
            if not is_allowed(items[i], path):  # prune
                continue
            path.append(items[i])  # choose
            dfs(i + 1)  # explore
            path.pop()  # undo
    dfs(0)
    return out`,
  },
  complexity: [
    { op: 'Subsets of n items', time: 'O(n · 2ⁿ)', space: 'O(n) stack, plus the output' },
    { op: 'Permutations of n items', time: 'O(n · n!)', space: 'O(n) stack, plus the output' },
    { op: 'Combinations of k items from n', time: 'O(k · C(n, k))', space: 'O(k) stack' },
    { op: 'Letter combinations of n digits (up to 4 letters each)', time: 'O(n · 4ⁿ)', space: 'O(n)' },
    { op: 'Word search on an m × n grid, word length L', time: 'O(m · n · 4ᴸ)', space: 'O(L) stack' },
    { op: 'N-Queens on an n × n board', time: 'O(n!) upper bound, far less with pruning', space: 'O(n)' },
  ],
  resources: [
    { kind: 'article', title: 'Backtracking Algorithms', url: 'https://www.geeksforgeeks.org/dsa/backtracking-algorithms/', source: 'GeeksforGeeks', why: 'Worked examples of the choose, explore, undo pattern on puzzles similar to the ones in this unit.', minutes: 15 },
    { kind: 'docs', title: 'Array.prototype.pop', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/pop', source: 'MDN', why: 'The undo step is pop(). Read how it removes the last element, because the whole pattern depends on it.', minutes: 5 },
    { kind: 'docs', title: 'itertools: permutations and combinations', url: 'https://docs.python.org/3/library/itertools.html', source: 'Python docs', why: 'Python can generate these for you. Use it to check your hand-written output on a small input.', minutes: 8 },
    { kind: 'course', title: 'NeetCode roadmap (Backtracking section)', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'A graded list of backtracking problems in the order most candidates practise them.', minutes: 5 },
  ],
  problems: [
    {
      id: 'subsets',
      title: 'Subsets',
      difficulty: 'medium',
      pattern: 'Include or exclude',
      source: { site: 'LeetCode', slug: 'subsets' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given an integer array `nums` of distinct values, return every subset (the power set). The answer may be in any order, and a subset may be listed in any order.\n\n**Example:** `nums = [1,2,3]` returns 8 subsets, from `[]` up to `[1,2,3]`.\n\n**Constraints:** `1 <= nums.length <= 10`, all values distinct.',
      fn: 'subsets',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[][]',
      compare: 'unordered-deep',
      tests: [
        { args: [[1, 2, 3]], expected: [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]] },
        { args: [[0]], expected: [[], [0]] },
        { args: [[]], expected: [[]], note: 'empty input has one subset: the empty one' },
        { args: [[-1, 4]], expected: [[], [-1], [4], [-1, 4]], note: 'negative numbers' },
        { args: [[1, 2]], expected: [[], [1], [2], [1, 2]] },
      ],
      hints: [
        'For each number there are two choices: leave it out or put it in. How many leaves does a tree with n such levels have?',
        'Walk the array with an index i. At the end (i equals the length) save a copy of the path. Otherwise recurse twice: once with nums[i] pushed, once without.',
      ],
      solution: {
        js: String.raw`function subsets(nums) {
  const out = []
  const path = []
  function dfs(i) {
    if (i === nums.length) {
      out.push([...path])
      return
    }
    path.push(nums[i])
    dfs(i + 1)
    path.pop()
    dfs(i + 1)
  }
  dfs(0)
  return out
}`,
        py: String.raw`def subsets(nums):
    out = []
    path = []
    def dfs(i):
        if i == len(nums):
            out.append(path[:])
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return out`,
      },
      explanation: 'Each item is a yes/no decision, so the decision tree has n levels and 2ⁿ leaves, one per subset. The recursion takes the "include" branch first, undoes it with pop, then takes the "exclude" branch. Subsets are sets, so the compare mode ignores order inside each subset. An iterative alternative doubles the list for every new number, which gives the same 2ⁿ answers.',
      complexity: { time: 'O(n · 2ⁿ)', space: 'O(n)' },
    },
    {
      id: 'permutations',
      title: 'Permutations',
      difficulty: 'medium',
      pattern: 'Used flags',
      source: { site: 'LeetCode', slug: 'permutations' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given an array `nums` of distinct integers, return all possible permutations. You may return the answer in any order.\n\n**Example:** `nums = [1,2,3]` returns 6 arrays, one for each ordering.\n\n**Constraints:** `1 <= nums.length <= 6`, all values distinct.',
      fn: 'permute',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[][]',
      compare: 'unordered',
      tests: [
        { args: [[1]], expected: [[1]] },
        { args: [[0, 1]], expected: [[0, 1], [1, 0]] },
        { args: [[4, 7]], expected: [[4, 7], [7, 4]], note: 'two items' },
        { args: [[-1, 0, 1]], expected: [[-1, 0, 1], [-1, 1, 0], [0, -1, 1], [0, 1, -1], [1, -1, 0], [1, 0, -1]], note: 'negatives and zero' },
        { args: [[1, 2, 3]], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
      ],
      hints: [
        'At each level you pick any item that is not in the path yet. How many choices are there at depth 0, depth 1, depth 2?',
        'Keep a used flag per index. When the path has as many items as nums, record it. Otherwise loop over all indices, skip the used ones, and undo the flag after the recursive call.',
      ],
      solution: {
        js: String.raw`function permute(nums) {
  const out = []
  const path = []
  const used = new Array(nums.length).fill(false)
  function dfs() {
    if (path.length === nums.length) {
      out.push([...path])
      return
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue
      used[i] = true
      path.push(nums[i])
      dfs()
      path.pop()
      used[i] = false
    }
  }
  dfs()
  return out
}`,
        py: String.raw`def permute(nums):
    out = []
    path = []
    used = [False] * len(nums)
    def dfs():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            dfs()
            path.pop()
            used[i] = False
    dfs()
    return out`,
      },
      explanation: 'Permutations differ from subsets: every item must appear, and order matters, so the loop starts from index 0 every time instead of from the last choice. The `used` array stops an item being picked twice on one branch. Undoing both the path and the flag restores the state for the sibling branches. The tree has n! leaves, so the answer size, not the code, sets the cost.',
      complexity: { time: 'O(n · n!)', space: 'O(n)' },
    },
    {
      id: 'combination-sum',
      title: 'Combination Sum',
      difficulty: 'medium',
      pattern: 'Start index, reuse allowed',
      source: { site: 'LeetCode', slug: 'combination-sum' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given an array of distinct integers `candidates` and a `target`, return every unique combination whose numbers sum to `target`. Each number may be used any number of times. Two combinations are the same if they contain the same numbers with the same counts.\n\n**Example:** `candidates = [2,3,6,7], target = 7` returns `[[2,2,3],[7]]`.',
      fn: 'combinationSum',
      params: [{ name: 'candidates', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number[][]',
      compare: 'unordered-deep',
      tests: [
        { args: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]] },
        { args: [[2], 1], expected: [], note: 'no combination reaches the target' },
        { args: [[2, 3, 5], 8], expected: [[2, 2, 2, 2], [2, 3, 3], [3, 5]] },
        { args: [[3, 4, 5], 9], expected: [[3, 3, 3], [4, 5]] },
        { args: [[8], 8], expected: [[8]], note: 'the target is a candidate' },
      ],
      hints: [
        'Pick a candidate, subtract it from the remaining target, and recurse. Stop when the remainder is 0 (success) or below 0 (dead end).',
        'To avoid building [2,3] and [3,2] as two answers, only allow candidates at index i or later. Reusing the same index is allowed.',
      ],
      solution: {
        js: String.raw`function combinationSum(candidates, target) {
  const out = []
  const path = []
  function dfs(start, left) {
    if (left === 0) {
      out.push([...path])
      return
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > left) continue
      path.push(candidates[i])
      dfs(i, left - candidates[i])
      path.pop()
    }
  }
  dfs(0, target)
  return out
}`,
        py: String.raw`def combinationSum(candidates, target):
    out = []
    path = []
    def dfs(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > left:
                continue
            path.append(candidates[i])
            dfs(i, left - candidates[i])
            path.pop()
    dfs(0, target)
    return out`,
      },
      explanation: 'The start index does two jobs. It stops the search from going back to an earlier candidate, so each combination is built in one order only. Passing `i` instead of `i + 1` lets the same candidate repeat. The check `candidates[i] > left` is pruning. The input is not sorted here, so a too-big candidate is skipped with `continue`; sorting first would let you `break` instead.',
      complexity: { time: 'O(n^(t/m)) roughly, t = target, m = smallest candidate', space: 'O(t / m) stack' },
    },
    {
      id: 'combination-sum-ii',
      title: 'Combination Sum II',
      difficulty: 'medium',
      pattern: 'Duplicate skipping',
      source: { site: 'LeetCode', slug: 'combination-sum-ii' },
      lists: [],
      statement: 'Given a collection `candidates` that may contain duplicate values and a `target`, return every unique combination that sums to `target`. Each number may be used only once in a combination.\n\n**Example:** `candidates = [10,1,2,7,6,1,5], target = 8` returns `[[1,1,6],[1,2,5],[1,7],[2,6]]`.',
      fn: 'combinationSum2',
      params: [{ name: 'candidates', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number[][]',
      compare: 'unordered-deep',
      tests: [
        { args: [[10, 1, 2, 7, 6, 1, 5], 8], expected: [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]] },
        { args: [[2, 5, 2, 1, 2], 5], expected: [[1, 2, 2], [5]] },
        { args: [[1], 1], expected: [[1]] },
        { args: [[3, 1, 3, 2], 6], expected: [[1, 2, 3], [3, 3]], note: 'two 3s give one answer, not two' },
        { args: [[2, 2, 2], 4], expected: [[2, 2]], note: 'three copies, but only two can be used' },
      ],
      hints: [
        'This is Combination Sum with two changes: each index may be used once, and the input has duplicates.',
        'Sort the candidates. Recurse with i + 1 instead of i. Inside one loop, skip candidates[i] when it equals candidates[i - 1] and i is not the first index of this loop.',
      ],
      solution: {
        js: String.raw`function combinationSum2(candidates, target) {
  const sorted = [...candidates].sort((a, b) => a - b)
  const out = []
  const path = []
  function dfs(start, left) {
    if (left === 0) {
      out.push([...path])
      return
    }
    for (let i = start; i < sorted.length; i++) {
      if (sorted[i] > left) break
      if (i > start && sorted[i] === sorted[i - 1]) continue
      path.push(sorted[i])
      dfs(i + 1, left - sorted[i])
      path.pop()
    }
  }
  dfs(0, target)
  return out
}`,
        py: String.raw`def combinationSum2(candidates, target):
    srt = sorted(candidates)
    out = []
    path = []
    def dfs(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, len(srt)):
            if srt[i] > left:
                break
            if i > start and srt[i] == srt[i - 1]:
                continue
            path.append(srt[i])
            dfs(i + 1, left - srt[i])
            path.pop()
    dfs(0, target)
    return out`,
      },
      explanation: 'Sorting puts equal values next to each other. In a loop at one level, choosing the first 1 and choosing the second 1 build the same combination, so the second is skipped (`i > start` keeps the first copy available for deeper levels). Once the array is sorted, a candidate larger than what is left ends the loop, which is the `break` pruning step.',
      complexity: { time: 'O(2ⁿ) worst case, far less with sorting and pruning', space: 'O(n) stack' },
    },
    {
      id: 'letter-combinations-of-a-phone-number',
      title: 'Letter Combinations of a Phone Number',
      difficulty: 'medium',
      pattern: 'One choice per position',
      source: { site: 'LeetCode', slug: 'letter-combinations-of-a-phone-number' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given a string `digits` made of the digits 2 to 9, return every letter combination the digits can spell on an old phone keypad. Each digit maps to 3 or 4 letters. Return `[]` when `digits` is empty. Any order is fine.\n\n**Example:** `digits = "23"` returns `["ad","ae","af","bd","be","bf","cd","ce","cf"]`.',
      fn: 'letterCombinations',
      params: [{ name: 'digits', type: 'string' }],
      returns: 'string[]',
      compare: 'unordered',
      tests: [
        { args: ['23'], expected: ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf'] },
        { args: [''], expected: [], note: 'empty input gives no answers, not one empty string' },
        { args: ['2'], expected: ['a', 'b', 'c'] },
        { args: ['79'], expected: ['pw', 'px', 'py', 'pz', 'qw', 'qx', 'qy', 'qz', 'rw', 'rx', 'ry', 'rz', 'sw', 'sx', 'sy', 'sz'], note: 'the 4-letter digits 7 and 9' },
        { args: ['56'], expected: ['jm', 'jn', 'jo', 'km', 'kn', 'ko', 'lm', 'ln', 'lo'] },
      ],
      hints: [
        'Each digit is one level of the tree, and each letter for that digit is one branch.',
        'Pass the letters chosen so far as a string. At the end of the digits, record the string. Otherwise loop over the letters of digits[i].',
      ],
      solution: {
        js: String.raw`function letterCombinations(digits) {
  if (digits === '') return []
  const letters = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' }
  const out = []
  function dfs(i, path) {
    if (i === digits.length) {
      out.push(path)
      return
    }
    for (const c of letters[digits[i]]) dfs(i + 1, path + c)
  }
  dfs(0, '')
  return out
}`,
        py: String.raw`def letterCombinations(digits):
    if not digits:
        return []
    letters = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}
    out = []
    def dfs(i, path):
        if i == len(digits):
            out.append(path)
            return
        for c in letters[digits[i]]:
            dfs(i + 1, path + c)
    dfs(0, '')
    return out`,
      },
      explanation: 'The digits fix the depth of the tree, and each position has 3 or 4 branches. Strings are immutable, so `path + c` makes a new string for each branch and there is no undo step. The empty-input check matters: with no digits the recursion would record one empty string, which is not what the problem asks for.',
      complexity: { time: 'O(n · 4ⁿ)', space: 'O(n) stack, plus the output' },
    },
    {
      id: 'generate-parentheses',
      title: 'Generate Parentheses',
      difficulty: 'medium',
      pattern: 'Counts as constraints',
      source: { site: 'LeetCode', slug: 'generate-parentheses' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given `n` pairs of parentheses, return every combination of well-formed parentheses. A string is well-formed when every opening bracket has a matching closing bracket later, and the pairs are properly nested.\n\n**Example:** `n = 3` returns `["((()))","(()())","(())()","()(())","()()()"]` in any order.',
      fn: 'generateParenthesis',
      params: [{ name: 'n', type: 'number' }],
      returns: 'string[]',
      compare: 'unordered',
      tests: [
        { args: [1], expected: ['()'] },
        { args: [2], expected: ['()()', '(())'] },
        { args: [3], expected: ['((()))', '(()())', '(())()', '()(())', '()()()'] },
        { args: [4], expected: ['()()()()', '()()(())', '()(())()', '()(()())', '()((()))', '(())()()', '(())(())', '(()())()', '((()))()', '(()()())', '(()(()))', '((())())', '((()()))', '(((())))'], note: 'Catalan(4) = 14 answers' },
      ],
      hints: [
        'Track how many "(" and ")" you have placed. Which of the two may you add next?',
        'Add "(" while the count of "(" is below n. Add ")" only while it is below the count of "(", because a close bracket with no open one before it is never valid.',
      ],
      solution: {
        js: String.raw`function generateParenthesis(n) {
  const out = []
  function dfs(open, close, path) {
    if (path.length === 2 * n) {
      out.push(path)
      return
    }
    if (open < n) dfs(open + 1, close, path + '(')
    if (close < open) dfs(open, close + 1, path + ')')
  }
  dfs(0, 0, '')
  return out
}`,
        py: String.raw`def generateParenthesis(n):
    out = []
    def dfs(open_, close, path):
        if len(path) == 2 * n:
            out.append(path)
            return
        if open_ < n:
            dfs(open_ + 1, close, path + '(')
        if close < open_:
            dfs(open_, close + 1, path + ')')
    dfs(0, 0, '')
    return out`,
      },
      explanation: 'Every branch is decided by two counters, not by a list of picks. The two `if` lines are the whole pruning: the tree never contains an invalid prefix, so every leaf is an answer. The number of leaves is the Catalan number, which grows like 4ⁿ / n^1.5, so the output itself sets the cost.',
      complexity: { time: 'O(n · C(n))', space: 'O(n)' },
    },
    {
      id: 'word-search',
      title: 'Word Search',
      difficulty: 'medium',
      pattern: 'Grid DFS with mark and restore',
      source: { site: 'LeetCode', slug: 'word-search' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given an `m x n` grid of single letters `board` and a string `word`, return `true` if `word` can be spelled by a path of adjacent cells (up, down, left or right). Each cell may be used at most once in the path.\n\n**Example:** the board from the tests spells `"ABCCED"` through the top row and then down to row 3.',
      fn: 'exist',
      params: [{ name: 'board', type: 'string[][]' }, { name: 'word', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'], expected: true },
        { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'SEE'], expected: true },
        { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCB'], expected: false, note: 'the only B is already used' },
        { args: [[['a']], 'a'], expected: true, note: 'single cell' },
        { args: [[['a', 'b'], ['c', 'd']], 'abcd'], expected: false, note: 'b and c touch only diagonally' },
      ],
      hints: [
        'Try every cell as the start. From a cell, the next letter must be one of its four neighbours.',
        'Recurse with an index into word. Before leaving a cell, mark it so this path cannot reuse it, and restore the letter when the call returns.',
      ],
      solution: {
        js: String.raw`function exist(board, word) {
  const rows = board.length
  const cols = board[0].length
  function dfs(r, c, i) {
    if (i === word.length) return true
    if (r < 0 || c < 0 || r >= rows || c >= cols) return false
    if (board[r][c] !== word[i]) return false
    const saved = board[r][c]
    board[r][c] = '#'
    const found =
      dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1)
    board[r][c] = saved
    return found
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true
    }
  }
  return false
}`,
        py: String.raw`def exist(board, word):
    rows = len(board)
    cols = len(board[0])
    def dfs(r, c, i):
        if i == len(word):
            return True
        if r < 0 or c < 0 or r >= rows or c >= cols:
            return False
        if board[r][c] != word[i]:
            return False
        saved = board[r][c]
        board[r][c] = '#'
        found = (dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1)
                 or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1))
        board[r][c] = saved
        return found
    for r in range(rows):
        for c in range(cols):
            if dfs(r, c, 0):
                return True
    return False`,
      },
      explanation: 'The grid is a graph where each cell links to four neighbours, and the path is a depth-first search. The cell mark is the "choose" step, and restoring it is the "undo" step. Restoring must happen even when the search succeeds further down, which is why `found` is stored before the restore. Without the restore, a later start cell would see a cell as blocked when it should be free.',
      complexity: { time: 'O(m · n · 4ᴸ)', space: 'O(L) stack' },
    },
    {
      id: 'palindrome-partitioning',
      title: 'Palindrome Partitioning',
      difficulty: 'medium',
      pattern: 'Cut at every valid point',
      source: { site: 'LeetCode', slug: 'palindrome-partitioning' },
      lists: [],
      statement: 'Given a string `s`, split it into pieces so that every piece is a palindrome (it reads the same backwards). Return every way to do this. Each way is a list of pieces in left-to-right order.\n\n**Example:** `s = "aab"` returns `[["a","a","b"],["aa","b"]]`.',
      fn: 'partition',
      params: [{ name: 's', type: 'string' }],
      returns: 'string[][]',
      compare: 'unordered',
      tests: [
        { args: ['aab'], expected: [['a', 'a', 'b'], ['aa', 'b']] },
        { args: ['a'], expected: [['a']] },
        { args: ['aa'], expected: [['a', 'a'], ['aa']] },
        { args: ['aba'], expected: [['a', 'b', 'a'], ['aba']], note: 'the whole word is a palindrome too' },
        { args: ['abc'], expected: [['a', 'b', 'c']], note: 'only single letters work' },
      ],
      hints: [
        'Start at index 0. Choose the end of the first piece. Every end where s[start..end] is a palindrome is a valid choice.',
        'Recurse from end + 1. When the start reaches the end of the string, the path is one full partition.',
      ],
      solution: {
        js: String.raw`function partition(s) {
  const out = []
  const path = []
  function isPal(l, r) {
    while (l < r) {
      if (s[l] !== s[r]) return false
      l++
      r--
    }
    return true
  }
  function dfs(start) {
    if (start === s.length) {
      out.push([...path])
      return
    }
    for (let end = start; end < s.length; end++) {
      if (!isPal(start, end)) continue
      path.push(s.slice(start, end + 1))
      dfs(end + 1)
      path.pop()
    }
  }
  dfs(0)
  return out
}`,
        py: String.raw`def partition(s):
    out = []
    path = []
    def is_pal(l, r):
        while l < r:
            if s[l] != s[r]:
                return False
            l += 1
            r -= 1
        return True
    def dfs(start):
        if start == len(s):
            out.append(path[:])
            return
        for end in range(start, len(s)):
            if not is_pal(start, end):
                continue
            path.append(s[start:end + 1])
            dfs(end + 1)
            path.pop()
    dfs(0)
    return out`,
      },
      explanation: 'Think of the string as a row of gaps. A partition is a choice of gaps to cut at, and each cut is allowed only when the piece before it is a palindrome. The recursion moves `start` forward, so each cut is made once. The palindrome check is O(n) per call here, which keeps the code short; precomputing a table of palindromes is the usual way to make it faster.',
      complexity: { time: 'O(n · 2ⁿ) worst case', space: 'O(n) stack' },
    },
    {
      id: 'n-queens',
      title: 'N-Queens',
      difficulty: 'hard',
      pattern: 'Place row by row, block lines',
      source: { site: 'LeetCode', slug: 'n-queens' },
      lists: [],
      statement: 'Place `n` queens on an `n x n` chessboard so that no two queens attack each other. A queen attacks along its row, its column and both diagonals. Return every valid board. A board is a list of `n` strings, where `"Q"` is a queen and `"."` is an empty square.\n\n**Example:** `n = 4` returns 2 boards.',
      fn: 'solveNQueens',
      params: [{ name: 'n', type: 'number' }],
      returns: 'string[][]',
      compare: 'unordered',
      tests: [
        { args: [4], expected: [['.Q..', '...Q', 'Q...', '..Q.'], ['..Q.', 'Q...', '...Q', '.Q..']] },
        { args: [1], expected: [['Q']], note: 'one square' },
        { args: [2], expected: [], note: 'no solution' },
        { args: [3], expected: [], note: 'no solution' },
      ],
      hints: [
        'Place exactly one queen per row, so the recursion depth is the row number. The only question is which column.',
        'A column is blocked if it already has a queen. A diagonal is identified by r - c (one direction) or r + c (the other). Keep three sets of blocked values and undo them on the way back.',
      ],
      solution: {
        js: String.raw`function solveNQueens(n) {
  const out = []
  const cols = new Set()
  const diag1 = new Set()
  const diag2 = new Set()
  const pos = []
  function dfs(r) {
    if (r === n) {
      out.push(pos.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)))
      return
    }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue
      cols.add(c)
      diag1.add(r - c)
      diag2.add(r + c)
      pos.push(c)
      dfs(r + 1)
      pos.pop()
      cols.delete(c)
      diag1.delete(r - c)
      diag2.delete(r + c)
    }
  }
  dfs(0)
  return out
}`,
        py: String.raw`def solveNQueens(n):
    out = []
    cols = set()
    diag1 = set()
    diag2 = set()
    pos = []
    def dfs(r):
        if r == n:
            out.append(['.' * c + 'Q' + '.' * (n - c - 1) for c in pos])
            return
        for c in range(n):
            if c in cols or (r - c) in diag1 or (r + c) in diag2:
                continue
            cols.add(c)
            diag1.add(r - c)
            diag2.add(r + c)
            pos.append(c)
            dfs(r + 1)
            pos.pop()
            cols.remove(c)
            diag1.remove(r - c)
            diag2.remove(r + c)
    dfs(0)
    return out`,
      },
      explanation: 'Placing one queen per row removes the row conflict for free. Each new queen must avoid three sets: its column, the diagonal running down-right (identified by r - c, which is constant along the diagonal) and the diagonal running down-left (r + c). Checking sets is O(1), so each branch is cheap, and the search is much smaller than the n! bound because most placements fail in the first few rows.',
      complexity: { time: 'O(n!) upper bound, far less with pruning', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Subsets II', slug: 'subsets-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Permutations II', slug: 'permutations-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Combinations', slug: 'combinations', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Combination Sum III', slug: 'combination-sum-iii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Letter Case Permutation', slug: 'letter-case-permutation', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Restore IP Addresses', slug: 'restore-ip-addresses', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Binary Watch', slug: 'binary-watch', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Matchsticks to Square', slug: 'matchsticks-to-square', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Beautiful Arrangement', slug: 'beautiful-arrangement', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Sudoku Solver', slug: 'sudoku-solver', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Expression Add Operators', slug: 'expression-add-operators', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Palindrome Partitioning II', slug: 'palindrome-partitioning-ii', difficulty: 'hard' },
  ],
  quiz: [
    { q: 'Why does the code undo a choice (pop) after the recursive call returns?', options: ['To free memory', 'So the next branch starts from the same state as this one did', 'Because recursion cannot return values', 'To sort the output'], answer: 1, explain: 'The path is one shared list. If it is not restored, the sibling branch starts with leftovers from the first one.' },
    { q: 'How many subsets does a set of n distinct items have?', options: ['n', 'n²', '2ⁿ', 'n!'], answer: 2, explain: 'Each item is either in or out, so the choices multiply to 2ⁿ.' },
    { q: 'What does pruning mean in backtracking?', options: ['Removing duplicate output lines', 'Abandoning a branch as soon as it cannot lead to a valid answer', 'Sorting the choices first', 'Caching results in a map'], answer: 1, explain: 'Pruning skips a whole subtree of the decision tree. It does not change the answers, only how much work is done to find them.' },
    { q: 'Combination Sum II has duplicate candidates and each may be used once. How do you avoid duplicate answers?', options: ['Put the answers in a Set', 'Sort the candidates and skip a value equal to its left neighbour inside the same loop', 'Remove every duplicate from the input first', 'Loop backwards'], answer: 1, explain: 'Removing all duplicates would make [1,1,6] impossible. Skipping repeats only at the same level keeps one copy available for deeper levels.' },
    { q: 'Why is path copied with [...path] before it is pushed into the answer list?', options: ['Copying is faster', 'path keeps changing, so the stored array would be emptied or altered later', 'JavaScript cannot push arrays', 'It removes duplicate answers'], answer: 1, explain: 'Pushing the same array object stores a reference. Later pushes and pops change it, so every stored answer would end up identical.' },
    { q: 'What is the worst-case size of the answer for permutations of n distinct items?', options: ['n', 'n²', '2ⁿ', 'n!'], answer: 3, explain: 'There are n choices for the first position, n - 1 for the second, and so on. A time bound must be at least the output size.' },
  ],
}
