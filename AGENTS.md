# Working on Daily Drop

Daily Drop teaches one small social work idea a day to people who have never studied it. Read this before changing anything.

## What the app promises

Don't break these, even if a request seems to call for it. Ask first.

- **Teach, then ask.** Every question is about something the reader just read.
- **Missing a day costs nothing.** No streaks, no timers, no lost points, no guilt.
- **No scores.** Points count things you did, never right answers. Don't add accuracy, readiness, or rankings.
- **Nobody rates themselves.** Never ask how well someone remembers.
- **Saved progress stays private.** `social.js` never opens it. See the note at the top of that file.
- **No real people.** Every example is made up. Never put client stories in, even without names.

## How the words sound

- Words a 12-year-old knows. Short sentences. Explain every new term the first time.
- Warm and plain. Contractions are good. Talk to "you."
- No long dashes. Use a period or a comma.
- No buzzwords. `test/check.js` has a list, and it stops the build.
- Respect the people in the examples. They aren't lazy, difficult, or broken.

## Where things are

| File | What it's for |
|---|---|
| `drops.js` | The drops, book sources, and exam areas. Its top comment explains every field |
| `cards.js` | Optional flashcards |
| `art.js` | One small drawing per drop, plus Dewey the raindrop |
| `club.js` | Levels, points, achievements |
| `news.js` | News: studies in plain words, and the live list from PubMed |
| `store.js` | Saving, and the progress code |
| `app.js` | Pages, reading a drop, taps |
| `social.js` | The Friends group |
| `sw.js` | Lets the app open without internet |
| `config.js` | Firebase web config. Public by design |
| `firestore.rules` | What actually keeps Friends safe |
| `fsrs.js` | Someone else's library for timing reviews. Don't edit it |

There's no framework and no build tool. Keep it that way.

## Rules that protect saved progress

- Never change or reuse an id: drops (`d01`), weeks (`u1`), cards (`p1-01`), or achievements (`first`). Progress is saved by id.
- Add new flashcards at the end of a set. Their ids come from their order.
- The right answer goes first in the file. The app shuffles, so an explanation can't say "the second one."
- If you save a new kind of thing, add it to `clean()` in `store.js` too, or the progress code will leave it behind.
- If you add a file the page loads, add it to `netlify.toml` and to `FILES` in `sw.js`.
- If you add a field to Friends, add it to `firestore.rules`, then try it with `test/rules.mjs`.

## Facts

- Every drop needs a source. Textbook sources need page numbers. Read the page before you cite it.
- Say what a study found, not more. If experts disagree, say so.
- Laws and licensing rules change. Name the state, and check the official page.
- Don't copy sentences from books, exam guides, or practice tests.

## News

- Only peer-reviewed studies that are listed in PubMed. No blogs, press releases, or opinion pieces.
- Read the study's summary on PubMed before you write about it. Check that it hasn't been taken back.
- Say what kind of study it is, what it found, and what to be careful about. "Went with" isn't "caused."
- Small, mixed, or "it didn't work" findings belong here too.
- The live list may only ask PubMed. Never send it anything about the reader.
- A study isn't about anyone the reader knows. Don't turn one into advice for a person or family.

## Before you say it's done

Run `npm test`. Then open the app at phone size and read the change yourself.

Never add PDFs, student records, bank statements, or anything about a real client to this repo.
