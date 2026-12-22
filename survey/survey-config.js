/*
 * BMGT 240IS surveys: every question, and the rules for checking answers.
 *
 * This ONE file is used in two places:
 *   1. the survey web pages (GitHub Pages) load it to draw the questions, and
 *   2. Google Apps Script uses a copy of it (pasted as "survey-config.gs") to check answers
 *      before saving them to the Google Sheet.
 * If you change a question here, paste this file into Apps Script again and redeploy
 * (see README.md, "Changing a question").
 *
 * Plain JavaScript only (no import/export, no ?. or ??) so it runs in both places.
 *
 * Question types:
 *   choice  pick one     (style: "pills" short answers, "list" long answers, "select" dropdown)
 *   multi   check boxes  (max: how many may be checked; none: the "None" answer; other: true adds a text box)
 *   number  type a number (min, max, step)
 *   text    typed answer  (optional: true means it may be left blank)
 * Each answer option is { t: text the student sees, v: value saved in the Sheet }.
 */

var EXCEL_LEVELS = [
  { t: "1 · Beginner: I can type data and use =SUM.", v: 1 },
  { t: "2 · Basic: I use formulas like =AVERAGE and copy them down a column.", v: 2 },
  { t: "3 · Intermediate: I use =IF or =COUNTIF, $A$1 references, and I can make a chart.", v: 3 },
  { t: "4 · Advanced: I use XLOOKUP or VLOOKUP and PivotTables.", v: 4 },
  { t: "5 · Expert: I use the Data Analysis ToolPak, what-if tools, or macros.", v: 5 }
];

var STAT_LEVELS = [
  { t: "1 · I remember very little from STAT 216.", v: 1 },
  { t: "2 · I remember mean, median, and standard deviation.", v: 2 },
  { t: "3 · I can explain sample vs. population and what a margin of error is.", v: 3 },
  { t: "4 · I can build a confidence interval and explain what it means.", v: 4 },
  { t: "5 · I can run a hypothesis test and explain the p-value.", v: 5 }
];

function scale5_(low, high) {
  return [
    { t: "1 · " + low, v: 1 }, { t: "2", v: 2 }, { t: "3", v: 3 }, { t: "4", v: 4 }, { t: "5 · " + high, v: 5 }
  ];
}

