import type { Level } from './syllabus'

export interface ShadowVideo {
  yt: string
  title: string
  speaker: string
  level: Level
  topic: 'Daily life' | 'Learning' | 'Travel' | 'Work and leadership' | 'Mindset' | 'Science' | 'Tech' | 'Presentations'
  accent: 'US' | 'UK' | 'mixed'
}

// Each id was verified through YouTube oEmbed on 2026-12-23. Captions are fetched ahead of time by scripts/shadow_transcripts.py.
export const VIDEOS: ShadowVideo[] = [
  {
    yt: 'iztNWMATut4',
    title: 'Talk About Your Day',
    speaker: 'English with Eleanor',
    level: 'A2',
    topic: 'Daily life',
    accent: 'UK',
  },
  {
    yt: 'sLSOuFTBaHM',
    title: '[A2] My Morning Routine',
    speaker: '5-Minute English Practice',
    level: 'A2',
    topic: 'Daily life',
    accent: 'mixed',
  },
  {
    yt: 'dYq7WlMTcaw',
    title: '[B1] How to Level Up Your English',
    speaker: '5-Minute English Practice',
    level: 'B1',
    topic: 'Learning',
    accent: 'mixed',
  },
  {
    yt: 'OX-XEa50fFw',
    title: 'B2 Listening: Living Abroad',
    speaker: 'Listening Time',
    level: 'B2',
    topic: 'Travel',
    accent: 'mixed',
  },
  {
    yt: '5MgBikgcWnY',
    title: 'The First 20 Hours: How to Learn Anything',
    speaker: 'Josh Kaufman, TEDx',
    level: 'B2',
    topic: 'Learning',
    accent: 'US',
  },
  {
    yt: '8jPQjjsBbIc',
    title: 'How to Stay Calm When You Know You’ll Be Stressed',
    speaker: 'Daniel Levitin, TED',
    level: 'B2',
    topic: 'Mindset',
    accent: 'US',
  },
  {
    yt: 'RcGyVTAoXEU',
    title: 'How to Make Stress Your Friend',
    speaker: 'Kelly McGonigal, TED',
    level: 'B2',
    topic: 'Mindset',
    accent: 'US',
  },
  {
    yt: 'arj7oStGLkU',
    title: 'Inside the Mind of a Master Procrastinator',
    speaker: 'Tim Urban, TED',
    level: 'B2',
    topic: 'Mindset',
    accent: 'US',
  },
  {
    yt: 'H14bBuluwB8',
    title: 'Grit: The Power of Passion and Perseverance',
    speaker: 'Angela Lee Duckworth, TED',
    level: 'B2',
    topic: 'Mindset',
    accent: 'US',
  },
  {
    yt: 'pN34FNbOKXc',
    title: 'The Power of Belief: Mindset and Success',
    speaker: 'Eduardo Briceño, TEDx',
    level: 'B2',
    topic: 'Mindset',
    accent: 'US',
  },
  { yt: 'h6fcK_fRYaI', title: 'The Egg', speaker: 'Kurzgesagt', level: 'B2', topic: 'Science', accent: 'mixed' },
  {
    yt: 'qp0HIF3SfI4',
    title: 'How Great Leaders Inspire Action',
    speaker: 'Simon Sinek, TEDx',
    level: 'C1',
    topic: 'Work and leadership',
    accent: 'UK',
  },
  {
    yt: 'reUZRyXxUs4',
    title: 'How AI Could Empower Any Business',
    speaker: 'Andrew Ng, TED',
    level: 'C1',
    topic: 'Tech',
    accent: 'US',
  },
  {
    yt: 'Ks-_Mh1QhMc',
    title: 'Your Body Language May Shape Who You Are',
    speaker: 'Amy Cuddy, TED',
    level: 'C1',
    topic: 'Work and leadership',
    accent: 'US',
  },
  {
    yt: 'iCvmsMzlF7o',
    title: 'The Power of Vulnerability',
    speaker: 'Brené Brown, TEDx',
    level: 'C1',
    topic: 'Mindset',
    accent: 'US',
  },
  {
    yt: 'UF8uR6Z6KLc',
    title: 'Stanford Commencement Address (2005)',
    speaker: 'Steve Jobs',
    level: 'C1',
    topic: 'Work and leadership',
    accent: 'US',
  },
  {
    yt: 'Unzc731iCUY',
    title: 'How to Speak',
    speaker: 'Patrick Winston, MIT OpenCourseWare',
    level: 'C1',
    topic: 'Presentations',
    accent: 'US',
  },
]

export const PROTOCOL = [
  { step: 'Listen for the gist', body: 'Play the clip once without reading. What is it about?' },
  {
    step: 'Read and listen',
    body: 'Play again with the transcript. Tap unknown words. Notice where the speaker stresses words and pauses.',
  },
  { step: 'Read aloud', body: 'Pause after each line and say it, copying the rhythm, not only the sounds.' },
  {
    step: 'Script shadowing',
    body: 'Play at 0.75x, then 1x, and speak half a beat behind the speaker while reading. Three to five rounds.',
  },
  { step: 'Blind shadowing', body: 'Hide the transcript and shadow at 1x, two or three rounds.' },
  {
    step: 'Record and compare',
    body: 'Record one line, play the original and yours, fix one difference. Ten to fifteen minutes is enough; repeat the same clip for three or four days.',
  },
]
