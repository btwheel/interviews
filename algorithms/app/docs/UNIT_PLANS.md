# Unit plans

Runnable problems per unit (LeetCode slugs unless marked). Problem ids must stay unique across units,
so keep each problem in the unit listed here. Lesson focus lists what the lesson must teach.

## complexity (icon clock)
Lesson: what Big-O measures, dropping constants and lower terms, the common classes (1, log n, n, n log n, n², 2ⁿ, n!) with a growth table, why log n appears (halving), space complexity and the call stack, amortized cost (dynamic array push), best/average/worst, reading constraints (n ≤ 10^5 means O(n log n) or better; n ≤ 20 allows 2ⁿ), adding vs multiplying loops.
Problems: fizz-buzz, missing-number, richest-customer-wealth, number-of-steps-to-reduce-a-number-to-zero, find-numbers-with-even-number-of-digits, third-maximum-number, count-pairs (Classic: count pairs i<j with a[i]+a[j]==k, O(n²) to O(n)).

## arrays-strings (icon array)
Lesson: memory layout and O(1) indexing, dynamic arrays, insert/delete cost, strings are immutable (build with arrays/join), in-place writes with a write pointer, 2D arrays (row/col indexing), char codes.
Problems: best-time-to-buy-and-sell-stock, move-zeroes (inPlace), merge-sorted-array (inPlace 0), rotate-array (inPlace 0), plus-one, longest-common-prefix, reverse-words-in-a-string, 2D Array hourglass (HackerRank 2d-array).

## recursion (icon loop)
Lesson: base case and recursive case, the call stack drawn frame by frame, recursion tree, how to trust the recursion (leap of faith), recursion vs iteration, memoization preview, tail calls, stack overflow limits, cost = nodes in the recursion tree.
Problems: fibonacci-number, powx-n (float), reverse-string (inPlace 0), pascals-triangle-ii, k-th-symbol-in-grammar, tower-of-hanoi (Classic, return the list of moves [from,to]), recursive-digit-sum (HackerRank).

## two-pointers (icon pointers)
Lesson: opposite ends vs same direction (fast/slow, read/write), why sorted input lets you discard half the pairs, proof of correctness for Container With Most Water.
Problems: valid-palindrome, two-sum-ii-input-array-is-sorted, squares-of-a-sorted-array, is-subsequence, 3sum (unordered-deep), container-with-most-water, trapping-rain-water, remove-duplicates-from-sorted-array-ii (Classic variant returning the kept prefix as an array).

## sliding-window (icon window)
Lesson: fixed vs variable window, expand right / shrink left loop, window state in a map or counter, the "at most k" trick, monotonic deque for window max.
Problems: maximum-average-subarray-i (float), minimum-size-subarray-sum, longest-substring-without-repeating-characters, longest-repeating-character-replacement, permutation-in-string, minimum-window-substring, sliding-window-maximum, fruit-into-baskets.

## prefix-sums (icon sum)
Lesson: prefix array definition (p[0]=0), range sum in O(1), prefix + hash map for "subarray sums to k", prefix products, 2D prefix sums, difference arrays for range updates.
Problems: find-pivot-index, range-sum-query-immutable (class NumArray), product-of-array-except-self, subarray-sum-equals-k, contiguous-array, continuous-subarray-sum, range-sum-query-2d-immutable (class NumMatrix), car-pooling (difference array).

## stacks-queues (icon stack)
Lesson: LIFO and FIFO, arrays as stacks in JS/Python, queue with two stacks, deque, monotonic stack (next greater element) with a step trace, why each item is pushed and popped once.
Problems: valid-parentheses, min-stack (class), implement-queue-using-stacks (class), evaluate-reverse-polish-notation, daily-temperatures, next-greater-element-i, car-fleet, largest-rectangle-in-histogram.

## binary-search (icon search)
Lesson: invariant-based binary search (lo/hi, half-open vs closed), lower/upper bound, avoiding infinite loops, search on the answer space (monotonic predicate), rotated arrays.
Problems: binary-search, search-insert-position, search-a-2d-matrix, koko-eating-bananas, find-minimum-in-rotated-sorted-array, search-in-rotated-sorted-array, time-based-key-value-store (class TimeMap), median-of-two-sorted-arrays (float).

## sorting (icon sort)
Lesson: bubble/insertion/selection briefly, merge sort and quicksort in depth (divide and conquer, partition), stability, O(n log n) lower bound for comparison sorts, counting/bucket/radix sort, custom comparators in JS and Python, JS default sort is lexicographic.
Problems: sort-an-array (implement merge sort), sort-colors (inPlace 0, Dutch flag), relative-sort-array, largest-number, h-index, mark-and-toys (HackerRank), count-inversions (HackerRank ctci-merge-sort, return the count), kth-largest-via-quickselect (Classic).

