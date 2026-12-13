// quiz.js — the Hebrew question popup.
//
// Other code opens it like this:
//     openQuiz({ title: "Earn the hammer", onCorrect: () => { ...reward... } });
// Rules:
//   • Right answer → the popup closes instantly and onCorrect() runs (you get your reward).
//   • Wrong answer → you see the right answer, wait 3 seconds, then get a NEW question.
//   • Closing the popup doesn't skip the wait — reopening it makes you finish waiting.
//
// Which word gets asked comes from progress.js (the flashcard memory).
// What gets read out loud (speech.js):
//   • New question → the English is read.
//   • Wrong answer → the right Hebrew answer is read during the wait.
//   • Right answer → the Hebrew, then English + Hebrew once more, then English + Hebrew
//     for every word you missed along the way. The top card shows each pair as it's read.
//   • A new question always stops whatever is still being read.

const WRONG_ANSWER_WAIT = 3; // seconds

const quiz = {
  open: false,
  entry: null,          // the word being asked right now
  locked: false,        // true after you've picked an answer (so you can't click twice)
  onCorrect: null,
  waitUntil: 0,         // time (in ms) when the wrong-answer wait ends
  timer: null,
  missed: [],           // words you got wrong since your last right answer (read again at the end)
};

const quizEl = document.getElementById("quiz");
const quizTitle = document.getElementById("quiz-title");
const quizPrompt = document.getElementById("quiz-prompt");
const quizHint = document.getElementById("quiz-hint");
const quizChoices = document.getElementById("quiz-choices");
const quizFeedback = document.getElementById("quiz-feedback");
const quizCloseButton = document.getElementById("quiz-close");

