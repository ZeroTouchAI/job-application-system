# Changelog

Every change to MyJoby bumps the version in `package.json` and adds an entry here.
The version shows in the app footer. A CI check (`.github/workflows/version-check.yml`)
fails a pull request that doesn't bump it.

Versioning: `MAJOR.MINOR.PATCH`. Patch for fixes and small tweaks, minor for new
features or visible changes, major for breaking changes to data or behaviour.

## [0.17.0] - 2026-12-23

### Changed
- Joby is now called MyJoby, everywhere: the app, the website, the GitHub project and the web address.

## [0.16.3] - 2026-12-23

### Changed
- New address: myjoby.vercel.app. The old address still works. The GitHub project was renamed too.

## [0.16.2] - 2026-12-23

### Changed
- Interested: a job with both a link and an email address now shows both buttons, "Open Application" and "Email in Gmail". Before, an email address hid the link.

### Fixed
- The email button did nothing on computers with no mail program set up. It now opens a ready-made email in the person's own Gmail. They attach the resume and press Send.

## [0.16.1] - 2026-12-23

### Changed
- "Powered by", the version and "More from the makers" sit in the middle of the footer on the home, About, FAQ, Privacy, Terms and Contact pages.

## [0.16.0] - 2026-12-23

### Added
- About page (`/about`): why Joby exists, what it does and what you do, how the match score works, where jobs come from, why it is free.
- FAQ page (`/faq`): 24 questions in five topics.
- Eight more features under Why Joby on the home page: searches and places, nightly or on demand, companies to watch, applying side by side, progress, undo, privacy, light and dark.
- The menu (How It Works, Features, About, FAQ) now shows on phones too.

### Changed
- The home page ends after Why Joby. About and FAQ moved to their own pages.

### Fixed
- Back button: after clicking a menu link on the home page and then Get Started or Log in, Back changed the address but stayed on the same page.

## [0.15.3] - 2026-12-23

### Changed
- "More from the makers" is one line in every footer: click the arrow and the list pops up. The list is read from the shared More-from-the-makers repo, so new projects appear by themselves.

## [0.15.2] - 2026-12-23

### Changed
- The dashboard footer is centred under the middle column instead of across the resume panel too.

## [0.15.1] - 2026-12-22
### Added
- Set or change a password on the Profile page. People who log in with Google can add one, so both ways work. This also gives a password back to anyone whose old one was cleared by their first Google login.
### Changed
- The log in page tells people who joined with Google to use the Google button.

## [0.15.0] - 2026-12-22
### Changed
- Home page, How It Works, Features, About and FAQ rewritten to match what Joby does today (Canada and the United States, your own free keys, saved answers, interview prep, reminders and the rest).
- The Log in, Sign up, Privacy, Terms and Contact links are gone from the bottom of the home page. Log in now shows at the top on phones too. Privacy, Terms and Contact are linked from the FAQ and the sign-up page.
- Privacy, Terms and Contact pages brought up to date.
- Next.js 16, React 19, NextAuth 4.24.15 and Zod 4. `npm audit` is clean. `package-lock.json` is now committed, so every install gets the same versions.
### Added
- Delete my account, at the bottom of the Profile page.
- A picture and description when someone shares a link to Joby.
### Security
- The first Google sign-in on an email clears a password set before it and ends the sessions opened with it, so nobody can open an account in someone else's name and wait inside it.
- A session for a deleted account stops working right away, and no route ever runs without a user ID.
- Sign-in and sign-up limits are counted in the database, not in each server's memory.
- Jobs from an RSS feed are shown only to the person who added the feed. Feeds can't reach private network addresses, and are limited in size and time.
- Only normal web links are accepted for job and logo addresses.
- "Run search now" can't be started twice at once.
- Limits on saved searches, resume length and password length. Excel formulas in the job list download are defused.
- Security headers, including a content security policy.
- `npm run test:safe` checks the address and input rules.

## [0.14.2] - 2026-12-21
### Added
- Dashboard swipe card: "i" button in the bottom-right corner opens the same job details popup as List view. Arrow-key swipes pause while it's open; Esc closes it.

## [0.14.1] - 2026-12-21
### Changed
- Paging: Interested 4, Applied 4, Passed 8 per page.
- Applied buttons always show, in order: Interview prep, Got an interview, Got an offer, No reply, View post. The current status shows as a ticked button.
- "+ Add more credits" is a button under the usage line in the credits block.
- Clicking a reminder removes it from the bell.

## [0.14.0] - 2026-12-21
### Added
- "+ Add more credits on Apify" link in the credits block.
- Paging: List view 5 per page, Interested 3, Passed 7, Applied 3.
### Changed
- Dashboard heading "Find Your Next Opportunity" sits on one line, so the swipe card moves up. Previous look: font-size clamp(34px, 4.2vw, 54px), wrapping (revert this commit to go back).

