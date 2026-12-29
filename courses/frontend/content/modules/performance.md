## The idea in one minute

Users feel three things: how fast the main content appears, how fast the page reacts, and whether it jumps around. Core Web Vitals give each one a number. **LCP** (Largest Contentful Paint) covers loading, **INP** (Interaction to Next Paint) covers response, and **CLS** (Cumulative Layout Shift) covers stability. The good thresholds are 2.5 seconds, 200 milliseconds and 0.1, measured at the 75th percentile of real visits.

Performance work is a loop: measure in the field, find which part is slow, change one thing, measure again. People who skip the first step optimise the wrong thing.

## How it works

LCP is not one delay. It is four, one after another:

```text
| TTFB | resource load delay | resource load duration | element render delay |
  server   late discovery        big file / slow CDN      blocked by CSS, JS
```

Each part has a different fix. A smaller image does nothing when the browser discovers the image late, because the delay sits before the download starts.

INP also has parts: input delay (the main thread was busy), processing time (your handlers) and presentation delay (style, layout and paint). JavaScript runs on one main thread, so a task longer than 50 ms blocks every click behind it.

```html
<link rel="preload" as="image" href="/hero.avif" fetchpriority="high">
<img src="/hero.avif" width="1200" height="600" fetchpriority="high" alt="Team at work">
```

The preload fixes late discovery. The `width` and `height` reserve space, so the image cannot shift the layout when it arrives.

## Choices and trade-offs

| Technique | What it costs | Choose it when |
| --- | --- | --- |
| Code splitting by route | An extra request on navigation | The first page loads code for pages nobody opened |
| Preload | It competes with other critical requests | One known resource is discovered late |
| Virtualised list | Harder find-in-page and accessibility | A list renders hundreds of rows or more |
| Moving work to a worker | Messages must be copied or transferred | A calculation blocks input |
| Server rendering | Server cost, and hydration work | Content must appear before JavaScript runs |
| Memoisation | Memory and extra comparisons | A profile shows repeated expensive renders |

## Where it breaks

- **The lab score is green, the field is red.** Lighthouse runs one page load on one simulated device. It cannot see INP from real interactions. Trust field data for the verdict and use the lab to find the cause.
- **`loading="lazy"` on the hero image.** The browser waits for layout before it requests the image, so LCP gets worse. Lazy-load only what starts below the fold.
- **A tag manager grows without an owner.** Third-party scripts run on your main thread. INP drops slowly and no single release looks guilty. A performance budget in CI catches your code, not theirs, so review third parties on a schedule.
- **Hydration blocks input.** Server-rendered HTML looks ready, but clicks wait until the framework has attached its handlers.

## What AI gets wrong here

- It adds `useMemo` and `useCallback` everywhere. Ask for the profile that justifies each one.
- It gives a generic list of ten tips. That list is not a diagnosis. Give the model the LCP breakdown and ask which part dominates.
- It still mentions **FID**. INP replaced FID as a Core Web Vital in March 2024.
- It claims a speed-up it never measured. Treat every number in the output as unproven until you run the trace.

## In the interview

Start with the user and the metric: "Which page, which users, and is this field or lab data?" Then name the phase that dominates and explain how you would confirm it. Offer one fix, say what it costs, and say how you would prove it worked and stop it from coming back.

A good closing line: "I would ship it behind a flag to part of the traffic, compare p75 LCP between the groups, and add a budget so the next release cannot undo it." It shows measurement, risk control and ownership in one sentence.
