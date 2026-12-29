import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'intervals',
  title: 'Intervals',
  phase: 2,
  icon: 'ranges',
  prereqs: ['sorting'],
  summary: 'A range is a pair of start and end. Sort by one end, then sweep once to merge, count or pick ranges.',
  why: 'Calendars, schedules, ranges of IDs, and time windows all reduce to intervals. The sort-then-sweep idea recurs in greedy algorithms, sweep-line problems and interval trees, so it is worth owning cleanly.',
  outcomes: [
    'Test whether two closed intervals overlap, and say whether touching endpoints count.',
    'Merge a set of intervals by sorting on the start and extending the current group.',
    'Choose between sorting by start (for merging) and sorting by end (for selecting the most non-overlapping intervals).',
    'Count the maximum number of overlapping intervals with a sweep over sorted starts and ends.',
    'Intersect two sorted lists of disjoint intervals with two pointers.',
  ],
  signals: [
    '"Merge overlapping", "combine ranges": sort by start, extend the last group.',
    '"Maximum number of non-overlapping", "fewest removals", "fewest arrows": sort by end, greedy.',
    '"Minimum rooms", "how many at the same time", "peak overlap": sweep starts and ends.',
    '"Can one person attend all meetings": sort by start, compare each start with the previous end.',
    '"Insert a new range into a sorted list": scan left, merge the middle, scan right.',
    '"Common part of two lists of ranges": two pointers, advance the range that ends first.',
  ],
  terms: [
    { term: 'Interval', tr: 'Aralık', meaning: 'A pair [start, end] describing a span of time or values. Most problems assume start <= end.' },
    { term: 'Overlap', tr: 'Örtüşme', meaning: 'Two intervals overlap when one starts before the other ends. Check the problem for whether sharing an endpoint counts.' },
    { term: 'Closed interval', tr: 'Kapalı aralık', meaning: 'Both endpoints belong to the interval, so [1, 4] and [4, 6] share the point 4 and overlap.' },
    { term: 'Half-open interval', tr: 'Yarı açık aralık', meaning: 'The start is included and the end is not, as in [start, end). Back-to-back meetings [1, 4) and [4, 6) do not overlap.' },
    { term: 'Sort key', tr: 'Sıralama anahtarı', meaning: 'The value you sort by. Start for merging, end for choosing as many intervals as possible.' },
    { term: 'Sweep line', tr: 'Süpürme çizgisi', meaning: 'An imaginary line moving along the time axis, processing starts and ends in order. The count of active intervals is updated at each event.' },
    { term: 'Greedy choice', tr: 'Açgözlü seçim', meaning: 'Picking the locally best option at each step. Sorting by end time makes "take the earliest finisher" the best local choice.' },
    { term: 'Intersection', tr: 'Kesişim', meaning: 'The part shared by two intervals: [max of starts, min of ends], empty when the start is greater than the end.' },
  ],
  template: {
    title: 'Sort, then sweep',
    js: String.raw`function solve(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0])
  const out = []
  for (const [start, end] of sorted) {
    const last = out[out.length - 1]
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else out.push([start, end])
  }
  return out
}

// Greedy by end time
const byEnd = [...intervals].sort((a, b) => a[1] - b[1])`,
    py: String.raw`def solve(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out

# Greedy by end time
by_end = sorted(intervals, key=lambda iv: iv[1])`,
  },
  complexity: [
    { op: 'Sort n intervals by one endpoint', time: 'O(n log n)', space: 'O(log n) to O(n), depends on the sort' },
    { op: 'Merge sorted intervals in one pass', time: 'O(n)', space: 'O(n) for the output' },
    { op: 'Insert into a sorted, non-overlapping list', time: 'O(n)', space: 'O(n) for the output' },
    { op: 'Minimum rooms with a sweep over sorted starts and ends', time: 'O(n log n)', space: 'O(n)' },
    { op: 'Intersect two sorted interval lists', time: 'O(n + m)', space: 'O(n + m) for the output' },
  ],
  resources: [
    { kind: 'article', title: 'Greedy Algorithms', url: 'https://www.geeksforgeeks.org/greedy-algorithms/', source: 'GeeksForGeeks', why: 'The greedy choice and the exchange argument behind the earliest-end rule used in this unit.', minutes: 15 },
    { kind: 'article', title: 'Activity Selection Problem (Greedy Algo 1)', url: 'https://www.geeksforgeeks.org/activity-selection-problem-greedy-algo-1/', source: 'GeeksForGeeks', why: 'Why sorting by finish time gives the maximum number of non-overlapping activities.', minutes: 12 },
    { kind: 'video', title: 'Data Structures Easy to Advanced Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'Interval and sweep material in the same course as the sorting and heap units.', minutes: 60 },
    { kind: 'interactive', title: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'The intervals section with short walkthroughs of insert, merge and arrows.', minutes: 30 },
    { kind: 'article', title: 'Array cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/array/', source: 'Tech Interview Handbook', why: 'Sorting and single-pass scans, the two habits every interval solution relies on.', minutes: 10 },
  ],
  problems: [
    {
      id: 'summary-ranges',
      title: 'Summary Ranges',
      difficulty: 'easy',
      pattern: 'Consecutive run scan',
      source: { site: 'LeetCode', slug: 'summary-ranges' },
      statement: 'You are given a sorted array of unique integers `nums`. Return the smallest sorted list of ranges that covers every number exactly once. A range that holds one number is written as that number. A longer range is written as `start->end`.\n\n**Example:** `[0,1,2,4,5,7]` returns `["0->2","4->5","7"]`.\n\n**Constraints:** `0 <= nums.length <= 20000`.',
      fn: 'summaryRanges',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'string[]',
      tests: [
        { args: [[0, 1, 2, 4, 5, 7]], expected: ['0->2', '4->5', '7'] },
        { args: [[0, 2, 3, 4, 6, 8, 9]], expected: ['0', '2->4', '6', '8->9'] },
        { args: [[]], expected: [], note: 'empty input' },
        { args: [[-1]], expected: ['-1'], note: 'single number' },
        { args: [[5, 6]], expected: ['5->6'], note: 'two in a row' },
        { args: [[1, 3, 5]], expected: ['1', '3', '5'], note: 'no runs' },
        { args: [[-3, -2, 0, 1, 2, 3, 4]], expected: ['-3->-2', '0->4'], note: 'negatives' },
      ],
      hints: [
        'A run of consecutive numbers keeps the same start until the next number is not exactly one larger.',
        'Start at index i, move j forward while nums[j + 1] equals nums[j] + 1, record the run, then continue from j + 1.',
      ],
      solution: {
        js: String.raw`function summaryRanges(nums) {
  const out = []
  let i = 0
  while (i < nums.length) {
    let j = i
    while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++
    out.push(i === j ? String(nums[i]) : nums[i] + '->' + nums[j])
    i = j + 1
  }
  return out
}`,
        py: String.raw`def summaryRanges(nums):
    out = []
    i = 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j + 1] == nums[j] + 1:
            j += 1
        out.append(str(nums[i]) if i == j else str(nums[i]) + "->" + str(nums[j]))
        i = j + 1
    return out`,
      },
      explanation: 'Each range starts at an index and ends where the next number stops being one larger. Moving `i` to `j + 1` after each range means every number is visited once, so the scan is linear. The single-number case is the one where `i` equals `j`, and it is written without an arrow.',
      complexity: { time: 'O(n)', space: 'O(1) extra, O(n) for the output' },
    },
    {
      id: 'merge-intervals',
      title: 'Merge Intervals',
      difficulty: 'medium',
      pattern: 'Sort by start, extend the group',
      source: { site: 'LeetCode', slug: 'merge-intervals' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given an array of intervals `intervals`, where `intervals[i] = [start, end]`, merge all intervals that overlap and return an array of the non-overlapping intervals that cover all the input.\n\nIntervals that touch at an endpoint, such as `[1,4]` and `[4,5]`, count as overlapping.\n\n**Example:** `[[1,3],[2,6],[8,10],[15,18]]` returns `[[1,6],[8,10],[15,18]]`.',
      fn: 'merge',
      params: [{ name: 'intervals', type: 'number[][]' }],
      returns: 'number[][]',
      tests: [
        { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
        { args: [[[1, 4], [4, 5]]], expected: [[1, 5]], note: 'touching counts as overlap' },
        { args: [[[1, 4], [0, 4]]], expected: [[0, 4]], note: 'unsorted input' },
        { args: [[[1, 4], [2, 3]]], expected: [[1, 4]], note: 'one inside the other' },
        { args: [[[5, 7]]], expected: [[5, 7]], note: 'single interval' },
        { args: [[[1, 4], [0, 0]]], expected: [[0, 0], [1, 4]], note: 'zero-length interval stays separate' },
        { args: [[[2, 3], [4, 5], [6, 7], [8, 9], [1, 10]]], expected: [[1, 10]], note: 'one long interval swallows the rest' },
      ],
      hints: [
        'Two intervals can only overlap if, after sorting, the second starts before the first one ends. So after sorting, overlaps are always next to each other.',
        'Sort by start. Keep the last merged interval. If the next start is at or before its end, extend its end to the larger value; otherwise start a new interval.',
      ],
      solution: {
        js: String.raw`function merge(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0])
  const out = []
  for (const [start, end] of sorted) {
    const last = out[out.length - 1]
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else out.push([start, end])
  }
  return out
}`,
        py: String.raw`def merge(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
      },
      explanation: 'Sorting by start puts every interval that could overlap the current group right after it. The group grows as long as the next start is not past its end, and `Math.max` keeps the end when one interval sits inside another. A new array is built so the input is not mutated. The sort is the O(n log n) cost; the merge itself is one pass.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'insert-interval',
      title: 'Insert Interval',
      difficulty: 'medium',
      pattern: 'Three-phase scan',
      source: { site: 'LeetCode', slug: 'insert-interval' },
      lists: ['neetcode150', 'top150'],
      statement: 'You are given an array of non-overlapping intervals `intervals`, sorted by start, and a new interval `newInterval = [start, end]`. Insert the new interval into the list and merge any intervals that overlap it. Return the resulting sorted, non-overlapping list.\n\n**Example:** `[[1,3],[6,9]]` with `[2,5]` returns `[[1,5],[6,9]]`.',
      fn: 'insert',
      params: [{ name: 'intervals', type: 'number[][]' }, { name: 'newInterval', type: 'number[]' }],
      returns: 'number[][]',
      tests: [
        { args: [[[1, 3], [6, 9]], [2, 5]], expected: [[1, 5], [6, 9]] },
        { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], expected: [[1, 2], [3, 10], [12, 16]], note: 'covers several intervals' },
        { args: [[], [5, 7]], expected: [[5, 7]], note: 'empty list' },
        { args: [[[1, 5]], [6, 8]], expected: [[1, 5], [6, 8]], note: 'goes after everything' },
        { args: [[[3, 5], [6, 9]], [0, 1]], expected: [[0, 1], [3, 5], [6, 9]], note: 'goes before everything' },
        { args: [[[1, 5]], [2, 3]], expected: [[1, 5]], note: 'fully inside' },
        { args: [[[1, 2], [3, 5]], [2, 3]], expected: [[1, 5]], note: 'touches both intervals' },
      ],
      hints: [
        'Because the list is sorted and non-overlapping, the answer has three parts: intervals that end before the new one starts, the group that overlaps it, and intervals that start after it ends.',
        'Copy the first part as it is, merge the middle part into one interval while extending start and end, then copy the rest.',
      ],
      solution: {
        js: String.raw`function insert(intervals, newInterval) {
  const out = []
  let [start, end] = newInterval
  let i = 0
  const n = intervals.length
  while (i < n && intervals[i][1] < start) out.push(intervals[i++])
  while (i < n && intervals[i][0] <= end) {
    start = Math.min(start, intervals[i][0])
    end = Math.max(end, intervals[i][1])
    i++
  }
  out.push([start, end])
  while (i < n) out.push(intervals[i++])
  return out
}`,
        py: String.raw`def insert(intervals, newInterval):
    out = []
    start, end = newInterval
    i = 0
    n = len(intervals)
    while i < n and intervals[i][1] < start:
        out.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] <= end:
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    out.append([start, end])
    while i < n:
        out.append(intervals[i])
        i += 1
    return out`,
      },
      explanation: 'Sorting again would work, but it wastes the fact that the input is already sorted. The three loops pass through the list once. The middle loop is the only place where the new interval can change: it absorbs every interval whose start is at or before its current end. Using `<` in the first loop and `<=` in the second makes touching intervals merge.',
      complexity: { time: 'O(n)', space: 'O(n) for the output' },
    },
    {
      id: 'non-overlapping-intervals',
      title: 'Non-overlapping Intervals',
      difficulty: 'medium',
      pattern: 'Greedy by earliest end',
      source: { site: 'LeetCode', slug: 'non-overlapping-intervals' },
      lists: ['neetcode150'],
      statement: 'Given an array of intervals `intervals`, return the minimum number of intervals you must remove so that the rest are non-overlapping. Intervals that only touch at an endpoint do not overlap.\n\n**Example:** `[[1,2],[2,3],[3,4],[1,3]]` returns `1`, because removing `[1,3]` leaves three non-overlapping intervals.',
      fn: 'eraseOverlapIntervals',
      params: [{ name: 'intervals', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 2], [2, 3], [3, 4], [1, 3]]], expected: 1 },
        { args: [[[1, 2], [1, 2], [1, 2]]], expected: 2, note: 'three copies, keep one' },
        { args: [[[1, 2], [2, 3]]], expected: 0, note: 'touching is not overlapping' },
        { args: [[]], expected: 0, note: 'empty input' },
        { args: [[[0, 2], [1, 3], [2, 4], [3, 5], [4, 6]]], expected: 2 },
        { args: [[[1, 100], [11, 22], [1, 11], [2, 12]]], expected: 2 },
        { args: [[[-1, 1], [0, 2], [3, 4]]], expected: 1, note: 'negatives' },
      ],
      hints: [
        'Keeping the most intervals is the same as removing the fewest. Which interval should you keep first?',
        'Sort by end time. Keep an interval if it starts at or after the end of the last one you kept; otherwise it overlaps, so count it as removed.',
      ],
      solution: {
        js: String.raw`function eraseOverlapIntervals(intervals) {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1])
  let removed = 0
  let lastEnd = -Infinity
  for (const [start, end] of sorted) {
    if (start >= lastEnd) lastEnd = end
    else removed++
  }
  return removed
}`,
        py: String.raw`def eraseOverlapIntervals(intervals):
    removed = 0
    last_end = float("-inf")
    for start, end in sorted(intervals, key=lambda iv: iv[1]):
        if start >= last_end:
            last_end = end
        else:
            removed += 1
    return removed`,
      },
      explanation: 'Greedy choice: among the intervals that still fit, keep the one that ends first, because it leaves the most room for what comes next. An exchange argument shows this is never worse than any other choice. Touching intervals pass the `start >= lastEnd` test, which matches the rule that a shared endpoint is not an overlap.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'minimum-number-of-arrows-to-burst-balloons',
      title: 'Minimum Number of Arrows to Burst Balloons',
      difficulty: 'medium',
      pattern: 'Greedy shared points',
      source: { site: 'LeetCode', slug: 'minimum-number-of-arrows-to-burst-balloons' },
      lists: ['neetcode150'],
      statement: 'Balloons are drawn flat on a wall as intervals `points[i] = [xStart, xEnd]`. An arrow shot straight up at position `x` bursts every balloon whose interval contains `x`. Return the minimum number of arrows needed to burst all balloons. Touching endpoints count as hit.\n\n**Example:** `[[10,16],[2,8],[1,6],[7,12]]` returns `2`.',
      fn: 'findMinArrowShots',
      params: [{ name: 'points', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[10, 16], [2, 8], [1, 6], [7, 12]]], expected: 2 },
        { args: [[[1, 2], [3, 4], [5, 6], [7, 8]]], expected: 4, note: 'no shared point' },
        { args: [[[1, 2], [2, 3], [3, 4], [4, 5]]], expected: 2, note: 'chains of touching balloons' },
        { args: [[[1, 2]]], expected: 1, note: 'single balloon' },
        { args: [[[1, 5], [1, 5], [1, 5]]], expected: 1, note: 'identical balloons' },
        { args: [[[-2147483646, -2147483645], [2147483646, 2147483647]]], expected: 2, note: 'large values' },
        { args: [[[3, 9], [7, 12], [3, 8], [6, 8], [9, 10], [2, 9], [0, 9], [3, 9], [0, 6], [2, 8]]], expected: 2 },
      ],
      hints: [
        'An arrow placed at the end of a balloon also hits every balloon that starts before that end.',
        'Sort by end. Shoot at the end of the first balloon. Every balloon that starts at or before that position is already burst; the first one that starts after it needs a new arrow.',
      ],
      solution: {
        js: String.raw`function findMinArrowShots(points) {
  const sorted = [...points].sort((a, b) => a[1] - b[1])
  let arrows = 0
  let arrow = -Infinity
  for (const [start, end] of sorted) {
    if (start > arrow) {
      arrows++
      arrow = end
    }
  }
  return arrows
}`,
        py: String.raw`def findMinArrowShots(points):
    arrows = 0
    arrow = float("-inf")
    for start, end in sorted(points, key=lambda p: p[1]):
        if start > arrow:
            arrows += 1
            arrow = end
    return arrows`,
      },
      explanation: 'Sort by end. Shoot at the end of the first balloon: that point hits it and every balloon that starts at or before it. The first balloon that starts after the arrow needs a new arrow, shot at its end. Touching endpoints count as a hit, which is why the test is `start > arrow`, not `>=`.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'interval-list-intersections',
      title: 'Interval List Intersections',
      difficulty: 'medium',
      pattern: 'Two pointers over sorted ranges',
      source: { site: 'LeetCode', slug: 'interval-list-intersections' },
      lists: ['top150'],
      statement: 'You are given two lists of closed intervals, `firstList` and `secondList`. Each list is sorted and its intervals do not overlap. Return the intersection of the two lists, in sorted order. Two intervals that share only one point, such as `[3,5]` and `[5,7]`, intersect at `[5,5]`.\n\n**Example:** `[[0,2],[5,10]]` and `[[1,5],[8,12]]` give `[[1,2],[5,5],[8,10]]`.',
      fn: 'intervalIntersection',
      params: [{ name: 'firstList', type: 'number[][]' }, { name: 'secondList', type: 'number[][]' }],
      returns: 'number[][]',
      tests: [
        { args: [[[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]], expected: [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]] },
        { args: [[[1, 3], [5, 9]], []], expected: [], note: 'one list empty' },
        { args: [[], [[4, 8], [10, 12]]], expected: [], note: 'other list empty' },
        { args: [[[1, 7]], [[3, 10]]], expected: [[3, 7]], note: 'partial overlap' },
        { args: [[[1, 3]], [[3, 5]]], expected: [[3, 3]], note: 'share one point' },
        { args: [[[1, 2], [3, 4]], [[5, 6]]], expected: [], note: 'no overlap at all' },
      ],
      hints: [
        'The intersection of two intervals is [max of starts, min of ends], and it exists only when that start is not after that end.',
        'Keep an index into each list. Check the pair at the two indexes, then move the index whose interval ends first, since it cannot meet anything later.',
      ],
      solution: {
        js: String.raw`function intervalIntersection(firstList, secondList) {
  const out = []
  let i = 0
  let j = 0
  while (i < firstList.length && j < secondList.length) {
    const lo = Math.max(firstList[i][0], secondList[j][0])
    const hi = Math.min(firstList[i][1], secondList[j][1])
    if (lo <= hi) out.push([lo, hi])
    if (firstList[i][1] < secondList[j][1]) i++
    else j++
  }
  return out
}`,
        py: String.raw`def intervalIntersection(firstList, secondList):
    out = []
    i = j = 0
    while i < len(firstList) and j < len(secondList):
        lo = max(firstList[i][0], secondList[j][0])
        hi = min(firstList[i][1], secondList[j][1])
        if lo <= hi:
            out.append([lo, hi])
        if firstList[i][1] < secondList[j][1]:
            i += 1
        else:
            j += 1
    return out`,
      },
      explanation: 'Advancing the interval that ends first is safe: it cannot overlap anything in the other list beyond the current interval, because the other list is sorted and disjoint. Advancing the other one could skip a later match. The check `lo <= hi` keeps single-point intersections such as `[3,3]`.',
      complexity: { time: 'O(n + m)', space: 'O(n + m) for the output' },
    },
    {
      id: 'meeting-rooms',
      title: 'Meeting Rooms',
      difficulty: 'easy',
      pattern: 'Sort by start, check neighbours',
      source: { site: 'Classic' },
      statement: 'Given an array of meeting time intervals `intervals`, where `intervals[i] = [start, end]` and the end is exclusive, return `true` if a single person can attend all of them, and `false` otherwise. A meeting that ends at 10 and another that starts at 10 do not clash.\n\n**Example:** `[[0,30],[5,10],[15,20]]` returns `false`.',
      fn: 'canAttendMeetings',
      params: [{ name: 'intervals', type: 'number[][]' }],
      returns: 'boolean',
      tests: [
        { args: [[[0, 30], [5, 10], [15, 20]]], expected: false },
        { args: [[[7, 10], [2, 4]]], expected: true, note: 'order does not matter' },
        { args: [[]], expected: true, note: 'no meetings' },
        { args: [[[1, 2]]], expected: true, note: 'one meeting' },
        { args: [[[1, 3], [3, 5]]], expected: true, note: 'back to back' },
        { args: [[[5, 8], [6, 7]]], expected: false, note: 'nested' },
        { args: [[[9, 10], [4, 9], [4, 17]]], expected: false, note: 'two start at 4' },
      ],
      hints: [
        'If the meetings are sorted by start, a clash must show up between neighbours. Why is that true?',
        'Sort by start. If any meeting starts before the previous one ends, return false.',
      ],
      solution: {
        js: String.raw`function canAttendMeetings(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0])
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i][0] < sorted[i - 1][1]) return false
  }
  return true
}`,
        py: String.raw`def canAttendMeetings(intervals):
    ordered = sorted(intervals, key=lambda iv: iv[0])
    for i in range(1, len(ordered)):
        if ordered[i][0] < ordered[i - 1][1]:
            return False
    return True`,
      },
      explanation: 'After sorting by start, if every meeting starts at or after the end of the one before it, no two meetings overlap: each ends before the next begins, and the chain covers all of them. So checking neighbours is enough, even when one meeting is nested inside another, because the nested one starts before its container ends. The strict `<` lets back-to-back meetings pass.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'meeting-rooms-ii',
      title: 'Meeting Rooms II',
      difficulty: 'medium',
      pattern: 'Sweep over starts and ends',
      source: { site: 'Classic' },
      statement: 'Given an array of meeting time intervals `intervals`, where `intervals[i] = [start, end]` and the end is exclusive, return the minimum number of rooms needed to hold all the meetings. A room is free again at the moment its meeting ends.\n\n**Example:** `[[0,30],[5,10],[15,20]]` returns `2`.',
      fn: 'minMeetingRooms',
      params: [{ name: 'intervals', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[0, 30], [5, 10], [15, 20]]], expected: 2 },
        { args: [[[7, 10], [2, 4]]], expected: 1 },
        { args: [[]], expected: 0, note: 'no meetings' },
        { args: [[[1, 5], [5, 8], [8, 9]]], expected: 1, note: 'each starts when the last ends' },
        { args: [[[1, 8], [2, 3], [3, 4], [4, 5]]], expected: 2, note: 'a room is reused' },
        { args: [[[1, 4], [2, 3], [3, 6], [5, 7], [6, 8]]], expected: 2 },
        { args: [[[0, 5], [1, 2], [1, 3], [2, 4]]], expected: 3, note: 'three at time 1' },
        { args: [[[4, 9], [4, 17], [9, 10]]], expected: 2 },
      ],
      hints: [
        'The answer is the largest number of meetings running at the same moment. Where does that count change?',
        'Sort all starts and all ends separately. Walk the starts in order and free a room for every end that has already happened. Track the maximum count of rooms in use.',
      ],
      solution: {
        js: String.raw`function minMeetingRooms(intervals) {
  const starts = intervals.map((x) => x[0]).sort((a, b) => a - b)
  const ends = intervals.map((x) => x[1]).sort((a, b) => a - b)
  let rooms = 0
  let best = 0
  let e = 0
  for (const s of starts) {
    while (e < ends.length && ends[e] <= s) {
      rooms--
      e++
    }
    rooms++
    best = Math.max(best, rooms)
  }
  return best
}`,
        py: String.raw`def minMeetingRooms(intervals):
    starts = sorted(x[0] for x in intervals)
    ends = sorted(x[1] for x in intervals)
    rooms = best = e = 0
    for s in starts:
        while e < len(ends) and ends[e] <= s:
            rooms -= 1
            e += 1
        rooms += 1
        best = max(best, rooms)
    return best`,
      },
      explanation: 'A sweep line reduces the problem to counting. Sorting starts and ends separately is enough, because only the order of events matters, not which meeting they belong to. When a start happens, every end at or before that time has already freed its room, so the count of rooms in use is the number of starts minus the ends passed. The peak of that count is the answer. A min-heap of end times gives the same result and is a good second answer.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Remove Covered Intervals', slug: 'remove-covered-intervals', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Video Stitching', slug: 'video-stitching', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum Number of Events That Can Be Attended', slug: 'maximum-number-of-events-that-can-be-attended', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Divide Intervals Into Minimum Number of Groups', slug: 'divide-intervals-into-minimum-number-of-groups', difficulty: 'medium' },
    { site: 'LeetCode', title: 'The Skyline Problem', slug: 'the-skyline-problem', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Maximum Profit in Job Scheduling', slug: 'maximum-profit-in-job-scheduling', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Data Stream as Disjoint Intervals', slug: 'data-stream-as-disjoint-intervals', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Count Integers in Intervals', slug: 'count-integers-in-intervals', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Minimum Interval to Include Each Query', slug: 'minimum-interval-to-include-each-query', difficulty: 'hard' },
  ],
  quiz: [
    { q: 'Why sort intervals by start before merging them?', options: ['It makes the code shorter', 'Any interval that overlaps the current group starts before the group ends, so overlaps become neighbours', 'Unsorted intervals cannot be merged at all', 'The output must be sorted by length'], answer: 1, explain: 'Once sorted by start, you only compare each interval with the group being built. No backward search is needed.' },
    { q: 'Closed intervals [1, 4] and [4, 6] share the point 4. Do they overlap?', options: ['No, they never overlap', 'Yes, they share the point 4', 'Only if the first ends after 5', 'It depends on the programming language'], answer: 1, explain: 'With closed intervals the shared endpoint counts. For half-open intervals [1, 4) and [4, 6) it would not.' },
    { q: 'To keep the most non-overlapping intervals, which key do you sort by?', options: ['Start time', 'Length', 'End time', 'The original order'], answer: 2, explain: 'Taking the interval that finishes first leaves the most room for the rest. Sorting by start can pick a long interval that blocks many others.' },
    { q: 'How do you count the rooms needed for a set of meetings?', options: ['Count the meetings', 'Sweep sorted starts and ends and track how many meetings are running; the peak is the answer', 'Add up all the lengths', 'Take the length of the longest meeting'], answer: 1, explain: 'The number of rooms needed at once is the largest number of meetings overlapping at any moment.' },
    { q: 'Two sorted lists of disjoint intervals must be intersected. What is the efficient method?', options: ['Nested loops over every pair', 'Two pointers, moving on from whichever interval ends first', 'A hash set of all points', 'Sort the union by length'], answer: 1, explain: 'Each list is sorted and disjoint, so the pointer that ends first can never meet anything later in the other list.' },
  ],
}
