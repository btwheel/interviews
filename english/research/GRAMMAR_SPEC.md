# Grammar topic spec

Write a JSON array (valid JSON, double quotes, no comments, no trailing commas). One object per topic id you are given, in the given order:

{
  "id": "<the id exactly as given>",
  "summary": "One or two plain English sentences: what this grammar does and when we use it.",
  "tr": "2-4 sentences in natural Turkish that explain the point for a Turkish speaker, comparing with Turkish where it helps (e.g. Turkish has no articles; -miş/-di vs present perfect). Use correct Turkish letters.",
  "form": [["Positive", "subject + verb-s", "She works from home."], ["Negative", "...", "..."], ["Question", "...", "..."]],
  "rules": ["5-7 short usage rules, each one sentence, each with a tiny example after a colon"],
  "examples": ["8 natural example sentences: mix daily life, work (meetings, email, software team) and travel"],
  "mistakes": [{"wrong": "typical Turkish-speaker error", "right": "corrected sentence", "why": "short reason in English"}],
  "exercises": [{"q": "Sentence with ___ for the gap (base word in brackets when needed, e.g. She ___ (work) here.)", "a": ["accepted answer", "other accepted answer"], "hint": "short hint"}],
  "quiz": [{"q": "Choose the correct sentence or word", "options": ["A", "B", "C"], "answer": 0, "why": "one-line explanation"}],
  "oxford": "Where this sits in Oxford courses, e.g. 'English File Pre-intermediate, File 2 / Oxford English Grammar Course Basic: present tenses'. Name only the course and level, never invent page or unit numbers."
}

Counts: form 2-5 rows, rules 5-7, examples 8, mistakes 4-6, exercises 10, quiz 5.
Quality rules:
- Correct, natural, modern English (British or American, consistent inside a topic). Every exercise answer must be right and every acceptable alternative listed (contractions too, e.g. ["isn't", "is not"]).
- Exercises: the gap is exactly "___". One gap per item. Answers are lower case unless a proper noun or sentence start.
- Quiz answer is the 0-based index of the correct option. Exactly one option is correct.
- Level-appropriate vocabulary for the topic's CEFR level.
- No copied textbook text; write your own sentences.
