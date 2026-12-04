# Career Counselling India

A career-counselling **website and Android app** for Indian students. Pick your qualifications — Class 10/12, 10+2 stream, graduation, post-graduation or doctorate (any one or more) — and see the courses you are eligible for. Tap a course to view:

- **Competitive exams** for that course (JEE, NEET, CUET, CLAT, CAT, GATE, NEET-PG, UGC NET, …) with conducting body, schedule and official link
- **Colleges / universities** offering it, filterable by state, type (Govt / Private / Aided) and name
- **Colleges / universities near me** — use GPS or pick your State → City, filter by distance (25 km to anywhere in India)

The site is a dependency-free, installable PWA (works offline once opened), and the same code is wrapped as a native Android app with Capacitor.

## What's in the database

| | Count | Examples |
|---|---|---|
| Courses | 57 | Polytechnic, ITI, B.Tech, MBBS, B.Pharm, BA LLB, B.Des, CA/CS/CMA, MBA, M.Tech, MD/MS, Ph.D, Post-doc |
| Entrance exams | 76 | National, state and university-level tests |
| Institutions | 326 | IITs, NITs, IIMs, AIIMS, NLUs, NIDs, NIFTs, IHMs, central/state universities, polytechnics, ITIs |
| Cities | 89 | Across all major states and UTs, used for distance search |

Eligibility rules follow the usual national norms (AICTE, NMC, BCI, NCTE, UGC, ICAI…). If you choose Class 12 without a stream, stream-specific courses are still shown with an "If you studied: PCB" hint.

> Information is indicative and for guidance only. Eligibility, exam dates and seats change every year — always confirm on the official website.

## Project layout

```
docs/                 The website (served by GitHub Pages and bundled into the app)
  index.html
  css/styles.css
  js/data.js          ← qualifications, courses, exams, cities, institutions
  js/engine.js        ← eligibility + distance logic (no DOM)
  js/app.js           ← screens and routing
  manifest.webmanifest, sw.js, icons/
android/              Capacitor Android project
scripts/validate.js   Data-integrity and eligibility checks
```

## Run locally

```bash
npm start
```

Then open http://localhost:5173. (Any static server works, e.g. `python3 -m http.server -d docs`.)

## Publish the website (GitHub Pages)

Repository **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/docs`**. The site will be live at `https://<user>.github.io/careercounseling/`.

## Build the Android app

Requires [Android Studio](https://developer.android.com/studio) (includes the JDK and Android SDK).

```bash
npm install
npm run android:sync     # copies docs/ into the Android project
npm run android:open     # opens Android Studio
```

In Android Studio use **Build → Build App Bundle(s) / APK(s)**, or press Run to install on a phone. Run `npm run android:sync` again after every change to `docs/`.

## Adding or editing data

Everything lives in [`docs/js/data.js`](docs/js/data.js):

- **Add a college:** append `['Name', 'city-key', 'Govt', 'course ids…']` to `INSTITUTION_ROWS`. The city key must exist in `CITY_ROWS` (add `[name, state, lat, lng]` if needed).
- **Add an exam:** add a row to `EXAM_ROWS`, then reference its id from a course's `exams` list.
- **Add a course:** add an object to `COURSES` with `levels` and a `rule` (helpers such as `streams('PCM')`, `grads('BCOM')`, `anyGrad`).

Then run the checks:

```bash
npm run validate
```

When you change files in `docs/`, bump `VERSION` in `docs/sw.js` so installed copies refresh.

## License

MIT