// Shuffle a list into random order (the "Fisher–Yates" shuffle).
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Build 4 answer choices: the right one + up to 3 wrong ones, in random order.
// A masculine and a feminine answer that only differ in one vowel at the end, like רוֹצֶה / רוֹצָה,
// קוֹנֶה / קוֹנָה or יָפֶה / יָפָה (segol ֶ or qamats ָ before a last ה), are never both choices:
// that is too mean (Daniel 2026-12-09). Other look-alikes, like בַּבַּיִת / בְּבַיִת, stay: they teach something.
function genderVowelBlind(hebrew) {
  return String(hebrew).replace(/[ֶָ](?=ה(?:[\s.,!?"״׳'־]|$))/g, "•").trim();
}
function tooAlike(a, b) {
  return a === b || genderVowelBlind(a) === genderVowelBlind(b);
}
// May `answer` join these choices? (Not the same as one of them, and not too alike.)
function fitsWith(choices, answer) {
  return !choices.some((other) => tooAlike(other, answer));
}

function buildChoices(entry) {
  const choices = [entry.hebrew];
  for (const wrong of shuffle([...(entry.wrong || [])])) {
    if (choices.length < 4 && fitsWith(choices, wrong)) choices.push(wrong);
  }
  // Not enough tricky answers? Borrow answers from other words in the same level
  // (simple words first, then anything).
  // (forMyGender: borrow the masculine or feminine version, whichever this player uses.)
  const home = homeLevelOf.has(entry) ? homeLevelOf.get(entry).words.map(forMyGender) : WORDS;
  const simple = shuffle(home.filter((w) => !(w.wrong && w.wrong.length >= 3)));
  const anything = shuffle([...home]);
  for (const other of [...simple, ...anything]) {
    if (choices.length < 4 && fitsWith(choices, other.hebrew)) choices.push(other.hebrew);
  }
  return shuffle(choices);
}

// closable: false hides the ✕ button, so you MUST answer (used for rocks).
// titleHe is the Hebrew for the title (shown underneath it).
// entry = ask THIS word (and again after a wrong answer), like a race gate's word.
// avoid = never this word (like the word on the race gate just ahead).
function openQuiz({ title, titleHe, onCorrect, closable = true, entry = null, avoid = null }) {
  quiz.open = true;
  quiz.fixedEntry = entry;
  quiz.avoid = avoid;
  quiz.onCorrect = onCorrect;
  quiz.closable = closable;
  quizCloseButton.hidden = !closable;
  setBilingual(quizTitle, title, titleHe);
  quizEl.hidden = false;
  askOrWait();
}

function closeQuiz() {
  const wasOpen = quiz.open;
  quiz.open = false;
  quizEl.hidden = true;
  clearInterval(quiz.timer);
  // Closed without getting one right? Still read back the words you missed.
  if (wasOpen && quiz.missed.length > 0) {
    const missed = quiz.missed;
    quiz.missed = [];
    quizSafely("voice", () => speakSteps(missed.map((entry) => ({ card: entry, lines: [englishLine(entry), hebrewLine(entry)] }))));
  }
}

// If you still have to wait from a wrong answer, show a countdown first.
function askOrWait() {
  clearInterval(quiz.timer);
  if (performance.now() < quiz.waitUntil) {
    quizChoices.innerHTML = "";
    quizPrompt.textContent = "⏳";
    quizHint.hidden = true;
    const tick = () => {
      const secondsLeft = Math.ceil((quiz.waitUntil - performance.now()) / 1000);
      if (secondsLeft <= 0) return askOrWait();
      quizFeedback.className = "quiz-feedback";
      setBilingual(quizFeedback, `Next question in ${secondsLeft}…`, `הַשְּׁאֵלָה הַבָּאָה בְּעוֹד ${secondsLeft}…`);
    };
    tick();
    quiz.timer = setInterval(tick, 200);
    return;
  }
  showNewQuestion();
}

function showNewQuestion() {
  quiz.entry = quiz.fixedEntry || pickNextWord(quiz.avoid);
  quiz.locked = false;
  quiz.shownAt = performance.now(); // to time how long you take (Auto level uses it)
  quizPrompt.textContent = quiz.entry.english;
  quizPrompt.lang = PROMPT_LANG; // (the German course asks in Hebrew: right-to-left)
  quizPrompt.dir = PROMPT_RTL ? "rtl" : "ltr";
  // The line above it: usually "How do you say this in Hebrew?"; the reading levels have their own.
  const ask = quiz.entry.ask || ["How do you say this in Hebrew?", "אֵיךְ אוֹמְרִים אֶת זֶה בְּעִבְרִית?"];
  setBilingual(document.getElementById("quiz-ask"), ask[0], ask[1]);
  // The hint (like the infinitive "לֶאֱכֹל"), if this word has one.
  quizHint.hidden = !quiz.entry.hint;
  quizHint.textContent = quiz.entry.hint ? `(${quiz.entry.hint})` : "";
  setBilingual(quizFeedback, "");
  quizFeedback.className = "quiz-feedback";

  // Make one button per choice. (Before the voice starts, so a voice problem can never
  // stop the answers from showing up.)
  quizChoices.innerHTML = "";
  let choices;
  try {
    choices = buildChoices(quiz.entry);
  } catch (error) {
    // Something went wrong picking wrong answers: use 3 random other words instead.
    reportProblem(error);
    choices = shuffle([quiz.entry.hebrew, ...shuffle(WORDS.filter((w) => w.hebrew !== quiz.entry.hebrew)).slice(0, 3).map((w) => w.hebrew)]);
  }
  // Long sentences get smaller text so they fit in the buttons.
  quizChoices.classList.toggle("long", choices.some((hebrew) => hebrew.length > 22));
  choices.forEach((hebrew, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-choice";
    button.lang = ANSWER_LANG;
    button.dir = ANSWER_RTL ? "rtl" : "ltr"; // Hebrew reads right-to-left (Spanish: left-to-right)
    button.textContent = hebrew;
    button.dataset.key = index + 1;  // shows a small 1–4 for keyboard players
    button.addEventListener("click", () => choose(button));
    quizChoices.appendChild(button);
  });

  // Stop anything still being read, and read the new English word.
  try {
    speakSteps([{ card: null, lines: [englishLine(quiz.entry)] }]);
  } catch (error) {
    reportProblem(error);
  }
}

// Run some extra (a sound, the voice, a message, saving): if it goes wrong on some phone,
// show "⚠️ Problem" and carry on. (2026-11-17: on one iPhone the popup closed after a right
// answer and the reward never came: probably something here broke and stopped the rest.)
function quizSafely(what, action) {
  try { action(); } catch (error) { reportProblem(error, what); }
}

function choose(button) {
  if (quiz.locked) return;
  quiz.locked = true;
  const correctAnswer = quiz.entry.hebrew;
  const isRight = button.textContent === correctAnswer;
  // Only a FIRST try counts (Daniel 2026-12-13). Missed this word already in this popup (it was just
  // shown in green)? Then a right answer now does not count for my level, my word list or points.
  const retry = quiz.missed.includes(quiz.entry);
  // Playing on Auto? Your answer (and how fast it was) may move your level (game.js).
  if (!retry) quizSafely("auto level", () => autoLevelAnswer(isRight, (performance.now() - quiz.shownAt) / 1000));

  if (isRight) {
    const onCorrect = quiz.onCorrect; // (the reward: kept safe here before anything else runs)
    quizSafely("sound", () => playSound("correct"));
    if (!retry) quizSafely("saving", () => recordAnswer(quiz.entry, true));
    // Right the FIRST time (nothing missed on this question)? In the race: a corn stalk for my farm (race-game.js).
    if (quiz.missed.length === 0 && typeof raceFirstTry === "function") quizSafely("corn", raceFirstTry);
    // Read it back: Hebrew, then English + Hebrew, then every word you missed.
    const entry = quiz.entry;
    const steps = [{ card: entry, lines: [hebrewLine(entry), englishLine(entry), hebrewLine(entry)] }];
    for (const missedEntry of quiz.missed) {
      steps.push({ card: missedEntry, lines: [englishLine(missedEntry), hebrewLine(missedEntry)] });
    }
    quiz.missed = [];
    // Close the popup RIGHT AWAY so you can move again with no delay.
    // A small "Correct!" message pops up over the game instead.
    // (If the reward shows its own message, like "You earned the Hammer!",
    // that message simply replaces this one.)
    closeQuiz();
    quizSafely("voice", () => speakSteps(steps));
    quizSafely("message", () => showToast("✅ Correct!", "נָכוֹן!"));
    // The reward ALWAYS runs, even if something above went wrong.
    if (onCorrect) quizSafely("reward", onCorrect);
  } else {
    quizSafely("sound", () => playSound("wrong"));
    if (!retry) quizSafely("saving", () => recordAnswer(quiz.entry, false));
    // Remember it for the read-back, and say the right answer in Hebrew now.
    if (!quiz.missed.includes(quiz.entry)) quiz.missed.push(quiz.entry);
    quizSafely("voice", () => speakSteps([{ card: null, lines: [hebrewLine(quiz.entry)] }]));
    button.classList.add("wrong");
    // Light up the right answer in green so you learn it.
    for (const other of quizChoices.children) {
      if (other.textContent === correctAnswer) other.classList.add("correct");
    }
    quiz.waitUntil = performance.now() + WRONG_ANSWER_WAIT * 1000;
    quizFeedback.className = "quiz-feedback bad";
    setBilingual(quizFeedback, `❌ The answer is ${correctAnswer}`, `הַתְּשׁוּבָה הַנְּכוֹנָה: ${correctAnswer}`);
    // After a moment, switch to the countdown and then a new question.
    quiz.timer = setTimeout(() => { if (quiz.open) askOrWait(); }, 1800);
  }
}

quizCloseButton.addEventListener("click", closeQuiz);

// Keyboard players can press 1, 2, 3 or 4 to answer.
window.addEventListener("keydown", (event) => {
  if (!quiz.open) return;
  const number = parseInt(event.key, 10);
  if (number >= 1 && number <= 4 && quizChoices.children[number - 1]) {
    choose(quizChoices.children[number - 1]);
  }
  if (event.key === "Escape" && quiz.closable) closeQuiz();
});
