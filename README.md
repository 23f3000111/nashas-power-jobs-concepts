# Nashas Power Jobs: website concepts

Two website concepts for **Nashas Power Jobs**, the recruitment and staffing agency inside Tudor Water Sports, Tom Mboya Road, Tudor, Mombasa, founded by **Naseem Amin Sokwalla** (Founder and Director). Rated **5.0 from 129 Google reviews**.

**Live:** https://23f3000111.github.io/nashas-power-jobs-concepts/

| | Concept | Folder | Look and motion |
|---|---|---|---|
| A | Shortlist | `site-a-shortlist/` | After **Hays** (hays.com): a clear corporate structure with the search first. The hero is the agency's own LinkedIn line, "Your dream job, just a step away", a search bar with live suggestions, popular searches and the Google rating with a review. Then the two ways in (looking for work, hiring staff), the jobs board as cards, a plum band where the 5.0 rating and the reviews take centre stage, Ms Naseem and her diary, the vetting process with the job form, services, the nine sectors and the office. One family, Albert Sans. Plum is the brand surface; gold is kept for proof (stars, the score, the shortlist). |
| B | Referral | `site-b-referral/` | The reviews speak first. The hero headline is a real Google review, word for word, and the visitor can step through five of them. "What 129 reviewers say most" uses Google's own review topics and their counts as an index that filters the reviews. The jobs board is a ledger. Marcellus (close to the lettering on the agency's own vacancy posters) with Jost. |

`index.html` at the root is a chooser that links to both.

## The brief, point by point

1. **Professional, clean, high end, easy to navigate.** One long page per concept, a five link header, pop-up cards for detail.
2. **A mix of AI images and their social media images.** New AI photographs (FLUX) for the heroes and services; the agency's own AI artwork from its website banner and vacancy posters (people cropped clear of the lettering); the vacancy posters themselves on every job card; Ms Naseem's MB Kenya Magazine cover.
3. **Google reviews, a lot.** The rating sits in both heroes; A gives the reviews a full plum band with the 5.0 score, Google's topic counts and 15 reviews; B makes a review the hero headline and the reviews section the second thing on the page. Reviews also appear on the job cards, beside the job form and on Ms Naseem's card. "Read all 129 on Google" and "Leave a review" open the agency's Google listing.
4. **Search on the homepage, header stuck to the top.** The search sits in the hero with live suggestions (type "acc" and the accountant roles appear). The header never hides; once the hero's search scrolls away, a search field appears in the header.
5. **Purple and gold from the logo.** Plum `#5A1259` (A) and `#4F0E50` (B) sampled from the logo background, gold `#C9A03F` and `#B98A2E` from the rings.
6. **Minimal but elegant animation.** One load sequence (the headline rises line by line, the picture is revealed), quiet fades for section heads, Lenis smooth scrolling. Nothing moves on its own except B's hero review, slowly, and it stops when the pointer is on it. `prefers-reduced-motion` turns it all off.
7. **Jobs, employers, CVs and Ms Naseem's diary.**
   - **Companies upload their job listings** with "Post a job": three short steps (the role, the requirements with an optional job description file, the company), an option to have the team screen and shortlist, then the listing goes on the board straight away marked "Just posted", and onto the team desk, where the team can take it down.
   - **Job seekers view the openings** on the board: search, location, sector filters, sort by pay, and a card for each job with its poster.
   - **No CV uploads.** Every job card says how to apply: send your CV to the team by email or WhatsApp (both pre filled with the job reference), then request a meeting with Ms Naseem. Job seekers can also build a shortlist and send one CV for all of it.
   - **Ms Naseem's calendar.** Visitors pick a topic, a meeting type (office, phone, video) and a free time. The request holds the time at once, so the next visitor cannot pick it. On the team desk, **Ms Naseem's diary** shows the week: requests arrive there immediately, and she confirms or declines them, or closes and opens any time. The website calendar follows straight away, also in another open tab.

## In both concepts

