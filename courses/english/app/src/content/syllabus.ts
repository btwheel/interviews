export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1']

export interface SyllabusItem {
  id: string
  level: Level
  title: string
  group:
    | 'Verbs and tenses'
    | 'Future'
    | 'Modals'
    | 'Conditionals and wishes'
    | 'Passive and causative'
    | 'Reported speech'
    | 'Nouns, articles and quantifiers'
    | 'Pronouns and determiners'
    | 'Adjectives and adverbs'
    | 'Clauses and linking'
    | 'Questions'
    | 'Prepositions'
    | 'Verb patterns'
    | 'Style and emphasis'
}

// Sequence follows the British Council/EAQUALS Core Inventory for General English and the level split
// of Oxford's English File and Oxford English Grammar Course (Basic, Intermediate, Advanced).
export const SYLLABUS: SyllabusItem[] = [
  { id: 'be', level: 'A1', title: 'Verb be: am, is, are', group: 'Verbs and tenses' },
  { id: 'have-got', level: 'A1', title: 'Have and have got', group: 'Verbs and tenses' },
  { id: 'present-simple', level: 'A1', title: 'Present simple', group: 'Verbs and tenses' },
  { id: 'present-continuous', level: 'A1', title: 'Present continuous', group: 'Verbs and tenses' },
  { id: 'simple-vs-continuous', level: 'A1', title: 'Present simple or present continuous', group: 'Verbs and tenses' },
  { id: 'articles-basic', level: 'A1', title: 'A, an and the', group: 'Nouns, articles and quantifiers' },
  {
    id: 'plurals-countable',
    level: 'A1',
    title: 'Plurals, countable and uncountable nouns',
    group: 'Nouns, articles and quantifiers',
  },
  { id: 'this-that', level: 'A1', title: 'This, that, these, those', group: 'Pronouns and determiners' },
  { id: 'possessives', level: 'A1', title: "Possessive 's and my, your, his, her", group: 'Pronouns and determiners' },
  {
    id: 'pronouns-object',
    level: 'A1',
    title: 'Subject and object pronouns (I, me, he, him)',
    group: 'Pronouns and determiners',
  },
  { id: 'there-is', level: 'A1', title: 'There is and there are', group: 'Verbs and tenses' },
  { id: 'can-ability', level: 'A1', title: 'Can and can’t for ability and permission', group: 'Modals' },
  { id: 'imperatives', level: 'A1', title: 'Imperatives and let’s', group: 'Verbs and tenses' },
  { id: 'prep-place', level: 'A1', title: 'Prepositions of place: in, on, at, under, next to', group: 'Prepositions' },
  { id: 'prep-time', level: 'A1', title: 'Prepositions of time: in, on, at', group: 'Prepositions' },
  { id: 'question-words', level: 'A1', title: 'Question words and word order in questions', group: 'Questions' },
  {
    id: 'frequency-adverbs',
    level: 'A1',
    title: 'Adverbs of frequency (always, usually, never)',
    group: 'Adjectives and adverbs',
  },
  { id: 'past-be', level: 'A1', title: 'Past simple of be: was, were', group: 'Verbs and tenses' },
  { id: 'past-simple', level: 'A1', title: 'Past simple: regular and irregular verbs', group: 'Verbs and tenses' },

  { id: 'past-continuous', level: 'A2', title: 'Past continuous', group: 'Verbs and tenses' },
  {
    id: 'present-perfect',
    level: 'A2',
    title: 'Present perfect: experience, ever and never',
    group: 'Verbs and tenses',
  },
  { id: 'perfect-vs-past', level: 'A2', title: 'Present perfect or past simple', group: 'Verbs and tenses' },
  { id: 'going-to', level: 'A2', title: 'Be going to for plans and predictions', group: 'Future' },
  { id: 'will', level: 'A2', title: 'Will for decisions, offers, promises and predictions', group: 'Future' },
  { id: 'present-for-future', level: 'A2', title: 'Present continuous for arrangements', group: 'Future' },
  { id: 'comparatives', level: 'A2', title: 'Comparatives and superlatives', group: 'Adjectives and adverbs' },
  {
    id: 'quantifiers',
    level: 'A2',
    title: 'Some, any, much, many, a lot of, a few, a little',
    group: 'Nouns, articles and quantifiers',
  },
  { id: 'too-enough', level: 'A2', title: 'Too and enough', group: 'Adjectives and adverbs' },
  { id: 'obligation', level: 'A2', title: 'Must, have to, should, don’t have to', group: 'Modals' },
  { id: 'like-want', level: 'A2', title: 'Like + -ing, want to, would like to', group: 'Verb patterns' },
  { id: 'adverbs-manner', level: 'A2', title: 'Adverbs of manner (quickly, well)', group: 'Adjectives and adverbs' },
  { id: 'conjunctions', level: 'A2', title: 'And, but, because, so, when', group: 'Clauses and linking' },
  { id: 'first-conditional', level: 'A2', title: 'First conditional', group: 'Conditionals and wishes' },
  { id: 'subject-questions', level: 'A2', title: 'Subject and object questions', group: 'Questions' },
  {
    id: 'possessive-pronouns',
    level: 'A2',
    title: 'Possessive pronouns (mine, yours) and whose',
    group: 'Pronouns and determiners',
  },
  {
    id: 'prep-movement',
    level: 'A2',
    title: 'Prepositions of movement and dependent prepositions',
    group: 'Prepositions',
  },
  { id: 'adjective-ed-ing', level: 'A2', title: 'Adjectives ending in -ed and -ing', group: 'Adjectives and adverbs' },

  { id: 'present-perfect-continuous', level: 'B1', title: 'Present perfect continuous', group: 'Verbs and tenses' },
  { id: 'for-since-yet', level: 'B1', title: 'For, since, already, just, yet', group: 'Verbs and tenses' },
  { id: 'past-perfect', level: 'B1', title: 'Past perfect', group: 'Verbs and tenses' },
  { id: 'used-to', level: 'B1', title: 'Used to, would, be used to, get used to', group: 'Verbs and tenses' },
  { id: 'second-conditional', level: 'B1', title: 'Second conditional', group: 'Conditionals and wishes' },
  { id: 'time-clauses', level: 'B1', title: 'Future time clauses (when, as soon as, until)', group: 'Future' },
  { id: 'passive-basic', level: 'B1', title: 'The passive: present and past', group: 'Passive and causative' },
  {
    id: 'relative-defining',
    level: 'B1',
    title: 'Defining relative clauses (who, which, that, where)',
    group: 'Clauses and linking',
  },
  { id: 'reported-statements', level: 'B1', title: 'Reported speech: statements', group: 'Reported speech' },
  { id: 'reported-questions', level: 'B1', title: 'Reported questions and requests', group: 'Reported speech' },
  { id: 'deduction-present', level: 'B1', title: 'Must, might, may, can’t for deduction', group: 'Modals' },
  { id: 'gerund-infinitive', level: 'B1', title: 'Gerund or infinitive', group: 'Verb patterns' },
  { id: 'phrasal-verbs', level: 'B1', title: 'Phrasal verbs: meaning and word order', group: 'Verb patterns' },
  {
    id: 'articles-general',
    level: 'B1',
    title: 'Articles: general and specific, zero article',
    group: 'Nouns, articles and quantifiers',
  },
  { id: 'indirect-questions', level: 'B1', title: 'Indirect questions (Could you tell me where…)', group: 'Questions' },
  { id: 'question-tags', level: 'B1', title: 'Question tags', group: 'Questions' },
  { id: 'so-such', level: 'B1', title: 'So, such, so that', group: 'Adjectives and adverbs' },
  { id: 'make-do-have', level: 'B1', title: 'Make, do, have, take, get: common collocations', group: 'Verb patterns' },
  { id: 'polite-requests', level: 'B1', title: 'Polite requests, offers and softening', group: 'Modals' },
  {
    id: 'contrast-linkers',
    level: 'B1',
    title: 'Although, however, despite, in spite of',
    group: 'Clauses and linking',
  },
  { id: 'reflexive', level: 'B1', title: 'Reflexive pronouns and each other', group: 'Pronouns and determiners' },

  { id: 'third-conditional', level: 'B2', title: 'Third conditional', group: 'Conditionals and wishes' },
  { id: 'mixed-conditionals', level: 'B2', title: 'Mixed conditionals', group: 'Conditionals and wishes' },
  { id: 'wish', level: 'B2', title: 'Wish and if only', group: 'Conditionals and wishes' },
  {
    id: 'conditional-alternatives',
    level: 'B2',
    title: 'Unless, as long as, provided that, in case',
    group: 'Conditionals and wishes',
  },
  { id: 'passive-advanced', level: 'B2', title: 'Passive with all tenses and modals', group: 'Passive and causative' },
  { id: 'causative', level: 'B2', title: 'Have something done, get something done', group: 'Passive and causative' },
  {
    id: 'impersonal-passive',
    level: 'B2',
    title: 'It is said that, he is believed to',
    group: 'Passive and causative',
  },
  { id: 'relative-non-defining', level: 'B2', title: 'Non-defining relative clauses', group: 'Clauses and linking' },
  { id: 'future-continuous-perfect', level: 'B2', title: 'Future continuous and future perfect', group: 'Future' },
  { id: 'past-modals', level: 'B2', title: 'Should have, could have, must have, might have', group: 'Modals' },
  { id: 'narrative-tenses', level: 'B2', title: 'Narrative tenses', group: 'Verbs and tenses' },
  {
    id: 'reporting-verbs',
    level: 'B2',
    title: 'Reporting verbs (suggest, advise, admit, deny)',
    group: 'Reported speech',
  },
  { id: 'participle-clauses', level: 'B2', title: 'Participle clauses', group: 'Clauses and linking' },
  {
    id: 'quantifiers-advanced',
    level: 'B2',
    title: 'Each, every, either, neither, both, all, none',
    group: 'Nouns, articles and quantifiers',
  },
  {
    id: 'hedging',
    level: 'B2',
    title: 'Hedging and cautious language (seem, tend to, likely)',
    group: 'Style and emphasis',
  },
  { id: 'had-better-would-rather', level: 'B2', title: 'Had better, would rather, it’s time', group: 'Modals' },
  {
    id: 'purpose-result',
    level: 'B2',
    title: 'Purpose and result (to, in order to, so as to, so that)',
    group: 'Clauses and linking',
  },

  { id: 'inversion', level: 'C1', title: 'Inversion after negative adverbials', group: 'Style and emphasis' },
  {
    id: 'cleft-sentences',
    level: 'C1',
    title: 'Cleft sentences (What I need is…, It was… that)',
    group: 'Style and emphasis',
  },
  {
    id: 'conditionals-without-if',
    level: 'C1',
    title: 'Conditionals without if (Should you…, Were I…, Had we…)',
    group: 'Conditionals and wishes',
  },
  {
    id: 'subjunctive',
    level: 'C1',
    title: 'Subjunctive and formal structures (I suggest he be…)',
    group: 'Style and emphasis',
  },
  {
    id: 'ellipsis-substitution',
    level: 'C1',
    title: 'Ellipsis and substitution (so, not, do so, one)',
    group: 'Style and emphasis',
  },
  { id: 'nominalisation', level: 'C1', title: 'Nominalisation for formal writing', group: 'Style and emphasis' },
  {
    id: 'advanced-modals',
    level: 'C1',
    title: 'Needn’t have, didn’t need to, be bound to, be supposed to',
    group: 'Modals',
  },
  {
    id: 'discourse-markers',
    level: 'C1',
    title: 'Discourse markers for speaking and writing',
    group: 'Clauses and linking',
  },
  {
    id: 'future-in-past',
    level: 'C1',
    title: 'Future in the past (was going to, was about to, would)',
    group: 'Future',
  },
]

export const syllabusById = Object.fromEntries(SYLLABUS.map((s) => [s.id, s]))
