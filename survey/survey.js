// Interview for the chore game study. Static page, no dependencies.
// The researcher runs it: reads each question aloud (Dutch or English), clicks the answer and can add a note.
//
// Storage: every finished form is saved on this device first (localStorage), then uploaded to Supabase through
// the insert-only function submit_questionnaire() (Database/supabase_questionnaire.sql in the private thesis repo).
// The Supabase address and publishable key are typed in once on the lab laptop (researcher setup) and kept in
// this browser only: they are never part of the public repo. Failed uploads stay queued and retry later.
(function () {
  "use strict";

  var SITE_VERSION = "interview-2026-12-21";
  var K_LANG = "survey.lang.v1";
  var K_SETTINGS = "survey.settings.v1";
  var K_RESPONSES = "survey.responses.v1";
  var K_DRAFT = "survey.draft.v1";
  var PARTICIPANT_RE = /^(P\d{2}|PILOT\d{1,2}|TEST\d{1,2})$/;

  var app = document.getElementById("app");
  var forms = window.SURVEY_FORMS, scales = window.SURVEY_SCALES;
  var state = null; // { participant, form, page, answers, startedAt, responseId, lang }

  // Texts are plain strings or { en, nl }. Stored answers never depend on the language.
  function lang() { return (state && state.lang) || load(K_LANG, "nl"); }
  function L(x) {
    if (x === null || x === undefined) return "";
    if (typeof x === "string" || Array.isArray(x)) return x;
    return x[lang()] !== undefined ? x[lang()] : x.en;
  }

  // ------------------------------------------------------------------ storage
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function settings() { return load(K_SETTINGS, { url: "", key: "" }); }
  function responses() { return load(K_RESPONSES, []); }
  function pending() { return responses().filter(function (r) { return !r.uploaded; }); }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  // ------------------------------------------------------------------ upload
  function rpc(name, body) {
    var s = settings();
    if (!s.url || !s.key) return Promise.reject(new Error("Supabase is not set up on this device"));
    return fetch(s.url.replace(/\/+$/, "") + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": s.key, "Authorization": "Bearer " + s.key },
      body: JSON.stringify(body || {})
    }).then(function (res) {
      return res.text().then(function (text) {
        if (!res.ok) {
          var msg = text;
          try { msg = JSON.parse(text).message || text; } catch (e) { /* keep text */ }
          throw new Error("HTTP " + res.status + ": " + String(msg).slice(0, 160));
        }
        return text;
      });
    });
  }

  var uploading = false;
  function uploadPending() {
    if (uploading) return Promise.resolve();
    var todo = pending();
    if (!todo.length) return Promise.resolve();
    uploading = true;
    var chain = Promise.resolve();
    todo.forEach(function (r) {
      chain = chain.then(function () {
        return rpc("submit_questionnaire", { p_row: r.row }).then(function () {
          var all = responses();
          all.forEach(function (x) { if (x.row.response_id === r.row.response_id) { x.uploaded = true; x.error = ""; x.uploadedAt = new Date().toISOString(); } });
          save(K_RESPONSES, all);
        }, function (err) {
          var all = responses();
          all.forEach(function (x) { if (x.row.response_id === r.row.response_id) { x.error = String(err.message || err); } });
          save(K_RESPONSES, all);
        });
      });
    });
    return chain.then(function () { uploading = false; }, function () { uploading = false; });
  }

  // ------------------------------------------------------------------ scoring
  function round3(v) { return Math.round(v * 1000) / 1000; }
  function scores(answers) {
    var out = {}, raw = {};
    window.SURVEY_SCORING.forEach(function (s) {
      var vals = [];
      s.items.forEach(function (id) {
        var v = answers[id];
        if (typeof v !== "number") return;
        var reversed = s.reverseFrom && (!s.reverse || s.reverse.indexOf(id) >= 0);
        vals.push(reversed ? s.reverseFrom - v : v);
      });
      raw[s.id] = vals.length >= s.items.length - 1 && vals.length > 0
        ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null;
      out[s.id] = raw[s.id] === null ? null : round3(raw[s.id]);
    });
    // UES-SF overall: mean of the four subscale scores (unrounded).
    var ues = ["ues_fa", "ues_pu", "ues_ae", "ues_rw"].map(function (k) { return raw[k]; });
    out.ues_overall = ues.every(function (v) { return v !== null; })
      ? round3(ues.reduce(function (a, b) { return a + b; }, 0) / 4) : null;
    return out;
  }

  // ------------------------------------------------------------------ helpers
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function render(nodes) {
    app.innerHTML = "";
    nodes.forEach(function (n) { if (n) app.appendChild(n); });
    window.scrollTo(0, 0);
  }
  function fmtTime(iso) { return iso ? new Date(iso).toLocaleString() : ""; }

  // ------------------------------------------------------------------ researcher: start screen
  function showStart(message) {
    state = null;
    save(K_DRAFT, null);
    var s = settings();
    var ready = !!(s.url && s.key);
    var waiting = pending().length;

    var pid = el("input", { type: "text", id: "pid", placeholder: "P01", autocomplete: "off", autocapitalize: "characters", spellcheck: "false" });
    var language = el("select", { id: "lang" }, [
      el("option", { value: "nl", text: "Nederlands" }),
      el("option", { value: "en", text: "English" })
    ]);
    language.value = load(K_LANG, "nl");
    var err = el("p", { class: "note bad" });

    function start() {
      var p = pid.value.trim().toUpperCase();
      if (!PARTICIPANT_RE.test(p)) { err.textContent = "Use a participant number like P01 (or PILOT1 / TEST1 for tries)."; return; }
      var done = responses().filter(function (r) { return r.row.participant === p && r.row.form === "main"; });
      if (done.length && !confirm(p + " already has an interview on this device (" + fmtTime(done[0].row.submitted_at) + "). Start again anyway?")) return;
      save(K_LANG, language.value);
      state = { participant: p, form: "main", page: -1, answers: {}, startedAt: new Date().toISOString(), responseId: uuid(), lang: language.value };
      save(K_DRAFT, state);
      showPage();
    }

    render([
      el("p", { class: "label", text: "Researcher" }),
      el("h1", { text: "Start an interview" }),
      message ? el("p", { class: "status", text: message }) : null,
      el("div", { class: "field" }, [el("label", { for: "pid", text: "Participant number" }), pid]),
      el("div", { class: "field" }, [el("label", { for: "lang", text: "Language of the interview" }), language]),
      err,
      el("div", { class: "nav" }, [el("button", { class: "button", text: "Start the interview", onclick: start })]),
      el("p", { class: "note" }, [
        ready ? el("span", { class: "ok", text: "Supabase backup on. " }) : el("span", { class: "bad", text: "Supabase backup not set up on this device: answers are only saved here. " }),
        waiting ? el("span", { class: "bad", text: waiting + " answer(s) waiting to upload. " }) : null,
        el("button", { class: "small-link", text: "Setup and saved answers", onclick: showSetup })
      ])
    ]);
    pid.focus();
    pid.addEventListener("keydown", function (e) { if (e.key === "Enter") start(); });
  }

  // ------------------------------------------------------------------ researcher: setup + saved answers
  function showSetup() {
    var s = settings();
    var url = el("input", { type: "url", id: "url", placeholder: "https://<project>.supabase.co", value: s.url || "", spellcheck: "false" });
    var key = el("input", { type: "password", id: "key", placeholder: s.key ? "(saved - leave empty to keep)" : "sb_publishable_...", autocomplete: "off" });
    var status = el("p", { class: "note" });

    function store() {
      var next = { url: url.value.trim(), key: key.value.trim() || s.key || "" };
      save(K_SETTINGS, next); s = next; key.value = "";
      key.setAttribute("placeholder", s.key ? "(saved - leave empty to keep)" : "sb_publishable_...");
    }
    function test() {
      store();
      status.className = "note"; status.textContent = "Testing...";
      rpc("questionnaire_ping", {}).then(function () {
        status.className = "note ok"; status.textContent = "Connected: answers will be backed up to Supabase.";
      }, function (e) {
        status.className = "note bad"; status.textContent = "Not reachable: " + e.message + ". Did you run supabase_questionnaire.sql?";
      });
    }
    function retry() {
      status.className = "note"; status.textContent = "Uploading...";
      uploadPending().then(function () { showSetup(); });
    }

    var rows = responses().slice().reverse();
    var table = el("table", { class: "responses" }, [
      el("tr", {}, [el("th", { text: "Participant" }), el("th", { text: "Form" }), el("th", { text: "Finished" }), el("th", { text: "Supabase" })])
    ].concat(rows.map(function (r) {
      return el("tr", {}, [
        el("td", { text: r.row.participant }), el("td", { text: r.row.form }), el("td", { text: fmtTime(r.row.submitted_at) }),
        el("td", { class: r.uploaded ? "ok" : "bad", text: r.uploaded ? "uploaded" : ("waiting" + (r.error ? " (" + r.error + ")" : "")) })
      ]);
    })));

    render([
      el("p", { class: "label", text: "Researcher" }),
      el("h1", { text: "Setup" }),
      el("p", { class: "note", text: "Stored in this browser only (never in the public repo). Use the project URL and the publishable key from Supabase > Project Settings > API." }),
      el("div", { class: "field" }, [el("label", { for: "url", text: "Supabase project URL" }), url]),
      el("div", { class: "field" }, [el("label", { for: "key", text: "Publishable key" }), key]),
      el("div", { class: "row" }, [
        el("button", { class: "button", text: "Save and test", onclick: test }),
        el("button", { class: "button secondary", text: "Upload waiting answers", onclick: retry })
      ]),
      status,
      el("h1", { text: "Saved on this device", style: "margin-top:28px;font-size:1.3rem" }),
      el("p", { class: "note", text: rows.length + " form(s). The local copy stays here as a backup; download it after each test day." }),
      el("div", { class: "row", style: "margin-top:10px" }, [
        el("button", { class: "button secondary", text: "Download CSV", onclick: downloadCsv }),
        el("button", { class: "button secondary", text: "Download JSON", onclick: downloadJson })
      ]),
      table,
      el("div", { class: "nav" }, [el("button", { class: "button secondary", text: "Back", onclick: function () { showStart(); } })])
    ]);
  }

  function download(name, text, type) {
    var a = el("a", { href: URL.createObjectURL(new Blob([text], { type: type })), download: name });
    document.body.appendChild(a); a.click(); a.remove();
  }
  function downloadJson() {
    download("questionnaire_" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(responses(), null, 2), "application/json");
  }
  function downloadCsv() {
    // Every item, plus a note column for the clicked ones; "background" ids are kept for forms saved before 2026-12-21.
    var itemIds = [];
    Object.keys(forms).forEach(function (f) {
      forms[f].pages.forEach(function (p) {
        p.items.forEach(function (i) {
          itemIds.push(i.id);
          if (i.type !== "text" && i.type !== "check") itemIds.push(i.id + "_note");
        });
      });
    });
    var scoreIds = window.SURVEY_SCORING.map(function (s) { return s.id; }).concat(["ues_overall"]);
    var head = ["response_id", "participant", "form", "lang", "started_at", "submitted_at", "duration_s", "uploaded"].concat(itemIds, scoreIds);
    var esc = function (v) {
      if (v === null || v === undefined) return "";
      v = String(v);
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    };
    var lines = [head.join(",")].concat(responses().map(function (r) {
      var row = r.row;
      return [row.response_id, row.participant, row.form, row.answers._lang || "en", row.started_at, row.submitted_at, row.duration_s, r.uploaded ? "yes" : "no"]
        .concat(itemIds.map(function (id) { return row.answers[id]; }), scoreIds.map(function (id) { return (row.scores || {})[id]; }))
        .map(esc).join(",");
    }));
    download("questionnaire_" + new Date().toISOString().slice(0, 10) + ".csv", "﻿" + lines.join("\r\n"), "text/csv");
  }

  // ------------------------------------------------------------------ participant: pages
  function scaleInput(item, scaleId) {
    var sc = scales[scaleId], labels = L(sc.labels);
    var wrap = el("div", { class: "scale", role: "radiogroup", "aria-label": L(item.text), style: "grid-template-columns:repeat(" + sc.values.length + ",1fr)" });
    sc.values.forEach(function (v, i) {
      var b = el("button", { type: "button", role: "radio", "aria-pressed": String(state.answers[item.id] === v), "aria-label": (labels[i] || String(i + 1)) },
        [sc.numbered ? el("span", { class: "n", text: String(i + 1) }) : null, labels[i] || ""]);
      b.addEventListener("click", function () {
        state.answers[item.id] = v;
        save(K_DRAFT, state);
        Array.prototype.forEach.call(wrap.children, function (c) { c.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        b.closest(".item").classList.remove("missing");
      });
      wrap.appendChild(b);
    });
    var ends = el("div", { class: "scale-ends" }, [el("span", { text: labels[0] }), el("span", { text: labels[labels.length - 1] })]);
    return [wrap, ends];
  }

  function itemNode(item, page) {
    var children = [el("p", { class: "q", text: L(item.text) })];
    if (item.type === "text") {
      var ta = el("textarea", { "aria-label": L(item.text) });
      ta.value = state.answers[item.id] || "";
      ta.addEventListener("input", function () { state.answers[item.id] = ta.value; save(K_DRAFT, state); });
      children.push(ta);
      children.push(el("p", { class: "note probes", text: L(window.SURVEY_PROBES) }));
    } else if (item.type === "check") {
      var cb = el("input", { type: "checkbox", id: "cb-" + item.id });
      cb.checked = state.answers[item.id] === true;
      cb.addEventListener("change", function () {
        if (cb.checked) state.answers[item.id] = true; else delete state.answers[item.id];
        save(K_DRAFT, state);
        cb.closest(".item").classList.remove("missing");
      });
      children = [el("label", { class: "check", for: "cb-" + item.id }, [cb, " ", L(item.text)])];
    } else if (item.type === "number") {
      var inp = el("input", { type: "number", min: item.min, max: item.max, inputmode: "numeric", "aria-label": L(item.text) });
      if (typeof state.answers[item.id] === "number") inp.value = state.answers[item.id];
      inp.addEventListener("input", function () {
        var n = parseInt(inp.value, 10);
        if (isNaN(n)) delete state.answers[item.id]; else state.answers[item.id] = n;
        save(K_DRAFT, state);
      });
      children.push(el("div", {}, [inp, el("span", { class: "suffix", text: L(item.suffix) })]));
    } else if (item.type === "choice") {
      var box = el("div", { class: "choice", role: "radiogroup", "aria-label": L(item.text) });
      item.options.forEach(function (o) {
        var value = typeof o === "string" ? o : o.v;   // the stored value is the same in every language
        var b = el("button", { type: "button", role: "radio", "aria-pressed": String(state.answers[item.id] === value), text: typeof o === "string" ? o : L(o) });
        b.addEventListener("click", function () {
          state.answers[item.id] = value; save(K_DRAFT, state);
          Array.prototype.forEach.call(box.children, function (c) { c.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true");
          b.closest(".item").classList.remove("missing");
        });
        box.appendChild(b);
      });
      children.push(box);
    } else {
      children = children.concat(scaleInput(item, page.scale));
    }
    if (item.type !== "text" && item.type !== "check") children.push(noteNode(item));
    return el("div", { class: "item", "data-id": item.id }, children);
  }

  // A researcher note under a clicked question (what the participant added, or why an answer is unsure).
  function noteNode(item) {
    var key = item.id + "_note";
    var ta = el("textarea", { class: "item-note", "aria-label": "Note", placeholder: "Note (optional)" });
    ta.value = state.answers[key] || "";
    ta.addEventListener("input", function () {
      if (ta.value.trim()) state.answers[key] = ta.value; else delete state.answers[key];
      save(K_DRAFT, state);
    });
    var shown = !!ta.value;
    var wrap = el("div", { class: "note-wrap" + (shown ? " open" : "") });
    var toggle = el("button", { type: "button", class: "small-link", text: shown ? "Note" : "+ Note", onclick: function () {
      wrap.classList.add("open"); toggle.textContent = "Note"; ta.focus();
    } });
    wrap.appendChild(toggle); wrap.appendChild(ta);
    return wrap;
  }

  function answered(item) {
    var v = state.answers[item.id];
    if (item.type === "number") return typeof v === "number" && v >= item.min && v <= item.max;
    if (item.type === "check") return v === true;
    return v !== undefined && v !== null && v !== "";
  }

  function showPage() {
    var f = forms[state.form];
    if (state.page < 0 && !f.welcome) state.page = 0;
    var total = f.pages.length;

    if (state.page < 0) {
      render([
        langBar(),
        el("p", { class: "label", text: f.title + " - " + state.participant }),
        el("h1", { text: lang() === "nl" ? "Voor je begint" : "Before you start" }),
        el("p", { class: "lead", text: L(f.welcome) }),
        el("div", { class: "nav" }, [el("button", { class: "button", text: "Start", onclick: function () { state.page = 0; save(K_DRAFT, state); showPage(); } })])
      ]);
      return;
    }

    var page = f.pages[state.page];
    var last = state.page === total - 1;
    var items = page.items.map(function (i) { return itemNode(i, page); });

    function next() {
      var firstMissing = null;
      page.items.forEach(function (i, idx) {
        if (!i.optional && !answered(i)) { items[idx].classList.add("missing"); firstMissing = firstMissing || items[idx]; }
      });
      if (firstMissing) { firstMissing.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      if (last) { finish(); return; }
      state.page++; save(K_DRAFT, state); showPage();
    }
    function back() { state.page--; save(K_DRAFT, state); showPage(); }

    var script = page.script ? el("div", { class: "script" }, L(page.script).map(function (t) { return el("p", { text: t }); })) : null;
    render([
      langBar(),
      el("p", { class: "label", text: f.title + " - " + state.participant + (total > 1 ? " - " + L(page.title) : "") }),
      total > 1 ? el("div", { class: "progress" }, [el("div", { style: "width:" + Math.round(state.page / total * 100) + "%" })]) : null,
      page.say ? el("p", { class: "say" }, [el("span", { class: "say-tag", text: lang() === "nl" ? "Voorlezen" : "Read aloud" }), L(page.say)]) : null,
      page.note ? el("p", { class: "note", text: page.note }) : null,
      script
    ].concat(items, [
      el("div", { class: "nav" }, [
        state.page > 0 || f.welcome ? el("button", { class: "button secondary", text: "Back", onclick: back }) : null,
        el("button", { class: "button", text: last ? "Save interview" : "Next", onclick: next })
      ])
    ]));
  }

  // Switch the reading language at any point; answers stay as they are.
  function langBar() {
    function pick(l) { return function () { state.lang = l; save(K_LANG, l); save(K_DRAFT, state); showPage(); }; }
    return el("div", { class: "lang-bar" }, [
      el("button", { type: "button", class: "lang" + (lang() === "nl" ? " on" : ""), text: "NL", onclick: pick("nl") }),
      el("button", { type: "button", class: "lang" + (lang() === "en" ? " on" : ""), text: "EN", onclick: pick("en") })
    ]);
  }

  function finish() {
    var now = new Date();
    state.answers._lang = lang();
    var row = {
      response_id: state.responseId,
      participant: state.participant,
      form: state.form,
      started_at: state.startedAt,
      submitted_at: now.toISOString(),
      duration_s: Math.round((now - new Date(state.startedAt)) / 100) / 10,
      answers: state.answers,
      scores: state.form === "main" ? scores(state.answers) : {},
      site_version: SITE_VERSION
    };
    var all = responses();
    all.push({ row: row, uploaded: false, error: "" });
    save(K_RESPONSES, all);     // local copy first: an upload failure never loses answers
    save(K_DRAFT, null);
    state = null;
    uploadPending();

    render([
      el("div", { class: "center" }, [
        el("p", { class: "label", text: "Done" }),
        el("h1", { text: "Interview saved" }),
        el("p", { class: "lead", text: row.participant + " is saved on this device" + (settings().url ? " and is being backed up to Supabase." : ".") }),
        el("button", { class: "button", text: "Back to the start", onclick: function () { showStart("Saved " + row.participant + "."); } })
      ])
    ]);
  }

  // Leaving mid-form asks first; a reload resumes the draft.
  window.addEventListener("beforeunload", function (e) {
    if (state) { e.preventDefault(); e.returnValue = ""; }
  });
  window.addEventListener("online", uploadPending);

  var draft = load(K_DRAFT, null);
  if (draft && draft.participant && forms[draft.form]) { state = draft; showPage(); }
  else showStart();
  uploadPending();
  setInterval(uploadPending, 60000);
})();
