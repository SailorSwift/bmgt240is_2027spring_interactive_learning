/*
 * Draws a survey from survey-config.js and sends the answers to Google Apps Script.
 * The page says which survey it is with <body data-survey="day1"> (or weekly, mid, end).
 */

// Paste your Google Apps Script web app URL here (README.md, step 3). It ends in /exec.
var SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxgiSD-veETWp3B8CILkxiZDo_OeCliepH46l9JZ6KqeL9LVmYAu8s_LQ1zmB4EzNb2Jw/exec";

(function () {
  var key = document.body.getAttribute("data-survey");
  var spec = SURVEYS[key];
  var root = document.getElementById("survey");

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var a in (attrs || {})) e.setAttribute(a, attrs[a]);
    if (text != null) e.textContent = text;
    return e;
  }

  // ---------- draw ----------
  document.title = "BMGT 240IS · " + spec.title;
  var head = el("header", { "class": "brand" });
  head.appendChild(el("div", { "class": "course" }, "BMGT 240IS · Business Analytics"));
  head.appendChild(el("h1", null, spec.title));
  head.appendChild(el("p", null, spec.intro));
  root.appendChild(head);

  var form = el("form", { novalidate: "" });
  root.appendChild(form);

  var codeCard = el("div", { "class": "card" });
  codeCard.appendChild(el("label", { "class": "q", "for": "code" }, "Class code"));
  codeCard.appendChild(el("p", { "class": "hint" }, "Your instructor will give it to you in class."));
  codeCard.appendChild(el("input", { type: "text", id: "code", name: "code", autocomplete: "off", required: "" }));
  form.appendChild(codeCard);

  spec.questions.forEach(function (q, i) {
    var n = i + 1;
    if (spec.parts && spec.parts[n]) form.appendChild(el("h2", { "class": "part" }, spec.parts[n]));
    var box, legend;
    if (q.type === "choice" && q.style !== "select" || q.type === "multi") {
      box = el("fieldset", { "class": "card", id: "q-" + q.id });
      legend = el("legend", { "class": "q" });
    } else {
      box = el("div", { "class": "card", id: "q-" + q.id });
      legend = el("label", { "class": "q", "for": "in-" + q.id });
    }
    legend.appendChild(el("span", { "class": "num" }, n + "."));
    legend.appendChild(document.createTextNode(q.text));
    box.appendChild(legend);
    if (q.hint) box.appendChild(el("p", { "class": "hint" }, q.hint));

    if (q.type === "choice" && q.style === "select") {
      var s = el("select", { id: "in-" + q.id, name: q.id });
      s.appendChild(el("option", { value: "" }, "Choose one"));
      q.options.forEach(function (o) { s.appendChild(el("option", { value: String(o.v) }, o.t)); });
      box.appendChild(s);
    } else if (q.type === "choice" || q.type === "multi") {
      var wrap = el("div", { "class": "opts " + (q.style || "list") });
      q.options.forEach(function (o) {
        var lab = el("label");
        var inp = el("input", { type: q.type === "choice" ? "radio" : "checkbox", name: q.id, value: String(o.v) });
        lab.appendChild(inp);
        lab.appendChild(el("span", null, o.t));
        wrap.appendChild(lab);
      });
      box.appendChild(wrap);
      if (q.other) {
        var ot = el("input", { type: "text", name: q.id + "_other", "class": "other", maxlength: "200",
                               placeholder: "Your other topic", "aria-label": "Other topic" });
        ot.hidden = true;
        box.appendChild(ot);
      }
      if (q.type === "multi") box.addEventListener("change", function (ev) { tidyMulti(q, box, ev.target); });
    } else if (q.type === "number") {
      box.appendChild(el("input", { type: "number", id: "in-" + q.id, name: q.id, min: q.min, max: q.max,
                                    step: q.step, inputmode: q.step < 1 ? "decimal" : "numeric" }));
    } else if (q.type === "text") {
      box.appendChild(el("textarea", { id: "in-" + q.id, name: q.id, maxlength: q.maxlen }));
    }
    form.appendChild(box);
  });

  var go = el("button", { type: "submit", "class": "submit" }, "Submit");
  var msg = el("div", { "class": "msg", role: "status", "aria-live": "polite" });
  form.appendChild(go);
  form.appendChild(msg);
  form.appendChild(el("p", { "class": "note" },
    spec.once === "week" ? "One check-in per week from this device. Answers are saved without your name."
                         : "You can submit once from this device. Answers are saved without your name."));

  // "None" clears the other boxes, "up to 3" stops a 4th, "Other" shows its text box.
  function tidyMulti(q, box, changed) {
    var boxes = box.querySelectorAll("input[type=checkbox]");
    if (q.none && changed.checked) {
      boxes.forEach(function (b) {
        if (changed.value === q.none ? b !== changed : b.value === q.none) b.checked = false;
      });
    }
    if (q.max) {
      var count = 0; boxes.forEach(function (b) { if (b.checked) count++; });
      boxes.forEach(function (b) { b.disabled = !b.checked && count >= q.max; });
    }
    if (q.other) {
      var on = box.querySelector("input[value=Other]").checked, ot = box.querySelector(".other");
      ot.hidden = !on; if (!on) ot.value = "";
    }
  }

  // ---------- submit ----------
  function show(text, ok) { msg.textContent = text; msg.className = "msg " + (ok ? "ok" : "err"); }
  function read() {
    var fd = new FormData(form), p = { form: key };
    spec.questions.forEach(function (q) {
      p[q.id] = q.type === "multi" ? fd.getAll(q.id).join("|") : (fd.get(q.id) || "");
      if (q.other) p[q.id + "_other"] = fd.get(q.id + "_other") || "";
    });
    p.code = fd.get("code") || "";
    return p;
  }
  function doneKey(p) { return "bmgt240-" + key + (spec.once === "week" ? "-week" + p.week : "") + "-done"; }

  if (spec.once === "device" && localStorage.getItem(doneKey({}))) {
    show("Thank you! You already submitted this survey from this device.", true);
    go.disabled = true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    form.querySelectorAll(".flag").forEach(function (c) { c.classList.remove("flag"); });
    var p = read();
    if (!p.code.trim()) { show("Please type the class code at the top.", false); codeCard.classList.add("flag"); return; }
    var r = checkAnswers(spec, p);
    if (r.error) {
      show(r.error, false);
      var m = /question (\d+)/i.exec(r.error);
      if (m) {
        var card = document.getElementById("q-" + spec.questions[m[1] - 1].id);
        card.classList.add("flag");
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    if (localStorage.getItem(doneKey(p))) {
      show(spec.once === "week" ? "You already checked in for Week " + p.week + " from this device." : "You already submitted this survey.", false);
      return;
    }
    if (SCRIPT_URL.indexOf("PASTE") === 0) { show("This survey is not connected yet. Please tell your instructor.", false); return; }

    go.disabled = true; go.textContent = "Saving…";
    var body = new FormData();
    for (var k in p) body.append(k, p[k]);
    fetch(SCRIPT_URL, { method: "POST", body: body })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.result === "success") {
          localStorage.setItem(doneKey(p), "1");
          if (spec.once === "week") {
            form.reset(); go.disabled = false; go.textContent = "Submit";
            show("Thank you! Week " + p.week + " is saved. See you next week.", true);
          } else {
            form.querySelectorAll("input,select,textarea").forEach(function (x) { x.disabled = true; });
            go.textContent = "Submitted";
            show("Thank you! Your answers were saved.", true);
          }
        } else {
          show(data.error || "Something went wrong. Please try again.", false);
          go.disabled = false; go.textContent = "Submit";
        }
      })
      .catch(function () {
        show("Could not reach the server. Check your internet and try again.", false);
        go.disabled = false; go.textContent = "Submit";
      });
  });
})();
