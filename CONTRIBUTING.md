# Contribute

Thank you for helping somebody leave the wheel.

You know something that no book says: a question you were asked, a mistake that cost you, a better way to explain a hard word. This project is the place for it.

**[I do not write code](#without-code)** · **[I want to change files](#with-a-pull-request)** · **[I speak another language](#a-new-language)** · **[I draw and animate](#design-and-animation)**

## Without code

Choose a form. It asks you the questions, in any language you like.

| You have | Form |
| --- | --- |
| A question from a real interview | [Send a question](https://github.com/btwheel/interviews/issues/new?template=question.yml) |
| A job you know from the inside | [Share your job](https://github.com/btwheel/interviews/issues/new?template=job.yml) |
| A business you started, also one that closed | [Tell your story](https://github.com/btwheel/interviews/issues/new?template=business.yml) |
| A mistake you found, or a better source | [Send a correction](https://github.com/btwheel/interviews/issues/new?template=improve.yml) |
| A skill or a prompt that works for you | [Share a skill](https://github.com/btwheel/interviews/issues/new?template=skill.yml) |
| Something broken or hard to read | [Tell us about the site](https://github.com/btwheel/interviews/issues/new?template=site.yml) |

Leave out names of people and companies, and anything you promised to keep secret.

## With a pull request

You need [Node 24](https://nodejs.org) or later.

```sh
git clone https://github.com/btwheel/interviews
cd interviews
npm start          # builds what is missing, then opens on http://localhost:4319
npm run check      # everything a change must pass
```

Read [VISION.md](VISION.md) first. It has the voice of the project: simple English, facts with a source, no promise of a job or an income. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) shows how the parts fit together.

A small change is a good change. One job, one lesson or one bug per pull request.

### Text, questions and references

| What | Where | How to write it |
| --- | --- | --- |
| A job | `guides/roles/<id>.json` | [ROLES.md](guides/roles/ROLES.md) |
| A business | `guides/business/<id>.json` | [BUSINESS.md](guides/business/BUSINESS.md) |
| A department of the company map | `guides/company/<id>.json` | Use another file in the folder as the model |
| A lesson of a course | `courses/<course>/content/modules/` | [AUTHORING.md](kit/docs/AUTHORING.md) |
| A simulation | `courses/<course>/content/simulations/` | [SIMULATIONS.md](kit/docs/SIMULATIONS.md) |
| Text of a page | `site/pages/<page>.html` | Translations: `locales/<language>/pages.json` |

Each guide ends with a `sources` list. A source needs a link that opens and a few words copied from the page, so everybody can see that the source really says it. `npm run check:links` opens every link. It needs `npm ci --prefix platform` once.

### Something new

This command writes the empty files and adds them to the lists:

```sh
npm run new role tax-advisor finance
npm run new business repair-shop sell
npm run new course sales "Sales"
npm run new language de Deutsch German de_DE
```

Then fill in the files. `npm run check` tells you what is still empty or too long. If you use Claude Code, open the folder and say "Write an interview for the job I do": the [write-interview skill](plugin/skills/write-interview/SKILL.md) knows the rules.

You can write with AI. Read every line before you send it and open every source. You answer for the text, the model does not.

### A new language

English is the source, and a missing text shows in English. So you can translate page by page, and nobody needs to change code. [locales/README.md](locales/README.md) has the steps.

You do not speak Turkish? Send only the English and say so.

### Design and animation

The wolf, the wheel and the climb live in `site/hero/`. [site/hero/README.md](site/hero/README.md) shows how to preview and draw them. The styles are in `site/public/`, one CSS file per page. For a visible change, check a phone width, both languages, the dark mode of the interviews and "reduce motion", and add a screenshot.

### Courses and code

```sh
npm ci --prefix kit
TRACK=frontend npm --prefix kit run dev     # one course, with live reload
npm run build frontend                      # build it for the site
npm run format                              # one style for all code
```

A course can also be any static app of its own: put it in `courses/<course>/app`, and name its built folder in `course.json`. `courses/english` is an example.

After you add a page, a job or a course, `npm run images <name>` draws its share image. It needs Google Chrome. If you do not have it, leave this step to us.

### A skill for Claude

One folder in `plugin/skills/` with a `SKILL.md`. Give it one task, a check that would show a wrong answer, and the cases where it should say no.

## What comes next

- **A place for the community**, where people meet, find partners and push each other to start. Bring your ideas to the [discussions](https://github.com/btwheel/interviews/discussions).
- **More languages.**
- **More jobs outside the office**: health, crafts, public service, food, transport.
- **Better animation**, and more of it that explains something.

[Open tasks](https://github.com/btwheel/interviews/issues), and the [ones to start with](https://github.com/btwheel/interviews/labels/good%20first%20issue).

## After you send it

A check runs on your pull request. Then a person reads it, asks when something is unclear, and merges it. Your change goes online with the next publish of the site.

We follow the [code of conduct](CODE_OF_CONDUCT.md). By sending a contribution you agree that it is published under the [MIT licence](LICENSE).
