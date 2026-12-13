// ===== COURSES: which language you learn, and in which language the game talks to you =====
// (Daniel 2026-12-13.) Three courses:
//   he = learn Hebrew from English  (the first course: the game was built for it)
//   es = learn Spanish (Latin American) from English
//   de = learn German from Hebrew   (for Hebrew speakers: NO English at all)
//
// Every bilingual text in the game has two lines: the LEARNING language on top (bigger) and the
// NATIVE language under it (smaller). The game's code writes every text in English + Hebrew, as
// always. For the other courses, uiPair() below swaps the lines:
//   es: top = the Spanish (from UI_TEXT in ui-text.js), bottom = the English
//   de: top = the German  (from UI_TEXT),               bottom = the Hebrew (without nikud)
// A text that is missing from UI_TEXT shows only the native line, and goes on the UI_MISSING
// list (type UI_MISSING in the browser console to see it).
//
// Until the Spanish and German levels exist, only testers can pick a course: open the game with
// ?courses at the end of the address (…/battle-of-the-golan/?courses). ?courses=0 turns it off.

const COURSES = {
  he: { id: "he", learn: "he", native: "en", flag: "🇮🇱", learnName: "עִבְרִית", nativeName: "Hebrew" },
  es: { id: "es", learn: "es", native: "en", flag: "🇪🇸", learnName: "Español", nativeName: "Spanish" },
  de: { id: "de", learn: "de", native: "he", flag: "🇩🇪", learnName: "Deutsch", nativeName: "גרמנית" },
};

// Can players pick a course yet? false = only testers (with ?courses in the address).
const COURSES_OPEN = true; // (Daniel 2026-12-13: show the language switch to everyone for now)

(function coursesTestLink() {
  try {
    const ask = new URLSearchParams(location.search).get("courses");
    if (ask === "0") { localStorage.removeItem("golan-courses-test"); localStorage.removeItem("golan-course"); }
    else if (ask !== null) localStorage.setItem("golan-courses-test", "1");
  } catch (e) { /* (no localStorage: private mode) */ }
})();

function coursesOpen() {
  try { return COURSES_OPEN || localStorage.getItem("golan-courses-test") === "1"; } catch (e) { return COURSES_OPEN; }
}

// The course I picked on this phone ("" = not picked yet).
function pickedCourse() {
  try { const id = coursesOpen() && localStorage.getItem("golan-course"); return COURSES[id] ? id : ""; } catch (e) { return ""; }
}

const COURSE = COURSES[pickedCourse()] || COURSES.he;

// ---------- Looking texts up in UI_TEXT ----------

const UI_HEBREW_LETTERS = /[א-ת]/;
function stripNikud(text) {
  return String(text).replace(/[֑-ׇֽֿׁׂׅׄ]/g, "");
}

const UI_EXACT = new Map();  // English → { learn, en, he }
const UI_PATTERNS = [];      // the ones with {} in them: { re, learn, en, he, size }
const UI_MISSING = new Set();

// The column of UI_TEXT for this course (1 = Spanish, 2 = German).
const UI_COLUMN = { es: 1, de: 2 }[COURSE.id];

(function loadUiText() {
  if (!UI_COLUMN || typeof UI_TEXT === "undefined") return;
  for (const line of UI_TEXT.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const parts = line.split(" | ");
    const english = parts[0];
    const row = { learn: parts[UI_COLUMN] };
    // Extra parts: "en=…" (the English line for the Spanish course) and "he=…" (the Hebrew line for
    // the German course), for texts that name the language you learn.
    for (const extra of parts.slice(3)) {
      if (extra.startsWith("en=") && COURSE.native === "en") row.en = extra.slice(3);
      if (extra.startsWith("he=") && COURSE.native === "he") row.he = extra.slice(3);
    }
    if (!row.learn) continue;
    if (english.includes("{}")) {
      const pieces = english.split("{}").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      row.re = new RegExp("^" + pieces.join("(.+?)") + "$", "s");
      row.size = english.replace(/\{\}/g, "").length; // (longer fixed text = more exact: tried first)
      UI_PATTERNS.push(row);
    } else UI_EXACT.set(english, row);
  }
  UI_PATTERNS.sort((a, b) => b.size - a.size);
})();

