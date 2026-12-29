<a href="https://breakthewheel.org"><img src=".github/banner.webp" width="100%" alt="Break the wheel. A wolf with a yellow scarf runs inside a big wheel. Next to the wheel stands a small company of its own."></a>

# Break the Wheel

**[breakthewheel.org](https://breakthewheel.org)** · [Our mission](https://breakthewheel.org/mission/) · [Interviews](https://breakthewheel.org/interviews/) · [Businesses](https://breakthewheel.org/business/) · [Türkçe](https://breakthewheel.org/tr/)

Learn how a job works, practise its interview with your own Claude, and take what you learn into a business of your own.

It is free and open source. There are no accounts, no ads and no paid plan.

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

## Use it with your own Claude

Connect the public server. It has no login and stores nothing:

```
claude mcp add --transport http break-the-wheel https://breakthewheel.org/mcp
```

Then say: "Interview me for a product manager job", or "Help me choose a business I can start alone".

To add the skills too:

```
claude plugin marketplace add cihat/break-the-wheel
claude plugin install break-the-wheel@break-the-wheel
```

In the Claude app, download a skill on the [AI page](https://breakthewheel.org/ai/) and add it in the settings for skills. Change any of them. They are short texts, and your own version is the better one for your work.

## Contribute

You do not need to write code. The most useful things you can bring:

- a question you were asked in a real interview, without the name of the company
- an interview for a job that is missing
- a business you started, also one that failed, and what you learned
- a correction, with a source
- a translation

[CONTRIBUTING.md](CONTRIBUTING.md) shows how. A place for the community to meet comes later. Until then, [open an issue](https://github.com/cihat/break-the-wheel/issues).

## Run it on your computer

Node 24 or later:

```
git clone https://github.com/cihat/break-the-wheel
cd break-the-wheel
sh ops/start.sh
```

This builds every course and serves them on http://127.0.0.1:4319. The local copy also has an "Ask Claude" panel that uses the `claude` command on your computer. For that reason, never put `server.mjs` or `platform/server.mjs` on the internet. [ops/DEPLOY.md](ops/DEPLOY.md) shows how the public site is published: static pages and one small Cloudflare Worker.

<details>
<summary>Where things are</summary>

| Folder | Content |
| --- | --- |
| `site/` | Pages of the site. `roles/`, `business/` and `company/` hold the guides in both languages, `tr.json` the Turkish text of the pages |
| `frontend/`, `backend/`, `ai-fluency/`, `ceo/` | Course content, shown by the React app in `kit/` |
| `algorithms/`, `data-platform/`, `english/` | Courses with an app of their own |
| `plugin/` | The skills, as a Claude plugin |
| `mcp/` | The public MCP server, a Worker without state |
| `platform/` | MCP server for people who write courses with their own Claude, see [platform/README.md](platform/README.md). `platform/hero/` holds the wolf and the first screen |
| `tutor/` | The "Ask Claude" panel |
| `ops/` | Start, export and publish |

</details>

## Licence

[MIT](LICENSE). A few word lists and fonts have their own licences, see [THIRD_PARTY.md](THIRD_PARTY.md).