## [0.13.0] - 2026-12-21
### Added
- Apify credits block at the top of the right rail: credit left this month, a bar, and the reset date, read live from the user's own Apify account. Shows "Not available yet" until a key is added.
- Run search now opens a celebration popup (confetti, count, Show me) when new jobs are found, and a simple card otherwise, instead of the small black note.
### Changed
- Download job list: columns are now date found, title, company, location, work mode, date posted and link. Quick ranges (Last 7 days, Last 30 days, This month, All time) and restyled date fields.

## [0.12.0] - 2026-12-21
### Added
- "Download job list" in the sidebar, above How it works: pick a date range and download every job Joby found in it (date found, title, company, location, posted, status, date applied, job board, link) as a CSV that opens in Excel. For EI reports and recruiters.

## [0.11.1] - 2026-12-20
### Changed
- Applied jobs: buttons are Interview prep, Got an interview, No reply (Didn't get it after an interview), Got an offer, then View posting. "Move back to Interested" is gone.
- New "no_reply" status with its own No reply tab on Applied. Those jobs leave the active "All" list and stop sending reminders, but still count as applied. "They replied: got an interview" moves one back if they do get in touch.

## [0.11.0] - 2026-12-20
### Added
- Canada or United States on every job search. Apify, Adzuna, USAJobs (US searches only), the area matching (US states work like provinces) and the clean-up all follow each search's country. Remote means "remote, open to that country". Existing searches stay Canada.
- Reminders bell beside the Dark button (`GET /api/notifications`): new jobs from the last search, jobs saved 3+ days ago and not applied for, no reply after 7 days, how an interview went, and unfinished setup. It rings and shows a count until you open it.
- Applied filters: All, Waiting to hear, Interviews, Offers (`/applied?status=interview`).
- A fuller How it works guide covering setup, every day, applying and after applying, with the key links.
### Changed
- The stats bar numbers are links (Interview opens Applied filtered to interviews).
- New Saved Answers questions appear at the top of the list.
- Add/Edit Resume shows your current resume first, with the upload button below it.
- The morning summary goes to the email on your Profile, not your login email.

## [0.10.0] - 2026-12-20
### Added
- Upload your resume as a PDF, Word (.docx) or text file (`unpdf`, `mammoth`). Add/Edit Resume now shows your current resume and an upload button; pasting and "Skip for now" are gone.
- Countdown to the nightly search and a "Run search now" button at the top right. A manual run covers only your own searches and your own Apify token, at most once every 30 minutes.
- Reminders: Interested shows "Don't forget to apply" for jobs saved 3+ days ago; Applied shows a follow-up note with a ready-to-copy email after 7 days.
- Skills gap: each Interested job lists skills it asks for that aren't on your resume, each linking to a course (`courseLink` in `lib/affiliates.ts`, ready for an affiliate prefix).
- Interview prep on Applied jobs: likely questions, what each is testing, how to answer from your own experience, and questions to ask them (your Groq key).
- Weekly progress in the stats bar: applications this week and a weekly streak.
- Continue with Google on Log in and Sign up, on once `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
- Opt-in morning summary email after the nightly search (`lib/digest.ts`, Resend). Off until `RESEND_API_KEY` and `EMAIL_FROM` are set.
### Changed
- Profile: every field is required, and the email is the contact email for your resume, separate from your login. Uploading a resume no longer overwrites your profile details.
- How it works moved to the sidebar above API Keys. Sidebar searches scroll when there are many, and each shows Edit; clicking one opens it for editing.
- Spacing fixed between "Add a question" and the first answer on Saved Answers.

## [0.9.0] - 2026-12-20
### Added
- "How it works" guide (button at the top right). It opens by itself once per visit while no Groq key is connected, with an "Add my keys" button. The API Keys button in the sidebar shows an orange dot until then.
- The API Keys page has numbered steps and links for getting each key, and a green "Connected" badge once a key is saved.
- Bouncing dots and a "Writing your resume..." card while Joby works, so you can see it's busy.
- Add/Edit Resume shows your current resume (roles, skills, certifications) and, from your next save, the text you pasted, with a button to edit it.
- A countdown to the next nightly job search next to "New jobs per day".
### Changed
- Saved Answers is in the top menu after Applied. "Add a question" sits at the top of the page, Save at the bottom. On Interested the button is "Open Saved Answers" and the old page link is gone.
- The API Keys button matches Log Out and sits just above it.

## [0.8.1] - 2026-12-20
### Changed
- Keys moved off the Profile page to their own API Keys page (`/keys`), opened from a button above Log Out.
- The sidebar Overview is gone (the bar at the top shows the same numbers); Job Search now sits at the top of the sidebar.
- The stats bar and "new jobs per day" chart now show on every page, with the day of the month under each bar.
- Interested jobs show when the job was posted, when it was added to Joby, and when you saved it.

## [0.8.0] - 2026-12-20
### Changed
- Joby no longer uses the owner's Groq or Apify keys for anyone. Each person adds their own on the Profile page, under "Your keys": a free Groq key (needed to read a resume and write resumes and cover letters) and, optionally, an Apify token (adds Indeed and LinkedIn jobs, covered by Apify's free $5 a month). Keys are checked with the service before saving, stored encrypted (AES-256-GCM, key derived from `NEXTAUTH_SECRET`), and only the last 4 characters are ever shown.
- Without a Groq key, Generate and resume upload say "Add your free Groq key on your Profile page first".
- The nightly sync runs Apify once per user who added a token, on that user's account and searches. `GROQ_API_KEY` and `APIFY_TOKEN` are no longer read; the sync workflow now needs the `NEXTAUTH_SECRET` GitHub secret instead.
### Added
- `lib/affiliates.ts`: sign-up links for the services users bring keys for (Apify referral link goes here).

## [0.7.0] - 2026-12-20
### Fixed
- Generating a resume failed with "Something went wrong". The resume and cover letter were requested back to back, and together they went over Groq's free limit of 8,000 tokens a minute, so Groq refused the cover letter and the server crashed instead of explaining. Now: Groq calls share one helper (`lib/engine/groq.ts`) that waits and retries once when Groq says "try again in N seconds"; the cover letter uses the smaller `openai/gpt-oss-20b` (its own free limit, override with `GROQ_COVER_MODEL`); the generate routes return a clear message and allow 60 seconds; and if only the cover letter fails you still get the resume.
- The "Include remote jobs" switch on Add/Edit Jobs sat on its own line above its label; it now sits beside it.
### Changed
- Interested jobs: buttons are now Generate Resume, Generate Resume + Cover Letter, Open Application, Mark as Applied, Saved Answers, Remove. Open Application is blue and Saved Answers amber, and on a computer Open Application opens the employer's form in a window on the right half of the screen, beside Joby.
- Top menu order: Dashboard, List view, Interested, Passed, Applied, Add/Edit Jobs (same on the phone tab bar).
- The bar under the menu shows Found, Interested, Passed, Applied, Interview (Offer removed) and a "new jobs per day" chart for the last 14 days (`daily` in `GET /api/stats`). The sidebar Overview adds Interview.
### Added
- "More from the makers" links to the owner's other free projects under "Powered by" in every footer.

## [0.6.1] - 2026-11-14
### Added
- "Saved answers" button on every Interested job: opens your saved answers over the job with a Copy button on each, so you can paste them into the employer's form without leaving the page. The page-level link is now "Edit saved answers".
- The Privacy page now mentions the saved answers you choose to store.

## [0.6.0] - 2026-11-14
### Added
- Saved Answers page (`/answers`): answer the questions applications keep asking (expected salary, work authorization, sponsorship, notice period, relocation, work arrangement, commute, shifts, years of experience, how you heard about the job, references, languages) once, add your own questions, and copy any answer into an application. Linked from the Interested page. Joby never fills or submits a form for you.
- `GET`/`PUT /api/answers` and a new `CriteriaAnswer` table (additive, applied by `prisma db push` on build).
- Next (part 2): show these answers on each job, and fill in the ones a job asks that you haven't answered yet.

## [0.5.3] - 2026-11-14
### Changed
- Top Pick is removed everywhere (swipe deck, keyboard, up-swipe, home page). Jobs are now just Pass or Interested.
- Applied page buttons are colour-coded: Got an interview (purple), Got an offer (green), Move back to Interested (blue).

## [0.5.2] - 2026-11-13
### Added
- "Remember me" on the sign-in page. Ticked (the default): stay signed in for 30 days. Unticked: signed out after a day.

## [0.5.1] - 2026-11-13
### Added
- Privacy, Terms and Contact pages (plain-language drafts that match what Joby actually stores and does), linked from the home page and the sign-in pages.

## [0.5.0] - 2026-11-13
### Added
- New home page designed from J's mockup: hero with an example job card, "How It Works", "Why Joby?", About, FAQ and a dark footer. The copy is accurate: Joby never submits applications, and jobs come from company career pages and job boards (the old "never scraped" claim is gone).
- New sign-in and sign-up pages: sky gradient with the skyline, password show/hide, and a shared layout.

### Changed
- New logo: the purple maple leaf from J's design, transparent. It is a vector (`public/joby-leaf.svg`) used as the favicon (`app/icon.svg`), on the new pages, and as a PNG in the app sidebar. The phone home-screen icon is generated from it (`app/apple-icon.tsx`).
- The leaf is lightened on the dark app sidebar so it stays readable.

### Not included (needs backend work)
- "Continue with Google" and "Forgot password?" from the mockup (need Google credentials and an email service).

## [0.4.0] - 2026-11-09
### Added
- Posted date and "Added to Joby" date on the swipe deck, list view and details sheet.
- List view now has an info button under the match percentage that opens the same details as the deck (summary, posted and added dates, pay, matched and missing skills, source, link to the posting). The list and deck use one shared card shape, so they show the same information.
- Data retention in the prune tool: `since` date removes everything that entered the system before it. Applied, interview and offer records are kept.

### Changed
- The whole deck is available instead of 10 a day. Cards load in batches of 100 and the next batch loads as the stack runs low. A daily cap can come back with `DAILY_DECK_SIZE`. The "Today's deck" ring is now "Left in your deck".
- Add/Edit Resume removed from the top bar (it stays in the right sidebar).
- Logo in the sidebar is transparent (no white tile).
- Swipe deck: the job details are shown open on the card (no info button), with a More button for the full description. The card is taller to fit them.
- List view: Interested is blue and Pass is red.

## [0.3.0] - 2026-11-07
### Added
- New Joby icon (from J) as the site logo, favicon and phone home-screen icon.
- Search areas: each saved search is a job title plus a list of areas (cities or a province). Jobs outside those areas are no longer shown or pulled in. Remote jobs appear only when remote is switched on for a search.
- Edit Jobs redesigned: a wide "Add a new search" block with area chips and a remote switch, and your existing searches listed below with Edit and Remove.
- Edit a saved search (new `PUT /api/user/search-settings/[id]`).
- Cleanup tool: `Prune jobs outside my areas` (manual GitHub Action, dry run by default) removes unswiped and passed jobs outside your areas. Interested, drafted and applied jobs are never touched. The daily sync also drops unswiped suggestions outside your areas.
- Resume card in the right sidebar now shows years of service, roles, skills, certifications, and your recent roles.

### Changed
- Profile, Add/Edit Resume and Add/Edit Jobs rebuilt in the new design (they were still on the old style and overlapped the header).
- Profile form is now first name, last name, address, city, phone, email and LinkedIn ID. Field/classification and years of experience removed.
- New **Applied** tab. Navigation order is now Dashboard, List view, Interested, Applied, Passed, Add/Edit Jobs, Add/Edit Resume. Applied jobs moved off the Interested page.
- Left sidebar: Job Search shows one card per search (title with its areas); Application Status removed (applied jobs live on Applied).
- Top bar: notification bell, name menu and density option removed; one Dark/Light toggle.
- List view rows reworked so the Pass button no longer gets cut off; province filter chips removed.
- Dark mode: all text, cards, pills, badges and forms now follow theme colours.

### Database
- `Profile.address` (optional text). Additive, applied by `prisma db push` on build.

## [0.2.0] - 2026-11-06
### Added
- Redesigned dashboard: dark left sidebar, pill navigation, swipe stage with a skyline backdrop, match-score rings, "Today's deck" ring, company logos (monogram fallback).
- Swipe effects: left swipes shatter and dissolve; right and up swipes burst into stars with a glow.
- Pay on every card and row (Ashby, Lever and Apify sources give structured pay; a conservative text fallback fills gaps), plus work mode (remote / hybrid / onsite), posted date and company logo.
- Generate Now card in the right sidebar for the job on top of the deck.
- Favicon and app icon use the Joby logo.
- App version in the footer, `CHANGELOG.md`, and a CI check that requires a version bump.
- Bottom tab bar on phones.
- Daily sync (every morning) with recency-limited Apify runs, so new jobs arrive each day within the $4.50/month cap. `NEW` badge on cards posted in the last two days.
- Pipeline strip (Found, Interested, Applied, Interview, Offer), count-up numbers, dark mode and a compact density option (avatar menu), province filter chips on the list view, phone haptics on swipe, pop animation when a job is marked applied.

### Changed
- Swipe deck is the home page; list view is the second tab (10 per page).
- Interested and Passed pages replace the queue.
- Overview and Application status moved into the left sidebar (Application status lists applied jobs only).

### Database
- `JobPosting` gains optional columns: `salaryMin`, `salaryMax`, `salaryCurrency`, `salaryPeriod`, `logoUrl`, `postedAt`, `workMode`. Additive, applied by `prisma db push` on build.

## [0.1.1]
- Canada-only mode, Ashby adapter, Apify Indeed/LinkedIn boards with a $4.50/month cap, swipe-first pages. See PR #10 and #11.
