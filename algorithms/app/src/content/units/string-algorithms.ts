import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'string-algorithms',
  title: 'String algorithms',
  phase: 6,
  icon: 'text',
  prereqs: ['hashing', 'sliding-window'],
  summary: 'Find a pattern in a text in linear time, and reason about palindromes and repeats without comparing every pair of positions.',
  why: 'Scanning a text for a pattern by trying every start position costs O(n·m). KMP and rolling hashes remove that cost, and the same prefix-matching idea answers palindrome and repeat questions. Interviewers ask these less often than arrays or trees, and a clean answer stands out.',
  outcomes: [
    'Explain why naive string matching repeats work, and where KMP avoids that work.',
    'Build a prefix function table by hand and use it to search, to find repeats, and to find borders.',
    'Use a rolling hash to compare every window of a fixed length in O(1) each, and verify hash hits by comparing the strings.',
    'Check palindromes by expanding around each centre, and explain why there are 2n - 1 centres.',
  ],
  signals: [
    '"Find the first or all occurrences of a pattern": KMP or Rabin-Karp, not a nested loop.',
    '"Is the string made of a repeated piece?" or "longest prefix that is also a suffix": prefix function.',
    '"Palindrome, possibly after one deletion or with characters added in front": two pointers or expand around centre.',
    '"Longest substring that appears twice": binary search on the length plus hashing.',
    'Many windows of the same length, each compared with a target: a rolling hash updates in O(1).',
  ],
  terms: [
    { term: 'Pattern and text', tr: 'Desen ve metin', meaning: 'The pattern is the short string you look for. The text is the long string you search in. Matching asks for every start position in the text where the pattern appears.' },
    { term: 'Prefix function', tr: 'Ön ek fonksiyonu', meaning: 'For each index i, the length of the longest proper prefix of s[0..i] that is also a suffix of s[0..i]. Stored in an array, usually called pi.' },
    { term: 'Border', tr: 'Kenar', meaning: 'A string that is both a proper prefix and a proper suffix of another string. "abcab" has the border "ab". The prefix function records the longest border.' },
    { term: 'Period', tr: 'Periyot', meaning: 'A length p such that s[i] = s[i + p] for every valid i. A string is built by repeating its first p characters when p divides its length.' },
    { term: 'Rolling hash', tr: 'Kayan karma', meaning: 'A hash of a window that is updated in O(1) when the window slides by one: remove the character that leaves, add the one that enters.' },
    { term: 'Collision', tr: 'Çakışma', meaning: 'Two different strings with the same hash value. A hash match is only a candidate, so the code compares the strings before it reports a match.' },
    { term: 'Palindrome', tr: 'Palindrom', meaning: 'A string that reads the same forwards and backwards, such as "racecar" or "abba".' },
    { term: 'Expand around centre', tr: 'Merkezden genişletme', meaning: 'Pick a centre (a character or a gap between two characters) and grow left and right while the ends match. Each centre gives one palindrome family.' },
  ],
  template: {
    title: 'Prefix function, then scan (KMP)',
    js: String.raw`function kmpSearch(text, pattern) {
  const m = pattern.length
  const pi = new Array(m).fill(0) // pi[i]: longest proper border of pattern[0..i]
  for (let i = 1, k = 0; i < m; i++) {
    while (k > 0 && pattern[i] !== pattern[k]) k = pi[k - 1]
    if (pattern[i] === pattern[k]) k++
    pi[i] = k
  }
  const hits = []
  for (let i = 0, k = 0; i < text.length; i++) {
    while (k > 0 && text[i] !== pattern[k]) k = pi[k - 1]
    if (text[i] === pattern[k]) k++
    if (k === m) {
      hits.push(i - m + 1)
      k = pi[k - 1]
    }
  }
  return hits
}`,
    py: String.raw`def kmp_search(text, pattern):
    m = len(pattern)
    pi = [0] * m  # pi[i]: longest proper border of pattern[0..i]
    k = 0
    for i in range(1, m):
        while k > 0 and pattern[i] != pattern[k]:
            k = pi[k - 1]
        if pattern[i] == pattern[k]:
            k += 1
        pi[i] = k
    hits = []
    k = 0
    for i, ch in enumerate(text):
        while k > 0 and ch != pattern[k]:
            k = pi[k - 1]
        if ch == pattern[k]:
            k += 1
        if k == m:
            hits.append(i - m + 1)
            k = pi[k - 1]
    return hits`,
  },
  complexity: [
    { op: 'Naive pattern search', time: 'O(n · m)', space: 'O(1)' },
    { op: 'KMP prefix function of pattern length m', time: 'O(m)', space: 'O(m)' },
    { op: 'KMP search in text length n', time: 'O(n + m)', space: 'O(m)' },
    { op: 'Rabin-Karp search (average / worst)', time: 'O(n + m) / O(n · m)', space: 'O(1)' },
    { op: 'Palindromes by expanding around every centre', time: 'O(n²)', space: 'O(1)' },
    { op: 'Manacher (all palindromic radii)', time: 'O(n)', space: 'O(n)' },
  ],
  resources: [
    { kind: 'docs', title: 'Knuth-Morris-Pratt algorithm', url: 'https://en.wikipedia.org/wiki/Knuth%E2%80%93Morris%E2%80%93Pratt_algorithm', source: 'Wikipedia', why: 'The failure function drawn as a table, with worked examples of the jump after a mismatch.', minutes: 15 },
    { kind: 'article', title: 'Prefix function. Knuth-Morris-Pratt algorithm', url: 'https://cp-algorithms.com/string/prefix-function.html', source: 'CP-Algorithms', why: 'Short proofs of why the prefix function is computed in linear time, plus the link to the search and to counting borders.', minutes: 20 },
    { kind: 'article', title: 'Rabin-Karp algorithm', url: 'https://cp-algorithms.com/string/rabin-karp.html', source: 'CP-Algorithms', why: 'The rolling hash update formula, the choice of modulus and why every hash match must be checked.', minutes: 15 },
    { kind: 'article', title: 'String hashing', url: 'https://cp-algorithms.com/string/string-hashing.html', source: 'CP-Algorithms', why: 'Polynomial hashes, the collision probability and the double-hash trick for safer comparisons.', minutes: 15 },
    { kind: 'article', title: 'Manacher algorithm', url: 'https://cp-algorithms.com/string/manacher.html', source: 'CP-Algorithms', why: 'Every palindrome radius in O(n). Read it after the expand-around-centre section makes sense.', minutes: 20 },
  ],
  problems: [
    {
      id: 'find-the-index-of-the-first-occurrence-in-a-string',
      title: 'Find the Index of the First Occurrence in a String',
      difficulty: 'easy',
      pattern: 'KMP prefix function',
      source: { site: 'LeetCode', slug: 'find-the-index-of-the-first-occurrence-in-a-string' },
      statement: 'Given two strings `haystack` and `needle`, return the index of the first position where `needle` starts inside `haystack`. Return `-1` if `needle` does not occur.\n\n**Example:** `haystack = "sadbutsad", needle = "sad"` returns `0`.\n\n**Constraints:** `1 <= needle.length, haystack.length <= 10^4`, lowercase letters only. Use a linear-time method, not a nested loop that tries every start.',
      fn: 'strStr',
      params: [{ name: 'haystack', type: 'string' }, { name: 'needle', type: 'string' }],
      returns: 'number',
      tests: [
        { args: ['sadbutsad', 'sad'], expected: 0 },
        { args: ['leetcode', 'leeto'], expected: -1 },
        { args: ['hello', 'll'], expected: 2 },
        { args: ['aaa', 'aaaa'], expected: -1, note: 'needle longer than haystack' },
        { args: ['a', 'a'], expected: 0, note: 'single character' },
        { args: ['mississippi', 'issip'], expected: 4 },
        { args: ['abcabcabd', 'abcabd'], expected: 3, note: 'a false start at 0 must not hide the match' },
        { args: ['aabaaabaaac', 'aabaaac'], expected: 4 },
      ],
      hints: [
        'The naive loop restarts the needle at every position. What did you already learn about the needle while matching the last position?',
        'Precompute, for each prefix of needle, the longest proper prefix that is also a suffix. After a mismatch, jump to that length instead of restarting at zero.',
        'Scan haystack once with a pointer k into needle. When k reaches the needle length, the match ends at the current index.',
      ],
      solution: {
        js: String.raw`function strStr(haystack, needle) {
  const m = needle.length
  const pi = new Array(m).fill(0)
  for (let i = 1, k = 0; i < m; i++) {
    while (k > 0 && needle[i] !== needle[k]) k = pi[k - 1]
    if (needle[i] === needle[k]) k++
    pi[i] = k
  }
  for (let i = 0, k = 0; i < haystack.length; i++) {
    while (k > 0 && haystack[i] !== needle[k]) k = pi[k - 1]
    if (haystack[i] === needle[k]) k++
    if (k === m) return i - m + 1
  }
  return -1
}`,
        py: String.raw`def strStr(haystack, needle):
    m = len(needle)
    pi = [0] * m
    k = 0
    for i in range(1, m):
        while k > 0 and needle[i] != needle[k]:
            k = pi[k - 1]
        if needle[i] == needle[k]:
            k += 1
        pi[i] = k
    k = 0
    for i, ch in enumerate(haystack):
        while k > 0 and ch != needle[k]:
            k = pi[k - 1]
        if ch == needle[k]:
            k += 1
        if k == m:
            return i - m + 1
    return -1`,
      },
      explanation: 'The first loop builds the prefix function of `needle`: pi[i] is the length of the longest proper border of needle[0..i]. The second loop walks `haystack` with a pointer `k` that says how many characters of needle currently match. On a mismatch, `k` falls back to pi[k - 1] instead of 0, because those characters are already known to match the text just behind the pointer. The text pointer never moves backwards, so the whole search is O(n + m). The naive version would restart at every position and cost O(n · m).',
      complexity: { time: 'O(n + m)', space: 'O(m)' },
    },
    {
      id: 'valid-palindrome-ii',
      title: 'Valid Palindrome II',
      difficulty: 'easy',
      pattern: 'Two pointers with one skip',
      source: { site: 'LeetCode', slug: 'valid-palindrome-ii' },
      statement: 'Given a string `s`, return `true` if it can become a palindrome after deleting at most one character.\n\n**Example:** `s = "abca"` returns `true` (delete `b` or `c`).\n\n**Constraints:** `1 <= s.length <= 10^5`, lowercase English letters.',
      fn: 'validPalindrome',
      params: [{ name: 's', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['aba'], expected: true },
        { args: ['abca'], expected: true },
        { args: ['abc'], expected: false },
        { args: ['a'], expected: true, note: 'single character' },
        { args: ['ab'], expected: true, note: 'one deletion leaves one character' },
        { args: ['deeee'], expected: true, note: 'the first mismatch is fixed by deleting the d' },
        { args: ['raceacar'], expected: true },
        { args: ['abcdefdba'], expected: false, note: 'both possible deletions still fail later' },
      ],
      hints: [
        'Use two pointers from both ends, like the normal palindrome check. Where does the first mismatch happen?',
        'At the first mismatch you have two choices: delete the left character or the right one. Only one of them has to work.',
        'Write a helper that checks a range with no deletions, and call it for both choices.',
      ],
      solution: {
        js: String.raw`function validPalindrome(s) {
  const isPal = (i, j) => {
    while (i < j) {
      if (s[i] !== s[j]) return false
      i++
      j--
    }
    return true
  }
  let i = 0
  let j = s.length - 1
  while (i < j) {
    if (s[i] !== s[j]) return isPal(i + 1, j) || isPal(i, j - 1)
    i++
    j--
  }
  return true
}`,
        py: String.raw`def validPalindrome(s):
    def is_pal(i, j):
        while i < j:
            if s[i] != s[j]:
                return False
            i += 1
            j -= 1
        return True

    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return is_pal(i + 1, j) or is_pal(i, j - 1)
        i += 1
        j -= 1
    return True`,
      },
      explanation: 'Match characters from both ends. Until the first mismatch no deletion is needed, so the walk is forced. At the mismatch, one of the two characters must go: skip the left one or skip the right one, then check the rest with no more deletions. Checking both options is O(n) each, so the total is O(n). Trying every deletion would be O(n²).',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'repeated-substring-pattern',
      title: 'Repeated Substring Pattern',
      difficulty: 'easy',
      pattern: 'Prefix function period',
      source: { site: 'LeetCode', slug: 'repeated-substring-pattern' },
      statement: 'Given a string `s`, return `true` if `s` can be built by taking some substring and repeating it at least twice.\n\n**Examples:** `s = "abab"` returns `true` (`ab` twice). `s = "aba"` returns `false`.\n\n**Constraints:** `1 <= s.length <= 10^4`, lowercase English letters.',
      fn: 'repeatedSubstringPattern',
      params: [{ name: 's', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['abab'], expected: true },
        { args: ['aba'], expected: false },
        { args: ['abcabcabcabc'], expected: true, note: 'the piece abc repeated four times' },
        { args: ['a'], expected: false, note: 'one character cannot repeat itself twice' },
        { args: ['aa'], expected: true },
        { args: ['abcabcab'], expected: false, note: 'abc almost repeats, but 8 is not a multiple of 3' },
        { args: ['abcdabcd'], expected: true },
      ],
      hints: [
        'If s = piece repeated k times, the longest border of s is at least (k - 1) pieces long. What is the period then?',
        'Compute the prefix function. Let p be the longest border of s. The smallest period is n - p.',
        'Answer true when p > 0 and n is divisible by n - p.',
      ],
      solution: {
        js: String.raw`function repeatedSubstringPattern(s) {
  const n = s.length
  const pi = new Array(n).fill(0)
  for (let i = 1, k = 0; i < n; i++) {
    while (k > 0 && s[i] !== s[k]) k = pi[k - 1]
    if (s[i] === s[k]) k++
    pi[i] = k
  }
  const p = pi[n - 1]
  return p > 0 && n % (n - p) === 0
}`,
        py: String.raw`def repeatedSubstringPattern(s):
    n = len(s)
    pi = [0] * n
    k = 0
    for i in range(1, n):
        while k > 0 and s[i] != s[k]:
            k = pi[k - 1]
        if s[i] == s[k]:
            k += 1
        pi[i] = k
    p = pi[n - 1]
    return p > 0 and n % (n - p) == 0`,
      },
      explanation: 'If s is a piece repeated k times, then s has a border of length (k - 1) times the piece length, and the smallest period is the piece length. The prefix function gives the longest border p in one pass, so the smallest period is n - p. The piece must divide the whole string evenly, which is what the modulo check tests. The common shortcut `(s + s).slice(1, -1).includes(s)` is also correct, but it hides the reason.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'longest-happy-prefix',
      title: 'Longest Happy Prefix',
      difficulty: 'hard',
      pattern: 'Longest border',
      source: { site: 'LeetCode', slug: 'longest-happy-prefix' },
      statement: 'A "happy prefix" is a non-empty prefix of `s` that is also a suffix of `s`, and is not `s` itself. Return the longest happy prefix. Return the empty string if there is none.\n\n**Example:** `s = "level"` returns `"l"`.\n\n**Constraints:** `1 <= s.length <= 10^5`, lowercase English letters.',
      fn: 'longestPrefix',
      params: [{ name: 's', type: 'string' }],
      returns: 'string',
      tests: [
        { args: ['level'], expected: 'l' },
        { args: ['ababab'], expected: 'abab' },
        { args: ['leetcodeleet'], expected: 'leet' },
        { args: ['a'], expected: '', note: 'no proper prefix' },
        { args: ['aaaa'], expected: 'aaa' },
        { args: ['abcab'], expected: 'ab' },
        { args: ['abcdef'], expected: '' },
        { args: ['ababa'], expected: 'aba' },
      ],
      hints: [
        'This is the longest proper border of s. The prefix function computes exactly that for every prefix.',
        'Only the value at the last index matters, so you need the whole prefix-function table but not its other values as an answer.',
        'Return the first pi[n - 1] characters of s, which is an empty string when pi is zero.',
      ],
      solution: {
        js: String.raw`function longestPrefix(s) {
  const n = s.length
  const pi = new Array(n).fill(0)
  for (let i = 1, k = 0; i < n; i++) {
    while (k > 0 && s[i] !== s[k]) k = pi[k - 1]
    if (s[i] === s[k]) k++
    pi[i] = k
  }
  return s.slice(0, pi[n - 1])
}`,
        py: String.raw`def longestPrefix(s):
    n = len(s)
    pi = [0] * n
    k = 0
    for i in range(1, n):
        while k > 0 and s[i] != s[k]:
            k = pi[k - 1]
        if s[i] == s[k]:
            k += 1
        pi[i] = k
    return s[:pi[n - 1]]`,
      },
      explanation: 'The prefix function at the last index is the length of the longest proper border, which is exactly the longest happy prefix. "Proper" means shorter than s, and the prefix function never assigns the whole string to a position, so the rule is automatic. A single pass, O(n).',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'repeated-dna-sequences',
      title: 'Repeated DNA Sequences',
      difficulty: 'medium',
      pattern: 'Sliding window and set',
      source: { site: 'LeetCode', slug: 'repeated-dna-sequences' },
      statement: 'A DNA string is made of the letters `A`, `C`, `G` and `T`. Return every 10-letter substring that occurs more than once in `s`. Return them in any order, and list each substring once.\n\n**Example:** `s = "AAAAAAAAAAAA"` returns `["AAAAAAAAAA"]`.\n\n**Constraints:** `1 <= s.length <= 10^5`.',
      fn: 'findRepeatedDnaSequences',
      params: [{ name: 's', type: 'string' }],
      returns: 'string[]',
      compare: 'unordered',
      tests: [
        { args: ['AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT'], expected: ['AAAAACCCCC', 'CCCCCAAAAA'] },
        { args: ['AAAAAAAAAAA'], expected: ['AAAAAAAAAA'], note: 'overlapping windows count as repeats' },
        { args: ['ACGTACGTAC'], expected: [], note: 'only one window of length 10' },
        { args: ['ACGT'], expected: [], note: 'shorter than 10' },
        { args: ['ACGTACGTACGTAC'], expected: ['ACGTACGTAC'] },
        { args: ['GGGGGGGGGGGG'], expected: ['GGGGGGGGGG'] },
      ],
      hints: [
        'Slide a window of length 10 across s and record each window you see.',
        'Two sets are enough: one for windows seen once, one for windows seen again.',
        'The set of repeated windows has no duplicates, so the answer is its contents.',
      ],
      solution: {
        js: String.raw`function findRepeatedDnaSequences(s) {
  const seen = new Set()
  const repeated = new Set()
  for (let i = 0; i + 10 <= s.length; i++) {
    const w = s.slice(i, i + 10)
    if (seen.has(w)) repeated.add(w)
    seen.add(w)
  }
  return [...repeated]
}`,
        py: String.raw`def findRepeatedDnaSequences(s):
    seen = set()
    repeated = set()
    for i in range(len(s) - 9):
        w = s[i:i + 10]
        if w in seen:
            repeated.add(w)
        seen.add(w)
    return list(repeated)`,
      },
      explanation: 'Every window of length 10 is one candidate, and there are at most n of them. A set of seen windows finds repeats in O(1) per window. The window itself is the key, so no hashing is needed. Each window costs O(10) to build, which is constant here. A faster version packs each letter into 2 bits and slides a 20-bit integer, which removes the string slicing; that is a good follow-up to mention.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'shortest-palindrome',
      title: 'Shortest Palindrome',
      difficulty: 'hard',
      pattern: 'Prefix function on s + reverse(s)',
      source: { site: 'LeetCode', slug: 'shortest-palindrome' },
      statement: 'You may add characters to the front of `s`. Return the shortest palindrome you can make this way.\n\n**Example:** `s = "abcd"` returns `"dcbabcd"`.\n\n**Constraints:** `0 <= s.length <= 5 * 10^4`, lowercase English letters.',
      fn: 'shortestPalindrome',
      params: [{ name: 's', type: 'string' }],
      returns: 'string',
      tests: [
        { args: ['aacecaaa'], expected: 'aaacecaaa' },
        { args: ['abcd'], expected: 'dcbabcd' },
        { args: [''], expected: '', note: 'empty string' },
        { args: ['ab'], expected: 'bab' },
        { args: ['abba'], expected: 'abba', note: 'already a palindrome' },
        { args: ['abacd'], expected: 'dcabacd' },
        { args: ['aabba'], expected: 'abbaabba' },
      ],
      hints: [
        'You keep the longest prefix of s that is already a palindrome and mirror the rest in front of it. Which prefix is the longest palindrome?',
        'A prefix of s is a palindrome when it equals its own reverse. So find the longest prefix that equals a suffix of reverse(s).',
        'Build s + "#" + reverse(s) and read the prefix function at the end. The "#" stops the match from running past the length of s.',
      ],
      solution: {
        js: String.raw`function shortestPalindrome(s) {
  const t = s + '#' + [...s].reverse().join('')
  const n = t.length
  const pi = new Array(n).fill(0)
  for (let i = 1, k = 0; i < n; i++) {
    while (k > 0 && t[i] !== t[k]) k = pi[k - 1]
    if (t[i] === t[k]) k++
    pi[i] = k
  }
  return s.slice(pi[n - 1]).split('').reverse().join('') + s
}`,
        py: String.raw`def shortestPalindrome(s):
    t = s + '#' + s[::-1]
    n = len(t)
    pi = [0] * n
    k = 0
    for i in range(1, n):
        while k > 0 and t[i] != t[k]:
            k = pi[k - 1]
        if t[i] == t[k]:
            k += 1
        pi[i] = k
    return s[pi[n - 1]:][::-1] + s`,
      },
      explanation: 'A border of t = s + "#" + reverse(s) of length L means the first L characters of s equal the last L characters of reverse(s). The last L characters of reverse(s) are the reverse of the first L characters of s, so that prefix is a palindrome. The "#" prevents a border longer than s. The longest border gives the longest palindromic prefix; the rest of s, reversed, goes in front. One prefix-function pass, O(n).',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'rabin-karp-all-matches',
      title: 'All Occurrences with a Rolling Hash',
      difficulty: 'medium',
      pattern: 'Rabin-Karp rolling hash',
      source: { site: 'Classic' },
      statement: 'Given a `text` and a non-empty `pattern`, both lowercase strings, return the start index of every occurrence of `pattern` in `text`, in increasing order. Occurrences may overlap. Return `[]` when there are none.\n\nThis problem is not on LeetCode. Use a rolling hash so each window hash is updated in O(1), and confirm every hash match by comparing the characters.\n\n**Example:** `text = "banana", pattern = "ana"` returns `[1, 3]`.',
      fn: 'findAllOccurrences',
      params: [{ name: 'text', type: 'string' }, { name: 'pattern', type: 'string' }],
      returns: 'number[]',
      tests: [
        { args: ['abracadabra', 'abra'], expected: [0, 7] },
        { args: ['aaaaa', 'aa'], expected: [0, 1, 2, 3], note: 'overlapping matches' },
        { args: ['hello', 'xyz'], expected: [] },
        { args: ['abc', 'abcd'], expected: [], note: 'pattern longer than text' },
        { args: ['mississippi', 'issi'], expected: [1, 4] },
        { args: ['aaa', 'aaa'], expected: [0] },
        { args: ['abcabc', 'c'], expected: [2, 5], note: 'single character' },
        { args: ['banana', 'ana'], expected: [1, 3] },
      ],
      hints: [
        'Treat each window as a number in base B. Sliding the window by one drops the leading digit and appends a new one: that is an O(1) update.',
        'Keep the hash modulo a prime M so the numbers stay small. Two different windows can share a hash, so a hash match is only a candidate.',
        'When the hashes match, compare the characters of the window with the pattern before you record the index.',
      ],
      solution: {
        js: String.raw`function findAllOccurrences(text, pattern) {
  const n = text.length
  const m = pattern.length
  const out = []
  if (m > n) return out
  const M = 1000003
  const B = 31
  let pow = 1
  for (let i = 1; i < m; i++) pow = (pow * B) % M
  let target = 0
  let h = 0
  for (let i = 0; i < m; i++) {
    target = (target * B + pattern.charCodeAt(i)) % M
    h = (h * B + text.charCodeAt(i)) % M
  }
  for (let i = 0; ; i++) {
    if (h === target && text.slice(i, i + m) === pattern) out.push(i)
    if (i + m >= n) break
    h = (h - (text.charCodeAt(i) * pow) % M + M) % M
    h = (h * B + text.charCodeAt(i + m)) % M
  }
  return out
}`,
        py: String.raw`def findAllOccurrences(text, pattern):
    n, m = len(text), len(pattern)
    out = []
    if m > n:
        return out
    M = 1000003
    B = 31
    pow_ = pow(B, m - 1, M)
    target = h = 0
    for i in range(m):
        target = (target * B + ord(pattern[i])) % M
        h = (h * B + ord(text[i])) % M
    i = 0
    while True:
        if h == target and text[i:i + m] == pattern:
            out.append(i)
        if i + m >= n:
            break
        h = (h - ord(text[i]) * pow_) % M
        h = (h * B + ord(text[i + m])) % M
        i += 1
    return out`,
      },
      explanation: 'The hash of a window is the sum of char codes times powers of B, taken modulo M. To slide the window, subtract the outgoing character times B to the power m - 1, multiply by B and add the incoming character. Every step is O(1). The modulus 1000003 keeps all intermediate values below 2^53, so JavaScript numbers stay exact. Because a different string can share the same hash, every hash match is checked by comparing the characters. That check keeps the answer correct; without it a collision would report a false match.',
      complexity: { time: 'O(n + m) average, O(n · m) worst', space: 'O(k) for k matches' },
    },
    {
      id: 'longest-duplicate-substring',
      title: 'Longest Duplicate Substring',
      difficulty: 'hard',
      pattern: 'Binary search on length with hashing',
      source: { site: 'LeetCode', slug: 'longest-duplicate-substring' },
      statement: 'Given a string `s`, return the longest substring that occurs at least twice. Occurrences may overlap. If no substring repeats, return an empty string. When several answers have the same longest length, any of them is accepted.\n\n**Example:** `s = "banana"` returns `"ana"`.\n\n**Constraints:** `2 <= s.length <= 3 * 10^4`, lowercase English letters.',
      fn: 'longestDupSubstring',
      params: [{ name: 's', type: 'string' }],
      returns: 'string',
      compare: 'custom',
      checker: String.raw`(args, out) => {
        const s = args[0]
        let best = 0
        for (let len = 1; len < s.length; len++) {
          for (let i = 0; i + len <= s.length; i++) {
            if (s.indexOf(s.slice(i, i + len), i + 1) !== -1) {
              best = len
              break
            }
          }
        }
        if (typeof out !== 'string' || out.length !== best) return false
        return best === 0 || s.indexOf(out, s.indexOf(out) + 1) !== -1
      }`,
      tests: [
        { args: ['banana'], expected: 'ana' },
        { args: ['abcd'], expected: '', note: 'nothing repeats' },
        { args: ['aa'], expected: 'a' },
        { args: ['aaaaa'], expected: 'aaaa', note: 'overlapping occurrences' },
        { args: ['abcabcabc'], expected: 'abcabc' },
        { args: ['mississippi'], expected: 'issi' },
        { args: ['leetcode'], expected: 'e' },
        { args: ['abab'], expected: 'ab' },
      ],
      hints: [
        'If a substring of length L repeats, so does a substring of length L - 1. That monotonic rule allows a binary search on L.',
        'For a fixed L, compute the rolling hash of every window of length L, and look for a hash seen before.',
        'Store the start positions by hash value, and compare the characters when a hash repeats, so a collision cannot hide a real repeat.',
      ],
      solution: {
        js: String.raw`function longestDupSubstring(s) {
  const n = s.length
  const M = 1000003
  const B = 31
  const find = (L) => {
    let pow = 1
    for (let i = 1; i < L; i++) pow = (pow * B) % M
    let h = 0
    for (let i = 0; i < L; i++) h = (h * B + s.charCodeAt(i)) % M
    const seen = new Map()
    for (let i = 0; ; i++) {
      const w = s.slice(i, i + L)
      const bucket = seen.get(h) ?? []
      for (const j of bucket) if (s.slice(j, j + L) === w) return i
      bucket.push(i)
      seen.set(h, bucket)
      if (i + L >= n) return -1
      h = (h - (s.charCodeAt(i) * pow) % M + M) % M
      h = (h * B + s.charCodeAt(i + L)) % M
    }
  }
  let lo = 0
  let hi = n - 1
  let best = ''
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    const i = find(mid)
    if (i >= 0) {
      lo = mid
      best = s.slice(i, i + mid)
    } else {
      hi = mid - 1
    }
  }
  return best
}`,
        py: String.raw`def longestDupSubstring(s):
    n = len(s)
    M = 1000003
    B = 31

    def find(L):
        h = 0
        for i in range(L):
            h = (h * B + ord(s[i])) % M
        pow_ = pow(B, L - 1, M)
        seen = {}
        i = 0
        while True:
            w = s[i:i + L]
            bucket = seen.setdefault(h, [])
            for j in bucket:
                if s[j:j + L] == w:
                    return i
            bucket.append(i)
            if i + L >= n:
                return -1
            h = (h - ord(s[i]) * pow_) % M
            h = (h * B + ord(s[i + L])) % M
            i += 1

    lo, hi = 0, n - 1
    best = ''
    while lo < hi:
        mid = (lo + hi + 1) // 2
        i = find(mid)
        if i >= 0:
            lo = mid
            best = s[i:i + mid]
        else:
            hi = mid - 1
    return best`,
      },
      explanation: 'Repeats are monotonic: if some substring of length L occurs twice, some substring of length L - 1 does too (drop its last character). So we binary search the largest L for which `find(L)` succeeds. `find(L)` hashes every window of length L with a rolling hash and stores the start indices per hash value; when a window hashes to a value seen before, the characters are compared, so a collision cannot cause a wrong answer. The checker accepts any longest answer because several substrings of the same length can repeat. The cost is O(n log n) on average, with string comparisons only on hash matches.',
      complexity: { time: 'O(n log n) average', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Find All Anagrams in a String', slug: 'find-all-anagrams-in-a-string', difficulty: 'medium' },
    { site: 'LeetCode', title: 'String Matching in an Array', slug: 'string-matching-in-an-array', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Repeated String Match', slug: 'repeated-string-match', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Count Binary Substrings', slug: 'count-binary-substrings', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Rotate String', slug: 'rotate-string', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Make The String Great', slug: 'make-the-string-great', difficulty: 'easy' },
    { site: 'LeetCode', title: 'String Compression', slug: 'string-compression', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Palindrome Pairs', slug: 'palindrome-pairs', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Substring with Concatenation of All Words', slug: 'substring-with-concatenation-of-all-words', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Maximum Number of Occurrences of a Substring', slug: 'maximum-number-of-occurrences-of-a-substring', difficulty: 'medium' },
    { site: 'HackerRank', title: 'Alternating Characters', slug: 'alternating-characters', difficulty: 'easy' },
    { site: 'HackerRank', title: 'Funny String', slug: 'funny-string', difficulty: 'easy' },
    { site: 'HackerRank', title: 'Special Palindrome Again', slug: 'special-palindrome-again', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'Why is naive string matching O(n · m) in the worst case?', options: ['Each of the n start positions can compare up to m characters before failing', 'The text must be sorted first', 'Each character is compared with every other character once', 'It always scans the text twice'], answer: 0, explain: 'Every start position may match most of the pattern before a mismatch, so the work per start can be m and there are about n starts.' },
    { q: 'What does pi[i] mean in the KMP prefix function?', options: ['The index where the pattern first matches', 'The length of the longest proper prefix of pattern[0..i] that is also a suffix of it', 'The number of characters equal to pattern[i]', 'The number of matches so far'], answer: 1, explain: 'The prefix function stores the longest border of each prefix. The search uses it to jump back after a mismatch.' },
    { q: 'After a mismatch in KMP, where does the pattern pointer go?', options: ['Back to 0', 'To pi[k - 1]', 'To k + 1', 'It stays where it is'], answer: 1, explain: 'pi[k - 1] is the longest border of the matched part, so those characters are already known to match the text just behind the pointer.' },
    { q: 'When a rolling hash slides by one, what is removed from the window hash?', options: ['The first character times B to the power m - 1', 'The last character', 'Nothing, the hash is recomputed from scratch', 'The character with the highest code'], answer: 0, explain: 'The outgoing character was the leading term of the polynomial. Subtract it, multiply by B and add the incoming character.' },
    { q: 'Why does a rolling-hash match still need a string comparison?', options: ['Hashes are always wrong', 'Two different strings can share a hash (a collision), so a match is only a candidate', 'The comparison makes the code faster', 'JavaScript numbers cannot be compared'], answer: 1, explain: 'A modulus makes collisions possible. Comparing the characters on each hash match keeps the answer exact.' },
    { q: 'Expand-around-centre finds palindromes. Why are there 2n - 1 centres in a string of length n?', options: ['One for each letter, plus one for each gap between letters', 'One for each pair of letters', 'It is always n squared', 'One per palindrome in the answer'], answer: 0, explain: 'Odd palindromes centre on a letter (n centres) and even palindromes centre on a gap between two letters (n - 1 gaps).' },
  ],
}
