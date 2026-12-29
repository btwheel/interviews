import { MORE_TRAPS } from './mistakes.more'
// Errors Turkish speakers make often, collected from ELT teaching lists and written here in our own words.
// Each points to the grammar topic that fixes it.
const BASE_TRAPS: { wrong: string; right: string; why: string; topic: string }[] = [
  {
    wrong: 'I am agree with you.',
    right: 'I agree with you.',
    why: '“Agree” is a verb; it does not need “am”. Katılıyorum = I agree.',
    topic: 'present-simple',
  },
  {
    wrong: 'He is engineer.',
    right: 'He is an engineer.',
    why: 'Jobs and singular countable nouns need a/an. Turkish has no article.',
    topic: 'articles-basic',
  },
  {
    wrong: 'I live in Istanbul since 2019.',
    right: 'I have lived in Istanbul since 2019.',
    why: 'From the past until now with since/for: present perfect, not present simple.',
    topic: 'for-since-yet',
  },
  {
    wrong: 'I have seen him yesterday.',
    right: 'I saw him yesterday.',
    why: 'A finished time (yesterday, last week, in 2020) takes the past simple.',
    topic: 'perfect-vs-past',
  },
  {
    wrong: 'My sister, he works in Ankara.',
    right: 'My sister works in Ankara. She…',
    why: 'Turkish “o” is he, she or it in English; pick by gender and do not repeat the subject.',
    topic: 'pronouns-object',
  },
  {
    wrong: 'It depends of the price.',
    right: 'It depends on the price.',
    why: 'Fixed preposition: depend on.',
    topic: 'prep-place',
  },
  {
    wrong: 'We discussed about the plan.',
    right: 'We discussed the plan.',
    why: '“Discuss” takes a direct object; no “about”.',
    topic: 'gerund-infinitive',
  },
  {
    wrong: 'I listen music every day.',
    right: 'I listen to music every day.',
    why: 'Listen to something. (But: I hear music.)',
    topic: 'prep-movement',
  },
  {
    wrong: 'He said me the truth.',
    right: 'He told me the truth.',
    why: 'Tell somebody something; say something (to somebody).',
    topic: 'reported-statements',
  },
  {
    wrong: 'Can you make me a favour?',
    right: 'Can you do me a favour?',
    why: 'Do a favour, do homework, make a decision, make a mistake: learn the pairs.',
    topic: 'make-do-have',
  },
  {
    wrong: 'I am interested in learn Spanish.',
    right: 'I am interested in learning Spanish.',
    why: 'After a preposition use the -ing form.',
    topic: 'gerund-infinitive',
  },
  {
    wrong: 'Actually, the meeting is at 3, I mean currently.',
    right: 'Currently / At the moment, the meeting is at 3.',
    why: '“Actually” means aslında (in fact), not şu anda.',
    topic: 'discourse-markers',
  },
  {
    wrong: 'Eventually we can meet tomorrow.',
    right: 'Maybe / Possibly we can meet tomorrow.',
    why: '“Eventually” means sonunda (in the end), not belki.',
    topic: 'discourse-markers',
  },
  {
    wrong: 'Can you control my code?',
    right: 'Can you check / review my code?',
    why: '“Control” is yönetmek; kontrol etmek is check.',
    topic: 'polite-requests',
  },
  {
    wrong: 'He is very sympathetic.',
    right: 'He is very nice / friendly.',
    why: '“Sympathetic” is anlayışlı, someone who feels sorry for you; sempatik is nice.',
    topic: 'adjective-ed-ing',
  },
  {
    wrong: 'I am boring in this meeting.',
    right: 'I am bored in this meeting.',
    why: '-ed is how you feel, -ing is what causes it. Sıkıldım = I am bored.',
    topic: 'adjective-ed-ing',
  },
  {
    wrong: 'There are many informations.',
    right: 'There is a lot of information.',
    why: 'Information, advice, news, feedback, equipment are uncountable.',
    topic: 'plurals-countable',
  },
  {
    wrong: 'She didn’t went to work.',
    right: 'She didn’t go to work.',
    why: 'After did/didn’t use the base verb.',
    topic: 'past-simple',
  },
  {
    wrong: 'Where you are working?',
    right: 'Where are you working?',
    why: 'Questions swap the subject and the auxiliary.',
    topic: 'question-words',
  },
  {
    wrong: 'Can you tell me where is the station?',
    right: 'Can you tell me where the station is?',
    why: 'Indirect questions keep normal word order.',
    topic: 'indirect-questions',
  },
  {
    wrong: 'If I will have time, I will call you.',
    right: 'If I have time, I will call you.',
    why: 'No “will” after “if” in the first conditional.',
    topic: 'first-conditional',
  },
  {
    wrong: 'I am working here for three years.',
    right: 'I have been working here for three years.',
    why: 'Duration up to now: present perfect continuous.',
    topic: 'present-perfect-continuous',
  },
  {
    wrong: 'The people is waiting.',
    right: 'The people are waiting.',
    why: '“People” is plural.',
    topic: 'plurals-countable',
  },
  { wrong: 'I go to home.', right: 'I go home.', why: '“Home” has no “to” after go/come/get.', topic: 'prep-movement' },
  {
    wrong: 'I am used to wake up early when I was a child.',
    right: 'I used to wake up early when I was a child.',
    why: 'Used to + verb = past habit; be used to + -ing = alışkın olmak.',
    topic: 'used-to',
  },
  {
    wrong: 'Let’s meet in Monday at 10.',
    right: 'Let’s meet on Monday at 10.',
    why: 'On + day, at + clock time, in + month/year.',
    topic: 'prep-time',
  },
  {
    wrong: 'It was a very nice weather.',
    right: 'The weather was very nice. / It was very nice weather.',
    why: '“Weather” is uncountable: no “a”.',
    topic: 'articles-general',
  },
  {
    wrong: 'I want that you review it.',
    right: 'I want you to review it.',
    why: 'Want + person + to-infinitive, never “want that”.',
    topic: 'like-want',
  },
  {
    wrong: 'He suggested me to use Docker.',
    right: 'He suggested using Docker. / He suggested that I use Docker.',
    why: '“Suggest” does not take person + to-infinitive.',
    topic: 'reporting-verbs',
  },
  { wrong: 'I have 30 years old.', right: 'I am 30 (years old).', why: 'Age uses be, not have.', topic: 'be' },
]

export const TURKISH_TRAPS = [...BASE_TRAPS, ...MORE_TRAPS]
