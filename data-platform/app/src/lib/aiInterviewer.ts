import Anthropic from '@anthropic-ai/sdk'
import type { InterviewQuestion, ScoreSet } from '../types'

export interface AiGrade {
  scores: ScoreSet
  covered: string[]
  missing: string[]
  feedback: string
  followUp: string
}

const dims = ['accuracy', 'depth', 'problemSolving', 'tradeoffs', 'judgment', 'communication'] as const

const schema = {
  type: 'object',
  additionalProperties: false,
  required: ['scores', 'covered', 'missing', 'feedback', 'followUp'],
  properties: {
    scores: {
      type: 'object',
      additionalProperties: false,
      required: [...dims],
      properties: Object.fromEntries(dims.map((d) => [d, { type: 'integer', enum: [1, 2, 3, 4] }])),
    },
    covered: { type: 'array', items: { type: 'string' } },
    missing: { type: 'array', items: { type: 'string' } },
    feedback: { type: 'string' },
    followUp: { type: 'string' },
  },
}

const system = `You are a senior data platform engineer running a technical interview for a "Software Engineer, Data Platform" role at a fintech company.
Grade the candidate's spoken-style answer strictly against the rubric. Scores are integers 1 to 4:
1 = wrong or missing, 2 = partly correct with gaps, 3 = correct and solid, 4 = correct, deep, with trade-offs and production judgment.
"covered" and "missing" list rubric key points, copied in the rubric's own words.
"feedback" is at most 120 words, concrete, second person, naming the most important fix first.
"followUp" is one probing follow-up question a real interviewer would ask next, based on the weakest part of the answer.
Never invent facts about the company; judge only engineering content.`

export async function gradeWithClaude(apiKey: string, q: InterviewQuestion, topic: string, answer: string, followUpQ?: string, followUpAnswer?: string): Promise<AiGrade> {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
  const rubric = `Topic: ${topic}
Question: ${q.q}
Rubric key points:
${q.keyPoints.map((k) => `- ${k}`).join('\n')}
Reference strong answer: ${q.strongAnswer}
Common mistakes: ${q.mistakes.join('; ')}`
  const response = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema } },
    system,
    messages: [{
      role: 'user',
      content: `${rubric}

Candidate answer:
${answer}${followUpQ ? `

Follow-up asked: ${followUpQ}
Candidate follow-up answer:
${followUpAnswer ?? ''}` : ''}`,
    }],
  })
  if (response.stop_reason === 'refusal') throw new Error('The model declined to grade this answer. Use the rubric mode instead.')
  const text = response.content.find((b) => b.type === 'text')
  if (!text || text.type !== 'text') throw new Error('The response had no text block.')
  return JSON.parse(text.text) as AiGrade
}
