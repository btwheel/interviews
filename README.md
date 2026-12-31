<a href="https://breakthewheel.org"><img src=".github/banner.webp" width="100%" alt="Break the wheel. A wolf with a yellow scarf runs inside a big wheel. Next to the wheel stands a small company of its own."></a>

# Break the Wheel

**[breakthewheel.org](https://breakthewheel.org)** · [Our mission](https://breakthewheel.org/mission/) · [Interviews](https://breakthewheel.org/interviews/) · [Businesses](https://breakthewheel.org/business/) · [Contribute](https://breakthewheel.org/contribute/) · [Türkçe](https://breakthewheel.org/tr/)

Learn how a job works, practise its interview with your own Claude, and take what you learn into a business of your own.

It is free and open source. There are no accounts and no paid plan. Some pages show an app by the maker, and nobody can buy a place.

## Why this exists

Many people hope to get rich by working hard for a salary. Hard work on a salary makes you a very good employee. We do not believe it makes you rich. You run, the wheel turns, and you stay in the same place.

The wolf in the picture is the mascot of this project, and a picture of you. It runs in the wheel at first. Then it learns, finds its pack, takes a risk and leaves.

What we believe:

- **Change jobs often.** Every company shows you other problems, other people and another way to work. A comfortable job has a price, and nobody sends you the bill.
- **Every interview is about your own business.** Ask what you can learn there for the thing you will build: know-how, relations, trust, money, a name, the ability to deliver.
- **People come first.** A business stands on the trust of people and on the courage to do the work. AI can give you neither.
- **AI is a chance.** It makes it faster to learn a job and cheaper to try an idea. Use it before others tell you what it is for.
- **Trying is the point.** Not every business has a happy ending. Some fail, and you start the next one with more than you had.
- **Money is the by-product.** It follows useful work, done for people who trust you.

The long version is on the [mission page](https://breakthewheel.org/mission/) and in [VISION.md](VISION.md).

## What is inside

| | |
| --- | --- |
| [70 job interviews](https://breakthewheel.org/interviews/) | From product manager to restaurant manager. Each has its rounds, real questions, a case with numbers, and what the job teaches you for your own business. |
| [Businesses for one person](https://breakthewheel.org/business/) | Who pays, how you find the first customer, and a test you can finish in one week. |
| [The company map](https://breakthewheel.org/company/) | 21 departments, the words they use and the questions they ask. |
| [Courses](https://breakthewheel.org/interviews/) | Frontend, backend, data platform, algorithms, working with AI, CEO, and English from A1 to C1. |
| [Skills for Claude](https://breakthewheel.org/ai/) | Practise an interview, enter a new field, find a business, find the first customer. |

The site is in English and Turkish. So are the lessons of the frontend, backend, CEO and AI courses. The other courses are in English.

## Use it with your own AI

The public server has no login and stores nothing. In the Claude app, search for Break the Wheel under Customize, Connectors. In ChatGPT, open Plugins, choose Add, then Add custom MCP server, and paste `https://breakthewheel.org/mcp` without authentication. In Claude Code:

```
claude mcp add --transport http break-the-wheel https://breakthewheel.org/mcp
```

Then say: "Interview me for a product manager job", or "Help me choose a business I can start alone".

To add the skills too:

```
claude plugin marketplace add btwheel/interviews
claude plugin install break-the-wheel@break-the-wheel
```

In the Claude app, download a skill on the [AI page](https://breakthewheel.org/ai/) and add it in the settings for skills. Change any of them. They are short texts, and your own version is the better one for your work.

## Add what you know

You know something the next person needs. You do not have to write code, a short form asks you the questions:

| | |
| --- | --- |
| [A question you were asked](https://github.com/btwheel/interviews/issues/new?template=question.yml) | Without the name of the company |
| [The job you do](https://github.com/btwheel/interviews/issues/new?template=job.yml) | It becomes an interview guide |
| [A business you started](https://github.com/btwheel/interviews/issues/new?template=business.yml) | Also one that closed |
| [A correction or a better source](https://github.com/btwheel/interviews/issues/new?template=improve.yml) | A book, a standard, a talk |
| [A skill for Claude](https://github.com/btwheel/interviews/issues/new?template=skill.yml) | One task of your work, done well |
| [Your language](locales/README.md) | Page by page, without code |
| [The animation](site/hero/README.md) | The wolf, the wheel and the climb |

[CONTRIBUTING.md](CONTRIBUTING.md) is the full guide. [Good first issues](https://github.com/btwheel/interviews/labels/good%20first%20issue) are small tasks to start with, and the [discussions](https://github.com/btwheel/interviews/discussions) are for ideas.

## Run it on your computer

Node 24 or later:

```sh
git clone https://github.com/btwheel/interviews
cd interviews
npm start
```

This builds every course and serves the site on http://localhost:4319. The local copy also has an "Ask Claude" panel that uses the `claude` command on your computer. For that reason, never put `site/server.mjs` or `platform/server.mjs` on the internet.

| Folder | Content |
| --- | --- |
| `guides/` | Jobs, businesses and departments, one file each |
| `courses/` | One folder per course |
| `locales/` | Texts of the site, one folder per language |
| `site/` | Pages, styles, pictures and the animated story |
| `kit/` | The app that shows the courses |
| `plugin/`, `mcp/`, `tutor/`, `platform/` | Skills, public server for Claude, "Ask Claude" panel, tools for course writers |
| `ops/` | Check, build and [publish](ops/DEPLOY.md) |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) shows how the parts fit together.

## Licence

[MIT](LICENSE). A few word lists and fonts have their own licences, see [THIRD_PARTY.md](THIRD_PARTY.md).
