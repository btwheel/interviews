## The idea in one minute

A **pattern** is the short string you look for. A **text** is the long string you search in. The obvious method tries every start position in the text and compares the pattern character by character. That is O(n · m) work for a text of length n and a pattern of length m.

The waste is in the restarts. After a mismatch, the naive method forgets everything it matched and starts again one position later, even though those matched characters tell you a lot about the text ahead. The string algorithms in this unit remember that information instead:

- **KMP** precomputes where the pattern can fall back to after a mismatch, so the text pointer never moves backwards.
- **Rabin-Karp** turns each window into a number that can be updated in O(1) as the window slides.
- **Prefix-function tricks** answer questions about repeats, borders and palindromes with the same table.

## Naive matching and why it is slow

```text
text:     a a a a b
pattern:  a a b
start 0:  a=a a=a a!=b        fail after 3 comparisons
start 1:  a=a a=a a!=b        fail after 3 comparisons
start 2:  a=a a=a b=b         match at 2
```

Each start can match most of the pattern before it fails, so the cost per start can be m, and there are about n starts. Worst case: text `aaaa...ab` with pattern `aaa...ab`. Every start does almost m comparisons.

## The prefix function (KMP)

For a pattern `p` of length m, define `pi[i]` as the length of the longest **proper border** of `p[0..i]`. A border is a prefix that is also a suffix, and "proper" means shorter than the whole piece. Trace for `aabaa`:

```text
index:   0   1   2   3   4
char:    a   a   b   a   a
pi:      0   1   0   1   2
```

Read `pi[4] = 2` as: the prefix `aa` is also the suffix `aa` of `aabaa`. Read `pi[2] = 0`: no proper prefix of `aab` is also its suffix. Building the table reuses itself: to extend a border of length `k` by character `c`, check `p[k]`; if it differs, fall back to `pi[k - 1]` and try again. Each character is pushed and popped at most once, so the table costs O(m).

## How the search uses the table

Walk the text with a pointer `t` and keep `k`, how many pattern characters currently match.

```text
pattern = aabaa   (pi = 0 1 0 1 2)
text    = a a b a a b a a
          0 1 2 3 4 5 6 7

i  text  k before  compare          action               k after
0   a       0      p[0]=a  match     k = 1                1
1   a       1      p[1]=a  match     k = 2                2
2   b       2      p[2]=b  match     k = 3                3
3   a       3      p[3]=a  match     k = 4                4
4   a       4      p[4]=a  match     k = 5 = m -> hit at 0  pi[4] = 2
5   b       2      p[2]=b  match     k = 3                3
6   a       3      p[3]=a  match     k = 4                4
7   a       4      p[4]=a  match     k = 5 = m -> hit at 3  pi[4] = 2
```

Hits: indices 0 and 3. After a mismatch with `k > 0`, KMP does `k = pi[k - 1]` and compares again. The text pointer `i` only moves forward, so the total work is O(n + m).

## Complexity cheat sheet

| Method | Time | Space | Use when |
|---|---|---|---|
| Naive | O(n · m) | O(1) | Tiny inputs, or you need to explain the baseline |
| KMP | O(n + m) | O(m) | One pattern, guaranteed linear time |
| Rabin-Karp | O(n + m) average, O(n · m) worst | O(1) | Many patterns or many lengths, with a hash |
| Prefix-function tricks | O(n) | O(n) | Repeats, borders, shortest palindrome |
| Expand around centre | O(n²) | O(1) | Short strings, or a palindrome answer you can write quickly |
| Manacher | O(n) | O(n) | Every palindrome radius, linear time |

## Rabin-Karp: rolling hashes

Treat a window as a number written in base `B`. For the window `w` of length m, its hash is `w[0]·B^(m-1) + w[1]·B^(m-2) + ... + w[m-1]`, computed modulo a prime `M`.

When the window slides right by one character:

```text
h_new = (h_old - outgoing * B^(m-1)) * B + incoming     (all modulo M)
```

Each slide is O(1). Compute the hash of the pattern once. A window whose hash equals the pattern's hash is a **candidate**. Different strings can share a hash, which is a **collision**, so compare the characters before you report a match.

> **Modulus choice.** Keep `M` small enough that `h * B` stays below 2^53 in JavaScript. A prime near 10^6 with a small base like 31 is enough for teaching. Python integers do not overflow, but the same code should give the same answers in both languages.

## Palindromes: expand around every centre

A palindrome mirrors around its middle. There are `2n - 1` centres: each character (odd length) and each gap between two characters (even length). From each centre, grow outward while the ends match.

```js
function longestPalindrome(s) {
  let best = [0, 0]
  const grow = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++ }
    return [l + 1, r - 1]
  }
  for (let c = 0; c < s.length; c++) {
    for (const [l, r] of [grow(c, c), grow(c, c + 1)]) {
      if (r - l > best[1] - best[0]) best = [l, r]
    }
  }
  return s.slice(best[0], best[1] + 1)
}
```

Each centre costs up to O(n), so the total is O(n²). That is fast enough for most interview sizes. **Manacher's algorithm** reuses earlier palindromes to avoid rescanning and runs in O(n). Know that it exists and what it solves; you rarely need to write it live.

## The Z-function, briefly

`z[i]` is the length of the longest substring starting at `i` that matches a prefix of the string. Computing the Z-array on `pattern + "#" + text` finds every occurrence in O(n + m), just like KMP. It is an alternative with a different mental model. Use KMP if you already know it.

## Worked example: a borders question

Question: is `abcabcab` built by repeating a piece? Is the longest border the answer?

```text
s = a b c a b c a b       (n = 8)
pi:  0 0 0 1 2 3 4 5
pi[7] = 5  -> longest border "abcab" (prefix and suffix of length 5)
period = n - 5 = 3
8 % 3 = 2  -> not zero -> not a full repeat -> false
```

A full repeat needs the period to divide the length. `abcabc` (period 3) repeats cleanly; `abcabcab` does not.

## Common mistakes

- **Restarting the text pointer.** In KMP the text index only increases. If you reset `i` after a mismatch you are back to O(n · m).
- **Forgetting the fallback.** When `k > 0` and the next character differs, set `k = pi[k - 1]` and compare again. Setting `k = 0` misses matches.
- **Off-by-one in the hit index.** A match ending at index `i` starts at `i - m + 1`.
- **Trusting a hash match.** Compare the strings before you report it.
- **Negative modulo in JavaScript.** `(h - x) % M` can be negative. Add `M` before taking the modulo again.
- **Using the wrong border.** The longest border is `pi[n - 1]`. A shorter border is not the answer to "longest".
- **Palindrome centres.** Odd and even palindromes need separate starting points, `(c, c)` and `(c, c + 1)`.

## How to spot it in an interview

- "Find all occurrences of a pattern" or "first index of" in a text: KMP, or Rabin-Karp when you need a hash of many windows.
- "Longest prefix that is also a suffix", "shortest period", "can be built by repeating": the prefix function.
- "Palindrome", "after one deletion", "add characters to make it a palindrome": two pointers or expand around centres, and the prefix function for the shortest version.
- "Longest substring that appears twice": binary search the length and hash the windows.

## What to say while solving

1. "Brute force tries every start and compares, O(n · m) time, O(1) space."
2. "KMP precomputes the longest border of each prefix, so after a mismatch I jump instead of restarting. Total O(n + m)."
3. "For repeats I only need the prefix function at the last index: the smallest period is n minus that border."
4. "A rolling hash updates each window in O(1). I compare the characters on every hash match because collisions are possible."
5. "Edge cases: empty string, pattern longer than text, a single character, and a string with no repeat."
