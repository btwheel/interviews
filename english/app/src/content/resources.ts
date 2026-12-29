import type { Level } from './syllabus'

export interface Resource {
  id: string
  name: string
  url?: string
  where?: string
  levels: Level[]
  kind: 'learner video' | 'cartoon' | 'series' | 'youtube' | 'podcast' | 'audio' | 'reading' | 'tool' | 'speaking' | 'writing'
  why: string
  accent?: 'US' | 'UK' | 'AU' | 'mixed'
  transcript?: boolean
  paid?: boolean
  business?: boolean
}

// URLs were checked on 2026-12-23 (HTTP 200 or YouTube oEmbed). Series without a URL: watch them where they stream in your country.
export const WATCH: Resource[] = [
  { id: 'eleanor', name: 'English with Eleanor: Talk About Your Day', url: 'https://www.youtube.com/watch?v=iztNWMATut4', levels: ['A1', 'A2'], kind: 'learner video', accent: 'UK', why: 'Slow daily-routine English with clear pictures of each action.' },
  { id: 'lina-shadow', name: 'Lina English: Shadowing for Beginners A1-A2', url: 'https://www.youtube.com/watch?v=6A6RKyjMAdY', levels: ['A1', 'A2'], kind: 'learner video', why: 'Short beginner sentences you can repeat line by line.' },
  { id: 'bbc-real-easy', name: 'BBC Real Easy English', url: 'https://www.bbc.co.uk/learningenglish/english/features/real-easy-english', levels: ['A1', 'A2'], kind: 'learner video', accent: 'UK', transcript: true, why: 'Real people speaking slowly about everyday topics, made for beginners.' },
  { id: 'easy-english', name: 'Easy English (street interviews)', url: 'https://www.youtube.com/@Easy_English', levels: ['A2', 'B1', 'B2'], kind: 'learner video', accent: 'mixed', why: 'Burned-in English subtitles. The video warns that street interviews are hard: natural speed and half sentences, so treat them as B1+ material.' },
  { id: 'bbcle-yt', name: 'BBC Learning English (YouTube)', url: 'https://www.youtube.com/@BBCLearningEnglish', levels: ['A2', 'B1', 'B2'], kind: 'learner video', accent: 'UK', why: 'Short graded series with English subtitles.' },
  { id: 'bc-video', name: 'British Council LearnEnglish video series', url: 'https://learnenglish.britishcouncil.org/free-resources/general/video-series', levels: ['A2', 'B1'], kind: 'learner video', accent: 'UK', transcript: true, why: 'Scripted mini-series with transcripts and tasks.' },
  { id: 'emma-routine', name: 'Emma Daily English: My Morning Routine (A2)', url: 'https://www.youtube.com/watch?v=bRysNHKSxDo', levels: ['A2'], kind: 'learner video', why: 'Slow, clear A2 monologue with visuals.' },
  { id: '5min-a2', name: '5-Minute English Practice: [A2] My Morning Routine', url: 'https://www.youtube.com/watch?v=sLSOuFTBaHM', levels: ['A2'], kind: 'learner video', why: 'Graded A2 story with on-screen text.' },
  { id: 'peppa', name: 'Peppa Pig (official)', url: 'https://www.youtube.com/@PeppaPigOfficial', levels: ['A2'], kind: 'cartoon', accent: 'UK', why: 'Very simple sentences, lots of repetition, and the picture shows what is said.' },
  { id: 'bluey', name: 'Bluey (official)', url: 'https://www.youtube.com/@bluey', levels: ['A2', 'B1'], kind: 'cartoon', accent: 'AU', why: 'Everyday family life; short episodes; Australian accent practice.' },
  { id: 'pocoyo', name: 'Pocoyo', url: 'https://www.youtube.com/@Pocoyo', levels: ['A1', 'A2'], kind: 'cartoon', accent: 'UK', why: 'Very few words and strong visuals: the narrator names what you see.' },
  { id: 'avatar', name: 'Avatar: The Last Airbender', where: 'Netflix and other streaming services', levels: ['B1'], kind: 'cartoon', accent: 'US', why: 'The video’s own B1 pick: a cartoon you can follow mostly from the English, with English subtitles. Start from season 1, episode 1.' },
  { id: 'lucy', name: 'English with Lucy', url: 'https://www.youtube.com/@EnglishwithLucy', levels: ['B1', 'B2'], kind: 'learner video', accent: 'UK', why: 'Clear British English on vocabulary, pronunciation and grammar.' },
  { id: 'vanessa', name: 'Speak English With Vanessa', url: 'https://www.youtube.com/@SpeakEnglishWithVanessa', levels: ['A2', 'B1', 'B2'], kind: 'learner video', accent: 'US', why: 'Conversational American English, phrasal verbs and daily life.' },
  { id: 'rachel', name: 'Rachel’s English', url: 'https://www.youtube.com/@RachelsEnglish', levels: ['B1', 'B2', 'C1'], kind: 'learner video', accent: 'US', why: 'American pronunciation, linking and reductions: great with shadowing.' },
  { id: 'tv-series', name: 'Learn English with TV Series', url: 'https://www.youtube.com/@LearnEnglishWithTVSeries', levels: ['B1', 'B2'], kind: 'learner video', accent: 'mixed', why: 'Breaks down real scenes line by line: a bridge to real series.' },
  { id: 'letthemtalk', name: 'Let Them Talk TV', url: 'https://www.youtube.com/@LetThemTalkTV', levels: ['B1', 'B2'], kind: 'learner video', accent: 'mixed', why: 'Real conversations about natural speech and accents.' },
  { id: 'engvid', name: 'engVid', url: 'https://www.youtube.com/@engVid', levels: ['A2', 'B1', 'B2'], kind: 'learner video', accent: 'mixed', why: 'Thousands of short lessons on any grammar or vocabulary point.' },
  { id: 'friends', name: 'Friends', where: 'Streaming services', levels: ['B2'], kind: 'series', accent: 'US', why: 'Everyday life, same six characters and places. The video: wait until B2, then start from S1E1.' },
  { id: 'modern-family', name: 'Modern Family', where: 'Streaming services', levels: ['B2'], kind: 'series', accent: 'US', why: 'Family life, short scenes, lots of repeated situations.' },
  { id: 'ted-lasso', name: 'Ted Lasso', where: 'Apple TV+', levels: ['B2', 'C1'], kind: 'series', accent: 'mixed', paid: true, why: 'Workplace and team talk with US and UK accents side by side.' },
  { id: 'the-office', name: 'The Office (US)', where: 'Streaming services', levels: ['B2', 'C1'], kind: 'series', accent: 'US', why: 'Office small talk and meetings; the humour is about awkwardness, not wordplay.' },
  { id: 'silicon-valley', name: 'Silicon Valley', where: 'Streaming services', levels: ['C1'], kind: 'series', accent: 'US', why: 'Fast tech-industry talk: pitches, standups, investor meetings.' },
  { id: 'ted', name: 'TED', url: 'https://www.youtube.com/@Ted', levels: ['B2', 'C1'], kind: 'youtube', accent: 'mixed', transcript: true, why: 'Talks with accurate subtitles and interactive transcripts on ted.com.' },
  { id: 'ted-ed', name: 'TED-Ed', url: 'https://www.youtube.com/@TEDEd', levels: ['B2'], kind: 'youtube', accent: 'mixed', why: 'Animated lessons: the picture explains the words.' },
  { id: 'kurzgesagt', name: 'Kurzgesagt', url: 'https://www.youtube.com/@kurzgesagt', levels: ['B2', 'C1'], kind: 'youtube', why: 'Clear narration, animation shows every idea.' },
  { id: 'vox', name: 'Vox', url: 'https://www.youtube.com/@Vox', levels: ['B2', 'C1'], kind: 'youtube', accent: 'US', why: 'Explainers on news, design and economics.' },
  { id: 'fireship', name: 'Fireship', url: 'https://www.youtube.com/@Fireship', levels: ['C1'], kind: 'youtube', accent: 'US', business: true, why: 'Fast software-engineering English: the words you use at work.' },
  { id: 'veritasium', name: 'Veritasium', url: 'https://www.youtube.com/@veritasium', levels: ['C1'], kind: 'youtube', why: 'Long, natural explanations of science.' },
  { id: 'wendover', name: 'Wendover Productions', url: 'https://www.youtube.com/@Wendoverproductions', levels: ['C1'], kind: 'youtube', why: 'Logistics, travel and business explained at natural speed.' },
  { id: 'jubilee', name: 'Jubilee', url: 'https://www.youtube.com/@Jubilee', levels: ['C1'], kind: 'youtube', accent: 'mixed', why: 'Unscripted debates: fast, emotional, many accents.' },
  { id: 'mit-how-to-speak', name: 'MIT OpenCourseWare: How to Speak', url: 'https://www.youtube.com/watch?v=Unzc731iCUY', levels: ['C1'], kind: 'youtube', accent: 'US', business: true, why: 'How to structure talks and presentations.' },
]

