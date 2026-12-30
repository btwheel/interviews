# How the project fits together

Content is files. A small server turns them into pages, and an export writes the same pages as static files for the public site. There is no database behind breakthewheel.org, and no model.

```
guides/  courses/  locales/        what people write
        \    |    /
          lib/                     finds and reads it
        /    |    \
   site/   tutor/   mcp/           pages, "Ask Claude" panel, server for Claude
        \    |    /
          ops/  ->  out/           checks, builds and exports
```

## Folders

| Folder | What is in it |
| --- | --- |
| `guides/` | Jobs (`roles/`), businesses (`business/`) and departments (`company/`). One JSON file each, with translations in a folder per language. `list.mjs` sets the order, `rules.mjs` the limits |
| `courses/` | One folder per course. Its name is its address. `course.json` describes it |
| `locales/` | Every other text of the site, one folder per language. `languages.json` lists the languages |
| `lib/` | The only code that knows where files are: `paths`, `guides`, `courses`, `locales`, `repo` |
| `site/pages/` | One HTML template per page |
| `site/public/` | Styles, scripts, fonts and pictures, served as they are |
| `site/src/` | Code that fills the templates, see below |
| `site/hero/` | The [animated story](../site/hero/README.md) on the first page |
| `site/tools/` | Draws share images and the banner |
| `kit/` | The React app of the courses with lessons, simulations and a word index |
| `tutor/` | The "Ask Claude" panel, and the MCP server for a local copy |
| `mcp/` | The public MCP server, a Cloudflare Worker without state |
| `plugin/` | The skills, as a Claude plugin |
| `platform/` | A [local service](../platform/README.md) for people who write courses with their own Claude |
| `ops/` | The commands behind `npm run`, and [how to publish](../ops/DEPLOY.md) |

## What happens when a page opens

1. `site/server.mjs` gives the request to `site/src/http/`.
2. `http/pages.mjs` finds the page, and a file in `site/src/pages/` fills its template. Templates mark their dynamic parts with comments such as `<!--CARDS-->`.
3. `localise.mjs` adds the menu, translates the texts and sets the links of the language.
4. `seo/` adds the title, the description, the share image and the structured data.

`ops/export.mjs` starts this server, saves every page to `out/`, and stops when a link is broken.

## Add something

| You want to add | What to do |
| --- | --- |
| A job, a business, a course, a language | `npm run new` |
| A page | A template in `site/pages/`, a line in `fixed` (`site/src/http/pages.mjs`) and in `fixedPages` (`site/src/routes.mjs`), a name in `locales/en/messages.json`, and a look in `site/tools/share-images.mjs` |
| A door in the menu | `doors` in `site/src/nav.mjs` |
| A field in all guides | The `rules.mjs` of that kind, then the page in `site/src/pages/` |
| A tool for Claude | `mcp/worker.mjs`. Tools return material only. How to run a session goes into `mcp/methods.mjs` and reaches Claude through a prompt |

## Commands

| Command | |
| --- | --- |
| `npm start` | Builds what is missing and starts the site on port 4319 |
| `npm run check` | Guides, courses, languages and types |
| `npm run check:links` | Opens every source of the guides |
| `npm run build [course]` | Builds the course apps |
| `npm run new` | Sets up the files of something new |
| `npm run translate [language]` | What is not translated yet |
| `npm run hero` | The animated story alone |
| `npm run images [name]` | Draws share images |
| `npm run format` | One style for all code |
| `npm run deploy` | Exports and publishes. Only for maintainers |

## Decisions

- **Files, not a database.** Anybody can read, copy and change the content with a text editor, and Git keeps its history.
- **English is the source.** A missing translation falls back to it, so nobody has to know every language.
- **No account and no stored chats.** Progress stays in the browser, and answers come from the reader's own Claude.
- **The root has no dependencies.** The site runs with Node alone. Only `kit/`, `platform/` and some courses install packages.
- **`site/server.mjs` and `platform/server.mjs` stay on your computer.** They can start the `claude` command of the person who runs them.