- **Kazi, the chat** (Swahili for work), modelled on the MIR assistant: a lead gate (name, WhatsApp number, optional email, job seeker or employer, consent, "Prefer WhatsApp?"), then it searches the jobs, explains how to send a CV, requests a meeting with Ms Naseem inside the conversation from the same diary, takes employers to the job form, explains the vetting, and passes anything else to the team.
- **Team desk** (footer, "Team desk (demo)"): Ms Naseem's diary, the job listings employers posted, chat leads, questions and transcripts. Export meetings as CSV.
- **Pop-up cards** for every job (with the vacancy poster from the socials), sector, service and Ms Naseem.
- **Directions** open a route panel in the page (from your location, a typed place or a landmark), with Google Maps and Waze hand-offs. The Google map embed is the one the agency supplied.
- **Socials:** Facebook, Instagram, LinkedIn, Google reviews and WhatsApp.
- Laptop first: heroes checked at 1280 x 633, 1366 x 633 (the review screen), 1440 x 900 and 1920 x 1080. Phones work, with no sideways scroll, but were not polished.

## What is not connected yet

- **Requests, listings and chats live in the visitor's browser** (`localStorage`, keys starting `np.`). GitHub Pages cannot receive them. To go live, post the same records from `NP.diary.request()`, the job form and `NP.desk.add()` to an inbox, a sheet or a small backend, and read Ms Naseem's real calendar (Google Calendar or Cal.com) instead of the simulated one.
- **The diary is simulated**: weekday meetings 9:00 am to 5:00 pm, Saturdays to 1:00 pm, no meetings over lunch (1:00 to 2:00 pm), Kenyan public holidays closed, seeded "busy" entries marked as samples. Demo requests hold their time.
- **Job description files are not uploaded**: only the file name is kept.

## What is real and what to confirm with the client

**Real, from the agency's own material:**
- Name, logo (two versions), phone 0791 790 301 (office and WhatsApp), 0712 662 342 (employers, on the "pre vetted candidates" posters), address, plus code, opening hours (Google), the map embed.
- The 14 vacancies and their details, from the agency's posters: seven from its Google Business photos (late 2026) and seven from its website (February 2026).
- Ms Naseem's profile (website founder's profile), her MomBoss of the Year 2020 award (MB Kenya Magazine cover), LinkedIn ("Your dream job, just a step away", founded 2015).
- The vetting process, the candidate database sectors and the services, from the website and posters.
- The 15 Google reviews, word for word (emoji left out, names shortened). Five come from Google Maps, ten from the Google review widget on nashaspowerjobs.co.ke. The 5.0 rating, the 129 count and the review topics with their counts are Google's.

**To confirm:**
- **Email**: the latest posters use `nashaspowerjobs2026@gmail.com`; the website and earlier posters use `nashaspowerjobs2020@gmail.com`. The concepts use the 2026 address.
- **Which vacancies are still open**: some posters are from February 2026. Where a poster gives no job location, the role is listed under Mombasa.
- **Meeting types, lengths and hours** with Ms Naseem are proposals.
- **"Sales and Marketing"** is listed as several openings, as on the poster.
- **The chat's name, Kazi**, is a suggestion.
- **Founded 2015** comes from LinkedIn; the website does not give a year.

**Worth telling the client:**
- Google shows only five reviews to visitors who are not signed in; the review widget on the agency's own website holds the others. Asking happy candidates for reviews keeps the newest ones on top.
- The Facebook page lists an old website (a preview link) and an old email; worth updating so job seekers do not write to the wrong address.

## Run locally

```bash
python -m http.server 8782     # then open http://127.0.0.1:8782/
```

The build and test tools are kept out of the repository. They include a browser test at 1366 x 633 that clicks through both concepts like a visitor (hero fit, search and suggestions, the job card, how to apply, requesting a meeting, the time being held, Ms Naseem confirming it on the desk, closing a time, posting a job, the shortlist, review topics, sectors, directions, Ms Naseem's card, the chat with a meeting booked in the conversation, reduced motion and phone width): 70 checks, all passing.
