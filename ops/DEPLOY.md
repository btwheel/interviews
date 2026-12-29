# Put the site online

The public site is https://breakthewheel.org. One domain, one Cloudflare Worker, no database and no model. The pages are static files. Only `/mcp` runs code.

## What it costs

| Part | Free limit | What it means here |
| --- | --- | --- |
| Pages, courses, images | static assets are free and have no request limit | visitors cost nothing |
| MCP server at `/mcp` | 100,000 requests a day, 10 ms CPU each | one tool call is one request. A practice hour is a few dozen |
| Files | 20,000 files, 25 MB each | the export has about 1,650 files and checks both limits |
| Claude | nothing | every reader uses their own Claude |
| Domain | yearly price of the registrar | the only bill |

Above 100,000 requests on one day, Cloudflare answers `/mcp` with an error until the next day. The pages stay online. Nothing is billed on the free plan. Sources: [pricing](https://developers.cloudflare.com/workers/platform/pricing/), [limits](https://developers.cloudflare.com/workers/platform/limits/), [static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Read them again before you publish, limits change.

## Steps

1. Build every course: `npm run build`.
2. Write the site to `out/`:

   ```
   node ops/export.mjs https://breakthewheel.org
   ```

   It stops with a list when a link is broken, a page names a local address, or a limit is passed.
3. Look at it on your own computer. This runs the same code as Cloudflare:

   ```
   npx wrangler@4 dev
   ```

4. `routes` in `wrangler.jsonc` holds the domain. It must be in your Cloudflare account. For a copy of your own, write your domain there and in the command of step 2.

5. Publish:

   ```
   npx wrangler@4 deploy
   ```

6. Check from outside: the first page, `/sitemap.xml`, one share image under `/og/`, and the connection:

   ```
   claude mcp add --transport http break-the-wheel https://breakthewheel.org/mcp
   claude mcp get break-the-wheel
   ```

7. Send `https://breakthewheel.org/sitemap.xml` to Google Search Console and Bing Webmaster Tools.

## A new version

Run `npm run build`, then `npm run deploy`. It does steps 2 and 5 for breakthewheel.org. `plugin/.mcp.json` holds the address of the public MCP server for people who install the skills.

## What the public site does not have

- **Ask Claude** opens the question in the reader's own Claude, with the page and the marked text. Past chats exist only in a copy on your own computer, because the site stores nothing.
- The English course does not mark texts itself and cannot load texts from other sites.
- People cannot publish a course on the public site. They write one in their own copy, or send it to the project.

Never put `site/server.mjs` or `platform/server.mjs` on the internet: they start the `claude` command of the person who runs them.