export const LISTEN: Resource[] = [
  { id: 'bbc-ewespeak', name: 'BBC The English We Speak', url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak', levels: ['A2', 'B1'], kind: 'podcast', accent: 'UK', transcript: true, why: 'Three-minute episodes, one informal phrase each.' },
  { id: 'bbc-stories', name: 'BBC Learning English: Children’s stories', url: 'https://www.bbc.co.uk/learningenglish/english/features/childrens-stories', levels: ['A1', 'A2'], kind: 'audio', accent: 'UK', why: 'Simple audio stories: the video’s recommendation for A1.' },
  { id: 'voa-stories', name: 'VOA Learning English: American Stories', url: 'https://learningenglish.voanews.com/z/1581', levels: ['A2', 'B1'], kind: 'audio', accent: 'US', transcript: true, why: 'Classic stories read slowly, with text.' },
  { id: 'voa', name: 'VOA Learning English', url: 'https://learningenglish.voanews.com/', levels: ['A2', 'B1'], kind: 'audio', accent: 'US', transcript: true, why: 'Slow-speed news with full text.' },
  { id: 'news-levels', name: 'News in Levels', url: 'https://www.newsinlevels.com/', levels: ['A1', 'A2', 'B1'], kind: 'audio', transcript: true, why: 'One news story at three levels, with audio.' },
  { id: 'listen-minute', name: 'Listen a Minute', url: 'https://www.listenaminute.com/', levels: ['A2', 'B1'], kind: 'audio', transcript: true, why: 'One-minute clips on hundreds of topics with tasks.' },
  { id: 'esl-lab', name: 'Randall’s ESL Cyber Listening Lab', url: 'https://www.esl-lab.com/', levels: ['A2', 'B1', 'B2'], kind: 'audio', transcript: true, why: 'Dialogues by level with quizzes and scripts.' },
  { id: 'elllo', name: 'ELLLO', url: 'https://www.elllo.org/', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'audio', accent: 'mixed', transcript: true, why: 'Short real conversations with speakers from many countries.' },
  { id: 'bc-a1', name: 'British Council: Listening A1', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/a1', levels: ['A1'], kind: 'audio', accent: 'UK', transcript: true, why: 'Graded dialogues with transcript and exercises.' },
  { id: 'bc-a2', name: 'British Council: Listening A2', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/a2', levels: ['A2'], kind: 'audio', accent: 'UK', transcript: true, why: 'Graded dialogues with transcript and exercises.' },
  { id: 'bc-b1', name: 'British Council: Listening B1', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b1', levels: ['B1'], kind: 'audio', accent: 'UK', transcript: true, why: 'Graded dialogues with transcript and exercises.' },
  { id: 'bc-b2', name: 'British Council: Listening B2', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2', levels: ['B2'], kind: 'audio', accent: 'UK', transcript: true, why: 'Graded dialogues with transcript and exercises.' },
  { id: 'bc-c1', name: 'British Council: Listening C1', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/c1', levels: ['C1'], kind: 'audio', accent: 'UK', transcript: true, why: 'Graded dialogues with transcript and exercises.' },
  { id: '6min', name: 'BBC 6 Minute English', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', levels: ['B1', 'B2'], kind: 'podcast', accent: 'UK', transcript: true, why: 'Two hosts, one topic, six minutes, full transcript and vocabulary.' },
  { id: 'lingohack', name: 'BBC Lingohack', url: 'https://www.bbc.co.uk/learningenglish/english/features/lingohack', levels: ['B1'], kind: 'audio', accent: 'UK', transcript: true, why: 'Short real news reports with the key words explained.' },
  { id: 'voa-asitis', name: 'VOA As It Is', url: 'https://learningenglish.voanews.com/z/3521', levels: ['B1'], kind: 'podcast', accent: 'US', transcript: true, why: 'Daily news show read a little slower than normal.' },
  { id: 'breaking-news', name: 'Breaking News English', url: 'https://breakingnewsenglish.com/', levels: ['A2', 'B1', 'B2'], kind: 'audio', transcript: true, why: 'Each story at seven levels, with audio at several speeds.' },
  { id: 'eslpod', name: 'ESL Pod', url: 'https://www.eslpod.com/', levels: ['B1', 'B2'], kind: 'podcast', accent: 'US', paid: true, why: 'Dialogue read slowly, explained, then at natural speed.' },
  { id: 'english-at-work', name: 'BBC English at Work', url: 'https://www.bbc.co.uk/learningenglish/english/features/english-at-work', levels: ['B1', 'B2'], kind: 'podcast', accent: 'UK', transcript: true, business: true, why: 'An office drama: meetings, negotiations, emails, with the phrases explained.' },
  { id: 'allears', name: 'All Ears English', url: 'https://www.allearsenglish.com/podcast/', levels: ['B2'], kind: 'podcast', accent: 'US', why: 'Natural conversation, small talk and connection.' },
  { id: 'luke', name: 'Luke’s English Podcast', url: 'https://teacherluke.co.uk/', levels: ['B2', 'C1'], kind: 'podcast', accent: 'UK', why: 'Long, funny, natural British English.' },
  { id: 'podcasts-in-english', name: 'Podcasts in English', url: 'https://www.podcastsinenglish.com/', levels: ['A2', 'B1', 'B2'], kind: 'podcast', accent: 'UK', why: 'Episodes sorted by level.' },
  { id: 'bep', name: 'Business English Pod', url: 'https://www.businessenglishpod.com/', levels: ['B1', 'B2', 'C1'], kind: 'podcast', paid: true, business: true, why: 'Meetings, presentations, negotiations, small talk at work. Free samples, full lessons paid.' },
  { id: 'ted-daily', name: 'TED Talks Daily', url: 'https://www.ted.com/podcasts/ted-talks-daily', levels: ['B2', 'C1'], kind: 'podcast', accent: 'mixed', transcript: true, business: true, why: 'One talk a day on work, tech and ideas.' },
  { id: 'hbr', name: 'HBR IdeaCast', url: 'https://hbr.org/podcasts/ideacast', levels: ['C1'], kind: 'podcast', accent: 'US', business: true, why: 'Weekly interviews on management and leadership.' },
  { id: 'tal', name: 'This American Life', url: 'https://www.thisamericanlife.org/', levels: ['C1'], kind: 'podcast', accent: 'US', transcript: true, why: 'Storytelling radio with full transcripts.' },
]

export const TOOLS: Resource[] = [
  { id: 'language-reactor', name: 'Language Reactor', url: 'https://www.languagereactor.com/', levels: ['A1', 'A2', 'B1', 'B2', 'C1'], kind: 'tool', why: 'Chrome extension for Netflix and YouTube: Turkish + English subtitles together, pop-up dictionary, replay line by line. This is how to do the video’s dual-subtitle step.' },
  { id: 'trancy', name: 'Trancy', url: 'https://www.trancy.org/', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'tool', why: 'Dual subtitles on YouTube and Netflix, plus phone apps and pronunciation scoring (paid tier).' },
  { id: 'youglish', name: 'YouGlish', url: 'https://youglish.com/', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'tool', why: 'Hear any word or phrase in hundreds of real YouTube clips, filtered by accent.' },
  { id: 'playphrase', name: 'PlayPhrase.me', url: 'https://playphrase.me/', levels: ['B1', 'B2', 'C1'], kind: 'tool', why: 'Clips from films and series that contain your phrase.' },
  { id: 'shadowing-english', name: 'ShadowingEnglish', url: 'https://shadowingenglish.com/', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'tool', why: 'Sentence-by-sentence shadowing practice on YouTube videos, by CEFR level.' },
  { id: 'readlang', name: 'Readlang', url: 'https://readlang.com/', levels: ['A2', 'B1', 'B2'], kind: 'tool', why: 'Tap-to-translate for any web page, with flashcards.' },
  { id: 'lingq', name: 'LingQ', url: 'https://www.lingq.com/en/', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'tool', paid: true, why: 'Big reading and listening library with tap-to-translate.' },
]

export const SPEAK: Resource[] = [
  { id: 'italki', name: 'italki', url: 'https://www.italki.com', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'speaking', paid: true, why: 'One-to-one tutors; book a teacher for meeting and interview role-plays.' },
  { id: 'cambly', name: 'Cambly', url: 'https://www.cambly.com', levels: ['B1', 'B2', 'C1'], kind: 'speaking', paid: true, why: 'Talk to a native speaker within minutes.' },
  { id: 'preply', name: 'Preply', url: 'https://preply.com', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'speaking', paid: true, why: 'Tutors filtered by Business English, price and accent.' },
  { id: 'tandem', name: 'Tandem', url: 'https://www.tandem.net', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'speaking', why: 'Free language exchange: teach Turkish, practise English.' },
  { id: 'hellotalk', name: 'HelloTalk', url: 'https://www.hellotalk.com', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'speaking', why: 'Text and voice exchange; partners correct your messages.' },
  { id: 'speak-app', name: 'Speak', url: 'https://speak.com', levels: ['A2', 'B1', 'B2'], kind: 'speaking', paid: true, why: 'AI conversation practice with feedback.' },
  { id: 'elsa', name: 'ELSA Speak', url: 'https://elsaspeak.com', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'speaking', paid: true, why: 'Pronunciation scoring sound by sound.' },
  { id: 'englishcentral', name: 'EnglishCentral', url: 'https://www.englishcentral.com', levels: ['A2', 'B1', 'B2'], kind: 'speaking', paid: true, why: 'Watch a clip, then say the lines and get a speech score.' },
  { id: 'bbc-pron', name: 'BBC Learning English: Pronunciation', url: 'https://www.bbc.co.uk/learningenglish/english/features/pronunciation', levels: ['A2', 'B1', 'B2'], kind: 'speaking', accent: 'UK', why: 'Short videos on sounds, stress and connected speech.' },
  { id: 'talkenglish', name: 'TalkEnglish', url: 'https://www.talkenglish.com', levels: ['A2', 'B1'], kind: 'speaking', why: 'Thousands of everyday sentences with audio to repeat.' },
  { id: 'pronuncian', name: 'Pronuncian', url: 'https://pronuncian.com', levels: ['A2', 'B1', 'B2'], kind: 'speaking', accent: 'US', why: 'Guides for each American English sound.' },
]

export const WRITE: Resource[] = [
  { id: 'write-improve', name: 'Cambridge Write & Improve', url: 'https://writeandimprove.com', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'writing', why: 'Free CEFR-level feedback on your texts from Cambridge.' },
  { id: 'languagetool', name: 'LanguageTool', url: 'https://languagetool.org', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'writing', why: 'Grammar and style checker, works in the browser and in Slack or email.' },
  { id: 'cambridge-grammar', name: 'Cambridge Dictionary: Grammar', url: 'https://dictionary.cambridge.org/grammar/british-grammar/', levels: ['A2', 'B1', 'B2', 'C1'], kind: 'writing', why: 'A free reference grammar with examples.' },
  { id: 'perfect-grammar', name: 'Perfect English Grammar', url: 'https://www.perfect-english-grammar.com/', levels: ['A2', 'B1', 'B2'], kind: 'writing', why: 'Clear explanations and hundreds of exercises.' },
  { id: 'englishpage', name: 'English Page', url: 'https://www.englishpage.com/', levels: ['B1', 'B2'], kind: 'writing', why: 'Tense and verb-form exercises with answers.' },
]

export const SHADOW_RESEARCH = [
  { name: 'RELC Journal (2019): Shadowing: What is it? How to use it. Where will it go?', url: 'https://journals.sagepub.com/doi/10.1177/0033688218771380' },
  { name: 'Oxford systematic review (2024): shadowing helps comprehensibility, fluency and prosody', url: 'https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2' },
  { name: 'FluentU: the shadowing technique explained (Alexander Arguelles)', url: 'https://www.fluentu.com/blog/shadowing-technique/' },
]
