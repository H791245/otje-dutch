"use strict";
const VERSION = 7;
const $app = document.getElementById("app");
const UNITS = window.COURSE.flatMap(c => c.units.map(u => ({ ...u, level: c.level })));
const LESSONS_TO_DONE = 1, MAX_CROWN = 3, GOAL = 30, BATCH = 20, WARMUP = 10;

const MASCOT = `<svg viewBox="0 0 100 100" aria-label="Otje the otter">
<circle cx="24" cy="30" r="11" fill="#8a5a3b"/><circle cx="76" cy="30" r="11" fill="#8a5a3b"/>
<ellipse cx="50" cy="54" rx="38" ry="36" fill="#8a5a3b"/><ellipse cx="50" cy="66" rx="27" ry="21" fill="#f1dcc0"/>
<circle cx="36" cy="46" r="5.5" fill="#222"/><circle cx="64" cy="46" r="5.5" fill="#222"/><circle cx="38" cy="44" r="1.8" fill="#fff"/><circle cx="66" cy="44" r="1.8" fill="#fff"/>
<ellipse cx="50" cy="59" rx="8" ry="5.5" fill="#3a2418"/><path d="M39 70q11 10 22 0" stroke="#3a2418" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M22 62l-14-3M22 69l-13 3M78 62l14-3M78 69l13 3" stroke="#3a2418" stroke-width="1.5"/>
<path d="M28 88h44l-6 12H34z" fill="#ff8a1f"/></svg>`;

/* ---------- saved progress ---------- */
const KEY = "otje-v1";
const blank = () => ({ crowns: {}, xp: 0, streak: 0, last: "", day: "", dayXp: 0, sound: true, passed: {}, verbs: {} });
let S = blank();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) { /* corrupt or blocked storage: start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };

navigator.storage?.persist?.().catch(() => {}); // ask the browser not to evict saved progress

// Turns pasted backup text into saved progress; null if it isn't a backup.
function readBackup(text) {
  let d;
  try { d = JSON.parse(text.trim()); } catch (e) { return null; }
  if (!d || typeof d.crowns !== "object" || !d.crowns || !Number.isFinite(d.xp)) return null;
  const s = blank(), num = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  for (const k of ["xp", "streak", "dayXp"]) s[k] = num(d[k]);
  for (const v of window.VERBS) if (d.verbs?.[v.inf]) s.verbs[v.inf] = 1;
  for (const k of ["last", "day"]) s[k] = String(d[k] || "");
  s.sound = d.sound !== false;
  s.passed = { A1: !!d.passed?.A1 };
  for (const [id, c] of Object.entries(d.crowns)) s.crowns[id] = Math.min(MAX_CROWN, num(c));
  return s;
}

const dayStr = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toLocaleDateString("sv"); };
const streakNow = () => (S.last === dayStr() || S.last === dayStr(-1)) ? S.streak : 0;
const todayXp = () => S.day === dayStr() ? S.dayXp : 0;
function addXp(n) {
  const today = dayStr();
  S.streak = S.last === today ? S.streak : streakNow() + 1;
  S.last = today;
  S.dayXp = todayXp() + n; S.day = today; S.xp += n;
}
const crownOf = u => S.crowns[u.id] || 0;
function unlocked(i) {
  if (i === 0 || crownOf(UNITS[i]) > 0 || UNITS[i].level === "Book" && UNITS[i - 1].level !== "Book") return true;
  const u = UNITS[i];
  if (u.level === "A2" && UNITS[i - 1].level === "A1" && S.passed.A1) return true;
  return crownOf(UNITS[i - 1]) >= LESSONS_TO_DONE;
}

/* ---------- speech ---------- */
let voices = [];
const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
loadVoices();
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = loadVoices;
// iPhone quirks handled here: the engine can sit paused, speaking right after cancel() can be dropped,
// and an utterance with no live reference can be cut off.
let utterance = null;
function speak(text, rate = 0.9, report) {
  const synth = window.speechSynthesis;
  if (!synth) return report?.("This browser has no speech support.");
  if (!S.sound) return report?.("Sound is switched off above.");
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older iOS */ }
  if (synth.speaking || synth.pending) synth.cancel();
  if (!voices.length) loadVoices();
  utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "nl-NL"; utterance.rate = rate;
  const v = voices.find(v => v.lang.replace("_", "-") === "nl-NL") || voices.find(v => v.lang.startsWith("nl"));
  if (v) utterance.voice = v;
  if (report) {
    const info = `${voices.length} voices, Dutch: ${v ? v.name : "none found"}.`;
    let heard = false;
    utterance.onstart = () => { heard = true; report(`Playing. ${info} Silent? Turn off silent mode and raise the volume.`); };
    utterance.onerror = e => { heard = true; report(`Speech error "${e.error}". ${info}`); };
    setTimeout(() => { if (!heard) report(`Speech never started. ${info}`); }, 2500);
    report(`Starting… ${info}`);
  }
  synth.resume();
  synth.speak(utterance);
}

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const first = s => s.split("|")[0];
const h = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };

