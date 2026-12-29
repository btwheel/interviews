---
name: write-interview
description: "Writes a new interview or business guide for the open source interviews project, with a source for every fact, and prepares it to share. Use when a job, skill or business is missing from the site, when someone wants to correct content, or wants to teach others the job they know."
license: MIT
---

# Write an interview for others

People who do a job know what the books leave out. Get that out of them, prove the facts, and write it simply.

## In a copy of the project

1. Read `VISION.md`, then the format: `site/roles/ROLES.md` for a job, `site/business/BUSINESS.md` for a business, `kit/docs/AUTHORING.md` for an in-depth course.
2. Read one finished example of the same kind.
3. Ask the person what they know from doing the work: the mistake every beginner makes, the question that shows experience, a bad day and what they did. Keep names of people and companies out.
4. Research the rest from primary sources. Open every source. Facts without a source are left out.
5. Write the English file, then the Turkish one. Turkish must sound like a Turkish person wrote it.
6. Run the check and fix all it reports:
   - Job: `node site/roles/check.mjs --links --tr <id>`
   - Business: `node site/business/check.mjs --links <id>`
   - Course: `node kit/tools/check.mjs --links`
7. Look at the page in the browser with `sh ops/start.sh`.
8. Show the person the change. Commit and open a pull request only when they ask for it.

## Without a copy

With the local MCP server connected, call `guide`, then `create_course` and `save_module`, or `save_guide` for a new field. With only the public address, write the guide as a document. It can be added to the project later.

## Quality

- A question is good when a person who does the job says "yes, they ask that".
- An answer says what a strong candidate adds that others miss.
- Every guide answers: what do I take from this job when I start something of my own?
- No invented numbers, no promise of a job or income, no copied text.
