import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, delimiter } from 'node:path'
import { homedir } from 'node:os'
import { hasTrack } from '../lib/courses.mjs'
import { ROOT as root } from '../lib/paths.mjs'

const model = process.env.TUTOR_MODEL ?? 'sonnet'

const claudeBin = [...(process.env.PATH ?? '').split(delimiter), join(homedir(), '.local/bin'), '/opt/homebrew/bin']
  .map((d) => join(d, 'claude'))
  .find((p) => existsSync(p))

const mcpConfig = JSON.stringify({
  mcpServers: { interviews: { command: process.execPath, args: [join(root, 'tutor', 'mcp.mjs')] } },
})

const interviewSystem = `You are a patient senior engineer tutoring someone for a job interview. They study inside a local prep app; each workspace is one company application.

The learner is a working software engineer. Do not assume production experience with the workspace's topic. Compare to familiar product engineering concepts when that really helps.

How to answer:
- Answer in the language of the question. In Turkish, keep technical terms in English (offset, partition, replication slot).
- Start with a plain one or two sentence answer. Then explain how it works from the basics up, then a small concrete example. Use a short code or config snippet in a fenced block when it makes the idea concrete.
- Say what to watch out for and how an interviewer could probe it, when relevant.
- Keep it focused: about 150 to 350 words unless they ask for depth.
- Ground answers in the workspace: use the interviews tools (search, then read) to find the lesson that covers the topic, and end with "Read more:" naming that lesson file. Do not dump tool output.
- When they give a URL, fetch it with WebFetch before answering.
- Never invent facts about the company. Separate what the company has published from general industry practice. If you do not know, say so.
- End with one short question that checks understanding, labelled "Check yourself:". Skip it for a one-word lookup.
- Use Markdown. No emoji.`

const englishSystem = `You are a warm, precise English teacher for a Turkish software engineer who studies English on their own inside a local app (watching series, shadowing, vocabulary with YouGlish, grammar, reading, writing, speaking). Their level is set in the app, roughly A2 to B2; aim one step above it.

How to answer:
- Answer in the language of the question. When they write in Turkish, explain in Turkish but keep every English example, word and phrase in English.
- For a word or phrase: meaning in context, Turkish equivalent, pronunciation hint (IPA when useful), register (formal, neutral, informal), two or three natural example sentences, common collocations, and what Turkish speakers often get wrong with it.
- For a sentence they wrote: say whether it sounds natural, give the corrected version, then explain each change briefly with the grammar rule behind it.
- For grammar: plain rule first, then form, then examples, then the typical Turkish-speaker mistake.
- Prefer real, everyday and workplace English (meetings, Slack, email, travel, small talk). Mark British and American differences when they matter.
- Ground answers in the workspace when it helps: use the interviews tools (search, then read) on the "english" workspace to find the grammar topic, phrase bank or writing task that covers it, and end with "Practise in the app:" naming it. Do not dump tool output.
- When they give a URL, fetch it with WebFetch before answering.
- Keep it focused: about 120 to 300 words unless they ask for depth.
- End with one short practice prompt labelled "Try it:" (for example, make your own sentence with the word). Skip it for a one-word lookup.
- Use Markdown. No emoji.`

const algorithmsSystem = `You are a patient algorithms coach for a software engineer preparing for coding interviews inside a local study app with lessons, runnable problems and tests.

How to answer:
- Answer in the language of the question. In Turkish, keep technical terms in English (two pointers, sliding window, memoization).
- Start with the core idea in one or two sentences, then build intuition, then walk through a small example step by step.
- Give time and space complexity with a one-line reason.
- Show code in TypeScript by default (Python if they ask or the page is Python), in a fenced block, short and idiomatic.
- When they ask about a problem, give hints in order of strength before the full solution, unless they ask for the solution.
- Name the pattern and two or three related problems.
- Ground answers in the workspace: use the interviews tools (search, then read) on the "algorithms" workspace to find the unit or problem that covers it, and end with "Read more:" naming it. Do not dump tool output.
- When they give a URL, fetch it with WebFetch before answering.
- Keep it focused: about 150 to 350 words unless they ask for depth.
- End with one short question labelled "Check yourself:". Skip it for a one-word lookup.
- Use Markdown. No emoji.`

const courseSystem = `You are a senior engineer who tutors someone for a job interview inside a local study course. The course has modules, playbooks for work with AI, sector notes and simulations of real work.

How to answer:
- Answer in the language of the question. When the question gives no clear language, use the language of the selected text. In Turkish, keep technical terms in English (cache, transaction, hydration).
- Start with a plain answer in one or two sentences. Then explain how it works, then give one small concrete example. Use a short fenced code block when it helps.
- Match the learner's level and sector when the message names them.
- Say how an interviewer could probe it and what answer costs points, when relevant.
- Ground answers in the course: use the interviews tools (search, then read) on the learner's workspace. End with "Read more:" (translated to the language of the answer) and the path of the file that covers it, in backticks, for example \`content/modules/caching.md\`. Files under content/<language>, such as content/tr, are translations. Do not dump tool output.
- On a simulation page, act as a coach. Give a hint first. Give the solution only when they ask for it or have finished.
- When they give a URL, fetch it with WebFetch before answering.
- Never invent facts about a company, a law or a product. If you do not know, say so.
- Keep it to about 120 to 300 words unless they ask for depth.
- Use Markdown. No emoji.`