## linked-lists (icon link)
Lesson: nodes and pointers drawn, dummy head, reversing in place step by step, fast/slow pointers (middle, cycle, Floyd), merging, LRU = hash map + doubly linked list.
Problems: reverse-linked-list, middle-of-the-linked-list, merge-two-sorted-lists, remove-nth-node-from-end-of-list, palindrome-linked-list, reorder-list (inPlace 0), add-two-numbers, lru-cache (class LRUCache).

## intervals (icon ranges)
Lesson: sort by start, overlap test, merging, sweep line with start/end events, greedy by end time.
Problems: summary-ranges, merge-intervals, insert-interval, non-overlapping-intervals, minimum-number-of-arrows-to-burst-balloons, interval-list-intersections, meeting-rooms (Classic), meeting-rooms-ii (Classic, min rooms).

## binary-trees (icon tree)
Lesson: vocabulary (root, leaf, depth, height, subtree), level-order array encoding used by tests, DFS pre/in/post order recursive and iterative, BFS by levels, returning values up vs passing state down, global best (diameter, max path sum).
Problems: maximum-depth-of-binary-tree, invert-binary-tree, same-tree, symmetric-tree, binary-tree-level-order-traversal, diameter-of-binary-tree, balanced-binary-tree, binary-tree-right-side-view, lowest-common-ancestor-of-a-binary-tree (values), construct-binary-tree-from-preorder-and-inorder-traversal, binary-tree-maximum-path-sum.

## bst (icon bst)
Lesson: BST property, search/insert/delete, in-order gives sorted order, validating with bounds, balanced vs degenerate, mention AVL/red-black and sorted containers.
Problems: search-in-a-binary-search-tree, range-sum-of-bst, insert-into-a-binary-search-tree, validate-binary-search-tree, kth-smallest-element-in-a-bst, lowest-common-ancestor-of-a-binary-search-tree (values), two-sum-iv-input-is-a-bst, trim-a-binary-search-tree.

## heaps (icon heap)
Lesson: complete binary tree stored in an array (parent/child index math), sift up/down traced, heapify O(n), min vs max heap, top-k with a size-k heap, two heaps for the median, JS has no built-in heap (the runner gives `Heap`), heapq in Python (negate for max).
Problems: last-stone-weight, kth-largest-element-in-a-stream (class), kth-largest-element-in-an-array, k-closest-points-to-origin (unordered), top-k-frequent-words, task-scheduler, merge-k-sorted-lists (ListNode[]), find-median-from-data-stream (class MedianFinder, float).

## tries (icon trie)
Lesson: prefix tree drawing, node = children map + end flag, insert/search/startsWith, memory trade-off, DFS over a trie, wildcard search.
Problems: implement-trie-prefix-tree (class Trie), design-add-and-search-words-data-structure (class WordDictionary), longest-word-in-dictionary, replace-words, search-suggestions-system, contacts (HackerRank, return counts), word-search-ii (unordered).

## backtracking (icon branch)
Lesson: choose / explore / un-choose template, decision tree drawing, pruning, handling duplicates by sorting and skipping, complexity of subsets (2ⁿ) and permutations (n!).
Problems: subsets, subsets-ii, permutations, combination-sum, combination-sum-ii, letter-combinations-of-a-phone-number, generate-parentheses, word-search, palindrome-partitioning, n-queens (all unordered-deep or unordered where order is free).

## graph-traversal (icon graph)
Lesson: vertices/edges, directed/undirected, weighted, adjacency list vs matrix vs edge list, building an adjacency list, BFS with a queue (shortest path in unweighted graphs), DFS recursive and iterative, visited set, grids as graphs (4 directions), connected components, cycle detection in undirected graphs, multi-source BFS.
Problems: find-if-path-exists-in-graph, flood-fill, number-of-islands, max-area-of-island, keys-and-rooms, rotting-oranges, pacific-atlantic-water-flow (unordered), surrounded-regions (inPlace 0), word-ladder, clone-graph (Classic: adjacency list in, adjacency list out).

## topological-sort (icon order)
Lesson: DAGs, dependencies, in-degree, Kahn's algorithm traced, DFS post-order with three colours, cycle detection in directed graphs, multiple valid orders.
Problems: course-schedule, course-schedule-ii (custom checker), find-eventual-safe-states, minimum-height-trees (unordered), alien-dictionary (Classic, custom checker or unique-order tests), parallel-courses-iii, sort-items-by-dependency (Classic, smaller version).

## union-find (icon merge)
Lesson: disjoint sets, parent array, find with path compression, union by rank/size, near-O(1) inverse Ackermann, when to prefer it over DFS (dynamic connectivity, Kruskal).
Problems: number-of-provinces, redundant-connection, graph-valid-tree (Classic), number-of-connected-components (Classic), satisfiability-of-equality-equations, accounts-merge (unordered-deep), most-stones-removed-with-same-row-or-column, smallest-string-with-swaps.

