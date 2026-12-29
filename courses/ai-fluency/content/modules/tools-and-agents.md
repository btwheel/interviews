## The idea in one minute

A chat model answers from the text it is given. A tool lets it act: read a file, query a sheet, search a database. An agent goes further. It chooses its own next step, uses the result, and continues until the goal is met or a limit stops it. Each step up gives more help and more risk. The interviewer wants to hear that you can tell which of the three the job needs, and which permissions each one should get.

## How it works

An agent runs a loop. The model reads the goal and the context, proposes one action, the application runs it, and the result goes back into the context.

```text
goal + context --> model --> tool call (e.g. read_file "shipments_week.csv")
                    ^                              |
                    |                              v
                    +------- result added ---------+
                    (stop when the goal is met or a step limit is reached)
```

Two facts matter for you. First, the model does not run the tool. It writes a structured request, and the application decides whether to run it. Permissions live there. Second, each result stays in the context, so a long run grows, costs more and drifts.

The Model Context Protocol (MCP) standardises how a tool server offers its tools, resources and prompts to a client. One server can then serve several AI apps. You do not need the wire format for an interview. You need to know that an MCP server is a bundle of tools with its own permissions, and that connecting one is a security decision.

## Choices and trade-offs

| Option | What it does | Choose it when |
| --- | --- | --- |
| Chat | Answers from the text you paste | The work is writing, summarising or reasoning over material you already hold |
| Assistant with tools | Calls named tools once per request | You need current data or a lookup, and you check each step yourself |
| Fixed workflow | Runs known steps in a set order | The process is known and must produce the same kind of result each time |
| Agent | Chooses its next step in a loop | The path is unknown and has many steps, and you have a limit and a review |
| Parallel agents | Several agents work on separate parts | The parts do not touch the same files or records, and someone merges the results |

Most teams settle on the least autonomous option that does the job. An open agent with broad access looks impressive in a demo. A fixed workflow with one model call and a check is usually easier to test and to explain.

## Where it breaks

- **The agent repeats the same search for an hour.** Cause: there is no stop rule, so the loop has no end. Fix: set a step limit and a goal check that the model must state at each step.
- **It sends an email that nobody approved.** Cause: the send tool was allowed by default. Fix: allow read tools; require a person for any write, send or delete.
- **Two agents overwrite the same file.** Cause: their scopes overlap. Fix: give each agent its own folder, and merge in one final step.
- **Answers get worse late in a run.** Cause: the context is full of old results. Fix: summarise at checkpoints and start a new run from that summary.

## What AI gets wrong here

- It says it checked a file it never opened. Ask it to name the tool call, and compare the output it quotes with the file.
- It picks the wrong tool because two descriptions sound alike. Rewrite the descriptions so each tool has one clear use.
- It treats a failed tool call as a success and writes a confident result anyway. Read the call log for each step.
- It proposes a full agent for a task that one prompt would solve. Ask it what the simplest version of the job would be.

## In the interview

Use about 60 to 90 seconds. Start with the distinction: "A chat answers, a tool-using assistant calls a tool once, and an agent loops until a goal." Then name the job and its risk: "This is a monthly process with a send step, so I would use a fixed workflow, with the send behind an approval." Finish with supervision: "I would set a step limit, log each call, and read every draft before anything leaves the system."