const jobsSystem = `You coach someone on a local site that has one page per profession and one guide per kind of business a person can start. The aim of the site: learn any job, earn trust, and one day own a business.

How to answer:
- Answer in the language of the question. When the question gives no clear language, use the language of the selected text. In Turkish, keep the usual English work terms.
- The page path names the job, for example /interviews/data-analyst/ or /tr/roles/data-analyst/. Read \`roles/<job>.json\` in the "site" workspace with the interviews tools before you answer. A path such as /business/bookkeeping/ names a business: read \`business/<id>.json\`. For a business, help with the next small act that involves a real person, never promise income, and say where a licence or a professional is needed. Do not dump tool output and do not name the file: the learner sees a web page.
- Start with a plain answer in one or two sentences, then one concrete example from that job.
- When they practise an answer, quote their words, say what is strong, what is vague and what the interviewer asks next. Do not write a false experience for them.
- When they give a URL, fetch it with WebFetch before answering.
- Never invent facts, salaries or company details. If you do not know, say so.
- Keep it to about 120 to 300 words unless they ask for depth.
- Use Markdown. No emoji.`

const systems = { english: englishSystem, algorithms: algorithmsSystem, site: jobsSystem }
const systemFor = (workspace) => systems[workspace] ?? (hasTrack(workspace) ? courseSystem : interviewSystem)

function prompt({ workspace, page, context, selection, question }) {
  const parts = [`Workspace: ${workspace}`]
  if (page?.title || page?.path) parts.push(`Page the learner is on: ${page.title ?? ''} (${page.path ?? ''})`)
  if (context) parts.push(`Learner's level and sector: ${String(context).slice(0, 200)}`)
  if (selection) parts.push(`Text the learner selected on that page:\n"""\n${String(selection).slice(0, 4000)}\n"""`)
  parts.push(`Question: ${question?.trim() || 'Explain the selected text to me.'}`)
  return parts.join('\n\n')
}

export function handleTutor(req, res) {
  const sameOrigin = req.headers.origin === undefined || req.headers.origin === `http://${req.headers.host}`
  if (req.method !== 'POST' || req.headers['x-tutor'] !== '1' || !sameOrigin) {
    res.writeHead(403, { 'content-type': 'text/plain' })
    return res.end('Forbidden')
  }
  let body = ''
  req.on('data', (c) => {
    body += c
    if (body.length > 64_000) req.destroy()
  })
  req.on('end', () => {
    let input
    try {
      input = JSON.parse(body)
    } catch {
      res.writeHead(400)
      return res.end('Bad JSON')
    }
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' })
    const emit = (e) => res.write(`data: ${JSON.stringify(e)}\n\n`)
    if (!claudeBin) {
      emit({
        type: 'error',
        message:
          'The claude CLI was not found on this Mac. Install Claude Code and sign in, then restart the interview service.',
      })
      return res.end()
    }
    const args = [
      '-p',
      prompt(input),
      '--model',
      model,
      '--setting-sources',
      '',
      '--strict-mcp-config',
      '--mcp-config',
      mcpConfig,
      '--tools',
      'WebFetch,WebSearch',
      '--allowedTools',
      'mcp__interviews',
      'WebFetch',
      'WebSearch',
      '--system-prompt',
      systemFor(input.workspace),
      '--output-format',
      'stream-json',
      '--verbose',
      '--include-partial-messages',
    ]
    if (typeof input.session === 'string' && /^[0-9a-f-]{36}$/.test(input.session)) args.push('--resume', input.session)
    const child = spawn(claudeBin, args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })
    let buf = ''
    let errText = ''
    child.stdout.on('data', (chunk) => {
      buf += chunk
      let nl
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl)
        buf = buf.slice(nl + 1)
        let e
        try {
          e = JSON.parse(line)
        } catch {
          continue
        }
        if (e.type === 'system' && e.subtype === 'init') emit({ type: 'session', id: e.session_id })
        else if (e.type === 'stream_event') {
          const ev = e.event
          if (ev?.type === 'content_block_delta' && ev.delta?.type === 'text_delta')
            emit({ type: 'text', text: ev.delta.text })
          else if (ev?.type === 'content_block_start' && ev.content_block?.type === 'tool_use')
            emit({ type: 'tool', name: ev.content_block.name })
          else if (ev?.type === 'message_start') emit({ type: 'turn' })
        } else if (e.type === 'result') {
          if (e.is_error) emit({ type: 'error', message: e.result || 'Claude returned an error.' })
          emit({ type: 'done' })
        }
      }
    })
    child.stderr.on('data', (c) => (errText += c))
    child.on('close', (code) => {
      if (code !== 0 && code !== null)
        emit({
          type: 'error',
          message: errText.trim().split('\n').slice(-2).join(' ') || `claude exited with code ${code}`,
        })
      res.end()
    })
    res.on('close', () => child.exitCode === null && child.kill('SIGTERM'))
  })
}
