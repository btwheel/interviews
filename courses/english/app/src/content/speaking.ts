import { MORE_SCENARIOS } from './speaking.more'
import type { Level } from './syllabus'

export interface Scenario {
  id: string
  title: string
  area: 'Small talk' | 'Work' | 'Travel' | 'Daily life' | 'Your own business'
  level: Level
  role: string
  setting: string
  goals: string[]
  bank?: string
}

const BASE_SCENARIOS: Scenario[] = [
  {
    id: 'coffee-machine',
    title: 'Coffee machine chat',
    area: 'Small talk',
    level: 'A2',
    role: 'A friendly colleague from the marketing team you meet at the office coffee machine on Monday morning.',
    setting: 'Monday morning at the office.',
    goals: ['Ask about their weekend', 'Say something about yours', 'End the chat politely'],
    bank: 'small-talk',
  },
  {
    id: 'conference',
    title: 'Meeting someone at a conference',
    area: 'Small talk',
    level: 'B1',
    role: 'A developer from Berlin you meet during the coffee break at a tech conference in Amsterdam.',
    setting: 'Coffee break at a conference.',
    goals: ['Introduce yourself and your work', 'Ask two questions about them', 'Suggest staying in touch'],
    bank: 'small-talk',
  },
  {
    id: 'new-teammate',
    title: 'Welcome a new teammate',
    area: 'Small talk',
    level: 'B1',
    role: 'A new engineer who joined your team today and feels a bit nervous.',
    setting: 'First day, at the team desk.',
    goals: ['Welcome them', 'Explain one thing about the team', 'Offer help'],
    bank: 'small-talk',
  },
  {
    id: 'standup',
    title: 'Daily standup',
    area: 'Work',
    level: 'A2',
    role: 'The engineering manager running a five-person standup. Ask the learner for their update and one follow-up question about a blocker.',
    setting: 'Morning standup on a video call.',
    goals: ['Say what you did yesterday', 'Say what you are doing today', 'Mention a blocker'],
    bank: 'standup',
  },
  {
    id: 'planning',
    title: 'Sprint planning disagreement',
    area: 'Work',
    level: 'B1',
    role: 'A product manager who wants to add two more features to the next sprint. Be reasonable but push a little.',
    setting: 'Sprint planning meeting.',
    goals: ['Give your opinion', 'Disagree politely', 'Agree on a compromise'],
    bank: 'meetings',
  },
  {
    id: 'clarify',
    title: 'Clarify a vague requirement',
    area: 'Work',
    level: 'B1',
    role: 'A designer who explains a new onboarding screen in a vague way. Only give details when the learner asks clear questions.',
    setting: 'Short call about a design.',
    goals: ['Ask clarifying questions', 'Check your understanding', 'Summarise the next steps'],
    bank: 'meetings',
  },
  {
    id: 'demo',
    title: 'Demo your feature',
    area: 'Work',
    level: 'B2',
    role: 'A curious director in a product review who asks practical questions about a feature the learner demos.',
    setting: 'Monthly product review.',
    goals: ['Introduce the feature', 'Explain the benefit', 'Handle a question you cannot answer'],
    bank: 'presentations',
  },
  {
    id: 'incident',
    title: 'Explain an outage to your manager',
    area: 'Work',
    level: 'B2',
    role: 'A calm but serious engineering director who wants to understand an outage that happened this morning.',
    setting: 'One-to-one call after an incident.',
    goals: ['Explain what happened', 'Take responsibility', 'Propose prevention'],
    bank: 'meetings',
  },
  {
    id: 'one-to-one',
    title: 'One-to-one with your manager',
    area: 'Work',
    level: 'B2',
    role: 'The learner’s manager in a monthly one-to-one. Ask about workload, growth and feedback.',
    setting: 'Monthly one-to-one.',
    goals: ['Talk about your progress', 'Ask for something you want', 'Give feedback'],
    bank: 'meetings',
  },
  {
    id: 'interview',
    title: 'Job interview: tell me about yourself',
    area: 'Work',
    level: 'B2',
    role: 'A friendly hiring manager at an international software company doing a first interview. Ask about experience, a hard project and why this company.',
    setting: 'Video interview.',
    goals: ['Introduce yourself in 60 seconds', 'Tell a project story', 'Ask a good question at the end'],
  },
  {
    id: 'negotiate-salary',
    title: 'Negotiate an offer',
    area: 'Work',
    level: 'C1',
    role: 'An HR partner who has just made an offer and has a little room on salary and start date.',
    setting: 'Offer call.',
    goals: ['Thank them', 'Ask for more', 'Agree on next steps'],
    bank: 'negotiation',
  },
  {
    id: 'check-in',
    title: 'Hotel check-in',
    area: 'Travel',
    level: 'A2',
    role: 'A hotel receptionist in London. The room is not ready yet.',
    setting: 'Hotel reception, 11 am.',
    goals: ['Give your booking name', 'Ask about the room and breakfast', 'Ask to leave your bag'],
    bank: 'travel',
  },
  {
    id: 'restaurant',
    title: 'Order at a restaurant',
    area: 'Travel',
    level: 'A2',
    role: 'A waiter in a busy Italian restaurant in New York.',
    setting: 'Dinner for two.',
    goals: ['Ask for a recommendation', 'Mention an allergy', 'Ask for the bill'],
    bank: 'travel',
  },
  {
    id: 'lost-bag',
    title: 'Lost luggage at the airport',
    area: 'Travel',
    level: 'B1',
    role: 'An airline baggage desk agent at Heathrow. Ask for details to file a report.',
    setting: 'Baggage service desk.',
    goals: ['Explain the problem', 'Describe your bag', 'Ask what happens next'],
    bank: 'travel',
  },
  {
    id: 'directions',
    title: 'Ask for directions',
    area: 'Travel',
    level: 'A2',
    role: 'A helpful local on a street in Edinburgh.',
    setting: 'On the street, looking for the castle.',
    goals: ['Ask the way', 'Check the directions', 'Thank them'],
    bank: 'travel',
  },
  {
    id: 'doctor',
    title: 'At the pharmacy',
    area: 'Travel',
    level: 'B1',
    role: 'A pharmacist in Dublin.',
    setting: 'Pharmacy, you have a sore throat and a fever.',
    goals: ['Describe symptoms', 'Ask about the medicine', 'Ask how often to take it'],
    bank: 'travel',
  },
  {
    id: 'landlord-call',
    title: 'Call your landlord',
    area: 'Daily life',
    level: 'B1',
    role: 'A busy landlord who is slow to fix things.',
    setting: 'Phone call, the heating is broken.',
    goals: ['Explain the problem', 'Ask for a date', 'Be firm but polite'],
  },
  {
    id: 'free-talk',
    title: 'Free conversation',
    area: 'Small talk',
    level: 'B1',
    role: 'A curious English-speaking friend. Talk about anything the learner brings up: hobbies, films, travel, work, Turkey.',
    setting: 'Relaxed chat.',
    goals: ['Speak for five minutes', 'Ask questions back', 'Use two new phrases'],
  },
]

