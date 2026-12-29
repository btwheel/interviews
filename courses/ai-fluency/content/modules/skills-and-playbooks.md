## The idea in one minute

A skill is a folder that packages one kind of work: a procedure, the rules it follows, and the files it needs. The assistant sees only a short description of the skill until a task calls for it. Then it loads the procedure. That makes a skill useful for work that repeats. Instead of pasting the same instructions every month, you write them once, review them, and share them. Interviewers want to hear that you know when a skill is the right unit, and what makes it fail.

## How it works

A skill is a folder with one required file, SKILL.md, and optional files beside it:

```text
campaign-report/
  SKILL.md          frontmatter, then the procedure
  template.md       the five sections, in order
  voice.md          brand voice, loaded for writing steps
  scripts/check.py  optional: compares figures with the export
```

The top of SKILL.md holds the frontmatter:

```yaml
---
name: campaign-report
description: Builds the monthly campaign report for one market from the export. Use when asked for the monthly report, a market summary or a campaign review.
---
```

The open Agent Skills format sets two rules that matter in practice. The name must match the folder name. The description can be up to 1024 characters, and it is the part an assistant reads at startup to decide whether to use the skill. This is called progressive disclosure: name and description load first, the body loads when the task matches, and reference files load only when a step needs them. A skill keeps the context small on every other day, and the description has to do the work of a trigger.

## Choices and trade-offs

| Option | What it holds | Choose it when |
| --- | --- | --- |
| One prompt | A single request and its context | The task happens once, or you are still learning what the output should look like |
| Project instruction file (AGENTS.md, CLAUDE.md) | Standing rules for everything in a project | The rules apply to every task in the folder, such as tone, names or a glossary |
| Skill | A procedure with steps, templates and scripts, loaded on demand | The same multi-step procedure recurs, and it needs its own examples or a check |
| MCP server | Live access to another system | The assistant must read or change data that lives in that system |

A skill is not a bigger prompt. If the task has no steps to repeat and no output shape to check, a skill adds overhead you do not need.

## Where it breaks

- **The skill never runs.** Cause: the description names an internal concept that nobody types. Fix: describe what the skill produces and list the words a user would really say.
- **The report uses last month's figures.** Cause: a path or a number is hard-coded in the skill. Fix: read the export at run time and print the period and row count in the output.
- **Two skills give conflicting tone rules.** Cause: each was written without reference to the other. Fix: keep one voice file and point to it from every skill that writes copy.
- **A downloaded skill sends data outside.** Cause: nobody read its scripts. Fix: review the whole folder before it enters a shared location, and block sending steps in a test run.

## What AI gets wrong here

- It writes a long SKILL.md with every rule in it, which fills the context on every run. Ask for the procedure only, and move detail into reference files.
- It guesses what a third-party skill does from its title. Open the files and read the steps.
- It writes a description that says "helps with reports". Test the description against three phrases a colleague would type.
- It adds a script that overwrites files without asking. Read the script, and confirm that it writes only where the procedure says.

## In the interview

Use about 60 to 90 seconds. Start with the trigger: "The same report goes out five times a month, so the procedure is the repeating part." Then name the design: "I would not paste a prompt each time. I would write a skill, keep the brand voice and the template in separate files, and add a check that compares each figure with the export." Finish with proof: "Before I trust it, I test the description on phrases people would really type, run it on last month's data, and read every output once."
