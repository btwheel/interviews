# Contribute

Thank you for helping somebody leave the wheel.

## Without code

[Open an issue](https://github.com/cihat/break-the-wheel/issues/new) and tell us one of these:

- **A question from a real interview.** The job, the round, the question, and what a good answer has. Leave out names of people and companies, and anything you promised to keep secret.
- **A job that is missing.** Its name, and what people outside it get wrong about it.
- **A business you started.** Who paid first, how you found them, what went wrong. A business that closed teaches as much as one that lives.
- **A mistake.** The page, the sentence and a source.

## With a pull request

Read [VISION.md](VISION.md) first. It has the voice of the project: simple English, facts with a source, no promise of a job or an income. Then choose:

| You want to add | Read | Check |
| --- | --- | --- |
| An interview for a job | [site/roles/ROLES.md](site/roles/ROLES.md), and add the id in `site/roles/list.mjs` | `node site/roles/check.mjs --links --tr <id>` |
| A business guide | [site/business/BUSINESS.md](site/business/BUSINESS.md) | `node site/business/check.mjs --links` |
| A course module | [kit/docs/AUTHORING.md](kit/docs/AUTHORING.md), [kit/docs/SIMULATIONS.md](kit/docs/SIMULATIONS.md) | `node kit/tools/check.mjs --links` |
| Text of a page | `site/*.html`, with the Turkish text in `site/tr.json` | open the page in both languages |
| A department | `site/company/` | `node site/company/check.mjs` |

You can write with AI. Read every line before you send it, and open every source: you answer for the text, the model does not. If you do not speak Turkish, send only the English and say so.

Work on one course:

```
cd kit && npm ci && TRACK=frontend npx vite
```

## A new course

Create `<folder>/content/` as described in AUTHORING.md, add a `build:<folder>` script to `kit/package.json`, and add `workspace.json`:

```json
{ "title": "", "role": "", "summary": "", "status": "active", "app": "dist", "build": "../kit", "script": "build:<folder>" }
```

Any other static app works too: `app` is the built folder, `build` is where npm runs, `script` defaults to `build`. Use relative asset paths.

## Share images

After you add a page or change its title, draw its share image. This needs Google Chrome:

```
node site/og/make.mjs <name>
```

By sending a contribution you agree that it is published under the [MIT licence](LICENSE).
