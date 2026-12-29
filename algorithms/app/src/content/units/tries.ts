import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'tries',
  title: 'Tries',
  phase: 3,
  icon: 'trie',
  prereqs: ['binary-trees', 'hashing'],
  summary: 'A tree where each path spells a prefix, so words that share a start share their nodes and prefix questions cost the length of the word, not the size of the dictionary.',
  why: 'Autocomplete, spell checkers, IP routing and word games all ask "which stored words start with this?" A hash set answers exact matches fast but cannot list prefixes. A trie answers both, and its DFS over a grid or a dictionary is the same pattern you use in graph and backtracking units.',
  outcomes: [
    'Draw a trie for a list of words and explain why shared prefixes share nodes.',
    'Implement insert, search (exact word) and startsWith (prefix) with a children map and an end-of-word flag.',
    'Support a wildcard character by exploring every child at that position with a DFS.',
    'Find the shortest or longest stored word that satisfies a prefix rule, and return the answer in lexicographic order.',
    'Combine a trie with a grid DFS to find many words on a board, pruning branches that no word can continue.',
  ],
  signals: [
    '"Words that start with this prefix": a trie, or a sorted list with binary search.',
    '"Autocomplete" or "suggestions as the user types": a trie node that caches the best few words.',
    '"Replace a word with its shortest root" or "longest prefix match": walk the trie and stop at the first end flag.',
    '"Search with a wildcard like a dot": DFS over all children at the wildcard position.',
    '"Find all words on a grid": a trie of the words plus a DFS from every cell.',
    'Many lookups against the same word list, where a hash set would miss the prefix queries.',
  ],
  terms: [
    { term: 'Trie', tr: 'Trie (önek ağacı)', meaning: 'A tree where each edge is one character and each path from the root spells a string. The name comes from retrieval; it is pronounced "try".' },
    { term: 'Prefix', tr: 'Önek', meaning: 'The first few characters of a word. Every node in a trie stands for one prefix of the words below it.' },
    { term: 'End-of-word flag', tr: 'Sözcük sonu işareti', meaning: 'A boolean on a node that says a stored word ends here. Needed because "app" can be a word on the way to "apple".' },
    { term: 'Children map', tr: 'Çocuk haritası', meaning: 'The set of outgoing edges from a node, usually a Map from character to child node. A plain array of 26 slots is faster for lowercase letters.' },
    { term: 'Alphabet size', tr: 'Alfabe boyutu', meaning: 'How many different characters a node can have as children, for example 26 for lowercase English. It sets the memory cost per node.' },
    { term: 'Wildcard', tr: 'Joker karakter', meaning: 'A placeholder that matches any character. In the word-dictionary problem the dot matches any single letter.' },
    { term: 'Radix tree', tr: 'Radix ağacı', meaning: 'A compressed trie where chains of single-child nodes are merged into one edge with a longer label. Used in real routers and file systems.' },
    { term: 'Lexicographic order', tr: 'Sözlük sırası', meaning: 'Alphabetical order by character, comparing the first difference. "app" comes before "apple" because it is a prefix of it.' },
  ],
  template: {
    title: 'Trie with an end-of-word flag',
    js: String.raw`function makeNode() {
  return { children: new Map(), end: false }
}

function insert(root, word) {
  let node = root
  for (const ch of word) {
    if (!node.children.has(ch)) node.children.set(ch, makeNode())
    node = node.children.get(ch)
  }
  node.end = true
}

// Returns the node for a prefix, or null if the prefix is not in the trie
function findNode(root, prefix) {
  let node = root
  for (const ch of prefix) {
    node = node.children.get(ch)
    if (!node) return null
  }
  return node
}
// search(word): findNode(root, word)?.end === true
// startsWith(p): findNode(root, p) !== null`,
    py: String.raw`def insert(root, word):
    node = root
    for ch in word:
        node = node.setdefault(ch, {})   # child dict per letter
    node['#'] = True                     # end-of-word marker

def find_node(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node:
            return None
        node = node[ch]
    return node

# search(word): node is not None and '#' in node
# startsWith(p): find_node(root, p) is not None`,
  },
  complexity: [
    { op: 'Insert a word of length L', time: 'O(L)', space: 'O(L) new nodes at most' },
    { op: 'Search an exact word or startsWith a prefix', time: 'O(L)', space: 'O(1)' },
    { op: 'Wildcard search, worst case', time: 'O(total nodes)', space: 'O(L) recursion' },
    { op: 'Build from n words of total length S', time: 'O(S)', space: 'O(S × alphabet)' },
    { op: 'Find all words on an R × C board', time: 'O(R × C × 4^L) with pruning', space: 'O(total trie nodes)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Binary tree and BST visualisation', url: 'https://visualgo.net/en/bst', source: 'VisuAlgo', why: 'Not a trie, but the same node-and-edge drawing. Practise the tree picture here before the character-level version.', minutes: 10 },
    { kind: 'article', title: 'Trie (prefix tree)', url: 'https://en.wikipedia.org/wiki/Trie', source: 'Wikipedia', why: 'Definitions, the space trade-off against hash tables and the common variants such as the radix tree.', minutes: 12 },
    { kind: 'article', title: 'Trie data structure', url: 'https://www.geeksforgeeks.org/trie-insert-and-search/', source: 'GeeksforGeeks', why: 'Insert and search step by step with diagrams, then the prefix check.', minutes: 12 },
    { kind: 'course', title: 'Roadmap: trie problems', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Trie practice in the order most candidates use it, from implement-trie to word search on a grid.', minutes: 30 },
    { kind: 'docs', title: 'Map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map', source: 'MDN', why: 'The Map API used for the children of each node in the JavaScript solutions.', minutes: 8 },
  ],
  problems: [
    {
      id: 'implement-trie-prefix-tree',
      title: 'Implement Trie (Prefix Tree)',
      difficulty: 'medium',
      pattern: 'Children map with end flag',
      source: { site: 'LeetCode', slug: 'implement-trie-prefix-tree' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Design a class `Trie` with three methods:\n\n- `insert(word)` adds `word` to the trie.\n- `search(word)` returns `true` if `word` was inserted exactly, and `false` otherwise.\n- `startsWith(prefix)` returns `true` if some inserted word starts with `prefix`, and `false` otherwise.\n\nWords and prefixes use lowercase English letters.\n\n**Constraints:** at most 3 * 10^4 calls in total, and each word or prefix has between 1 and 2000 letters.',
      kind: 'class',
      fn: 'Trie',
      params: [],
      methods: [
        { name: 'insert', params: [{ name: 'word', type: 'string' }], returns: 'void' },
        { name: 'search', params: [{ name: 'word', type: 'string' }], returns: 'boolean' },
        { name: 'startsWith', params: [{ name: 'prefix', type: 'string' }], returns: 'boolean' },
      ],
      returns: 'any',
      tests: [
        { args: [['Trie', 'insert', 'search', 'search', 'startsWith', 'insert', 'search'], [[], ['apple'], ['apple'], ['app'], ['app'], ['app'], ['app']]], expected: [null, null, true, false, true, null, true], note: 'a prefix is not a word until inserted' },
        { args: [['Trie', 'search', 'startsWith', 'insert', 'startsWith', 'search'], [[], ['a'], ['a'], ['a'], ['a'], ['a']]], expected: [null, false, false, null, true, true], note: 'empty trie' },
        { args: [['Trie', 'insert', 'insert', 'search', 'startsWith', 'search', 'startsWith'], [[], ['car'], ['cart'], ['car'], ['carp'], ['cart'], ['cat']]], expected: [null, null, null, true, false, true, false], note: 'shared prefix, different branches' },
        { args: [['Trie', 'insert', 'search', 'insert', 'search', 'startsWith'], [[], ['hello'], ['hell'], ['hell'], ['hello'], ['hel']]], expected: [null, null, false, null, true, true], note: 'longer word inserted first' },
        { args: [['Trie', 'insert', 'insert', 'search'], [[], ['dog'], ['dog'], ['dog']]], expected: [null, null, null, true], note: 'inserting twice is harmless' },
      ],
      hints: [
        'Each node needs links to its children and a flag for "a word ends here". Which one does search need that startsWith does not?',
        'Walk the characters. Create missing children on insert. For search and startsWith, stop when a child is missing; then check the flag only for search.',
      ],
      solution: {
        js: String.raw`class Trie {
  constructor() {
    this.root = { children: new Map(), end: false }
  }
  insert(word) {
    let node = this.root
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false })
      node = node.children.get(ch)
    }
    node.end = true
  }
  findNode(prefix) {
    let node = this.root
    for (const ch of prefix) {
      node = node.children.get(ch)
      if (!node) return null
    }
    return node
  }
  search(word) {
    const node = this.findNode(word)
    return node !== null && node.end
  }
  startsWith(prefix) {
    return this.findNode(prefix) !== null
  }
}`,
        py: String.raw`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['#'] = True

    def findNode(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self.findNode(word)
        return node is not None and '#' in node

    def startsWith(self, prefix):
        return self.findNode(prefix) is not None`,
      },
      explanation: 'A node is a set of children plus a flag. Insert creates missing nodes along the word and sets the flag on the last one. startsWith only needs the node for the prefix to exist, because any stored word through it begins with the prefix. search needs that node and its flag. Both the string walk and the node count are proportional to the length of the word, not the number of words stored. The Python version marks the end with a "#" key, which cannot clash with a lowercase letter.',
      complexity: { time: 'O(L) per call, L word length', space: 'O(total characters)' },
    },
    {
      id: 'design-add-and-search-words-data-structure',
      title: 'Design Add and Search Words Data Structure',
      difficulty: 'medium',
      pattern: 'Trie with wildcard DFS',
      source: { site: 'LeetCode', slug: 'design-add-and-search-words-data-structure' },
      lists: ['blind75', 'neetcode150', 'grind75'],
      statement: 'Design a class `WordDictionary` that stores words and supports searches with a wildcard.\n\n- `addWord(word)` adds `word` to the structure.\n- `search(word)` returns `true` if some added word matches `word`. A dot `.` in `word` matches any single letter. Otherwise letters must match exactly.\n\n**Example:** after adding "bad", "dad", "mad", `search("pad")` is `false`, `search(".ad")` is `true`, and `search("b..")` is `true`.\n\n**Constraints:** words use lowercase letters, and at most 3 * 10^4 calls in total.',
      kind: 'class',
      fn: 'WordDictionary',
      params: [],
      methods: [
        { name: 'addWord', params: [{ name: 'word', type: 'string' }], returns: 'void' },
        { name: 'search', params: [{ name: 'word', type: 'string' }], returns: 'boolean' },
      ],
      returns: 'any',
      tests: [
        { args: [['WordDictionary', 'addWord', 'addWord', 'addWord', 'search', 'search', 'search', 'search'], [[], ['bad'], ['dad'], ['mad'], ['pad'], ['bad'], ['.ad'], ['b..']]], expected: [null, null, null, null, false, true, true, true], note: 'the example' },
        { args: [['WordDictionary', 'addWord', 'search', 'search', 'search'], [[], ['a'], ['a'], ['.'], ['b']]], expected: [null, null, true, true, false], note: 'single letter and a dot' },
        { args: [['WordDictionary', 'addWord', 'addWord', 'search', 'search', 'search'], [[], ['at'], ['and'], ['a'], ['.nd'], ['an.']]], expected: [null, null, null, false, true, true], note: 'a prefix alone is not a word' },
        { args: [['WordDictionary', 'addWord', 'addWord', 'search', 'search'], [[], ['word'], ['wor'], ['wo.'], ['....']]], expected: [null, null, null, true, true], note: 'lengths must match' },
        { args: [['WordDictionary', 'search', 'addWord', 'search'], [[], ['x'], ['x'], ['x']]], expected: [null, false, null, true], note: 'empty dictionary first' },
        { args: [['WordDictionary', 'addWord', 'search', 'search'], [[], ['cat'], ['ca'], ['cat.']]], expected: [null, null, false, false], note: 'wildcard longer than any word' },
      ],
      hints: [
        'Store the words in a trie as before. What changes when the search character is a dot?',
        'For a dot, try every child of the current node and return true if any of them leads to a match. Recurse with the next index.',
      ],
      solution: {
        js: String.raw`class WordDictionary {
  constructor() {
    this.root = { children: new Map(), end: false }
  }
  addWord(word) {
    let node = this.root
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false })
      node = node.children.get(ch)
    }
    node.end = true
  }
  search(word) {
    const dfs = (node, i) => {
      if (i === word.length) return node.end
      const ch = word[i]
      if (ch === '.') {
        for (const child of node.children.values()) if (dfs(child, i + 1)) return true
        return false
      }
      const next = node.children.get(ch)
      return next !== undefined && dfs(next, i + 1)
    }
    return dfs(this.root, 0)
  }
}`,
        py: String.raw`class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['#'] = True

    def search(self, word):
        def dfs(node, i):
            if i == len(word):
                return '#' in node
            ch = word[i]
            if ch == '.':
                return any(dfs(child, i + 1) for key, child in node.items() if key != '#')
            return ch in node and dfs(node[ch], i + 1)
        return dfs(self.root, 0)`,
      },
      explanation: 'Exact letters follow one child, as in a normal trie search. A dot branches: it must find a match through at least one child, so the search explores them with a DFS. The recursion depth is the word length. Without a dot the cost is O(L). With many dots the worst case can touch every node, which is why the wildcard search costs more than a plain trie lookup.',
      complexity: { time: 'O(L) with no dots, O(total nodes) worst case', space: 'O(L) recursion' },
    },
    {
      id: 'longest-word-in-dictionary',
      title: 'Longest Word in Dictionary',
      difficulty: 'medium',
      pattern: 'Trie DFS through end nodes',
      source: { site: 'LeetCode', slug: 'longest-word-in-dictionary' },
      statement: 'Given an array of strings `words`, return the longest word that can be built one character at a time. Every prefix of that word, of every length, must also be in `words`.\n\nIf more than one word has the longest length, return the one that is smallest in lexicographic order. If no word qualifies, return the empty string.\n\n**Example:** `words = ["w","wo","wor","worl","world"]` returns `"world"`.\n\n**Constraints:** `1 <= words.length <= 1000`, and each word has between 1 and 30 lowercase letters.',
      fn: 'longestWord',
      params: [{ name: 'words', type: 'string[]' }],
      returns: 'string',
      tests: [
        { args: [['w', 'wo', 'wor', 'worl', 'world']], expected: 'world', note: 'the example' },
        { args: [['a', 'banana', 'app', 'appl', 'ap', 'apply', 'apple']], expected: 'apple', note: 'apple and apply tie, apple is smaller' },
        { args: [['b', 'a']], expected: 'a', note: 'two single letters, the smaller one wins' },
        { args: [['x', 'xy', 'yz']], expected: 'xy', note: 'yz has no prefix y' },
        { args: [['ab', 'abc']], expected: '', note: 'no word has its first letter, so nothing qualifies' },
        { args: [['m', 'mo', 'moo', 'mooo', 'moom']], expected: 'moom', note: 'a tie broken by the later letter' },
      ],
      hints: [
        'A word qualifies when every prefix is itself a word. In a trie, that means the path from the root only passes through end-of-word nodes.',
        'Run a DFS from the root that only enters children marked as end-of-word. Track the best answer, and visit children in alphabetical order so that ties keep the smaller word.',
      ],
      solution: {
        js: String.raw`function longestWord(words) {
  const root = { children: new Map(), end: false }
  for (const w of words) {
    let node = root
    for (const ch of w) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false })
      node = node.children.get(ch)
    }
    node.end = true
  }
  let best = ''
  const dfs = (node, path) => {
    if (path.length > best.length) best = path
    for (const ch of [...node.children.keys()].sort()) {
      const child = node.children.get(ch)
      if (child.end) dfs(child, path + ch)
    }
  }
  dfs(root, '')
  return best
}`,
        py: String.raw`def longestWord(words):
    trie = {}
    for w in words:
        node = trie
        for ch in w:
            node = node.setdefault(ch, {})
        node['#'] = True
    best = ''

    def dfs(node, path):
        nonlocal best
        if len(path) > len(best):
            best = path
        for ch in sorted(k for k in node if k != '#'):
            if '#' in node[ch]:
                dfs(node[ch], path + ch)

    dfs(trie, '')
    return best`,
      },
      explanation: 'Only end-of-word nodes are entered, so each word the DFS reaches has all of its prefixes stored. Children are visited in alphabetical order, so the first word found at each length is the smallest one, and a longer word replaces the best only when it is strictly longer. The trie stores every character once, so the walk is linear in the total size of the input.',
      complexity: { time: 'O(S), S total characters', space: 'O(S)' },
    },
    {
      id: 'replace-words',
      title: 'Replace Words',
      difficulty: 'medium',
      pattern: 'Shortest prefix match',
      source: { site: 'LeetCode', slug: 'replace-words' },
      lists: ['top150'],
      statement: 'You get a `dictionary` of root words and a `sentence` of words separated by single spaces. Replace every word in the sentence that starts with a root by the shortest root it starts with. Words with no matching root stay as they are.\n\nReturn the new sentence.\n\n**Example:** `dictionary = ["cat","bat","rat"]`, `sentence = "the cattle was rattled by the battery"` returns `"the cat was rat by the bat"`.\n\n**Constraints:** `1 <= dictionary.length <= 1000`, and the sentence has at most 1000 characters.',
      fn: 'replaceWords',
      params: [{ name: 'dictionary', type: 'string[]' }, { name: 'sentence', type: 'string' }],
      returns: 'string',
      tests: [
        { args: [['cat', 'bat', 'rat'], 'the cattle was rattled by the battery'], expected: 'the cat was rat by the bat', note: 'the example' },
        { args: [['a', 'aa', 'aaa', 'aaaa'], 'a aa a aaaa aaa aaa aaa aaaaaa bbb baba ababa'], expected: 'a a a a a a a a bbb baba a', note: 'the shortest root wins every time' },
        { args: [['ca'], 'cat'], expected: 'ca', note: 'a root can be shorter than the word' },
        { args: [['ab', 'bc'], 'xyz'], expected: 'xyz', note: 'no root matches' },
        { args: [['cat', 'cats'], 'cats cat'], expected: 'cat cat', note: 'both roots match, the shorter one is used' },
        { args: [[], 'hello world'], expected: 'hello world', note: 'empty dictionary' },
      ],
      hints: [
        'Build a trie of the roots. For each word, walk its letters and stop at the first end-of-word node you reach.',
        'If the walk falls off the trie before an end flag, keep the whole word. Otherwise keep only the prefix up to that flag.',
      ],
      solution: {
        js: String.raw`function replaceWords(dictionary, sentence) {
  const root = { children: new Map(), end: false }
  for (const w of dictionary) {
    let node = root
    for (const ch of w) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false })
      node = node.children.get(ch)
    }
    node.end = true
  }
  return sentence.split(' ').map((word) => {
    let node = root
    for (let i = 0; i < word.length; i++) {
      node = node.children.get(word[i])
      if (!node) break
      if (node.end) return word.slice(0, i + 1)
    }
    return word
  }).join(' ')
}`,
        py: String.raw`def replaceWords(dictionary, sentence):
    trie = {}
    for w in dictionary:
        node = trie
        for ch in w:
            node = node.setdefault(ch, {})
        node['#'] = True
    out = []
    for word in sentence.split(' '):
        node = trie
        result = word
        for i, ch in enumerate(word):
            if ch not in node:
                break
            node = node[ch]
            if '#' in node:
                result = word[:i + 1]
                break
        out.append(result)
    return ' '.join(out)`,
      },
      explanation: 'Walking the trie from the first letter finds the roots of a word in the order of their length. The first end flag you pass is the shortest matching root, so you stop there. A word that falls off the trie has no root, and the loop leaves it unchanged. Each word costs its own length, and the dictionary is read once when the trie is built.',
      complexity: { time: 'O(D + S) for D root characters and S sentence characters', space: 'O(D)' },
    },
    {
      id: 'search-suggestions-system',
      title: 'Search Suggestions System',
      difficulty: 'medium',
      pattern: 'Trie with top-3 cache at each node',
      source: { site: 'LeetCode', slug: 'search-suggestions-system' },
      statement: 'You get an array `products` of product names and a string `searchWord`. As the user types each letter of `searchWord`, show up to three product names that start with the typed prefix. Return the suggestions for each prefix, in the order the user types.\n\nEach suggestion list has the lexicographically smallest matches first. If fewer than three match, return all of them. If none match, return an empty list.\n\n**Example:** `products = ["mobile","mouse","moneypot","monitor","mousepad"]`, `searchWord = "mouse"` returns `[["mobile","moneypot","monitor"],["mobile","moneypot","monitor"],["mouse","mousepad"],["mouse","mousepad"],["mouse","mousepad"]]`.\n\n**Constraints:** `1 <= products.length <= 1000`, and product names and the search word use lowercase letters.',
      fn: 'suggestedProducts',
      params: [{ name: 'products', type: 'string[]' }, { name: 'searchWord', type: 'string' }],
      returns: 'string[][]',
      tests: [
        { args: [['mobile', 'mouse', 'moneypot', 'monitor', 'mousepad'], 'mouse'], expected: [['mobile', 'moneypot', 'monitor'], ['mobile', 'moneypot', 'monitor'], ['mouse', 'mousepad'], ['mouse', 'mousepad'], ['mouse', 'mousepad']], note: 'the example' },
        { args: [['havana'], 'havana'], expected: [['havana'], ['havana'], ['havana'], ['havana'], ['havana'], ['havana']], note: 'one product matches every prefix' },
        { args: [['bag', 'baggage', 'banner', 'box', 'cloths'], 'bags'], expected: [['bag', 'baggage', 'banner'], ['bag', 'baggage', 'banner'], ['bag', 'baggage'], []], note: 'the last prefix matches nothing' },
        { args: [['apple'], 'z'], expected: [[]], note: 'no product starts with z' },
        { args: [['ab', 'abc', 'abcd', 'abcde'], 'abc'], expected: [['ab', 'abc', 'abcd'], ['ab', 'abc', 'abcd'], ['abc', 'abcd', 'abcde']], note: 'the cut-off changes with the prefix' },
      ],
      hints: [
        'Sort the products first. Then the first three you meet under a prefix are the smallest three.',
        'Insert the sorted products into a trie. At each node keep at most three words, which are the first three that pass through it. Then the answer for a prefix is that node cache.',
      ],
      solution: {
        js: String.raw`function suggestedProducts(products, searchWord) {
  const root = { children: new Map(), top: [] }
  for (const p of [...products].sort()) {
    let node = root
    for (const ch of p) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), top: [] })
      node = node.children.get(ch)
      if (node.top.length < 3) node.top.push(p)
    }
  }
  const out = []
  let node = root
  for (const ch of searchWord) {
    node = node ? node.children.get(ch) : undefined
    out.push(node ? node.top : [])
  }
  return out
}`,
        py: String.raw`def suggestedProducts(products, searchWord):
    root = {'kids': {}, 'top': []}
    for p in sorted(products):
        node = root
        for ch in p:
            node = node['kids'].setdefault(ch, {'kids': {}, 'top': []})
            if len(node['top']) < 3:
                node['top'].append(p)
    out = []
    node = root
    for ch in searchWord:
        node = node['kids'].get(ch) if node else None
        out.append(node['top'] if node else [])
    return out`,
      },
      explanation: 'The simple way sorts the products and scans for each prefix, which costs O(n) per keystroke. Here each trie node stores the first three sorted words that pass through it, so the work for a keystroke is one step down the trie. Because products are inserted in sorted order, the first three to reach a node are the smallest three with that prefix. Building the cache costs the total length of the products.',
      complexity: { time: 'O(S log n + L) with S total characters, L search length', space: 'O(S)' },
    },
    {
      id: 'contacts',
      title: 'Contacts',
      difficulty: 'medium',
      pattern: 'Trie with a count per node',
      source: { site: 'HackerRank', slug: 'contacts' },
      statement: 'You get a list of queries. Each query is either `["add", name]`, which stores a contact name, or `["find", partial]`, which asks how many stored names start with `partial`.\n\nReturn the answers to the `find` queries, in order.\n\n**Example:** queries `["add","hack"], ["add","hackerrank"], ["find","hac"], ["find","hak"]` return `[2, 0]`.\n\n**Constraints:** names and partial strings use lowercase letters and have at most 21 characters.',
      fn: 'contacts',
      params: [{ name: 'queries', type: 'string[][]' }],
      returns: 'number[]',
      tests: [
        { args: [[['add', 'hack'], ['add', 'hackerrank'], ['find', 'hac'], ['find', 'hak']]], expected: [2, 0], note: 'the example' },
        { args: [[['add', 'ab'], ['find', 'a'], ['find', 'ab'], ['find', 'b']]], expected: [1, 1, 0] },
        { args: [[['add', 'x'], ['find', 'x'], ['find', 'xy']]], expected: [1, 0], note: 'a word counts for its own prefix' },
        { args: [[['find', 'a']]], expected: [0], note: 'no contacts yet' },
        { args: [[['add', 'abc'], ['add', 'abd'], ['add', 'ab'], ['find', 'ab'], ['find', 'abd'], ['find', 'c']]], expected: [3, 1, 0], note: 'counts overlap' },
        { args: [[['add', 'zzz'], ['find', 'zzz'], ['find', 'zz'], ['find', 'z']]], expected: [1, 1, 1], note: 'every prefix of one name' },
      ],
      hints: [
        'Store each contact letter by letter in a trie. What extra number on each node would answer "how many names pass through here" in one walk?',
        'Add 1 to the count of every node on the path when you add a name. For a find, walk the partial string and read the count, or return 0 when the path breaks.',
      ],
      solution: {
        js: String.raw`function contacts(queries) {
  const root = { children: new Map(), count: 0 }
  const out = []
  for (const [op, value] of queries) {
    let node = root
    if (op === 'add') {
      for (const ch of value) {
        if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), count: 0 })
        node = node.children.get(ch)
        node.count++
      }
    } else {
      for (const ch of value) {
        node = node.children.get(ch)
        if (!node) break
      }
      out.push(node ? node.count : 0)
    }
  }
  return out
}`,
        py: String.raw`def contacts(queries):
    root = {'kids': {}, 'count': 0}
    out = []
    for op, value in queries:
        node = root
        if op == 'add':
            for ch in value:
                node = node['kids'].setdefault(ch, {'kids': {}, 'count': 0})
                node['count'] += 1
        else:
            for ch in value:
                node = node['kids'].get(ch)
                if node is None:
                    break
            out.append(node['count'] if node is not None else 0)
    return out`,
      },
      explanation: 'Each node holds the number of stored names that pass through it. Adding a name increments every node on its path. A find walks the partial string and reads the count where the walk ends. If the path breaks, no name has that prefix, so the answer is 0. Each query costs the length of its string, no matter how many names are stored.',
      complexity: { time: 'O(L) per query', space: 'O(S) for S total characters' },
    },
    {
      id: 'word-search-ii',
      title: 'Word Search II',
      difficulty: 'hard',
      pattern: 'Trie with grid DFS and pruning',
      source: { site: 'LeetCode', slug: 'word-search-ii' },
      lists: ['neetcode150'],
      statement: 'Given an `m x n` board of letters and a list of `words`, return every word from the list that can be built on the board. A word is built from letters of adjacent cells, where adjacent means horizontally or vertically neighbouring. The same cell cannot be used twice in one word.\n\nThe answer can be in any order.\n\n**Example:** `board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]]`, `words = ["oath","pea","eat","rain"]` returns `["eat","oath"]`.\n\n**Constraints:** the board is at most 12 × 12, and each word has between 1 and 10 letters.',
      fn: 'findWords',
      params: [{ name: 'board', type: 'string[][]' }, { name: 'words', type: 'string[]' }],
      returns: 'string[]',
      compare: 'unordered',
      tests: [
        { args: [[['o', 'a', 'a', 'n'], ['e', 't', 'a', 'e'], ['i', 'h', 'k', 'r'], ['i', 'f', 'l', 'v']], ['oath', 'pea', 'eat', 'rain']], expected: ['eat', 'oath'], note: 'the example' },
        { args: [[['a', 'b'], ['c', 'd']], ['abcb']], expected: [], note: 'a cell cannot be reused' },
        { args: [[['a']], ['a', 'b']], expected: ['a'], note: 'one cell' },
        { args: [[['a', 'a']], ['a', 'aa', 'aaa']], expected: ['a', 'aa'], note: 'a word longer than the board does not fit' },
        { args: [[['x']], ['y']], expected: [], note: 'no letter matches' },
        { args: [[['a', 'b'], ['c', 'd']], ['ab', 'cd', 'ac', 'bd']], expected: ['ab', 'cd', 'ac', 'bd'], note: 'all four neighbours' },
      ],
      hints: [
        'Searching each word separately repeats work. What if all words lived in one trie, so one walk from each cell checks every word at once?',
        'Start a DFS from every cell with the trie root. Stop as soon as the letter has no child, mark the cell while you are inside it, and clear the word once you find it so it is reported only once.',
      ],
      solution: {
        js: String.raw`function findWords(board, words) {
  const root = { children: new Map(), word: null }
  for (const w of words) {
    let node = root
    for (const ch of w) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), word: null })
      node = node.children.get(ch)
    }
    node.word = w
  }
  const rows = board.length
  const cols = board[0].length
  const found = []
  const dfs = (r, c, parent) => {
    const ch = board[r][c]
    const node = parent.children.get(ch)
    if (!node) return
    if (node.word !== null) {
      found.push(node.word)
      node.word = null
    }
    board[r][c] = '#'
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] !== '#') dfs(nr, nc, node)
    }
    board[r][c] = ch
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) dfs(r, c, root)
  return found
}`,
        py: String.raw`def findWords(board, words):
    trie = {}
    for w in words:
        node = trie
        for ch in w:
            node = node.setdefault(ch, {})
        node['#'] = w
    rows, cols = len(board), len(board[0])
    found = []

    def dfs(r, c, parent):
        ch = board[r][c]
        node = parent.get(ch)
        if node is None:
            return
        if '#' in node:
            found.append(node.pop('#'))
        board[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] != '#':
                dfs(nr, nc, node)
        board[r][c] = ch

    for r in range(rows):
        for c in range(cols):
            dfs(r, c, trie)
    return found`,
      },
      explanation: 'A plain search per word costs a full grid walk for each one. With one trie, a single DFS from a cell follows every word that starts there and stops at the first letter that no word continues. Clearing a word after it is found avoids duplicates, and the marker on the board keeps one word from using a cell twice. Removing finished branches is the pruning that makes large boards practical; without it the search revisits dead ends.',
      complexity: { time: 'O(R × C × 4^L) worst case, much less with pruning', space: 'O(total trie nodes + L)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Search Suggestions System', slug: 'search-suggestions-system', difficulty: 'medium', lists: ['top150'] },
    { site: 'LeetCode', title: 'Map Sum Pairs', slug: 'map-sum-pairs', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum XOR of Two Numbers in an Array', slug: 'maximum-xor-of-two-numbers-in-an-array', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Prefix and Suffix Search', slug: 'prefix-and-suffix-search', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Word Break', slug: 'word-break', difficulty: 'medium', lists: ['blind75', 'neetcode150', 'grind75', 'top150'] },
    { site: 'LeetCode', title: 'Longest Common Prefix', slug: 'longest-common-prefix', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Implement Magic Dictionary', slug: 'implement-magic-dictionary', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Stream of Characters', slug: 'stream-of-characters', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Palindrome Pairs', slug: 'palindrome-pairs', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Concatenated Words', slug: 'concatenated-words', difficulty: 'hard' },
    { site: 'HackerRank', title: 'Contacts', slug: 'ctci-contacts', difficulty: 'medium', lists: ['hackerrank-kit'] },
  ],
  quiz: [
    { q: 'What does a trie store on each node that a plain tree of words would not?', options: ['A sorted list of all words', 'A children map and an end-of-word flag', 'A copy of the whole dictionary', 'A hash of the word'], answer: 1, explain: 'The children map gives the next letters, and the flag says a stored word ends at this node, which matters when one word is a prefix of another.' },
    { q: 'Why is startsWith checked without looking at the end-of-word flag?', options: ['Prefixes are always stored', 'Any stored word that passes the node begins with the prefix, so the node existing is enough', 'The flag is always true', 'It is not needed for search either'], answer: 1, explain: 'If the path exists, some inserted word went through it and therefore starts with the prefix. The flag only matters when the whole string must be a word.' },
    { q: 'Your dictionary has n words of total length S. What is the cost of one exact search for a word of length L?', options: ['O(n)', 'O(S)', 'O(L)', 'O(log n)'], answer: 2, explain: 'A search follows one node per letter, so the cost depends on the word length, not on how many words are stored.' },
    { q: 'In a wildcard search, what does a dot require?', options: ['Only the first child', 'Trying every child at that position with a DFS', 'Failing immediately', 'Sorting the children first'], answer: 1, explain: 'The dot matches any letter, so each child is a possible branch. The DFS explores them and succeeds if any branch reaches a matching end.' },
    { q: 'Why do Word Search II solutions put all words in one trie?', options: ['Tries use less memory than strings', 'One grid walk can check every word that shares a start, and dead branches prune the search', 'Grids need sorted words', 'Hash sets cannot store strings'], answer: 1, explain: 'With one trie, a DFS from a cell follows all words that begin there at once, and stops early when no word continues.' },
    { q: 'For "longest word that can be built one letter at a time", which trie rule decides a valid word?', options: ['Every node on its path must be an end-of-word node', 'The word must be the last one inserted', 'The word must have no children', 'Only the first letter is checked'], answer: 0, explain: 'Every prefix of a valid word must itself be a stored word, so every node on the path must carry the end-of-word flag.' },
  ],
}