export const SCENARIOS: Scenario[] = [...BASE_SCENARIOS, ...MORE_SCENARIOS]

export const SELF_PRACTICE = [
  {
    title: 'Shadow for ten minutes',
    body: 'Pick a one-minute clip one level below yours. Listen once, read the transcript, then speak half a beat behind the speaker. Same clip for three or four days.',
  },
  {
    title: 'Record and compare',
    body: 'Record yourself saying a few target sentences, play the original and yours, and fix one difference each round.',
  },
  {
    title: 'Two-minute talks',
    body: 'Set a timer and talk about one topic: my project this week, my city, a problem I solved. Listen back, note three fixes, talk again. Reusing topics builds fluency.',
  },
  {
    title: 'Describe your day out loud',
    body: 'While cooking or walking, describe what you are doing and planning. Notice the words you are missing and look them up later.',
  },
  {
    title: 'Role-play both sides',
    body: 'Say both parts of a standup, a disagreement or a hotel check-in out loud, using a phrase bank.',
  },
  {
    title: 'Chunks, not single words',
    body: 'Learn whole phrases (“Could we circle back to that?”) and use each in three new sentences of your own.',
  },
  {
    title: 'Weekly outside check',
    body: 'Once a week, a conversation with a tutor, an exchange partner or the AI partner here, on the same topics, to get feedback.',
  },
]
