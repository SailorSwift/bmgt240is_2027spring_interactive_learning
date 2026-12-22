# BMGT 240IS · Interactive Learning (Spring 2027)

Class surveys on GitHub Pages. Answers are saved to a Google Sheet. All surveys are anonymous.

```
Student's phone ──► GitHub Page (survey) ──answers──► Google Apps Script ──new row──► Google Sheet
```

## What's in this repo

| File | What it does |
|---|---|
| `index.html` | home page with links to the four surveys |
| `survey/day1.html` | Day 1 Class Survey (12 questions) |
| `survey/weekly.html` | Weekly Check-in (3 questions, for the class time series) |
| `survey/mid.html` | Mid-Semester Check-in (6 questions) |
| `survey/end.html` | End-of-Semester Survey (7 questions) |
| `survey/survey-config.js` | **every question lives here**, plus the rules that check answers |
| `survey/survey.js` | draws the survey and sends answers (holds the Script URL) |
| `survey/survey.css` | colors and layout |
| `apps-script/Code.gs` | saves answers into the Sheet (runs at Google, not on GitHub) |

---

## Setup (one time, about 20 minutes)

### Step 1 · Google Sheet + Apps Script

1. Go to **sheets.new** and name it **BMGT 240IS Spring 2027 Surveys**.
2. **Extensions › Apps Script.**
3. File 1: rename `Code.gs` if needed, delete what's there, and paste all of `apps-script/Code.gs`.
4. Change `CHANGE-ME` to your class code, **in the Apps Script editor only**. This repo is public,
   so don't put the real code in the GitHub copy.
5. File 2: click **+ › Script**, name it `survey-config`, and paste all of `survey/survey-config.js`.
6. **Save.**

### Step 2 · Deploy as a web app

1. **Deploy › New deployment ›** gear ⚙ **› Web app.**
2. **Execute as: Me**. **Who has access: Anyone**. Click **Deploy**.
3. **Authorize access.** At "Google hasn't verified this app," click **Advanced › Go to … (unsafe) ›
   Allow**. This is normal for your own script.
4. Copy the **Web app URL** (ends in `/exec`). Paste it in a browser. You should see
   `"BMGT 240IS surveys are running."`

### Step 3 · Connect the pages

Open `survey/survey.js`. On this line:

```js
var SCRIPT_URL = "PASTE_YOUR_WEB_APP_URL_HERE";
```

replace `PASTE_YOUR_WEB_APP_URL_HERE` with your URL. Keep the quote marks. Commit and push.

### Step 4 · Turn on GitHub Pages

On github.com, open this repo: **Settings › Pages › Branch: main, / (root) › Save**. After 1–2
minutes the site is at:

`https://sailorswift.github.io/bmgt240is_2027spring_interactive_learning/`

### Step 5 · Test, then clean up

1. Take each survey once on your phone. Check that a row appears in the right tab.
2. Delete your test rows (keep row 1, the header). Numbering starts again at 1.
3. Post the link in Canvas. Say the class code in class, and don't write it in Canvas.

---

## Getting the data

**File › Download › Microsoft Excel (.xlsx).** There is one tab per survey.

- Check-box questions get **one column per answer**: 1 = checked, 0 = not checked. Students can
  count with `=SUM`, and find percentages with `=AVERAGE`.
- **Weekly** has one row per student per week. For the class time series, make a PivotTable with
  Rows = Week and Values = Average of each column.

## Changing a question

1. Edit `survey/survey-config.js`, then commit and push.
2. Paste the new file into the `survey-config` script in Apps Script, then go to **Deploy › Manage
   deployments › Edit (pencil) › Version: New version › Deploy**. The URL stays the same.
3. If that survey already has answers, **rename its old tab first** (for example "Day 1 old").
   The script refuses to save under columns that don't match the questions. A new tab is made
   automatically.

## Good to know

- "Submit once" is remembered per phone or laptop. A student on a second device could submit
  twice. That's rare and easy to spot.
- The answers live in the Google account you used in Step 1. Check MSU's rules on where student
  survey data may be stored.