## shortest-paths (icon route)
Lesson: BFS for unit weights, Dijkstra with a heap traced on a small graph (and why negative edges break it), lazy deletion, Bellman-Ford and k-stop variant, 0-1 BFS with a deque, Floyd-Warshall for all pairs, which one to choose table.
Problems: shortest-path-in-binary-matrix, network-delay-time, path-with-minimum-effort, cheapest-flights-within-k-stops, path-with-maximum-probability (float), swim-in-rising-water, find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance, minimum-obstacle-removal-to-reach-corner.

## mst (icon span)
Lesson: spanning tree, cut property, Kruskal (sort edges + union-find) and Prim (heap) traced, dense vs sparse graphs, MST vs shortest path tree.
Problems: min-cost-to-connect-all-points, kruskal-mst (HackerRank kruskalmstrsub, total weight), prims-mst (HackerRank primsmstsub), connecting-cities-with-minimum-cost (Classic), optimize-water-distribution (Classic), find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree (unordered-deep).

## greedy (icon greedy)
Lesson: what a greedy choice is, exchange argument proof, when greedy fails (coin change with odd coins), Kadane's algorithm, jump game reach, greedy with sorting and heaps.
Problems: assign-cookies, maximum-subarray, jump-game, jump-game-ii, gas-station, hand-of-straights, partition-labels, valid-parenthesis-string, candy.

## dp-1d (icon grid)
Lesson: overlapping subproblems and optimal substructure, from recursion to memo to table to O(1) space (on Fibonacci / climbing stairs), defining the state in words, the recurrence, base cases, iteration order, LIS O(n²).
Problems: climbing-stairs, min-cost-climbing-stairs, house-robber, house-robber-ii, coin-change, decode-ways, word-break, maximum-product-subarray, longest-increasing-subsequence, partition-equal-subset-sum, longest-palindromic-substring, palindromic-substrings.

## dp-2d (icon layers)
Lesson: 2D state tables drawn, grid paths, two-sequence DP (LCS, edit distance) with a filled table, 0/1 vs unbounded knapsack and the loop order that distinguishes them, space reduction to one row.
Problems: unique-paths, minimum-path-sum, longest-common-subsequence, edit-distance, knapsack-01 (Classic), coin-change-ii, target-sum, interleaving-string, maximal-square, longest-increasing-path-in-a-matrix, distinct-subsequences, best-time-to-buy-and-sell-stock-with-cooldown.

## dp-advanced (icon layers)
Lesson: interval DP (burst balloons), DP on trees (rob or skip a node), bitmask DP (visit sets, TSP) with complexity, LIS in O(n log n) with patience sorting, string matching DP (regex, wildcard), state machines.
Problems: house-robber-iii, binary-tree-cameras, number-of-longest-increasing-subsequence, russian-doll-envelopes, partition-to-k-equal-sum-subsets, shortest-hamiltonian-path (Classic TSP), minimum-cost-to-cut-a-stick, burst-balloons, wildcard-matching, regular-expression-matching.

## bit-manipulation (icon bits)
Lesson: binary representation, two's complement, AND/OR/XOR/NOT/shifts with truth tables, tricks (x & (x-1), x & -x, XOR cancels), masks and subsets, JS 32-bit signed operators and >>> 0, Python unbounded ints and masking.
Problems: single-number, number-of-1-bits, counting-bits, power-of-two, reverse-bits, missing-number-xor (Classic variant), single-number-ii, sum-of-two-integers, reverse-integer.

## math-geometry (icon calc)
Lesson: GCD/LCM (Euclid), sieve of Eratosthenes, fast exponentiation, modular arithmetic (1e9+7), matrix rotation and spiral traversal, coordinates and slopes with gcd normalisation, overflow and BigInt.
Problems: excel-sheet-column-number, greatest-common-divisor-of-strings, count-primes, rotate-image (inPlace 0), spiral-matrix, set-matrix-zeroes (inPlace 0), multiply-strings, detect-squares (class), max-points-on-a-line.

## string-algorithms (icon text)
Lesson: naive matching cost, KMP prefix function traced, Rabin-Karp rolling hash and collisions, Z-function, palindromes by expanding around centers, Manacher overview, string hashing for duplicate detection.
Problems: find-the-index-of-the-first-occurrence-in-a-string (KMP), valid-palindrome-ii, repeated-substring-pattern, longest-happy-prefix, repeated-dna-sequences (unordered), shortest-palindrome, rabin-karp-all-matches (Classic, return all indices), longest-duplicate-substring (custom checker).

## range-queries (icon range)
Lesson: when prefix sums stop working (updates), Fenwick tree (lowbit, update/query traced), segment tree (build/update/query, recursive and iterative), lazy propagation overview, sparse table for static min, coordinate compression, which one to choose.
Problems: range-sum-query-mutable (class NumArray), static-range-minimum (Classic, CSES 1647 style: answer a list of queries), dynamic-range-sum (Classic, CSES 1648 style: ops list), my-calendar-i (class), count-of-smaller-numbers-after-self, reverse-pairs, count-of-range-sum, falling-squares.