function normalize(s, lang) {
  s = s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’‘]/g, "'");
  if (lang === "en") {
    s = s.replace(/\bcan't\b/g, "cannot").replace(/\bcan not\b/g, "cannot").replace(/\bwon't\b/g, "will not").replace(/n't\b/g, " not")
      .replace(/\bi'm\b/g, "i am").replace(/'re\b/g, " are").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have").replace(/'d\b/g, " would")
      .replace(/\b(it|he|she|that|what|there|where)'s\b/g, "$1 is");
  }
  return s.replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
}
function oneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
// returns "ok", "typo" or "no"
function grade(given, accepted, lang, typed) {
  const g = normalize(given, lang), opts = accepted.split("|").map(o => normalize(o, lang));
  if (opts.includes(g)) return "ok";
  if (!typed) return "no";
  const gw = g.split(" ");
  const typo = opts.some(o => {
    const ow = o.split(" ");
    if (ow.length !== gw.length) return false;
    const off = ow.map((w, i) => [w, gw[i]]).filter(([a, b]) => a !== b);
    return off.length === 1 && off[0][0].length >= 5 && oneEdit(off[0][0], off[0][1]);
  });
  return typo ? "typo" : "no";
}
const tokens = s => first(s).split(/\s+/).map(w => w.replace(/[.,!?…]+$/g, "")).filter(Boolean);

/* ---------- irregular verbs ---------- */
const batches = Array.from({ length: Math.ceil(window.VERBS.length / BATCH) }, (_, i) => window.VERBS.slice(i * BATCH, (i + 1) * BATCH));
const learned = list => list.filter(v => S.verbs[v.inf]).length;
const batchNow = () => batches.findIndex(b => learned(b) < b.length); // -1 once every verb is learned
// Ten verbs: the ones still to learn in the current batch, topped up with learned ones for review.
function warmup() {
  const i = batchNow(), batch = i < 0 ? window.VERBS : batches[i];
  const todo = pick(batch.filter(v => !S.verbs[v.inf]), WARMUP);
  const review = pick(window.VERBS.filter(v => S.verbs[v.inf]), WARMUP - todo.length);
  return shuffle([...todo, ...review]).map(item => ({ type: "verb", item }));
}
const verbSummary = () => batchNow() < 0 ? `All ${window.VERBS.length} learned 🎉` : `Batch ${batchNow() + 1} of ${batches.length} · ${learned(batches[batchNow()])}/${batches[batchNow()].length} learned`;
function verbList() {
  const s = sheet(`<h2>Irregular verbs</h2><div>${verbSummary()}. In total ${learned(window.VERBS)} of ${window.VERBS.length}.</div>
    <button class="btn" id="drill">Practise ${WARMUP} now</button>
    ${batches.map((b, i) => `<h3>Batch ${i + 1}</h3><table class="words">${b.map(v => `<tr><td>${S.verbs[v.inf] ? "✅" : "▫️"}</td>
      <td><b>${v.inf}</b><br><small>${esc(v.en)}</small></td><td>${first(v.past)}, ${first(v.plural)}<br>${v.aux} ${first(v.part)}</td></tr>`).join("")}</table>`).join("")}
    <button class="btn ghost" data-close>Close</button>`);
  s.querySelector("#drill").onclick = () => startSession({ mode: "verbs" });
}

/* ---------- home ---------- */
function home() {
  window.scrollTo(0, 0);
  $app.innerHTML = `<header class="top"><span>🔥 ${streakNow()}</span><span>⭐ ${S.xp} XP</span><span>❤️ ∞</span><button id="set" aria-label="Settings">⚙️</button></header>
  <div class="hello">${MASCOT}<div class="bubble"><b>Hoi!</b> I'm Otje. ${todayXp() >= GOAL ? "Daily goal reached. Goed gedaan!" : `Today: ${todayXp()} / ${GOAL} XP.`}</div></div>`;
  $app.querySelector("#set").onclick = settings;
  const vb = h(`<div class="check"><button class="btn ghost">📚 Irregular verbs<br><small>${verbSummary()}</small></button></div>`);
  vb.firstElementChild.onclick = verbList;
  $app.append(vb);
  let i = 0;
  for (const c of window.COURSE) {
    const done = c.units.filter(u => S.crowns[u.id]).length;
    $app.append(h(`<div class="level ${c.level}"><b>${c.level} · ${esc(c.title)}</b><div>${done} of ${c.units.length} chapters started</div></div>`));
    const path = h(`<div class="path ${c.level}set"></div>`);
    c.units.forEach((_, k) => {
      const u = UNITS[i], open = unlocked(i), cr = crownOf(u);
      const off = Math.round(Math.sin(k * 1.1) * 80);
      const node = h(`<button class="node ${cr ? "done" : ""}" style="transform:translateX(${off}px)" ${open ? "" : "disabled"} data-id="${u.id}">
        <span class="circle">${open ? u.emoji : "🔒"}${cr ? `<span class="crown">👑 ${cr}</span>` : ""}</span><span>${esc(u.title)}</span></button>`);
      node.onclick = () => unitSheet(u);
      path.append(node); i++;
    });
    $app.append(path);
    if (c.level === "A1" && !S.passed.A1) {
      const b = h(`<div class="check"><button class="btn ghost">🏰 Know A1 already? Take the test</button></div>`);
      b.firstElementChild.onclick = () => startSession({ mode: "test", units: c.units, level: c.level });
      $app.append(b);
    }
  }
  $app.append(h(`<footer class="space"></footer>`));
}

function sheet(inner) {
  const s = h(`<div class="sheet"><div>${inner}</div></div>`);
  s.onclick = e => { if (e.target === s || e.target.dataset.close !== undefined) s.remove(); };
  $app.append(s);
  return s;
}
function unitSheet(u) {
  const cr = crownOf(u);
  const s = sheet(`<h2>${u.emoji} ${esc(u.title)} <small>${u.level}</small></h2>
    <div>Crown level ${cr} of ${MAX_CROWN}</div>
    <button class="btn" id="go">${cr >= MAX_CROWN ? "Review" : "Start lesson"}</button>
    ${u.tips.map(t => `<div class="tip">${t}</div>`).join("")}
    <table class="words">${u.words.map((w, i) => `<tr><td><button class="chip" data-w="${i}">🔊</button></td><td><b>${esc(first(w[0]))}</b></td><td>${esc(first(w[1]))}</td></tr>`).join("")}</table>
    <button class="btn ghost" data-close>Close</button>`);
  s.querySelectorAll("[data-w]").forEach(b => b.onclick = () => speak(first(u.words[b.dataset.w][0])));
  s.querySelector("#go").onclick = () => startSession({ mode: "lesson", unit: u });
}
function settings() {
  const s = sheet(`<h2>Settings</h2>
    <button class="btn ghost" id="snd">Sound: ${S.sound ? "on" : "off"}</button>
    <button class="btn ghost" id="prac">Practise mixed questions</button>
    <button class="btn ghost" id="test">Check the Dutch voice</button>
    <div class="tip" id="voice" hidden></div>
    <div class="tip">No Dutch voice? On iPhone: Settings → Accessibility → Spoken Content → Voices → Dutch.</div>
    <button class="btn ghost" id="backup">Back up progress</button>
    <button class="btn ghost" id="restore">Restore a backup</button>
    <button class="btn ghost" id="reset">Reset all progress</button>
    <button class="btn" data-close>Done</button>
    <small style="text-align:center;color:var(--mute)">Version ${VERSION}</small>`);
  s.querySelector("#snd").onclick = e => { S.sound = !S.sound; save(); e.target.textContent = `Sound: ${S.sound ? "on" : "off"}`; };
  s.querySelector("#test").onclick = () => speak("Hallo! Ik ben Otje. Hoe gaat het?", 0.9, msg => {
    const box = s.querySelector("#voice"); box.hidden = false; box.textContent = msg;
  });
  s.querySelector("#prac").onclick = practise;
  s.querySelector("#backup").onclick = async e => {
    const text = JSON.stringify(S), b = e.target;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); b.textContent = "Copied. Paste it into Notes."; }
    } catch (err) {
      if (err.name !== "AbortError") b.textContent = "Couldn't back up on this device";
    }
  };
  s.querySelector("#restore").onclick = () => {
    s.remove();
    const r = sheet(`<h2>Restore a backup</h2><p>Paste the backup text. It replaces the progress on this phone.</p>
      <textarea class="type" rows="5"></textarea><button class="btn" id="ok">Restore</button><button class="btn ghost" data-close>Cancel</button>`);
    r.querySelector("#ok").onclick = () => {
      const restored = readBackup(r.querySelector("textarea").value);
      if (!restored) { r.querySelector("p").textContent = "That isn't an Otje backup. Paste the whole text."; return; }
      S = restored; save(); home();
    };
  };
  s.querySelector("#reset").onclick = () => { if (confirm("Delete all progress?")) { S = blank(); save(); home(); } };
}
function practise() {
  const known = UNITS.filter(u => crownOf(u));
  startSession({ mode: "practice", units: known.length ? known : [UNITS[0]] });
}

