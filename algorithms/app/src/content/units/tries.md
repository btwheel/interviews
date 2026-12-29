## The idea in one minute

Suppose you store 10,000 words and users ask "which words start with `pre`?". A hash set answers "is this exact word stored?" in O(1), but it cannot list prefixes: you would scan all 10,000 words. A sorted array with binary search finds the prefix range, but inserts are slow.

A **trie** (a prefix tree) stores words by their letters. Each node is one prefix, each edge is one letter, and every word is a path from the root. Words that share a start share the same nodes. A prefix question then costs the length of the prefix, no matter how many words are stored.

The trade is memory: each node holds links to its children, so a trie uses more space than a flat list of strings when the words share little. In interviews, say that trade out loud.

## How a trie is stored

Insert `"car"`, `"cart"` and `"cat"`. The root is the empty prefix. Each path is one word:

```text
root --c--> n1 --a--> n2 --r--> n3*    n3 = "car"  (end flag on)
                        |
                        +--t--> n4*    n4 = "cart" (end flag on)
                        |
                        +--t--> n5*    n5 = "cat"  (end flag on)

* = end-of-word flag
```

Here `n2` stands for the prefix `"ca"`. Its children are `r` and `t`, so the words `"car"` and `"cat"` leave it on different edges, and `"cart"` continues from `"car"`.

Each node stores two things:

- **children**: the outgoing letters, usually a `Map` from character to node (or an array of 26 slots when only lowercase letters are used).
- **end flag**: true when a stored word stops at this node.

The end flag matters because `"car"` is a prefix of `"cart"`. Without the flag, the node for `"car"` would not know that `"car"` was ever inserted.

## Insert, search, startsWith

All three walk one letter at a time from the root:

```js
function insert(root, word) {
  let node = root
  for (const ch of word) {
    if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false })
    node = node.children.get(ch)
  }
  node.end = true
}
```

- **insert**: create any missing node on the way, then set the end flag on the last node.
- **search(word)**: walk the letters; if a node is missing, the answer is false; otherwise return the flag of the last node.
- **startsWith(prefix)**: walk the letters; if a node is missing, the answer is false; otherwise return true. The flag does not matter, because the node exists only if some inserted word passes through it.

```text
startsWith("ca") on the trie above:
  root -> c (found) -> a (found)  => true         (cat, car, cart start with ca)
search("ca"):
  root -> c -> a found, but flag is off           => false
search("cat"):
  root -> c -> a -> t found, flag on              => true
startsWith("cb"):
  root -> c -> b missing                          => false
```

## Wildcards: branch with a DFS

A dot in a search matches any single letter. At a dot you cannot pick one child; you must try all of them. The DFS below explores each child and succeeds if any branch reaches a matching end:

```js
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
```

Without dots, a wildcard search costs O(L). Each dot can multiply the work by the number of children, so the worst case can touch every node.

## Shared trie with a count or a cache

Store extra data on each node when the question needs it:

- **A count** of words through the node answers "how many contacts start with this prefix?" in one walk.
- **The best few words** (for example the first three in sorted order) answers "suggestions for this prefix" without re-scanning. Build the cache once, insert the words in sorted order.
- **A word stored at the end node** lets a DFS report the whole word when it finds a match, which is how Word Search II works.

## Worked example: Longest Word in Dictionary

Input: `["m","mo","moo","mooo","moom"]`. A word qualifies only if every one of its prefixes is also a word. So the DFS may enter a child only when that child has the end flag.

Trie after inserting every word (end flags in brackets):

```text
root - m[*] - o[*] - o[*] - o[*]   "mooo"
                          \- m[*]   "moom"
```

DFS visits children in alphabetical order:

| Step | Node entered | Flag | Best so far | Note |
|---|---|---|---|---|
| 1 | m | yes | "m" | |
| 2 | mo | yes | "mo" | |
| 3 | moo | yes | "moo" | |
| 4 | moom (m before o) | yes | "moom" | length 4 |
| 5 | mooo | yes | "moom" | same length, not replaced |

The answer is `"moom"`, the smallest of the length-4 words. Had the DFS visited `o` before `m`, it would have returned `"mooo"` instead, so the sorted visit order matters.

## Worked example: Word Search II with one trie

The board is a grid; the words live in one trie. Start a DFS from every cell with the trie root:

```text
board:   o a
         e t          words: "oat", "tea"

from (0,0) 'o': root has 'o' -> node o
  neighbours: a (0,1) -> node oa
    neighbours: t (1,1) -> node oat   end flag: report "oat"
from (1,0) 'e': root has no 'e' -> return at once
```

Once a word is reported, clear its end flag so the same word is not added again. Marking a cell while it is in use (for example with `#`) stops a word from reusing it. When a node has no child for the next letter, return at once: that branch cannot lead to any word.

## Complexity cheat sheet

| Operation | Time | Notes |
|---|---|---|
| insert a word of length L | O(L) | creates at most L nodes |
| search or startsWith | O(L) | one node per letter |
| wildcard search, worst case | O(total nodes) | each dot branches |
| build from n words, total S characters | O(S) | |
| memory | O(S × alphabet) | each node may hold up to 26 children |
| Word Search II on R × C board | O(R × C × 4^L) worst case | pruning makes it far smaller |

## Common mistakes

- **Forgetting the end flag.** "app" and "apple" share nodes. Without a flag on "app", search("app") wrongly returns false after inserting only "apple".
- **Confusing search and startsWith.** startsWith ignores the flag; search needs it.
- **Mutating shared state in a DFS.** In a grid DFS, mark the cell and restore it after recursion, or the next start will see the wrong board.
- **Reporting a word twice.** Clear the word on the end node once it is found.
- **Forgetting to prune.** Without pruning, Word Search II revisits dead branches and times out.
- **Assuming the trie is small.** A node with a Map of children costs far more than one character. Say the memory trade-off in the answer.
- **Using a plain object for children with non-letter keys.** Keys like `"__proto__"` break plain objects. Use a Map in JavaScript.
- **Lexicographic order by accident.** Sorted DFS order is alphabetical only if you sort children; a Map keeps insertion order.

## How to spot it in an interview

- The question says "prefix", "starts with", "autocomplete", "suggestions" or "dictionary" of words.
- Many lookups on a fixed list of words, and some of them ask about prefixes, not whole words.
- A wildcard character in a search.
- Finding several words in a grid of letters.
- "Shortest root" or "longest prefix match" questions.

## What to say while solving

1. "A hash set answers exact matches but not prefixes. A trie answers both in the length of the word."
2. "Each node has a children map and an end flag, because one word can be a prefix of another."
3. "startsWith only needs the path to exist; search also needs the end flag."
4. "For a wildcard I branch with a DFS over all children, so the worst case can touch the whole trie."
5. "Edge cases: an empty trie, a word that is a prefix of another, duplicates, and a prefix longer than any word."
