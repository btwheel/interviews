# Languages

English is the source. Every other language is a folder of texts, and a text that is missing shows in English. So you can translate a little at a time, and you never change code.

| Language | Code | State |
| --- | --- | --- |
| English | `en` | source |
| Turkish | `tr` | complete |

Yours is missing? [Tell us](https://github.com/btwheel/interviews/issues/new?template=language.yml), so that two people do not start the same one.

## Start

```sh
npm run new language de Deutsch German de_DE
npm start                      # then open http://localhost:4319/de/
npm run translate de           # every text that is missing, by file
```

The code is the [two-letter code](https://www.loc.gov/standards/iso639-2/php/code_list.php) of the language. The last word is the language with a country, for link previews.

The language gets `"draft": true` in `languages.json`. A draft shows on your computer and not on the public site. We remove the word when the pages and the messages are complete.

## Translate in this order

| Step | File | What it is |
| --- | --- | --- |
| 1 | `<code>/pages.json` | Texts of the pages. The key is the English text, the value is yours. `{n}` stands for a number |
| 2 | `<code>/messages.json` | Titles, descriptions and names, in the same shape as `en/messages.json` |
| 3 | `<code>/courses.json` | Buttons and labels of the course apps |
| 4 | `<code>/tutor.json`, `<code>/prompts/` | The "Ask Claude" panel and the prompts people copy |
| 5 | `guides/roles/<code>/`, `guides/business/<code>/`, `guides/company/<code>/` | One file per guide. Copy the English file and translate the values |
| 6 | `courses/<course>/content/<code>/` | Lessons, see "Other languages" in [AUTHORING.md](../kit/docs/AUTHORING.md) |

Send steps 1 and 2 first. Everything after that can come one file at a time, from different people.

```sh
npm run images                 # link previews in the new language, needs Google Chrome
npm run check
```

## Write it as people speak it

- Translate the meaning. Read it aloud: would a person say this to a friend?
- Speak to the reader directly, in the informal form if your language has one and people expect it online.
- Keep the words of the trade that people really use at work, also when they are English. Explain them the first time.
- Keep `{placeholders}`, links, `id`, `url` and `evidence` as they are.
- Leave out sayings that only work in English.
- AI can write the first version. A person who speaks the language reads every line.
