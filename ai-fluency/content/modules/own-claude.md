## The idea in one minute

A general assistant gives general answers. To make Claude work for your purpose, you set up four things: standing instructions with your facts, voice and limits; a skill for a task you repeat; connections that see only what the task needs; and checks that break the setup before real work does. The lesson [Skills and playbooks](#/m/skills-and-playbooks) explains how to write one skill. This lesson covers the rest of the setup, and how to test it.

## How it works

The setup has four layers. Each one loads in a different way:

```text
Standing instructions   loaded for every chat or session in one project
Skill                   loaded only when a task matches its description
Connector (MCP)         tools that read or change one outside system
Checks                  cases you run before the setup touches real work
```

Standing instructions are the rules that hold for all the work. In the Claude app, you give them to a Project. In Claude Code, they live in a CLAUDE.md file, which Claude reads at the start of every session. Keep only facts, voice and limits in them. A minimal file looks like this:

```text
## Goal
Who the work is for, and what it produces.
## Facts
Only the facts the owner confirmed, with the date of confirmation.
## Voice
Three sentences the owner wrote, and what to avoid.
## Limits
What Claude must ask before it sends, pays, publishes or promises.
## Unknown
If a fact is missing, write "I do not know" and stop.
```

A connector is the third layer. MCP, the Model Context Protocol, is an open standard for connecting AI applications to external systems. A connector exposes tools, and each tool may read or write. Claude Code asks for approval before it uses a project-scoped MCP server from a .mcp.json file in an interactive session. The Claude help material for custom connectors advises you to disable any tool that can take write actions in an external application.

## Choices and trade-offs

| Option | What it holds | Choose it when |
| --- | --- | --- |
| Project instructions | Facts, voice and limits for every chat in one project | The rules apply to every task in that project |
| CLAUDE.md | The same kind of rules for a folder or a Claude Code session | The work lives in one repository or folder |
| Skill | One repeated procedure, with checks, loaded when it matches | The same multi-step task recurs and needs its own steps |
| Connector (MCP) | Live read or write access to another system | The task needs current data from that system, and read access is enough to start |

Every connection adds a place where a wrong result can come from, and a permission someone must review. Add one connection for one task, and remove it when the task ends.

## Where it breaks

- **The instructions are long and the answers drift.** Cause: one page of rules became ten pages of history, and old facts compete with new ones. Fix: keep facts and limits, and move history to a dated note outside the instructions.
- **A connector changes a record nobody meant to touch.** Cause: write tools were on by default. Fix: turn write tools off, enable one at a time after a dry run on a copy, and require approval for each write.
- **The skill reports last month's figures.** Cause: a date or a number is fixed inside the instructions. Fix: read the source at run time and print its date in the output.
- **The setup answers confidently when a fact is missing.** Cause: there is no missing-fact rule, so the model fills the gap. Fix: add the Unknown section, then test with a question the instructions cannot answer.

## What AI gets wrong here

- It fills the Facts section with plausible details, such as opening hours or prices that nobody gave it. Catch: compare every fact with the owner's own source.
- It asks for broad access, such as every folder or the whole mailbox, because it is simpler to write. Catch: ask for the narrowest scope and remove anything the task does not use.
- It writes a skill description that names the task in internal words. Catch: test the description with three phrases a real user would type, and check that the right skill loads.
- It reports a test as passed because the output looks right. Catch: check one number against the source yourself, by hand.

## In the interview

Take 60 to 90 seconds. Start with the decision: "I set Claude up for one purpose in four layers." Name each layer briefly: facts and limits in standing instructions, a repeated task as a skill, one connection with read access first, and a set of checks. Then say how you test it: "I run a normal case, a case with missing facts, and a case where the right answer is no. For example, a payment reminder must not go out without approval, and the skill has to stop and say so." Finish with the point that matters: "The setup is ready when it refuses the wrong action and says it does not know, not when it answers fast."
