import type { Level } from './syllabus'

export const VIDEO = {
  id: 'k4w_dmE2Hac',
  title: 'Dizileri Böyle İzlemezsen İngilizcen Gelişmez',
  channel: 'Doruk | Lingodots',
  url: 'https://www.youtube.com/watch?v=k4w_dmE2Hac',
}

export const PRINCIPLES = [
  {
    title: 'Understand the English, not only the story',
    body: 'You learn as much language as you understand. If you follow a scene only from the picture (who is angry, who leaves the room), you are watching, not learning. After each scene ask: what did they say, and which English phrases do I remember?',
  },
  {
    title: 'Pick the right level, not the famous show',
    body: 'A typical TV episode needs about 3,000 word families for comfortable understanding. At B1 (about 2,000 families) Friends is mostly gap filling. If you have to pause every 15 seconds, the content is too hard. Go one step down: Friends will wait.',
  },
  {
    title: 'Subtitles in the language you hear',
    body: 'Turkish subtitles with English audio make the brain follow the Turkish and treat the English as background noise. Early on use dual subtitles (Turkish + English) only as a dictionary: read the English, check the Turkish, then rewind and listen again. When you understand most English lines without the Turkish, switch to English only.',
  },
  {
    title: 'One series from season 1, episode 1',
    body: 'Episodes of the same series share a word pool: the same characters, places and situations. Comprehension grows from episode to episode. Jumping between random shows throws that advantage away.',
  },
  {
    title: 'Do not stop for every unknown word',
    body: 'If you still get what the character means, keep going: some parts can stay blurry and will become clear when the phrase comes back next week. Look a word up only when it blocks the whole scene.',
  },
  {
    title: 'Rewatch when it is useful, never as a rule',
    body: 'If you understood most of an episode, move on. Rewatch an episode you loved or one you think you will understand much better the second time: knowing the plot frees your attention for the language. If you keep checking how many minutes are left, move on.',
  },
]

export const ROADMAP: { level: Level; watch: string; subtitles: string; examples: string[] }[] = [
  {
    level: 'A1',
    watch:
      'Content made for learners: very simple sentences, lots of pictures, audio stories. No normal series or films yet.',
    subtitles:
      'Dual subtitles (Turkish + English) when needed. Get the meaning from Turkish, then listen to the English again.',
    examples: ['Slow daily-routine videos for beginners', 'BBC Real Easy English', 'Picture-rich audio stories'],
  },
  {
    level: 'A2',
    watch: 'Keep graded content, and add very simple kids’ shows and cartoons where the picture shows what is said.',
    subtitles: 'Start removing the Turkish line. Use it only for sentences you cannot work out.',
    examples: ['Peppa Pig', 'Bluey', 'Pocoyo', 'Graded A2 listening'],
  },
  {
    level: 'B1',
    watch: 'Cartoons you understand most of, like Avatar: The Last Airbender. Not Friends yet.',
    subtitles: 'Mostly English subtitles.',
    examples: ['Avatar: The Last Airbender', 'BBC 6 Minute English', 'Learner YouTube channels'],
  },
  {
    level: 'B2',
    watch: 'Series and films about everyday life, and normal YouTube. Now try Friends.',
    subtitles: 'English subtitles; sometimes turn them off and check how much you still get.',
    examples: ['Friends', 'Modern Family', 'Ted Lasso', 'TED talks'],
  },
  {
    level: 'C1',
    watch: 'Mostly anything you want.',
    subtitles: 'Off, or English when the accent or topic is hard.',
    examples: ['Silicon Valley', 'Documentaries', 'Long-form podcasts'],
  },
]

export const CHECKS = [
  'Could I retell what the characters said, not only what they did?',
  'Which three English phrases from this episode do I remember?',
  'How often did I have to pause? (Every 15 seconds means the show is too hard.)',
  'Did I understand the English line before reading the Turkish one?',
]

export const SHOW_CRITERIA = [
  { title: 'Everyday topic', body: 'A family’s daily life is far easier than a hospital or courtroom drama.' },
  { title: 'Pictures that show the words', body: 'When someone says “cut the apple”, you see the apple being cut.' },
  { title: 'Slow, clear speech', body: 'Street interviews are hard: natural speed, half sentences, many accents.' },
  {
    title: 'Few culture jokes',
    body: 'Leave comedies built on wordplay and cultural references for the higher levels.',
  },
  { title: 'Repetition', body: 'Same characters, places and kinds of events: it gets easier every episode.' },
]
