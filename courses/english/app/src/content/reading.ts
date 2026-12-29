import type { Level } from './syllabus'

export interface Book {
  id: string
  title: string
  author?: string
  level: Level
  url: string
  format: 'txt' | 'pdf'
  note?: string
}

const g = (id: number, title: string, author: string, level: Level, note?: string): Book => ({
  id: `pg${id}`,
  title,
  author,
  level,
  url: `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`,
  format: 'txt',
  note,
})

// Every file was checked on 2026-12-23. Levels are estimates of how hard the language is.
export const LIBRARY: Book[] = [
  {
    id: 'rs-a1-woods',
    title: 'The Secret in the Woods',
    level: 'A1',
    url: 'https://readstories-learnenglish.com/wp-content/uploads/2025/10/Free-story-A1-The-Secret-in-the-Woods-with-comprehension-questions.pdf',
    format: 'pdf',
    note: 'Graded story with comprehension questions.',
  },
  g(
    14640,
    'McGuffey’s First Eclectic Reader',
    'William H. McGuffey',
    'A1',
    'A classic first reader: very short sentences.',
  ),
  {
    id: 'rs-a2-chance',
    title: 'A Second Chance',
    level: 'A2',
    url: 'https://readstories-learnenglish.com/wp-content/uploads/2025/04/Free-story-A2-A-Second-Chance-with-comprehension-questions_compressed.pdf',
    format: 'pdf',
    note: 'Graded story with comprehension questions.',
  },
  g(14838, 'The Tale of Peter Rabbit', 'Beatrix Potter', 'A2'),
  g(19994, 'Aesop for Children', 'Aesop', 'A2', 'One-page fables with a moral.'),
  g(11339, 'Aesop’s Fables', 'Aesop', 'A2'),
  {
    id: 'rs-b1-picnic',
    title: 'A Picnic to Remember',
    level: 'B1',
    url: 'https://readstories-learnenglish.com/wp-content/uploads/2025/04/Free-story-B1-A-Picnic-to-Remember-with-comprehension-questions_compressed.pdf',
    format: 'pdf',
    note: 'Graded story with comprehension questions.',
  },
  {
    id: 'rs-b1-warning',
    title: 'The Warning',
    level: 'B1',
    url: 'https://readstories-learnenglish.com/wp-content/uploads/2025/10/Free-story-B1-The-Warning-with-comprehension-questions.pdf',
    format: 'pdf',
    note: 'Graded story with comprehension questions.',
  },
  {
    id: 'bne-ai',
    title: 'AI and creativity (news lesson)',
    level: 'B1',
    url: 'https://breakingnewsenglish.com/2612/261217-ai-and-creativity.pdf',
    format: 'pdf',
    note: 'Breaking News English lesson: article plus exercises.',
  },
  g(55, 'The Wonderful Wizard of Oz', 'L. Frank Baum', 'B1'),
  g(11757, 'The Velveteen Rabbit', 'Margery Williams', 'B1', 'Short and gentle.'),
  g(16, 'Peter Pan', 'J. M. Barrie', 'B1'),
  g(11, 'Alice’s Adventures in Wonderland', 'Lewis Carroll', 'B1'),
  g(2781, 'Just So Stories', 'Rudyard Kipling', 'B1'),
  g(2591, 'Grimms’ Fairy Tales', 'Brothers Grimm', 'B1'),
  g(902, 'The Happy Prince and Other Tales', 'Oscar Wilde', 'B1'),
  g(46, 'A Christmas Carol', 'Charles Dickens', 'B1'),
  g(45, 'Anne of Green Gables', 'L. M. Montgomery', 'B1'),
  g(120, 'Treasure Island', 'Robert Louis Stevenson', 'B1'),
  g(271, 'Black Beauty', 'Anna Sewell', 'B1'),
  g(74, 'The Adventures of Tom Sawyer', 'Mark Twain', 'B1'),
  {
    id: 'rs-b2-arm',
    title: 'The Withered Arm (graded)',
    level: 'B2',
    url: 'https://readstories-learnenglish.com/wp-content/uploads/2025/04/Free-story-B2-The-Withered-Arm-with-comprehension-questions_compressed.pdf',
    format: 'pdf',
    note: 'Graded story with comprehension questions.',
  },
  g(1661, 'The Adventures of Sherlock Holmes', 'Arthur Conan Doyle', 'B2', 'Short cases: read one per evening.'),
  g(43, 'Strange Case of Dr Jekyll and Mr Hyde', 'Robert Louis Stevenson', 'B2'),
  g(35, 'The Time Machine', 'H. G. Wells', 'B2'),
  g(215, 'The Call of the Wild', 'Jack London', 'B2'),
  g(36, 'The War of the Worlds', 'H. G. Wells', 'B2'),
  g(17396, 'The Secret Garden', 'Frances Hodgson Burnett', 'B2'),
  g(844, 'The Importance of Being Earnest', 'Oscar Wilde', 'B2', 'A play: great for spoken English.'),
  g(5200, 'Metamorphosis', 'Franz Kafka', 'B2'),
  g(514, 'Little Women', 'Louisa May Alcott', 'B2'),
  g(1342, 'Pride and Prejudice', 'Jane Austen', 'C1'),
  g(174, 'The Picture of Dorian Gray', 'Oscar Wilde', 'C1'),
  g(84, 'Frankenstein', 'Mary Shelley', 'C1'),
  g(345, 'Dracula', 'Bram Stoker', 'C1'),
  g(1260, 'Jane Eyre', 'Charlotte Brontë', 'C1'),
  g(1400, 'Great Expectations', 'Charles Dickens', 'C1'),
  g(2814, 'Dubliners', 'James Joyce', 'C1'),
  g(205, 'Walden', 'Henry David Thoreau', 'C1'),
]