/* ---------- building exercises ---------- */
function distinct(pool, item, key, n) {
  const seen = new Set([first(item[key])]);
  const out = [];
  for (const w of shuffle(pool)) if (!seen.has(first(w[key]))) { seen.add(first(w[key])); out.push(w); if (out.length === n) break; }
  return out;
}
const isNoun = w => /^(de|het) /.test(w[0]);

function makeExercise(type, u, item) {
  const words = u.words, sents = u.sentences;
  if (type === "cards" || type === "meaning") return { type, item, options: shuffle([item, ...distinct(words, item, 1, 3)]) };
  if (type === "match") return { type, pairs: distinct(words, ["", ""], 0, 5) };
  if (type === "article") return { type, item };
  if (type === "drill") return { type, item, options: shuffle(item.slice(2)) };
  if (type === "gap") {
    const t = tokens(item[0]);
    const idx = shuffle(t.map((_, i) => i)).sort((a, b) => (t[b].length > 2) - (t[a].length > 2))[0];
    const others = [...new Set(sents.flatMap(s => tokens(s[0])).map(w => w.toLowerCase()))].filter(w => w !== t[idx].toLowerCase() && w.length > 2);
    const cased = w => t[idx][0] === t[idx][0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w; // don't let a capital give it away
    return { type, item, t, idx, options: shuffle([t[idx], ...pick(others, 2).map(cased)]) };
  }
  // sentence exercises: bankEn (read Dutch), bankNl (write Dutch), listen, typeNl, typeEn
  const col = (type === "bankEn" || type === "typeEn") ? 1 : 0;
  const good = tokens(item[col]);
  const extra = [...new Set(sents.flatMap(s => tokens(s[col])))].filter(w => !good.some(g => g.toLowerCase() === w.toLowerCase()));
  return { type, item, bank: shuffle([...good, ...pick(extra, 4)]) };
}

function lessonQueue(u) {
  const cr = Math.min(crownOf(u), 2);
  const w = shuffle(u.words), s = shuffle(u.sentences);
  const nouns = shuffle(u.words.filter(isNoun));
  const plan = [
    ["cards", "cards", "meaning", "bankEn", "match", "bankEn", "cards", "gap", "bankNl", "listen", "bankEn", "bankNl"],
    ["meaning", "bankEn", "bankNl", "match", "gap", "listen", "bankNl", "typeEn", "gap", "bankNl", "listen", "typeNl"],
    ["match", "typeEn", "bankNl", "typeNl", "listen", "gap", "typeNl", "typeEn", "listen", "typeNl", "bankNl", "typeNl"],
  ][cr].slice();
  if (nouns.length >= 2) plan.splice(3, 0, "article", "article");
  const drills = shuffle(u.drills || []).slice(0, 4);
  drills.forEach((_, i) => plan.splice(2 + i * 3, 0, "drill"));
  let wi = 0, si = 0, ni = 0, di = 0;
  return plan.filter(t => S.sound || t !== "listen").map(t => {
    if (t === "article") return makeExercise(t, u, nouns[ni++]);
    if (t === "cards" || t === "meaning") return makeExercise(t, u, w[wi++ % w.length]);
    if (t === "match") return makeExercise(t, u);
    if (t === "drill") return makeExercise(t, u, drills[di++]);
    return makeExercise(t, u, s[si++ % s.length]);
  });
}
function mixedQueue(units, n) {
  const types = ["meaning", "bankEn", "bankNl", "gap", "listen", "typeNl", "typeEn"].filter(t => S.sound || t !== "listen");
  const order = shuffle(units);
  return Array.from({ length: n }, (_, i) => {
    const u = order[i % order.length], t = types[i % types.length];
    return makeExercise(t, u, pick(t === "meaning" ? u.words : u.sentences, 1)[0]);
  });
}

/* ---------- playing a session ---------- */
let G = null;
function startSession(opt) {
  document.querySelector(".sheet")?.remove();
  const verbs = opt.mode === "lesson" || opt.mode === "verbs" ? warmup() : [];
  const rest = opt.mode === "verbs" ? [] : opt.mode === "lesson" ? lessonQueue(opt.unit) : mixedQueue(opt.units, opt.mode === "test" ? 20 : 10);
  const queue = [...verbs, ...rest];
  G = { ...opt, queue, total: queue.length, done: 0, mistakes: 0, answered: 0, missed: new Set() };
  next();
}

function next() {
  if (!G.queue.length) return finish();
  if (G.mode === "test" && G.mistakes > 3) return fail("Not quite yet. More than 3 mistakes, so keep practising A1.");
  render(G.queue[0]);
}

function frame(title) {
  window.scrollTo(0, 0);
  $app.innerHTML = `<div class="bar"><button class="x" aria-label="Quit">✕</button><div class="prog"><i style="width:${100 * G.done / G.total}%"></i></div>
    <span>${G.mode === "test" ? "✖ " + G.mistakes + "/3" : "❤️ ∞"}</span></div>
    <section class="ex"><h2>${title}</h2></section><div class="foot"><button class="btn" id="check" disabled>Check</button></div>`;
  $app.querySelector(".x").onclick = () => { if (confirm("Quit? This lesson's progress is lost.")) home(); };
  return { ex: $app.querySelector(".ex"), check: $app.querySelector("#check"), foot: $app.querySelector(".foot") };
}

function sayLine(text, shown) {
  const el = h(`<div class="say"><button class="speak" aria-label="Play">🔊</button><span>${esc(shown)}</span></div>`);
  el.firstElementChild.onclick = () => speak(text);
  return el;
}

function choices(ex, check, cls, options, label) {
  let chosen = null;
  const box = h(`<div class="${cls}"></div>`);
  options.forEach(o => {
    const b = h(`<button>${label(o)}</button>`);
    b.onclick = () => {
      if (G.locked) return;
      box.querySelectorAll("button").forEach(x => x.classList.remove("sel"));
      b.classList.add("sel"); chosen = o; check.disabled = false;
    };
    box.append(b);
  });
  ex.append(box);
  return () => chosen;
}

function render(q) {
  G.locked = false;
  const it = q.item;
  const titles = { cards: () => `Which one is “${esc(first(it[1]))}”?`, meaning: () => "What does this mean?", match: () => "Tap the matching pairs",
    article: () => "de or het?", drill: () => "Choose the right verb form", gap: () => "Fill in the missing word", bankEn: () => "Translate into English", typeEn: () => "Type this in English",
    bankNl: () => "Translate into Dutch", typeNl: () => "Type this in Dutch", listen: () => "Type what you hear", verb: () => "Irregular verb warm-up" };
  const { ex, check, foot } = frame(q.type === "listen" ? "Tap what you hear" : titles[q.type]());
  const answer = (result, correct, say) => feedback(foot, result, correct, say);

  if (q.type === "cards") {
    const get = choices(ex, check, "cards", q.options, o => `<span class="em">${o[2]}</span><span>${esc(first(o[0]))}</span>`);
    ex.querySelectorAll(".cards button").forEach((b, i) => b.addEventListener("click", () => speak(first(q.options[i][0]))));
    check.onclick = () => answer(get() === it ? "ok" : "no", first(it[0]));
  } else if (q.type === "meaning") {
    ex.append(sayLine(first(it[0]), first(it[0])));
    speak(first(it[0]));
    const get = choices(ex, check, "list", q.options, o => esc(first(o[1])));
    check.onclick = () => answer(get() === it ? "ok" : "no", first(it[1]));
  } else if (q.type === "article") {
    const [art, ...rest] = first(it[0]).split(" ");
    ex.append(h(`<div class="say"><span style="font-size:44px">${it[2]}</span><span>___ <b>${esc(rest.join(" "))}</b></span></div>`));
    const get = choices(ex, check, "cards", ["de", "het"], o => `<span class="em">${o}</span>`);
    check.onclick = () => { speak(first(it[0])); answer(get() === art ? "ok" : "no", first(it[0])); };
  } else if (q.type === "verb") {
    ex.append(h(`<div class="say"><span><b>${it.inf}</b> · ${esc(it.en)}</span></div>`));
    const labels = ["Past, singular (ik …)", "Past, plural (wij …)", `Participle (${it.aux} …)`];
    const inputs = labels.map((label, i) => {
      const row = h(`<label><span class="hint">${esc(it.hints[i])}</span>${label}<input class="type" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="nl"></label>`);
      ex.append(row); return row.querySelector("input");
    });
    inputs.forEach((inp, i) => {
      inp.oninput = () => { if (!G.locked) check.disabled = inputs.some(x => !x.value.trim()); };
      inp.onkeydown = e => { if (e.key !== "Enter" || G.locked) return; e.preventDefault(); if (i < 2) inputs[i + 1].focus(); else if (!check.disabled) check.click(); };
    });
    check.onclick = () => {
      const want = [it.past, it.plural, it.part];
      const right = inputs.map((inp, i) => grade(inp.value, want[i], "nl", false) === "ok");
      inputs.forEach((inp, i) => { inp.readOnly = true; inp.blur(); inp.style.borderColor = right[i] ? "var(--good-d)" : "var(--bad-d)"; });
      const full = `${first(it.past)}, ${first(it.plural)}, ${it.aux.split("/")[0]} ${first(it.part)}`;
      answer(right.every(Boolean) ? "ok" : "no", full, full);
    };
  } else if (q.type === "drill") {
    ex.append(h(`<div>${esc(it[1])}</div>`));
    ex.append(h(`<div class="say"><span>${esc(it[0])}</span></div>`));
    const get = choices(ex, check, "list", q.options, o => esc(o));
    check.onclick = () => {
      const full = it[0].replace("___", it[2]).replace(/ \(.*\)$/, "");
      speak(full); answer(get() === it[2] ? "ok" : "no", full);
    };
  } else if (q.type === "gap") {
    ex.append(h(`<div>${esc(first(it[1]))}</div>`));
    ex.append(h(`<div class="say"><span>${esc(first(it[0]).split(/\s+/).map((w, i) => i === q.idx ? w.replace(q.t[q.idx], "_____") : w).join(" "))}</span></div>`));
    const get = choices(ex, check, "list", q.options, o => esc(o));
    check.onclick = () => { speak(it[0]); answer(get() === q.t[q.idx] ? "ok" : "no", first(it[0])); };
  } else if (q.type === "match") {
    check.style.display = "none";
    const left = shuffle(q.pairs), right = shuffle(q.pairs);
    const grid = h(`<div class="pairs"></div>`);
    let sel = null, found = 0;
    left.forEach((p, i) => [[p, 0], [right[i], 1]].forEach(([pair, side]) => {
      const b = h(`<button>${esc(first(pair[side]))}</button>`);
      b.onclick = () => {
        if (b.classList.contains("ok")) return;
        if (side === 0) speak(first(pair[0]));
        if (!sel || sel.side === side) { sel?.b.classList.remove("sel"); b.classList.add("sel"); sel = { b, pair, side }; return; }
        const other = sel; sel = null; other.b.classList.remove("sel");
        // compare by text so two entries with the same translation both count
        if (first(other.pair[1 - side]) === first(pair[1 - side]) || first(other.pair[side]) === first(pair[side])) {
          b.classList.add("ok"); other.b.classList.add("ok");
          if (++found === q.pairs.length) answer("ok", "");
        } else {
          [b, other.b].forEach(x => { x.classList.add("no"); setTimeout(() => x.classList.remove("no"), 500); });
        }
      };
      grid.append(b);
    }));
    ex.append(grid);
  } else if (q.type === "typeNl" || q.type === "typeEn") {
    const toNl = q.type === "typeNl";
    if (toNl) ex.append(h(`<div class="say"><span>${esc(first(it[1]))}</span></div>`));
    else { ex.append(sayLine(it[0], it[0])); speak(it[0]); }
    const inp = h(`<input class="type" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="${toNl ? "nl" : "en"}" placeholder="${toNl ? "In Dutch…" : "In English…"}">`);
    inp.oninput = () => { if (!G.locked) check.disabled = !inp.value.trim(); };
    inp.onkeydown = e => { if (e.key === "Enter" && !check.disabled && !G.locked) { e.preventDefault(); check.click(); } };
    ex.append(inp);
    check.onclick = () => {
      inp.blur(); inp.readOnly = true;
      const acc = toNl ? it[0] : it[1];
      answer(grade(inp.value, acc, toNl ? "nl" : "en", true), first(acc), toNl ? it[0] : null);
    };
  } else {
    const toNl = q.type !== "bankEn";
    if (q.type === "listen") {
      const row = h(`<div class="say"><button class="speak" aria-label="Play">🔊 Play</button><button aria-label="Play slowly">🐢</button></div>`);
      row.children[0].onclick = () => speak(it[0]);
      row.children[1].onclick = () => speak(it[0], 0.55);
      ex.append(row); speak(it[0]);
    } else if (q.type === "bankEn") { ex.append(sayLine(it[0], it[0])); speak(it[0]); }
    else ex.append(h(`<div class="say"><span>${esc(first(it[1]))}</span></div>`));
    const out = h(`<div class="answer"></div>`), bank = h(`<div class="bank"></div>`);
    q.bank.forEach(word => {
      const src = h(`<button class="chip">${esc(word)}</button>`);
      src.onclick = () => {
        if (G.locked || src.classList.contains("used")) return;
        src.classList.add("used");
        if (toNl) speak(word);
        const c = h(`<button class="chip">${esc(word)}</button>`);
        c.onclick = () => { if (G.locked) return; c.remove(); src.classList.remove("used"); check.disabled = !out.children.length; };
        out.append(c); check.disabled = false;
      };
      bank.append(src);
    });
    ex.append(out, bank);
    check.onclick = () => {
      const given = [...out.children].map(c => c.textContent).join(" ");
      const acc = q.type === "listen" || toNl ? it[0] : it[1];
      if (q.type === "bankNl") speak(it[0]);
      answer(grade(given, acc, toNl ? "nl" : "en", false), q.type === "listen" ? `${it[0]} = ${first(it[1])}` : first(acc));
    };
  }
}

function feedback(foot, result, correct, say) {
  G.locked = true;
  const q = G.queue.shift(), good = result !== "no";
  G.answered++;
  if (q.type === "verb") {
    // a verb counts as learned only when it is right first time; a missed one repeats before the lesson starts
    if (good && !G.missed.has(q.item.inf)) { S.verbs[q.item.inf] = 1; save(); }
    if (!good) { G.missed.add(q.item.inf); delete S.verbs[q.item.inf]; save(); }
  }
  if (good) G.done++;
  else {
    G.mistakes++;
    if (G.mode === "test") G.done++;
    else if (q.type === "verb") { const i = G.queue.findIndex(x => x.type !== "verb"); G.queue.splice(i < 0 ? G.queue.length : i, 0, q); }
    else G.queue.push(q); // missed items come back at the end
  }
  if (say) speak(say);
  if (navigator.vibrate) navigator.vibrate(good ? 20 : [60, 40, 60]);
  const msg = result === "ok" ? "Goed zo! 🎉" : result === "typo" ? `Almost! Watch the spelling: ${esc(correct)}` : `Correct answer: ${esc(correct)}`;
  foot.className = "foot " + (good ? "good" : "bad");
  foot.innerHTML = `<b>${msg}</b><button class="btn">Continue</button>`;
  foot.querySelector("button").onclick = next;
}

function finish() {
  let title = "Lesson complete!", note = "";
  const bonus = G.mistakes === 0 ? 5 : 0;
  const xp = 10 + bonus;
  addXp(xp);
  if (G.mode === "lesson") {
    const before = crownOf(G.unit);
    S.crowns[G.unit.id] = Math.min(MAX_CROWN, before + 1);
    if (before < MAX_CROWN) note = `👑 ${G.unit.title} is now crown level ${before + 1}`;
  } else if (G.mode === "verbs") {
    title = "Verbs done!"; note = verbSummary();
  } else if (G.mode === "practice") {
    title = "Practice complete!";
  } else {
    S.passed[G.level] = true;
    G.units.forEach(u => { S.crowns[u.id] = Math.max(1, crownOf(u)); });
    title = `${G.level} test passed!`; note = "A2 is unlocked.";
  }
  save();
  const acc = Math.round(100 * (G.answered - G.mistakes) / G.answered);
  end(title, `+${xp} XP${bonus ? " (perfect bonus)" : ""} · ${acc}% correct<br>🔥 ${S.streak} day streak<br>${note}`);
}
const fail = msg => end("Oeps!", msg);
function end(title, text) {
  $app.innerHTML = `<div class="end">${MASCOT}<h1>${title}</h1><p>${text}</p></div><div class="foot"><button class="btn orange">Continue</button></div>`;
  $app.querySelector("button").onclick = home;
}

home();
// iOS resumes a home-screen app without reloading it, so look for updates each time it comes back.
if ("serviceWorker" in navigator) {
  const hadWorker = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadWorker && document.querySelector(".hello") && !document.querySelector(".sheet")) location.reload(); // never mid-lesson
  });
}
