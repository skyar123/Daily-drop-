---
description: Write one new week of drops from the textbooks
---

# Write one week

Do one week at a time, so a person can read it before the next one starts.

1. Read `AGENTS.md` and the comment at the top of `drops.js`. Then read two finished weeks in `drops.js` to hear the voice.
2. All 18 planned weeks are written. Pick a new idea with the person first, and check that no drop already covers it.
3. Read the real pages for each idea. Textbooks go in a folder called `sources`, which git ignores:
   ```bash
   python3 tools/pages.py payne 284 287
   python3 tools/pages.py tyler find "goodness of fit"
   ```
   If a book isn't there, stop and ask for it. Don't write from memory. Read around the page you find, and check anything dated against a newer source.
4. Write six drops. Each one needs:
   - one idea only, with a hook that comes before any teaching
   - 2 to 4 short pages, then a made-up "Picture this" moment
   - one easy question in `ck`, with a line in `n` for each wrong answer
   - one trickier question in `x`, built the same way
   - exam areas in `on`. Pick only the ones it really touches
   - a line to keep, a question for friends, and a source with page numbers
5. Give a heads-up in `note` before a heavy topic. If a drop talks about suicide, say how to reach the 988 Lifeline (call or text 988 in the US).
6. Draw one small picture for each drop in `art.js`.
7. Add the week to `WEEKS` as the next `u` number.
8. The last drop, d108, says there are 18 weeks, and `club.js` says "Read all one hundred eight." Leave the ids alone, but check that the words are still true.
9. Run `npm test` and fix everything under "To fix."
10. Open the app at phone size and read all six drops out loud.
11. Show the person the whole week in plain text. Wait for a yes before it goes online.