// Put the parts in: "{}" takes the next part, "{2}" takes part 2.
function uiFill(text, parts, translated = []) {
  let next = 0;
  return text.replace(/\{(\d?)\}/g, (all, n, at) => {
    const i = n ? n - 1 : next++;
    let part = parts[i] ?? "";
    // (Spanish: a translated word in the middle of a sentence starts small: "las botas de bosque".)
    if (translated[i] && COURSE.id === "es" && /\p{L}/u.test(text.slice(0, at))) part = part.charAt(0).toLowerCase() + part.slice(1);
    return part;
  });
}

// "1st" → "1.º" (Spanish) or "1." (German).
function uiOrdinals(text) {
  if (COURSE.id === "es") return text.replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1.º");
  if (COURSE.id === "de") return text.replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1.");
  return text;
}

// Find the learning-language version of an English text: { learn, en, he } or null.
function uiFind(english, depth = 0) {
  if (!english || depth > 3) return null;
  const exact = UI_EXACT.get(english);
  if (exact) return exact;
  for (const row of UI_PATTERNS) {
    const m = english.match(row.re);
    if (!m) continue;
    const raw = m.slice(1);
    const hits = raw.map((part) => uiFind(part, depth + 1));
    const parts = raw.map((part, i) => (hits[i] ? hits[i].learn : uiOrdinals(part)));
    return {
      learn: uiFill(row.learn, parts, hits.map(Boolean)),
      en: row.en != null ? uiFill(row.en, raw) : null,
      he: row.he != null ? uiFill(row.he, raw) : null,
    };
  }
  // An emoji (or other signs) in front: look up the rest, and keep the emoji.
  const front = english.match(/^([^\p{L}\p{N}¿¡"“(]+)(\p{L}.*)$/su);
  if (front) {
    const hit = uiFind(front[2], depth + 1);
    if (hit) return { learn: front[1] + hit.learn, en: hit.en != null ? front[1] + hit.en : null, he: hit.he };
  }
  // A word in lower case ("dog"): look up "Dog".
  if (/^\p{Ll}/u.test(english)) {
    const hit = uiFind(english[0].toUpperCase() + english.slice(1), depth + 1);
    if (hit && COURSE.id === "es") return { learn: hit.learn[0].toLowerCase() + hit.learn.slice(1) };
    if (hit) return { learn: hit.learn }; // (German nouns keep their capital letter)
  }
  // Several texts joined with " · ": translate each one.
  if (depth === 0 && english.includes(" · ")) {
    const pieces = english.split(" · ").map((piece) => {
      const hit = uiFind(piece, depth + 1);
      return hit ? hit.learn : uiOrdinals(piece);
    });
    return { learn: pieces.join(" · ") };
  }
  return null;
}

// The learning-language version of an English text (or the English, if there is none).
function uiLearn(english) {
  const hit = UI_COLUMN ? uiFind(english) : null;
  return hit ? hit.learn : english;
}

// The native-language one of two texts: the English (he and es courses) or the Hebrew (de).
function uiNative(english, hebrew) {
  return COURSE.native === "he" && hebrew ? stripNikud(hebrew) : english;
}

// THE main one: the two lines of a text, top first. Gives [top, topLang, bottom, bottomLang].
// (english, hebrew) = the two texts the code wrote, as always.
function uiPair(english, hebrew) {
  english = english == null ? "" : String(english);
  hebrew = hebrew ? String(hebrew) : "";
  if (!UI_COLUMN) return [hebrew, "he", english, "en"];
  const hit = uiFind(english);
  let top = hit ? hit.learn : "";
  // (No translation, and the "Hebrew" isn't Hebrew at all, like a number or a name: show it.)
  if (!hit && hebrew && !UI_HEBREW_LETTERS.test(hebrew)) top = hebrew;
  if (!hit && /\p{L}/u.test(english) && UI_HEBREW_LETTERS.test(hebrew) && !UI_MISSING.has(english)) {
    UI_MISSING.add(english);
  }
  let bottom;
  if (COURSE.native === "en") bottom = hit && hit.en != null ? hit.en : english;
  // (German course: a German "hebrew" with a Hebrew "english", like a level's name: the Hebrew goes below.)
  else if (!hit && hebrew && !UI_HEBREW_LETTERS.test(hebrew) && UI_HEBREW_LETTERS.test(english)) bottom = english;
  else bottom = hit && hit.he != null ? hit.he : (hebrew ? stripNikud(hebrew) : english);
  if (bottom === top) bottom = "";
  return [top, COURSE.learn, bottom, COURSE.native];
}

const RTL_LANGS = new Set(["he"]);

// ---------- The answers (the language you learn) ----------
// The answers of the questions are in the course's levels: Spanish in the Spanish course (levels-es.js),
// German in the German course (levels-de.js).
const ANSWER_LANG = { es: "es", de: "de" }[COURSE.id] || "he";
const ANSWER_RTL = RTL_LANGS.has(ANSWER_LANG);
// The language of the questions (the prompt): English, but Hebrew in the German course.
// (A question's text is still called "english" in the code: in the German course it is Hebrew.)
const PROMPT_LANG = COURSE.id === "de" ? "he" : "en";
const PROMPT_RTL = RTL_LANGS.has(PROMPT_LANG);
// The phone voice for each language (speech.js). Spanish: Latin American (Mexico, then US Spanish).
const VOICE_CODES = {
  he: { lang: "he-IL", prefer: ["he", "iw"] },
  en: { lang: "en-US", prefer: ["en"] },
  es: { lang: "es-MX", prefer: ["es-mx", "es-us", "es-419", "es"] },
  de: { lang: "de-DE", prefer: ["de-de", "de"] },
};

// Bots get names that fit the course (rules.js has the Hebrew ones).
if (COURSE.id === "es") {
  RACE.botNames = ["🤖 Sofía", "🤖 Mateo", "🤖 Valentina", "🤖 Diego", "🤖 Camila", "🤖 Lucas", "🤖 Isabela", "🤖 Tomás", "🤖 Lupita"];
  CTF_BOTS.names = ["🤖 Pablo", "🤖 Lucía", "🤖 Santiago", "🤖 Ximena", "🤖 Emilio", "🤖 Renata", "🤖 Joaquín", "🤖 Paula"];
  PUBLIC.animals = [
    ["🦊", "Zorro"], ["🦅", "Águila"], ["🦌", "Venado"], ["🐐", "Cabra"], ["🐺", "Lobo"], ["🐻", "Oso"],
    ["🦁", "León"], ["🐆", "Jaguar"], ["🦉", "Búho"], ["🐬", "Delfín"], ["🐢", "Tortuga"], ["🐇", "Conejo"],
    ["🐎", "Caballo"], ["🦙", "Llama"],
  ];
}
if (COURSE.id === "de") {
  RACE.botNames = ["🤖 Lena", "🤖 Felix", "🤖 Mia", "🤖 Jonas", "🤖 Hanna", "🤖 Leon", "🤖 Emma", "🤖 Paul", "🤖 Greta"];
  CTF_BOTS.names = ["🤖 Lukas", "🤖 Sophie", "🤖 Max", "🤖 Lea", "🤖 Finn", "🤖 Clara", "🤖 Moritz", "🤖 Ida"];
  PUBLIC.animals = [
    ["🦊", "Fuchs"], ["🦅", "Adler"], ["🦌", "Hirsch"], ["🐐", "Ziege"], ["🐺", "Wolf"], ["🐻", "Bär"],
    ["🦁", "Löwe"], ["🐆", "Leopard"], ["🦉", "Eule"], ["🐬", "Delfin"], ["🐢", "Schildkröte"], ["🐇", "Hase"],
    ["🐎", "Pferd"], ["🦔", "Igel"],
  ];
}

// Write two lines into an element: the top one (class "he": big) and the bottom one (class "en").
// (The class names are from the first course: "he" = the TOP line, whatever language it is.)
function setTwoLines(element, top, topLang, bottom, bottomLang) {
  element.textContent = "";
  if (top) element.appendChild(langSpan("he", top, topLang));
  if (bottom || !top) element.appendChild(langSpan("en", bottom, bottomLang));
}

function langSpan(className, text, lang, html = false) {
  const span = document.createElement("span");
  span.className = className;
  span.lang = lang;
  if (RTL_LANGS.has(lang)) span.dir = "rtl";
  if (html) span.innerHTML = text; else span.textContent = text;
  return span;
}

// The texts written in index.html (<span class="he">…</span><span class="en">…</span>): for the
// other courses, swap them for this course's two lines. (Run once, when the page loads.)
function translatePage() {
  if (!UI_COLUMN) return;
  document.documentElement.lang = COURSE.learn;
  for (const he of document.querySelectorAll("span.he")) {
    const en = he.nextElementSibling;
    if (!en || !en.matches("span.en")) continue;
    const [top, topLang, bottom, bottomLang] = uiPair(en.innerHTML.replace(/&amp;/g, "&"), he.innerHTML);
    he.replaceWith(langSpan("he", top, topLang, true));
    if (bottom) en.replaceWith(langSpan("en", bottom, bottomLang, true));
    else en.remove();
  }
  // Texts typed into boxes, and other things that are one line.
  const lines = {
    nickname: ["p. ej. Sofi · e.g. Dani", "z. B. Lea · לְמָשָׁל: דָּנִי"],
    "room-code": ["CÓDIGO · CODE", "CODE · קוֹד"],
  };
  for (const [id, both] of Object.entries(lines)) {
    const box = document.getElementById(id);
    if (box) box.placeholder = stripNikud(both[UI_COLUMN - 1]);
  }
}

// ---------- Picking a course ----------

// Open the course picker (on the farm: guests, and the first time you log in).
function openCoursePicker(canClose) {
  const picker = document.getElementById("course-picker");
  if (!picker) return;
  document.getElementById("course-picker-close").hidden = !canClose;
  for (const button of picker.querySelectorAll("[data-course]")) {
    button.classList.toggle("selected", button.dataset.course === COURSE.id && Boolean(pickedCourse()));
  }
  picker.hidden = false;
}

function closeCoursePicker() {
  document.getElementById("course-picker").hidden = true;
}

// I tapped a course: save it (on this phone, and on my account if I'm logged in), and start over
// in it. Picking the course I already have just closes the picker.
async function chooseCourse(id) {
  if (!COURSES[id]) return;
  const same = id === COURSE.id && pickedCourse();
  try { localStorage.setItem("golan-course", id); } catch (e) { /* (private mode) */ }
  if (typeof progress !== "undefined") {
    progress.course = { id, at: Date.now() };
    if (typeof saveProgress === "function") saveProgress();
  }
  if (same) { closeCoursePicker(); return; }
  if (typeof uploadProgress === "function" && typeof account !== "undefined" && account.user) {
    try { await uploadProgress(); } catch (e) { /* (it uploads again next time) */ }
  }
  location.reload();
}

// After the account has loaded (account.js: accountChecked). The course on my account wins:
// it's the one I picked last, maybe on another phone.
function courseCheck() {
  if (!coursesOpen()) return;
  const saved = typeof progress !== "undefined" && progress.course && progress.course.id;
  const here = pickedCourse();
  if (saved && COURSES[saved] && saved !== here) {
    try { localStorage.setItem("golan-course", saved); } catch (e) { /* */ }
    location.reload();
    return;
  }
  if (!here) openCoursePicker(false); // (never picked: pick one now)
}

(function courseButtons() {
  const picker = document.getElementById("course-picker");
  if (!picker) return;
  for (const button of picker.querySelectorAll("[data-course]")) {
    button.addEventListener("click", () => chooseCourse(button.dataset.course));
  }
  document.getElementById("course-picker-close").addEventListener("click", closeCoursePicker);
  const tile = document.getElementById("course-button");
  if (tile) {
    tile.hidden = !coursesOpen();
    tile.addEventListener("click", () => {
      document.getElementById("farm-menu").hidden = true;
      openCoursePicker(true);
    });
  }
  // The deck dashboard is made for Hebrew decks: only in the Hebrew course for now.
  if (COURSE.id !== "he") document.body.classList.add("course-" + COURSE.id);
})();

// The texts in index.html: now (this file loads before the game scripts, after the page itself).
translatePage();

// One line with both: "top · bottom" (for signs and labels that have room for one line only).
function uiDot(english, hebrew) {
  const [top, , bottom] = uiPair(english, hebrew);
  return top && bottom ? `${top} · ${bottom}` : top || bottom;
}

// Never picked a language on this phone: ask right away. (If my account already has one, courseCheck
// switches to it as soon as the account has loaded.)
if (coursesOpen() && !pickedCourse()) openCoursePicker(false);
