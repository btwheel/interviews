## The idea in one minute

An **interval** is a span with a start and an end: a meeting from 09:00 to 10:30, a range of IDs from 40 to 75, a balloon that spans x = 2 to x = 8. Interval questions ask you to combine, count or select these spans.

The naive approach compares every interval with every other one, which is O(n²). Sorting the intervals first changes the problem. After sorting by one endpoint, any interval that could overlap the current one is right next to it, so one pass with a single saved value is enough.

The whole unit is one habit: **sort first, then sweep once.** The only real decision is which endpoint to sort by.

## How it works: the overlap test

Two closed intervals `[a, b]` and `[c, d]` overlap when each one starts before the other ends:

```text
overlap  <=>  a <= d  and  c <= b

[1 ------ 5]
      [3 ------ 8]     1 <= 8 and 3 <= 5  -> overlap, union [1, 8]

[1 -- 3]
          [5 -- 7]     1 <= 7 and 5 <= 3? no -> no overlap
```

Check the problem for whether touching counts. With closed intervals `[1,4]` and `[4,5]` share the point 4, so they overlap. Meetings usually use half-open intervals `[start, end)`: a meeting ending at 10 and one starting at 10 do not clash.

```text
closed:      [1 ---- 4]
                  [4 ---- 6]    shares point 4 -> overlap

half-open:   [1 ---- 4)
                  [4 ---- 6)    touch at 4 -> no overlap
```

## Variant 1: merge by sorting on start

Sort by start. Keep a current group. If the next interval starts at or before the group's end, extend the group's end to the larger of the two ends. Otherwise close the group and start a new one.

```text
sorted by start:  [1,3] [2,6] [8,10] [15,18]

group [1,3]
  next [2,6]:  2 <= 3 -> overlap, extend end to max(3,6) = 6  -> group [1,6]
  next [8,10]: 8 <= 6? no -> close [1,6], start [8,10]
  next [15,18]: 15 <= 10? no -> close [8,10], start [15,18]
output: [1,6] [8,10] [15,18]
```

The `max` matters. When one interval sits inside another (`[1,10]` and `[2,3]`), the end must not shrink to 3.

## Variant 2: greedy by earliest end

To pick as many non-overlapping intervals as possible, sort by **end**. The interval that finishes first leaves the most room for the rest. Keep it, skip every interval that starts before the kept end, and repeat.

```text
sorted by end:  [1,2] [2,3] [3,4] [1,3]
keep [1,2]      end = 2
[2,3]  start 2 >= 2 -> keep, end = 3
[3,4]  start 3 >= 3 -> keep, end = 4
[1,3]  start 1 <  4 -> skip (removed)
kept 3, removed 1
```

Sorting by start would be wrong here: a long early interval such as `[1,100]` would be kept and block every other one.

## Variant 3: sweep line with events

When you need the number of things happening at the same moment, you stop thinking about intervals and think about **events**: each start adds one, each end subtracts one. Sort the starts and the ends separately, walk through the starts, and remove every meeting that has already ended. The highest count seen is the answer.

```text
meetings: [0,30] [5,10] [15,20]
starts: 0 5 15     ends: 10 20 30

time 0   start      rooms 1
time 5   start      rooms 2   (peak so far)
time 10  end        rooms 1
time 15  start      rooms 2
time 20  end, 30 end ...
answer: 2 rooms
```

Ends at the same moment as a start are processed first (`ends[e] <= s`), so a room freed at 10 can serve a meeting starting at 10.

## Variant 4: intersect two sorted lists

Given two lists of disjoint, sorted intervals, two pointers find all the overlaps. For the pair at the two pointers, the intersection is `[max of starts, min of ends]`, kept only if it is not empty. Then advance the pointer whose interval ends first.

```text
A: [0,2] [5,10]        B: [1,5] [8,12]

A[0]=[0,2]  B[0]=[1,5]  -> [1,2]     A ends first (2 < 5), i++
A[1]=[5,10] B[0]=[1,5]  -> [5,5]     B ends first (5 < 10), j++
A[1]=[5,10] B[1]=[8,12] -> [8,10]    A ends first (10 < 12), i++
done: [1,2] [5,5] [8,10]
```

## Worked example: insert into a sorted list

Insert `[4,8]` into `[1,2] [3,5] [6,7] [8,10] [12,16]`. The list is already sorted and disjoint, so you need three phases, not a full sort:

| Phase | Rule | Result so far |
|---|---|---|
| 1. copy | intervals that end before 4 starts: `[1,2]` | `[1,2]` |
| 2. merge | intervals that start at or before 8 overlap `[4,8]`: `[3,5]`, `[6,7]`, `[8,10]`; merged to `[3,10]` | `[1,2] [3,10]` |
| 3. copy | the rest: `[12,16]` | `[1,2] [3,10] [12,16]` |

## Complexity cheat sheet

| Problem | Time | Space |
|---|---|---|
| Merge (sort + one pass) | O(n log n) | O(n) output |
| Insert into a sorted list | O(n) | O(n) output |
| Max non-overlapping (greedy) | O(n log n) | O(1) extra beyond the sort |
| Min rooms (sweep, two sorts) | O(n log n) | O(n) |
| Intersect two sorted lists | O(n + m) | O(n + m) output |

Sorting is usually the bottleneck. If the input is already sorted, the later passes are linear.

## Common mistakes

- **Shrinking the end.** Writing `last[1] = end` instead of `Math.max(last[1], end)` loses a long interval that contains a short one.
- **Wrong sort key.** Sorting by start for "maximum non-overlapping" picks long intervals. Sort by end.
- **Mixing closed and half-open rules.** Decide whether touching counts, then use `<` or `<=` in every check to match.
- **Sorting the input in place.** Sorting changes the caller's array. Copy it first with `[...intervals]`.
- **Comparing with the wrong neighbour.** In the meeting-rooms check, compare each start with the previous end in sorted order. Comparing with an older interval is not needed after sorting.
- **Forgetting a last group.** Merge loops must push the final group after the loop, or push the group when it is created and update it in place.
- **Off-by-one in the sweep.** Free the rooms for ends at or before the current start, and do it before counting the new start.

## How to spot it in an interview

- The input is a list of `[start, end]` pairs, or times and durations that you can turn into pairs.
- Words: *overlap, merge, meetings, rooms, schedule, conflict, ranges, the most non-overlapping, arrows, balloons, minimum removals*.
- A brute force that checks every pair is O(n²). Sorting reduces it to one pass.
- Ask whether the endpoints are inclusive. Interviewers often change this on purpose.

## What to say while solving

1. "A brute force checks every pair for overlap, O(n²). If I sort first, each overlap is with a neighbour."
2. "I'll sort by start for merging, and by end if I am choosing the most intervals."
3. "Touching endpoints: I'll treat them as overlapping, unless you tell me otherwise."
4. "The sort costs O(n log n) and the sweep is O(n), so the total is O(n log n)."
5. Edge cases to name: empty list, one interval, an interval that contains another, identical intervals, touching endpoints, and negative values.
