## The idea in one minute

A rendering strategy answers one question: where and when is the HTML for a page produced? The browser, the server, or the build step can do it, and each choice moves cost and risk to a different place. The right answer depends on how often the data changes, who sees the page, and how much of it depends on the visitor. Interviewers expect you to pick per route, not per app, and to say what each choice does to the first paint and to freshness.

## How it works

Four timings cover most cases:

```text
CSR   browser: empty shell -> download JS -> fetch data -> render
SSR   server:  fetch data -> render HTML per request -> hydrate in browser
SSG   build:   fetch data -> render HTML once -> serve from CDN
ISR   build:   SSG, then regenerate in the background after a time or an event
```

Client-side rendering sends a shell and runs the JavaScript before the content appears. The server is cheap, but the first paint waits for the script and the data. Server rendering produces the HTML per request, so the content is visible before the script runs. Its time to first byte depends on the data fetch, and the page needs hydration before its handlers work.

Static generation moves the work to build time. The result is a file on a CDN, fast to serve and always the same for every visitor, so it is only as fresh as the last build. Incremental regeneration keeps that speed and refreshes pages after a time or after an explicit event. Next.js calls this incremental static regeneration.

Streaming sends the HTML in parts. The shell, such as the header, goes first, and a boundary such as Suspense holds a slow section until its data arrives. The user sees the page sooner, and the slow section fills in later.

Server Components run only on the server. Their code and their data access never reach the browser, and they render HTML with no client JavaScript of their own. A component that needs state or event handlers is a client component, and it is marked as such. The line between the two is the main design decision.

Hydration attaches event handlers and state to the server HTML. If the server and the client render different output for the same props, React reports a hydration mismatch. Common causes are a value that differs per render, such as the current time or a random id, and a branch on `window` during render. The fix is to make the first client render match the server, and to move browser-only values into an effect.

## Choices and trade-offs

| Strategy | What it costs | Choose it when |
| --- | --- | --- |
| CSR | Slow first content on weak devices, and weaker search indexing | The page sits behind a login and needs no first paint for crawlers |
| SSR | Server work per request, and hydration on the client | The content depends on the visitor and must be in the first HTML |
| SSG | A rebuild is needed to change content | The content is the same for everyone and changes rarely |
| ISR | A stale window between regenerations | Content changes now and then, and the page is read often |
| Streaming | More complex loading states | A slow section should not hold back the whole page |
| Islands | Setup and a clear boundary for each interactive part | Most of the page is static and few parts react to the user |

## Where it breaks

- **A stale price on a static page.** The page was built last night, and the price changed this morning. Use a revalidation rule or an on-demand purge, and say how stale the page may be.
- **Personal data cached for everyone.** A dynamic page is cached at the CDN, and the second visitor sees the first visitor's account. Mark personal responses as private and never cache them in a shared cache.
- **A hydration mismatch after a deploy.** The server renders a timestamp, and the client renders a different one. Compute such values once, pass them as props, or render them after mount.
- **A slow API that delays the whole page.** An SSR page waits for the slowest request before it sends anything. Wrap the slow section in a boundary and stream the rest.

## What AI gets wrong here

- It recommends SSR for every page. Ask which content depends on the visitor, and use static generation where it does not.
- It puts `"use client"` at the top of a page and loses the benefit of server rendering. Ask which component truly needs state or handlers, and move the boundary down.
- It describes ISR as a fixed time-to-live with no stale window. The stale window is the trade-off, so ask how long a visitor can see old content.
- It names a caching header or framework option from memory. Check the current documentation of your framework version.

## In the interview

Give the route first, then the answer. "The product page is the same for everyone and changes a few times a day, so I would generate it statically and revalidate on a price change. The cart is personal, so it renders on the server and is never cached in a shared cache."

Then name the hydration cost and the freshness trade-off in one sentence each. A strong close: "I would measure time to first byte and the first contentful paint on a mid-range phone, and confirm that the personal parts never reach a shared cache."