var SURVEYS = {

  day1: {
    title: "Day 1 Class Survey",
    intro: "12 questions, about 4 minutes. Anonymous: no names or emails are collected. We will use the class's answers as our first dataset.",
    sheet: "Day 1",
    once: "device",
    parts: { 1: "Part 1 · About you and your background", 6: "Part 2 · Your computer and Excel",
             8: "Part 3 · Your time, in numbers", 11: "Part 4 · Interests and anything else" },
    questions: [
      { id: "major", col: "Major", type: "choice", style: "select",
        text: "What is your major?", hint: "Pick your main major.",
        options: [{ t: "Accounting", v: "Accounting" }, { t: "Finance", v: "Finance" },
                  { t: "Management", v: "Management" }, { t: "Marketing", v: "Marketing" },
                  { t: "Hospitality", v: "Hospitality" }, { t: "Undecided business", v: "Undecided business" },
                  { t: "Non-business major", v: "Non-business major" }] },
      { id: "year", col: "Year in School", type: "choice", style: "pills",
        text: "What year are you in school?",
        options: [{ t: "Freshman", v: "Freshman" }, { t: "Sophomore", v: "Sophomore" },
                  { t: "Junior", v: "Junior" }, { t: "Senior", v: "Senior" }] },
      { id: "excel", col: "Excel Level (1-5)", type: "choice", style: "list",
        text: "What is your Excel level right now?", options: EXCEL_LEVELS },
      { id: "stat216", col: "Finished STAT 216", type: "choice", style: "list",
        text: "When did you finish STAT 216 (or the course that counted for it)?",
        options: [{ t: "Last semester", v: "Last semester" }, { t: "1 year ago", v: "1 year ago" },
                  { t: "2–3 years ago", v: "2-3 years ago" }, { t: "More than 3 years ago", v: "More than 3 years ago" }] },
      { id: "stat", col: "Statistics Level (1-5)", type: "choice", style: "list",
        text: "What is your statistics level right now?", options: STAT_LEVELS },
      { id: "computer", col: "Computer", type: "choice", style: "list",
        text: "What computer will you mostly use for this class?",
        options: [{ t: "Windows PC", v: "Windows PC" }, { t: "Mac", v: "Mac" },
                  { t: "Chromebook or tablet", v: "Chromebook or tablet" },
                  { t: "Campus computer lab / library computer", v: "Campus computer" }] },
      { id: "version", col: "Excel Version", type: "choice", style: "list",
        text: "Which version of Excel do you have?",
        options: [{ t: "Desktop version (installed on my computer)", v: "Desktop" },
                  { t: "Web version only (in a browser)", v: "Web only" },
                  { t: "I don't have Excel yet and need help getting it", v: "No Excel yet" }] },
      { id: "credits", col: "Credits This Semester", type: "number", min: 1, max: 30, step: 1,
        text: "How many credits are you taking this semester?", hint: "Example: 15" },
      { id: "study", col: "Planned Study Hours per Week", type: "number", min: 0, max: 40, step: 0.5,
        text: "How many hours a week do you plan to study for this class, outside of class?", hint: "Example: 4" },
      { id: "cold", col: "Coldest Walking Temp (F)", type: "choice", style: "pills",
        text: "What is the coldest temperature you would still walk or bike to class in?",
        options: [{ t: "−30°F", v: -30 }, { t: "−20°F", v: -20 }, { t: "−10°F", v: -10 },
                  { t: "0°F", v: 0 }, { t: "10°F", v: 10 }, { t: "20°F", v: 20 },
                  { t: "30°F", v: 30 }, { t: "40°F", v: 40 }, { t: "50°F", v: 50 }] },
      { id: "topics", col: "Topic", type: "multi", max: 3, other: true,
        text: "Which business topics interest you most?", hint: "Check up to 3.",
        options: [{ t: "Finance & stock market", v: "Finance" },
                  { t: "Marketing & consumer behavior", v: "Marketing" },
                  { t: "Sports analytics", v: "Sports" },
                  { t: "Supply chain & operations", v: "Supply chain" },
                  { t: "Healthcare & economics", v: "Healthcare" },
                  { t: "Social media & tech", v: "Social media & tech" },
                  { t: "Hospitality & tourism", v: "Hospitality" },
                  { t: "Outdoors & recreation", v: "Outdoors" },
                  { t: "Other", v: "Other" }] },
      { id: "anything", col: "Anything Else", type: "text", optional: true, maxlen: 1000,
        text: "Is there anything else you want me to know to help you succeed in this class?",
        hint: "Optional. This survey is anonymous. If you want me to reply to you, please email me." }
    ]
  },

  weekly: {
    title: "Weekly Check-in",
    intro: "3 questions about last week, under 1 minute. Anonymous. Each week adds one point to our class time series.",
    sheet: "Weekly",
    once: "week",
    questions: [
      { id: "week", col: "Week", type: "choice", style: "select",
        text: "Which week of the term is it?", hint: "Your instructor will say the week number in class.",
        options: (function () { var o = []; for (var w = 1; w <= 16; w++) o.push({ t: "Week " + w, v: w }); return o; })() },
      { id: "sleep", col: "Sleep (hrs/night)", type: "number", min: 0, max: 16, step: 0.1,
        text: "Last week, how many hours did you sleep per night, on average?", hint: "Example: 7.5" },
      { id: "screen", col: "Screen Time (hrs/day)", type: "number", min: 0, max: 24, step: 0.1,
        text: "Last week, what was your phone's average daily screen time (hours)?",
        hint: "iPhone: Settings › Screen Time. Android: Settings › Digital Wellbeing. Example: 5.5" },
      { id: "coffee", col: "Coffee & Energy Drinks", type: "number", min: 0, max: 100, step: 1,
        text: "Last week, how many coffees or energy drinks did you have?", hint: "A whole number. Example: 4" }
    ]
  },

  mid: {
    title: "Mid-Semester Check-in",
    intro: "6 questions, about 3 minutes. Anonymous. Your answers help me change things while there is still time.",
    sheet: "Mid-Semester",
    once: "device",
    questions: [
      { id: "pace", col: "Pace of Excel Demos", type: "choice", style: "list",
        text: "How is the pace of the Excel demos in class?",
        options: [{ t: "Too fast: I often fall behind", v: "Too fast" },
                  { t: "Just right: I can follow along", v: "Just right" },
                  { t: "Too slow: I finish early and wait", v: "Too slow" }] },
      { id: "unclear", col: "Unclear", type: "multi", none: "None",
        text: "Which topics still feel unclear?", hint: "Check all that apply.",
        options: [{ t: "Descriptive statistics & the Data Analysis ToolPak", v: "Descriptive & ToolPak" },
                  { t: "Charts (histograms, box plots, scatter plots)", v: "Charts" },
                  { t: "Probability functions (=NORM.DIST, =BINOM.DIST)", v: "Probability functions" },
                  { t: "Sampling & confidence intervals", v: "Sampling & CIs" },
                  { t: "Cell references ($A$1 vs. A1)", v: "Cell references" },
                  { t: "Explaining Excel output in plain business English", v: "Explaining output" },
                  { t: "None, I feel good about everything so far", v: "None" }] },
      { id: "labs", col: "Labs Helpful (1-5)", type: "choice", style: "pills",
        text: "How helpful are the in-class Excel labs?", options: scale5_("Not helpful at all", "Very helpful") },
      { id: "hours", col: "Hours per Week Outside Class", type: "number", min: 0, max: 60, step: 0.5,
        text: "How many hours a week do you spend on this class outside of class?", hint: "Example: 3" },
      { id: "ssc", col: "Start Stop Continue", type: "text", maxlen: 1000,
        text: "What is one thing I should START, STOP, or CONTINUE doing in class?" },
      { id: "anything", col: "Anything Else", type: "text", optional: true, maxlen: 1000,
        text: "Anything else?", hint: "Optional." }
    ]
  },

  end: {
    title: "End-of-Semester Survey",
    intro: "7 questions, about 4 minutes. Anonymous. Questions 1 and 2 are the same as on Day 1, so we can see how much changed.",
    sheet: "End-of-Semester",
    once: "device",
    questions: [
      { id: "excel", col: "Excel Level (1-5)", type: "choice", style: "list",
        text: "What is your Excel level now?", options: EXCEL_LEVELS },
      { id: "stat", col: "Statistics Level (1-5)", type: "choice", style: "list",
        text: "What is your statistics level now?", options: STAT_LEVELS },
      { id: "skills", col: "Job Skill", type: "multi", none: "None yet",
        text: "Which skills could you use in an internship or job now?", hint: "Check all that apply.",
        options: [{ t: "Cleaning and organizing raw business data", v: "Cleaning data" },
                  { t: "Summarizing data with PivotTables", v: "PivotTables" },
                  { t: "Building and explaining confidence intervals", v: "Confidence intervals" },
                  { t: "Running hypothesis tests (z and t tests) in Excel", v: "Hypothesis tests" },
                  { t: "Running and explaining regression", v: "Regression" },
                  { t: "Turning statistical results into business recommendations", v: "Recommendations" },
                  { t: "None of these yet", v: "None yet" }] },
      { id: "connect", col: "Real Business Connection (1-5)", type: "choice", style: "pills",
        text: "How well did the datasets and examples connect statistics to real business decisions?",
        options: scale5_("Very poorly", "Very well") },
      { id: "helped", col: "Helped Most", type: "choice", style: "list",
        text: "Which part of the course helped you learn the most?",
        options: [{ t: "In-class Excel labs and demos", v: "Labs and demos" },
                  { t: "Homework assignments", v: "Homework" },
                  { t: "Projects (Project 1 and the final group project)", v: "Projects" },
                  { t: "Lecture explanations", v: "Lectures" }] },
      { id: "advice", col: "Advice for Next Semester", type: "text", maxlen: 1000,
        text: "What advice would you give a student taking this class next semester?" },
      { id: "anything", col: "Anything Else", type: "text", optional: true, maxlen: 1000,
        text: "Anything else?", hint: "Optional." }
    ]
  }
};

