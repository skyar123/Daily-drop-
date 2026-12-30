# Daily Drop

One small social work idea a day, for people starting from zero. Each drop is a short story, plain words, a real-life moment, and one easy question about what you just read.

There are 108 drops, enough for 18 weeks at six a week. Flashcards are optional. Points never go down, and missing a day costs nothing.

The **News** page has real, peer-reviewed studies: some written up in plain words, and a live list of the newest ones from PubMed.

## Try it on your computer

You need Python, which most Macs already have. In this folder, run:

```bash
npm start
```

Then open http://localhost:8080. No install step, and no build step.

To check the content and the progress code (this needs Node 18 or newer):

```bash
npm test
```

## Put it online with Netlify

1. In Netlify, choose **Add new site**, then **Import an existing project**, and pick this repo.
2. Leave the build settings alone. `netlify.toml` already has them.
3. Deploy, then open the address Netlify gives you.
4. On your phone, open that address and choose **Add to Home Screen**. After the first visit, it opens without internet.

Only the files listed in `netlify.toml` go online.

## Bring your progress over from Claude

1. In the Claude copy, open **Friends** and tap **Use another phone or computer**.
2. Tap **Copy my code**.
3. On the new site, tap **Already started on another device?** and paste it.

Nothing gets erased on either side. If both have progress, they're added together. The two copies don't stay in step after that, so copy a new code whenever you switch.

## Turn on Friends

Friends needs a free Firebase project. Until you do this, everything else still works.

1. Go to https://console.firebase.google.com and create a project.
2. Open **Authentication** and turn on **Google** as a sign-in method.
3. In Authentication, open **Settings**, then **Authorized domains**, and add your Netlify address without the `https://`.
4. Open **Firestore Database** and create a database in **production mode**.
5. Open its **Rules** tab. Replace everything there with what's in `firestore.rules`, then publish. Don't skip this one. It's what keeps strangers out.
6. In Firestore, start a collection called `club`. Add a document with the ID `invite`, and give it a text field called `code`. That's your invite code. It has to be at least 4 characters.
7. In **Project settings**, add a web app. Copy its config into `config.js`, following the example there.
8. Push the change. If Netlify stops the build over the Firebase key, the fix is written in `netlify.toml`. That key is meant to be public.
9. Open your site, go to Friends, sign in, and type the code. Then send friends the address and the code.

**Once your friends are in, close the door.** A short code is easy to guess. In Firestore, open `club`, then `invite`, and empty the `code` value. Everyone already in stays in, and nobody new can join. To let someone in later, put a code back for a few minutes.

**To help run the group:** in Firebase, open Authentication and copy your User UID. In Firestore, start a collection called `mods` and add an empty document with that UID as its ID. Now you can see reports and remove posts.

**What Friends can see:** the name you pick, your level, what you post, and a reading count if you tap **Add mine**. Your saved progress never leaves your device through Friends.

**Private cross-device sync (optional):** open **Friends** and tap **Use another phone or computer**, then turn on **Automatic private sync**. It stores a compressed copy of your progress under `private/{uid}/sync/main`, locked by `firestore.rules` to your Google account alone (never visible to Friends or moderators). You can turn it off or delete the cloud copy anytime.

## Keep it fresh

All 18 weeks are written. `content/PLAN.md` lists the facts that go stale, like benefit rules and state laws, and how to add a study to News. `.agents/workflows/write-week.md` has the steps for writing another week. `AGENTS.md` has the rules for anyone, or any AI, working on this app.

The "Just in" list on News updates by itself, at most once a day, and only when someone opens the page. It asks PubMed the same question for everyone and sends nothing about the reader. The plain-words studies change only when someone edits `news.js`.

## Keep out of this repo

It may be public, so never add textbook PDFs, school or loan records, bank statements, or anything about a real client. `.gitignore` blocks PDFs and files with `StudentData` in the name, but it can't catch everything.

## Credits

The book credits and license are in `content/LICENSE.md`. This app isn't run by any school, NASW, or ASWB. It isn't legal or clinical advice.