export const READ_SITES = [
  {
    name: 'Breaking News English',
    url: 'https://breakingnewsenglish.com',
    level: 'A1-C1',
    note: 'Every news story at seven levels, with audio and a PDF.',
  },
  {
    name: 'News in Levels',
    url: 'https://www.newsinlevels.com',
    level: 'A1-B1',
    note: 'One story at three levels with audio.',
  },
  {
    name: 'Read Stories – Learn English',
    url: 'https://readstories-learnenglish.com/reading-comprehension-free-materials',
    level: 'A1-B2',
    note: 'Free graded story PDFs with questions.',
  },
  {
    name: 'Linguapress',
    url: 'https://linguapress.com/elementary',
    level: 'A2-C1',
    note: 'Articles with audio and vocabulary guides.',
  },
  {
    name: 'Lingua.com reading',
    url: 'https://lingua.com/english/reading/',
    level: 'A1-C1',
    note: 'Short texts with questions by level.',
  },
  {
    name: 'British Council LearnEnglish reading',
    url: 'https://learnenglish.britishcouncil.org/skills/reading',
    level: 'A1-C1',
    note: 'Texts with tasks for every level.',
  },
  {
    name: 'Simple English Wikipedia',
    url: 'https://simple.wikipedia.org',
    level: 'A2-B1',
    note: 'Encyclopedia written in simpler English.',
  },
  {
    name: 'Project Gutenberg',
    url: 'https://www.gutenberg.org',
    level: 'B1-C1',
    note: 'Over 70,000 free classic books.',
  },
  {
    name: 'Standard Ebooks',
    url: 'https://standardebooks.org',
    level: 'B2-C1',
    note: 'Beautifully edited free classics (EPUB).',
  },
  {
    name: 'Global Storybooks',
    url: 'https://globalstorybooks.net',
    level: 'A1-A2',
    note: 'Illustrated children’s stories with audio.',
  },
]

export const READING_METHOD = [
  'Choose a text where you know about 95-98 out of 100 words. If you look up a word in every line, pick an easier one.',
  'Read for the story first. Tap a word only when it blocks the meaning.',
  'Save words you meet twice: the second time shows they matter.',
  'Read the same author or series for a while: the vocabulary repeats, like one TV series from S1E1.',
  'Read a little every day; extensive reading (lots of easy text) builds vocabulary faster than slow decoding of hard text.',
]