/* Column headers for a survey's tab in the Google Sheet. */
function surveyHeader(spec) {
  var h = ["Response #"];
  spec.questions.forEach(function (q) {
    if (q.type === "multi") {
      q.options.forEach(function (o) { h.push(q.col + ": " + o.v); });
      if (q.other) h.push(q.col + ": Other (text)");
    } else {
      h.push(q.col);
    }
  });
  h.push("Submitted");
  return h;
}

/* Text that starts with = + - @ would become a formula in the Sheet; a leading ' keeps it as text. */
function safeText_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/*
 * Check one submission. p is an object of strings: p[q.id] for each question
 * (check boxes joined with "|"), plus p[q.id + "_other"] for an "Other" text box.
 * Returns { values: [...] } in header order (without Response # and Submitted), or { error: "..." }.
 */
function checkAnswers(spec, p) {
  var values = [];
  for (var i = 0; i < spec.questions.length; i++) {
    var q = spec.questions[i], n = i + 1;
    var raw = String(p[q.id] == null ? "" : p[q.id]).trim();

    if (q.type === "choice") {
      var hit = null;
      q.options.forEach(function (o) { if (String(o.v) === raw) hit = o; });
      if (!hit) return { error: "Please answer question " + n + "." };
      values.push(hit.v);

    } else if (q.type === "multi") {
      var picked = raw === "" ? [] : raw.split("|");
      var allowed = q.options.map(function (o) { return String(o.v); });
      for (var k = 0; k < picked.length; k++) {
        if (allowed.indexOf(picked[k]) < 0) return { error: "Please check your answer to question " + n + "." };
      }
      if (picked.length === 0) return { error: "Please check at least one box in question " + n + "." };
      if (q.max && picked.length > q.max) return { error: "Question " + n + ": check up to " + q.max + " boxes." };
      if (q.none && picked.indexOf(q.none) >= 0 && picked.length > 1) {
        return { error: "Question " + n + ": \u201c" + q.none + "\u201d can't be checked with other boxes." };
      }
      q.options.forEach(function (o) { values.push(picked.indexOf(String(o.v)) >= 0 ? 1 : 0); });
      if (q.other) {
        var other = String(p[q.id + "_other"] == null ? "" : p[q.id + "_other"]).trim().slice(0, 200);
        if (picked.indexOf("Other") >= 0 && other === "") return { error: "Question " + n + ": please type your \u201cOther\u201d topic." };
        if (picked.indexOf("Other") < 0) other = "";
        values.push(safeText_(other));
      }

    } else if (q.type === "number") {
      var x = Number(raw);
      if (raw === "" || !isFinite(x) || x < q.min || x > q.max) {
        return { error: "Question " + n + ": type a number from " + q.min + " to " + q.max + "." };
      }
      values.push(x);

    } else if (q.type === "text") {
      if (raw === "" && !q.optional) return { error: "Please answer question " + n + "." };
      if (raw.length > q.maxlen) return { error: "Question " + n + ": please keep it under " + q.maxlen + " characters." };
      values.push(safeText_(raw));
    }
  }
  return { values: values };
}
