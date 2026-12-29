# Translating into Turkish

Write what a good Turkish engineer or manager would say to a colleague. Read a whole item, then say the same thing in natural Turkish. Do not follow the English word order.

## Rules

- Same number of items, same order. Each item stays one item, and Markdown marks (`##`, `**`, lists, tables, code fences) stay in place.
- Everything inside backticks and code fences stays exactly as it is, comments included. So do links, commands, file names, product names, laws and standards, and placeholders in square brackets that hold code.
- In a prompt, translate the sentences and the placeholders in plain words, such as `[paste the lease]`.
- Address the reader as "sen". Interview answers are in the first person: "Önce ölçerim", not "ölçülmelidir".
- Keep numbers, units and limits. Write a decimal comma in running text (2,5 saniye) and a dot for thousands (1.200). Write percent before the number: %5.
- Short, active sentences. No em or en dashes. No translation smell: avoid "bir şekilde", "söz konusu", "gerçekleştirmek", "sağlamak" where a plain verb works, and avoid "-mektedir".
- Apostrophe before a suffix on a name or an English term: PostgreSQL'de, cache'i, API'nin.
- Watch words with two meanings: "order" can be a purchase (sipariş), an instruction (talimat) or a sequence (sıra), and "state", "issue", "address" and "call" need the same care.
- Keep each fact, condition and limit. If the English says "may", the Turkish must not say it always happens.

## Terms

Use the word Turkish teams say at work. These stay in English: prompt, model, token, cache, commit, pull request, deploy, rollback, log, thread, pool, queue, worker, retry, timeout, idempotency key, lock, index, transaction, endpoint, framework, frontend, backend, bug, feature flag, trace, span, component, state, render, hook, bundle, layout shift, focus, eval, agent, skill, spec, harness, context window, feedback, hiring manager, recruiter.

| English | Turkish |
|---|---|
| interview, interviewer, candidate | mülakat, mülakatçı, aday |
| round | aşama |
| trade-off | ödün |
| check, verify | kontrol et, doğrula |
| source | kaynak |
| claim | iddia |
| evidence, proof | kanıt |
| judgement | muhakeme |
| requirement | gereksinim |
| failure, failure mode | hata, bozulma biçimi |
| output | çıktı |
| owner | sorumlu |
| consistency | tutarlılık |
| latency | gecikme |
| throughput | saniyedeki iş miktarı, throughput |
| load | yük |
| request, response | istek, yanıt |
| screen reader | ekran okuyucu |
| accessibility | erişilebilirlik |
| consent | açık rıza |
| draft | taslak |
| rubric | puanlama ölçütü |
| model judge | değerlendirici model |
| changed from pass to fail | geçerliyken başarısıza dönen |
| hallucination | uydurma (halüsinasyon) |

The six lesson headings are always: Bir dakikada fikir, Nasıl çalışır, Seçenekler ve ödünler, Nerede bozulur, AI burada neyi yanlış yapar, Mülakatta.
