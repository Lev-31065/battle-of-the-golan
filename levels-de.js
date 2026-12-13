// levels-de.js — the German course (German learned from Hebrew: no English at all). Daniel 2026-12-13.
// Its own order (not a copy of the Hebrew or Spanish course): 2 number levels, 15 word-only levels,
// then 30 levels from "Hallo!" to the passive.
// words.js uses these instead of its Hebrew levels when the course is German (course.js).
// The QUESTION is Hebrew (no nikud: the players speak Hebrew), the ANSWERS are German.
// There are no premade (teacher) decks in this course: those are for learning Hebrew only.
//
// HOW A LEVEL LOOKS:
//   deLevel({
//     id: "de-sein",                                       ← never change an id: saved progress uses it
//     hebrew: "אני...: כינויי גוף והפועל sein",              ← the level's name in Hebrew
//     german: "Ich bin …: Pronomen und sein",              ← … and in German
//     words: `…one question per line…`,                    ← the A part
//     b: `…one question per line…`,                        ← the B part: sentences mixing in earlier topics
//   });
//
// HOW A LINE LOOKS:   hebrew = right answer | wrong 1 | wrong 2 | wrong 3
//   הכלב = der Hund | die Hund | das Hund | der Mund
//   Optional, at the end:  # hint           (shown small under the question, like the infinitive)
//     אני נוסע = ich fahre | ich fährst | ich fährt # fahren
//   Optional, for a GIRL: || and then her own question and/or her own answers:
//     אני עייף = Ich bin müde | Ich habe müde || אני עייפה =                 ← her question, the same answers
//     אני מורה = Ich bin Lehrer | Ich bin Lehrerin || אני מורה = Ich bin Lehrerin | Ich bin Lehrer
//     (After || : "her question = her answers". Nothing after the = : the same answers as his.
//      No " = " at all after || : only her answers, the same question.)
//   Lines starting with // are notes, and empty lines are skipped.
//   Never use = | # or ` inside the words themselves.
//
// The checkpoints (✅ reviews) come after these levels:
const CHECKPOINTS_DE = ["level-de-present", "level-de-possessives", "level-de-dative", "level-de-perfekt-sein", "level-de-comparison", "level-de-passive"];

const LEVELS_DE = [];   // the A parts, in order
const LEVEL_B_DE = {};  // the B parts, by level id

// Turn the text of a level into questions: { english, hebrew, wrong, hint?, f? }.
// (The game's old names: "english" = the question, here Hebrew; "hebrew" = the answer, here German.)
function deLines(text, levelId) {
  const words = [];
  const answers = (part) => part.split("|").map((s) => s.trim()).filter(Boolean);
  for (const raw of String(text || "").split(/\r?\n/)) {
    let line = raw.trim();
    if (!line || line.startsWith("//")) continue;
    let hint = "";
    const hash = line.indexOf(" # ");
    // (The hint belongs to the boy's part: it comes before any || .)
    const bars = line.indexOf("||");
    if (hash !== -1 && (bars === -1 || hash < bars)) {
      const end = bars === -1 ? line.length : bars;
      hint = line.slice(hash + 3, end).trim();
      line = line.slice(0, hash) + " " + line.slice(end);
    }
    const [boy, girl] = line.split("||");
    const equals = boy.indexOf(" = ");
    if (equals === -1) { console.warn("levels-de.js: no ' = ' in", levelId, raw); continue; }
    const question = boy.slice(0, equals).trim();
    const [right, ...wrong] = answers(boy.slice(equals + 3));
    if (!question || !right) { console.warn("levels-de.js: empty part in", levelId, raw); continue; }
    const word = { english: question, hebrew: right, wrong: wrong.filter((w) => w !== right) };
    if (hint) word.hint = hint;
    if (girl && girl.trim()) {
      const g = girl.trim();
      const at = g.endsWith(" =") ? g.length - 2 : g.indexOf(" = ");
      const herQuestion = at === -1 ? "" : g.slice(0, at).trim();
      const [fRight, ...fWrong] = answers(at === -1 ? g : g.slice(at + 2));
      const f = {};
      if (herQuestion && herQuestion !== question) f.english = herQuestion;
      if (fRight) { f.hebrew = fRight; f.wrong = fWrong.filter((w) => w !== fRight); }
      if (Object.keys(f).length) word.f = f;
    }
    words.push(word);
  }
  return words;
}

// Add one level (in order). Its id gets "level-" in front, so its B part is "review-…".
// basics: true = a very first step (the numbers): before everything, no B part, not in the checkpoints,
// and Auto never STARTS there.
// A level with no b list has no B part at all (the word-only levels and Hallo!).
// (The game shows a level's "english" name first in lists: here that is the Hebrew name.)
function deLevel({ id, hebrew, german, words, b, basics }) {
  const levelId = "level-" + id;
  const listB = deLines(b, levelId);
  LEVELS_DE.push({ id: levelId, english: hebrew, hebrew: german, words: deLines(words, levelId), basics: Boolean(basics), noB: !listB.length });
  if (listB.length) LEVEL_B_DE[levelId] = listB;
}

// =====================================================================================
// THE LEVELS
// =====================================================================================

// ----- Basics: numbers -----

deLevel({
  id: "de-num-1",
  hebrew: "מספרים 0–20",
  german: "Zahlen 0–20",
  basics: true,
  words: `
// --- 0–10 ---
0 = null | neun | nein | zehn
1 = eins | elf | einzehn | zwei
2 = zwei | zwölf | zwanzig | drei
3 = drei | dreizehn | dreißig | zwei
4 = vier | vierzehn | vierzig | fünf
5 = fünf | fünfzehn | fünfzig | vier
6 = sechs | sechzehn | sechzig | sieben
7 = sieben | siebzehn | siebzig | sechs
8 = acht | achtzehn | achtzig | neun
9 = neun | neunzehn | neunzig | null
10 = zehn | zwanzig | elf | hundert
// --- 11–20 ---
11 = elf | eins | einzehn | zwölf
12 = zwölf | zwei | zweizehn | zwanzig
13 = dreizehn | dreißig | drei | dreizig
14 = vierzehn | vierzig | vier | fünfzehn
15 = fünfzehn | fünfzig | fünf | vierzehn
16 = sechzehn | sechszehn | sechzig | sechs
17 = siebzehn | siebenzehn | siebzig | sieben
18 = achtzehn | achtzig | acht | neunzehn
19 = neunzehn | neunzig | neun | achtzehn
20 = zwanzig | zweizig | zwölf | zweizehn
`,
});

deLevel({
  id: "de-num-2",
  hebrew: "מספרים מ-21 ומעלה",
  german: "Zahlen ab 21",
  basics: true,
  words: `
// --- 21–40 ---
21 = einundzwanzig | zwanzigeins | einsundzwanzig | zwölfundzwanzig
22 = zweiundzwanzig | zwanzigzwei | zwölfundzwanzig | zweiunddreißig
25 = fünfundzwanzig | zwanzigfünf | zweiundfünfzig | fünfundzwanzehn
30 = dreißig | dreizig | dreizehn | dreiundzehn
33 = dreiunddreißig | dreißigdrei | dreiunddreizig | dreizehnunddreißig
37 = siebenunddreißig | dreiundsiebzig | siebenunddreizig | dreißigsieben
40 = vierzig | vierzehn | vierßig | vierundzehn
46 = sechsundvierzig | vierundsechzig | sechzigundvier | sechsundvierzehn
// --- 50–99 ---
50 = fünfzig | fünfzehn | fünfßig | fünfundzehn
58 = achtundfünfzig | fünfundachtzig | achtundfünfzehn | fünfzigacht
60 = sechzig | sechszig | sechzehn | sechsßig
64 = vierundsechzig | sechsundvierzig | vierundsechszig | sechzigvier
70 = siebzig | siebenzig | siebzehn | siebenßig
71 = einundsiebzig | einsundsiebzig | siebzigeins | siebzehnundeins
80 = achtzig | achtzehn | achtßig | achtundzehn
89 = neunundachtzig | achtundneunzig | neunundachtzehn | achtzigneun
90 = neunzig | neunzehn | neunßig | neunundzehn
99 = neunundneunzig | neunzigneun | neunundneunzehn | neunzehnundneun
// --- hundert, tausend ---
100 = hundert | tausend | zehnzig | hunderteins
101 = hunderteins | einhundert | hundertelf | einsundhundert
200 = zweihundert | zweitausend | zwanzighundert | hundertzwei
350 = dreihundertfünfzig | dreihundertfünfzehn | fünfhundertdreißig | dreißighundertfünfzig
1000 = tausend | hundert | zehntausend | tausendeins
2000 = zweitausend | zweihundert | zwanzigtausend | tausendzwei
2026 = zweitausendsechsundzwanzig | zweitausendzweiundsechzig | zwanzigsechsundzwanzig | zweitausendzwanzigsechs
10000 = zehntausend | hunderttausend | tausendzehn | zehnhundert
`,
});

// ----- Word levels -----

deLevel({
  id: "de-words-animals",
  hebrew: "בעלי חיים",
  german: "Tiere",
  words: `
// --- Haustiere ---
החיה = das Tier | der Tier | die Tier | das Bier
הכלב = der Hund | das Hund | die Hund | der Mund
החתול = die Katze | der Katze | das Katze | die Kasse
הדג = der Fisch | die Fisch | das Fisch | der Tisch
הציפור = der Vogel | die Vogel | das Vogel | der Hagel
הסוס = das Pferd | der Pferd | die Pferd | das Pfund
הארנב = der Hase | die Hase | das Hase | die Nase
העכבר = die Maus | der Maus | das Maus | das Haus
// --- auf dem Bauernhof ---
הפרה = die Kuh | der Kuh | das Kuh | der Schuh
החזיר = das Schwein | der Schwein | die Schwein | der Wein
הכבשה = das Schaf | der Schaf | die Schaf | der Schlaf
העז = die Ziege | der Ziege | das Ziege | die Fliege
התרנגולת = das Huhn | der Huhn | die Huhn | der Hahn
התרנגול = der Hahn | das Hahn | die Hahn | das Huhn
החמור = der Esel | das Esel | die Esel | der Igel
הברווז = die Ente | der Ente | das Ente | die Ernte
// --- wilde Tiere ---
האריה = der Löwe | die Löwe | das Löwe | der Löffel
הפיל = der Elefant | die Elefant | das Elefant | das Element
הקוף = der Affe | die Affe | das Affe | der Apfel
הדוב = der Bär | die Bär | das Bär | die Beere
הזאב = der Wolf | die Wolf | das Wolf | der Golf
השועל = der Fuchs | die Fuchs | das Fuchs | der Fluss
הג'ירפה = die Giraffe | der Giraffe | das Giraffe | die Karaffe
הנחש = die Schlange | der Schlange | das Schlange | die Stange
הצב = die Schildkröte | der Schildkröte | das Schildkröte | die Schildkrote
התנין = das Krokodil | der Krokodil | die Krokodil | das Krokodill
// --- kleine Tiere ---
הדבורה = die Biene | der Biene | das Biene | die Birne
הזבוב = die Fliege | der Fliege | das Fliege | die Ziege
הפרפר = der Schmetterling | die Schmetterling | das Schmetterling | der Schmetterlinge
העכביש = die Spinne | der Spinne | das Spinne | die Sonne
הנמלה = die Ameise | der Ameise | das Ameise | die Amsel
הצפרדע = der Frosch | die Frosch | das Frosch | der Frost
// --- im Meer und in der Luft ---
הכריש = der Hai | die Hai | das Hai | der Hahn
הלוויתן = der Wal | die Wal | das Wal | die Wahl
היונה = die Taube | der Taube | das Taube | die Traube
הינשוף = die Eule | der Eule | das Eule | die Eile
// --- Plural ---
הכלבים = die Hunde | die Hunden | der Hunde | die Hünde
החתולים = die Katzen | die Katze | die Katzes | der Katzen
הציפורים = die Vögel | die Vogel | die Vogels | die Vögeln
העכברים = die Mäuse | die Mause | die Mäusen | die Maus
הסוסים = die Pferde | die Pferden | die Pferds | das Pferde
הפרות = die Kühe | die Kuhe | die Kühen | die Kuhs
הדגים = die Fische | die Fischen | die Fisches | der Fische
`,
});

deLevel({
  id: "de-words-food",
  hebrew: "אוכל ושתייה",
  german: "Essen und Trinken",
  words: `
// --- Grundnahrungsmittel ---
האוכל = das Essen | der Essen | die Essen | das Eisen
הלחם = das Brot | der Brot | die Brot | das Boot
החמאה = die Butter | der Butter | das Butter | die Mutter
הגבינה = der Käse | die Käse | das Käse | der Kasten
החלב = die Milch | der Milch | das Milch | die Milz
הביצה = das Ei | der Ei | die Ei | das Eis
המים = das Wasser | der Wasser | die Wasser | das Messer
המלח = das Salz | der Salz | die Salz | das Holz
הסוכר = der Zucker | die Zucker | das Zucker | der Zocker
הבשר = das Fleisch | der Fleisch | die Fleisch | die Flasche
העוף (אוכל) = das Hähnchen | der Hähnchen | die Hähnchen | das Häschen
האורז = der Reis | die Reis | das Reis | die Reise
המרק = die Suppe | der Suppe | das Suppe | die Puppe
הסלט = der Salat | die Salat | das Salat | der Soldat
// --- Obst und Gemüse ---
התפוח = der Apfel | die Apfel | das Apfel | der Affe
הבננה = die Banane | der Banane | das Banane | die Bohne
התפוז = die Orange | der Orange | das Orange | die Organe
האגס = die Birne | der Birne | das Birne | die Biene
הענבים = die Trauben | die Tauben | der Trauben | die Traube
התות = die Erdbeere | der Erdbeere | das Erdbeere | die Erdbirne
העגבנייה = die Tomate | der Tomate | das Tomate | die Tomaten
המלפפון = die Gurke | der Gurke | das Gurke | die Gurgel
תפוח האדמה = die Kartoffel | der Kartoffel | das Kartoffel | die Karotte
הגזר = die Karotte | der Karotte | das Karotte | die Kartoffel
הבצל = die Zwiebel | der Zwiebel | das Zwiebel | der Zweig
// --- Getränke ---
הקפה = der Kaffee | die Kaffee | das Kaffee | das Café
התה = der Tee | die Tee | das Tee | der See
המיץ = der Saft | die Saft | das Saft | der Stift
הבירה = das Bier | der Bier | die Bier | das Tier
היין = der Wein | die Wein | das Wein | das Schwein
// --- Süßes ---
העוגה = der Kuchen | die Kuchen | das Kuchen | die Küche
השוקולד = die Schokolade | der Schokolade | das Schokolade | die Schokolate
הגלידה = das Eis | der Eis | die Eis | das Ei
העוגייה = der Keks | die Keks | die Kekse | der Kies
// --- Mahlzeiten ---
ארוחת הבוקר = das Frühstück | der Frühstück | die Frühstück | das Mittagessen
ארוחת הצהריים = das Mittagessen | der Mittagessen | das Abendessen | das Frühstück
ארוחת הערב = das Abendessen | der Abendessen | das Mittagessen | das Frühstück
// --- Plural ---
הביצים = die Eier | die Eis | die Eiern | die Eie
התפוחים = die Äpfel | die Apfel | die Äpfeln | die Apfels
העגבניות = die Tomaten | die Tomate | die Tomates | der Tomaten
`,
});

deLevel({
  id: "de-words-school",
  hebrew: "בית הספר",
  german: "In der Schule",
  words: `
// --- Menschen in der Schule ---
בית הספר = die Schule | der Schule | das Schule | die Schale
הכיתה = die Klasse | der Klasse | das Klasse | die Kasse
התלמיד = der Schüler | die Schüler | das Schüler | die Schülerin
התלמידה = die Schülerin | der Schülerin | das Schülerin | die Schüler
המורה (גבר) = der Lehrer | die Lehrer | das Lehrer | die Lehrerin
המורה (אישה) = die Lehrerin | der Lehrerin | das Lehrerin | die Lehrer
// --- Sachen ---
הספר = das Buch | der Buch | die Buch | der Bauch
המחברת = das Heft | der Heft | die Heft | das Herz
העט = der Kugelschreiber | die Kugelschreiber | das Kugelschreiber | der Kugelschreibe
העיפרון = der Bleistift | die Bleistift | das Bleistift | das Blei
המחק = der Radiergummi | die Radiergummi | der Kaugummi | der Gummibär
הסרגל = das Lineal | der Lineal | die Lineal | die Linie
המספריים = die Schere | der Schere | das Schere | die Schwere
הדבק = der Kleber | die Kleber | das Kleber | der Kleiber
הקלמר = das Federmäppchen | der Federmäppchen | die Federmäppchen | das Federmesser
המחשבון = der Taschenrechner | die Taschenrechner | das Taschenrechner | die Taschenrechnung
הילקוט = die Schultasche | der Schultasche | das Schultasche | die Schultaste
הלוח = die Tafel | der Tafel | das Tafel | die Tabelle
הגיר = die Kreide | der Kreide | das Kreide | der Kreis
הדף = das Blatt | der Blatt | die Blatt | das Brett
העמוד (בספר) = die Seite | der Seite | das Seite | die Saite
המחשב = der Computer | die Computer | das Computer | der Komputer
המילון = das Wörterbuch | der Wörterbuch | die Wörterbuch | das Wortbuch
// --- Lernen ---
שיעורי הבית = die Hausaufgaben | der Hausaufgaben | die Hausarbeiten | die Hausaufgabens
המבחן = die Prüfung | der Prüfung | das Prüfung | die Übung
התרגיל = die Übung | der Übung | das Übung | die Prüfung
השאלה = die Frage | der Frage | das Frage | die Antwort
התשובה = die Antwort | der Antwort | das Antwort | die Frage
המילה = das Wort | der Wort | die Wort | der Ort
המשפט (במילים) = der Satz | die Satz | das Satz | der Schatz
השפה = die Sprache | der Sprache | das Sprache | die Sache
הציון = die Note | der Note | das Note | die Nummer
ההפסקה = die Pause | der Pause | das Pause | die Paste
// --- Fächer ---
המתמטיקה = die Mathematik | der Mathematik | das Mathematik | die Mathematiker
ההיסטוריה = die Geschichte | der Geschichte | das Geschichte | die Erdkunde
המוזיקה = die Musik | der Musik | das Musik | die Muschel
// --- Plural ---
הספרים = die Bücher | die Buchs | die Büchern | der Bücher
התלמידים = die Schüler | die Schülern | die Schülers | der Schüler
המילים = die Wörter | die Wörtern | die Worts | der Wörter
העפרונות = die Bleistifte | die Bleistiften | die Bleistifts | der Bleistifte
`,
});

deLevel({
  id: "de-words-people",
  hebrew: "אנשים, משפחה וגוף",
  german: "Menschen, Familie, Körper",
  words: `
// --- Menschen ---
האיש = der Mann | die Mann | das Mann | der Mond
האישה = die Frau | der Frau | das Frau | die Frauen
הילד = das Kind | der Kind | die Kind | das Rind
הילדה = das Mädchen | die Mädchen | der Mädchen | das Märchen
הנער = der Junge | die Junge | das Junge | die Jugend
התינוק = das Baby | der Baby | die Baby | das Bad
החבר = der Freund | die Freund | das Freund | der Feind
החברה (ידידה) = die Freundin | der Freundin | das Freundin | die Freund
האנשים = die Leute | die Leuten | der Leute | die Laute
// --- Familie ---
המשפחה = die Familie | der Familie | das Familie | die Famile
האמא = die Mutter | der Mutter | das Mutter | die Butter
האבא = der Vater | die Vater | das Vater | der Väter
ההורים = die Eltern | die Elter | der Eltern | die Altern
האח = der Bruder | die Bruder | das Bruder | die Brüder
האחות = die Schwester | der Schwester | das Schwester | die Schwestern
הבן = der Sohn | die Sohn | das Sohn | der Lohn
הבת = die Tochter | der Tochter | das Tochter | die Töchter
הסבא = der Opa | die Opa | das Opa | die Oma
הסבתא = die Oma | der Oma | das Oma | der Opa
הדוד = der Onkel | die Onkel | das Onkel | der Enkel
הדודה = die Tante | der Tante | das Tante | die Tanne
הנכד = der Enkel | die Enkel | das Enkel | der Onkel
בן הדוד = der Cousin | die Cousin | das Cousin | die Cousine
// --- Körper ---
הראש = der Kopf | die Kopf | das Kopf | der Topf
השיער = die Haare | die Haaren | der Haare | die Hasen
הפנים = das Gesicht | der Gesicht | die Gesicht | das Gedicht
העין = das Auge | der Auge | die Auge | das Auto
האוזן = das Ohr | der Ohr | die Ohr | das Rohr
האף = die Nase | der Nase | das Nase | die Vase
הפה = der Mund | die Mund | das Mund | der Hund
השן = der Zahn | die Zahn | das Zahn | der Kahn
היד = die Hand | der Hand | das Hand | die Wand
הזרוע = der Arm | die Arm | das Arm | der Darm
הרגל = das Bein | der Bein | die Bein | das Beil
כף הרגל = der Fuß | die Fuß | das Fuß | der Fluss
הבטן = der Bauch | die Bauch | das Bauch | das Buch
הלב = das Herz | der Herz | die Herz | das Harz
האצבע = der Finger | die Finger | das Finger | der Fänger
הגב = der Rücken | die Rücken | das Rücken | die Mücke
// --- Plural ---
הילדים = die Kinder | die Kindern | die Kinds | der Kinder
העיניים = die Augen | die Auge | die Augens | der Augen
הידיים = die Hände | die Hande | die Händen | die Hands
`,
});

deLevel({
  id: "de-words-clothes",
  hebrew: "בגדים וצבעים",
  german: "Kleidung und Farben",
  words: `
// --- Kleidung ---
הבגדים = die Kleidung | der Kleidung | das Kleidung | die Kleidungs
החולצה המכופתרת = das Hemd | der Hemd | die Hemd | das Heft
הטישרט = das T-Shirt | der T-Shirt | die T-Shirt | das T-Hemd
המכנסיים = die Hose | der Hose | das Hose | die Rose
הג'ינס = die Jeans | der Jeans | das Jeans | die Jean
החצאית = der Rock | die Rock | das Rock | der Stock
השמלה = das Kleid | der Kleid | die Kleid | das Kind
הסוודר = der Pullover | die Pullover | das Pullover | der Pulover
המעיל = der Mantel | die Mantel | das Mantel | der Mangel
הז'קט = die Jacke | der Jacke | das Jacke | die Backe
הנעל = der Schuh | die Schuh | das Schuh | die Kuh
הנעליים = die Schuhe | die Schuhen | die Schuhs | der Schuhe
המגפיים = die Stiefel | die Stiefeln | die Stiefels | der Stiefel
הגרביים = die Socken | die Sockens | die Socks | das Socken
הכובע (עם שוליים) = der Hut | die Hut | das Hut | der Mut
כובע הצמר = die Mütze | der Mütze | das Mütze | die Mutze
הצעיף = der Schal | die Schal | das Schal | die Schale
הכפפה = der Handschuh | die Handschuh | das Handschuh | das Handtuch
החגורה = der Gürtel | die Gürtel | das Gürtel | die Gurke
התיק = die Tasche | der Tasche | das Tasche | die Tasse
הכפתור = der Knopf | die Knopf | das Knopf | der Kopf
המשקפיים = die Brille | der Brille | das Brille | die Brise
שעון היד = die Uhr | der Uhr | das Uhr | das Ohr
הפיג'מה = der Schlafanzug | die Schlafanzug | das Schlafanzug | der Schlafzug
// --- Farben ---
הצבע = die Farbe | der Farbe | das Farbe | die Fahne
אדום = rot | rosa | tot | braun
כחול = blau | blond | grau | grün
ירוק = grün | grau | gelb | grob
צהוב = gelb | grün | golden | grell
שחור = schwarz | weiß | schwer | grau
לבן = weiß | heiß | schwarz | weich
אפור = grau | grün | blau | grob
חום = braun | blau | grau | brav
ורוד = rosa | rot | lila | rund
סגול = lila | rosa | blau | lieb
כתום = orange | rosa | rot | gelb
צבעוני = bunt | blond | blind | hell
בהיר = hell | dunkel | heiß | bunt
כהה = dunkel | hell | dünn | bunt
`,
});

deLevel({
  id: "de-words-actions",
  hebrew: "פעלים",
  german: "Verben",
  words: `
// --- jeden Tag ---
לאכול = essen | isst | messen | vergessen
לשתות = trinken | trinkt | denken | trocken
לישון = schlafen | schläft | schaffen | laufen
ללכת = gehen | geht | gegen | sehen
לבוא = kommen | kommt | können | bekommen
לגור = wohnen | wohnt | gewöhnen | lohnen
לעשות = machen | macht | lachen | wachen
// --- Sinne und Sprache ---
לראות = sehen | sieht | sagen | gehen
לשמוע = hören | hört | gehören | holen
לדבר = sprechen | spricht | stechen | sprachen
לומר = sagen | sagt | fragen | tragen
לשאול = fragen | fragt | sagen | tragen
לענות = antworten | antwortet | arbeiten | warten
לקרוא (ספר) = lesen | liest | lösen | leben
לכתוב = schreiben | schreibt | schreien | bleiben
// --- Schule und Arbeit ---
ללמוד = lernen | lernt | lehren | lesen
לעבוד = arbeiten | arbeitet | antworten | atmen
לחשוב = denken | denkt | danken | trinken
לדעת = wissen | weiß | kennen | wischen
לשכוח = vergessen | vergisst | essen | vermissen
// --- Bewegung ---
לשחק = spielen | spielt | spiegeln | spülen
לרוץ = laufen | läuft | kaufen | taufen
לנסוע = fahren | fährt | fragen | führen
לעוף = fliegen | fliegt | liegen | fliehen
לשחות = schwimmen | schwimmt | stimmen | schwingen
לשבת = sitzen | sitzt | schützen | schwitzen
לעמוד = stehen | steht | stellen | sehen
// --- mit Dingen ---
לקנות = kaufen | kauft | laufen | verkaufen
למכור = verkaufen | verkauft | kaufen | verlaufen
לפתוח = öffnen | öffnet | offen | hoffen
לסגור = schließen | schließt | schießen | schlafen
לתת = geben | gibt | gehen | nehmen
לקחת = nehmen | nimmt | geben | nennen
לחפש = suchen | sucht | besuchen | buchen
למצוא = finden | findet | binden | fanden
לבשל = kochen | kocht | kosten | lachen
לנקות = putzen | putzt | nutzen | sitzen
// --- Menschen ---
לחכות = warten | wartet | waschen | antworten
לעזור = helfen | hilft | holen | halten
לפגוש = treffen | trifft | treten | tragen
לאהוב = lieben | liebt | leben | loben
לשיר = singen | singt | sinken | springen
לרקוד = tanzen | tanzt | tanken | danken
לצחוק = lachen | lacht | machen | lächeln
לבכות = weinen | weint | meinen | wohnen
`,
});

deLevel({
  id: "de-words-describing",
  hebrew: "תארים",
  german: "Adjektive",
  words: `
// --- groß, klein, alt, neu ---
גדול = groß | klein | grob | bloß
קטן = klein | kein | klar | groß
חדש = neu | nur | alt | nie
ישן (לא חדש) = alt | neu | als | halt
צעיר = jung | alt | lang | dumm
יפה = schön | schon | hässlich | schwer
מכוער = hässlich | schön | hastig | lässig
טוב = gut | schlecht | gar | grün
רע = schlecht | schlicht | gut | schlank
// --- Form und Gewicht ---
מהיר = schnell | langsam | schwer | schmal
איטי = langsam | lang | schnell | einsam
ארוך = lang | kurz | langsam | lahm
קצר = kurz | kühl | lang | krank
גבוה (בניין) = hoch | tief | hohl | doch
כבד = schwer | schwarz | leicht | schwach
קל (לא כבד) = leicht | schwer | leise | lecker
// --- heiß, kalt, teuer ---
חם = heiß | weiß | kalt | heißt
קר = kalt | kahl | heiß | alt
יקר = teuer | treu | billig | tief
זול = billig | bitter | teuer | biegsam
עשיר = reich | rein | arm | reif
עני = arm | warm | reich | lahm
מלא = voll | toll | leer | viel
ריק = leer | voll | lieb | lahm
נקי = sauber | sauer | schmutzig | super
מלוכלך = schmutzig | sauber | schwierig | mutig
// --- wie man sich fühlt ---
עייף = müde | munter | mutig | wach
ער = wach | schwach | müde | weich
חזק = stark | schwach | stur | starr
חלש = schwach | schwer | stark | wach
מאושר = glücklich | gemütlich | traurig | gefährlich
עצוב = traurig | trocken | froh | treu
חולה = krank | kalt | gesund | klar
בריא = gesund | krank | gesamt | rund
עסוק = beschäftigt | beschädigt | frei | bestellt
// --- Meinung ---
קל (לא קשה) = einfach | einzig | schwierig | eilig
קשה (לא קל) = schwierig | schwindlig | einfach | wichtig
חשוב = wichtig | richtig | witzig | wichtel
נכון = richtig | wichtig | falsch | rechts
לא נכון = falsch | fast | richtig | flach
מצחיק = lustig | listig | traurig | lästig
טעים = lecker | locker | leicht | leer
נחמד = nett | nass | satt | fett
`,
});

deLevel({
  id: "de-words-town",
  hebrew: "בעיר",
  german: "In der Stadt",
  words: `
// --- Stadt und Straße ---
העיר = die Stadt | der Stadt | das Stadt | der Staat
הכפר = das Dorf | der Dorf | die Dorf | der Durst
הרחוב = die Straße | der Straße | das Straße | die Strafe
הכיכר = der Platz | die Platz | das Platz | der Palast
הבניין = das Gebäude | der Gebäude | die Gebäude | das Gebäck
מרכז העיר = das Zentrum | der Zentrum | die Zentrum | das Zentral
הגשר = die Brücke | der Brücke | das Brücke | der Rücken
הרמזור = die Ampel | der Ampel | das Ampel | die Amsel
הפינה = die Ecke | der Ecke | das Ecke | die Decke
הצומת = die Kreuzung | der Kreuzung | das Kreuzung | die Kreuzfahrt
המדרכה = der Bürgersteig | die Bürgersteig | das Bürgersteig | der Bürgermeister
החניה = der Parkplatz | die Parkplatz | das Parkplatz | der Park
// --- einkaufen ---
החנות = das Geschäft | der Geschäft | die Geschäft | das Gesicht
הסופרמרקט = der Supermarkt | die Supermarkt | das Supermarkt | der Supermark
השוק = der Markt | die Markt | das Markt | die Marke
הקניון = das Einkaufszentrum | der Einkaufszentrum | die Einkaufszentrum | der Einkaufswagen
המאפייה = die Bäckerei | der Bäckerei | das Bäckerei | die Bücherei
בית המרקחת = die Apotheke | der Apotheke | das Apotheke | die Theke
חנות הספרים = die Buchhandlung | der Buchhandlung | das Buchhandlung | die Bibliothek
הבנק = die Bank | der Bank | das Bank | die Bahn
הדואר = die Post | der Post | das Post | die Pest
// --- essen und Freizeit ---
המסעדה = das Restaurant | der Restaurant | die Restaurant | das Restaurang
בית הקפה = das Café | der Café | die Café | der Kaffee
הקולנוע = das Kino | der Kino | die Kino | das Kinn
התיאטרון = das Theater | der Theater | die Theater | das Teater
המוזיאון = das Museum | der Museum | die Museum | das Muster
הספרייה = die Bibliothek | der Bibliothek | das Bibliothek | die Buchhandlung
הפארק = der Park | die Park | das Park | der Parkplatz
גן השעשועים = der Spielplatz | die Spielplatz | das Spielplatz | das Spielzeug
הבריכה = das Schwimmbad | der Schwimmbad | die Schwimmbad | das Schwimmbrett
גן החיות = der Zoo | die Zoo | das Zoo | der Zug
// --- wichtige Gebäude ---
בית החולים = das Krankenhaus | der Krankenhaus | die Krankenhaus | die Krankheit
המשטרה = die Polizei | der Polizei | das Polizei | die Politik
העירייה (הבניין) = das Rathaus | der Rathaus | die Rathaus | das Rasthaus
בית הכנסת = die Synagoge | der Synagoge | das Synagoge | die Synagog
הכנסייה = die Kirche | der Kirche | das Kirche | die Kirsche
// --- Plural ---
הרחובות = die Straßen | die Straße | die Straßes | der Straßen
החנויות = die Geschäfte | die Geschäften | die Geschäfts | der Geschäfte
הערים = die Städte | die Stadte | die Städten | die Stadts
הבניינים = die Gebäude | die Gebäuden | die Gebäudes | der Gebäude
`,
});

// -----------------------------------------------------------------------------
// Word levels (part 2): nature, house, time, travel, hobbies, verbs 2, phrases
// -----------------------------------------------------------------------------

deLevel({
  id: "de-words-nature",
  hebrew: "מילים: טבע ומזג אוויר",
  german: "Wörter: Natur und Wetter",
  words: `
// --- in der Natur ---
השמש = die Sonne | der Sonne | das Sonne | die Sahne
הירח = der Mond | die Mond | das Mond | der Mund
הכוכב = der Stern | die Stern | das Stern | der Sturm
השמיים = der Himmel | die Himmel | das Himmel | der Hügel
העץ = der Baum | die Baum | das Baum | der Raum
הפרח = die Blume | der Blume | das Blume | die Bluse
העלה (של עץ) = das Blatt | der Blatt | die Blatt | das Bett
הדשא = das Gras | der Gras | die Gras | das Glas
ההר = der Berg | die Berg | das Berg | die Burg
הגבעה = der Hügel | die Hügel | das Hügel | der Flügel
הנהר = der Fluss | die Fluss | das Fluss | der Fuß
הים = das Meer | der Meer | die Meer | das Moor
האגם = der See | das See | die Seen | der Tee
החוף = der Strand | die Strand | das Strand | der Stand
החול = der Sand | die Sand | das Sand | der Rand
האבן = der Stein | die Stein | das Stein | der Schein
היער = der Wald | die Wald | das Wald | die Welt
המדבר = die Wüste | der Wüste | das Wüste | die Würste
האי = die Insel | der Insel | das Insel | die Amsel
האדמה = die Erde | der Erde | das Erde | die Ernte
האוויר = die Luft | der Luft | das Luft | die Lust
העולם = die Welt | der Welt | das Welt | der Wald
// --- das Wetter ---
מזג האוויר = das Wetter | der Wetter | die Wetter | das Wasser
הגשם = der Regen | die Regen | das Regen | der Segen
השלג = der Schnee | die Schnee | das Schnee | der See
הרוח (שנושבת) = der Wind | die Wind | das Wind | der Wein
הענן = die Wolke | der Wolke | das Wolke | die Wolle
הסערה = der Sturm | die Sturm | das Sturm | der Turm
הברק = der Blitz | die Blitz | das Blitz | der Platz
הרעם = der Donner | die Donner | das Donner | der Dönner
הקשת (בשמיים) = der Regenbogen | die Regenbogen | das Regenbogen | der Regenschirm
הערפל = der Nebel | die Nebel | das Nebel | der Nabel
הקרח = das Eis | der Eis | die Eis | das Ei
הטמפרטורה = die Temperatur | der Temperatur | das Temperatur | die Temperature
// --- wie ist das Wetter? ---
שמשי = sonnig | sonnich | sonnlich | sonnisch
מעונן = bewölkt | bewolkt | gewölkt | bewölkert
גשום = regnerisch | regnig | regenlich | regnisch
יורד גשם = Es regnet | Es regent | Er regnet | Es regnen
יורד שלג = Es schneit | Es schneet | Er schneit | Es schneien
קר (מזג אוויר) = Es ist kalt | Es ist alt | Es ist kahl | Es ist klar
// --- Plural ---
העצים = die Bäume | die Baume | die Bäumen | der Bäume
הפרחים = die Blumen | die Blume | die Blümen | der Blumen
ההרים = die Berge | die Bergen | die Bärge | der Berge
העננים = die Wolken | die Wolke | die Wölken | der Wolken
`,
});

deLevel({
  id: "de-words-house",
  hebrew: "מילים: הבית",
  german: "Wörter: das Haus",
  words: `
// --- das Haus und die Zimmer ---
הבית = das Haus | der Haus | die Haus | das Haar
הדירה = die Wohnung | der Wohnung | das Wohnung | die Wohnungen
החדר = das Zimmer | der Zimmer | die Zimmer | der Schimmer
המטבח = die Küche | der Küche | das Küche | der Kuchen
חדר השינה = das Schlafzimmer | der Schlafzimmer | das Schlafenzimmer | das Wohnzimmer
הסלון = das Wohnzimmer | der Wohnzimmer | das Wohnenzimmer | das Schlafzimmer
חדר האמבטיה = das Badezimmer | der Badezimmer | das Badenzimmer | das Bodezimmer
השירותים = die Toilette | der Toilette | das Toilette | die Tablette
הגינה = der Garten | die Garten | das Garten | der Graben
המרפסת = der Balkon | die Balkon | das Balkon | der Ballon
הקיר = die Wand | der Wand | das Wand | die Hand
הרצפה = der Boden | die Boden | das Boden | der Faden
התקרה = die Decke | der Decke | das Decke | die Ecke
הדלת = die Tür | der Tür | das Tür | die Uhr
החלון = das Fenster | der Fenster | das Fernster | das Muster
המדרגות = die Treppe | der Treppe | das Treppe | die Truppe
המפתח = der Schlüssel | das Schlüssel | der Schlussel | die Schüssel
// --- die Möbel ---
הרהיטים = die Möbel | der Möbel | das Möbel | die Möbeln
הספה = das Sofa | der Sofa | die Sofa | die Soße
המיטה = das Bett | der Bett | die Bett | das Brett
הארון = der Schrank | die Schrank | das Schrank | die Schranke
הכורסה = der Sessel | das Sessel | der Esel | der Kessel
המדף = das Regal | der Regal | die Regal | die Regel
המנורה = die Lampe | der Lampe | das Lampe | der Lappen
המראה = der Spiegel | das Spiegel | der Spigel | das Siegel
השטיח = der Teppich | die Teppich | das Teppich | der Tempich
הכרית = das Kissen | der Kissen | das Küssen | die Kasse
// --- Küche und Bad ---
המקרר = der Kühlschrank | die Kühlschrank | das Kühlschrank | der Kühlschank
התנור = der Ofen | die Ofen | das Ofen | der Hafen
הסיר = der Topf | die Topf | das Topf | der Kopf
הצלחת = der Teller | das Teller | der Taler | der Tellar
המזלג = die Gabel | der Gabel | das Gabel | das Kabel
הסכין = das Messer | der Messer | das Meser | das Muster
הכפית = der Löffel | das Löffel | der Leffel | der Lüffel
המקלחת = die Dusche | der Dusche | das Dusche | die Tusche
האמבטיה (האמבט) = die Badewanne | der Badewanne | das Badewanne | die Badenwanne
המגבת = das Handtuch | der Handtuch | die Handtuch | das Halstuch
הסבון = die Seife | der Seife | das Seife | die Seite
// --- Plural ---
החדרים = die Zimmer | die Zimmern | die Zimmers | der Zimmer
המיטות = die Betten | die Bette | die Betts | der Betten
הדלתות = die Türen | die Türs | die Türer | der Türen
`,
});

deLevel({
  id: "de-words-time",
  hebrew: "מילים: זמן, ימים וחודשים",
  german: "Wörter: Zeit, Tage und Monate",
  words: `
// --- die Tage ---
יום ראשון = der Sonntag | der Samstag | der Montag | die Sonntag
יום שני = der Montag | der Dienstag | der Mittwoch | das Montag
יום שלישי = der Dienstag | der Donnerstag | der Mittwoch | der Montag
יום רביעי = der Mittwoch | der Mittag | der Donnerstag | der Dienstag
יום חמישי = der Donnerstag | der Dienstag | der Freitag | der Donner
יום שישי = der Freitag | der Feiertag | der Samstag | der Donnerstag
יום שבת = der Samstag | der Sonntag | der Samtag | der Freitag
// --- die Monate ---
ינואר = der Januar | der Juni | die Januar | der Februar
מרץ = der März | der Mai | das März | der Merz
מאי = der Mai | der März | der May | die Mai
יוני = der Juni | der Juli | der Januar | der Jüni
יולי = der Juli | der Juni | der Jule | die Juli
אוגוסט = der August | der Augustus | die August | der Oktober
דצמבר = der Dezember | der Dizember | der November | die Dezember
// --- die Jahreszeiten ---
האביב = der Frühling | die Frühling | das Frühstück | der Früher
הקיץ = der Sommer | die Sommer | das Sommer | der Sonner
הסתיו = der Herbst | die Herbst | das Herbst | der Hengst
החורף = der Winter | die Winter | das Winter | der Wind
// --- der Tag ---
הבוקר = der Morgen | die Morgen | das Morgen | der Mittag
הצהריים = der Mittag | die Mittag | das Mittag | der Mittwoch
הערב = der Abend | die Abend | das Abend | der Abent
הלילה = die Nacht | der Nacht | das Nacht | die Nackt
חצות = die Mitternacht | der Mitternacht | das Mitternacht | die Mittennacht
// --- Zeit messen ---
היום (24 שעות) = der Tag | die Tag | das Tag | der Tak
השבוע = die Woche | der Woche | das Woche | die Wache
סוף השבוע = das Wochenende | der Wochenende | die Wochenende | der Wochentag
החודש = der Monat | die Monat | das Monat | der Mond
השנה = das Jahr | der Jahr | die Jahr | das Haar
השעה (60 דקות) = die Stunde | der Stunde | das Stunde | die Uhr
הדקה = die Minute | der Minute | das Minute | die Minuten
השעון = die Uhr | der Uhr | das Uhr | das Ohr
יום ההולדת = der Geburtstag | die Geburtstag | das Geburtstag | der Geburtsort
// --- heute, morgen, gestern ---
היום (לא מחר) = heute | gestern | morgen | neulich
מחר = morgen | gestern | heute | übermorgen
אתמול = gestern | heute | morgen | vorgestern
מחרתיים = übermorgen | vorgestern | morgen | übergestern
שלשום = vorgestern | übermorgen | gestern | vorgesten
עכשיו = jetzt | dann | später | früher
מאוחר = spät | früh | spat | später
מוקדם = früh | spät | froh | früher
`,
});

deLevel({
  id: "de-words-travel",
  hebrew: "מילים: נסיעות ותחבורה",
  german: "Wörter: Reisen und Verkehr",
  words: `
// --- Verkehrsmittel ---
המכונית = das Auto | der Auto | die Auto | das Auge
האוטובוס = der Bus | die Bus | das Bus | der Kuss
הרכבת = der Zug | die Zug | das Zug | das Zeug
המטוס = das Flugzeug | der Flugzeug | die Flugzeug | das Fahrzeug
האופניים = das Fahrrad | der Fahrrad | die Fahrrad | das Fahrrat
האופנוע = das Motorrad | der Motorrad | die Motorrad | das Motorrat
הספינה = das Schiff | der Schiff | die Schiff | das Schaf
הסירה = das Boot | der Boot | die Boot | das Brot
המונית = das Taxi | die Taxi | das Taxis | die Tasse
הרכבת התחתית = die U-Bahn | der U-Bahn | das U-Bahn | die S-Bahn
המשאית = der Lastwagen | die Lastwagen | das Lastwagen | der Lieferwagen
// --- auf Reisen ---
הנסיעה (הטיול) = die Reise | der Reise | das Reise | der Riese
החופשה = der Urlaub | die Urlaub | das Urlaub | der Erlaub
המזוודה = der Koffer | das Koffer | der Kofer | der Kocher
כרטיס הנסיעה = die Fahrkarte | der Fahrkarte | das Fahrkarte | die Fahrkarten
הדרכון = der Reisepass | die Reisepass | das Reisepass | der Reiseplan
המפה = die Landkarte | der Landkarte | das Landkarte | die Fahrkarte
התייר = der Tourist | die Tourist | das Tourist | der Touristen
הנהג = der Fahrer | das Fahrer | der Fährer | der Färber
// --- Flughafen, Bahnhof, Hotel ---
שדה התעופה = der Flughafen | die Flughafen | das Flughafen | der Hafen
הטיסה = der Flug | die Flug | das Flug | der Pflug
הנמל = der Hafen | die Hafen | das Hafen | der Ofen
הרציף = der Bahnsteig | die Bahnsteig | das Bahnsteig | der Bahnstieg
תחנת האוטובוס = die Haltestelle | der Haltestelle | das Haltestelle | die Haltstelle
המלון = das Hotel | der Hotel | die Hotel | das Hostel
הקבלה (במלון) = die Rezeption | der Rezeption | das Rezeption | das Rezept
מקום הישיבה = der Sitzplatz | die Sitzplatz | das Sitzplatz | der Spielplatz
הגבול = die Grenze | der Grenze | das Grenze | die Gänse
הדלק = das Benzin | der Benzin | die Benzin | das Bensin
// --- auf der Straße ---
הכביש המהיר = die Autobahn | der Autobahn | das Autobahn | die Autobahnen
הפקק (בכביש) = der Stau | die Stau | das Stau | der Staub
שמאלה = links | rechts | geradeaus | linker
ימינה = rechts | links | recht | geradeaus
ישר (קדימה) = geradeaus | zurück | rechts | links
אחורה = zurück | vorne | zurücken | geradeaus
// --- Plural ---
המכוניות = die Autos | die Auten | die Autoen | der Autos
הרכבות = die Züge | die Zuge | die Zügen | der Züge
המטוסים = die Flugzeuge | die Flugzeugen | die Flugzeug | der Flugzeuge
המזוודות = die Koffer | die Koffern | die Koffers | die Köffer
`,
});

deLevel({
  id: "de-words-hobbies",
  hebrew: "מילים: תחביבים, ספורט ומקצועות",
  german: "Wörter: Hobbys, Sport und Berufe",
  words: `
// --- Sport ---
הספורט = der Sport | die Sport | das Sport | der Spott
הכדורגל = der Fußball | die Fußball | das Fußball | der Fußboden
הכדורסל = der Basketball | die Basketball | das Basketball | der Basketboll
הטניס = das Tennis | der Tennis | die Tennis | das Tennes
השחייה = das Schwimmen | der Schwimmen | die Schwimmen | das Schwimmbad
הכדור = der Ball | die Ball | das Ball | der Wall
הקבוצה (בספורט) = die Mannschaft | der Mannschaft | das Mannschaft | die Manschaft
המשחק = das Spiel | der Spiel | die Spiel | der Spieß
// --- Hobbys ---
התחביב = das Hobby | der Hobby | die Hobby | das Hobbys
השיר = das Lied | der Lied | die Lied | das Leid
הגיטרה = die Gitarre | der Gitarre | das Gitarre | die Gitare
הפסנתר = das Klavier | der Klavier | die Klavier | das Klavir
התוף = die Trommel | der Trommel | das Trommel | die Trompete
הסרט = der Film | die Film | das Film | der Filz
משחק המחשב = das Computerspiel | der Computerspiel | die Computerspiel | das Computerspielen
השחמט = das Schach | der Schach | die Schach | der Schacht
הריקוד = der Tanz | die Tanz | das Tanz | der Tank
הטיול (ברגל) = die Wanderung | der Wanderung | das Wanderung | die Wandrung
// --- Berufe ---
המקצוע = der Beruf | die Beruf | das Beruf | der Ruf
הרופא = der Arzt | die Arzt | das Arzt | der Ast
הרופאה = die Ärztin | der Ärztin | die Arztin | die Ärzte
השוטר = der Polizist | die Polizist | das Polizist | der Politiker
הטבח = der Koch | die Koch | das Koch | der Kuchen
המהנדס = der Ingenieur | die Ingenieur | das Ingenieur | der Ingeneur
עורך הדין = der Anwalt | die Anwalt | das Anwalt | der Anwald
המלצר = der Kellner | das Kellner | der Keller | der Kellener
המלצרית = die Kellnerin | der Kellnerin | die Kellerin | die Kellnerinnen
האחות (בבית חולים) = die Krankenschwester | der Krankenschwester | die Krankschwester | die Krankenschwestern
הזמר = der Sänger | das Sänger | der Sanger | der Singer
הזמרת = die Sängerin | der Sängerin | die Sangerin | die Sängerinnen
החייל = der Soldat | die Soldat | das Soldat | der Salat
הטייס = der Pilot | die Pilot | das Pilot | der Pilote
המתכנת = der Programmierer | das Programmierer | der Programmier | der Programmeur
החקלאי = der Bauer | die Bauer | der Bauern | der Bayer
הספר (במספרה) = der Friseur | die Friseur | das Friseur | die Frisur
הצייר = der Maler | das Maler | der Mahler | der Malerin
// --- Plural ---
המשחקים = die Spiele | die Spielen | die Spiels | der Spiele
הרופאים = die Ärzte | die Arzte | die Ärzten | der Ärzte
השירים = die Lieder | die Lieds | die Liede | die Liedern
`,
});

deLevel({
  id: "de-words-verbs2",
  hebrew: "מילים: עוד פעלים",
  german: "Wörter: noch mehr Verben",
  words: `
// --- jeden Tag ---
להביא = bringen | springen | ringen | bringt
להצטרך = brauchen | rauchen | brauchten | bauchen
להסביר = erklären | erhalten | erzählen | erkälten
לבקר (אצל מישהו) = besuchen | versuchen | suchen | buchen
לספר (סיפור) = erzählen | zählen | erklären | bezahlen
לבחור = wählen | wohnen | fühlen | zählen
להציל = retten | reiten | rennen | raten
לחתוך = schneiden | schneien | scheiden | schreiben
לאסוף = sammeln | sammen | segeln | sagen
לקפוץ = springen | singen | bringen | sprengen
לטפס = klettern | klappern | kleben | kitzeln
לחלום = träumen | trauen | räumen | tragen
לחגוג = feiern | feuern | fahren | frieren
לשקר = lügen | liegen | legen | lügnen
להחביא = verstecken | verstehen | stecken | verlegen
להראות = zeigen | zeichnen | ziegen | zeigten
לשלם = zahlen | zählen | zahnen | zahlten
לספור = zählen | zahlen | zelten | zählten
להשתמש = benutzen | besitzen | putzen | benutzte
לשכור (דירה) = mieten | vermieten | meinen | mietten
לשלוח = schicken | schmecken | schickten | schieken
// --- bewegen ---
לבנות = bauen | brauen | bauern | bauten
למשוך = ziehen | ziegen | zogen | ziehten
לזרוק = werfen | werden | werben | warfen
ליפול = fallen | fällen | fiel | gefallen
לסחוב = tragen | fragen | trugen | tragten
להישאר = bleiben | bleichen | leiben | blieben
לטייל (בעולם) = reisen | reißen | rasen | reisten
לצייר = malen | mahlen | mailen | malten
// --- Gefühle ---
לחייך = lächeln | lachen | lächen | lecheln
לצעוק = schreien | schreiben | scheinen | schreinen
לשנוא = hassen | lassen | hasen | hassten
לנשק = küssen | kosten | küsten | kissen
להרגיש = fühlen | füllen | fielen | fühlten
להאמין = glauben | klauen | glühen | lauben
לקוות = hoffen | offen | hoffnen | hoffte
לאחל = wünschen | waschen | wischen | wünchen
להבטיח = versprechen | sprechen | versprochen | versprecht
// --- Leben und Spiel ---
לחיות = leben | lieben | loben | lebten
למות = sterben | stärken | starben | sterbten
להתחיל = beginnen | gewinnen | begonnen | beginnten
לנצח = gewinnen | beginnen | gewonnen | gewinnten
להפסיד (לאבד) = verlieren | verdienen | verloren | verliegen
`,
});

deLevel({
  id: "de-words-phrases",
  hebrew: "מילים: ביטויים קצרים",
  german: "Wörter: kurze Sätze für jeden Tag",
  words: `
// --- danke und bitte ---
תודה = Danke | Bitte | Denke | Tanke
תודה רבה = Vielen Dank | Viel Dank | Viele Dank | Vielen Danke
בבקשה = Bitte | Danke | Bitter | Bette
על לא דבר = Gern geschehen | Gern gesehen | Gerne geschieht | Gern gescheht
סליחה (כדי לפנות למישהו) = Entschuldigung | Entschuldung | Entschädigung | Endschuldigung
אני מצטער = Es tut mir leid | Es tut mich leid | Es tut mir lieb | Es tut ihr leid || אני מצטערת =
// --- ja, nein, vielleicht ---
כן = Ja | Nein | Je | Ach
לא = Nein | Ja | Neun | Nie
אולי = Vielleicht | Vielleich | Vielmehr | Vielfach
כמובן! = Natürlich! | Natürlig! | Nachricht! | Nützlich!
בדיוק! = Genau! | Genug! | Gerne! | Genaue!
באמת? = Wirklich? | Wichtig? | Willig? | Wirtlich?
ברצינות? = Im Ernst? | In Ernst? | Am Ernst? | Im Ernste?
// --- kein Problem ---
אין בעיה = Kein Problem | Keine Problem | Nicht Problem | Kein Probleme
אין לי מושג = Keine Ahnung | Kein Ahnung | Nicht Ahnung | Keine Ahnungen
חבל = Schade | Schaden | Schatten | Schale
לא נורא = Nicht schlimm | Kein schlimm | Nicht schlank | Nicht schlimme
לא משנה = Macht nichts | Macht nicht | Mag nichts | Macht nichte
הכול ברור = Alles klar | Alle klar | Alles klare | Allem klar
הכול בסדר = Alles in Ordnung | Alle in Ordnung | Alles im Ordnung | Alles in Ordnungen
מה קורה? (מה הבעיה?) = Was ist los? | Wo ist los? | Was ist lose? | Was bist los?
// --- verstehen ---
מה? (לא שמעתי) = Wie bitte? | Wie bitten? | Wer bitte? | Wo bitte?
אני לא יודע = Ich weiß nicht | Ich weiße nicht | Ich wisse nicht | Ich weißt nicht || אני לא יודעת =
אני מבין = Ich verstehe | Ich verstehst | Ich versteht | Ich verstanden || אני מבינה =
שוב, בבקשה = Noch einmal, bitte | Nach einmal, bitte | Noch keinmal, bitte | Noch einmalig, bitte
לאט, בבקשה = Langsam, bitte | Lang, bitte | Leise, bitte | Langweilig, bitte
// --- Wünsche ---
לילה טוב = Gute Nacht | Guten Nacht | Gut Nacht | Gute Nächte
בהצלחה = Viel Glück | Viele Glück | Viel Glücke | Viel Blick
בתיאבון = Guten Appetit | Gute Appetit | Gutes Appetit | Guten Appetitt
לחיים! = Prost! | Post! | Frost! | Probst!
מזל טוב (ליום הולדת) = Herzlichen Glückwunsch | Herzliche Glückwunsch | Herzlich Glückwunsch | Herzlichen Glückwünsche
סוף שבוע נעים = Schönes Wochenende | Schöne Wochenende | Schönen Wochenende | Schönes Wochenenden
שיהיה לך יום נעים = Schönen Tag noch! | Schöne Tag noch! | Schönes Tag noch! | Schönen Tage noch!
לבריאות! (אחרי עיטוש) = Gesundheit! | Gesund! | Gesundheiten! | Gesundheitlich!
ברוך הבא = Willkommen | Wilkommen | Willkommt | Wohlkommen
נתראה מחר = Bis morgen | Bis gestern | Bei morgen | Ab morgen
נתראה אחר כך = Bis später | Bis spät | Bei später | Bis spater
// --- Achtung! ---
רגע! (חכה) = Moment! | Momente! | Momentan! | Monument!
הצילו! = Hilfe! | Helfe! | Hilfen! | Hälfte!
זהירות! = Vorsicht! | Vorschrift! | Aussicht! | Absicht!
`,
});

// -----------------------------------------------------------------------------
// Grammar level 1: Hallo!
// -----------------------------------------------------------------------------

deLevel({
  id: "de-hallo",
  hebrew: "שלום! ברכות והיכרות",
  german: "Hallo! Begrüßen und Vorstellen",
  words: `
// --- Hallo! ---
שלום! (היי) = Hallo! | Halo! | Hallu! | Holla!
בוקר טוב = Guten Morgen | Gute Morgen | Guter Morgen | Guten Morgan
יום טוב! (ברכת שלום) = Guten Tag | Gute Tag | Gutes Tag | Guten Tage
ערב טוב = Guten Abend | Gute Abend | Gutes Abend | Guten Abende
ביי! = Tschüss! | Tschuss! | Schüss! | Tusch!
להתראות (בנימוס) = Auf Wiedersehen | Auf Widersehen | Aus Wiedersehen | Auf Wiederhören
להתראות (בטלפון) = Auf Wiederhören | Auf Wiedersehen | Auf Widerhören | Auf Wiederhöhren
נתראה בקרוב! = Bis bald! | Bei bald! | Bis balt! | Bis halb!
// --- Wie heißt du? ---
איך קוראים לך? = Wie heißt du? | Wie heißen du? | Was heißt du? | Wie heiße du?
קוראים לי טל = Ich heiße Tal | Ich heißt Tal | Ich heißen Tal | Ich bin heiße Tal
השם שלי מיכאל = Mein Name ist Michael | Meine Name ist Michael | Mein Name bist Michael | Mein Namen ist Michael
שלום, אני רון = Hallo, ich bin Ron | Hallo, ich ist Ron | Hallo, ich bist Ron | Hallo, mich bin Ron
איך קוראים לך? (בנימוס) = Wie heißen Sie? | Wie heißt Sie? | Wie heiße Sie? | Wie heißt ihr? # Sie
ואתה? (איך קוראים לך) = Und du? | Und dich? | Und dein? | Oder du?
נעים מאוד = Freut mich | Freut dich | Freund mich | Feiert mich
זה יוני = Das ist Yoni | Das sind Yoni | Das bist Yoni | Da ist Yoni
// --- Wie geht's? ---
מה נשמע? = Wie geht's? | Wie gehts du? | Wie geht du? | Wie geht's dich?
מה שלומך? = Wie geht es dir? | Wie geht es du? | Wie geht es dich? | Wie gehst es dir? # du
מה שלומך? (בנימוס) = Wie geht es Ihnen? | Wie geht es Sie? | Wie gehen es Ihnen? | Wie geht Ihnen es? # Sie
טוב, תודה = Gut, danke | Gute, danke | Guten, danke | Gut, bitte
טוב מאוד = Sehr gut | Viel gut | Sehr gute | Mehr gut
לא רע = Nicht schlecht | Kein schlecht | Nichts schlecht | Nicht schlechte
ככה ככה = Es geht | Es gehts | Es gehe | Er geht
לא כל כך טוב = Nicht so gut | Kein so gut | Nicht so gute | Nicht so guten
// --- Woher kommst du? ---
מאיפה אתה? = Woher kommst du? | Wohin kommst du? | Wo kommst du? | Woher kommt du?
מאיפה את? (בנימוס) = Woher kommen Sie? | Woher kommst Sie? | Woher kommt Sie? | Wohin kommen Sie? # Sie
אני מישראל = Ich komme aus Israel | Ich komme von Israel | Ich komme nach Israel | Ich kommst aus Israel
אני מגרמניה = Ich komme aus Deutschland | Ich komme aus Deutsch | Ich komme in Deutschland | Ich kommt aus Deutschland
היא מאוסטריה = Sie kommt aus Österreich | Sie kommen aus Österreich | Sie komme aus Österreich | Sie kommt aus Australien
הוא משווייץ = Er kommt aus der Schweiz | Er kommt aus die Schweiz | Er kommt aus Schweiz | Er kommt aus dem Schweiz
אתה מגרמניה? = Kommst du aus Deutschland? | Kommt du aus Deutschland? | Kommen du aus Deutschland? | Kommst du von Deutschland?
איפה אתה גר? = Wo wohnst du? | Woher wohnst du? | Wohin wohnst du? | Wo wohnt du?
אני גר בתל אביב = Ich wohne in Tel Aviv | Ich wohne aus Tel Aviv | Ich wohne nach Tel Aviv | Ich wohnst in Tel Aviv || אני גרה בתל אביב =
// --- die Länder ---
ישראל = Israel | Isrel | Israele | Israels
גרמניה = Deutschland | Deutsch | Deutsche | Dänemark
אוסטריה = Österreich | Australien | Osterreich | Ostreich
שווייץ = die Schweiz | der Schweiz | das Schweiz | Schweden
צרפת = Frankreich | Frankfurt | Franken | Frankreisch
איטליה = Italien | Italiener | Itallien | Italia
ספרד = Spanien | Spanisch | Spanier | Spanen
אנגליה = England | Englisch | Engländer | Engeland
ארצות הברית = die USA | der USA | das USA | die UAS
// --- Sprachen und Alter ---
אני מדבר עברית = Ich spreche Hebräisch | Ich spreche Hebräer | Ich sprichst Hebräisch | Ich spreche Hebraisch || אני מדברת עברית =
אתה מדבר גרמנית? = Sprichst du Deutsch? | Sprechst du Deutsch? | Spricht du Deutsch? | Sprichst du Deutschland?
קצת = Ein bisschen | Ein bischen | Eine bisschen | Ein bissen
אני לומד גרמנית = Ich lerne Deutsch | Ich lerne Deutschland | Ich lerne Deutsche | Ich lernst Deutsch || אני לומדת גרמנית =
בן כמה אתה? = Wie alt bist du? | Wie alt hast du? | Wie alt ist du? | Wie viel alt bist du?
אני בן 15 = Ich bin 15 Jahre alt | Ich habe 15 Jahre | Ich bin 15 Jahren alt | Ich bin 15 Jahr alt || אני בת 15 =
`,
});

// -----------------------------------------------------------------------------
// 2. sein
// -----------------------------------------------------------------------------
deLevel({
  id: "de-sein",
  hebrew: "אני...: כינויי גוף והפועל sein",
  german: "Ich bin …: Pronomen und sein",
  words: `
// --- כינויי גוף ---
אני = ich | du | er | wir
אתה = du | ich | er | ihr
את = du | sie | ich | ihr
הוא = er | ihr | wir | du
היא = sie | ihr | wir | du
אנחנו = wir | ihr | sie | ich
אתם = ihr | wir | sie | du
הם = sie | ihr | wir | er
הן = sie | ihr | wir | du
אתה (בנימוס) = Sie | du | ihr | er
// --- sein: bin, bist, ist, sind, seid ---
אני (להיות) = ich bin | ich bist | ich ist | ich sind # sein
אתה (להיות) = du bist | du bin | du ist | du seid # sein
הוא (להיות) = er ist | er sind | er bist | er seid # sein
היא (להיות) = sie ist | sie sind | sie bist | sie bin # sein
אנחנו (להיות) = wir sind | wir seid | wir ist | wir bin # sein
אתם (להיות) = ihr seid | ihr sind | ihr seit | ihr ist # sein
הם (להיות) = sie sind | sie seid | sie ist | sie bist # sein
// --- אני, אתה, את ---
אני כאן = Ich bin hier | Ich bist hier | Ich ist hier | Ich sind hier
אני עייף = Ich bin müde | Ich bist müde | Ich ist müde | Ich sind müde || אני עייפה =
אני מאוד עייף = Ich bin sehr müde | Ich bist sehr müde | Ich sind sehr müde | Ich ist sehr müde || אני מאוד עייפה =
אני בן 15 = Ich bin 15 Jahre alt | Ich habe 15 Jahre alt | Ich bist 15 Jahre alt | Ich habe 15 Jahre || אני בת 15 =
הוא מגרמניה = Er ist aus Deutschland | Er bist aus Deutschland | Er sind aus Deutschland | Er ist aus Deutsch
אתה נחמד = Du bist nett | Du ist nett | Du bin nett | Du seid nett
את מצחיקה = Du bist lustig | Du ist lustig | Du sind lustig | Du bin lustig
את חכמה = Du bist klug | Du ist klug | Du bin klug | Du seid klug
// --- הוא, היא, זה ---
הוא חולה = Er ist krank | Er bist krank | Er sind krank | Er bin krank
הוא נשוי = Er ist verheiratet | Er sind verheiratet | Er bist verheiratet | Er ist verheiraten
הוא בן 12 = Er ist 12 Jahre alt | Er hat 12 Jahre alt | Er ist 12 Jahren alt | Er bist 12 Jahre alt
הוא מישראל = Er ist aus Israel | Er sind aus Israel | Er bist aus Israel | Er ist von Israel
היא גבוהה = Sie ist groß | Sie sind groß | Sie bist groß | Sie seid groß
היא בבית = Sie ist zu Hause | Sie sind zu Hause | Sie bist zu Hause | Sie seid zu Hause
הוא (הילד) קטן = Es ist klein | Er ist klein | Sie ist klein | Es sind klein # das Kind
זה טוב = Das ist gut | Das bist gut | Das sind gut | Das bin gut
קר היום = Es ist heute kalt | Es sind heute kalt | Es bist heute kalt | Es seid heute kalt
// --- אנחנו, אתם, הם ---
אנחנו מוכנים = Wir sind bereit | Wir seid bereit | Wir ist bereit | Wir bin bereit || אנחנו מוכנות =
אנחנו שמחים = Wir sind glücklich | Wir seid glücklich | Wir ist glücklich | Wir bin glücklich || אנחנו שמחות =
אנחנו בבית = Wir sind zu Hause | Wir seid zu Hause | Wir ist zu Hause | Wir bist zu Hause
אנחנו חברים = Wir sind Freunde | Wir seid Freunde | Wir sind Freund | Wir ist Freunde || אנחנו חברות = Wir sind Freundinnen | Wir seid Freundinnen | Wir sind Freundin | Wir ist Freundinnen
אנחנו בברלין = Wir sind in Berlin | Wir seid in Berlin | Wir sind aus Berlin | Wir ist in Berlin
אתם עייפים = Ihr seid müde | Ihr sind müde | Ihr ist müde | Ihr seit müde
אתן נחמדות = Ihr seid nett | Ihr sind nett | Ihr bist nett | Ihr seit nett
הם כאן = Sie sind hier | Sie ist hier | Sie seid hier | Sie bist hier
הן מישראל = Sie sind aus Israel | Sie ist aus Israel | Sie seid aus Israel | Sie bist aus Israel
הם באוסטריה = Sie sind in Österreich | Sie ist in Österreich | Sie sind aus Österreich | Sie seid in Österreich
// --- Sie: בנימוס ---
אתה (בנימוס) נחמד מאוד = Sie sind sehr nett | Sie ist sehr nett | Sie bist sehr nett | Sie seid sehr nett
את (בנימוס) מאוסטריה = Sie sind aus Österreich | Sie ist aus Österreich | Sie seid aus Österreich | Sie bist aus Österreich
את (בנימוס) מורה = Sie sind Lehrerin | Sie ist Lehrerin | Sie bist Lehrerin | Sie seid Lehrerin
// --- לאומים ---
אני ישראלי = Ich bin Israeli | Ich bin Israelin | Ich bist Israeli | Ich bin Israel || אני ישראלית = Ich bin Israelin | Ich bist Israelin | Ich bin Israel | Ich ist Israelin
הוא גרמני = Er ist Deutscher | Er ist Deutsche | Er ist Deutschland | Er sind Deutscher
היא גרמנייה = Sie ist Deutsche | Sie ist Deutscher | Sie ist Deutschland | Sie sind Deutsche
אתה אוסטרי = Du bist Österreicher | Du bist Österreich | Du bist Österreicherin | Du ist Österreicher
את שווייצרית = Du bist Schweizerin | Du bist Schweizer | Du bist Schweiz | Du ist Schweizerin
הוא צרפתי = Er ist Franzose | Er ist Französin | Er ist Frankreich | Er bist Franzose
היא איטלקייה = Sie ist Italienerin | Sie ist Italiener | Sie ist Italien | Sie sind Italienerin
הם אמריקאים = Sie sind Amerikaner | Sie ist Amerikaner | Sie sind Amerika | Sie seid Amerikaner
אנחנו ישראלים = Wir sind Israelis | Wir sind Israeli | Wir seid Israelis | Wir sind Israel || אנחנו ישראליות = Wir sind Israelinnen | Wir seid Israelinnen | Wir sind Israelin | Wir sind Israel
// --- מקצועות (בלי ein) ---
אני מורה = Ich bin Lehrer | Ich bin Lehrerin | Ich bist Lehrer | Ich ist Lehrer || אני מורה = Ich bin Lehrerin | Ich bin Lehrer | Ich bist Lehrerin | Ich bin Lehrerinnen
אני סטודנט = Ich bin Student | Ich bin Studentin | Ich bist Student | Ich sind Student || אני סטודנטית = Ich bin Studentin | Ich bin Student | Ich bist Studentin | Ich sind Studentin
אני תלמיד = Ich bin Schüler | Ich bin Schülerin | Ich bin Schule | Ich bist Schüler || אני תלמידה = Ich bin Schülerin | Ich bin Schüler | Ich bin Schule | Ich bist Schülerin
הוא רופא = Er ist Arzt | Er ist Ärztin | Er bist Arzt | Er sind Arzt
היא רופאה = Sie ist Ärztin | Sie sind Ärztin | Sie bist Ärztin | Sie ist Ärzte
היא שוטרת = Sie ist Polizistin | Sie ist Polizei | Sie sind Polizistin | Sie bist Polizistin
הוא טבח = Er ist Koch | Er ist Köchin | Er ist Kuchen | Er sind Koch
הם מהנדסים = Sie sind Ingenieure | Sie ist Ingenieure | Sie sind Ingenieur | Sie seid Ingenieure
אתם סטודנטים = Ihr seid Studenten | Ihr sind Studenten | Ihr seid Student | Ihr ist Studenten
`,
  b: `
שלום, אני דני = Hallo, ich bin Dani | Hallo, ich bist Dani | Hallo, ich ist Dani | Hallo, ich sind Dani
קוראים לי טום ואני סטודנט = Ich heiße Tom, ich bin Student | Ich heiße Tom, ich bist Student | Ich bin Tom, ich heiße Student | Ich heiße Tom, ich ist Student || קוראים לי נועה ואני סטודנטית = Ich heiße Noa, ich bin Studentin | Ich heiße Noa, ich bist Studentin | Ich bin Noa, ich heiße Studentin | Ich heiße Noa, ich ist Studentin
אני ישראלי, אני בא מתל אביב = Ich bin Israeli, ich komme aus Tel Aviv | Ich bin Israelin, ich komme aus Tel Aviv | Ich bist Israeli, ich komme aus Tel Aviv | Ich bin Israeli, ich kommst aus Tel Aviv || אני ישראלית, אני באה מתל אביב = Ich bin Israelin, ich komme aus Tel Aviv | Ich bist Israelin, ich komme aus Tel Aviv | Ich bin Israel, ich komme aus Tel Aviv | Ich bin Israelin, ich kommst aus Tel Aviv
מה שלומך? אני עייף = Wie geht's? Ich bin müde | Wie geht's? Ich bist müde | Wie heißt du? Ich bin müde | Wie geht's? Ich ist müde || מה שלומך? אני עייפה =
לילה טוב, אני עייף מאוד = Gute Nacht, ich bin sehr müde | Gute Nacht, ich bist sehr müde | Gute Nacht, ich sind sehr müde | Gute Nacht, ich ist sehr müde || לילה טוב, אני עייפה מאוד =
היא מהשווייץ = Sie ist aus der Schweiz | Sie ist aus die Schweiz | Sie ist aus Schweiz | Sie sind aus der Schweiz
תודה, את (בנימוס) נחמדה מאוד = Danke, Sie sind sehr nett | Danke, Sie ist sehr nett | Danke, Sie bist sehr nett | Danke, Sie seid sehr nett
אנחנו מישראל ואתם מגרמניה = Wir sind aus Israel, ihr seid aus Deutschland | Wir sind aus Israel, ihr sind aus Deutschland | Wir seid aus Israel, ihr sind aus Deutschland | Wir sind aus Israel, sie seid aus Deutschland
שלום, אנחנו אנה ותום = Hallo, wir sind Anna und Tom | Hallo, wir seid Anna und Tom | Hallo, wir ist Anna und Tom | Hallo, ihr seid Anna und Tom
זה תום, הוא מאוסטריה = Das ist Tom, er ist aus Österreich | Das ist Tom, er sind aus Österreich | Das ist Tom, es ist aus Österreich | Das ist Tom, er bist aus Österreich
היא מורה בגרמניה = Sie ist Lehrerin in Deutschland | Sie ist Lehrer in Deutschland | Sie sind Lehrerin in Deutschland | Sie ist Lehrerin aus Deutschland
הוא תלמיד, הוא בן 16 = Er ist Schüler, er ist 16 | Er ist Schülerin, er ist 16 | Er bist Schüler, er ist 16 | Er ist Schüler, er hat 16
הם מגרמניה, הם גרמנים = Sie sind aus Deutschland, sie sind Deutsche | Sie ist aus Deutschland, sie ist Deutsche | Sie sind aus Deutschland, sie sind Deutscher | Sie seid aus Deutschland, sie seid Deutsche
אתה מאוסטריה ואני מישראל = Du bist aus Österreich, ich bin aus Israel | Du bist aus Österreich, ich bist aus Israel | Du ist aus Österreich, ich bin aus Israel | Du bin aus Österreich, ich bist aus Israel
`,
});

// -----------------------------------------------------------------------------
// 3. der, die, das
// -----------------------------------------------------------------------------
deLevel({
  id: "de-articles",
  hebrew: "der, die, das: ה׳ הידיעה ורבים",
  german: "der, die, das: Artikel und Plural",
  words: `
// --- Das ist der / die / das ---
זה האיש = Das ist der Mann | Das ist die Mann | Das ist das Mann | Das sind der Mann
זאת האישה = Das ist die Frau | Das ist der Frau | Das ist das Frau | Das sind die Frau
זה הילד = Das ist das Kind | Das ist der Kind | Das ist die Kind | Das sind das Kind
זה השולחן = Das ist der Tisch | Das ist die Tisch | Das ist das Tisch | Das sind der Tisch
זאת המנורה = Das ist die Lampe | Das ist der Lampe | Das ist das Lampe | Das ist die Lamp
זה הספר = Das ist das Buch | Das ist der Buch | Das ist die Buch | Das ist das Bauch
זה הכיסא = Das ist der Stuhl | Das ist die Stuhl | Das ist das Stuhl | Das ist der Stahl
זאת הדלת = Das ist die Tür | Das ist der Tür | Das ist das Tür | Das sind die Tür
זה הבית = Das ist das Haus | Das ist der Haus | Das ist die Haus | Das ist das Hause
זה החלון = Das ist das Fenster | Das ist der Fenster | Das ist die Fenster | Das sind das Fenster
זאת המכונית = Das ist das Auto | Das ist der Auto | Das ist die Auto | Das sind das Auto
זאת הילדה = Das ist das Mädchen | Das ist die Mädchen | Das ist der Mädchen | Das sind das Mädchen
זה השעון = Das ist die Uhr | Das ist der Uhr | Das ist das Uhr | Das ist die Ohr
זאת השמש = Das ist die Sonne | Das ist der Sonne | Das ist das Sonne | Das ist die Sonnen
זה הירח = Das ist der Mond | Das ist die Mond | Das ist das Mond | Das ist der Mund
זה התפוח = Das ist der Apfel | Das ist die Apfel | Das ist das Apfel | Das ist der Äpfel
זאת הבננה = Das ist die Banane | Das ist der Banane | Das ist das Banane | Das ist die Bananen
// --- der / die / das + sein ---
הכלב גדול = Der Hund ist groß | Die Hund ist groß | Das Hund ist groß | Der Hund sind groß
החתול קטן = Die Katze ist klein | Der Katze ist klein | Das Katze ist klein | Die Katze sind klein
הבית חדש = Das Haus ist neu | Der Haus ist neu | Die Haus ist neu | Das Haus sind neu
השולחן ישן = Der Tisch ist alt | Die Tisch ist alt | Das Tisch ist alt | Der Tisch sind alt
המים קרים = Das Wasser ist kalt | Die Wasser sind kalt | Der Wasser ist kalt | Das Wasser sind kalt
החלב קר = Die Milch ist kalt | Der Milch ist kalt | Das Milch ist kalt | Die Milch sind kalt
העיר יפה = Die Stadt ist schön | Der Stadt ist schön | Das Stadt ist schön | Die Stadt sind schön
// --- er, sie, es: לפי המילה בגרמנית ---
הוא (השולחן) גדול = Er ist groß | Es ist groß | Sie ist groß | Er sind groß # der Tisch
היא (המנורה) חדשה = Sie ist neu | Er ist neu | Es ist neu | Sie sind neu # die Lampe
הוא (הבית) ישן = Es ist alt | Er ist alt | Sie ist alt | Es sind alt # das Haus
היא (המכונית) גדולה = Es ist groß | Sie ist groß | Er ist groß | Es sind groß # das Auto
הוא (החלב) קר = Sie ist kalt | Er ist kalt | Es ist kalt | Sie sind kalt # die Milch
// --- רבים: -e ---
הכלבים = die Hunde | der Hunde | die Hunden | die Hünde
השולחנות = die Tische | der Tische | die Tischen | die Tisch
הימים = die Tage | die Tagen | der Tage | die Täge
// --- רבים: -n / -en ---
הנשים = die Frauen | die Fraus | der Frauen | die Fräuen
הדלתות = die Türen | die Türs | der Türen | die Tür
החתולים = die Katzen | die Katze | die Katzes | der Katzen
הפרחים = die Blumen | die Blume | die Blumes | der Blumen
// --- רבים: -er ---
הילדים = die Kinder | die Kinds | die Kindern | der Kinder
הספרים = die Bücher | die Buchs | die Bucher | die Büchern
הבתים = die Häuser | die Hauser | die Hause | die Häusern
// --- רבים: Umlaut ---
התפוחים = die Äpfel | die Apfel | die Apfels | die Äpfeln
האבות = die Väter | die Vater | die Vaters | die Vätern
האמהות = die Mütter | die Mutter | die Mutters | die Müttern
האחים (רק בנים) =die Brüder | die Bruder | die Bruders | die Brüdern
// --- רבים: -s ---
המכוניות = die Autos | die Auto | die Autoen | die Äutos
המלונות = die Hotels | die Hotel | die Hotele | die Hotelen
// --- רבים: בלי שינוי ---
המורים = die Lehrer | die Lehrers | die Lehrern | die Lehreren
החדרים = die Zimmer | die Zimmers | die Zimmern | die Zimmeren
הילדות = die Mädchen | die Mädchens | die Mädchenen | der Mädchen
החלונות = die Fenster | die Fensters | die Fenstern | der Fenster
// --- Das sind ... ---
אלה הכלבים = Das sind die Hunde | Das ist die Hunde | Das sind der Hunde | Das sind die Hunden
אלה הספרים = Das sind die Bücher | Das ist die Bücher | Das sind das Bücher | Das sind die Buch
אלה הילדים = Das sind die Kinder | Das ist die Kinder | Das sind die Kindern | Das sind das Kinder
הספרים חדשים = Die Bücher sind neu | Die Bücher ist neu | Das Bücher sind neu | Die Buch sind neu
הילדים כאן = Die Kinder sind hier | Die Kinder ist hier | Der Kinder sind hier | Die Kind sind hier
התפוחים טובים = Die Äpfel sind gut | Die Äpfel ist gut | Die Apfel sind gut | Der Äpfel sind gut
הם (הכלבים) גדולים = Sie sind groß | Sie ist groß | Er ist groß | Sie seid groß # die Hunde
// --- מילים מחוברות: המילה האחרונה קובעת ---
דלת הבית = die Haustür | das Haustür | der Haustür | die Hausetür
חדר השינה = das Schlafzimmer | der Schlafzimmer | die Schlafzimmer | das Schlafenzimmer
מיץ התפוחים = der Apfelsaft | die Apfelsaft | das Apfelsaft | der Äpfelsaft
ספר הלימוד = das Schulbuch | der Schulbuch | die Schulbuch | das Schulebuch
`,
  b: `
האיש מגרמניה = Der Mann ist aus Deutschland | Die Mann ist aus Deutschland | Das Mann ist aus Deutschland | Der Mann sind aus Deutschland
האישה רופאה = Die Frau ist Ärztin | Der Frau ist Ärztin | Das Frau ist Ärztin | Die Frau sind Ärztin
הילדים עייפים = Die Kinder sind müde | Die Kinder ist müde | Der Kinder sind müde | Die Kind sind müde
זה תום, הוא המורה = Das ist Tom, er ist der Lehrer | Das ist Tom, er ist die Lehrer | Das ist Tom, er ist das Lehrer | Das ist Tom, es ist der Lehrer
הילדה בת 10 = Das Mädchen ist 10 Jahre alt | Die Mädchen ist 10 Jahre alt | Der Mädchen ist 10 Jahre alt | Das Mädchen sind 10 Jahre alt
הבית חדש והוא גדול = Das Haus ist neu und es ist groß | Das Haus ist neu und er ist groß | Der Haus ist neu und er ist groß | Das Haus ist neu und sie ist groß
החדר קטן = Das Zimmer ist klein | Der Zimmer ist klein | Die Zimmer ist klein | Das Zimmer sind klein
המורים מאוסטריה = Die Lehrer sind aus Österreich | Die Lehrer ist aus Österreich | Der Lehrer sind aus Österreich | Die Lehrern sind aus Österreich
אלה אנה ותום = Das sind Anna und Tom | Das ist Anna und Tom | Das seid Anna und Tom | Das bist Anna und Tom
הכלב והחתול כאן = Der Hund und die Katze sind hier | Der Hund und die Katze ist hier | Die Hund und der Katze sind hier | Das Hund und die Katze sind hier
האמא מורה = Die Mutter ist Lehrerin | Der Mutter ist Lehrerin | Das Mutter ist Lehrerin | Die Mutter sind Lehrerin
התפוחים מישראל = Die Äpfel sind aus Israel | Die Apfel sind aus Israel | Die Äpfel ist aus Israel | Der Äpfel sind aus Israel
אנחנו התלמידים = Wir sind die Schüler | Wir seid die Schüler | Wir sind der Schüler | Wir sind das Schüler || אנחנו התלמידות = Wir sind die Schülerinnen | Wir seid die Schülerinnen | Wir sind der Schülerinnen | Wir sind die Schülerin
בוקר טוב! הקפה חם = Guten Morgen! Der Kaffee ist heiß | Guten Morgen! Die Kaffee ist heiß | Guten Morgen! Das Kaffee ist heiß | Guten Morgen! Der Kaffee sind heiß
`,
});

// -----------------------------------------------------------------------------
// 4. ein, kein, nicht, es gibt
// -----------------------------------------------------------------------------
deLevel({
  id: "de-ein-kein",
  hebrew: "ein, kein, nicht ו־es gibt",
  german: "ein, kein, nicht und es gibt",
  words: `
// --- ein / eine ---
זה כלב = Das ist ein Hund | Das ist eine Hund | Das ist der Hund | Das ist einer Hund
זה שעון = Das ist eine Uhr | Das ist ein Uhr | Das ist die Uhr | Das ist einer Uhr
זה בית = Das ist ein Haus | Das ist eine Haus | Das ist das Haus | Das ist ein Hause
זאת עוגה = Das ist ein Kuchen | Das ist eine Kuchen | Das ist der Kuchen | Das ist einer Kuchen
זה תפוח = Das ist ein Apfel | Das ist eine Apfel | Das ist ein Äpfel | Das ist der Apfel
זאת בננה = Das ist eine Banane | Das ist ein Banane | Das ist die Banane | Das ist eine Bananen
זה ספר = Das ist ein Buch | Das ist eine Buch | Das ist das Buch | Das ist einer Buch
זאת ילדה = Das ist ein Mädchen | Das ist eine Mädchen | Das ist das Mädchen | Das ist einer Mädchen
זה תינוק = Das ist ein Baby | Das ist eine Baby | Das ist das Baby | Das ist ein Babys
זאת מכונית = Das ist ein Auto | Das ist eine Auto | Das ist das Auto | Das ist ein Autos
זה חתול = Das ist eine Katze | Das ist ein Katze | Das ist die Katze | Das ist einer Katze
זאת שאלה = Das ist eine Frage | Das ist ein Frage | Das ist die Frage | Das ist eine Fragen
זה רעיון = Das ist eine Idee | Das ist ein Idee | Das ist die Idee | Das ist einer Idee
זה מורה = Das ist ein Lehrer | Das ist eine Lehrer | Das ist einer Lehrer | Das ist ein Lehrerin
זאת רופאה = Das ist eine Ärztin | Das ist ein Ärztin | Das ist eine Arzt | Das ist einer Ärztin
// --- kein / keine ---
זה לא כלב = Das ist kein Hund | Das ist keine Hund | Das ist nicht Hund | Das ist keiner Hund
זה לא ספר = Das ist kein Buch | Das ist keine Buch | Das ist nicht Buch | Das ist keiner Buch
זה לא שעון = Das ist keine Uhr | Das ist kein Uhr | Das ist nicht Uhr | Das ist keiner Uhr
זאת לא מכונית = Das ist kein Auto | Das ist keine Auto | Das ist nicht Auto | Das ist kein Autos
זה לא תפוח = Das ist kein Apfel | Das ist keine Apfel | Das ist nicht Apfel | Das ist kein Äpfel
זאת לא שאלה = Das ist keine Frage | Das ist kein Frage | Das ist nicht Frage | Das ist keine Fragen
זה לא בית ספר = Das ist keine Schule | Das ist kein Schule | Das ist nicht Schule | Das ist keine Schulen
זאת לא בעיה = Das ist kein Problem | Das ist keine Problem | Das ist nicht Problem | Das ist kein Probleme
אלה לא כלבים = Das sind keine Hunde | Das sind kein Hunde | Das ist keine Hunde | Das sind keine Hund
אלה לא ספרים = Das sind keine Bücher | Das sind kein Bücher | Das sind keine Buch | Das ist kein Bücher
זה לא איש, זאת אישה = Das ist kein Mann, das ist eine Frau | Das ist keine Mann, das ist eine Frau | Das ist kein Mann, das ist ein Frau | Das ist nicht Mann, das ist eine Frau
זה לא חתול, זה כלב = Das ist keine Katze, das ist ein Hund | Das ist kein Katze, das ist ein Hund | Das ist nicht Katze, das ist ein Hund | Das ist keine Katze, das ist eine Hund
// --- kein + מקצוע / לאום ---
אני לא מורה = Ich bin kein Lehrer | Ich bin keine Lehrer | Ich bin keiner Lehrer | Ich kein bin Lehrer || אני לא מורה = Ich bin keine Lehrerin | Ich bin kein Lehrerin | Ich bin keiner Lehrerin | Ich keine bin Lehrerin
אתה לא סטודנט = Du bist kein Student | Du bist keine Student | Du bist keiner Student | Du kein bist Student
את לא תלמידה = Du bist keine Schülerin | Du bist kein Schülerin | Du bist keine Schüler | Du keine bist Schülerin
הוא לא רופא = Er ist kein Arzt | Er ist keine Arzt | Er ist kein Ärztin | Er kein ist Arzt
היא לא סטודנטית = Sie ist keine Studentin | Sie ist kein Studentin | Sie ist keine Student | Sie keine ist Studentin
הם לא תלמידים = Sie sind keine Schüler | Sie sind kein Schüler | Sie ist keine Schüler | Sie sind keine Schule
אני לא גרמני = Ich bin kein Deutscher | Ich bin keine Deutscher | Ich bin kein Deutsche | Ich kein bin Deutscher || אני לא גרמנייה = Ich bin keine Deutsche | Ich bin kein Deutsche | Ich bin keine Deutscher | Ich keine bin Deutsche
// --- nicht ---
אני לא עייף = Ich bin nicht müde | Ich bin kein müde | Ich bin keine müde | Ich nicht bin müde || אני לא עייפה =
הכלב לא גדול = Der Hund ist nicht groß | Der Hund ist kein groß | Der Hund ist keine groß | Der Hund nicht ist groß
זה לא טוב = Das ist nicht gut | Das ist kein gut | Das ist keine gut | Das nicht ist gut
זה לא נכון = Das ist nicht richtig | Das ist kein richtig | Das ist keine richtig | Das nicht ist richtig
הוא לא כאן = Er ist nicht hier | Er ist kein hier | Er ist keine hier | Er nicht ist hier
הם לא כאן = Sie sind nicht hier | Sie sind keine hier | Sie sind kein hier | Sie nicht sind hier
היא לא מגרמניה = Sie ist nicht aus Deutschland | Sie ist kein aus Deutschland | Sie ist keine aus Deutschland | Sie nicht ist aus Deutschland
המים לא קרים = Das Wasser ist nicht kalt | Das Wasser ist kein kalt | Das Wasser ist keine kalt | Das Wasser nicht ist kalt
אנחנו לא מוכנים = Wir sind nicht bereit | Wir sind kein bereit | Wir sind keine bereit | Wir nicht sind bereit || אנחנו לא מוכנות =
// --- nicht + der/die/das ---
זה לא הספר = Das ist nicht das Buch | Das ist kein das Buch | Das ist kein Buch | Das ist nicht Buch
זה לא החתול = Das ist nicht die Katze | Das ist keine die Katze | Das ist keine Katze | Das ist nicht der Katze
זאת לא המורה = Das ist nicht die Lehrerin | Das ist keine Lehrerin | Das ist keine die Lehrerin | Das ist nicht der Lehrerin
// --- es gibt (יש / אין) ---
יש בעיה = Es gibt ein Problem | Es gibt eine Problem | Es gibt kein Problem | Es gibt Problem
יש פה בית ספר = Es gibt hier eine Schule | Es gibt hier ein Schule | Es gibt hier keine Schule | Es gibt hier Schule
אין פה בית ספר = Es gibt hier keine Schule | Es gibt hier kein Schule | Es gibt hier nicht Schule | Es gibt hier eine Schule
יש פה מוזיאון = Es gibt hier ein Museum | Es gibt hier eine Museum | Es gibt hier kein Museum | Es gibt hier Museum
יש פה מלון = Es gibt hier ein Hotel | Es gibt hier eine Hotel | Es gibt hier kein Hotel | Es gibt hier Hotel
אין פה מלון = Es gibt hier kein Hotel | Es gibt hier keine Hotel | Es gibt hier nicht Hotel | Es gibt hier ein Hotel
יש מים = Es gibt Wasser | Es geben Wasser | Es ist Wasser | Es gibt kein Wasser
יש פה הרבה ילדים = Es gibt hier viele Kinder | Es gibt hier viel Kinder | Es gibt hier viele Kind | Es geben hier viele Kinder
אין פה חנויות = Es gibt hier keine Geschäfte | Es gibt hier kein Geschäfte | Es gibt hier nicht Geschäfte | Es geben hier keine Geschäfte
יש פה פארק = Es gibt hier einen Park | Es gibt hier ein Park | Es gibt hier eine Park | Es gibt hier kein Park # der Park: einen
`,
  b: `
זה תום, הוא לא מורה = Das ist Tom, er ist kein Lehrer | Das ist Tom, er ist keine Lehrer | Das ist Tom, er ist keiner Lehrer | Das ist Tom, er kein ist Lehrer
אני לא גרמני, אני ישראלי = Ich bin kein Deutscher, ich bin Israeli | Ich bin keine Deutscher, ich bin Israeli | Ich bin kein Deutscher, ich bist Israeli | Ich bin kein Deutscher, ich bin Israelin || אני לא גרמנייה, אני ישראלית = Ich bin keine Deutsche, ich bin Israelin | Ich bin kein Deutsche, ich bin Israelin | Ich bin keine Deutsche, ich bist Israelin | Ich bin keine Deutscher, ich bin Israelin
זה כלב והוא גדול = Das ist ein Hund und er ist groß | Das ist ein Hund und es ist groß | Das ist eine Hund und er ist groß | Das ist ein Hund und sie ist groß
זאת מכונית והיא חדשה = Das ist ein Auto und es ist neu | Das ist ein Auto und sie ist neu | Das ist eine Auto und sie ist neu | Das ist ein Auto und er ist neu
הילדים לא עייפים = Die Kinder sind nicht müde | Die Kinder sind keine müde | Die Kinder ist nicht müde | Der Kinder sind nicht müde
זה לא הבית, זה בית הספר = Das ist nicht das Haus, das ist die Schule | Das ist kein das Haus, das ist die Schule | Das ist nicht das Haus, das ist der Schule | Das ist kein Haus, das ist die Schule
יש פה מלון ובית ספר = Es gibt hier ein Hotel und eine Schule | Es gibt hier eine Hotel und ein Schule | Es gibt hier ein Hotel und ein Schule | Es geben hier ein Hotel und eine Schule
האישה לא רופאה = Die Frau ist keine Ärztin | Die Frau ist kein Ärztin | Der Frau ist keine Ärztin | Die Frau keine ist Ärztin
אלה לא התפוחים = Das sind nicht die Äpfel | Das sind keine die Äpfel | Das ist nicht die Äpfel | Das sind nicht die Apfel
מה שלומך? לא טוב = Wie geht's? Nicht gut | Wie geht's? Kein gut | Wie geht's? Keine gut | Wie heißt du? Nicht gut
אנחנו לא סטודנטים, אנחנו תלמידים = Wir sind keine Studenten, wir sind Schüler | Wir sind kein Studenten, wir sind Schüler | Wir seid keine Studenten, wir sind Schüler | Wir sind keine Studenten, wir seid Schüler || אנחנו לא סטודנטיות, אנחנו תלמידות = Wir sind keine Studentinnen, wir sind Schülerinnen | Wir sind kein Studentinnen, wir sind Schülerinnen | Wir seid keine Studentinnen, wir sind Schülerinnen | Wir sind keine Studentinnen, wir seid Schülerinnen
אתם לא מאוסטריה = Ihr seid nicht aus Österreich | Ihr seid kein aus Österreich | Ihr sind nicht aus Österreich | Ihr nicht seid aus Österreich
זאת לא הילדה, זה הילד = Das ist nicht das Mädchen, das ist der Junge | Das ist kein das Mädchen, das ist der Junge | Das ist nicht die Mädchen, das ist der Junge | Das ist nicht das Mädchen, das ist das Junge
יש פה הרבה כלבים = Es gibt hier viele Hunde | Es gibt hier viel Hunde | Es geben hier viele Hunde | Es gibt hier viele Hunden
`,
});

// -----------------------------------------------------------------------------
// 5. Präsens: regelmäßige Verben
// -----------------------------------------------------------------------------
deLevel({
  id: "de-present",
  hebrew: "זמן הווה: פעלים רגילים",
  german: "Präsens: regelmäßige Verben",
  words: `
// --- spielen: כל הגופים ---
אני משחק = ich spiele | ich spielst | ich spielt | ich spielen # spielen || אני משחקת =
אתה משחק = du spielst | du spielt | du spiele | du spielen # spielen
הוא משחק = er spielt | er spielst | er spiele | er spielen # spielen
היא משחקת = sie spielt | sie spielen | sie spielst | sie spiele # spielen
אנחנו משחקים = wir spielen | wir spielt | wir spielst | wir spiele # spielen || אנחנו משחקות =
אתם משחקים = ihr spielt | ihr spielen | ihr spielst | ihr spiele # spielen
הם משחקים = sie spielen | sie spielt | sie spielst | sie spiele # spielen
אתה (בנימוס) משחק = Sie spielen | Sie spielt | Sie spielst | Sie spiele # spielen
// --- wohnen, lernen, machen ---
אני גר בברלין = Ich wohne in Berlin | Ich wohnst in Berlin | Ich wohnt in Berlin | Ich wohnen in Berlin # wohnen || אני גרה בברלין =
את גרה בתל אביב = Du wohnst in Tel Aviv | Du wohnt in Tel Aviv | Du wohne in Tel Aviv | Du wohnen in Tel Aviv # wohnen
הם גרים בווינה = Sie wohnen in Wien | Sie wohnt in Wien | Sie wohnst in Wien | Sie wohne in Wien # wohnen
אנחנו גרים בישראל = Wir wohnen in Israel | Wir wohnt in Israel | Wir wohnst in Israel | Wir wohne in Israel # wohnen || אנחנו גרות בישראל =
אני לומד גרמנית = Ich lerne Deutsch | Ich lernst Deutsch | Ich lernt Deutsch | Ich lernen Deutsch # lernen || אני לומדת גרמנית =
הוא לומד גרמנית = Er lernt Deutsch | Er lernst Deutsch | Er lerne Deutsch | Er lernen Deutsch # lernen
היא לומדת מתמטיקה = Sie lernt Mathe | Sie lernst Mathe | Sie lerne Mathe | Sie lernen Mathe # lernen
אנחנו לומדים עברית = Wir lernen Hebräisch | Wir lernt Hebräisch | Wir lernst Hebräisch | Wir lerne Hebräisch # lernen || אנחנו לומדות עברית =
אתם עושים שיעורי בית = Ihr macht Hausaufgaben | Ihr machen Hausaufgaben | Ihr machst Hausaufgaben | Ihr mache Hausaufgaben # machen
היא עושה ספורט = Sie macht Sport | Sie machen Sport | Sie machst Sport | Sie mache Sport # machen
// --- kommen, gehen, trinken ---
הוא בא מישראל = Er kommt aus Israel | Er kommst aus Israel | Er komme aus Israel | Er kommen aus Israel # kommen
אתם באים מגרמניה = Ihr kommt aus Deutschland | Ihr kommen aus Deutschland | Ihr kommst aus Deutschland | Ihr komme aus Deutschland # kommen
אנחנו באים מחר = Wir kommen morgen | Wir kommt morgen | Wir kommst morgen | Wir komme morgen # kommen || אנחנו באות מחר =
אני הולך עכשיו = Ich gehe jetzt | Ich gehst jetzt | Ich geht jetzt | Ich gehen jetzt # gehen || אני הולכת עכשיו =
את הולכת מהר = Du gehst schnell | Du geht schnell | Du gehe schnell | Du gehen schnell # gehen
הוא הולך לבד = Er geht allein | Er gehst allein | Er gehe allein | Er gehen allein # gehen
הוא שותה קפה = Er trinkt Kaffee | Er trinkst Kaffee | Er trinke Kaffee | Er trinken Kaffee # trinken
אתה שותה תה = Du trinkst Tee | Du trinkt Tee | Du trinke Tee | Du trinken Tee # trinken
אנחנו שותים מים = Wir trinken Wasser | Wir trinkt Wasser | Wir trinkst Wasser | Wir trinke Wasser # trinken || אנחנו שותות מים =
אתם שותים מיץ = Ihr trinkt Saft | Ihr trinken Saft | Ihr trinkst Saft | Ihr trinke Saft # trinken
// --- arbeiten, warten, kosten: עם -e- ---
אני עובד = ich arbeite | ich arbeitest | ich arbeitet | ich arbeiten # arbeiten || אני עובדת =
אתה עובד = du arbeitest | du arbeitst | du arbeitet | du arbeiten # arbeiten
הוא עובד = er arbeitet | er arbeit | er arbeitest | er arbeiten # arbeiten
אתם עובדים = ihr arbeitet | ihr arbeitt | ihr arbeiten | ihr arbeitest # arbeiten
היא עובדת הרבה = Sie arbeitet viel | Sie arbeit viel | Sie arbeiten viel | Sie arbeitest viel # arbeiten
הם עובדים היום = Sie arbeiten heute | Sie arbeitet heute | Sie arbeitest heute | Sie arbeit heute # arbeiten
אתה מחכה כאן = Du wartest hier | Du wartst hier | Du wartet hier | Du warten hier # warten
זה עולה 5 יורו = Das kostet 5 Euro | Das kost 5 Euro | Das kosten 5 Euro | Das kostest 5 Euro # kosten
// --- heißen, tanzen: du ...t ---
קוראים לך אנה = Du heißt Anna | Du heißst Anna | Du heiß Anna | Du heißen Anna # heißen
קוראים לו תום = Er heißt Tom | Er heißen Tom | Er heißst Tom | Er heiße Tom # heißen
קוראים להם אנה ותום = Sie heißen Anna und Tom | Sie heißt Anna und Tom | Sie heißst Anna und Tom | Sie heiße Anna und Tom # heißen
אתה רוקד = du tanzt | du tanzst | du tanze | du tanzen # tanzen
היא רוקדת יפה = Sie tanzt schön | Sie tanzen schön | Sie tanze schön | Sie tanzst schön # tanzen
אנחנו רוקדים = wir tanzen | wir tanzt | wir tanze | wir tanzst # tanzen || אנחנו רוקדות =
// --- עוד פעלים ---
אני שומע מוזיקה = Ich höre Musik | Ich hörst Musik | Ich hört Musik | Ich hören Musik # hören || אני שומעת מוזיקה =
אני כותב = ich schreibe | ich schreibst | ich schreibt | ich schreiben # schreiben || אני כותבת =
היא מבשלת = Sie kocht | Sie kochst | Sie koche | Sie kochen # kochen
את מבשלת טוב = Du kochst gut | Du kocht gut | Du koche gut | Du kochen gut # kochen
אתם שוחים = Ihr schwimmt | Ihr schwimmen | Ihr schwimmst | Ihr schwimme # schwimmen
הם קונים לחם = Sie kaufen Brot | Sie kauft Brot | Sie kaufst Brot | Sie kaufe Brot # kaufen
אתה שואל הרבה = Du fragst viel | Du fragt viel | Du frage viel | Du fragen viel # fragen
הוא אומר שלום = Er sagt Hallo | Er sagst Hallo | Er sage Hallo | Er sagen Hallo # sagen
הם רוקדים ושרים = Sie tanzen und singen | Sie tanzt und singt | Sie tanzen und singt | Sie tanzst und singen
// --- Sie, nicht ---
אתה (בנימוס) גר בברלין = Sie wohnen in Berlin | Sie wohnt in Berlin | Sie wohnst in Berlin | Sie wohne in Berlin
את (בנימוס) עובדת הרבה = Sie arbeiten viel | Sie arbeitet viel | Sie arbeitest viel | Sie arbeite viel
אני משחק כדורגל היום = Ich spiele heute Fußball | Ich spielt heute Fußball | Ich spielen heute Fußball | Ich spielst heute Fußball || אני משחקת כדורגל היום =
אני לא עובד = Ich arbeite nicht | Ich nicht arbeite | Ich arbeite kein | Ich arbeitet nicht || אני לא עובדת =
`,
  b: `
אני תלמיד ואני לומד גרמנית = Ich bin Schüler und ich lerne Deutsch | Ich bin Schüler und ich lernt Deutsch | Ich bin Schüler und ich lernen Deutsch | Ich bist Schüler und ich lerne Deutsch || אני תלמידה ואני לומדת גרמנית = Ich bin Schülerin und ich lerne Deutsch | Ich bin Schülerin und ich lernt Deutsch | Ich bin Schülerin und ich lernen Deutsch | Ich bist Schülerin und ich lerne Deutsch
הילדים משחקים = Die Kinder spielen | Die Kinder spielt | Der Kinder spielen | Die Kinder spielst
המורה בא מאוסטריה = Der Lehrer kommt aus Österreich | Die Lehrer kommt aus Österreich | Der Lehrer kommen aus Österreich | Der Lehrer kommst aus Österreich
הילדה גרה בווינה = Das Mädchen wohnt in Wien | Die Mädchen wohnt in Wien | Das Mädchen wohnen in Wien | Das Mädchen wohnst in Wien
האישה עובדת והאיש מבשל = Die Frau arbeitet und der Mann kocht | Die Frau arbeit und der Mann kocht | Der Frau arbeitet und die Mann kocht | Die Frau arbeitet und der Mann kochen
הוא לא עובד, הוא סטודנט = Er arbeitet nicht, er ist Student | Er arbeit nicht, er ist Student | Er arbeitet kein, er ist Student | Er nicht arbeitet, er ist Student
אנחנו לא עייפים, אנחנו רוקדים = Wir sind nicht müde, wir tanzen | Wir sind kein müde, wir tanzen | Wir sind nicht müde, wir tanzt | Wir seid nicht müde, wir tanzen || אנחנו לא עייפות, אנחנו רוקדות =
יש פה ילדים והם משחקים = Es gibt hier Kinder und sie spielen | Es gibt hier Kinder und sie spielt | Es geben hier Kinder und sie spielen | Es gibt hier Kinder und sie spielst
זאת אנה, היא גרה בברלין = Das ist Anna, sie wohnt in Berlin | Das ist Anna, sie wohnen in Berlin | Das ist Anna, er wohnt in Berlin | Das ist Anna, sie wohnst in Berlin
אתם תלמידים ואתם לומדים הרבה = Ihr seid Schüler und ihr lernt viel | Ihr seid Schüler und ihr lernen viel | Ihr sind Schüler und ihr lernt viel | Ihr seid Schüler und ihr lernst viel
הכלב שותה מים = Der Hund trinkt Wasser | Die Hund trinkt Wasser | Der Hund trinken Wasser | Das Hund trinkt Wasser
האבא עובד הרבה = Der Vater arbeitet viel | Der Vater arbeit viel | Die Vater arbeitet viel | Der Vater arbeiten viel
מה שלומך? אני עובד הרבה = Wie geht's? Ich arbeite viel | Wie geht's? Ich arbeitest viel | Wie geht's? Ich arbeitet viel | Wie heißt du? Ich arbeite viel || מה שלומך? אני עובדת הרבה =
התלמידים באים מישראל = Die Schüler kommen aus Israel | Die Schüler kommt aus Israel | Der Schüler kommen aus Israel | Die Schülern kommen aus Israel
`,
});

// -----------------------------------------------------------------------------
// 6. haben + Fragen
// -----------------------------------------------------------------------------
deLevel({
  id: "de-haben-questions",
  hebrew: "haben ושאלות: מי? מה? איפה?",
  german: "haben und Fragen: wer? was? wo?",
  words: `
// --- haben ---
יש לי = ich habe | ich hast | ich hat | ich haben # haben
יש לך = du hast | du habst | du hat | du habe # haben
יש לו = er hat | er hast | er habt | er haben # haben
יש לה = sie hat | sie haben | sie hast | sie habt # haben
יש לנו = wir haben | wir habt | wir hat | wir habe # haben
יש לכם = ihr habt | ihr haben | ihr hast | ihr hat # haben
יש להם = sie haben | sie hat | sie habt | sie hast # haben
יש לך (בנימוס) = Sie haben | Sie hat | Sie hast | Sie habt # haben
// --- haben במשפט ---
יש לי חתול = Ich habe eine Katze | Ich habe ein Katze | Ich hast eine Katze | Ich bin eine Katze
יש לה מכונית = Sie hat ein Auto | Sie hat eine Auto | Sie haben ein Auto | Sie ist ein Auto
יש לי שאלה = Ich habe eine Frage | Ich habe ein Frage | Ich hat eine Frage | Ich bin eine Frage
יש לנו זמן = Wir haben Zeit | Wir habt Zeit | Wir sind Zeit | Wir hat Zeit
אין לי זמן = Ich habe keine Zeit | Ich habe kein Zeit | Ich habe nicht Zeit | Ich bin keine Zeit
אני רעב = Ich habe Hunger | Ich bin Hunger | Ich hast Hunger | Ich hat Hunger || אני רעבה =
את צמאה = Du hast Durst | Du bist Durst | Du habst Durst | Du hat Durst
יש לו שני אחים = Er hat zwei Brüder | Er hat zwei Bruder | Er hast zwei Brüder | Er ist zwei Brüder
יש להם ילדים = Sie haben Kinder | Sie hat Kinder | Sie habt Kinder | Sie sind Kinder
יש לכם בית = Ihr habt ein Haus | Ihr haben ein Haus | Ihr habt eine Haus | Ihr seid ein Haus
אין להם מכונית = Sie haben kein Auto | Sie haben keine Auto | Sie hat kein Auto | Sie haben nicht Auto
// --- שאלות כן/לא: הפועל בהתחלה ---
אתה עייף? = Bist du müde? | Ist du müde? | Bin du müde? | Du müde bist?
יש לך זמן? = Hast du Zeit? | Habst du Zeit? | Hat du Zeit? | Du Zeit hast?
יש לך אחים ואחיות? = Hast du Geschwister? | Hat du Geschwister? | Habst du Geschwister? | Du Geschwister hast?
את רעבה? = Hast du Hunger? | Bist du Hunger? | Hat du Hunger? | Du Hunger hast?
אתה משחק כדורגל? = Spielst du Fußball? | Spielt du Fußball? | Spiele du Fußball? | Du Fußball spielst?
היא גרה כאן? = Wohnt sie hier? | Wohnst sie hier? | Wohnen sie hier? | Sie hier wohnt?
אתם באים? = Kommt ihr? | Kommen ihr? | Kommst ihr? | Ihr kommen?
הם מגרמניה? = Sind sie aus Deutschland? | Ist sie aus Deutschland? | Seid sie aus Deutschland? | Sie aus Deutschland sind?
הוא רופא? = Ist er Arzt? | Ist er Ärztin? | Bist er Arzt? | Er Arzt ist?
יש לכם חתול? = Habt ihr eine Katze? | Haben ihr eine Katze? | Habt ihr ein Katze? | Hast ihr eine Katze?
אתה (בנימוס) מורה? = Sind Sie Lehrer? | Ist Sie Lehrer? | Bist Sie Lehrer? | Sie Lehrer sind?
// --- מילות שאלה ---
מי? = wer | wo | wie | was
מה? = was | wer | wo | wann
איפה? = wo | wohin | woher | wer
לאן? = wohin | wo | woher | wann
מאיפה? = woher | wohin | wo | wie
איך? = wie | wo | wer | was
מתי? = wann | wenn | wer | wie
למה? = warum | wann | wo | was
כמה (כסף)? = wie viel | wie viele | wo viel | was viel
כמה (ילדים)? = wie viele | wie viel | wo viele | was viele
// --- שאלות עם מילת שאלה: הפועל שני ---
מי זה? = Wer ist das? | Was ist das? | Wie ist das? | Wo ist das?
מה זה? = Was ist das? | Wer ist das? | Wo ist das? | Wie ist das?
מה יש לך? = Was hast du? | Was du hast? | Wer hast du? | Was hat du?
למי יש זמן? = Wer hat Zeit? | Wer haben Zeit? | Wem hat Zeit? | Was hat Zeit?
מי בא היום? = Wer kommt heute? | Wer kommen heute? | Was kommt heute? | Wer kommst heute?
איפה אתה גר? = Wo wohnst du? | Wo du wohnst? | Wohin wohnst du? | Wo wohnt du?
איפה בית הספר? = Wo ist die Schule? | Wo ist der Schule? | Wohin ist die Schule? | Wo die Schule ist?
איפה אתה (בנימוס) גר? = Wo wohnen Sie? | Wo wohnt Sie? | Wo Sie wohnen? | Wo wohnst Sie? # Sie
לאן את הולכת? = Wohin gehst du? | Wo gehst du? | Woher gehst du? | Wohin du gehst?
מאיפה הוא בא? = Woher kommt er? | Wohin kommt er? | Wo kommt er? | Woher kommst er?
מאיפה אתם באים? = Woher kommt ihr? | Woher kommen ihr? | Wohin kommt ihr? | Woher ihr kommt?
איך קוראים לה? = Wie heißt sie? | Wer heißt sie? | Was heißt sie? | Wie heißen sie?
בן כמה אתה? = Wie alt bist du? | Wie alt hast du? | Wie viel alt bist du? | Wie alt du bist?
מתי אתה בא? = Wann kommst du? | Wenn kommst du? | Wann du kommst? | Wo kommst du?
למה את עייפה? = Warum bist du müde? | Warum du bist müde? | Wann bist du müde? | Warum ist du müde?
למה אתה לומד גרמנית? = Warum lernst du Deutsch? | Warum du lernst Deutsch? | Warum lernt du Deutsch? | Wann lernst du Deutsch?
מה אתה עושה? = Was machst du? | Was du machst? | Wer machst du? | Was macht du?
מה הם שותים? = Was trinken sie? | Was trinkt sie? | Was sie trinken? | Wer trinken sie?
כמה זה עולה? = Wie viel kostet das? | Wie viele kostet das? | Was viel kostet das? | Wie viel kosten das?
כמה ילדים יש לך? = Wie viele Kinder hast du? | Wie viele Kinder hat du? | Wie viele Kinder du hast? | Wie viele Kinder habt du?
// --- welcher, welche, welches ---
איזה יום היום? = Welcher Tag ist heute? | Welche Tag ist heute? | Welches Tag ist heute? | Welcher Tag heute ist?
איזה ספר? = Welches Buch? | Welcher Buch? | Welche Buch? | Was Buch?
איזו עיר? = Welche Stadt? | Welcher Stadt? | Welches Stadt? | Wo Stadt?
איזה צבע? = Welche Farbe? | Welcher Farbe? | Welches Farbe? | Wie Farbe?
`,
  b: `
יש לך אחות? = Hast du eine Schwester? | Hast du ein Schwester? | Hat du eine Schwester? | Bist du eine Schwester?
מאיפה המורה בא? = Woher kommt der Lehrer? | Woher kommt die Lehrer? | Woher kommen der Lehrer? | Wohin kommt der Lehrer?
איפה הילדים? = Wo sind die Kinder? | Wo ist die Kinder? | Wo sind der Kinder? | Wohin sind die Kinder?
מה זה? זה ספר = Was ist das? Das ist ein Buch | Was ist das? Das ist eine Buch | Wer ist das? Das ist ein Buch | Was ist das? Das sind ein Buch
מי זה? זה לא המורה = Wer ist das? Das ist nicht der Lehrer | Wer ist das? Das ist kein der Lehrer | Was ist das? Das ist nicht der Lehrer | Wer ist das? Das ist nicht die Lehrer
למה אין לך זמן? = Warum hast du keine Zeit? | Warum du hast keine Zeit? | Warum hast du kein Zeit? | Wann hast du keine Zeit?
אתם עובדים היום? = Arbeitet ihr heute? | Arbeiten ihr heute? | Arbeit ihr heute? | Arbeitest ihr heute?
יש פה בית ספר? = Gibt es hier eine Schule? | Gibt es hier ein Schule? | Gibt hier es eine Schule? | Gibt es hier keine Schule?
בת כמה הילדה? = Wie alt ist das Mädchen? | Wie alt ist die Mädchen? | Wie alt hat das Mädchen? | Wie alt das Mädchen ist?
מה אתם שותים? מים? = Was trinkt ihr? Wasser? | Was trinken ihr? Wasser? | Was ihr trinkt? Wasser? | Wer trinkt ihr? Wasser?
איפה את עובדת? = Wo arbeitest du? | Wo arbeitst du? | Wo du arbeitest? | Wohin arbeitest du?
האיש רופא? = Ist der Mann Arzt? | Ist die Mann Arzt? | Ist der Mann Ärztin? | Hat der Mann Arzt?
למה הכלב לא משחק? = Warum spielt der Hund nicht? | Warum spielt der Hund kein? | Warum der Hund spielt nicht? | Warum spielt die Hund nicht?
יש להם ילדים? = Haben sie Kinder? | Hat sie Kinder? | Habt sie Kinder? | Haben sie Kindern?
אתה (בנימוס) מאוסטריה? = Sind Sie aus Österreich? | Ist Sie aus Österreich? | Seid Sie aus Österreich? | Sind Sie von Österreich?
`,
});

// -----------------------------------------------------------------------------
// 7. Stem-changing verbs
// -----------------------------------------------------------------------------
deLevel({
  id: "de-stem-change",
  hebrew: "פעלים שמשנים תנועה: fährt, isst, liest",
  german: "Verben mit Vokalwechsel: fährt, isst, liest",
  words: `
// --- a → ä (fahren, schlafen, laufen, tragen) ---
הוא נוסע = er fährt | er fahrt | er fähren | er fährst # fahren
את נוסעת = du fährst | du fahrst | du fährt | du fahren # fahren
אני נוסע = ich fahre | ich fähre | ich fährt | ich fährst # fahren || אני נוסעת =
אנחנו נוסעים = wir fahren | wir fähren | wir fährt | wir fahrt # fahren || אנחנו נוסעות =
אתם נוסעים = ihr fahrt | ihr fährt | ihr fahren | ihr fährst # fahren
הם נוסעים = sie fahren | sie fähren | sie fährt | sie fahrt # fahren
היא ישנה = sie schläft | sie schlaft | sie schläfst | sie schlafen # schlafen
אתה ישן = du schläfst | du schlafst | du schläft | du schlafen # schlafen
אני ישן = ich schlafe | ich schläfe | ich schläft | ich schläfst # schlafen || אני ישנה =
הוא רץ = er läuft | er lauft | er läufst | er laufen # laufen
את רצה = du läufst | du laufst | du läuft | du laufen # laufen
הוא לובש = er trägt | er tragt | er trägst | er tragen # tragen
// --- e → i (essen, sprechen, helfen, nehmen, geben, treffen) ---
הוא אוכל = er isst | er esst | er ist | er essen # essen
את אוכלת = du isst | du esst | du ist | du essen # essen
אני אוכל = ich esse | ich isse | ich isst | ich esst # essen || אני אוכלת =
הוא מדבר = er spricht | er sprecht | er sprichst | er sprechen # sprechen
אתה מדבר = du sprichst | du sprechst | du spricht | du sprechen # sprechen
אנחנו מדברים = wir sprechen | wir sprichen | wir spricht | wir sprecht # sprechen || אנחנו מדברות =
הוא עוזר = er hilft | er helft | er hilfst | er helfen # helfen
את עוזרת = du hilfst | du helfst | du hilft | du helfen # helfen
הוא לוקח = er nimmt | er nehmt | er nimmst | er nehmen # nehmen
אתה לוקח = du nimmst | du nehmst | du nimmt | du nehmen # nehmen
הוא נותן = er gibt | er gebt | er gibst | er geben # geben
את נותנת = du gibst | du gebst | du gibt | du geben # geben
הוא פוגש = er trifft | er trefft | er triffst | er treffen # treffen
היא שוכחת = sie vergisst | sie vergesst | sie vergisse | sie vergessen # vergessen
// --- e → ie (lesen, sehen) ---
הוא קורא = er liest | er lest | er liesst | er lesen # lesen
את קוראת = du liest | du lest | du liesst | du lesen # lesen
הוא רואה = er sieht | er seht | er siehst | er sehen # sehen
אתה רואה = du siehst | du sehst | du sieht | du sehen # sehen
אתם רואים = ihr seht | ihr sieht | ihr sehen | ihr siehst # sehen
// --- wissen ---
אני יודע = ich weiß | ich wisse | ich weißt | ich wissen # wissen || אני יודעת =
אתה יודע = du weißt | du weiß | du wisst | du wissen # wissen
הוא יודע = er weiß | er weißt | er wisst | er wissen # wissen
אנחנו יודעים = wir wissen | wir weißen | wir wisst | wir weiß # wissen || אנחנו יודעות =
אתם יודעים = ihr wisst | ihr weißt | ihr wissen | ihr weiß # wissen
// --- werden: es wird ---
מתקרר = Es wird kalt | Es werdet kalt | Es wirst kalt | Es werden kalt # werden
מחשיך = Es wird dunkel | Es werdet dunkel | Es wirst dunkel | Es werde dunkel # werden
הוא מתעייף = Er wird müde | Er wirst müde | Er werdet müde | Er werde müde # werden
אתה מתעייף = Du wirst müde | Du werdest müde | Du wird müde | Du werdet müde # werden
// --- sentences ---
הוא נוסע מהר = Er fährt schnell | Er fahrt schnell | Er fährst schnell | Er fahren schnell
היא ישנה הרבה = Sie schläft viel | Sie schlaft viel | Sie schläfst viel | Sie schlafen viel
הילד רץ מהר = Das Kind läuft schnell | Das Kind lauft schnell | Das Kind läufst schnell | Der Kind läuft schnell
הרכבת נוסעת = Der Zug fährt | Der Zug fahrt | Der Zug fährst | Die Zug fährt
אמא ישנה עכשיו = Mama schläft jetzt | Mama schlaft jetzt | Mama schläfst jetzt | Mama schlafen jetzt
אתה אוכל לחם? = Isst du Brot? | Esst du Brot? | Ist du Brot? | Essen du Brot?
הוא לא אוכל בשר = Er isst kein Fleisch | Er isst nicht Fleisch | Er esst kein Fleisch | Er ist kein Fleisch
אתם אוכלים הרבה = Ihr esst viel | Ihr isst viel | Ihr essen viel | Ihr est viel
היא מדברת גרמנית = Sie spricht Deutsch | Sie sprecht Deutsch | Sie sprichst Deutsch | Sie sprechen Deutsch
אתה מדבר עברית? = Sprichst du Hebräisch? | Sprechst du Hebräisch? | Spricht du Hebräisch? | Sprechen du Hebräisch?
אבא קורא את העיתון = Papa liest die Zeitung | Papa lest die Zeitung | Papa liesst die Zeitung | Papa lesen die Zeitung
הם קוראים ספרים = Sie lesen Bücher | Sie liest Bücher | Sie lest Bücher | Sie lesen Buchen
אתה רואה את הבית? = Siehst du das Haus? | Sehst du das Haus? | Sieht du das Haus? | Siehst du der Haus?
מה הוא רואה? = Was sieht er? | Was seht er? | Was siehst er? | Was er sieht?
מה אתה לוקח? = Was nimmst du? | Was nehmst du? | Was nimmt du? | Was du nimmst?
הוא עוזר הרבה = Er hilft viel | Er helft viel | Er hilfst viel | Er helfen viel
היא פוגשת את אנה = Sie trifft Anna | Sie trefft Anna | Sie triffst Anna | Sie treffen Anna
הוא לובש חולצה = Er trägt ein Hemd | Er tragt ein Hemd | Er trägst ein Hemd | Er tragen ein Hemd
מתי אתה נוסע? = Wann fährst du? | Wann fahrst du? | Wann fährt du? | Wann du fährst?
את שוכחת הכול = Du vergisst alles | Du vergesst alles | Du vergissen alles | Du vergiss alles
אני לא יודע = Ich weiß nicht | Ich weiß kein | Ich wisse nicht | Ich nicht weiß || אני לא יודעת =
הוא יודע הכול = Er weiß alles | Er weißt alles | Er wisst alles | Er wissen alles
אתה יודע את זה? = Weißt du das? | Weiß du das? | Wisst du das? | Wissen du das?
`,
  b: `
למה אתה נוסע מהר? = Warum fährst du schnell? | Warum fahrst du schnell? | Warum du fährst schnell? | Warum fährt du schnell?
הכלב רץ, החתול ישן = Der Hund läuft, die Katze schläft | Der Hund lauft, die Katze schlaft | Die Hund läuft, der Katze schläft | Der Hund läuft, die Katze schlafen
אנה לא אוכלת שוקולד = Anna isst keine Schokolade | Anna isst nicht Schokolade | Anna esst keine Schokolade | Anna ist keine Schokolade
מי מדבר גרמנית? = Wer spricht Deutsch? | Wer sprecht Deutsch? | Wer sprichst Deutsch? | Wo spricht Deutsch?
המורה קורא ספר = Der Lehrer liest ein Buch | Die Lehrer liest ein Buch | Der Lehrer lest ein Buch | Der Lehrer liest eine Buch
איפה הילדים ישנים? = Wo schlafen die Kinder? | Wo schläft die Kinder? | Wo schlafen die Kindern? | Wo die Kinder schlafen?
מה את אוכלת היום? = Was isst du heute? | Was esst du heute? | Was ist du heute? | Was du isst heute?
האוטובוס נוסע לאט = Der Bus fährt langsam | Das Bus fährt langsam | Der Bus fahrt langsam | Der Bus fährst langsam
אתם יודעים את זה? = Wisst ihr das? | Weißt ihr das? | Wissen ihr das? | Weiß ihr das?
אני חדש, אני לא יודע = Ich bin neu, ich weiß es nicht | Ich bin neu, ich weißt es nicht | Ich habe neu, ich weiß es nicht | Ich bin neu, ich wisse es nicht || אני חדשה, אני לא יודעת =
הוא מדבר עברית? = Spricht er Hebräisch? | Sprichst er Hebräisch? | Sprecht er Hebräisch? | Sprechen er Hebräisch?
הוא עייף, הוא ישן = Er ist müde, er schläft | Er hat müde, er schläft | Er ist müde, er schlaft | Er ist müde, er schläfst
כמה ספרים אתה קורא? = Wie viele Bücher liest du? | Wie viele Bücher lest du? | Wie viele Bücher du liest? | Wie viele Buch liest du?
אתם נוסעים היום? = Fahrt ihr heute? | Fährt ihr heute? | Fahren ihr heute? | Fährst ihr heute?
`,
});

// -----------------------------------------------------------------------------
// 8. Word order
// -----------------------------------------------------------------------------
deLevel({
  id: "de-word-order",
  hebrew: "סדר המילים: הפועל במקום השני",
  german: "Wortstellung: das Verb auf Platz zwei",
  words: `
// --- und, aber, oder, denn, sondern ---
ו (אני ואתה) = und | oder | aber | denn
אבל = aber | oder | und | sondern
או = oder | aber | und | denn
כי = denn | aber | oder | sondern
אלא = sondern | aber | oder | denn
// --- the verb in second place ---
היום אני משחק כדורגל = Heute spiele ich Fußball | Heute ich spiele Fußball | Heute spielen ich Fußball | Heute ich Fußball spiele || היום אני משחקת כדורגל =
מחר אני עובד = Morgen arbeite ich | Morgen ich arbeite | Morgen arbeitet ich | Morgen ich arbeiten || מחר אני עובדת =
ביום שני אני לומד גרמנית = Am Montag lerne ich Deutsch | Am Montag ich lerne Deutsch | Am Montag lernt ich Deutsch | Am Montag ich Deutsch lerne || ביום שני אני לומדת גרמנית =
עכשיו הוא ישן = Jetzt schläft er | Jetzt er schläft | Jetzt er schlafen | Er jetzt schläft
בערב אנחנו אוכלים = Am Abend essen wir | Am Abend wir essen | Am Abend wir esst | Am Abend esst wir || בערב אנחנו אוכלות =
בבוקר היא שותה קפה = Am Morgen trinkt sie Kaffee | Am Morgen sie trinkt Kaffee | Am Morgen trinkt Kaffee sie | Am Morgen sie Kaffee trinkt
היום יש לי זמן = Heute habe ich Zeit | Heute ich habe Zeit | Heute hat ich Zeit | Heute ich Zeit habe
אחר כך אנחנו משחקים = Dann spielen wir | Dann wir spielen | Dann spielt wir | Wir dann spielen || אחר כך אנחנו משחקות =
שם גרה סבתא = Dort wohnt Oma | Dort Oma wohnt | Dort wohnen Oma | Oma dort wohnt
כאן גרים הרבה אנשים = Hier wohnen viele Leute | Hier viele Leute wohnen | Hier wohnt viele Leute | Hier Leute wohnen viele
אולי הוא בא = Vielleicht kommt er | Vielleicht er kommt | Vielleicht kommen er | Er vielleicht kommt
בקיץ חם = Im Sommer ist es heiß | Im Sommer es ist heiß | Im Sommer ist heiß | Im Sommer heiß es ist
בגרמניה קר = In Deutschland ist es kalt | In Deutschland es ist kalt | In Deutschland ist kalt | In Deutschland kalt es ist
ביום ראשון אנחנו נוסעים = Am Sonntag fahren wir | Am Sonntag wir fahren | Am Sonntag fahrt wir | Wir am Sonntag fahren || ביום ראשון אנחנו נוסעות =
בסוף השבוע אנחנו ישנים הרבה = Am Wochenende schlafen wir viel | Am Wochenende wir schlafen viel | Am Wochenende schläft wir viel | Am Wochenende wir viel schlafen || בסוף השבוע אנחנו ישנות הרבה =
עכשיו אני מבין = Jetzt verstehe ich | Jetzt ich verstehe | Jetzt versteht ich | Ich jetzt verstehe || עכשיו אני מבינה =
אולי היא יודעת = Vielleicht weiß sie | Vielleicht sie weiß | Vielleicht weißt sie | Sie vielleicht weiß
// --- es gibt after a time or place ---
בברלין יש הרבה פארקים = In Berlin gibt es viele Parks | In Berlin es gibt viele Parks | In Berlin viele Parks gibt es | In Berlin gibt viele Parks
היום יש מבחן = Heute gibt es eine Prüfung | Heute es gibt eine Prüfung | Heute gibt eine Prüfung | Es heute gibt eine Prüfung
שם יש בית ספר = Dort gibt es eine Schule | Dort es gibt eine Schule | Dort gibt eine Schule | Es dort gibt eine Schule
// --- questions: the verb first or after the question word ---
אתה בא היום? = Kommst du heute? | Du heute kommst? | Heute du kommst? | Kommt du heute?
היא גרה בברלין? = Wohnt sie in Berlin? | Sie in Berlin wohnt? | Wohnst sie in Berlin? | Wohnen sie in Berlin?
יש לך שאלה? = Hast du eine Frage? | Hast eine Frage du? | Hat du eine Frage? | Habst du eine Frage?
אתם מדברים גרמנית? = Sprecht ihr Deutsch? | Sprechen ihr Deutsch? | Sprecht Deutsch ihr? | Spricht ihr Deutsch?
איפה את גרה עכשיו? = Wo wohnst du jetzt? | Wo du wohnst jetzt? | Wo wohnt du jetzt? | Wohnst wo du jetzt?
מה אתם עושים היום? = Was macht ihr heute? | Was ihr macht heute? | Was ihr heute macht? | Was machen ihr heute?
מתי הרכבת באה? = Wann kommt der Zug? | Wann der Zug kommt? | Wann kommt die Zug? | Der Zug wann kommt?
למה את לומדת עברית? = Warum lernst du Hebräisch? | Warum du lernst Hebräisch? | Warum lernt du Hebräisch? | Warum Hebräisch lernst du?
מאיפה הם באים? = Woher kommen sie? | Woher sie kommen? | Woher kommt sie? | Woher kommst sie?
מתי אתה אוכל? = Wann isst du? | Wann du isst? | Wann esst du? | Isst wann du?
מה הוא לומד? = Was lernt er? | Was er lernt? | Was lernst er? | Lernt was er?
// --- nicht: where does it go? ---
אני לא בא = Ich komme nicht | Ich nicht komme | Ich komme kein | Nicht ich komme || אני לא באה =
הוא לא עייף = Er ist nicht müde | Er ist müde nicht | Er nicht ist müde | Er ist kein müde
האוכל לא טוב = Das Essen ist nicht gut | Das Essen nicht ist gut | Das Essen ist gut nicht | Das Essen ist kein gut
אני לא גר כאן = Ich wohne nicht hier | Ich nicht wohne hier | Nicht ich wohne hier | Ich wohne kein hier || אני לא גרה כאן =
היא לא משחקת היום = Sie spielt heute nicht | Sie nicht spielt heute | Sie spielt heute kein | Sie heute nicht spielt
אנחנו לא מבינים את זה = Wir verstehen das nicht | Wir nicht verstehen das | Wir verstehen kein das | Wir das nicht verstehen || אנחנו לא מבינות את זה =
בשבת אנחנו לא עובדים = Am Samstag arbeiten wir nicht | Am Samstag wir arbeiten nicht | Am Samstag wir nicht arbeiten | Am Samstag nicht arbeiten wir || בשבת אנחנו לא עובדות =
היום אני לא עובד = Heute arbeite ich nicht | Heute ich arbeite nicht | Heute ich nicht arbeite | Heute arbeite ich kein || היום אני לא עובדת =
בערב אני לא אוכל = Am Abend esse ich nicht | Am Abend ich esse nicht | Am Abend ich nicht esse | Am Abend esse ich kein || בערב אני לא אוכלת =
// --- und, aber, oder, denn: the order does not change ---
אני גר כאן והוא גר שם = Ich wohne hier und er wohnt dort | Ich wohne hier und wohnt er dort | Ich wohne hier und er dort wohnt | Ich wohne hier oder er wohnt dort || אני גרה כאן והוא גר שם =
אני עייף, אבל אני עובד = Ich bin müde, aber ich arbeite | Ich bin müde, aber arbeite ich | Ich bin müde, aber ich arbeiten | Ich bin müde, oder ich arbeite || אני עייפה, אבל אני עובדת =
היא שרה ואני רוקד = Sie singt und ich tanze | Sie singt und tanze ich | Sie singt und ich tanzt | Sie singt oder ich tanze || היא שרה ואני רוקדת =
אתה שותה קפה או תה? = Trinkst du Kaffee oder Tee? | Trinkst du Kaffee aber Tee? | Trinkst du Kaffee denn Tee? | Trinkt du Kaffee oder Tee?
הוא לא בא, כי הוא עייף = Er kommt nicht, denn er ist müde | Er kommt nicht, denn ist er müde | Er kommt nicht, denn er müde ist | Er kommt nicht, oder er ist müde
אנחנו לא באים, כי אין לנו זמן = Wir kommen nicht, denn wir haben keine Zeit | Wir kommen nicht, denn haben wir keine Zeit | Wir kommen nicht, denn wir keine Zeit haben | Wir kommen nicht, oder wir haben keine Zeit || אנחנו לא באות, כי אין לנו זמן =
אני נשאר בבית כי אני חולה = Ich bleibe zu Hause, denn ich bin krank | Ich bleibe zu Hause, denn bin ich krank | Ich bleibe zu Hause, denn ich krank bin | Ich bleibe zu Hause, oder ich bin krank || אני נשארת בבית כי אני חולה =
// --- sondern: not this, but that ---
זה לא תה, אלא קפה = Das ist kein Tee, sondern Kaffee | Das ist kein Tee, aber Kaffee | Das ist kein Tee, oder Kaffee | Das ist kein Tee, denn Kaffee
הוא לא מורה, אלא רופא = Er ist kein Lehrer, sondern Arzt | Er ist kein Lehrer, aber Arzt | Er ist nicht Lehrer, aber Arzt | Er ist kein Lehrer, oder Arzt
זה לא גדול, אלא קטן = Das ist nicht groß, sondern klein | Das ist nicht groß, aber klein | Das ist nicht groß, denn klein | Das nicht ist groß, sondern klein
הוא לא שותה בירה, אלא מים = Er trinkt kein Bier, sondern Wasser | Er trinkt kein Bier, aber Wasser | Er trinkt kein Bier, oder Wasser | Er trinkt kein Bier, denn Wasser
אני לא בא היום, אלא מחר = Ich komme nicht heute, sondern morgen | Ich komme nicht heute, aber morgen | Ich nicht komme heute, sondern morgen | Ich komme nicht heute, oder morgen || אני לא באה היום, אלא מחר =
`,
  b: `
היום הוא נוסע מהר = Heute fährt er schnell | Heute er fährt schnell | Heute fahrt er schnell | Heute er schnell fährt
מחר אין לי זמן = Morgen habe ich keine Zeit | Morgen ich habe keine Zeit | Morgen habe ich nicht Zeit | Morgen habe ich kein Zeit
בערב היא קוראת ספר = Am Abend liest sie ein Buch | Am Abend sie liest ein Buch | Am Abend lest sie ein Buch | Am Abend liest sie eine Buch
אני לא אוכל בשר, אלא דגים = Ich esse kein Fleisch, sondern Fisch | Ich esse kein Fleisch, aber Fisch | Ich isst kein Fleisch, sondern Fisch | Ich esse nicht Fleisch, aber Fisch || אני לא אוכלת בשר, אלא דגים =
הוא לא סטודנט, אלא מורה = Er ist kein Student, sondern Lehrer | Er ist kein Student, aber Lehrer | Er ist nicht Student, aber Lehrer | Er hat kein Student, sondern Lehrer
איפה הילדים? הם ישנים = Wo sind die Kinder? Sie schlafen | Wo die Kinder sind? Sie schlafen | Wo sind die Kinder? Sie schläft | Wo ist die Kinder? Sie schlafen
למה אתה לא יודע את זה? = Warum weißt du das nicht? | Warum du weißt das nicht? | Warum weißt du nicht das? | Warum weiß du das nicht?
היום יש פיצה = Heute gibt es Pizza | Heute es gibt Pizza | Heute gibt Pizza | Es heute gibt Pizza
אני עייף, אבל אני לא ישן = Ich bin müde, aber ich schlafe nicht | Ich bin müde, aber schlafe ich nicht | Ich bin müde, aber ich nicht schlafe | Ich habe müde, aber ich schlafe nicht || אני עייפה, אבל אני לא ישנה =
זה כלב או חתול? = Ist das ein Hund oder eine Katze? | Ist das ein Hund aber eine Katze? | Ist das ein Hund denn eine Katze? | Ist das eine Hund oder ein Katze?
מה אתה לוקח, תה או קפה? = Was nimmst du, Tee oder Kaffee? | Was du nimmst, Tee oder Kaffee? | Was nimmst du, Tee aber Kaffee? | Was nehmst du, Tee oder Kaffee?
הרכבת לא נוסעת היום = Der Zug fährt heute nicht | Der Zug nicht fährt heute | Der Zug fährt heute kein | Die Zug fährt heute nicht
בשבת אבא לא עובד = Am Samstag arbeitet Papa nicht | Am Samstag Papa arbeitet nicht | Am Samstag arbeitest Papa nicht | Am Samstag Papa nicht arbeitet
היא מדברת גרמנית, אבל לא עברית = Sie spricht Deutsch, aber nicht Hebräisch | Sie sprecht Deutsch, aber nicht Hebräisch | Sie spricht Deutsch, sondern nicht Hebräisch | Sie spricht Deutsch, oder nicht Hebräisch
`,
});

// -----------------------------------------------------------------------------
// 9. The accusative
// -----------------------------------------------------------------------------
deLevel({
  id: "de-accusative",
  hebrew: "המושא הישיר (Akkusativ): den, einen, mich",
  german: "Der Akkusativ: den, einen, mich",
  words: `
// --- der → den (only the masculine changes) ---
אני רואה את הכלב = Ich sehe den Hund | Ich sehe der Hund | Ich sehe dem Hund | Ich sehe die Hund
אני קונה את השולחן = Ich kaufe den Tisch | Ich kaufe der Tisch | Ich kaufe das Tisch | Ich kaufe dem Tisch
הוא שותה את הקפה = Er trinkt den Kaffee | Er trinkt der Kaffee | Er trinkt die Kaffee | Er trinkt das Kaffee
אני מכיר את האיש = Ich kenne den Mann | Ich kenne der Mann | Ich kenne dem Mann | Ich kenne die Mann || אני מכירה את האיש =
הוא לוקח את האוטובוס = Er nimmt den Bus | Er nimmt der Bus | Er nimmt das Bus | Er nimmt dem Bus
את קוראת את המכתב = Du liest den Brief | Du liest der Brief | Du liest das Brief | Du liest dem Brief
הוא מחפש את הכלב = Er sucht den Hund | Er sucht der Hund | Er sucht dem Hund | Er sucht das Hund
אתה צריך את המחשב? = Brauchst du den Computer? | Brauchst du der Computer? | Brauchst du das Computer? | Brauchst du dem Computer?
את שותה את המיץ? = Trinkst du den Saft? | Trinkst du der Saft? | Trinkst du das Saft? | Trinkst du dem Saft?
// --- die, das, die (plural): no change ---
אני רואה את האישה = Ich sehe die Frau | Ich sehe den Frau | Ich sehe der Frau | Ich sehe das Frau
היא קונה את הספר = Sie kauft das Buch | Sie kauft den Buch | Sie kauft der Buch | Sie kauft dem Buch
אנחנו מכירים את הילד = Wir kennen das Kind | Wir kennen den Kind | Wir kennen der Kind | Wir kennen dem Kind || אנחנו מכירות את הילד =
הם רואים את הילדים = Sie sehen die Kinder | Sie sehen den Kinder | Sie sehen der Kinder | Sie sehen die Kindern
אני מכיר את הרחוב = Ich kenne die Straße | Ich kenne den Straße | Ich kenne der Straße | Ich kenne das Straße || אני מכירה את הרחוב =
הם קונים את הכרטיסים = Sie kaufen die Tickets | Sie kaufen den Tickets | Sie kaufen der Tickets | Sie kaufen das Tickets
אתם מכירים את המורה? = Kennt ihr die Lehrerin? | Kennt ihr den Lehrerin? | Kennt ihr der Lehrerin? | Kennen ihr die Lehrerin? # die Lehrerin
// --- ein → einen ---
יש לי כלב = Ich habe einen Hund | Ich habe ein Hund | Ich habe eine Hund | Ich habe einem Hund
יש לו אח = Er hat einen Bruder | Er hat ein Bruder | Er hat eine Bruder | Er hat einer Bruder
יש לי אחות = Ich habe eine Schwester | Ich habe einen Schwester | Ich habe ein Schwester | Ich habe einer Schwester
יש לנו בית = Wir haben ein Haus | Wir haben einen Haus | Wir haben eine Haus | Wir haben einem Haus
אני צריך עט = Ich brauche einen Stift | Ich brauche ein Stift | Ich brauche eine Stift | Ich brauche einem Stift || אני צריכה עט =
היא קונה מעיל = Sie kauft einen Mantel | Sie kauft ein Mantel | Sie kauft eine Mantel | Sie kauft einem Mantel
אני קונה מחברת = Ich kaufe ein Heft | Ich kaufe einen Heft | Ich kaufe eine Heft | Ich kaufe einem Heft
היא אוכלת עוגה = Sie isst einen Kuchen | Sie isst ein Kuchen | Sie isst eine Kuchen | Sie isst einem Kuchen
אנחנו צריכים רופא = Wir brauchen einen Arzt | Wir brauchen ein Arzt | Wir brauchen eine Arzt | Wir brauchen einem Arzt || אנחנו צריכות רופא =
// --- möchten: ordering ---
אני רוצה קפה = Ich möchte einen Kaffee | Ich möchte ein Kaffee | Ich möchte eine Kaffee | Ich möchte einem Kaffee # möchten
אני רוצה תפוח = Ich möchte einen Apfel | Ich möchte ein Apfel | Ich möchte eine Apfel | Ich möchte einem Apfel # möchten
אני רוצה בננה = Ich möchte eine Banane | Ich möchte einen Banane | Ich möchte ein Banane | Ich möchte einer Banane # möchten
// --- kein → keinen ---
אין לי כלב = Ich habe keinen Hund | Ich habe kein Hund | Ich habe keine Hund | Ich habe nicht Hund
אין לו מכונית = Er hat kein Auto | Er hat keinen Auto | Er hat keine Auto | Er hat nicht Auto
אין לנו תיק = Wir haben keine Tasche | Wir haben keinen Tasche | Wir haben kein Tasche | Wir haben nicht Tasche
היא לא צריכה מחשב = Sie braucht keinen Computer | Sie braucht kein Computer | Sie braucht keinem Computer | Sie braucht nicht Computer
// --- es gibt + accusative ---
יש כאן סופרמרקט? = Gibt es hier einen Supermarkt? | Gibt es hier ein Supermarkt? | Gibt es hier eine Supermarkt? | Gibt es hier einem Supermarkt?
אין כאן פארק = Hier gibt es keinen Park | Hier gibt es kein Park | Hier gibt es keine Park | Hier es gibt keinen Park
// --- who does it? who gets it? ---
הכלב רואה את החתול = Der Hund sieht die Katze | Den Hund sieht die Katze | Der Hund sieht der Katze | Der Hund seht die Katze
האיש קונה את הלחם = Der Mann kauft das Brot | Den Mann kauft das Brot | Der Mann kauft den Brot | Der Mann kauft der Brot
את האיש אני לא מכיר = Den Mann kenne ich nicht | Der Mann kenne ich nicht | Den Mann ich kenne nicht | Dem Mann kenne ich nicht || את האיש אני לא מכירה =
מי רואה את הכלב? = Wer sieht den Hund? | Wer sieht der Hund? | Wen sieht den Hund? | Wer sieht dem Hund?
את מי אתה רואה? = Wen siehst du? | Wer siehst du? | Wem siehst du? | Wen du siehst?
// --- mich, dich, ihn, sie, es, uns, euch ---
אותי = mich | mir | ich | mein
אותך = dich | dir | du | dein
אותו (את האיש) = ihn | ihm | er | sein
אותה (את האישה) = sie | ihr | ihn | es
אותנו = uns | wir | unser | euch
אתכם = euch | ihr | euer | uns
אותם = sie | ihnen | ihn | euch
אתה רואה אותי? = Siehst du mich? | Siehst du mir? | Siehst du ich? | Siehst mich du?
אני אוהב אותך = Ich liebe dich | Ich liebe dir | Ich liebe du | Ich dich liebe || אני אוהבת אותך =
הוא מכיר אותה = Er kennt sie | Er kennt ihr | Er kennt ihn | Er kennt ihm
אני לא מכיר אותו = Ich kenne ihn nicht | Ich kenne ihm nicht | Ich kenne er nicht | Ich nicht kenne ihn || אני לא מכירה אותו =
הם מחפשים אותנו = Sie suchen uns | Sie suchen wir | Sie suchen unser | Sie uns suchen
אנחנו רואים אתכם = Wir sehen euch | Wir sehen ihr | Wir sehen euer | Wir sehen uns || אנחנו רואות אתכם =
את שומעת אותנו? = Hörst du uns? | Hörst du wir? | Hörst du unser? | Hört du uns?
// --- it: the German noun decides ---
הספר? אני קונה אותו = Das Buch? Ich kaufe es | Das Buch? Ich kaufe ihn | Das Buch? Ich kaufe sie | Das Buch? Ich kaufe ihm
הכלב? אני רואה אותו = Der Hund? Ich sehe ihn | Der Hund? Ich sehe es | Der Hund? Ich sehe ihm | Der Hund? Ich sehe er
המכונית? אני צריך אותה = Das Auto? Ich brauche es | Das Auto? Ich brauche sie | Das Auto? Ich brauche ihn | Das Auto? Ich brauche ihr || המכונית? אני צריכה אותה =
התיק? היא לוקחת אותו = Die Tasche? Sie nimmt sie | Die Tasche? Sie nimmt ihn | Die Tasche? Sie nimmt es | Die Tasche? Sie nimmt ihr
`,
  b: `
היום אני קונה סוודר = Heute kaufe ich einen Pullover | Heute ich kaufe einen Pullover | Heute kaufe ich ein Pullover | Heute kaufe ich einem Pullover
הוא לוקח את הרכבת = Er nimmt den Zug | Er nehmt den Zug | Er nimmt der Zug | Er nimmt dem Zug
את רואה את העץ? = Siehst du den Baum? | Sehst du den Baum? | Siehst du der Baum? | Siehst du dem Baum?
היא אוכלת תפוח, לא עוגה = Sie isst einen Apfel, keinen Kuchen | Sie isst einen Apfel, kein Kuchen | Sie isst ein Apfel, keinen Kuchen | Sie esst einen Apfel, keinen Kuchen
אין לי אח, אבל יש לי אחות = Ich habe keinen Bruder, aber eine Schwester | Ich habe kein Bruder, aber eine Schwester | Ich habe keinen Bruder, aber einen Schwester | Ich habe keinen Bruder, oder eine Schwester
למה אתה לא מכיר אותו? = Warum kennst du ihn nicht? | Warum kennst du ihm nicht? | Warum du kennst ihn nicht? | Warum kennst du er nicht?
בערב אנחנו רואים סרט = Am Abend sehen wir einen Film | Am Abend wir sehen einen Film | Am Abend sehen wir ein Film | Am Abend sieht wir einen Film || בערב אנחנו רואות סרט =
יש לך עט? = Hast du einen Stift? | Hast du ein Stift? | Hast du eine Stift? | Hat du einen Stift?
מי לוקח את הכלב? = Wer nimmt den Hund? | Wen nimmt den Hund? | Wer nimmt der Hund? | Wer nehmt den Hund?
אתם צריכים מחשב? = Braucht ihr einen Computer? | Braucht ihr ein Computer? | Brauchen ihr einen Computer? | Braucht ihr einem Computer?
היא לא שותה קפה, אלא תה = Sie trinkt keinen Kaffee, sondern Tee | Sie trinkt kein Kaffee, sondern Tee | Sie trinkt keinen Kaffee, aber Tee | Sie trinkt keine Kaffee, sondern Tee
הוא קורא את העיתון, אני קורא ספר = Er liest die Zeitung, ich lese ein Buch | Er lest die Zeitung, ich lese ein Buch | Er liest den Zeitung, ich lese ein Buch | Er liest die Zeitung, ich liest ein Buch || הוא קורא את העיתון, אני קוראת ספר =
אני רוצה מיץ, בבקשה = Ich möchte einen Saft, bitte | Ich möchte ein Saft, bitte | Ich möchtest einen Saft, bitte | Ich möchte einem Saft, bitte # möchten
יש לנו חתול, אבל אין לנו כלב = Wir haben eine Katze, aber keinen Hund | Wir haben eine Katze, aber kein Hund | Wir hat eine Katze, aber keinen Hund | Wir haben einen Katze, aber keinen Hund
`,
});

// -----------------------------------------------------------------------------
// 10. Possessives
// -----------------------------------------------------------------------------
deLevel({
  id: "de-possessives",
  hebrew: "שלי, שלך, שלו: mein, dein, sein, ihr",
  german: "Possessivartikel: mein, dein, sein, ihr",
  words: `
// --- the words ---
שלי = mein | dein | sein | mich
שלך = dein | mein | dich | du
שלו = sein | ihr | er | ihn
שלה = ihr | sein | sie | euer
שלנו = unser | euer | uns | wir
שלכם = euer | unser | euch | ihr
שלהם = ihr | sein | euer | sie
// --- mein, dein ---
זה הכלב שלי = Das ist mein Hund | Das ist meine Hund | Das ist meinen Hund | Das ist dein Hund
זאת אמא שלי = Das ist meine Mutter | Das ist mein Mutter | Das ist meinen Mutter | Das ist deine Mutter
זה הבית שלי = Das ist mein Haus | Das ist meine Haus | Das ist meinen Haus | Das ist dein Haus
אלה ההורים שלי = Das sind meine Eltern | Das sind mein Eltern | Das ist meine Eltern | Das sind meinen Eltern
זה הספר שלך? = Ist das dein Buch? | Ist das deine Buch? | Ist das deinen Buch? | Ist das mein Buch?
זאת המורה שלך? = Ist das deine Lehrerin? | Ist das dein Lehrerin? | Ist das deinen Lehrerin? | Ist das du Lehrerin?
איפה הטלפון שלי? = Wo ist mein Handy? | Wo ist meine Handy? | Wo ist meinen Handy? | Wo sind mein Handy?
איפה המפתחות שלך? = Wo sind deine Schlüssel? | Wo sind dein Schlüssel? | Wo ist deine Schlüssel? | Wo sind deinen Schlüssel?
המכונית שלך חדשה = Dein Auto ist neu | Deine Auto ist neu | Deinen Auto ist neu | Dein Auto sind neu
זה העט שלך? = Ist das dein Stift? | Ist das deine Stift? | Ist das deinen Stift? | Ist das mein Stift?
// --- sein (שלו) or ihr (שלה)? ---
זה האוטו שלו = Das ist sein Auto | Das ist ihr Auto | Das ist seine Auto | Das ist seinen Auto
זה האוטו שלה = Das ist ihr Auto | Das ist sein Auto | Das ist ihre Auto | Das ist ihren Auto
זה האח שלו = Das ist sein Bruder | Das ist ihr Bruder | Das ist seine Bruder | Das ist seinen Bruder
זאת האחות שלה = Das ist ihre Schwester | Das ist ihr Schwester | Das ist seine Schwester | Das ist ihren Schwester
זה החדר שלה = Das ist ihr Zimmer | Das ist ihre Zimmer | Das ist sein Zimmer | Das ist ihren Zimmer
אלה הילדים שלו = Das sind seine Kinder | Das sind sein Kinder | Das sind ihre Kinder | Das sind seinen Kinder
המשפחה שלו גדולה = Seine Familie ist groß | Sein Familie ist groß | Ihre Familie ist groß | Seinen Familie ist groß
אבא שלו מורה = Sein Vater ist Lehrer | Ihr Vater ist Lehrer | Seine Vater ist Lehrer | Seinen Vater ist Lehrer
אמא שלה רופאה = Ihre Mutter ist Ärztin | Seine Mutter ist Ärztin | Ihr Mutter ist Ärztin | Ihren Mutter ist Ärztin
החתול שלה ישן = Ihre Katze schläft | Seine Katze schläft | Ihr Katze schläft | Ihre Katze schlaft # die Katze
// --- unser, euer, ihr (שלהם) ---
זה הבית שלנו = Das ist unser Haus | Das ist unsere Haus | Das ist unseren Haus | Das ist euer Haus
זאת העיר שלנו = Das ist unsere Stadt | Das ist unser Stadt | Das ist unseren Stadt | Das ist eure Stadt
זה המורה שלכם? = Ist das euer Lehrer? | Ist das eure Lehrer? | Ist das euren Lehrer? | Ist das unser Lehrer?
זאת הכיתה שלכם? = Ist das eure Klasse? | Ist das euer Klasse? | Ist das euren Klasse? | Ist das unsere Klasse?
ההורים שלכם בבית? = Sind eure Eltern zu Hause? | Sind euer Eltern zu Hause? | Ist eure Eltern zu Hause? | Sind unsere Eltern zu Hause?
זה הכלב שלהם = Das ist ihr Hund | Das ist sein Hund | Das ist ihre Hund | Das ist euer Hund
אלה החברים שלהם = Das sind ihre Freunde | Das sind ihr Freunde | Das sind seine Freunde | Das sind eure Freunde
הבת שלהם רופאה = Ihre Tochter ist Ärztin | Ihr Tochter ist Ärztin | Seine Tochter ist Ärztin | Ihre Tochter sind Ärztin
// --- formal: Ihr ---
שלך (בנימוס) = Ihr | dein | ihr | euer
זה התיק שלך? = Ist das Ihre Tasche? | Ist das Ihr Tasche? | Ist das deine Tasche? | Ist das Ihren Tasche? # Sie
מה השם שלך? = Wie ist Ihr Name? | Wie ist dein Name? | Wie ist Ihre Name? | Wie ist Ihren Name? # Sie
זה הדרכון שלך? = Ist das Ihr Pass? | Ist das Ihre Pass? | Ist das dein Pass? | Ist das Ihren Pass? # Sie
// --- nominative: who does it ---
החבר שלי בא = Mein Freund kommt | Meinen Freund kommt | Meine Freund kommt | Mein Freund kommst
הבן שלנו לומד = Unser Sohn lernt | Unseren Sohn lernt | Unsere Sohn lernt | Unser Sohn lernen
// --- accusative: meinen, deinen, seinen, ihren... ---
אני רואה את האח שלי = Ich sehe meinen Bruder | Ich sehe mein Bruder | Ich sehe meine Bruder | Ich sehe meinem Bruder
אתה מכיר את אבא שלי? = Kennst du meinen Vater? | Kennst du mein Vater? | Kennst du meine Vater? | Kennst du meinem Vater?
אני אוהב את אמא שלי = Ich liebe meine Mutter | Ich liebe meinen Mutter | Ich liebe mein Mutter | Ich liebe meiner Mutter || אני אוהבת את אמא שלי =
היא מחפשת את הכלב שלה = Sie sucht ihren Hund | Sie sucht ihr Hund | Sie sucht seinen Hund | Sie sucht ihre Hund
הוא מחפש את המפתח שלו = Er sucht seinen Schlüssel | Er sucht sein Schlüssel | Er sucht ihren Schlüssel | Er sucht seinem Schlüssel
אתה לוקח את התיק שלך? = Nimmst du deine Tasche? | Nimmst du deinen Tasche? | Nimmst du dein Tasche? | Nimmst du seine Tasche?
אנחנו מוכרים את הבית שלנו = Wir verkaufen unser Haus | Wir verkaufen unseren Haus | Wir verkaufen unsere Haus | Wir verkaufen euer Haus || אנחנו מוכרות את הבית שלנו =
הם רואים את המורה שלהם = Sie sehen ihren Lehrer | Sie sehen ihr Lehrer | Sie sehen seinen Lehrer | Sie sehen ihrem Lehrer
אתם צריכים את המחשב שלכם? = Braucht ihr euren Computer? | Braucht ihr euer Computer? | Braucht ihr unseren Computer? | Brauchen ihr euren Computer?
אני מבקר את סבתא שלי = Ich besuche meine Oma | Ich besuche meinen Oma | Ich besuche mein Oma | Ich besuche meiner Oma || אני מבקרת את סבתא שלי =
את מכירה את החבר שלה? = Kennst du ihren Freund? | Kennst du ihr Freund? | Kennst du seinen Freund? | Kennst du ihrem Freund?
הוא אוהב את החתול שלו = Er liebt seine Katze | Er liebt seinen Katze | Er liebt ihre Katze | Er liebt sein Katze # die Katze
הם אוהבים את העיר שלהם = Sie lieben ihre Stadt | Sie lieben seine Stadt | Sie lieben ihren Stadt | Sie lieben eure Stadt
אתם מוכרים את האוטו שלכם? = Verkauft ihr euer Auto? | Verkauft ihr euren Auto? | Verkauft ihr eure Auto? | Verkauft ihr unser Auto?
אני לוקח את המעיל שלי = Ich nehme meinen Mantel | Ich nehme mein Mantel | Ich nehme meine Mantel | Ich nehme deinen Mantel || אני לוקחת את המעיל שלי =
אתה צריך את הדרכון שלך = Sie brauchen Ihren Pass | Sie brauchen Ihr Pass | Sie brauchen deinen Pass | Sie brauchen Ihre Pass # Sie
`,
  b: `
היום אני רואה את סבא שלי = Heute sehe ich meinen Opa | Heute ich sehe meinen Opa | Heute sehe ich mein Opa | Heute sehe ich meinem Opa
האח שלי נוסע מהר = Mein Bruder fährt schnell | Meinen Bruder fährt schnell | Mein Bruder fahrt schnell | Meine Bruder fährt schnell
היא לא מוצאת את התיק שלה = Sie findet ihre Tasche nicht | Sie findet seine Tasche nicht | Sie findet ihren Tasche nicht | Sie nicht findet ihre Tasche
הוא קורא את הספר שלה = Er liest ihr Buch | Er liest sein Buch | Er lest ihr Buch | Er liest ihren Buch
איפה גרים ההורים שלך? = Wo wohnen deine Eltern? | Wo wohnt deine Eltern? | Wo deine Eltern wohnen? | Wo wohnen dein Eltern?
יש לך את המספר שלו? = Hast du seine Nummer? | Hast du sein Nummer? | Hast du seinen Nummer? | Hast du ihre Nummer?
הכלב שלנו אוכל הרבה = Unser Hund isst viel | Unseren Hund isst viel | Unser Hund esst viel | Unsere Hund isst viel
למה אתם לא לוקחים את המעילים שלכם? = Warum nehmt ihr eure Mäntel nicht? | Warum nehmt ihr euer Mäntel nicht? | Warum ihr nehmt eure Mäntel nicht? | Warum nimmt ihr eure Mäntel nicht?
זה לא הכלב שלי, זה הכלב שלה = Das ist nicht mein Hund, das ist ihr Hund | Das ist kein mein Hund, das ist ihr Hund | Das ist nicht mein Hund, das ist sein Hund | Das ist nicht meinen Hund, das ist ihr Hund
אתה מכיר את החברה שלו? = Kennst du seine Freundin? | Kennst du ihre Freundin? | Kennst du seinen Freundin? | Kennt du seine Freundin?
המורה שלנו מדברת גרמנית = Unsere Lehrerin spricht Deutsch | Unser Lehrerin spricht Deutsch | Unsere Lehrerin sprecht Deutsch | Unseren Lehrerin spricht Deutsch
בשבת אנחנו מבקרים את סבתא שלנו = Am Samstag besuchen wir unsere Oma | Am Samstag wir besuchen unsere Oma | Am Samstag besuchen wir unseren Oma | Am Samstag besuchen wir unser Oma || בשבת אנחנו מבקרות את סבתא שלנו =
איך קוראים לכלב שלך? = Wie heißt dein Hund? | Wie heißt deinen Hund? | Wie heißt deine Hund? | Wie dein Hund heißt?
אתם רואים את הבית שלנו? = Seht ihr unser Haus? | Seht ihr unseren Haus? | Sieht ihr unser Haus? | Seht ihr euer Haus?
יש לך את הכרטיס שלך? = Haben Sie Ihr Ticket? | Haben Sie Ihren Ticket? | Haben Sie dein Ticket? | Hast Sie Ihr Ticket? # Sie
`,
});

// -----------------------------------------------------------------------------
// 11. Modal verbs
// -----------------------------------------------------------------------------
deLevel({
  id: "de-modals",
  hebrew: "יכול, צריך, רוצה: פעלים מודאליים",
  german: "Modalverben: können, müssen, wollen",
  words: `
// --- können ---
אני יכול = ich kann | ich könne | ich kanne | ich kannst # können || אני יכולה =
אתה יכול = du kannst | du kann | du könnst | du kannt # können
הוא יכול = er kann | er kannt | er kannst | er könnt # können
אנחנו יכולים = wir können | wir kannen | wir könnt | wir kann # können || אנחנו יכולות =
אתם יכולים = ihr könnt | ihr kannt | ihr können | ihr kann # können
// --- müssen ---
אני צריך = ich muss | ich müsse | ich musse | ich musst # müssen || אני צריכה =
את צריכה = du musst | du muss | du müsst | du müssen # müssen
הוא צריך = er muss | er musst | er müsst | er müssen # müssen
אתם צריכים = ihr müsst | ihr musst | ihr müssen | ihr muss # müssen
אנחנו צריכים = wir müssen | wir musst | wir müsst | wir muss # müssen || אנחנו צריכות =
הם יכולים = sie können | sie kann | sie könnt | sie kannen # können
אתם רוצים = ihr wollt | ihr willt | ihr wollen | ihr willst # wollen
מותר לו = er darf | er darft | er dürft | er darfst # dürfen
אתה אמור = du sollst | du soll | du sollt | du sollen # sollen
// --- wollen ---
אני רוצה = ich will | ich wolle | ich wille | ich willst # wollen
אתה רוצה = du willst | du will | du wollst | du wollen # wollen
היא רוצה = sie will | sie willt | sie wollt | sie willst # wollen
אנחנו רוצים = wir wollen | wir willen | wir wollt | wir will # wollen || אנחנו רוצות =
// --- dürfen, sollen ---
מותר לי = ich darf | ich dürfe | ich darfst | ich durfe # dürfen
מותר לך = du darfst | du darf | du dürfst | du durfst # dürfen
אני אמור = ich soll | ich solle | ich sollst | ich sollt # sollen || אני אמורה =
הוא אמור = er soll | er sollt | er sollst | er sollen # sollen
// --- mögen, möchten ---
אני אוהב פיצה = Ich mag Pizza | Ich möge Pizza | Ich mage Pizza | Ich magst Pizza # mögen || אני אוהבת פיצה =
היא אוהבת חתולים = Sie mag Katzen | Sie magt Katzen | Sie mögt Katzen | Sie magst Katzen # mögen
אתה אוהב שוקולד? = Magst du Schokolade? | Mögst du Schokolade? | Mag du Schokolade? | Magt du Schokolade? # mögen
מה את רוצה? = Was möchtest du? | Was möchte du? | Was möchtet du? | Was du möchtest? # möchten
אני רוצה תה, בבקשה = Ich möchte einen Tee, bitte | Ich möchtest einen Tee, bitte | Ich möchte ein Tee, bitte | Ich möchten einen Tee, bitte # möchten
// --- the second verb goes to the END ---
אני יכול לשחות = Ich kann schwimmen | Ich kann schwimme | Ich schwimmen kann | Ich kann zu schwimmen || אני יכולה לשחות =
היא יכולה לבוא היום = Sie kann heute kommen | Sie kann kommen heute | Sie heute kann kommen | Sie kann heute kommt
אני צריך ללמוד = Ich muss lernen | Ich muss lerne | Ich muss zu lernen | Ich lernen muss # müssen || אני צריכה ללמוד =
אני צריך ללכת עכשיו = Ich muss jetzt gehen | Ich muss gehen jetzt | Ich muss jetzt gehe | Ich jetzt muss gehen # müssen || אני צריכה ללכת עכשיו =
אנחנו צריכים לעבוד מחר = Wir müssen morgen arbeiten | Wir müssen arbeiten morgen | Wir müssen morgen arbeitet | Wir morgen müssen arbeiten # müssen || אנחנו צריכות לעבוד מחר =
אני לא יכול לבוא היום = Ich kann heute nicht kommen | Ich kann heute nicht kommt | Ich nicht kann heute kommen | Ich kann heute kommen nicht || אני לא יכולה לבוא היום =
אתה רוצה לשחק? = Willst du spielen? | Willst du spielst? | Willst spielen du? | Will du spielen? # wollen
הוא רוצה לקנות מכונית = Er will ein Auto kaufen | Er will kaufen ein Auto | Er will ein Auto kauft | Er willst ein Auto kaufen # wollen
היא לא רוצה לאכול = Sie will nicht essen | Sie will essen nicht | Sie nicht will essen | Sie will nicht isst # wollen
הם רוצים לנסוע מחר = Sie wollen morgen fahren | Sie wollen fahren morgen | Sie will morgen fahren | Sie wollen morgen fahrt # wollen
אתם רוצים לבוא? = Wollt ihr kommen? | Willst ihr kommen? | Wollen ihr kommen? | Wollt ihr kommt? # wollen
אני רוצה לראות את הסרט = Ich will den Film sehen | Ich will sehen den Film | Ich will der Film sehen | Ich will den Film sieht # wollen
אתם צריכים לישון = Ihr müsst schlafen | Ihr müsst schlaft | Ihr musst schlafen | Ihr müssen schlafen # müssen
אתה צריך לקרוא את הספר = Du musst das Buch lesen | Du musst lesen das Buch | Du musst das Buch liest | Du müsst das Buch lesen # müssen
מה אני צריך לעשות? = Was muss ich machen? | Was muss ich mache? | Was ich muss machen? | Was muss machen ich? # müssen || מה אני צריכה לעשות? =
מתי את צריכה ללכת? = Wann musst du gehen? | Wann musst du gehst? | Wann du musst gehen? | Wann müsst du gehen? # müssen
את יכולה לעזור? = Kannst du helfen? | Kannst du hilfst? | Kannst helfen du? | Kann du helfen?
אתה יכול לדבר לאט? = Kannst du langsam sprechen? | Kannst du langsam sprichst? | Kannst du sprechen langsam? | Kann du langsam sprechen?
הוא לא יכול לישון = Er kann nicht schlafen | Er kann schlafen nicht | Er kann nicht schläft | Er kannst nicht schlafen
אסור לך לעשן = Du darfst nicht rauchen | Du darfst rauchen nicht | Du nicht darfst rauchen | Du darfst nicht rauchst
מותר לי לשאול? = Darf ich fragen? | Darf ich frage? | Darf fragen ich? | Dürfe ich fragen?
מותר לנו לשחק כאן? = Dürfen wir hier spielen? | Darfen wir hier spielen? | Dürfen wir spielen hier? | Dürft wir hier spielen?
הוא אמור לעבוד היום = Er soll heute arbeiten | Er soll arbeiten heute | Er soll heute arbeitet | Er sollt heute arbeiten
אנחנו אמורים לחכות = Wir sollen warten | Wir sollen wartet | Wir sollt warten | Wir warten sollen || אנחנו אמורות לחכות =
// --- "יודע ל..." = können ---
אני לא יודע לשחות = Ich kann nicht schwimmen | Ich weiß nicht schwimmen | Ich kann schwimmen nicht | Ich nicht kann schwimmen || אני לא יודעת לשחות =
הוא יודע לנהוג = Er kann Auto fahren | Er weiß Auto fahren | Er kann Auto fährt | Er kann fahren Auto
היא יודעת גרמנית = Sie kann Deutsch | Sie weiß Deutsch | Sie kennt Deutsch | Sie könnt Deutsch
// --- the verb in second place, the infinitive at the end ---
היום אני צריך לעבוד = Heute muss ich arbeiten | Heute ich muss arbeiten | Heute muss ich arbeite | Heute muss arbeiten ich # müssen || היום אני צריכה לעבוד =
מחר אנחנו רוצים לשחק כדורגל = Morgen wollen wir Fußball spielen | Morgen wir wollen Fußball spielen | Morgen wollen wir spielen Fußball | Morgen wollt wir Fußball spielen # wollen || מחר אנחנו רוצות לשחק כדורגל =
מה אתה רוצה לאכול? = Was willst du essen? | Was willst du isst? | Was du willst essen? | Was willst essen du? # wollen
`,
  b: `
אני צריך לקנות מעיל = Ich muss einen Mantel kaufen | Ich muss ein Mantel kaufen | Ich muss kaufen einen Mantel | Ich muss einen Mantel kaufe # müssen || אני צריכה לקנות מעיל =
אתה יכול לראות את הכלב? = Kannst du den Hund sehen? | Kannst du der Hund sehen? | Kannst du den Hund siehst? | Kannst du sehen den Hund?
היא רוצה לבקר את אבא שלה = Sie will ihren Vater besuchen | Sie will seinen Vater besuchen | Sie will ihr Vater besuchen | Sie will besuchen ihren Vater # wollen
היום אני לא יכול לשחק = Heute kann ich nicht spielen | Heute ich kann nicht spielen | Heute kann ich spielen nicht | Heute kann ich nicht spiele || היום אני לא יכולה לשחק =
הוא צריך לקחת את האוטובוס = Er muss den Bus nehmen | Er muss den Bus nimmt | Er muss der Bus nehmen | Er muss nehmen den Bus # müssen
מה אתם רוצים לשתות? = Was wollt ihr trinken? | Was wollt ihr trinkt? | Was ihr wollt trinken? | Was willst ihr trinken? # wollen
אני לא יכול למצוא את המפתח שלי = Ich kann meinen Schlüssel nicht finden | Ich kann mein Schlüssel nicht finden | Ich kann meinen Schlüssel nicht finde | Ich kann nicht finden meinen Schlüssel || אני לא יכולה למצוא את המפתח שלי =
מותר לי לקחת את הספר שלך? = Darf ich dein Buch nehmen? | Darf ich deinen Buch nehmen? | Darf ich dein Buch nimmt? | Darf ich nehmen dein Buch?
הילדים רוצים לישון = Die Kinder wollen schlafen | Die Kinder will schlafen | Die Kinder wollen schläft | Der Kinder wollen schlafen # wollen
היא יודעת לקרוא = Sie kann lesen | Sie weiß lesen | Sie kann liest | Sie kann lest
אני אוהב אותה, אבל היא לא אוהבת אותי = Ich mag sie, aber sie mag mich nicht | Ich mag ihr, aber sie mag mich nicht | Ich mag sie, aber sie mag mir nicht | Ich mag sie, aber sie nicht mag mich # mögen || אני אוהבת אותו, אבל הוא לא אוהב אותי = Ich mag ihn, aber er mag mich nicht | Ich mag ihm, aber er mag mich nicht | Ich mag ihn, aber er mag mir nicht | Ich mag ihn, aber er nicht mag mich
אתה צריך לעבוד מחר? = Musst du morgen arbeiten? | Musst du arbeiten morgen? | Muss du morgen arbeiten? | Musst du morgen arbeitest? # müssen
למה הוא לא רוצה לבוא? = Warum will er nicht kommen? | Warum er will nicht kommen? | Warum will er kommen nicht? | Warum willst er nicht kommen? # wollen
אין לי זמן, אני צריך ללמוד = Ich habe keine Zeit, ich muss lernen | Ich habe keine Zeit, ich muss lerne | Ich habe kein Zeit, ich muss lernen | Ich habe keine Zeit, ich lernen muss # müssen || אין לי זמן, אני צריכה ללמוד =
אתה יכול לפגוש אותנו היום? = Kannst du uns heute treffen? | Kannst du wir heute treffen? | Kannst du uns heute triffst? | Kannst du heute treffen uns?
`,
});

// -----------------------------------------------------------------------------
// 12. Separable verbs
// -----------------------------------------------------------------------------
deLevel({
  id: "de-separable",
  hebrew: "פעלים מתפצלים: ich stehe auf",
  german: "Trennbare Verben: aufstehen, anrufen",
  words: `
// --- the verbs ---
לקום = aufstehen | verstehen | anstehen | bestehen
להתקשר = anrufen | aufrufen | ausrufen | abrufen
לפתוח (דלת) = aufmachen | zumachen | anmachen | ausmachen
לסגור (דלת) = zumachen | aufmachen | anmachen | ausmachen
להתחיל = anfangen | aufhören | auffangen | anfahren
לעשות קניות = einkaufen | verkaufen | ankommen | aufkaufen
להזמין (אורחים) = einladen | ausladen | aufladen | entladen
לראות טלוויזיה = fernsehen | fernsprechen | aussehen | einsehen
לבוא (איתנו) = mitkommen | ankommen | bekommen | auskommen
// --- the prefix goes to the END ---
אני קם = ich stehe auf | ich aufstehe | ich stehe an | ich stehst auf # aufstehen || אני קמה =
הוא קם = er steht auf | er aufsteht | er steht an | er stehst auf # aufstehen
את קמה = du stehst auf | du aufstehst | du stehst an | du steht auf # aufstehen
אנחנו קמים = wir stehen auf | wir aufstehen | wir stehen an | wir steht auf # aufstehen || אנחנו קמות =
אני מתקשר = ich rufe an | ich anrufe | ich rufe auf | ich rufst an # anrufen || אני מתקשרת =
אני קם מוקדם = Ich stehe früh auf | Ich aufstehe früh | Ich stehe auf früh | Ich stehe früh an # aufstehen || אני קמה מוקדם =
מתי אתה קם? = Wann stehst du auf? | Wann aufstehst du? | Wann stehst auf du? | Wann stehst du an? # aufstehen
הוא מתקשר אליי = Er ruft mich an | Er ruft mir an | Er anruft mich | Er ruft an mich # anrufen
את מתקשרת לאמא שלך = Du rufst deine Mutter an | Du anrufst deine Mutter | Du rufst an deine Mutter | Du rufst deine Mutter auf # anrufen
את מתקשרת אליו? = Rufst du ihn an? | Rufst du ihm an? | Anrufst du ihn? | Rufst an du ihn? # anrufen
היום אני עושה קניות = Ich kaufe heute ein | Ich einkaufe heute | Ich kaufe ein heute | Ich heute einkaufe # einkaufen
הם עושים קניות = Sie kaufen ein | Sie einkaufen | Sie kauft ein | Sie verkaufen # einkaufen
אנחנו רואים טלוויזיה = Wir sehen fern | Wir fernsehen | Wir seht fern | Wir sehen ferne # fernsehen || אנחנו רואות טלוויזיה =
הוא רואה טלוויזיה = Er sieht fern | Er seht fern | Er fernsieht | Er sieht ferne # fernsehen
אתה בא איתנו? = Kommst du mit? | Mitkommst du? | Kommst mit du? | Kommt du mit? # mitkommen
אתם באים איתנו? = Kommt ihr mit? | Mitkommt ihr? | Kommt mit ihr? | Kommen ihr mit? # mitkommen
הסרט מתחיל עכשיו = Der Film fängt jetzt an | Der Film anfängt jetzt | Der Film jetzt anfängt | Der Film fangt jetzt an # anfangen
השיעור מתחיל = Der Unterricht fängt an | Der Unterricht anfängt | Der Unterricht fangt an | Der Unterricht fängt auf # anfangen
מתי הסרט מתחיל? = Wann fängt der Film an? | Wann anfängt der Film? | Wann fängt an der Film? | Wann fangt der Film an? # anfangen
היא פותחת את החלון = Sie macht das Fenster auf | Sie aufmacht das Fenster | Sie macht auf das Fenster | Sie macht das Fenster zu # aufmachen
אתה סוגר את הדלת = Du machst die Tür zu | Du machst die Tür auf | Du zumachst die Tür | Du machst zu die Tür # zumachen
הוא פותח את הדלת = Er macht die Tür auf | Er aufmacht die Tür | Er macht die Tür zu | Er macht auf die Tür # aufmachen
את מזמינה אותנו? = Lädst du uns ein? | Ladst du uns ein? | Lädst du wir ein? | Einlädst du uns? # einladen
אני מזמין אותך = Ich lade dich ein | Ich einlade dich | Ich lade dir ein | Ich lade ein dich # einladen || אני מזמינה אותך =
הוא מזמין את אנה = Er lädt Anna ein | Er ladt Anna ein | Er einlädt Anna | Er lädt ein Anna # einladen
הם מזמינים את החברים שלהם = Sie laden ihre Freunde ein | Sie einladen ihre Freunde | Sie laden ein ihre Freunde | Sie lädt ihre Freunde ein # einladen
הרכבת יוצאת עכשיו = Der Zug fährt jetzt ab | Der Zug abfährt jetzt | Der Zug jetzt abfährt | Der Zug fahrt jetzt ab # abfahren
// --- the verb second, the prefix at the end ---
בבוקר אני קם מוקדם = Am Morgen stehe ich früh auf | Am Morgen ich stehe früh auf | Am Morgen stehe ich auf früh | Am Morgen aufstehe ich früh # aufstehen || בבוקר אני קמה מוקדם =
היום אני מתקשר לסבתא = Heute rufe ich Oma an | Heute ich rufe Oma an | Heute rufe ich an Oma | Heute anrufe ich Oma # anrufen || היום אני מתקשרת לסבתא =
בערב אנחנו רואים טלוויזיה = Am Abend sehen wir fern | Am Abend wir sehen fern | Am Abend fernsehen wir | Am Abend sehen fern wir # fernsehen || בערב אנחנו רואות טלוויזיה =
// --- with a modal verb: all together at the end ---
אני צריך לקום מוקדם = Ich muss früh aufstehen | Ich muss früh stehen auf | Ich muss früh aufstehe | Ich muss aufstehen früh # müssen || אני צריכה לקום מוקדם =
אתה יכול להתקשר אליי? = Kannst du mich anrufen? | Kannst du mich rufen an? | Kannst du mir anrufen? | Kannst du anrufen mich?
אני רוצה לבוא איתכם = Ich will mitkommen | Ich will kommen mit | Ich mitkommen will | Ich will mitkomme # wollen
אנחנו צריכים לעשות קניות = Wir müssen einkaufen | Wir müssen kaufen ein | Wir einkaufen müssen | Wir müsst einkaufen # müssen || אנחנו צריכות לעשות קניות =
הוא רוצה לראות טלוויזיה = Er will fernsehen | Er will sehen fern | Er will fernsieht | Er willst fernsehen # wollen
מותר לי לפתוח את החלון? = Darf ich das Fenster aufmachen? | Darf ich das Fenster machen auf? | Darf ich aufmachen das Fenster? | Darf ich das Fenster zumachen?
את צריכה לסגור את הדלת = Du musst die Tür zumachen | Du musst die Tür machen zu | Du musst die Tür aufmachen | Du musst zumachen die Tür # müssen
השיעור אמור להתחיל עכשיו = Der Unterricht soll jetzt anfangen | Der Unterricht soll jetzt fangen an | Der Unterricht soll anfangen jetzt | Der Unterricht sollt jetzt anfangen
אני רוצה להזמין אותך = Ich möchte dich einladen | Ich möchte dich laden ein | Ich möchte dir einladen | Ich möchte einladen dich # möchten
// --- not separable: besuchen, verstehen, bekommen ---
אני מבין = ich verstehe | ich stehe ver | ich verstehst | ich versteht # verstehen || אני מבינה =
אנחנו מבינים = wir verstehen | wir stehen ver | wir versteht | wir verstehst # verstehen || אנחנו מבינות =
היא מבקרת את אמא שלה = Sie besucht ihre Mutter | Sie sucht ihre Mutter be | Sie besucht seine Mutter | Sie besucht ihren Mutter # besuchen
אני לא מבין אותך = Ich verstehe dich nicht | Ich stehe dich nicht ver | Ich verstehe dir nicht | Ich nicht verstehe dich # verstehen || אני לא מבינה אותך =
אתה מבין גרמנית? = Verstehst du Deutsch? | Stehst du Deutsch ver? | Versteht du Deutsch? | Verstehst du Deutsche? # verstehen
הוא מבקר את סבא שלו = Er besucht seinen Opa | Er sucht seinen Opa be | Er besucht sein Opa | Er besucht ihren Opa # besuchen
אנחנו מבקרים בברלין = Wir besuchen Berlin | Wir suchen Berlin be | Wir besucht Berlin | Wir besuchst Berlin # besuchen || אנחנו מבקרות בברלין =
היא מקבלת מכתב = Sie bekommt einen Brief | Sie kommt einen Brief be | Sie bekommt ein Brief | Sie bekommen einen Brief # bekommen
`,
  b: `
מחר אני צריך לקום מוקדם = Morgen muss ich früh aufstehen | Morgen ich muss früh aufstehen | Morgen muss ich früh stehen auf | Morgen muss ich aufstehen früh # müssen || מחר אני צריכה לקום מוקדם =
היא מתקשרת לחבר שלה = Sie ruft ihren Freund an | Sie ruft seinen Freund an | Sie anruft ihren Freund | Sie ruft ihr Freund an
למה אתה לא בא איתנו? = Warum kommst du nicht mit? | Warum du kommst nicht mit? | Warum kommst du mit nicht? | Warum mitkommst du nicht?
אנחנו רוצים להזמין את המורה שלנו = Wir wollen unseren Lehrer einladen | Wir wollen unser Lehrer einladen | Wir wollen unseren Lehrer laden ein | Wir wollen einladen unseren Lehrer # wollen || אנחנו רוצות להזמין את המורה שלנו =
הוא רואה טלוויזיה ואני קורא ספר = Er sieht fern und ich lese ein Buch | Er seht fern und ich lese ein Buch | Er sieht fern und ich liest ein Buch | Er fernsieht und ich lese ein Buch || הוא רואה טלוויזיה ואני קוראת ספר =
את יכולה לפתוח את הדלת? = Kannst du die Tür aufmachen? | Kannst du die Tür machen auf? | Kannst du die Tür aufmachst? | Kannst du der Tür aufmachen?
מתי אתם עושים קניות? = Wann kauft ihr ein? | Wann einkauft ihr? | Wann kauft ein ihr? | Wann kaufen ihr ein?
אני לא מבין את השאלה = Ich verstehe die Frage nicht | Ich stehe die Frage nicht ver | Ich verstehe der Frage nicht | Ich nicht verstehe die Frage || אני לא מבינה את השאלה =
בשבת הם מבקרים את סבתא שלהם = Am Samstag besuchen sie ihre Oma | Am Samstag sie besuchen ihre Oma | Am Samstag suchen sie ihre Oma be | Am Samstag besuchen sie seine Oma
הוא מקבל הרבה מכתבים = Er bekommt viele Briefe | Er kommt viele Briefe be | Er bekommst viele Briefe | Er bekommt viele Brief
אני סוגר את החלון, קר = Ich mache das Fenster zu, es ist kalt | Ich mache das Fenster auf, es ist kalt | Ich zumache das Fenster, es ist kalt | Ich mache das Fenster zu, es hat kalt || אני סוגרת את החלון, קר =
אסור לך לראות טלוויזיה היום = Du darfst heute nicht fernsehen | Du darfst heute nicht sehen fern | Du darfst heute nicht fernsiehst | Du darfst nicht fernsehen heute
השיעור מתחיל, איפה הספר שלך? = Der Unterricht fängt an, wo ist dein Buch? | Der Unterricht anfängt, wo ist dein Buch? | Der Unterricht fängt an, wo ist deine Buch? | Der Unterricht fängt an, wo dein Buch ist?
אתה מתקשר אליי היום? = Rufst du mich heute an? | Rufst du mir heute an? | Anrufst du mich heute? | Ruft du mich heute an?
`,
});

// -----------------------------------------------------------------------------
// 13. de-imperative
// -----------------------------------------------------------------------------
deLevel({
  id: "de-imperative",
  hebrew: "ציווי: בוא! קח! שב!",
  german: "Der Imperativ: Komm! Nimm!",
  words: `
// --- du: Komm! Mach! ---
בוא! = Komm! | Kommst! | Kommt! | Kommen du! # kommen
לכי! = Geh! | Gehst! | Geht! | Gehen du! # gehen
תעשה את זה! = Mach das! | Machst das! | Macht das! | Machen das! # machen
שתה מים! = Trink Wasser! | Trinkst Wasser! | Trinkt Wasser! | Trinken Wasser! # trinken
תעבוד! = Arbeite! | Arbeit! | Arbeitest! | Arbeitet! # arbeiten
תחכה רגע! = Warte mal! | Wartest mal! | Wartet mal! | Warten mal! # warten
תעני! = Antworte! | Antwort! | Antwortest! | Antwortet! # antworten
תרקוד! = Tanz! | Tänz! | Tanzt! | Tanzst! # tanzen
תשאל את אבא! = Frag Papa! | Fragst Papa! | Fragt Papa! | Fragen Papa! # fragen
תעשי שיעורי בית! = Mach die Hausaufgaben! | Machst die Hausaufgaben! | Macht die Hausaufgaben! | Machen die Hausaufgaben!
// --- du: e → i / ie (Iss! Nimm! Lies!) ---
תאכל! = Iss! | Ess! | Isst! | Esst! # essen
קחי! = Nimm! | Nehm! | Nimmst! | Nimmt! # nehmen
תן את הכדור! = Gib den Ball! | Geb den Ball! | Gibst den Ball! | Gib der Ball! # geben
קרא את הספר! = Lies das Buch! | Les das Buch! | Liest das Buch! | Lese das Buch! # lesen
תראה! = Sieh mal! | Seh mal! | Siehst mal! | Sieht mal! # sehen
דברי לאט! = Sprich langsam! | Sprech langsam! | Sprichst langsam! | Spricht langsam! # sprechen
תעזור! = Hilf! | Helf! | Hilfst! | Hilft! # helfen
// --- du: a → ä? No! (Fahr! Schlaf! Lauf!) ---
סע לאט! = Fahr langsam! | Fähr langsam! | Fährst langsam! | Fährt langsam! # fahren
תישני טוב! = Schlaf gut! | Schläf gut! | Schläfst gut! | Schläft gut! # schlafen
רוץ! = Lauf! | Läuf! | Läufst! | Läuft! # laufen
// --- sein: Sei! ---
תהיה בשקט! = Sei ruhig! | Bist ruhig! | Seid ruhig! | Sein ruhig! # sein
תהיי נחמדה! = Sei nett! | Bist nett! | Ist nett! | Sein nett! # sein
תיזהר! = Sei vorsichtig! | Bist vorsichtig! | Seist vorsichtig! | Sein vorsichtig! # sein
// --- ihr: Kommt! Esst! ---
בואו! = Kommt! | Komm! | Kommst! | Kommen ihr! # kommen
תבואו מחר! = Kommt morgen! | Komm morgen! | Kommst morgen! | Kommen morgen!
תאכלו ירקות! = Esst Gemüse! | Isst Gemüse! | Iss Gemüse! | Essen Gemüse! # essen
קחו את התיקים! = Nehmt die Taschen! | Nimmt die Taschen! | Nimm die Taschen! | Nehmst die Taschen! # nehmen
תקראו את הספר! = Lest das Buch! | Liest das Buch! | Lies das Buch! | Lesst das Buch! # lesen
שחקו בחוץ! = Spielt draußen! | Spiel draußen! | Spielst draußen! | Spielen draußen!
תעבדו ביחד! = Arbeitet zusammen! | Arbeit zusammen! | Arbeite zusammen! | Arbeiten zusammen!
היו בשקט! = Seid ruhig! | Sei ruhig! | Seit ruhig! | Sind ruhig! # sein
// --- Sie: Kommen Sie! ---
בוא, בבקשה! = Kommen Sie bitte! | Komm Sie bitte! | Kommt Sie bitte! | Kommst Sie bitte! # Sie
שב, בבקשה! = Nehmen Sie bitte Platz! | Nimm Sie bitte Platz! | Nehmt Sie bitte Platz! | Nehmen bitte Platz! # Sie
חכה רגע! = Warten Sie einen Moment! | Wartet Sie einen Moment! | Warte Sie einen Moment! | Warten einen Moment Sie! # Sie
דבר גרמנית, בבקשה! = Sprechen Sie bitte Deutsch! | Sprich Sie bitte Deutsch! | Sprecht Sie bitte Deutsch! | Spricht Sie bitte Deutsch! # Sie
קח את המפתח! = Nehmen Sie den Schlüssel! | Nimm Sie den Schlüssel! | Nimmt Sie den Schlüssel! | Nehmen Sie der Schlüssel! # Sie
תהיה בשקט, בבקשה! = Seien Sie bitte ruhig! | Sind Sie bitte ruhig! | Sei Sie bitte ruhig! | Seid Sie bitte ruhig! # Sie
// --- separable verbs: Mach die Tür zu! ---
סגור את הדלת! = Mach die Tür zu! | Zumach die Tür! | Mach zu die Tür! | Machst die Tür zu! # zumachen
פתחי את החלון! = Mach das Fenster auf! | Aufmach das Fenster! | Mach auf das Fenster! | Mach den Fenster auf! # aufmachen
קום! = Steh auf! | Aufsteh! | Stehst auf! | Steht auf! # aufstehen
תתקשר אליי! = Ruf mich an! | Ruf an mich! | Anruf mich! | Rufst mich an! # anrufen
בואי איתנו! = Komm mit! | Mitkomm! | Kommst mit! | Komm zu! # mitkommen
תעשה קניות! = Kauf ein! | Einkauf! | Kaufst ein! | Kauf an! # einkaufen
תתחילי! = Fang an! | Anfang! | Fängst an! | Fäng an! # anfangen
תזמין את אנה! = Lad Anna ein! | Einlad Anna! | Lädst Anna ein! | Lad ein Anna! # einladen
תקשיב! = Hör zu! | Zuhör! | Hörst zu! | Hört zu! # zuhören
תסגרו את הספרים! = Macht die Bücher zu! | Mach die Bücher zu! | Zumacht die Bücher! | Macht zu die Bücher!
קום, בבקשה! = Stehen Sie bitte auf! | Steh Sie bitte auf! | Aufstehen Sie bitte! | Stehen bitte Sie auf! # Sie
תתקשר אליי מחר! = Rufen Sie mich morgen an! | Ruf Sie mich morgen an! | Anrufen Sie mich morgen! | Rufen Sie mich morgen! # Sie
// --- nicht, bitte ---
אל תדבר! = Sprich nicht! | Nicht sprich! | Sprichst nicht! | Sprich kein!
אל תשכחי את המפתח! = Vergiss den Schlüssel nicht! | Vergess den Schlüssel nicht! | Vergisst den Schlüssel nicht! | Vergiss der Schlüssel nicht! # vergessen
אל תרוץ! = Lauf nicht! | Nicht lauf! | Läuf nicht! | Läufst nicht!
בבקשה, תסגור את הדלת! = Bitte mach die Tür zu! | Bitte zumach die Tür! | Bitte mach zu die Tür! | Bitte machst die Tür zu!
// --- Lass uns …! ---
בוא נלך! = Lass uns gehen! | Lass wir gehen! | Lass uns gehst! | Lass uns geht!
בואי נאכל! = Lass uns essen! | Lass wir essen! | Lass uns isst! | Lass uns esst!
בוא נשחק כדורגל! = Lass uns Fußball spielen! | Lass uns spielen Fußball! | Lass wir Fußball spielen! | Lass uns Fußball spielt!
בואו נתחיל! = Lasst uns anfangen! | Lasst uns fangen an! | Lasst wir anfangen! | Lasst uns anfängt!
בוא נלמד ביחד! = Lass uns zusammen lernen! | Lass uns lernen zusammen! | Lass wir zusammen lernen! | Lass uns zusammen lernt!
`,
  b: `
קח את המעיל שלך! = Nimm deinen Mantel! | Nimm dein Mantel! | Nimmst deinen Mantel! | Nehm deinen Mantel!
תקראי את הספר שלי! = Lies mein Buch! | Lies meinen Buch! | Liest mein Buch! | Les mein Buch!
תתקשר לאמא שלך! = Ruf deine Mutter an! | Ruf an deine Mutter! | Rufst deine Mutter an! | Ruf dein Mutter an!
סגרו את הדלת, בבקשה! = Macht bitte die Tür zu! | Macht bitte zu die Tür! | Mach bitte die Tür zu! | Machen bitte die Tür zu!
תאכל את התפוח, הוא טעים! = Iss den Apfel, er ist lecker! | Iss den Apfel, es ist lecker! | Iss der Apfel, er ist lecker! | Isst den Apfel, er ist lecker!
אל תקני עוגה! = Kauf keinen Kuchen! | Kauf kein Kuchen! | Kauf nicht einen Kuchen! | Kaufst keinen Kuchen!
בוא נראה סרט היום! = Lass uns heute einen Film sehen! | Lass uns heute ein Film sehen! | Lass uns heute einen Film sieht! | Lass uns sehen heute einen Film!
תביאו את החברים שלכם! = Bringt eure Freunde mit! | Bringt euer Freunde mit! | Bring eure Freunde mit! | Mitbringt eure Freunde! # mitbringen
תהיה בשקט, התינוק ישן! = Sei ruhig, das Baby schläft! | Sei ruhig, das Baby schlaft! | Bist ruhig, das Baby schläft! | Seid ruhig, das Baby schläft!
תאכלי משהו, את רעבה! = Iss etwas, du hast Hunger! | Iss etwas, du bist Hunger! | Isst etwas, du hast Hunger! | Esst etwas, du hast Hunger!
פתח את החלון, בבקשה! = Machen Sie bitte das Fenster auf! | Machen Sie bitte auf das Fenster! | Mach Sie bitte das Fenster auf! | Machen bitte Sie das Fenster auf! # Sie
תקראו את המכתב שלי! = Lest meinen Brief! | Lest mein Brief! | Lies meinen Brief! | Liest meinen Brief!
תשאל אותו, הוא יודע! = Frag ihn, er weiß es! | Frag er, er weiß es! | Frag ihn, er wisst es! | Fragst ihn, er weiß es!
בואו נזמין את אנה! = Lasst uns Anna einladen! | Lasst uns Anna laden ein! | Lasst uns einladen Anna! | Lasst wir Anna einladen!
קח את המטרייה שלך! = Nehmen Sie Ihren Schirm! | Nehmen Sie Ihr Schirm! | Nimm Sie Ihren Schirm! | Nehmen Sie deinen Schirm! # Sie
`,
});

// -----------------------------------------------------------------------------
// 14. de-time
// -----------------------------------------------------------------------------
deLevel({
  id: "de-time",
  hebrew: "השעה, הימים וסדר היום",
  german: "Die Uhrzeit und der Alltag",
  words: `
// --- Wie spät ist es? ---
מה השעה? = Wie spät ist es? | Wie spät bist es? | Was spät ist es? | Wie spät es ist?
השעה שלוש = Es ist drei Uhr | Es ist drei Uhren | Es sind drei Uhr | Er ist drei Uhr
השעה שמונה בבוקר = Es ist acht Uhr morgens | Es ist acht Uhr abends | Es ist achtzehn Uhr | Es ist Uhr acht morgens
השעה עשר בערב = Es ist zehn Uhr abends | Es ist zehn Uhr morgens | Es ist zwölf Uhr abends | Es ist Abend zehn Uhr
השעה שתים עשרה בצהריים = Es ist zwölf Uhr mittags | Es ist zwölf Uhr nachts | Es ist zwei Uhr mittags | Es ist zwanzig Uhr mittags
// --- halb, Viertel, vor, nach ---
השעה שתיים וחצי = Es ist halb drei | Es ist halb zwei | Es ist zwei halb | Es ist halb zwölf
השעה חמש וחצי = Es ist halb sechs | Es ist halb fünf | Es ist fünf halb | Es ist halb sieben
השעה שלוש ורבע = Es ist Viertel nach drei | Es ist Viertel vor drei | Es ist Viertel nach vier | Es ist drei nach Viertel
השעה רבע לחמש = Es ist Viertel vor fünf | Es ist Viertel nach fünf | Es ist Viertel vor vier | Es ist Viertel bis fünf
השעה עשרה לשמונה = Es ist zehn vor acht | Es ist zehn nach acht | Es ist zehn vor sieben | Es ist acht vor zehn
השעה שש ועשרה = Es ist zehn nach sechs | Es ist zehn vor sechs | Es ist sechs nach zehn | Es ist zehn nach sieben
השעה תשע וחמש = Es ist fünf nach neun | Es ist fünf vor neun | Es ist neun nach fünf | Es ist fünf nach zehn
השעה 20:15 (ברכבת) = Es ist zwanzig Uhr fünfzehn | Es ist zwanzig Uhr fünfzig | Es ist zwölf Uhr fünfzehn | Es ist fünfzehn Uhr zwanzig
// --- um … Uhr ---
בשעה שמונה = um acht Uhr | am acht Uhr | im acht Uhr | in acht Uhr
בשבע וחצי = um halb acht | um halb sieben | am halb acht | um sieben halb
בחצות = um Mitternacht | am Mitternacht | im Mitternacht | in Mitternacht
מתי מתחיל הסרט? = Wann fängt der Film an? | Wann anfängt der Film? | Wann fängt der Film? | Wo fängt der Film an?
הסרט מתחיל בתשע = Der Film fängt um neun an | Der Film fängt am neun an | Der Film anfängt um neun | Der Film fängt um neun
באיזו שעה מתחיל השיעור? = Um wie viel Uhr fängt der Unterricht an? | Am wie viel Uhr fängt der Unterricht an? | Um wie viel Uhr anfängt der Unterricht? | Um wie viel Uhr fängt der Unterricht?
// --- am Montag, im Juli, im Winter ---
ביום שני = am Montag | im Montag | um Montag | in Montag
ביום שישי = am Freitag | im Freitag | um Freitag | an Freitag
בסוף השבוע = am Wochenende | im Wochenende | um Wochenende | in der Wochenende
ביולי = im Juli | am Juli | um Juli | in Juli
במאי = im Mai | am Mai | um Mai | in Mai
בחורף = im Winter | am Winter | um Winter | in Winter
בקיץ = im Sommer | am Sommer | um Sommer | in Sommer
בבוקר = am Morgen | im Morgen | um Morgen | an Morgen
אחר הצהריים = am Nachmittag | im Nachmittag | um Nachmittag | an Nachmittag
בערב = am Abend | im Abend | um Abend | an Abend
בלילה = in der Nacht | am Nacht | im Nacht | um Nacht
מחר בבוקר = morgen früh | gestern früh | heute früh | morgen Abend
כל יום = jeden Tag | jede Tag | jeder Tag | jedem Tag
היום יום שלישי = Heute ist Dienstag | Heute ist Donnerstag | Heute Dienstag ist | Heute ist am Dienstag
// --- immer, oft, manchmal, nie ---
תמיד = immer | nie | oft | manchmal
אף פעם לא = nie | immer | nicht | nein
לפעמים = manchmal | damals | immer | selten
לעתים קרובות = oft | selten | offen | nie
לעתים רחוקות = selten | oft | seltsam | sehr
פעם בשבוע = einmal pro Woche | zweimal pro Woche | einmal pro Monat | eins pro Woche
פעמיים ביום = zweimal am Tag | zweimal im Tag | zweimal um Tag | zwei am Tag
אני תמיד קם בשש = Ich stehe immer um sechs auf | Ich immer stehe um sechs auf | Ich stehe immer am sechs auf | Ich aufstehe immer um sechs || אני תמיד קמה בשש =
אני אף פעם לא שותה קפה = Ich trinke nie Kaffee | Ich nie trinke Kaffee | Ich trinke nie kein Kaffee | Ich trinke immer Kaffee
הוא לפעמים מאחר = Er kommt manchmal zu spät | Er manchmal kommt zu spät | Er kommt manchmal zu früh | Er kommt nie zu spät
אנחנו לעתים קרובות משחקים טניס = Wir spielen oft Tennis | Wir oft spielen Tennis | Wir spielen selten Tennis | Wir spielt oft Tennis || אנחנו לעתים קרובות משחקות טניס =
// --- der Alltag ---
אני מתעורר בשש = Ich wache um sechs auf | Ich aufwache um sechs | Ich wache am sechs auf | Ich wache um sechs # aufwachen || אני מתעוררת בשש =
בשבע ורבע אני אוכל ארוחת בוקר = Um Viertel nach sieben frühstücke ich | Um Viertel nach sieben ich frühstücke | Um Viertel vor sieben frühstücke ich | Am Viertel nach sieben frühstücke ich || בשבע ורבע אני אוכלת ארוחת בוקר =
בשמונה מתחיל בית הספר = Um acht fängt die Schule an | Um acht die Schule fängt an | Um acht anfängt die Schule | Am acht fängt die Schule an
בצהריים אני אוכל = Am Mittag esse ich | Am Mittag ich esse | Im Mittag esse ich | Am Mittag isst ich || בצהריים אני אוכלת =
אחר הצהריים אני עושה שיעורי בית = Am Nachmittag mache ich Hausaufgaben | Am Nachmittag ich mache Hausaufgaben | Im Nachmittag mache ich Hausaufgaben | Am Nachmittag macht ich Hausaufgaben
בערב אני רואה טלוויזיה = Am Abend sehe ich fern | Am Abend ich sehe fern | Am Abend fernsehe ich | Im Abend sehe ich fern
בעשר אני הולך לישון = Um zehn gehe ich schlafen | Um zehn ich gehe schlafen | Am zehn gehe ich schlafen | Um zehn gehe ich schläft || בעשר אני הולכת לישון =
אני מתקלח בבוקר = Ich dusche am Morgen | Ich dusche im Morgen | Ich dusche morgen | Ich duschen am Morgen || אני מתקלחת בבוקר =
ביום ראשון אני ישן הרבה = Am Sonntag schlafe ich viel | Am Sonntag ich schlafe viel | Am Sonntag schläfe ich viel | Im Sonntag schlafe ich viel || ביום ראשון אני ישנה הרבה =
מתי אתה קם? = Wann stehst du auf? | Wann du stehst auf? | Wann stehst du? | Wann aufstehst du?
בחורף יורד הרבה גשם = Im Winter regnet es viel | Im Winter es regnet viel | Am Winter regnet es viel | Im Winter regnet viel
ביולי חם מאוד = Im Juli ist es sehr heiß | Im Juli es ist sehr heiß | Am Juli ist es sehr heiß | Im Juli ist sehr heiß
`,
  b: `
אני צריך לקום בשש = Ich muss um sechs aufstehen | Ich muss am sechs aufstehen | Ich muss um sechs stehe auf | Ich müssen um sechs aufstehen || אני צריכה לקום בשש =
קום! השעה כבר שמונה! = Steh auf! Es ist schon acht! | Steh auf! Es ist schon acht Uhren! | Aufsteh! Es ist schon acht! | Steh auf! Es sind schon acht!
את יכולה לבוא ביום שישי? = Kannst du am Freitag kommen? | Kannst du im Freitag kommen? | Kannst du am Freitag kommst? | Kann du am Freitag kommen?
בחורף אני לא רוצה לשחות = Im Winter will ich nicht schwimmen | Im Winter ich will nicht schwimmen | Im Winter will ich nicht schwimmt | Am Winter will ich nicht schwimmen
אבא שלי תמיד קונה לחם בבוקר = Mein Vater kauft immer am Morgen Brot | Mein Vater immer kauft am Morgen Brot | Mein Vater kauft immer im Morgen Brot | Meine Vater kauft immer am Morgen Brot
הקורס מתחיל ברבע לתשע = Der Kurs fängt um Viertel vor neun an | Der Kurs fängt um Viertel nach neun an | Der Kurs anfängt um Viertel vor neun | Der Kurs fängt am Viertel vor neun an
מתי אתם אוכלים בערב? = Wann esst ihr am Abend? | Wann ihr esst am Abend? | Wann isst ihr am Abend? | Wann esst ihr im Abend?
בבוקר אני אף פעם לא רואה טלוויזיה = Am Morgen sehe ich nie fern | Am Morgen ich sehe nie fern | Am Morgen fernsehe ich nie | Im Morgen sehe ich nie fern
ההורים שלי עובדים בשבת = Meine Eltern arbeiten am Samstag | Meine Eltern arbeitet am Samstag | Mein Eltern arbeiten am Samstag | Meine Eltern arbeiten im Samstag
תתקשר אליי בשבע! = Ruf mich um sieben an! | Ruf mich am sieben an! | Ruf mich um sieben! | Anruf mich um sieben!
אנחנו משחקים כדורגל ביום רביעי = Wir spielen am Mittwoch Fußball | Wir spielen im Mittwoch Fußball | Am Mittwoch wir spielen Fußball | Wir spielt am Mittwoch Fußball || אנחנו משחקות כדורגל ביום רביעי =
יש לך זמן ביום ראשון? = Hast du am Sonntag Zeit? | Hast du im Sonntag Zeit? | Hat du am Sonntag Zeit? | Habst du am Sonntag Zeit?
היא קוראת ספר כל ערב = Sie liest jeden Abend ein Buch | Sie lest jeden Abend ein Buch | Sie liest jeder Abend ein Buch | Sie liest jeden Abend einen Buch
בקיץ אתה יכול לישון הרבה = Im Sommer kannst du viel schlafen | Im Sommer du kannst viel schlafen | Im Sommer kannst du viel schläfst | Am Sommer kannst du viel schlafen
סגרו את החלון בלילה! = Macht in der Nacht das Fenster zu! | Macht in der Nacht das Fenster auf! | Mach in der Nacht das Fenster zu! | Macht am Nacht das Fenster zu!
`,
});

// -----------------------------------------------------------------------------
// 15. de-dative
// -----------------------------------------------------------------------------
deLevel({
  id: "de-dative",
  hebrew: "יחסת הדאטיב: לאיש, לאישה, לי",
  german: "Der Dativ: dem, der, mir",
  words: `
// --- dem, der, dem, den …n ---
אני עוזר לאיש = Ich helfe dem Mann | Ich helfe den Mann | Ich helfe der Mann | Ich helfe die Mann # helfen || אני עוזרת לאיש =
הוא עוזר לאמא = Er hilft der Mutter | Er hilft die Mutter | Er hilft dem Mutter | Er hilft den Mutter
אני עוזר לילד = Ich helfe dem Kind | Ich helfe das Kind | Ich helfe der Kind | Ich helfe den Kind || אני עוזרת לילד =
אנחנו עוזרים לתלמידים = Wir helfen den Schülern | Wir helfen den Schüler | Wir helfen dem Schülern | Wir helfen die Schülern || אנחנו עוזרות לתלמידים =
אנה עוזרת לסבתא = Anna hilft der Oma | Anna hilft die Oma | Anna hilft dem Oma | Anna hilf der Oma
אני מודה לרופא = Ich danke dem Arzt | Ich danke den Arzt | Ich danke der Arzt | Ich danke dem Ärzte # danken
היא עונה לאבא = Sie antwortet dem Vater | Sie antwortet den Vater | Sie antwortet der Vater | Sie antwortet die Vater # antworten
אנחנו עונים למורים = Wir antworten den Lehrern | Wir antworten den Lehrer | Wir antworten dem Lehrern | Wir antworten die Lehrern || אנחנו עונות למורים =
הכדור שייך לילדים = Der Ball gehört den Kindern | Der Ball gehört den Kinder | Der Ball gehört dem Kindern | Der Ball gehört die Kinder # gehören
// --- einem, einer, keinem ---
הוא עוזר לחבר = Er hilft einem Freund | Er hilft einen Freund | Er hilft ein Freund | Er hilft einer Freund # ein
אנחנו עוזרים לאישה = Wir helfen einer Frau | Wir helfen eine Frau | Wir helfen einem Frau | Wir helfen ein Frau # ein || אנחנו עוזרות לאישה =
היא לא עוזרת לאף ילד = Sie hilft keinem Kind | Sie hilft keinen Kind | Sie hilft kein Kind | Sie hilft keiner Kind
// --- mir, dir, ihm, ihr, uns, euch, ihnen, Ihnen ---
תעזור לי! = Hilf mir! | Hilf mich! | Hilf ich! | Hilf mein!
תעזרי לו! = Hilf ihm! | Hilf ihn! | Hilf er! | Hilf ihr!
תעזור לה! = Hilf ihr! | Hilf sie! | Hilf ihm! | Hilf ihnen!
תעזרי לנו! = Hilf uns! | Hilf wir! | Hilf unser! | Hilf euch!
אני עוזר לך = Ich helfe dir | Ich helfe dich | Ich helfe du | Ich helfe dein || אני עוזרת לך =
אני עוזר לכם = Ich helfe euch | Ich helfe ihr | Ich helfe euer | Ich helfe dir || אני עוזרת לכם =
אנחנו עוזרים להם = Wir helfen ihnen | Wir helfen sie | Wir helfen ihn | Wir helfen euch || אנחנו עוזרות להם =
אני מודה לך = Ich danke Ihnen | Ich danke Sie | Ich danke dir | Ich danke Ihr # Sie
מה שלומה? = Wie geht es ihr? | Wie geht es sie? | Wie geht es ihm? | Wie geht es Ihnen?
מה שלומכם? = Wie geht es euch? | Wie geht es ihr? | Wie geht es ihnen? | Wie geht es uns?
מה שלומו? = Wie geht es ihm? | Wie geht es ihn? | Wie geht es er? | Wie geht es ihr?
למי אתה עוזר? = Wem hilfst du? | Wen hilfst du? | Wer hilfst du? | Wem hilft du?
אני מאמין לך = Ich glaube dir | Ich glaube dich | Ich glaube du | Ich glaube dein # glauben || אני מאמינה לך =
קר לי = Mir ist kalt | Ich bin kalt | Mich ist kalt | Mir bin kalt
חם לי = Mir ist warm | Ich bin warm | Mich ist warm | Mir bin warm
אני מצטער = Es tut mir leid | Es tut mich leid | Es tut ich leid | Es macht mir leid || אני מצטערת =
// --- gefallen, gehören, schmecken, passen ---
הספר מוצא חן בעיניי = Das Buch gefällt mir | Das Buch gefällt mich | Ich gefalle das Buch | Das Buch gefallt mir # gefallen
העיר מוצאת חן בעינינו = Die Stadt gefällt uns | Die Stadt gefällt wir | Wir gefallen die Stadt | Die Stadt gefallen uns
הנעליים מוצאות חן בעיניה = Die Schuhe gefallen ihr | Die Schuhe gefällt ihr | Die Schuhe gefallen sie | Die Schuhe gefallen ihm
הסרט מוצא חן בעיניך? = Gefällt dir der Film? | Gefällt dich der Film? | Gefällst du der Film? | Gefällt dir den Film?
התיק שייך לי = Die Tasche gehört mir | Die Tasche gehört mich | Die Tasche gehört ich | Die Tasche hört mir # gehören
למי שייך העט? = Wem gehört der Stift? | Wer gehört der Stift? | Wen gehört der Stift? | Wem gehört den Stift?
הכלב שייך לאבא שלי = Der Hund gehört meinem Vater | Der Hund gehört meinen Vater | Der Hund gehört mein Vater | Der Hund gehört meiner Vater
השעון שייך לסבא שלה = Die Uhr gehört ihrem Opa | Die Uhr gehört ihren Opa | Die Uhr gehört ihr Opa | Die Uhr gehört seinem Opa
העוגה טעימה לי = Der Kuchen schmeckt mir | Der Kuchen schmeckt mich | Der Kuchen schmeckt ich | Der Kuchen schmecke mir # schmecken
טעים לך? = Schmeckt es dir? | Schmeckt es dich? | Schmeckst du es? | Schmeckt es du?
הפיצה לא טעימה להם = Die Pizza schmeckt ihnen nicht | Die Pizza schmeckt sie nicht | Die Pizza schmecken ihnen nicht | Die Pizza schmeckt ihnen kein
המכנסיים מתאימים לי (במידה) = Die Hose passt mir | Die Hose passt mich | Die Hose passen mir | Die Hose passt ich # passen
יום שני מתאים לך? = Passt dir Montag? | Passt dich Montag? | Passt du Montag? | Passen dir Montag?
המעיל גדול עליי מדי = Der Mantel ist mir zu groß | Der Mantel ist mich zu groß | Der Mantel bin mir zu groß | Der Mantel ist ich zu groß
הצבע הולם אותך = Die Farbe steht dir | Die Farbe steht dich | Die Farbe stehst dir | Die Farbe steht du
// --- giving: dative (who gets it) + accusative (what) ---
אני נותן לילד כדור = Ich gebe dem Kind einen Ball | Ich gebe das Kind einen Ball | Ich gebe dem Kind einem Ball | Ich gebe den Kind einen Ball || אני נותנת לילד כדור =
היא נותנת לאיש את המפתח = Sie gibt dem Mann den Schlüssel | Sie gibt den Mann den Schlüssel | Sie gibt dem Mann dem Schlüssel | Sie gibt der Mann den Schlüssel
אנחנו קונים לאמא פרחים = Wir kaufen der Mutter Blumen | Wir kaufen die Mutter Blumen | Wir kaufen dem Mutter Blumen | Wir kaufen den Mutter Blumen || אנחנו קונות לאמא פרחים =
הוא מראה לחברים את הבית = Er zeigt den Freunden das Haus | Er zeigt den Freunde das Haus | Er zeigt dem Freunden das Haus | Er zeigt die Freunden das Haus
אבא מסביר לנו את המילה = Papa erklärt uns das Wort | Papa erklärt wir das Wort | Papa erklärt unser das Wort | Papa erklärt uns dem Wort
היא מספרת לילדים סיפור = Sie erzählt den Kindern eine Geschichte | Sie erzählt den Kinder eine Geschichte | Sie erzählt die Kindern eine Geschichte | Sie erzählt den Kindern einer Geschichte
תן לי את המלח! = Gib mir das Salz! | Gib mich das Salz! | Gib mir dem Salz! | Gib ich das Salz!
אני כותב לך מכתב = Ich schreibe dir einen Brief | Ich schreibe dich einen Brief | Ich schreibe dir einem Brief | Ich schreibe du einen Brief || אני כותבת לך מכתב =
אני מראה לך את העיר = Ich zeige dir die Stadt | Ich zeige dich die Stadt | Ich zeige du die Stadt | Ich zeige dir der Stadt
אתה יכול להביא לי מים? = Kannst du mir Wasser bringen? | Kannst du mich Wasser bringen? | Kannst du mir Wasser bringst? | Kannst du ich Wasser bringen?
אני נותן לו את זה = Ich gebe es ihm | Ich gebe ihm es | Ich gebe es ihn | Ich gebe ihn es || אני נותנת לו את זה =
`,
  b: `
אני צריך לעזור לאח שלי = Ich muss meinem Bruder helfen | Ich muss meinen Bruder helfen | Ich muss meinem Bruder hilft | Ich muss helfen meinem Bruder || אני צריכה לעזור לאח שלי =
תן לאחות שלך את הספר! = Gib deiner Schwester das Buch! | Gib deine Schwester das Buch! | Gib deinem Schwester das Buch! | Gibst deiner Schwester das Buch!
הבית שלנו מוצא חן בעיני ההורים שלי = Unser Haus gefällt meinen Eltern | Unser Haus gefällt meine Eltern | Unser Haus gefallen meinen Eltern | Unser Haus gefällt meinem Eltern
את יכולה להראות לי את העיר? = Kannst du mir die Stadt zeigen? | Kannst du mich die Stadt zeigen? | Kannst du mir die Stadt zeigst? | Kannst du mir der Stadt zeigen?
הוא מתקשר אליה כל ערב = Er ruft sie jeden Abend an | Er ruft ihr jeden Abend an | Er ruft sie jeden Abend | Er anruft sie jeden Abend
ביום ראשון אני עוזר לסבא שלי = Am Sonntag helfe ich meinem Opa | Am Sonntag ich helfe meinem Opa | Am Sonntag helfe ich meinen Opa | Am Sonntag hilfe ich meinem Opa || ביום ראשון אני עוזרת לסבא שלי =
התה לא טעים לי = Der Tee schmeckt mir nicht | Der Tee schmeckt mich nicht | Der Tee schmeckt mir kein | Der Tee schmeckst mir nicht
תעזרו לנו, בבקשה! = Helft uns bitte! | Helft wir bitte! | Hilf uns bitte! | Helft unser bitte!
אני יכול לעזור לך? = Kann ich Ihnen helfen? | Kann ich Sie helfen? | Kann ich dir helfen? | Kann ich Ihnen hilfen? # Sie || אני יכולה לעזור לך? =
הטלפון שייך לה = Das Handy gehört ihr | Das Handy gehört sie | Das Handy gehört ihm | Das Handy gehören ihr
הוא מביא לחברה שלו פרחים = Er bringt seiner Freundin Blumen | Er bringt seine Freundin Blumen | Er bringt seinem Freundin Blumen | Er bringt ihrer Freundin Blumen
בערב אני מקריא לילדים ספר = Am Abend lese ich den Kindern ein Buch vor | Am Abend lese ich die Kinder ein Buch vor | Am Abend lese ich den Kinder ein Buch vor | Am Abend vorlese ich den Kindern ein Buch # vorlesen || בערב אני מקריאה לילדים ספר =
מה מוצא חן בעיניך? = Was gefällt dir? | Was gefällt dich? | Wer gefällt dir? | Was gefallst du?
אנחנו נותנים לו מתנה = Wir geben ihm ein Geschenk | Wir geben ihn ein Geschenk | Wir geben ihm einen Geschenk | Wir gibt ihm ein Geschenk || אנחנו נותנות לו מתנה =
קנה לאח שלך כדור! = Kauf deinem Bruder einen Ball! | Kauf deinen Bruder einen Ball! | Kauf deinem Bruder einem Ball! | Kaufst deinem Bruder einen Ball!
`,
});

// -----------------------------------------------------------------------------
// 16. de-dative-preps
// -----------------------------------------------------------------------------
deLevel({
  id: "de-dative-preps",
  hebrew: "מילות יחס עם דאטיב: mit, zu, von",
  german: "Präpositionen mit Dativ",
  words: `
// --- mit ---
עם החבר שלי = mit meinem Freund | mit meinen Freund | mit mein Freund | mit meiner Freund
עם אמא שלי = mit meiner Mutter | mit meine Mutter | mit meinem Mutter | mit meinen Mutter
אני נוסע באוטובוס = Ich fahre mit dem Bus | Ich fahre mit den Bus | Ich fahre mit der Bus | Ich fahre mit das Bus || אני נוסעת באוטובוס =
באופניים = mit dem Fahrrad | mit das Fahrrad | mit den Fahrrad | mit der Fahrrad
היא מדברת עם הרופאה = Sie spricht mit der Ärztin | Sie spricht mit die Ärztin | Sie spricht mit dem Ärztin | Sie spricht mit den Ärztin
אנחנו משחקים עם הילדים = Wir spielen mit den Kindern | Wir spielen mit den Kinder | Wir spielen mit die Kindern | Wir spielen mit dem Kindern || אנחנו משחקות עם הילדים =
אני מדבר איתך = Ich spreche mit dir | Ich spreche mit dich | Ich spreche mit du | Ich spreche mit dein || אני מדברת איתך =
היא באה איתנו = Sie kommt mit uns | Sie kommt mit wir | Sie kommt mit unser | Sie kommt mit euch
עם מי אתה מדבר? = Mit wem sprichst du? | Mit wer sprichst du? | Mit wen sprichst du? | Mit wem sprechst du?
// --- aus ---
היא יוצאת מהבית = Sie geht aus dem Haus | Sie geht aus das Haus | Sie geht aus den Haus | Sie geht aus der Haus
הוא בא מהמטבח = Er kommt aus der Küche | Er kommt aus die Küche | Er kommt aus dem Küche | Er kommt aus den Küche
חבר מברלין = ein Freund aus Berlin | ein Freund nach Berlin | ein Freund zu Berlin | ein Freund aus Berlins
הם משוויץ = Sie kommen aus der Schweiz | Sie kommen aus die Schweiz | Sie kommen von der Schweiz | Sie kommen aus Schweiz
הוא שותה מהבקבוק = Er trinkt aus der Flasche | Er trinkt aus die Flasche | Er trinkt aus dem Flasche | Er trinkt aus den Flasche
הוא מסתכל מהחלון = Er sieht aus dem Fenster | Er sieht aus das Fenster | Er sieht aus den Fenster | Er sieht aus der Fenster
// --- von, vom ---
מתנה מאבא = ein Geschenk von Papa | ein Geschenk aus Papa | ein Geschenk zu Papa | ein Geschenk mit Papa
המכתב מסבתא שלי = der Brief von meiner Oma | der Brief von meine Oma | der Brief aus meiner Oma | der Brief von meinem Oma
ממי המכתב? = Von wem ist der Brief? | Von wen ist der Brief? | Von wer ist der Brief? | Aus wem ist der Brief?
אני בא מהרופא = Ich komme vom Arzt | Ich komme von den Arzt | Ich komme zum Arzt | Ich komme vom Ärztin || אני באה מהרופא =
הוא בא מהתחנה = Er kommt vom Bahnhof | Er kommt von der Bahnhof | Er kommt zum Bahnhof | Er kommt aus Bahnhof
הילדים באים מבית הספר = Die Kinder kommen von der Schule | Die Kinder kommen von die Schule | Die Kinder kommen zur Schule | Die Kinder kommen von dem Schule
// --- zu, zum, zur ---
אני הולך לרופא = Ich gehe zum Arzt | Ich gehe zur Arzt | Ich gehe nach dem Arzt | Ich gehe zu den Arzt || אני הולכת לרופא =
אני הולך לתחנה = Ich gehe zum Bahnhof | Ich gehe zur Bahnhof | Ich gehe zu Bahnhof | Ich gehe nach Bahnhof || אני הולכת לתחנה =
היא הולכת לבית הספר = Sie geht zur Schule | Sie geht zum Schule | Sie geht zu die Schule | Sie geht nach der Schule
היא נוסעת לאוניברסיטה = Sie fährt zur Uni | Sie fährt zum Uni | Sie fährt zu Uni | Sie fährt nach Uni
אנחנו הולכים לבנק = Wir gehen zur Bank | Wir gehen zum Bank | Wir gehen zu Bank | Wir gehen nach Bank || אנחנו הולכות לבנק =
אנחנו נוסעים לסופרמרקט = Wir fahren zum Supermarkt | Wir fahren zur Supermarkt | Wir fahren zu Supermarkt | Wir fahren nach Supermarkt || אנחנו נוסעות לסופרמרקט =
אני הולך לאנה = Ich gehe zu Anna | Ich gehe nach Anna | Ich gehe bei Anna | Ich gehe aus Anna || אני הולכת לאנה =
אני נוסע לחבר שלי = Ich fahre zu meinem Freund | Ich fahre zu meinen Freund | Ich fahre nach meinem Freund | Ich fahre bei meinem Freund || אני נוסעת לחבר שלי =
אני הולך לחברה שלי = Ich gehe zu meiner Freundin | Ich gehe zu meine Freundin | Ich gehe nach meiner Freundin | Ich gehe zu meinem Freundin || אני הולכת לחברה שלי =
הוא בא אליי = Er kommt zu mir | Er kommt zu mich | Er kommt nach mir | Er kommt bei mir
אל מי אתה הולך? = Zu wem gehst du? | Zu wen gehst du? | Nach wem gehst du? | Zu wer gehst du?
// --- nach Hause, zu Hause, nach Berlin ---
אני הולך הביתה = Ich gehe nach Hause | Ich gehe zu Hause | Ich gehe zum Hause | Ich gehe nach Hausen || אני הולכת הביתה =
אני בבית = Ich bin zu Hause | Ich bin nach Hause | Ich bin zum Haus | Ich bin bei Hause
אנחנו נוסעים לברלין = Wir fahren nach Berlin | Wir fahren zu Berlin | Wir fahren in Berlin | Wir fahren zum Berlin || אנחנו נוסעות לברלין =
הם טסים לגרמניה = Sie fliegen nach Deutschland | Sie fliegen zu Deutschland | Sie fliegen in Deutschland | Sie fliegen zum Deutschland
// --- nach (אחרי) ---
אחרי השיעור = nach dem Unterricht | nach den Unterricht | nach der Unterricht | zu dem Unterricht
אחרי האוכל = nach dem Essen | nach das Essen | nach den Essen | nach der Essen
אחרי שבוע = nach einer Woche | nach eine Woche | nach einem Woche | seit einer Woche
אחרי העבודה = nach der Arbeit | nach die Arbeit | nach dem Arbeit | seit der Arbeit
אחרי הסרט = nach dem Film | nach den Film | nach der Film | seit dem Film
// --- bei, beim ---
אני גר אצל סבא וסבתא שלי = Ich wohne bei meinen Großeltern | Ich wohne bei meine Großeltern | Ich wohne zu meinen Großeltern | Ich wohne bei meinem Großeltern || אני גרה אצל סבא וסבתא שלי =
היא אצל הרופא = Sie ist beim Arzt | Sie ist zum Arzt | Sie ist bei den Arzt | Sie ist nach dem Arzt
אני אצל האופה = Ich bin beim Bäcker | Ich bin bei Bäcker | Ich bin zum Bäcker | Ich bin bei den Bäcker
הוא עובד בחברת סימנס = Er arbeitet bei Siemens | Er arbeitet in Siemens | Er arbeitet zu Siemens | Er arbeitet an Siemens
אני ישן אצלך = Ich schlafe bei dir | Ich schlafe bei dich | Ich schlafe zu dir | Ich schlafe nach dir || אני ישנה אצלך =
אצלנו בבית = bei uns zu Hause | bei wir zu Hause | bei uns nach Hause | zu uns zu Hause
// --- seit ---
אני לומד גרמנית כבר שנה = Ich lerne seit einem Jahr Deutsch | Ich lerne seit ein Jahr Deutsch | Ich lerne seit einen Jahr Deutsch | Ich lerne seit einem Jahren Deutsch || אני לומדת גרמנית כבר שנה =
הוא גר כאן מזה שלוש שנים = Er wohnt seit drei Jahren hier | Er wohnt seit drei Jahre hier | Er wohnt seit drei Jahr hier | Er wohnt nach drei Jahren hier
מאז יום שני = seit Montag | nach Montag | von Montag | zu Montag
מאז החורף = seit dem Winter | seit den Winter | seit der Winter | nach dem Winter
ממתי אתה גר כאן? = Seit wann wohnst du hier? | Seit wenn wohnst du hier? | Wann seit wohnst du hier? | Seit wie wohnst du hier?
// --- gegenüber ---
מול הבנק = gegenüber der Bank | gegenüber die Bank | gegenüber dem Bank | gegenüber den Bank
הבית שלנו מול הפארק = Unser Haus ist gegenüber dem Park | Unser Haus ist gegenüber den Park | Unser Haus ist gegenüber der Park | Unser Haus ist gegenüber das Park
`,
  b: `
אני נוסע עם אבא שלי לברלין = Ich fahre mit meinem Vater nach Berlin | Ich fahre mit meinen Vater nach Berlin | Ich fahre mit meinem Vater zu Berlin | Ich fahre mit mein Vater nach Berlin || אני נוסעת עם אבא שלי לברלין =
בוא איתי לרופא! = Komm mit mir zum Arzt! | Komm mit mich zum Arzt! | Komm mit mir zur Arzt! | Kommst mit mir zum Arzt!
אחרי בית הספר אני צריך ללכת הביתה = Nach der Schule muss ich nach Hause gehen | Nach der Schule ich muss nach Hause gehen | Nach der Schule muss ich zu Hause gehen | Nach dem Schule muss ich nach Hause gehen || אחרי בית הספר אני צריכה ללכת הביתה =
ביום שני אני הולך לרופא = Am Montag gehe ich zum Arzt | Am Montag ich gehe zum Arzt | Am Montag gehe ich zur Arzt | Am Montag gehe ich nach Arzt || ביום שני אני הולכת לרופא =
הוא אוסף אותי מהתחנה = Er holt mich vom Bahnhof ab | Er holt mir vom Bahnhof ab | Er holt mich vom Bahnhof | Er abholt mich vom Bahnhof # abholen
היא גרה כבר שנתיים אצל הדודה שלה = Sie wohnt seit zwei Jahren bei ihrer Tante | Sie wohnt seit zwei Jahre bei ihrer Tante | Sie wohnt seit zwei Jahren bei ihre Tante | Sie wohnt seit zwei Jahren zu ihrer Tante
מתי את חוזרת מהעבודה? = Wann kommst du von der Arbeit? | Wann kommst du von die Arbeit? | Wann kommst du zur Arbeit? | Wann du kommst von der Arbeit?
אתה יכול לבוא אלינו? = Kannst du zu uns kommen? | Kannst du nach uns kommen? | Kannst du zu wir kommen? | Kannst du bei uns kommen?
בוא איתי, בבקשה! = Kommen Sie bitte mit mir! | Kommen Sie bitte mit mich! | Komm Sie bitte mit mir! | Kommen Sie bitte mit ich! # Sie
הכלב משחק עם הכדור שלו = Der Hund spielt mit seinem Ball | Der Hund spielt mit seinen Ball | Der Hund spielt mit sein Ball | Der Hund spielt mit ihrem Ball
אחרי האוכל אני עוזר לאמא שלי = Nach dem Essen helfe ich meiner Mutter | Nach dem Essen helfe ich meine Mutter | Nach dem Essen ich helfe meiner Mutter | Nach das Essen helfe ich meiner Mutter || אחרי האוכל אני עוזרת לאמא שלי =
בערב אנחנו נשארים בבית = Am Abend bleiben wir zu Hause | Am Abend bleiben wir nach Hause | Am Abend wir bleiben zu Hause | Im Abend bleiben wir zu Hause || בערב אנחנו נשארות בבית =
יש לך מכתב מהבנק = Du hast einen Brief von der Bank | Du hast einen Brief von die Bank | Du hast ein Brief von der Bank | Du hast einen Brief zur Bank
היא נוסעת לעבודה ברכבת = Sie fährt mit dem Zug zur Arbeit | Sie fährt mit dem Zug zum Arbeit | Sie fährt mit den Zug zur Arbeit | Sie fährt mit dem Zug nach Arbeit
`,
});

// -----------------------------------------------------------------------------
// 17. de-accusative-preps
// -----------------------------------------------------------------------------
deLevel({
  id: "de-accusative-preps",
  hebrew: "מילות יחס עם אקוזטיב: für, ohne, durch",
  german: "Präpositionen mit Akkusativ",
  words: `
// --- für ---
בשבילך = für dich | für dir | für du | für dein
בשבילי = für mich | für mir | für ich | für mein
בשביל אבא שלי = für meinen Vater | für meinem Vater | für mein Vater | für meiner Vater
בשביל הילדים = für die Kinder | für den Kindern | für die Kindern | mit den Kindern
זה בשבילכם = Das ist für euch | Das ist für ihr | Das ist für euer | Das ist für uns
המתנה בשבילה = Das Geschenk ist für sie | Das Geschenk ist für ihr | Das Geschenk ist für ihn | Das Geschenk sind für sie
אני קונה מתנה בשביל אחי = Ich kaufe ein Geschenk für meinen Bruder | Ich kaufe ein Geschenk für meinem Bruder | Ich kaufe ein Geschenk für mein Bruder | Ich kaufe einen Geschenk für meinen Bruder
אני מבשל בשביל החברים שלי = Ich koche für meine Freunde | Ich koche für meinen Freunden | Ich koche für meinen Freunde | Ich koche mit meinen Freunden || אני מבשלת בשביל החברים שלי =
תודה על העזרה = Danke für die Hilfe | Danke für der Hilfe | Danke mit der Hilfe | Danke für dem Hilfe
תודה על הכול = Danke für alles | Danke für alle | Danke um alles | Danke mit alles
אני נוסע לברלין לשבוע = Ich fahre für eine Woche nach Berlin | Ich fahre für einer Woche nach Berlin | Ich fahre für ein Woche nach Berlin | Ich fahre seit einer Woche nach Berlin || אני נוסעת לברלין לשבוע =
לתמיד = für immer | seit immer | bis immer | um immer
בשביל מי זה? = Für wen ist das? | Für wem ist das? | Für wer ist das? | Für wen sind das?
// --- ohne ---
קפה בלי חלב = Kaffee ohne Milch | Kaffee mit Milch | Kaffee für Milch | Kaffee ohne Milche
בלי בעיות = ohne Probleme | ohne Problemen | mit Problemen | ohne Problems
בלי אמא שלי = ohne meine Mutter | ohne meiner Mutter | ohne mein Mutter | mit meine Mutter
אני לא הולך בלעדייך = Ich gehe nicht ohne dich | Ich gehe nicht ohne dir | Ich gehe nicht ohne du | Ich gehe nicht ohne dein || אני לא הולכת בלעדייך =
הוא יוצא בלי המעיל שלו = Er geht ohne seinen Mantel | Er geht ohne seinem Mantel | Er geht ohne sein Mantel | Er geht ohne ihren Mantel
הם באים בלי הילדים = Sie kommen ohne die Kinder | Sie kommen ohne den Kindern | Sie kommen ohne der Kinder | Sie kommen mit die Kinder
הוא קורא בלי משקפיים = Er liest ohne Brille | Er liest mit Brille | Er liest für Brille | Er liest ohne Brillen
הוא הולך בלי מילה = Er geht ohne ein Wort | Er geht ohne einem Wort | Er geht ohne einen Wort | Er geht mit ein Wort
אני עושה את זה בשבילך = Ich mache das für dich | Ich mache das für dir | Ich mache das für du | Ich mache das für dein
אני אף פעם לא יוצא בלי המטרייה שלי = Ich gehe nie ohne meinen Schirm | Ich gehe nie ohne meinem Schirm | Ich gehe nie ohne mein Schirm | Ich gehe nie mit meinem Schirm || אני אף פעם לא יוצאת בלי המטרייה שלי =
// --- mit (Dativ) oder ohne (Akkusativ)? ---
אני הולך עם הכלב = Ich gehe mit dem Hund | Ich gehe mit den Hund | Ich gehe mit der Hund | Ich gehe ohne den Hund || אני הולכת עם הכלב =
אני הולך בלי הכלב = Ich gehe ohne den Hund | Ich gehe ohne dem Hund | Ich gehe ohne der Hund | Ich gehe mit dem Hund || אני הולכת בלי הכלב =
אני מבשל עם החברים שלי = Ich koche mit meinen Freunden | Ich koche mit meine Freunde | Ich koche mit meinen Freunde | Ich koche für meine Freunde || אני מבשלת עם החברים שלי =
אני נותן לה מתנה = Ich gebe ihr ein Geschenk | Ich gebe sie ein Geschenk | Ich gebe ihm ein Geschenk | Ich gebe ihr einen Geschenk || אני נותנת לה מתנה =
// --- durch ---
דרך הפארק = durch den Park | durch dem Park | durch der Park | durch das Park
אנחנו הולכים דרך העיר = Wir gehen durch die Stadt | Wir gehen durch der Stadt | Wir gehen durch den Stadt | Wir gehen durch dem Stadt || אנחנו הולכות דרך העיר =
הוא נוסע דרך היער = Er fährt durch den Wald | Er fährt durch dem Wald | Er fährt durch der Wald | Er fährt durch das Wald
הוא נוסע דרך שוויץ לאיטליה = Er fährt durch die Schweiz nach Italien | Er fährt durch der Schweiz nach Italien | Er fährt durch die Schweiz zu Italien | Er fährt durch Schweiz nach Italien
הם טסים מסביב לעולם = Sie fliegen um die Welt | Sie fliegen um der Welt | Sie fliegen um den Welt | Sie fliegen durch der Welt
הוא נכנס דרך הדלת = Er kommt durch die Tür | Er kommt durch der Tür | Er kommt durch den Tür | Er kommt durch dem Tür
היא מסתכלת דרך החלון = Sie sieht durch das Fenster | Sie sieht durch dem Fenster | Sie sieht durch den Fenster | Sie sieht durch der Fenster
אני הולך דרך הפארק לבית הספר = Ich gehe durch den Park zur Schule | Ich gehe durch dem Park zur Schule | Ich gehe durch den Park zum Schule | Ich gehe durch den Park zu Schule || אני הולכת דרך הפארק לבית הספר =
// --- gegen ---
ישראל משחקת נגד גרמניה = Israel spielt gegen Deutschland | Israel spielt mit Deutschland | Israel spielt für Deutschland | Israel spielt gegen Deutschlands
אני משחק נגד אחי = Ich spiele gegen meinen Bruder | Ich spiele gegen meinem Bruder | Ich spiele gegen mein Bruder | Ich spiele mit meinem Bruder || אני משחקת נגד אחי =
אני נגד הרעיון = Ich bin gegen die Idee | Ich bin gegen der Idee | Ich bin gegen den Idee | Ich bin für die Idee
אני לא נגדך = Ich bin nicht gegen dich | Ich bin nicht gegen dir | Ich bin nicht gegen du | Ich bin nicht gegen dein
נגד מי אתם משחקים? = Gegen wen spielt ihr? | Gegen wem spielt ihr? | Gegen wer spielt ihr? | Gegen wen spielst ihr?
הוא מגיע בסביבות שמונה = Er kommt gegen acht Uhr | Er kommt gegen acht Uhren | Er kommt für acht Uhr | Er kommt seit acht Uhr
// --- um (מסביב ל) ---
הכלב רץ מסביב לעץ = Der Hund läuft um den Baum | Der Hund läuft um dem Baum | Der Hund läuft um der Baum | Der Hund lauft um den Baum
אנחנו יושבים מסביב לשולחן = Wir sitzen um den Tisch | Wir sitzen um dem Tisch | Wir sitzen um der Tisch | Wir sitzen um das Tisch || אנחנו יושבות מסביב לשולחן =
// --- bis ---
עד מחר = bis morgen | bis gestern | seit morgen | gegen morgen
עד יום שישי = bis Freitag | seit Freitag | um Freitag | am Freitag
עד מאי = bis Mai | seit Mai | im Mai | um Mai
מאז מאי = seit Mai | bis Mai | im Mai | für Mai
אני עובד עד חמש = Ich arbeite bis fünf | Ich arbeite seit fünf | Ich arbeite um fünf | Ich arbeite bis fünften || אני עובדת עד חמש =
מתשע עד חמש = von neun bis fünf | von neun um fünf | aus neun bis fünf | seit neun bis fünf
מיום שני עד יום שישי = von Montag bis Freitag | seit Montag bis Freitag | von Montag um Freitag | aus Montag bis Freitag
השיעור נמשך עד שלוש = Der Unterricht dauert bis drei | Der Unterricht dauert seit drei | Der Unterricht dauert um drei | Der Unterricht dauert durch drei
הוא נוסע עד ברלין = Er fährt bis Berlin | Er fährt seit Berlin | Er fährt um Berlin | Er fährt durch Berlin
עד מתי אתה עובד? = Bis wann arbeitest du? | Seit wann arbeitest du? | Bis wenn arbeitest du? | Bis wann arbeitet du?
// --- entlang (after the noun) ---
לאורך הנהר = den Fluss entlang | der Fluss entlang | das Fluss entlang | den Fluss entlangen
לאורך החוף = den Strand entlang | der Strand entlang | das Strand entlang | entlang den Strand
אנחנו הולכים לאורך הרחוב = Wir gehen die Straße entlang | Wir gehen entlang die Straße | Wir gehen den Straße entlang | Wir gehen die Straße entlangen || אנחנו הולכות לאורך הרחוב =
`,
  b: `
אנחנו צריכים ללכת דרך העיר = Wir müssen durch die Stadt gehen | Wir müssen durch der Stadt gehen | Wir müssen durch die Stadt gehst | Wir müssen gehen durch die Stadt || אנחנו צריכות ללכת דרך העיר =
בוא בלי הכלב שלך! = Komm ohne deinen Hund! | Komm ohne deinem Hund! | Komm ohne dein Hund! | Kommst ohne deinen Hund!
ביום שני אני עובד עד שש = Am Montag arbeite ich bis sechs | Am Montag ich arbeite bis sechs | Am Montag arbeite ich seit sechs | Am Montag arbeite ich um sechs || ביום שני אני עובדת עד שש =
יש לי מתנה בשבילך = Ich habe ein Geschenk für dich | Ich habe ein Geschenk für dir | Ich habe einen Geschenk für dich | Ich habe ein Geschenk mit dir
הוא משחק עם אחיו נגד אבא שלו = Er spielt mit seinem Bruder gegen seinen Vater | Er spielt mit seinen Bruder gegen seinem Vater | Er spielt mit seinem Bruder gegen seinem Vater | Er spielt mit seinem Bruder gegen sein Vater
אני מודה לך על המתנה = Ich danke dir für das Geschenk | Ich danke dich für das Geschenk | Ich danke dir für dem Geschenk | Ich danke dir mit dem Geschenk
אנחנו לא יכולים לשחק בלעדיו = Wir können nicht ohne ihn spielen | Wir können nicht ohne ihm spielen | Wir können nicht ohne er spielen | Wir kann nicht ohne ihn spielen || אנחנו לא יכולות לשחק בלעדיו =
רוץ מסביב לפארק! = Lauf um den Park! | Lauf um dem Park! | Läuf um den Park! | Lauf um der Park!
הרכבת נוסעת מברלין עד מינכן = Der Zug fährt von Berlin bis München | Der Zug fährt nach Berlin bis München | Der Zug fährt von Berlin seit München | Der Zug fährt von Berlin um München
הוא לומד בשביל המבחן = Er lernt für die Prüfung | Er lernt für der Prüfung | Er lernt für den Prüfung | Er lernt mit der Prüfung
המעיל בשביל אחי = Der Mantel ist für meinen Bruder | Der Mantel ist für meinem Bruder | Der Mantel ist für mein Bruder | Der Mantel ist zu meinem Bruder
בבוקר אני רץ לאורך הנהר = Am Morgen laufe ich den Fluss entlang | Am Morgen laufe ich der Fluss entlang | Am Morgen ich laufe den Fluss entlang | Am Morgen läufe ich den Fluss entlang || בבוקר אני רצה לאורך הנהר =
אני לא יכול לחיות בלי מוזיקה = Ich kann ohne Musik nicht leben | Ich kann ohne Musik nicht lebe | Ich kann mit Musik nicht leben | Ich können ohne Musik nicht leben || אני לא יכולה לחיות בלי מוזיקה =
לך עם אבא שלך לבנק! = Geh mit deinem Vater zur Bank! | Geh mit deinen Vater zur Bank! | Geh mit deinem Vater zum Bank! | Geh für deinen Vater zur Bank!
`,
});

// -----------------------------------------------------------------------------
// 18. de-two-way-preps
// -----------------------------------------------------------------------------
deLevel({
  id: "de-two-way-preps",
  hebrew: "איפה? לאן? in, an, auf",
  german: "Wechselpräpositionen: Wo? Wohin?",
  words: `
// --- in: Wo? (im) / Wohin? (ins, in den, in die) ---
אני בחדר = Ich bin im Zimmer | Ich bin ins Zimmer | Ich bin in Zimmer | Ich bin in das Zimmer
אני הולך לחדר = Ich gehe ins Zimmer | Ich gehe im Zimmer | Ich gehe in Zimmer | Ich gehe in dem Zimmer || אני הולכת לחדר =
הספר בתיק = Das Buch ist in der Tasche | Das Buch ist in die Tasche | Das Buch ist im Tasche | Das Buch ist in den Tasche
היא שמה את הספר בתיק = Sie legt das Buch in die Tasche | Sie legt das Buch in der Tasche | Sie legt das Buch im Tasche | Sie legt das Buch in den Tasche # legen
אנחנו בפארק = Wir sind im Park | Wir sind in den Park | Wir sind ins Park | Wir sind in Park
אנחנו הולכים לפארק = Wir gehen in den Park | Wir gehen im Park | Wir gehen in dem Park | Wir gehen ins Park || אנחנו הולכות לפארק =
הם בעיר = Sie sind in der Stadt | Sie sind in die Stadt | Sie sind im Stadt | Sie sind in den Stadt
הם נוסעים לעיר = Sie fahren in die Stadt | Sie fahren in der Stadt | Sie fahren ins Stadt | Sie fahren im Stadt
הוא בבית הספר = Er ist in der Schule | Er ist in die Schule | Er ist im Schule | Er ist zur Schule
אני בקולנוע = Ich bin im Kino | Ich bin ins Kino | Ich bin in Kino | Ich bin in den Kino
אני הולך לקולנוע = Ich gehe ins Kino | Ich gehe im Kino | Ich gehe in Kino | Ich gehe in der Kino || אני הולכת לקולנוע =
הכלב רץ בגינה = Der Hund läuft im Garten | Der Hund läuft in den Garten | Der Hund läuft ins Garten | Der Hund läuft in der Garten
הכלב רץ לגינה = Der Hund läuft in den Garten | Der Hund läuft im Garten | Der Hund läuft ins Garten | Der Hund läuft in dem Garten
הילדים קופצים למים = Die Kinder springen ins Wasser | Die Kinder springen im Wasser | Die Kinder springen in Wasser | Die Kinder springen in den Wasser
הילדים שוחים בבריכה = Die Kinder schwimmen im Schwimmbad | Die Kinder schwimmen ins Schwimmbad | Die Kinder schwimmen in Schwimmbad | Die Kinder schwimmen in der Schwimmbad
התינוק ישן במיטה = Das Baby schläft im Bett | Das Baby schläft ins Bett | Das Baby schläft in Bett | Das Baby schläft in den Bett
לך למיטה! = Geh ins Bett! | Geh im Bett! | Geh in Bett! | Geh in den Bett!
אנחנו גרים בשוויץ = Wir wohnen in der Schweiz | Wir wohnen in die Schweiz | Wir wohnen im Schweiz | Wir wohnen in Schweiz || אנחנו גרות בשוויץ =
אנחנו נוסעים לשוויץ = Wir fahren in die Schweiz | Wir fahren in der Schweiz | Wir fahren nach die Schweiz | Wir fahren nach der Schweiz || אנחנו נוסעות לשוויץ =
לאן הוא נוסע? = Wohin fährt er? | Wo fährt er? | Woher fährt er? | Wohin fahrt er?
// --- auf ---
הספר על השולחן = Das Buch liegt auf dem Tisch | Das Buch liegt auf den Tisch | Das Buch liegt auf das Tisch | Das Buch liegt über dem Tisch
אני שם את הספר על השולחן = Ich lege das Buch auf den Tisch | Ich lege das Buch auf dem Tisch | Ich lege das Buch auf der Tisch | Ich liege das Buch auf den Tisch # legen || אני שמה את הספר על השולחן =
החתולה שוכבת על הספה = Die Katze liegt auf dem Sofa | Die Katze liegt auf das Sofa | Die Katze liegt auf den Sofa | Die Katze legt auf dem Sofa
הילד עולה על הכיסא = Das Kind steigt auf den Stuhl | Das Kind steigt auf dem Stuhl | Das Kind steigt auf der Stuhl | Das Kind steigt auf das Stuhl
אנחנו יושבים על הדשא = Wir sitzen auf dem Rasen | Wir sitzen auf den Rasen | Wir sitzen auf der Rasen | Wir setzen auf dem Rasen || אנחנו יושבות על הדשא =
אנחנו בשוק = Wir sind auf dem Markt | Wir sind auf den Markt | Wir sind in den Markt | Wir sind auf der Markt
// --- an, am, ans ---
התמונה על הקיר = Das Bild hängt an der Wand | Das Bild hängt auf der Wand | Das Bild hängt an die Wand | Das Bild hängt an dem Wand
אני תולה את התמונה על הקיר = Ich hänge das Bild an die Wand | Ich hänge das Bild an der Wand | Ich hänge das Bild auf die Wand | Ich hänge das Bild an den Wand
אנחנו על שפת הים = Wir sind am Meer | Wir sind ans Meer | Wir sind an das Meer | Wir sind auf dem Meer
בקיץ אנחנו נוסעים לים = Im Sommer fahren wir ans Meer | Im Sommer fahren wir am Meer | Im Sommer fahren wir an dem Meer | Im Sommer fahren wir nach Meer || בקיץ אנחנו נוסעות לים =
הוא יושב ליד השולחן = Er sitzt am Tisch | Er sitzt an den Tisch | Er sitzt ans Tisch | Er sitzt auf dem Tisch
היא עומדת ליד החלון = Sie steht am Fenster | Sie steht ans Fenster | Sie steht an die Fenster | Sie stellt am Fenster
היא מעמידה את הפרחים ליד החלון = Sie stellt die Blumen ans Fenster | Sie stellt die Blumen am Fenster | Sie stellt die Blumen an dem Fenster | Sie stellt die Blumen an den Fenster
// --- über, unter ---
המנורה מעל השולחן = Die Lampe hängt über dem Tisch | Die Lampe hängt über den Tisch | Die Lampe hängt auf dem Tisch | Die Lampe hängt unter dem Tisch
אני תולה את המנורה מעל השולחן = Ich hänge die Lampe über den Tisch | Ich hänge die Lampe über dem Tisch | Ich hänge die Lampe über der Tisch | Ich hänge die Lampe auf den Tisch
התמונה תלויה מעל המיטה = Das Bild hängt über dem Bett | Das Bild hängt über das Bett | Das Bild hängt auf dem Bett | Das Bild hängen über dem Bett
הכלב שוכב מתחת למיטה = Der Hund liegt unter dem Bett | Der Hund liegt unter das Bett | Der Hund liegt unter den Bett | Der Hund liegt über dem Bett
אני שם את הנעליים מתחת למיטה = Ich stelle die Schuhe unter das Bett | Ich stelle die Schuhe unter dem Bett | Ich stelle die Schuhe unter den Bett | Ich stehe die Schuhe unter das Bett # stellen || אני שמה את הנעליים מתחת למיטה =
// --- vor, hinter, neben, zwischen ---
המכונית עומדת לפני הבית = Das Auto steht vor dem Haus | Das Auto steht vor das Haus | Das Auto steht vor den Haus | Das Auto steht hinter dem Haus
הגינה מאחורי הבית = Der Garten ist hinter dem Haus | Der Garten ist hinter das Haus | Der Garten ist hinter den Haus | Der Garten ist vor dem Haus
הכיסא עומד לפני הדלת = Der Stuhl steht vor der Tür | Der Stuhl steht vor die Tür | Der Stuhl steht vor den Tür | Der Stuhl stellt vor der Tür
הוא מעמיד את הכיסא לפני הדלת = Er stellt den Stuhl vor die Tür | Er stellt den Stuhl vor der Tür | Er stellt den Stuhl vor den Tür | Er steht den Stuhl vor die Tür
הבנק ליד התחנה = Die Bank ist neben dem Bahnhof | Die Bank ist neben den Bahnhof | Die Bank ist neben der Bahnhof | Die Bank ist hinter dem Bahnhof
אני יושב ליד אנה = Ich sitze neben Anna | Ich sitze nach Anna | Ich sitze an Anna | Ich sitze zu Anna || אני יושבת ליד אנה =
הכוס עומדת ליד הצלחת = Das Glas steht neben dem Teller | Das Glas steht neben den Teller | Das Glas steht neben das Teller | Das Glas stellt neben dem Teller
הוא מעמיד את הכוס ליד הצלחת = Er stellt das Glas neben den Teller | Er stellt das Glas neben dem Teller | Er stellt das Glas neben der Teller | Er steht das Glas neben den Teller
הבית בין הבנק לפארק = Das Haus ist zwischen der Bank und dem Park | Das Haus ist zwischen die Bank und den Park | Das Haus ist zwischen der Bank und den Park | Das Haus ist zwischen dem Bank und dem Park
אני מעמיד את התיק בין הכיסאות = Ich stelle die Tasche zwischen die Stühle | Ich stelle die Tasche zwischen den Stühlen | Ich stelle die Tasche zwischen der Stühle | Ich stehe die Tasche zwischen die Stühle || אני מעמידה את התיק בין הכיסאות =
// --- stellen / stehen, hängen ---
אני מעמיד את הבקבוק על השולחן = Ich stelle die Flasche auf den Tisch | Ich stelle die Flasche auf dem Tisch | Ich stelle die Flasche auf der Tisch | Ich stehe die Flasche auf den Tisch # stellen || אני מעמידה את הבקבוק על השולחן =
הבקבוק עומד על השולחן = Die Flasche steht auf dem Tisch | Die Flasche steht auf den Tisch | Die Flasche steht auf der Tisch | Die Flasche stellt auf dem Tisch # stehen
החלב במקרר = Die Milch ist im Kühlschrank | Die Milch ist in den Kühlschrank | Die Milch ist ins Kühlschrank | Die Milch ist in der Kühlschrank
שים את החלב במקרר! = Stell die Milch in den Kühlschrank! | Stell die Milch im Kühlschrank! | Stell die Milch ins Kühlschrank! | Steh die Milch in den Kühlschrank!
המעיל תלוי בארון = Der Mantel hängt im Schrank | Der Mantel hängt in den Schrank | Der Mantel hängt in der Schrank | Der Mantel hängen im Schrank
הצלחות בארון = Die Teller stehen im Schrank | Die Teller stehen in den Schrank | Die Teller stellen im Schrank | Die Teller steht im Schrank
המפתח על הרצפה = Der Schlüssel liegt auf dem Boden | Der Schlüssel liegt auf den Boden | Der Schlüssel liegt auf der Boden | Der Schlüssel legt auf dem Boden
`,
  b: `
שים את הספר שלך על השולחן! = Leg dein Buch auf den Tisch! | Leg dein Buch auf dem Tisch! | Lieg dein Buch auf den Tisch! | Leg deinen Buch auf den Tisch!
בערב אני רוצה ללכת לקולנוע = Am Abend will ich ins Kino gehen | Am Abend will ich im Kino gehen | Am Abend ich will ins Kino gehen | Am Abend will ich ins Kino gehe
אנחנו יכולים לשבת בגינה = Wir können im Garten sitzen | Wir können in den Garten sitzen | Wir können im Garten sitzt | Wir können im Garten setzen || אנחנו יכולות לשבת בגינה =
אחרי האוכל הוא הולך לגינה = Nach dem Essen geht er in den Garten | Nach dem Essen geht er im Garten | Nach dem Essen er geht in den Garten | Nach das Essen geht er in den Garten
תלי את המעיל שלך בארון! = Häng deinen Mantel in den Schrank! | Häng deinen Mantel im Schrank! | Häng deinen Mantel in dem Schrank! | Häng dein Mantel in den Schrank!
התיק שלי לא בחדר שלי = Meine Tasche ist nicht in meinem Zimmer | Meine Tasche ist nicht in mein Zimmer | Meine Tasche ist nicht in meinen Zimmer | Meine Tasche ist kein in meinem Zimmer
הוא מניח לי מכתב על השולחן = Er legt mir einen Brief auf den Tisch | Er legt mich einen Brief auf den Tisch | Er legt mir einen Brief auf dem Tisch | Er liegt mir einen Brief auf den Tisch
הטלפון שלך מתחת לספה = Dein Handy liegt unter dem Sofa | Dein Handy liegt unter das Sofa | Dein Handy legt unter dem Sofa | Deine Handy liegt unter dem Sofa
בוא איתי לעיר! = Komm mit mir in die Stadt! | Komm mit mir in der Stadt! | Komm mit mich in die Stadt! | Komm mit mir ins Stadt!
בחורף הם נוסעים להרים = Im Winter fahren sie in die Berge | Im Winter fahren sie in den Bergen | Im Winter fahren sie ins Berge | Am Winter fahren sie in die Berge
המתנה בשבילך בארון = Das Geschenk für dich ist im Schrank | Das Geschenk für dir ist im Schrank | Das Geschenk für dich ist in den Schrank | Das Geschenk für dich sind im Schrank
תעמידו את הכיסאות ליד הקיר! = Stellt die Stühle an die Wand! | Stellt die Stühle an der Wand! | Stellt die Stühle an den Wand! | Stell die Stühle an die Wand!
ביום ראשון אני שוכב על הספה = Am Sonntag liege ich auf dem Sofa | Am Sonntag lege ich auf dem Sofa | Am Sonntag liege ich auf das Sofa | Am Sonntag ich liege auf dem Sofa || ביום ראשון אני שוכבת על הספה =
החתולה שלה ישנה מתחת למיטה שלה = Ihre Katze schläft unter ihrem Bett | Ihre Katze schläft unter ihr Bett | Ihre Katze schläft unter ihren Bett | Ihre Katze schläft unter seinem Bett
`,
});

// -----------------------------------------------------------------------------
// 19. de-perfekt-haben
// -----------------------------------------------------------------------------
deLevel({
  id: "de-perfekt-haben",
  hebrew: "עבר (Perfekt) עם haben",
  german: "Das Perfekt mit haben",
  words: `
// --- haben + ge…t ---
שיחקתי = Ich habe gespielt | Ich bin gespielt | Ich habe gespielen | Ich habe spielt
עבדתי = Ich habe gearbeitet | Ich bin gearbeitet | Ich habe gearbeiten | Ich habe arbeitet
קנינו = Wir haben gekauft | Wir sind gekauft | Wir haben gekaufen | Wir habt gekauft
למדת = Du hast gelernt | Du bist gelernt | Du hast gelernen | Du habst gelernt
הוא עשה = Er hat gemacht | Er ist gemacht | Er hat gemachen | Er hast gemacht
הם רקדו = Sie haben getanzt | Sie sind getanzt | Sie haben getanzen | Sie hat getanzt
// --- the participle goes to the END ---
שיחקתי כדורגל = Ich habe Fußball gespielt | Ich habe gespielt Fußball | Ich bin Fußball gespielt | Ich habe Fußball gespielen
קניתי לחם = Ich habe Brot gekauft | Ich habe gekauft Brot | Ich habe Brot gekaufen | Ich bin Brot gekauft
היא עבדה הרבה = Sie hat viel gearbeitet | Sie hat gearbeitet viel | Sie ist viel gearbeitet | Sie hat viel gearbeit
מה עשית? = Was hast du gemacht? | Was hast du machen? | Was bist du gemacht? | Was hast gemacht du?
שאלנו את אבא = Wir haben Papa gefragt | Wir haben gefragt Papa | Wir haben Papa gefragen | Wir sind Papa gefragt
הם גרו בברלין = Sie haben in Berlin gewohnt | Sie sind in Berlin gewohnt | Sie haben in Berlin gewohnen | Sie haben gewohnt in Berlin
הוא חיכה שעה = Er hat eine Stunde gewartet | Er hat eine Stunde gewarten | Er hat gewartet eine Stunde | Er ist eine Stunde gewartet
שמעתם מוזיקה = Ihr habt Musik gehört | Ihr hast Musik gehört | Ihr habt Musik gehören | Ihr seid Musik gehört
בישלתי מרק = Ich habe Suppe gekocht | Ich habe Suppe gekochen | Ich habe gekocht Suppe | Ich bin Suppe gekocht
אמרת את זה? = Hast du das gesagt? | Hast du das gesagen? | Hast du gesagt das? | Bist du das gesagt?
היא צחקה = Sie hat gelacht | Sie hat gelachen | Sie hat gelächt | Sie ist gelacht
שלחתי לך הודעה = Ich habe dir eine Nachricht geschickt | Ich habe dir eine Nachricht geschicken | Ich habe dich eine Nachricht geschickt | Ich habe dir eine Nachricht schickt
הוא בנה בית = Er hat ein Haus gebaut | Er hat ein Haus gebauen | Er hat gebaut ein Haus | Er ist ein Haus gebaut
מי עשה את זה? = Wer hat das gemacht? | Wer hat das gemachen? | Wen hat das gemacht? | Wer ist das gemacht?
// --- irregular: ge…en ---
אכלתי = Ich habe gegessen | Ich habe geesst | Ich habe gegesst | Ich habe geessen
שתינו = Wir haben getrunken | Wir haben getrinkt | Wir haben getrunkt | Wir haben getranken
ראית = Du hast gesehen | Du hast gesieht | Du hast gesiehen | Du hast gesahen
כתבתי מכתב = Ich habe einen Brief geschrieben | Ich habe einen Brief geschreibt | Ich habe einen Brief geschriebt | Ich habe einen Brief geschreiben
היא קראה ספר = Sie hat ein Buch gelesen | Sie hat ein Buch gelest | Sie hat ein Buch geliesen | Sie hat ein Buch gelast
דיברנו גרמנית = Wir haben Deutsch gesprochen | Wir haben Deutsch gesprecht | Wir haben Deutsch gesprachen | Wir haben Deutsch gesprichen
הוא לקח את המפתח = Er hat den Schlüssel genommen | Er hat den Schlüssel genehmt | Er hat den Schlüssel genommt | Er hat den Schlüssel genimmen
נתתי לו את הכדור = Ich habe ihm den Ball gegeben | Ich habe ihm den Ball gegebt | Ich habe ihm den Ball gegiben | Ich habe ihn den Ball gegeben
ישנתי טוב = Ich habe gut geschlafen | Ich habe gut geschlaft | Ich habe gut geschläft | Ich bin gut geschlafen
הם עזרו לנו = Sie haben uns geholfen | Sie haben uns gehelft | Sie haben uns gehilft | Sie haben uns gehalfen
מצאתי את התיק = Ich habe die Tasche gefunden | Ich habe die Tasche gefindet | Ich habe die Tasche gefinden | Ich habe die Tasche gefandt
שתית קפה? = Hast du Kaffee getrunken? | Hast du Kaffee getrinkt? | Hast du getrunken Kaffee? | Bist du Kaffee getrunken?
הוא ראה את הסרט = Er hat den Film gesehen | Er hat der Film gesehen | Er hat den Film gesieht | Er hat den Film sehen
הם שרו שיר = Sie haben ein Lied gesungen | Sie haben ein Lied gesingt | Sie haben ein Lied gesangen | Sie haben ein Lied gesungt
הוא ניצח במשחק = Er hat das Spiel gewonnen | Er hat das Spiel gewinnt | Er hat das Spiel gewonnt | Er hat das Spiel gewannen
ידעתי את זה = Ich habe es gewusst | Ich habe es gewisst | Ich habe es geweißt | Ich habe es gewissen
חשבתי עליך = Ich habe an dich gedacht | Ich habe an dich gedenkt | Ich habe an dir gedacht | Ich habe an dich gedachten
הבאתי עוגה = Ich habe einen Kuchen gebracht | Ich habe einen Kuchen gebringt | Ich habe einen Kuchen gebrungen | Ich habe einen Kuchen gebrachen
הסרט מצא חן בעיניהם = Der Film hat ihnen gefallen | Der Film hat sie gefallen | Der Film hat ihnen gefallt | Der Film hat ihnen gefällt
// --- no ge-: -ieren ---
הוא למד רפואה (באוניברסיטה) = Er hat Medizin studiert | Er hat Medizin gestudiert | Er hat studiert Medizin | Er ist Medizin studiert
דיברתי בטלפון עם אמא = Ich habe mit Mama telefoniert | Ich habe mit Mama getelefoniert | Ich habe mit Mama telefonieren | Ich bin mit Mama telefoniert
הם תיקנו את המכונית = Sie haben das Auto repariert | Sie haben das Auto gerepariert | Sie haben das Auto reparieren | Sie sind das Auto repariert
צילמתי את הים = Ich habe das Meer fotografiert | Ich habe das Meer gefotografiert | Ich habe den Meer fotografiert | Ich habe das Meer fotografieren
// --- no ge-: be-, ver-, er-, ent- … ---
ביקרנו את סבתא = Wir haben Oma besucht | Wir haben Oma gebesucht | Wir haben Oma besuchen | Wir sind Oma besucht
לא הבנתי את זה = Ich habe das nicht verstanden | Ich habe das nicht geverstanden | Ich habe das nicht verstehen | Ich habe das nicht verstandet
קיבלתי מכתב = Ich habe einen Brief bekommen | Ich habe einen Brief gebekommen | Ich habe einen Brief bekommt | Ich habe einen Brief bekamen
היא שכחה את הטלפון = Sie hat das Handy vergessen | Sie hat das Handy gevergessen | Sie hat das Handy vergesst | Sie hat das Handy vergisst
הוא סיפר לי הכול = Er hat mir alles erzählt | Er hat mir alles geerzählt | Er hat mich alles erzählt | Er hat mir alles erzählen
שילמתי על הקפה = Ich habe den Kaffee bezahlt | Ich habe den Kaffee gebezahlt | Ich habe der Kaffee bezahlt | Ich habe den Kaffee bezahlen
הוא הזמין פיצה = Er hat eine Pizza bestellt | Er hat eine Pizza gebestellt | Er hat einen Pizza bestellt | Er hat eine Pizza bestellen
פתחת את הדלת? = Hast du die Tür geöffnet? | Hast du die Tür geöffnen? | Hast du die Tür öffnet? | Bist du die Tür geöffnet?
// --- word order: haben 2nd, participle at the end ---
אתמול ראיתי את אנה = Gestern habe ich Anna gesehen | Gestern ich habe Anna gesehen | Gestern habe ich gesehen Anna | Gestern habe ich Anna sehen
ביום ראשון שיחקנו טניס = Am Sonntag haben wir Tennis gespielt | Am Sonntag wir haben Tennis gespielt | Am Sonntag haben wir gespielt Tennis | Am Sonntag sind wir Tennis gespielt
מה אכלת אתמול? = Was hast du gestern gegessen? | Was hast du gestern geesst? | Was du hast gestern gegessen? | Was bist du gestern gegessen?
לא עשיתי את שיעורי הבית = Ich habe die Hausaufgaben nicht gemacht | Ich habe die Hausaufgaben nicht gemachen | Ich bin die Hausaufgaben nicht gemacht | Ich habe die Hausaufgaben nicht machen
כבר אכלתם? = Habt ihr schon gegessen? | Hast ihr schon gegessen? | Habt ihr schon geessen? | Seid ihr schon gegessen?
הוא קנה לי מתנה = Er hat mir ein Geschenk gekauft | Er hat mich ein Geschenk gekauft | Er hat mir ein Geschenk gekaufen | Er hat mir einen Geschenk gekauft
`,
  b: `
אתמול ראינו סרט בקולנוע = Gestern haben wir im Kino einen Film gesehen | Gestern haben wir ins Kino einen Film gesehen | Gestern wir haben im Kino einen Film gesehen | Gestern haben wir im Kino einen Film gesieht
הוא נתן לאחות שלו את הספר = Er hat seiner Schwester das Buch gegeben | Er hat seine Schwester das Buch gegeben | Er hat seiner Schwester das Buch gegebt | Er hat seiner Schwester gegeben das Buch
קניתי מתנה בשבילך = Ich habe ein Geschenk für dich gekauft | Ich habe ein Geschenk für dir gekauft | Ich habe ein Geschenk für dich gekaufen | Ich bin ein Geschenk für dich gekauft
ביום שני עבדתי עד שש = Am Montag habe ich bis sechs gearbeitet | Am Montag ich habe bis sechs gearbeitet | Am Montag habe ich seit sechs gearbeitet | Am Montag habe ich bis sechs gearbeiten
שמתי את המפתח על השולחן = Ich habe den Schlüssel auf den Tisch gelegt | Ich habe den Schlüssel auf dem Tisch gelegt | Ich habe den Schlüssel auf den Tisch gelegen | Ich habe den Schlüssel auf den Tisch geliegt
היא עזרה לאמא שלה במטבח = Sie hat ihrer Mutter in der Küche geholfen | Sie hat ihre Mutter in der Küche geholfen | Sie hat ihrer Mutter in die Küche geholfen | Sie hat ihrer Mutter in der Küche gehelft
שיחקנו עם הילדים בגינה = Wir haben mit den Kindern im Garten gespielt | Wir haben mit den Kinder im Garten gespielt | Wir haben mit den Kindern in den Garten gespielt | Wir sind mit den Kindern im Garten gespielt
הוא אכל ארוחת בוקר בשבע = Er hat um sieben gefrühstückt | Er hat am sieben gefrühstückt | Er hat um sieben frühstückt | Er ist um sieben gefrühstückt
דיברת עם הרופא? = Hast du mit dem Arzt gesprochen? | Hast du mit den Arzt gesprochen? | Hast du mit dem Arzt gesprecht? | Bist du mit dem Arzt gesprochen?
לא הבנתי אותך = Ich habe dich nicht verstanden | Ich habe dir nicht verstanden | Ich habe dich nicht geverstanden | Ich habe dich verstanden nicht
ההורים שלי קנו מכונית = Meine Eltern haben ein Auto gekauft | Meine Eltern hat ein Auto gekauft | Meine Eltern haben einen Auto gekauft | Mein Eltern haben ein Auto gekauft
מה שתיתם במסיבה? = Was habt ihr auf der Party getrunken? | Was habt ihr auf die Party getrunken? | Was habt ihr auf der Party getrinkt? | Was seid ihr auf der Party getrunken?
תלינו את התמונה על הקיר = Wir haben das Bild an die Wand gehängt | Wir haben das Bild an der Wand gehängt | Wir haben das Bild auf die Wand gehängt | Wir haben das Bild an die Wand gehangen
קיבלתי מכתב מסבתא שלי = Ich habe einen Brief von meiner Oma bekommen | Ich habe einen Brief von meine Oma bekommen | Ich habe einen Brief aus meiner Oma bekommen | Ich habe einen Brief von meiner Oma gebekommen
`,
});

// -----------------------------------------------------------------------------
// 20. Perfekt mit sein
// -----------------------------------------------------------------------------
deLevel({
  id: "de-perfekt-sein",
  hebrew: "עבר עם sein: הלכתי, באתי, נסעתי",
  german: "Perfekt mit sein",
  words: `
// --- sein + Partizip ---
הלכתי = ich bin gegangen | ich habe gegangen | ich bin gegeht | ich bin gegangt # gehen
באת = du bist gekommen | du hast gekommen | du bist gekommt | du bist kommen # kommen
הוא נסע = er ist gefahren | er hat gefahren | er ist gefahrt | er ist gefährt # fahren
היא טסה = sie ist geflogen | sie hat geflogen | sie ist gefliegt | sie ist geflogt # fliegen
נשארנו = wir sind geblieben | wir haben geblieben | wir sind gebleibt | wir sind gebliebt # bleiben
הם רצו הביתה = Sie sind nach Hause gelaufen | Sie haben nach Hause gelaufen | Sie sind nach Hause geläuft | Sie sind nach Hause gelauft # laufen
נסעתם = ihr seid gefahren | ihr habt gefahren | ihr seid gefahrt | ihr sind gefahren # fahren
הגעתי = ich bin angekommen | ich habe angekommen | ich bin geankommen | ich bin angekommt # ankommen
קמתי = ich bin aufgestanden | ich habe aufgestanden | ich bin geaufstanden | ich bin aufgesteht # aufstehen
נרדמת = du bist eingeschlafen | du hast eingeschlafen | du bist geeinschlafen | du bist eingeschlaft # einschlafen
הוא התעורר = er ist aufgewacht | er hat aufgewacht | er ist geaufwacht | er ist aufgewachen # aufwachen
היא נפלה = sie ist gefallen | sie hat gefallen | sie ist gefallt | sie ist gefällt # fallen
עברנו דירה = wir sind umgezogen | wir haben umgezogen | wir sind geumzogen | wir sind umgezieht # umziehen
מה קרה? = Was ist passiert? | Was hat passiert? | Was ist gepassiert? | Was ist passieren? # passieren
איפה הייתם? = Wo seid ihr gewesen? | Wo habt ihr gewesen? | Wo seid ihr gewest? | Wo seid ihr geseid? # sein
הוא נהיה מורה = Er ist Lehrer geworden | Er hat Lehrer geworden | Er ist Lehrer gewerdet | Er ist Lehrer gewordet # werden
הילד גדל = Das Kind ist gewachsen | Das Kind hat gewachsen | Das Kind ist gewachst | Das Kind ist gewächst # wachsen, Perfekt
// --- sentences with sein ---
אתמול הלכתי לבית הספר = Gestern bin ich zur Schule gegangen | Gestern habe ich zur Schule gegangen | Gestern ich bin zur Schule gegangen | Gestern bin ich zur Schule gegeht
נשארתי בבית = Ich bin zu Hause geblieben | Ich habe zu Hause geblieben | Ich bin zu Hause gebleibt | Ich bin zu Hause bleiben
טסנו לישראל = Wir sind nach Israel geflogen | Wir haben nach Israel geflogen | Wir sind nach Israel gefliegt | Wir sind nach Israel fliegen
הם באו מאוחר = Sie sind spät gekommen | Sie haben spät gekommen | Sie sind spät gekommt | Sie sind spät kommen
מתי קמת? = Wann bist du aufgestanden? | Wann hast du aufgestanden? | Wann bist du aufgestehen? | Wann du bist aufgestanden?
לאן הלכתם? = Wohin seid ihr gegangen? | Wohin habt ihr gegangen? | Wohin seid ihr gegangt? | Wohin ihr seid gegangen?
הוא נשאר אצלנו = Er ist bei uns geblieben | Er hat bei uns geblieben | Er ist bei uns gebleibt | Er ist bei uns bleiben
היא עברה לווינה = Sie ist nach Wien umgezogen | Sie hat nach Wien umgezogen | Sie ist nach Wien geumzogen | Sie ist nach Wien umgezieht
הרכבת יצאה = Der Zug ist abgefahren | Der Zug hat abgefahren | Der Zug ist geabfahren | Der Zug ist abgefahrt # abfahren
עלינו לאוטובוס = Wir sind in den Bus eingestiegen | Wir haben in den Bus eingestiegen | Wir sind in den Bus geeinstiegen | Wir sind in den Bus eingesteigt
ירדתי מהרכבת = Ich bin aus dem Zug ausgestiegen | Ich habe aus dem Zug ausgestiegen | Ich bin aus dem Zug ausgesteigt | Ich bin aus dem Zug geausstiegen
היא גדלה בברלין = Sie ist in Berlin aufgewachsen | Sie hat in Berlin aufgewachsen | Sie ist in Berlin aufgewachst | Sie ist in Berlin geaufwachsen # aufwachsen
קרה משהו? = Ist etwas passiert? | Hat etwas passiert? | Ist etwas gepassiert? | Ist passiert etwas?
לא באתי = Ich bin nicht gekommen | Ich habe nicht gekommen | Ich bin gekommen nicht | Ich nicht bin gekommen
נרדמתי מוקדם = Ich bin früh eingeschlafen | Ich habe früh eingeschlafen | Ich bin früh geeinschlafen | Ich bin früh einschlafen
הם הגיעו בשמונה = Sie sind um acht angekommen | Sie haben um acht angekommen | Sie sind um acht geankommen | Sie sind am acht angekommen
// --- separable verbs: the participle ---
עשיתי קניות = Ich habe eingekauft | Ich bin eingekauft | Ich habe geeinkauft | Ich habe einkaufen # einkaufen
התקשרת אליי? = Hast du mich angerufen? | Bist du mich angerufen? | Hast du mich geanrufen? | Hast du mich angeruft? # anrufen
הוא פתח את הדלת = Er hat die Tür aufgemacht | Er ist die Tür aufgemacht | Er hat die Tür geaufmacht | Er hat die Tür aufmachen # aufmachen
היא סגרה את החלון = Sie hat das Fenster zugemacht | Sie ist das Fenster zugemacht | Sie hat das Fenster gezumacht | Sie hat das Fenster zumachen # zumachen
צפינו בטלוויזיה = Wir haben ferngesehen | Wir sind ferngesehen | Wir haben gefernsehen | Wir haben ferngesieht # fernsehen
הזמנתם אותנו = Ihr habt uns eingeladen | Ihr seid uns eingeladen | Ihr habt uns geeinladen | Ihr habt uns eingeladet # einladen
הסרט התחיל = Der Film hat angefangen | Der Film hat geanfangen | Der Film hat angefangt | Der Film hat anfangen # anfangen
הבאתי עוגה = Ich habe einen Kuchen mitgebracht | Ich bin einen Kuchen mitgebracht | Ich habe einen Kuchen gemitbracht | Ich habe einen Kuchen mitgebringt # mitbringen
// --- haben or sein? ---
ישנתי טוב = Ich habe gut geschlafen | Ich bin gut geschlafen | Ich habe gut geschlaft | Ich habe gut geschläft
הוא נסע לברלין = Er ist nach Berlin gefahren | Er hat nach Berlin gefahren | Er ist nach Berlin gefährt | Er ist nach Berlin fahren
הוא נהג במכונית = Er hat das Auto gefahren | Er ist das Auto gefahren | Er hat das Auto gefährt | Er hat das Auto fahren # das Auto fahren
אכלנו ושתינו = Wir haben gegessen und getrunken | Wir sind gegessen und getrunken | Wir haben gegessen und getrinkt | Wir haben geesst und getrunken
היא באה ואכלה = Sie ist gekommen und hat gegessen | Sie hat gekommen und hat gegessen | Sie ist gekommen und ist gegessen | Sie ist gekommen und hat geesst
קמתי ועשיתי קניות = Ich bin aufgestanden und habe eingekauft | Ich habe aufgestanden und habe eingekauft | Ich bin aufgestanden und bin eingekauft | Ich bin aufgestanden und habe geeinkauft
שיחקנו כדורגל = Wir haben Fußball gespielt | Wir sind Fußball gespielt | Wir haben Fußball spielt | Wir haben Fußball gespielen
הם הלכו לקולנוע = Sie sind ins Kino gegangen | Sie haben ins Kino gegangen | Sie sind im Kino gegangen | Sie sind ins Kino gegeht
ביקרת את סבתא? = Hast du Oma besucht? | Bist du Oma besucht? | Hast du Oma gebesucht? | Hast du Oma besuchen?
טסתם לגרמניה? = Seid ihr nach Deutschland geflogen? | Habt ihr nach Deutschland geflogen? | Seid ihr nach Deutschland gefliegt? | Seid ihr nach Deutschland fliegen?
הוא התעורר מוקדם = Er ist früh aufgewacht | Er hat früh aufgewacht | Er ist früh geaufwacht | Er ist früh aufwachen
הוא בא הביתה מאוחר = Er ist spät nach Hause gekommen | Er hat spät nach Hause gekommen | Er ist spät nach Hause gekommt | Er ist spät nach Hause kommen
מה קרה אתמול? = Was ist gestern passiert? | Was hat gestern passiert? | Was ist gestern gepassiert? | Was gestern ist passiert?
היא נסעה לעבודה באופניים = Sie ist mit dem Fahrrad zur Arbeit gefahren | Sie hat mit dem Fahrrad zur Arbeit gefahren | Sie ist mit dem Fahrrad zur Arbeit gefahrt | Sie ist mit dem Fahrrad zur Arbeit fahren
הם התקשרו ובאו = Sie haben angerufen und sind gekommen | Sie sind angerufen und sind gekommen | Sie haben angerufen und haben gekommen | Sie haben geanrufen und sind gekommen
נכנסנו לבית = Wir sind ins Haus gegangen | Wir haben ins Haus gegangen | Wir sind im Haus gegangen | Wir sind ins Haus gegeht
כמה זמן נשארת שם? = Wie lange bist du dort geblieben? | Wie lange hast du dort geblieben? | Wie lange bist du dort gebleibt? | Wie lange du bist dort geblieben?
`,
  b: `
הוא הלך לרופא = Er ist zum Arzt gegangen | Er hat zum Arzt gegangen | Er ist zur Arzt gegangen | Er ist zum Arzt gegeht
אחרי בית הספר הלכתי הביתה = Nach der Schule bin ich nach Hause gegangen | Nach der Schule ich bin nach Hause gegangen | Nach der Schule habe ich nach Hause gegangen | Nach dem Schule bin ich nach Hause gegangen
נסענו עם ההורים שלנו לים = Wir sind mit unseren Eltern ans Meer gefahren | Wir haben mit unseren Eltern ans Meer gefahren | Wir sind mit unsere Eltern ans Meer gefahren | Wir sind mit unseren Eltern am Meer gefahren
היא הלכה לחדר שלה = Sie ist in ihr Zimmer gegangen | Sie ist in ihrem Zimmer gegangen | Sie hat in ihr Zimmer gegangen | Sie ist in sein Zimmer gegangen
שכחתי את המפתח שלי = Ich habe meinen Schlüssel vergessen | Ich bin meinen Schlüssel vergessen | Ich habe mein Schlüssel vergessen | Ich habe meinen Schlüssel vergesst
אמא שלי באה אליי = Meine Mutter ist zu mir gekommen | Meine Mutter hat zu mir gekommen | Meine Mutter ist zu mich gekommen | Mein Mutter ist zu mir gekommen
למה לא באת למסיבה? = Warum bist du nicht zur Party gekommen? | Warum hast du nicht zur Party gekommen? | Warum bist du nicht zum Party gekommen? | Warum du bist nicht zur Party gekommen?
הוא נסע באוטובוס לעבודה = Er ist mit dem Bus zur Arbeit gefahren | Er hat mit dem Bus zur Arbeit gefahren | Er ist mit den Bus zur Arbeit gefahren | Er ist mit dem Bus zur Arbeit gefährt
עזרתי לחבר שלי = Ich habe meinem Freund geholfen | Ich bin meinem Freund geholfen | Ich habe meinen Freund geholfen | Ich habe meinem Freund gehelft
בקיץ טסנו לגרמניה = Im Sommer sind wir nach Deutschland geflogen | Im Sommer wir sind nach Deutschland geflogen | Im Sommer haben wir nach Deutschland geflogen | Im Sommer sind wir nach Deutschland fliegen
הם נשארו אצל הסבים = Sie sind bei den Großeltern geblieben | Sie haben bei den Großeltern geblieben | Sie sind bei die Großeltern geblieben | Sie sind bei den Großeltern gebleibt
הסרט התחיל בשמונה = Der Film hat um acht angefangen | Der Film hat um acht geanfangen | Der Film hat am acht angefangen | Der Film hat um acht anfangen
מה קרה לך? = Was ist dir passiert? | Was hat dir passiert? | Was ist dich passiert? | Was ist dir gepassiert?
הכדור נפל מתחת לשולחן = Der Ball ist unter den Tisch gefallen | Der Ball hat unter den Tisch gefallen | Der Ball ist unter den Tisch gefallt | Der Ball ist unter der Tisch gefallen
הם עלו לרכבת בברלין = Sie sind in Berlin in den Zug eingestiegen | Sie haben in Berlin in den Zug eingestiegen | Sie sind in Berlin in dem Zug eingestiegen | Sie sind in Berlin in den Zug geeinstiegen
`,
});

// -----------------------------------------------------------------------------
// 21. Reflexive Verben
// -----------------------------------------------------------------------------
deLevel({
  id: "de-reflexive",
  hebrew: "פעלים חוזרים: sich",
  german: "Reflexive Verben: sich",
  words: `
// --- mich, dich, sich, uns, euch ---
אני מתרחץ = ich wasche mich | ich wasche mir | ich wasche sich | ich wasche dich # sich waschen || אני מתרחצת =
אתה מתלבש = du ziehst dich an | du ziehst sich an | du ziehst dir an | du anziehst dich # sich anziehen
הוא מתיישב = er setzt sich | er setzt ihm | er sitzt sich | er setzt mich # sich setzen
היא ממהרת = sie beeilt sich | sie beeilt ihr | sie beeilt mich | sie beeilt sie # sich beeilen
אנחנו שמחים = wir freuen uns | wir freuen sich | wir freuen euch | wir freuen unser # sich freuen || אנחנו שמחות =
אתם זוכרים? = Erinnert ihr euch? | Erinnert ihr sich? | Erinnert ihr uns? | Erinnert euch ihr? # sich erinnern
הם מרגישים טוב = Sie fühlen sich gut | Sie fühlen ihnen gut | Sie fühlen euch gut | Sie fühlt sich gut # sich fühlen
את מרגישה טוב? = Fühlst du dich gut? | Fühlst du sich gut? | Fühlst du dir gut? | Fühlst dich du gut?
הוא מתנצל = Er entschuldigt sich | Er entschuldigt ihn | Er entschuldigt mich | Er entschuldigt sein # sich entschuldigen
אני משתעמם = Ich langweile mich | Ich langweile mir | Ich langweile sich | Ich langweile uns # sich langweilen || אני משתעממת =
את מתקלחת? = Duschst du dich? | Duschst du dir? | Duschst du sich? | Duscht du dich? # sich duschen
אתם מחליפים בגדים = Ihr zieht euch um | Ihr zieht sich um | Ihr zieht uns um | Ihr umzieht euch # sich umziehen
היא מציגה את עצמה = Sie stellt sich vor | Sie stellt ihr vor | Sie vorstellt sich | Sie stellt mich vor # sich vorstellen
הם כועסים = Sie ärgern sich | Sie ärgern ihnen | Sie ärgern uns | Sie ärgert sich # sich ärgern
אנחנו נחים = Wir ruhen uns aus | Wir ruhen sich aus | Wir ausruhen uns | Wir ruhen euch aus # sich ausruhen || אנחנו נחות =
// --- sitzen or sich setzen? ---
הוא יושב = Er sitzt | Er setzt sich | Er sitzt sich | Er setzt # יושב (לא מתיישב)
שב! = Setz dich! | Setz sich! | Setz dir! | Sitz dich!
תמהר! = Beeil dich! | Beeil sich! | Beeil dir! | Beeilt dich!
שבו בבקשה = Bitte setzen Sie sich! | Bitte setzen Sie Ihnen! | Bitte setzen sich Sie! | Bitte setzen Sie mich! # Sie
// --- sich + Präposition ---
אני מתעניין במוזיקה = Ich interessiere mich für Musik | Ich interessiere mich an Musik | Ich interessiere mir für Musik | Ich interessiere für Musik # sich interessieren für || אני מתעניינת במוזיקה =
היא מתעניינת בספורט = Sie interessiert sich für Sport | Sie interessiert sich auf Sport | Sie interessiert ihr für Sport | Sie interessiert sich mit Sport
אני מחכה בקוצר רוח לחופש = Ich freue mich auf die Ferien | Ich freue mich über die Ferien | Ich freue mir auf die Ferien | Ich freue mich auf der Ferien # sich freuen auf
אני שמח על המתנה = Ich freue mich über das Geschenk | Ich freue mich auf das Geschenk | Ich freue mir über das Geschenk | Ich freue mich über den Geschenk # sich freuen über || אני שמחה על המתנה =
אני זוכר את סבא שלי = Ich erinnere mich an meinen Opa | Ich erinnere mich an meinem Opa | Ich erinnere mir an meinen Opa | Ich erinnere mich für meinen Opa # sich erinnern an || אני זוכרת את סבא שלי =
אנחנו נפגשים מחר = Wir treffen uns morgen | Wir treffen sich morgen | Wir treffen unser morgen | Wir treffen euch morgen # sich treffen || אנחנו נפגשות מחר =
הוא מתגלח כל בוקר = Er rasiert sich jeden Morgen | Er rasiert ihn jeden Morgen | Er rasiert sich jede Morgen | Er rasiert sich jeden Morgens # sich rasieren
// --- word order ---
היום אני מרגיש רע = Heute fühle ich mich schlecht | Heute ich fühle mich schlecht | Heute fühle mich ich schlecht | Heute fühle ich mir schlecht || היום אני מרגישה רע =
למה אתה כועס? = Warum ärgerst du dich? | Warum ärgerst du sich? | Warum du ärgerst dich? | Warum ärgerst dich du?
אני לא מרגיש טוב = Ich fühle mich nicht gut | Ich fühle nicht mich gut | Ich fühle mir nicht gut | Ich nicht fühle mich gut || אני לא מרגישה טוב =
אני צריך להתקלח = Ich muss mich duschen | Ich muss duschen mich | Ich muss mir duschen | Ich mich muss duschen || אני צריכה להתקלח =
אתה צריך למהר = Du musst dich beeilen | Du musst sich beeilen | Du musst beeilen dich | Du musst dich beeilst
// --- dative: mir, dir ---
אני רוחץ ידיים = Ich wasche mir die Hände | Ich wasche mich die Hände | Ich wasche sich die Hände | Ich wasche mir der Hände || אני רוחצת ידיים =
אתה מצחצח שיניים = Du putzt dir die Zähne | Du putzt dich die Zähne | Du putzt sich die Zähne | Du putzt dir der Zähne
הוא מצחצח שיניים = Er putzt sich die Zähne | Er putzt ihm die Zähne | Er putzt ihn die Zähne | Er putzt sich der Zähne
אני מוריד את הנעליים = Ich ziehe mir die Schuhe aus | Ich ziehe mich die Schuhe aus | Ich ziehe sich die Schuhe aus | Ich ausziehe mir die Schuhe || אני מורידה את הנעליים =
תשטוף ידיים! = Wasch dir die Hände! | Wasch dich die Hände! | Wasch sich die Hände! | Wäschst dir die Hände!
// --- Perfekt: always haben ---
התלבשתי = Ich habe mich angezogen | Ich bin mich angezogen | Ich habe mir angezogen | Ich habe mich angeziehen
היא מיהרה = Sie hat sich beeilt | Sie ist sich beeilt | Sie hat sich gebeeilt | Sie hat ihr beeilt
התיישבנו = Wir haben uns gesetzt | Wir sind uns gesetzt | Wir haben sich gesetzt | Wir haben uns gesitzt
הוא התנצל = Er hat sich entschuldigt | Er ist sich entschuldigt | Er hat sich geentschuldigt | Er hat ihn entschuldigt
נפגשנו בפארק = Wir haben uns im Park getroffen | Wir sind uns im Park getroffen | Wir haben sich im Park getroffen | Wir haben uns im Park getrefft
שמחתי מאוד = Ich habe mich sehr gefreut | Ich bin mich sehr gefreut | Ich habe mir sehr gefreut | Ich habe mich sehr gefreuen
התקלחת? = Hast du dich geduscht? | Bist du dich geduscht? | Hast du dir geduscht? | Hast du dich geduschen?
שטפתי ידיים = Ich habe mir die Hände gewaschen | Ich habe mich die Hände gewaschen | Ich bin mir die Hände gewaschen | Ich habe mir die Hände gewascht
הם השתעממו = Sie haben sich gelangweilt | Sie sind sich gelangweilt | Sie haben ihnen gelangweilt | Sie haben sich langgeweilt
// --- more practice ---
אני מתנצל = Ich entschuldige mich | Ich entschuldige mir | Ich entschuldige sich | Ich entschuldigt mich || אני מתנצלת =
אנחנו מתלבשים = Wir ziehen uns an | Wir ziehen sich an | Wir anziehen uns | Wir ziehen euch an || אנחנו מתלבשות =
אתם מתרחצים? = Wascht ihr euch? | Wascht ihr sich? | Wascht ihr uns? | Wäscht ihr euch?
איך אתה מרגיש? = Wie fühlst du dich? | Wie fühlst du sich? | Wie fühlst du dir? | Wie fühlst dich du?
הוא מסתרק = Er kämmt sich | Er kämmt ihn | Er kämmt ihm | Er kämmt sein # sich kämmen
מתי אתם נפגשים? = Wann trefft ihr euch? | Wann trefft ihr sich? | Wann treffen ihr euch? | Wann trefft euch ihr?
תתלבש! = Zieh dich an! | Zieh sich an! | Zieh dir an! | Anzieh dich!
תתנצל! = Entschuldige dich! | Entschuldige sich! | Entschuldige dir! | Entschuldigt dich!
אנחנו מתעניינים בהיסטוריה = Wir interessieren uns für Geschichte | Wir interessieren sich für Geschichte | Wir interessieren uns an Geschichte | Wir interessieren euch für Geschichte || אנחנו מתעניינות בהיסטוריה =
אתה זוכר את הסרט? = Erinnerst du dich an den Film? | Erinnerst du dich an dem Film? | Erinnerst du dir an den Film? | Erinnerst du dich auf den Film?
הם שמחים על השלג = Sie freuen sich über den Schnee | Sie freuen ihnen über den Schnee | Sie freut sich über den Schnee | Sie freuen sich über der Schnee
אני רוחץ פנים = Ich wasche mir das Gesicht | Ich wasche mich das Gesicht | Ich wasche mir den Gesicht | Ich wasche sich das Gesicht || אני רוחצת פנים =
`,
  b: `
בבוקר אני מתקלח ומתלבש = Morgens dusche ich mich und ziehe mich an | Morgens ich dusche mich und ziehe mich an | Morgens dusche ich mich und anziehe mich | Morgens dusche ich mir und ziehe mir an || בבוקר אני מתקלחת ומתלבשת =
אני צריך להתלבש מהר = Ich muss mich schnell anziehen | Ich muss mich schnell anziehe | Ich muss schnell anziehen mich | Ich muss mir schnell anziehen || אני צריכה להתלבש מהר =
היא נפגשה עם החברה שלה = Sie hat sich mit ihrer Freundin getroffen | Sie ist sich mit ihrer Freundin getroffen | Sie hat sich mit ihre Freundin getroffen | Sie hat sich mit ihrer Freundin getrefft
שבו על הכיסאות! = Setzt euch auf die Stühle! | Setzt euch auf den Stühlen! | Setzt sich auf die Stühle! | Setzt ihr auf die Stühle!
הוא מתנצל בפני אמא שלו = Er entschuldigt sich bei seiner Mutter | Er entschuldigt sich bei seine Mutter | Er entschuldigt ihn bei seiner Mutter | Er entschuldigt sich zu seiner Mutter
אתה זוכר את החבר שלי? = Erinnerst du dich an meinen Freund? | Erinnerst du dich an meinem Freund? | Erinnerst du dir an meinen Freund? | Erinnerst du dich für meinen Freund?
שטפתי ידיים לפני האוכל = Ich habe mir vor dem Essen die Hände gewaschen | Ich habe mich vor dem Essen die Hände gewaschen | Ich bin mir vor dem Essen die Hände gewaschen | Ich habe mir vor den Essen die Hände gewaschen
מחר אנחנו נפגשים בתחנה = Morgen treffen wir uns am Bahnhof | Morgen wir treffen uns am Bahnhof | Morgen treffen wir sich am Bahnhof | Morgen treffen wir uns zum Bahnhof || מחר אנחנו נפגשות בתחנה =
אל תתרגז! = Ärgere dich nicht! | Ärgere sich nicht! | Ärgere dir nicht! | Ärgere nicht dich!
את מרגישה טוב היום? = Fühlst du dich heute gut? | Fühlst du sich heute gut? | Fühlst dich du heute gut? | Fühlst du dir heute gut?
למה מיהרת? = Warum hast du dich beeilt? | Warum bist du dich beeilt? | Warum hast du sich beeilt? | Warum du hast dich beeilt?
הוא קם והתלבש = Er ist aufgestanden und hat sich angezogen | Er hat aufgestanden und hat sich angezogen | Er ist aufgestanden und ist sich angezogen | Er ist aufgestanden und hat ihn angezogen
אני מתעניין בספרים שלך = Ich interessiere mich für deine Bücher | Ich interessiere mich für deinen Bücher | Ich interessiere mich auf deine Bücher | Ich interessiere mir für deine Bücher || אני מתעניינת בספרים שלך =
אנחנו רוצים לנוח קצת = Wir wollen uns ein bisschen ausruhen | Wir wollen sich ein bisschen ausruhen | Wir wollen uns ein bisschen ausgeruht | Wir wollen ein bisschen ausruhen uns || אנחנו רוצות לנוח קצת =
הילדים שמחים לקראת יום ההולדת = Die Kinder freuen sich auf den Geburtstag | Die Kinder freuen sich auf dem Geburtstag | Die Kinder freuen ihnen auf den Geburtstag | Die Kinder freut sich auf den Geburtstag
`,
});

// -----------------------------------------------------------------------------
// 22. Nebensätze
// -----------------------------------------------------------------------------
deLevel({
  id: "de-subordinate",
  hebrew: "משפט משני: weil, dass, wenn (הפועל בסוף)",
  german: "Nebensätze: weil, dass, wenn",
  words: `
// --- weil: the verb goes to the end ---
כי אני עייף = weil ich müde bin | weil ich bin müde | weil bin ich müde | weil müde ich bin # weil || כי אני עייפה =
כי יש לו זמן = weil er Zeit hat | weil er hat Zeit | weil hat er Zeit | weil er Zeit haben # weil
כי הם עובדים = weil sie arbeiten | weil sie arbeitet | weil arbeiten sie | weil sie arbeiten sind # weil
אני נשאר בבית כי אני חולה = Ich bleibe zu Hause, weil ich krank bin | Ich bleibe zu Hause, weil ich bin krank | Ich bleibe zu Hause, weil bin ich krank | Ich bleibe zu Hause, weil krank ich bin # weil || אני נשארת בבית כי אני חולה =
הוא לא יכול לבוא כי אין לו זמן = Er kann nicht kommen, weil er keine Zeit hat | Er kann nicht kommen, weil er hat keine Zeit | Er kann nicht kommen, weil hat er keine Zeit | Er kann nicht kommen, weil er keine Zeit haben # weil
כי אני צריך לעבוד = weil ich arbeiten muss | weil ich muss arbeiten | weil muss ich arbeiten | weil ich arbeiten müssen # weil || כי אני צריכה לעבוד =
כי אני קם מוקדם = weil ich früh aufstehe | weil ich früh stehe auf | weil ich stehe früh auf | weil ich früh aufstehen # weil || כי אני קמה מוקדם =
כי היא נסעה לברלין = weil sie nach Berlin gefahren ist | weil sie nach Berlin ist gefahren | weil sie ist nach Berlin gefahren | weil sie nach Berlin gefahren hat # weil
// --- dass ---
אני יודע שהוא בבית = Ich weiß, dass er zu Hause ist | Ich weiß, dass er ist zu Hause | Ich weiß, dass ist er zu Hause | Ich weiß, dass zu Hause er ist # dass || אני יודעת שהוא בבית =
היא אומרת שהיא עייפה = Sie sagt, dass sie müde ist | Sie sagt, dass sie ist müde | Sie sagt, dass ist sie müde | Sie sagt, dass müde sie ist # dass
אני חושב שזה טוב = Ich denke, dass das gut ist | Ich denke, dass das ist gut | Ich denke, dass ist das gut | Ich denke, dass gut das ist # denken || אני חושבת שזה טוב =
אני מקווה שיש לך זמן = Ich hoffe, dass du Zeit hast | Ich hoffe, dass du hast Zeit | Ich hoffe, dass hast du Zeit | Ich hoffe, ob du Zeit hast # dass
זה נחמד שאתה כאן = Es ist schön, dass du hier bist | Es ist schön, dass du bist hier | Es ist schön, dass bist du hier | Es ist schön, ob du hier bist # dass
שמעתי שהוא נסע לברלין = Ich habe gehört, dass er nach Berlin gefahren ist | Ich habe gehört, dass er nach Berlin ist gefahren | Ich habe gehört, dass er ist nach Berlin gefahren | Ich habe gehört, dass er nach Berlin gefahren hat # dass
הוא יודע שאני מדבר גרמנית = Er weiß, dass ich Deutsch spreche | Er weiß, dass ich spreche Deutsch | Er weiß, dass spreche ich Deutsch | Er weiß, dass ich Deutsch sprichst # dass || הוא יודע שאני מדברת גרמנית =
// --- wenn ---
אם יורד גשם = wenn es regnet | wenn regnet es | wenn es regnen | ob es regnet
כשאני עייף, אני ישן = Wenn ich müde bin, schlafe ich | Wenn ich müde bin, ich schlafe | Wenn ich bin müde, schlafe ich | Wenn bin ich müde, schlafe ich || כשאני עייפה, אני ישנה =
אם יורד גשם, אני נשאר בבית = Wenn es regnet, bleibe ich zu Hause | Wenn es regnet, ich bleibe zu Hause | Wenn regnet es, bleibe ich zu Hause | Wenn es regnet, bleibe zu Hause ich || אם יורד גשם, אני נשארת בבית =
כשיש לי זמן, אני קורא = Wenn ich Zeit habe, lese ich | Wenn ich Zeit habe, ich lese | Wenn ich habe Zeit, lese ich | Wenn habe ich Zeit, lese ich || כשיש לי זמן, אני קוראת =
אם אתה רעב, תאכל משהו = Wenn du Hunger hast, iss etwas! | Wenn du Hunger hast, du isst etwas! | Wenn du hast Hunger, iss etwas! | Ob du Hunger hast, iss etwas!
// --- ob ---
אני לא יודע אם הוא יבוא = Ich weiß nicht, ob er kommt | Ich weiß nicht, wenn er kommt | Ich weiß nicht, ob kommt er | Ich weiß nicht, ob er kommen # ob || אני לא יודעת אם הוא יבוא =
היא שואלת אם יש לנו זמן = Sie fragt, ob wir Zeit haben | Sie fragt, wenn wir Zeit haben | Sie fragt, ob wir haben Zeit | Sie fragt, ob haben wir Zeit
אתה יודע אם החנות פתוחה? = Weißt du, ob das Geschäft offen ist? | Weißt du, wenn das Geschäft offen ist? | Weißt du, ob das Geschäft ist offen? | Weißt du, ob ist das Geschäft offen?
// --- obwohl ---
למרות שהוא עייף, הוא עובד = Obwohl er müde ist, arbeitet er | Obwohl er müde ist, er arbeitet | Obwohl er ist müde, arbeitet er | Weil er müde ist, arbeitet er
אני הולך למרות שקר = Ich gehe, obwohl es kalt ist | Ich gehe, obwohl es ist kalt | Ich gehe, obwohl ist es kalt | Ich gehe, weil es kalt ist || אני הולכת למרות שקר =
// --- als: once, in the past ---
כשהוא הגיע, אכלנו = Als er gekommen ist, haben wir gegessen | Wenn er gekommen ist, haben wir gegessen | Als er ist gekommen, haben wir gegessen | Als er gekommen ist, wir haben gegessen # einmal
כשהוא התקשר, ישנתי = Als er angerufen hat, habe ich geschlafen | Wenn er angerufen hat, habe ich geschlafen | Als er hat angerufen, habe ich geschlafen | Als er angerufen hat, ich habe geschlafen # einmal
// --- damit ---
אני מדבר לאט כדי שתבין אותי = Ich spreche langsam, damit du mich verstehst | Ich spreche langsam, damit du verstehst mich | Ich spreche langsam, damit verstehst du mich | Ich spreche langsam, weil du mich verstehst || אני מדברת לאט כדי שתבין אותי =
// --- wo, wann, was, warum... ---
אני לא יודע איפה הוא גר = Ich weiß nicht, wo er wohnt | Ich weiß nicht, wo wohnt er | Ich weiß nicht, wohin er wohnt | Ich weiß nicht, wo er wohnen || אני לא יודעת איפה הוא גר =
אתה יודע מתי הסרט מתחיל? = Weißt du, wann der Film anfängt? | Weißt du, wann fängt der Film an? | Weißt du, wann der Film fängt an? | Weißt du, wenn der Film anfängt?
תגיד לי מה אתה רוצה = Sag mir, was du willst | Sag mir, was willst du | Sag mir, was du wollen | Sag mir, wo du willst
היא שואלת כמה זה עולה = Sie fragt, wie viel das kostet | Sie fragt, wie viel kostet das | Sie fragt, was viel das kostet | Sie fragt, wie viel das kosten
אני לא יודע למה היא בוכה = Ich weiß nicht, warum sie weint | Ich weiß nicht, warum weint sie | Ich weiß nicht, warum sie weinen | Ich weiß nicht, weil sie weint || אני לא יודעת למה היא בוכה =
אתה יודע מי זה? = Weißt du, wer das ist? | Weißt du, wer ist das? | Weißt du, wen das ist? | Weißt du, wo das ist?
הוא שואל מאיפה אני = Er fragt, woher ich komme | Er fragt, woher komme ich | Er fragt, wohin ich komme | Er fragt, woher ich kommt
// --- clause first: verb, comma, verb ---
מכיוון שקר, אני לובש מעיל = Weil es kalt ist, trage ich einen Mantel | Weil es kalt ist, ich trage einen Mantel | Weil es ist kalt, trage ich einen Mantel | Weil ist es kalt, trage ich einen Mantel # weil || מכיוון שקר, אני לובשת מעיל =
אם יש לך שאלה, תשאל = Wenn du eine Frage hast, frag! | Wenn du eine Frage hast, du fragst! | Wenn du hast eine Frage, frag! | Ob du eine Frage hast, frag!
כשאני בבית, אני מבשל = Wenn ich zu Hause bin, koche ich | Wenn ich zu Hause bin, ich koche | Wenn ich bin zu Hause, koche ich | Wenn bin ich zu Hause, koche ich || כשאני בבית, אני מבשלת =
למרות שירד גשם, שיחקנו = Obwohl es geregnet hat, haben wir gespielt | Obwohl es geregnet hat, wir haben gespielt | Obwohl es hat geregnet, haben wir gespielt | Obwohl es geregnet hat, sind wir gespielt
// --- more practice ---
כי אין לי כסף = weil ich kein Geld habe | weil ich habe kein Geld | weil habe ich kein Geld | weil ich kein Geld hat # weil
כי הוא גר רחוק = weil er weit weg wohnt | weil er wohnt weit weg | weil wohnt er weit weg | weil er weit weg wohnen # weil
אני לומד כי יש לי מבחן = Ich lerne, weil ich eine Prüfung habe | Ich lerne, weil ich habe eine Prüfung | Ich lerne, weil habe ich eine Prüfung | Ich lerne, weil ich eine Prüfung hat # weil || אני לומדת כי יש לי מבחן =
אני חושב שהוא צודק = Ich glaube, dass er recht hat | Ich glaube, dass er hat recht | Ich glaube, dass hat er recht | Ich glaube, dass er recht haben # glauben || אני חושבת שהוא צודק =
הוא אומר שהוא לא יכול לבוא = Er sagt, dass er nicht kommen kann | Er sagt, dass er kann nicht kommen | Er sagt, dass er nicht kann kommen | Er sagt, dass er nicht kommen können # dass
את יודעת שאני אוהב אותך? = Weißt du, dass ich dich liebe? | Weißt du, dass ich liebe dich? | Weißt du, dass liebe ich dich? | Weißt du, dass ich dir liebe? || את יודעת שאני אוהבת אותך? =
חשוב שתבוא = Es ist wichtig, dass du kommst | Es ist wichtig, dass kommst du | Es ist wichtig, ob du kommst | Es ist wichtig, dass du kommen # dass
אם יש לך זמן, בוא אלינו = Wenn du Zeit hast, komm zu uns! | Wenn du Zeit hast, du kommst zu uns! | Wenn du hast Zeit, komm zu uns! | Ob du Zeit hast, komm zu uns!
אם מזג האוויר טוב, אנחנו הולכים לים = Wenn das Wetter gut ist, gehen wir ans Meer | Wenn das Wetter gut ist, wir gehen ans Meer | Wenn das Wetter ist gut, gehen wir ans Meer | Wenn das Wetter gut ist, gehen wir am Meer || אם מזג האוויר טוב, אנחנו הולכות לים =
אני לא יודע אם יש לו אחים = Ich weiß nicht, ob er Geschwister hat | Ich weiß nicht, ob er hat Geschwister | Ich weiß nicht, wenn er Geschwister hat | Ich weiß nicht, ob hat er Geschwister || אני לא יודעת אם יש לו אחים =
אני שואל אם אני יכול לבוא = Ich frage, ob ich kommen kann | Ich frage, ob ich kann kommen | Ich frage, wenn ich kommen kann | Ich frage, ob kann ich kommen || אני שואלת אם אני יכולה לבוא =
למרות שהוא עשיר, הוא לא מאושר = Obwohl er reich ist, ist er nicht glücklich | Obwohl er reich ist, er ist nicht glücklich | Obwohl er ist reich, ist er nicht glücklich | Weil er reich ist, ist er nicht glücklich
הוא בא למרות שהוא חולה = Er kommt, obwohl er krank ist | Er kommt, obwohl er ist krank | Er kommt, weil er krank ist | Er kommt, obwohl ist er krank
אני מסביר לאט כדי שכולם יבינו = Ich erkläre langsam, damit alle verstehen | Ich erkläre langsam, damit verstehen alle | Ich erkläre langsam, weil alle verstehen | Ich erkläre langsam, damit alle versteht || אני מסבירה לאט כדי שכולם יבינו =
אני לא יודע מה השעה = Ich weiß nicht, wie spät es ist | Ich weiß nicht, wie spät ist es | Ich weiß nicht, wie spät es sein | Ich weiß nicht, was spät es ist || אני לא יודעת מה השעה =
אתה יודע לאן הוא נסע? = Weißt du, wohin er gefahren ist? | Weißt du, wohin ist er gefahren? | Weißt du, wo er gefahren ist? | Weißt du, wohin er gefahren hat?
אני לא מבין מה הוא אומר = Ich verstehe nicht, was er sagt | Ich verstehe nicht, was sagt er | Ich verstehe nicht, was er sagen | Ich verstehe nicht, wer er sagt || אני לא מבינה מה הוא אומר =
`,
  b: `
אני לא יכול לבוא כי אני צריך ללמוד = Ich kann nicht kommen, weil ich lernen muss | Ich kann nicht kommen, weil ich muss lernen | Ich kann nicht kommen, weil muss ich lernen | Ich kann nicht kommen, weil ich lernen müssen # weil || אני לא יכולה לבוא כי אני צריכה ללמוד =
היא אמרה שהיא כבר אכלה = Sie hat gesagt, dass sie schon gegessen hat | Sie hat gesagt, dass sie hat schon gegessen | Sie hat gesagt, dass sie schon gegessen ist | Sie hat gesagt, dass sie schon geessen hat
אתה יודע איפה המפתח שלי? = Weißt du, wo mein Schlüssel ist? | Weißt du, wo ist mein Schlüssel? | Weißt du, wo meinen Schlüssel ist? | Weißt du, wohin mein Schlüssel ist?
כשאני חוזר הביתה, אני מתקלח = Wenn ich nach Hause komme, dusche ich mich | Wenn ich nach Hause komme, ich dusche mich | Wenn ich komme nach Hause, dusche ich mich | Wenn ich nach Hause komme, dusche mich ich || כשאני חוזרת הביתה, אני מתקלחת =
אני שמח שאתה כאן = Ich freue mich, dass du hier bist | Ich freue mich, dass du bist hier | Ich freue mir, dass du hier bist | Ich freue mich, ob du hier bist || אני שמחה שאתה כאן =
תשאל אותו אם הוא רוצה לבוא = Frag ihn, ob er kommen will | Frag ihn, ob er will kommen | Frag ihm, ob er kommen will | Frag ihn, wenn er kommen will
למרות שירד גשם, הלכנו לפארק = Obwohl es geregnet hat, sind wir in den Park gegangen | Obwohl es geregnet hat, wir sind in den Park gegangen | Obwohl es hat geregnet, sind wir in den Park gegangen | Obwohl es geregnet hat, haben wir in den Park gegangen
אני לומד גרמנית כי אני רוצה לגור בברלין = Ich lerne Deutsch, weil ich in Berlin wohnen will | Ich lerne Deutsch, weil ich will in Berlin wohnen | Ich lerne Deutsch, weil will ich in Berlin wohnen | Ich lerne Deutsch, weil ich in Berlin wohnen wolle # weil || אני לומדת גרמנית כי אני רוצה לגור בברלין =
אני מקווה שהמתנה מוצאת חן בעיניך = Ich hoffe, dass dir das Geschenk gefällt | Ich hoffe, dass dir das Geschenk gefallt | Ich hoffe, dass dich das Geschenk gefällt | Ich hoffe, dass dir gefällt das Geschenk
הוא שואל אם אנחנו באים באוטובוס = Er fragt, ob wir mit dem Bus kommen | Er fragt, ob wir kommen mit dem Bus | Er fragt, ob wir mit den Bus kommen | Er fragt, wenn wir mit dem Bus kommen || הוא שואל אם אנחנו באות באוטובוס =
אם יש לך שאלה, תתקשר אליי = Wenn du eine Frage hast, ruf mich an | Wenn du eine Frage hast, ruf an mich | Wenn du hast eine Frage, ruf mich an | Wenn du eine Frage hast, anruf mich
אמא אומרת שאני צריך לקום מוקדם = Mama sagt, dass ich früh aufstehen muss | Mama sagt, dass ich muss früh aufstehen | Mama sagt, dass ich früh aufstehen müssen | Mama sagt, dass ich früh aufstehe muss || אמא אומרת שאני צריכה לקום מוקדם =
כשהגעתי, הם כבר ישנו = Als ich angekommen bin, haben sie schon geschlafen | Wenn ich angekommen bin, haben sie schon geschlafen | Als ich bin angekommen, haben sie schon geschlafen | Als ich angekommen bin, sie haben schon geschlafen # einmal
אני לא יודע אם הוא זוכר אותי = Ich weiß nicht, ob er sich an mich erinnert | Ich weiß nicht, ob er erinnert sich an mich | Ich weiß nicht, ob er sich an mir erinnert | Ich weiß nicht, wenn er sich an mich erinnert || אני לא יודעת אם הוא זוכר אותי =
`,
});

// -----------------------------------------------------------------------------
// 23. Adjektive nach der, die, das
// -----------------------------------------------------------------------------
deLevel({
  id: "de-adj-definite",
  hebrew: "סיומות של תואר אחרי der, die, das",
  german: "Adjektive nach der, die, das",
  words: `
// --- after der, die, das: -e ---
הכלב הגדול = der große Hund | der großer Hund | der großen Hund | die große Hund
הבית הקטן = das kleine Haus | das kleines Haus | das kleinen Haus | der kleine Haus
האישה הצעירה = die junge Frau | die junges Frau | die jungen Frau | die junger Frau
השולחן הישן = der alte Tisch | der alter Tisch | der alten Tisch | das alte Tisch
המכונית החדשה = das neue Auto | das neues Auto | das neuen Auto | die neue Auto
החתול השחור = die schwarze Katze | die schwarzen Katze | die schwarzer Katze | der schwarze Katze
הספר המעניין = das interessante Buch | das interessantes Buch | das interessanten Buch | der interessante Buch
העיר היפה = die schöne Stadt | die schönen Stadt | die schöner Stadt | das schöne Stadt
// --- plural: always -en ---
הילדים הקטנים = die kleinen Kinder | die kleine Kinder | die kleiner Kinder | die kleines Kinder
הנעליים החדשות = die neuen Schuhe | die neue Schuhe | die neuer Schuhe | der neuen Schuhe
הפרחים האדומים = die roten Blumen | die rote Blumen | die roter Blumen | der roten Blumen
// --- after sein: no ending ---
הכלב גדול = Der Hund ist groß | Der Hund ist große | Der Hund ist großer | Der Hund ist großen
הבית קטן = Das Haus ist klein | Das Haus ist kleines | Das Haus ist kleine | Das Haus ist kleinen
הפרחים יפים = Die Blumen sind schön | Die Blumen sind schöne | Die Blumen sind schönen | Die Blumen ist schön
הכלב הגדול ישן = Der große Hund schläft | Der großer Hund schläft | Der großen Hund schläft | Der Hund große schläft
הילד הקטן משחק = Das kleine Kind spielt | Das kleines Kind spielt | Das kleinen Kind spielt | Der kleine Kind spielt
התפוחים האדומים טעימים = Die roten Äpfel sind lecker | Die rote Äpfel sind lecker | Die roten Äpfel sind leckere | Der roten Äpfel sind lecker
החולצה הלבנה יפה = Das weiße Hemd ist schön | Das weißes Hemd ist schön | Das weiße Hemd ist schönes | Die weiße Hemd ist schön # das Hemd
// --- accusative: den ...en ---
אני רואה את הכלב הגדול = Ich sehe den großen Hund | Ich sehe den große Hund | Ich sehe der großen Hund | Ich sehe den großer Hund
אני קונה את השמלה האדומה = Ich kaufe das rote Kleid | Ich kaufe den roten Kleid | Ich kaufe das roten Kleid | Ich kaufe das rotes Kleid
אתה מכיר את האישה הזקנה? = Kennst du die alte Frau? | Kennst du den alten Frau? | Kennst du die alten Frau? | Kennst du die alter Frau?
היא לוקחת את התיק השחור = Sie nimmt die schwarze Tasche | Sie nimmt den schwarzen Tasche | Sie nimmt die schwarzen Tasche | Sie nimmt die schwarzes Tasche
אנחנו מחפשים את המפתח הקטן = Wir suchen den kleinen Schlüssel | Wir suchen den kleine Schlüssel | Wir suchen der kleinen Schlüssel | Wir suchen den kleines Schlüssel || אנחנו מחפשות את המפתח הקטן =
הוא אוכל את התפוח האדום = Er isst den roten Apfel | Er isst der rote Apfel | Er isst den rote Apfel | Er isst den roter Apfel
הם קונים את הספרים הישנים = Sie kaufen die alten Bücher | Sie kaufen die alte Bücher | Sie kaufen den alten Bücher | Sie kaufen die alten Büchern
אני שותה את הקפה החם = Ich trinke den heißen Kaffee | Ich trinke den heiße Kaffee | Ich trinke der heißen Kaffee | Ich trinke den heißer Kaffee
// --- dative: dem/der ...en ---
עם הכלב הגדול = mit dem großen Hund | mit dem große Hund | mit den großen Hund | mit dem großem Hund
בבית הקטן = im kleinen Haus | im kleine Haus | im kleinem Haus | im kleines Haus
עם האישה הצעירה = mit der jungen Frau | mit der junge Frau | mit die junge Frau | mit der jungem Frau
עם הילדים הקטנים = mit den kleinen Kindern | mit den kleinen Kinder | mit die kleinen Kindern | mit den kleine Kindern
בערים הגדולות = in den großen Städten | in den große Städten | in die großen Städten | in den großen Städte
אני עוזר לאיש הזקן = Ich helfe dem alten Mann | Ich helfe den alten Mann | Ich helfe dem alte Mann | Ich helfe der alten Mann || אני עוזרת לאיש הזקן =
הספר שייך לילדה הקטנה = Das Buch gehört dem kleinen Mädchen | Das Buch gehört der kleinen Mädchen | Das Buch gehört dem kleine Mädchen | Das Buch gehört den kleinen Mädchen
הספר מונח על השולחן הגדול = Das Buch liegt auf dem großen Tisch | Das Buch liegt auf den großen Tisch | Das Buch liegt auf dem große Tisch | Das Buch liegt auf dem großem Tisch
אני שם את הספר על השולחן הגדול = Ich lege das Buch auf den großen Tisch | Ich lege das Buch auf dem großen Tisch | Ich lege das Buch auf den große Tisch | Ich lege das Buch auf den großem Tisch || אני שמה את הספר על השולחן הגדול =
אנחנו גרים ברחוב הארוך = Wir wohnen in der langen Straße | Wir wohnen in die lange Straße | Wir wohnen in der lange Straße | Wir wohnen in dem langen Straße || אנחנו גרות ברחוב הארוך =
// --- all cases together ---
הכלב הגדול רואה את החתול הקטן = Der große Hund sieht die kleine Katze | Der großen Hund sieht die kleine Katze | Der große Hund sieht die kleinen Katze | Der große Hund sieht den kleinen Katze
המורה נותן לילד הקטן ספר = Der Lehrer gibt dem kleinen Kind ein Buch | Der Lehrer gibt den kleinen Kind ein Buch | Der Lehrer gibt dem kleine Kind ein Buch | Der Lehrer gibt das kleine Kind ein Buch
האיש הגבוה גר בבית הלבן = Der große Mann wohnt im weißen Haus | Der großer Mann wohnt im weißen Haus | Der große Mann wohnt im weiße Haus | Der große Mann wohnt in das weiße Haus
החולצה הכחולה מוצאת חן בעיניי = Das blaue Hemd gefällt mir | Das blaues Hemd gefällt mir | Das blaue Hemd gefällt mich | Den blauen Hemd gefällt mir # das Hemd
איפה המעיל השחור? = Wo ist der schwarze Mantel? | Wo ist der schwarzer Mantel? | Wo ist den schwarzen Mantel? | Wo ist das schwarze Mantel? # der Mantel
היא אוהבת את הילדים הקטנים = Sie mag die kleinen Kinder | Sie mag die kleine Kinder | Sie mag den kleinen Kinder | Sie mag die kleinen Kindern
את אוכלת את הלחם הטרי? = Isst du das frische Brot? | Isst du den frischen Brot? | Isst du das frischen Brot? | Isst du das frisches Brot?
הבית הישן יפה = Das alte Haus ist schön | Das alte Haus ist schönes | Das alten Haus ist schön | Das altes Haus ist schön
// --- more practice ---
הילדה הקטנה = das kleine Mädchen | die kleine Mädchen | das kleines Mädchen | das kleinen Mädchen
הקפה החם = der heiße Kaffee | der heißer Kaffee | der heißen Kaffee | das heiße Kaffee
הים הכחול = das blaue Meer | das blaues Meer | der blaue Meer | das blauen Meer
הדלת הפתוחה = die offene Tür | die offenen Tür | die offener Tür | der offene Tür
החברים הטובים = die guten Freunde | die gute Freunde | die guter Freunde | der guten Freunde
המים קרים = Das Wasser ist kalt | Das Wasser ist kaltes | Das Wasser ist kalte | Das Wasser ist kalten
אני אוהב את העיר הישנה = Ich mag die alte Stadt | Ich mag den alten Stadt | Ich mag die alten Stadt | Ich mag die alter Stadt || אני אוהבת את העיר הישנה =
אנחנו רואים את ההרים הגבוהים = Wir sehen die hohen Berge | Wir sehen die hohe Berge | Wir sehen die hochen Berge | Wir sehen den hohen Berge || אנחנו רואות את ההרים הגבוהים =
מהבית הגדול = aus dem großen Haus | aus dem große Haus | aus das große Haus | aus dem großem Haus
אצל הסבתא הנחמדה = bei der netten Oma | bei der nette Oma | bei die nette Oma | bei dem netten Oma
הילד נותן לכלב הקטן מים = Das Kind gibt dem kleinen Hund Wasser | Das Kind gibt den kleinen Hund Wasser | Das Kind gibt dem kleine Hund Wasser | Das Kind gibt der kleinen Hund Wasser
הספרים החדשים מעניינים = Die neuen Bücher sind interessant | Die neue Bücher sind interessant | Die neuen Bücher sind interessante | Der neuen Bücher sind interessant
`,
  b: `
אתמול קניתי את הנעליים החדשות = Gestern habe ich die neuen Schuhe gekauft | Gestern habe ich die neue Schuhe gekauft | Gestern ich habe die neuen Schuhe gekauft | Gestern habe ich den neuen Schuhe gekauft
הוא נסע ברכבת המהירה = Er ist mit dem schnellen Zug gefahren | Er ist mit dem schnelle Zug gefahren | Er hat mit dem schnellen Zug gefahren | Er ist mit den schnellen Zug gefahren
אני רוצה לקנות את הספר הירוק = Ich möchte das grüne Buch kaufen | Ich möchte das grünen Buch kaufen | Ich möchte den grünen Buch kaufen | Ich möchte kaufen das grüne Buch
אני חושב שהדירה הגדולה יקרה מדי = Ich glaube, dass die große Wohnung zu teuer ist | Ich glaube, dass die großen Wohnung zu teuer ist | Ich glaube, dass die große Wohnung ist zu teuer | Ich glaube, dass der große Wohnung zu teuer ist # glauben || אני חושבת שהדירה הגדולה יקרה מדי =
תפתח את החלון הגדול! = Mach das große Fenster auf! | Mach das großes Fenster auf! | Mach den großen Fenster auf! | Mach auf das große Fenster!
החתול ישן מתחת לשולחן הישן = Die Katze schläft unter dem alten Tisch | Die Katze schläft unter den alten Tisch | Die Katze schläft unter dem alte Tisch | Die Katze schläft unter der alten Tisch
הילדה הקטנה מתלבשת לבד = Das kleine Mädchen zieht sich allein an | Die kleine Mädchen zieht sich allein an | Das kleine Mädchen zieht ihr allein an | Das kleines Mädchen zieht sich allein an
עזרנו לאישה הזקנה = Wir haben der alten Frau geholfen | Wir haben die alte Frau geholfen | Wir haben der alte Frau geholfen | Wir sind der alten Frau geholfen
השמלה הכחולה מוצאת חן בעינייך? = Gefällt dir das blaue Kleid? | Gefällt dich das blaue Kleid? | Gefällt dir das blauen Kleid? | Gefällt dir der blaue Kleid?
הם גרים בבית הלבן = Sie wohnen im weißen Haus | Sie wohnen im weiße Haus | Sie wohnen in das weiße Haus | Sie wohnen im weißes Haus
אני מתעניין בספר החדש = Ich interessiere mich für das neue Buch | Ich interessiere mich für den neuen Buch | Ich interessiere mich für das neuen Buch | Ich interessiere mir für das neue Buch || אני מתעניינת בספר החדש =
ראית את הסרט החדש? = Hast du den neuen Film gesehen? | Hast du der neue Film gesehen? | Hast du den neue Film gesehen? | Bist du den neuen Film gesehen?
אני לא יודע איפה המפתח הקטן = Ich weiß nicht, wo der kleine Schlüssel ist | Ich weiß nicht, wo der kleinen Schlüssel ist | Ich weiß nicht, wo ist der kleine Schlüssel | Ich weiß nicht, wo den kleinen Schlüssel ist || אני לא יודעת איפה המפתח הקטן =
שים את הכוס על השולחן הקטן! = Stell das Glas auf den kleinen Tisch! | Stell das Glas auf dem kleinen Tisch! | Stell das Glas auf den kleine Tisch! | Stell das Glas auf den kleiner Tisch! # das Glas
`,
});

// -----------------------------------------------------------------------------
// 24. Adjektive nach ein, kein, mein + ohne Artikel
// -----------------------------------------------------------------------------
deLevel({
  id: "de-adj-indefinite",
  hebrew: "סיומות של תואר אחרי ein, kein, mein ובלי תווית",
  german: "Adjektive nach ein, kein, mein",
  words: `
// --- ein + adjective (nominative) ---
כלב גדול = ein großer Hund | ein große Hund | ein großen Hund | eine großer Hund
בית קטן = ein kleines Haus | ein kleine Haus | ein kleiner Haus | ein kleinen Haus
תיק חדש = eine neue Tasche | eine neuer Tasche | eine neues Tasche | ein neue Tasche
חבר טוב = ein guter Freund | ein gute Freund | ein guten Freund | ein gutes Freund
ילד חמוד = ein süßes Kind | ein süßer Kind | ein süße Kind | ein süßen Kind
מורה חדש = ein neuer Lehrer | ein neue Lehrer | der neuer Lehrer | ein neues Lehrer
המורה החדש = der neue Lehrer | der neuer Lehrer | ein neuer Lehrer | der neuen Lehrer
זה כלב גדול = Das ist ein großer Hund | Das ist ein große Hund | Das ist ein großen Hund | Das ist einen großer Hund
זה רעיון טוב = Das ist eine gute Idee | Das ist ein gute Idee | Das ist eine guten Idee | Das ist eine guter Idee
איזה יום יפה! = Was für ein schöner Tag! | Was für ein schönes Tag! | Was für eine schöne Tag! | Was für ein schönen Tag!
// --- accusative ---
יש לי כלב גדול = Ich habe einen großen Hund | Ich habe einen großer Hund | Ich habe ein großen Hund | Ich habe einen große Hund
אני קונה שמלה אדומה = Ich kaufe ein rotes Kleid | Ich kaufe ein roten Kleid | Ich kaufe einen roten Kleid | Ich kaufe ein rote Kleid
הוא קונה מעיל חם = Er kauft einen warmen Mantel | Er kauft einen warmer Mantel | Er kauft ein warmen Mantel | Er kauft einen warme Mantel # der Mantel
יש לנו מורה חדש = Wir haben einen neuen Lehrer | Wir haben einen neuer Lehrer | Wir haben ein neuen Lehrer | Wir haben einen neue Lehrer
אני רוצה מכונית מהירה = Ich will ein schnelles Auto | Ich will ein schneller Auto | Ich will einen schnellen Auto | Ich will ein schnelle Auto
היא קונה מתנה יפה = Sie kauft ein schönes Geschenk | Sie kauft ein schöner Geschenk | Sie kauft einen schönen Geschenk | Sie kauft ein schöne Geschenk
// --- kein + adjective ---
זו לא בעיה גדולה = Das ist kein großes Problem | Das ist kein großer Problem | Das ist keine großes Problem | Das ist kein großen Problem
אין לי מכונית חדשה = Ich habe kein neues Auto | Ich habe kein neuen Auto | Ich habe keinen neues Auto | Ich habe kein neue Auto
אין כאן חנויות גדולות = Hier gibt es keine großen Geschäfte | Hier gibt es keine große Geschäfte | Hier gibt es kein großen Geschäfte | Hier gibt es keine großer Geschäfte
הוא לא חבר טוב = Er ist kein guter Freund | Er ist kein gute Freund | Er ist keinen guten Freund | Er ist keine guter Freund
// --- mein, dein, unser + adjective ---
החבר הטוב שלי = mein guter Freund | mein gute Freund | meinen guter Freund | mein guten Freund
אחותי הקטנה = meine kleine Schwester | meine kleiner Schwester | mein kleine Schwester | meine kleinen Schwester
הבית החדש שלנו = unser neues Haus | unser neue Haus | unseres neues Haus | unser neuer Haus
הנעליים החדשות שלך = deine neuen Schuhe | deine neue Schuhe | dein neuen Schuhe | deine neuer Schuhe
אני מבקר את החבר הוותיק שלי = Ich besuche meinen alten Freund | Ich besuche mein alter Freund | Ich besuche meinen alter Freund | Ich besuche meinem alten Freund || אני מבקרת את החבר הוותיק שלי =
איפה התיק החדש שלך? = Wo ist deine neue Tasche? | Wo ist deine neuen Tasche? | Wo ist dein neue Tasche? | Wo ist deine neuer Tasche?
// --- dative ---
עם חבר טוב = mit einem guten Freund | mit einem guter Freund | mit einen guten Freund | mit einem gutem Freund
עם חברה טובה = mit einer guten Freundin | mit einer gute Freundin | mit eine guten Freundin | mit einer guter Freundin
בבית קטן = in einem kleinen Haus | in einem kleines Haus | in ein kleines Haus | in einem kleinem Haus
עם אחי הקטן = mit meinem kleinen Bruder | mit meinem kleiner Bruder | mit meinen kleinen Bruder | mit mein kleinen Bruder
היא גרה בדירה קטנה = Sie wohnt in einer kleinen Wohnung | Sie wohnt in einer kleine Wohnung | Sie wohnt in eine kleine Wohnung | Sie wohnt in einem kleinen Wohnung
// --- no article: the ending shows the gender ---
מים קרים = kaltes Wasser | kalte Wasser | kalter Wasser | kalten Wasser
לחם טרי = frisches Brot | frische Brot | frischer Brot | frischen Brot
קפה חם = heißer Kaffee | heiße Kaffee | heißes Kaffee | heißen Kaffee
חלב קר = kalte Milch | kalter Milch | kaltes Milch | kalten Milch
פרחים יפים = schöne Blumen | schönen Blumen | schöner Blumen | schönes Blumen
אנשים נחמדים = nette Leute | netten Leute | netter Leute | nettes Leute
בשמחה רבה = mit großer Freude | mit große Freude | mit großen Freude | mit großem Freude
עם חלב קר = mit kalter Milch | mit kalte Milch | mit kaltem Milch | mit kalten Milch
אני שותה מים קרים = Ich trinke kaltes Wasser | Ich trinke kalte Wasser | Ich trinke kalter Wasser | Ich trinke kalten Wasser
אני אוהב קפה שחור = Ich mag schwarzen Kaffee | Ich mag schwarzer Kaffee | Ich mag schwarze Kaffee | Ich mag schwarzes Kaffee || אני אוהבת קפה שחור =
יש לך עיניים יפות = Du hast schöne Augen | Du hast schönen Augen | Du hast schöner Augen | Du hast schönes Augen
// --- more practice ---
יום ארוך = ein langer Tag | ein lange Tag | ein langes Tag | ein langen Tag
שאלה קשה = eine schwere Frage | eine schwerer Frage | ein schwere Frage | eine schweren Frage
ספר מעניין = ein interessantes Buch | ein interessanter Buch | ein interessante Buch | ein interessanten Buch
ילדים קטנים = kleine Kinder | kleinen Kinder | kleiner Kinder | kleines Kinder
זו לא מכונית חדשה = Das ist kein neues Auto | Das ist kein neuer Auto | Das ist keine neue Auto | Das ist kein neuen Auto
אין לי חולצה לבנה = Ich habe kein weißes Hemd | Ich habe keinen weißen Hemd | Ich habe kein weißer Hemd | Ich habe kein weiße Hemd # das Hemd
אין לנו כלב גדול = Wir haben keinen großen Hund | Wir haben kein großer Hund | Wir haben keinen großer Hund | Wir haben keine großen Hund
אמא שלי מורה טובה = Meine Mutter ist eine gute Lehrerin | Meine Mutter ist ein gute Lehrerin | Meine Mutter ist eine guten Lehrerin | Meine Mutter ist eine guter Lehrerin
אבא שלי איש נחמד = Mein Vater ist ein netter Mann | Mein Vater ist ein nette Mann | Mein Vater ist ein netten Mann | Mein Vater ist einen netter Mann
המכונית החדשה שלו = sein neues Auto | sein neue Auto | sein neuer Auto | seine neues Auto
אני משחק עם החבר הטוב שלי = Ich spiele mit meinem guten Freund | Ich spiele mit meinen guten Freund | Ich spiele mit meinem guter Freund | Ich spiele mit mein guten Freund || אני משחקת עם החבר הטוב שלי =
בעיר גדולה = in einer großen Stadt | in einer große Stadt | in eine große Stadt | in einem großen Stadt
אני שותה תה חם עם לימון = Ich trinke heißen Tee mit Zitrone | Ich trinke heißer Tee mit Zitrone | Ich trinke heiße Tee mit Zitrone | Ich trinke heißes Tee mit Zitrone
אנחנו אוכלים אוכל טוב = Wir essen gutes Essen | Wir essen gute Essen | Wir essen guter Essen | Wir essen guten Essen || אנחנו אוכלות אוכל טוב =
`,
  b: `
קניתי מעיל חדש = Ich habe einen neuen Mantel gekauft | Ich habe einen neuer Mantel gekauft | Ich habe ein neuen Mantel gekauft | Ich bin einen neuen Mantel gekauft # der Mantel
אחי הקטן כבר נרדם = Mein kleiner Bruder ist schon eingeschlafen | Mein kleine Bruder ist schon eingeschlafen | Mein kleiner Bruder hat schon eingeschlafen | Meinen kleinen Bruder ist schon eingeschlafen
הוא גר אצל חבר טוב = Er wohnt bei einem guten Freund | Er wohnt bei einen guten Freund | Er wohnt bei einem guter Freund | Er wohnt bei einem gutes Freund
אני צריך מחשב חדש = Ich brauche einen neuen Computer | Ich brauche ein neuer Computer | Ich brauche einen neue Computer | Ich brauche einen neuer Computer || אני צריכה מחשב חדש =
אני שמח שיש לך עבודה חדשה = Ich freue mich, dass du eine neue Arbeit hast | Ich freue mich, dass du hast eine neue Arbeit | Ich freue mich, dass du eine neuen Arbeit hast | Ich freue mich, dass du einen neuen Arbeit hast || אני שמחה שיש לך עבודה חדשה =
כשיש לי זמן, אני קורא ספר טוב = Wenn ich Zeit habe, lese ich ein gutes Buch | Wenn ich Zeit habe, ich lese ein gutes Buch | Wenn ich Zeit habe, lese ich ein guter Buch | Wenn ich Zeit habe, lese ich einen guten Buch || כשיש לי זמן, אני קוראת ספר טוב =
היא אופה עוגה גדולה = Sie backt einen großen Kuchen | Sie backt ein großen Kuchen | Sie backt einen großer Kuchen | Sie backt eine große Kuchen
נסענו באוטובוס ישן = Wir sind mit einem alten Bus gefahren | Wir sind mit einen alten Bus gefahren | Wir haben mit einem alten Bus gefahren | Wir sind mit einem alter Bus gefahren
תביא לי כוס מים קרים! = Bring mir ein Glas kaltes Wasser! | Bring mir ein Glas kalter Wasser! | Bring mich ein Glas kaltes Wasser! | Bring mir ein Glas kalte Wasser!
אני מתעניין באמנות מודרנית = Ich interessiere mich für moderne Kunst | Ich interessiere mich für modernen Kunst | Ich interessiere mich für moderner Kunst | Ich interessiere mich auf moderne Kunst || אני מתעניינת באמנות מודרנית =
הוא לבש חולצה לבנה = Er hat ein weißes Hemd angezogen | Er hat ein weißer Hemd angezogen | Er hat einen weißen Hemd angezogen | Er ist ein weißes Hemd angezogen # anziehen
אני לא יודע אם יש להם בית גדול = Ich weiß nicht, ob sie ein großes Haus haben | Ich weiß nicht, ob sie haben ein großes Haus | Ich weiß nicht, ob sie einen großen Haus haben | Ich weiß nicht, ob sie ein großer Haus haben || אני לא יודעת אם יש להם בית גדול =
המורה החדשה שלנו מגרמניה = Unsere neue Lehrerin kommt aus Deutschland | Unsere neuer Lehrerin kommt aus Deutschland | Unser neue Lehrerin kommt aus Deutschland | Unsere neuen Lehrerin kommt aus Deutschland
הבאתי לחם טרי לארוחת הבוקר = Ich habe frisches Brot zum Frühstück mitgebracht | Ich habe frische Brot zum Frühstück mitgebracht | Ich habe frischen Brot zum Frühstück mitgebracht | Ich bin frisches Brot zum Frühstück mitgebracht
`,
});

// -----------------------------------------------------------------------------
// 25. Vergleich
// -----------------------------------------------------------------------------
deLevel({
  id: "de-comparison",
  hebrew: "השוואה: גדול יותר, הכי גדול",
  german: "Vergleich: größer, am größten",
  words: `
// --- -er: bigger, smaller ---
גדול יותר = größer | großer | mehr groß | am größten
קטן יותר = kleiner | kleinst | mehr klein | am kleinsten
הכי קטן = am kleinsten | kleiner | am kleinste | am meisten klein
חם יותר = wärmer | warmer | mehr warm | am wärmsten
מהיר יותר = schneller | schnellst | mehr schnell | am schnellsten
מבוגר יותר = älter | alter | mehr alt | am ältesten
צעיר יותר = jünger | junger | mehr jung | am jüngsten
ארוך יותר = länger | langer | mehr lang | am längsten
// --- irregular ---
טוב יותר = besser | guter | mehr gut | am besten
הכי טוב = am besten | am bessten | am gutesten | besser
(הר) גבוה יותר = höher | hocher | hoher | mehr hoch
קרוב יותר = näher | naher | mehr nah | am nächsten
הכי הרבה = am meisten | am mehrsten | am vielsten | am meiste
יש לי יותר זמן ממך = Ich habe mehr Zeit als du | Ich habe mehr Zeit wie du | Ich habe vieler Zeit als du | Ich habe meiste Zeit als du
יש לי פחות כסף = Ich habe weniger Geld | Ich habe wenigerer Geld | Ich habe mehr Geld | Ich habe wenigster Geld
// --- als ---
אני גדול יותר ממך = Ich bin größer als du | Ich bin größer wie du | Ich bin großer als du | Ich bin mehr groß als du || אני גדולה יותר ממך =
אחי מבוגר ממני = Mein Bruder ist älter als ich | Mein Bruder ist älter wie ich | Mein Bruder ist alter als ich | Mein Bruder ist mehr alt als ich
ברלין גדולה מווינה = Berlin ist größer als Wien | Berlin ist großer als Wien | Berlin ist mehr groß als Wien | Berlin ist größer von Wien
הרכבת מהירה יותר מהאוטובוס = Der Zug ist schneller als der Bus | Der Zug ist schneller als den Bus | Der Zug ist schnellerer als der Bus | Der Zug ist mehr schnell als der Bus
היום קר יותר מאתמול = Heute ist es kälter als gestern | Heute ist es kalter als gestern | Heute es ist kälter als gestern | Heute ist es mehr kalt als gestern
הקפה כאן טוב יותר = Der Kaffee hier ist besser | Der Kaffee hier ist guter | Der Kaffee hier ist mehr gut | Der Kaffee hier ist am besten
// --- so ... wie ---
היא צעירה כמוני = Sie ist so jung wie ich | Sie ist so jung als ich | Sie ist so jünger wie ich | Sie ist so jung wie mich
הוא גבוה כמו אבא שלו = Er ist so groß wie sein Vater | Er ist so groß als sein Vater | Er ist so größer wie sein Vater | Er ist so groß wie seinen Vater
הבית שלנו לא גדול כמו הבית שלכם = Unser Haus ist nicht so groß wie euer Haus | Unser Haus ist nicht so groß als euer Haus | Unser Haus ist nicht so größer wie euer Haus | Unser Haus ist nicht so groß wie eurer Haus
// --- am ...sten ---
מי הכי גבוה? = Wer ist am größten? | Wer ist am größte? | Wer ist größer? | Wer ist am meisten groß?
היא שרה הכי יפה = Sie singt am schönsten | Sie singt am schönste | Sie singt schönste | Sie singt mehr schön
מי עובד הכי הרבה? = Wer arbeitet am meisten? | Wer arbeitet am vielsten? | Wer arbeitet mehr? | Wer arbeitet am meiste?
דבר יותר לאט! = Sprich langsamer! | Sprich langsamerer! | Sprich mehr langsam! | Sprich am langsamsten!
// --- gern, lieber, am liebsten ---
אני מעדיף תה = Ich trinke lieber Tee | Ich trinke gerner Tee | Ich trinke mehr gern Tee | Ich trinke am lieber Tee || אני מעדיפה תה =
אני הכי אוהב פיצה = Am liebsten esse ich Pizza | Am liebsten ich esse Pizza | Am liebste esse ich Pizza | Am gernsten esse ich Pizza || אני הכי אוהבת פיצה =
מה אתה הכי אוהב לאכול? = Was isst du am liebsten? | Was isst du lieber? | Was isst du am liebste? | Was isst du am gernsten?
// --- der größte: with an ending ---
הילד הכי גדול = das größte Kind | das größeste Kind | das am größten Kind | das größere Kind
ההר הכי גבוה = der höchste Berg | der hochste Berg | der höhste Berg | der am höchsten Berg
העיר הכי יפה = die schönste Stadt | die schönsten Stadt | die schönere Stadt | die am schönsten Stadt
הספר הכי טוב = das beste Buch | das besteste Buch | das guteste Buch | das bessere Buch
החבר הכי טוב שלי = mein bester Freund | mein beste Freund | mein gutester Freund | mein besser Freund
הבן הכי צעיר = der jüngste Sohn | der jungste Sohn | der jüngere Sohn | der am jüngsten Sohn
התחנה הכי קרובה = die nächste Haltestelle | die nahste Haltestelle | die näheste Haltestelle | die nähere Haltestelle
// --- comparative + ending ---
אח מבוגר יותר = ein älterer Bruder | ein älter Bruder | ein alterer Bruder | ein mehr alter Bruder
מכונית מהירה יותר = ein schnelleres Auto | ein schneller Auto | ein schnellere Auto | ein mehr schnelles Auto
עיר גדולה יותר = eine größere Stadt | eine größe Stadt | ein größere Stadt | eine großere Stadt
אני צריך דירה גדולה יותר = Ich brauche eine größere Wohnung | Ich brauche eine größer Wohnung | Ich brauche einen größeren Wohnung | Ich brauche eine mehr große Wohnung || אני צריכה דירה גדולה יותר =
זה הרחוב הכי ארוך בעיר = Das ist die längste Straße in der Stadt | Das ist die langste Straße in der Stadt | Das ist die längsten Straße in der Stadt | Das ist die längere Straße in der Stadt
// --- more practice ---
הכי מבוגר = am ältesten | am altesten | am älteste | am meisten alt
הכי חם = am wärmsten | am warmsten | am wärmste | am wärmeren
יקר יותר = teurer | mehr teuer | teuerst | am teuersten
זול יותר = billiger | billigst | mehr billig | am billigsten
החתול קטן מהכלב = Die Katze ist kleiner als der Hund | Die Katze ist kleiner als den Hund | Die Katze ist kleiner wie der Hund | Die Katze ist mehr klein als der Hund
אני לא גבוה כמוך = Ich bin nicht so groß wie du | Ich bin nicht so groß als du | Ich bin nicht so größer wie du | Ich bin nicht so groß wie dich || אני לא גבוהה כמוך =
גרמנית קשה כמו ערבית? = Ist Deutsch so schwer wie Arabisch? | Ist Deutsch so schwer als Arabisch? | Ist Deutsch so schwerer wie Arabisch? | Ist Deutsch so schwer wie Arabischer?
מה יותר טוב? = Was ist besser? | Was ist guter? | Was ist mehr gut? | Was ist am besser?
הקיץ הכי חם = der heißeste Sommer | der heißste Sommer | der heißerste Sommer | der am heißesten Sommer
היום הכי ארוך בשנה = der längste Tag im Jahr | der langste Tag im Jahr | der längere Tag im Jahr | der am längsten Tag im Jahr
אחותי צעירה ממני = Meine Schwester ist jünger als ich | Meine Schwester ist junger als ich | Meine Schwester ist jünger wie ich | Meine Schwester ist mehr jung als ich
יותר אנשים = mehr Leute | mehrere Leute | vieler Leute | mehrer Leute
`,
  b: `
אני חושב שגרמנית קשה יותר מעברית = Ich glaube, dass Deutsch schwerer als Hebräisch ist | Ich glaube, dass Deutsch ist schwerer als Hebräisch | Ich glaube, dass Deutsch schwerer wie Hebräisch ist | Ich glaube, dass Deutsch mehr schwer als Hebräisch ist # glauben || אני חושבת שגרמנית קשה יותר מעברית =
הוא יכול לרוץ מהר יותר ממני = Er kann schneller laufen als ich | Er kann schneller laufen als mich | Er kann mehr schnell laufen als ich | Er kann schneller läuft als ich
זו המסעדה הכי טובה בעיר = Das ist das beste Restaurant in der Stadt | Das ist das besten Restaurant in der Stadt | Das ist das bessere Restaurant in der Stadt | Das ist das beste Restaurant im Stadt
קניתי את השמלה הזולה יותר = Ich habe das billigere Kleid gekauft | Ich habe das billigeres Kleid gekauft | Ich habe das billiger Kleid gekauft | Ich bin das billigere Kleid gekauft
בחורף קר יותר מאשר בקיץ = Im Winter ist es kälter als im Sommer | Im Winter es ist kälter als im Sommer | Im Winter ist es kälter wie im Sommer | Im Winter ist es kalter als im Sommer
היום אני מרגיש טוב יותר = Heute fühle ich mich besser | Heute fühle ich mir besser | Heute ich fühle mich besser | Heute fühle ich mich guter || היום אני מרגישה טוב יותר =
הוא נתן לי את החתיכה הכי גדולה = Er hat mir das größte Stück gegeben | Er hat mich das größte Stück gegeben | Er hat mir das größten Stück gegeben | Er hat mir das größere Stück gegeben
איזה ספר מוצא חן בעיניך יותר? = Welches Buch gefällt dir besser? | Welches Buch gefällt dich besser? | Welches Buch gefällt dir mehr gut? | Welches Buch gefällt dir am besser?
הדירה החדשה שלנו גדולה יותר מהישנה = Unsere neue Wohnung ist größer als die alte | Unsere neue Wohnung ist größer wie die alte | Unsere neuen Wohnung ist größer als die alte | Unsere neue Wohnung ist großer als die alte
כשאני עייף, אני עובד לאט יותר = Wenn ich müde bin, arbeite ich langsamer | Wenn ich müde bin, ich arbeite langsamer | Wenn ich müde bin, arbeite ich langsamerer | Wenn ich bin müde, arbeite ich langsamer || כשאני עייפה, אני עובדת לאט יותר =
הוא הבן הכי צעיר שלהם = Er ist ihr jüngster Sohn | Er ist ihr jüngste Sohn | Er ist ihren jüngsten Sohn | Er ist ihr jungster Sohn
אני רוצה לגור קרוב יותר לים = Ich will näher am Meer wohnen | Ich will naher am Meer wohnen | Ich will näher am Meer wohne | Ich will mehr nah am Meer wohnen
אנחנו צריכים יותר זמן = Wir brauchen mehr Zeit | Wir brauchen mehrere Zeit | Wir brauchen vieler Zeit | Wir brauchen meiste Zeit || אנחנו צריכות יותר זמן =
אחותי גבוהה ממני, אבל אני מבוגר ממנה = Meine Schwester ist größer, aber ich bin älter | Meine Schwester ist größer, aber ich älter bin | Meine Schwester ist großer, aber ich bin älter | Meine Schwester ist größer, aber ich bin alter || אחותי גבוהה ממני, אבל אני מבוגרת ממנה =
`,
});

// -----------------------------------------------------------------------------
// 26. Präteritum
// -----------------------------------------------------------------------------
deLevel({
  id: "de-praeteritum",
  hebrew: "עבר פשוט (Präteritum): war, hatte, ging",
  german: "Präteritum: war, hatte, ging",
  words: `
// --- war ---
הייתי = ich war | ich wäre | ich warte | ich wart # sein, Präteritum
היית = du warst | du wart | du warest | du war # sein, Präteritum
הוא היה = er war | er wart | er warst | er ware # sein, Präteritum
היינו = wir waren | wir war | wir wären | wir warten # sein, Präteritum
הייתם = ihr wart | ihr wars | ihr waren | ihr warst # sein, Präteritum
איפה היית אתמול? = Wo warst du gestern? | Wo wart du gestern? | Wo war du gestern? | Wo bist du gestern? # Präteritum
היה קר = Es war kalt | Es wart kalt | Es ist kalt | Es warte kalt # Präteritum
// --- hatte ---
היה לי = ich hatte | ich hätte | ich hat | ich habte # haben, Präteritum
היה לך = du hattest | du hatst | du hättest | du hatte # haben, Präteritum
היה לה = sie hatte | sie hattet | sie hat | sie hatt # haben, Präteritum
היה לנו = wir hatten | wir hattet | wir hätten | wir hatte # haben, Präteritum
לא היה לי זמן = Ich hatte keine Zeit | Ich hatte nicht Zeit | Ich hätte keine Zeit | Ich habte keine Zeit # Präteritum
// --- es gab ---
היו שם הרבה אנשים = Es gab dort viele Leute | Es gibt dort viele Leute | Es gaben dort viele Leute | Es gebte dort viele Leute # es gibt, Präteritum
לא היה חלב = Es gab keine Milch | Es gab kein Milch | Es gaben keine Milch | Es gibt keine Milch # es gibt, Präteritum
// --- modal verbs ---
יכולתי = ich konnte | ich könnte | ich kannte | ich konnt # können, Präteritum
הייתי צריך לעבוד = Ich musste arbeiten | Ich müsste arbeiten | Ich musste arbeitet | Ich muss arbeiten # Präteritum || הייתי צריכה לעבוד =
רצינו לבוא = Wir wollten kommen | Wir wollen kommen | Wir wollte kommen | Wir wollten gekommen # Präteritum
היה מותר לה לצאת = Sie durfte ausgehen | Sie darf ausgehen | Sie dürfte ausgehen | Sie durft ausgehen # Präteritum
לא יכולתם לבוא? = Konntet ihr nicht kommen? | Konntest ihr nicht kommen? | Könnt ihr nicht kommen? | Konnten ihr nicht kommen? # Präteritum
מה רצית? = Was wolltest du? | Was wollest du? | Was willst du? | Was wolltet du? # Präteritum
// --- regular verbs: -te ---
הוא אמר = er sagte | er sagt | er sagtet | er sagten # sagen, Präteritum
עשינו = wir machten | wir machen | wir machte | wir machtet # machen, Präteritum
שיחקתי = ich spielte | ich spielt | ich spielten | ich spiele # spielen, Präteritum
היא עבדה = sie arbeitete | sie arbeitet | sie arbeitte | sie arbeiteten # arbeiten, Präteritum
הם גרו בברלין = Sie wohnten in Berlin | Sie wohnen in Berlin | Sie wohnte in Berlin | Sie wohntet in Berlin # Präteritum
קנית לחם? = Kauftest du Brot? | Kaufst du Brot? | Kauftet du Brot? | Kaufte du Brot? # Präteritum
// --- irregular verbs ---
הלכתי = ich ging | ich gang | ich gehte | ich gingte # gehen, Präteritum
הוא בא אתמול = Er kam gestern | Er kommt gestern | Er kommte gestern | Er kamt gestern # Präteritum
ראיתי אותו = Ich sah ihn | Ich sieh ihn | Ich sehte ihn | Ich sahte ihn # Präteritum
היא נסעה לעיר = Sie fuhr in die Stadt | Sie fahrte in die Stadt | Sie fuhrt in die Stadt | Sie fährt in die Stadt # Präteritum
מצאנו את המפתח = Wir fanden den Schlüssel | Wir findeten den Schlüssel | Wir fand den Schlüssel | Wir fanden der Schlüssel # Präteritum
הוא לקח את הספר = Er nahm das Buch | Er nehmte das Buch | Er nahmt das Buch | Er nimmt das Buch # Präteritum
היא נתנה לי מתנה = Sie gab mir ein Geschenk | Sie gebte mir ein Geschenk | Sie gab mich ein Geschenk | Sie gibt mir ein Geschenk # Präteritum
לא ידעתי את זה = Das wusste ich nicht | Das wüsste ich nicht | Das wisste ich nicht | Das weißte ich nicht # Präteritum
הם עמדו בתחנה = Sie standen an der Haltestelle | Sie stehten an der Haltestelle | Sie standen an die Haltestelle | Sie stand an der Haltestelle # Präteritum
ישבנו בגינה = Wir saßen im Garten | Wir sitzten im Garten | Wir saßen in den Garten | Wir saßt im Garten # Präteritum
אתמול הכלב רץ בפארק = Gestern lief der Hund im Park | Gestern läuft der Hund im Park | Gestern laufte der Hund im Park | Gestern der Hund lief im Park # Präteritum
הוא אכל = er aß | er esste | er aßte | er isst # essen, Präteritum
היא שתתה = sie trank | sie trinkte | sie trankte | sie trinkt # trinken, Präteritum
הוא כתב מכתב = Er schrieb einen Brief | Er schreibte einen Brief | Er schrieb ein Brief | Er schreibt einen Brief # Präteritum
היא קראה ספר = Sie las ein Buch | Sie lies ein Buch | Sie lest ein Buch | Sie leste ein Buch # lesen, Präteritum
דיברנו גרמנית = Wir sprachen Deutsch | Wir sprechten Deutsch | Wir sprach Deutsch | Wir sprichten Deutsch # Präteritum
// --- separable verbs ---
התחלנו = wir fingen an | wir anfingen | wir fangten an | wir fangen an # anfangen, Präteritum
אתמול הוא קם מוקדם = Gestern stand er früh auf | Gestern aufstand er früh | Gestern stehte er früh auf | Gestern er stand früh auf # Präteritum
התקשרתי אליה = Ich rief sie an | Ich anrief sie | Ich rufte sie an | Ich rief ihr an # Präteritum
// --- in a story ---
היה היה פעם מלך = Es war einmal ein König | Es ist einmal ein König | Es war einmal einen König | Es wart einmal ein König
חשבתי שהוא בבית = Ich dachte, dass er zu Hause ist | Ich denkte, dass er zu Hause ist | Ich dachte, dass er ist zu Hause | Ich dachtete, dass er zu Hause ist # Präteritum
הוא פתח את הדלת וראה כלב = Er machte die Tür auf und sah einen Hund | Er machte die Tür auf und sehte einen Hund | Er aufmachte die Tür und sah einen Hund | Er machte die Tür auf und sah ein Hund # Präteritum
כשהייתי ילד, גרתי בחיפה = Als ich ein Kind war, wohnte ich in Haifa | Wenn ich ein Kind war, wohnte ich in Haifa | Als ich war ein Kind, wohnte ich in Haifa | Als ich ein Kind war, ich wohnte in Haifa # Präteritum || כשהייתי ילדה, גרתי בחיפה =
// --- more practice ---
היא אמרה לא = Sie sagte nein | Sie sagt nein | Sie sagtet nein | Sie sagten nein # Präteritum
הם באו מאוחר = Sie kamen spät | Sie kommten spät | Sie kam spät | Sie kamt spät # Präteritum
ידעת את זה? = Wusstest du das? | Wisstest du das? | Weißtest du das? | Wusstet du das? # Präteritum
הוא עמד ליד הדלת = Er stand an der Tür | Er stehte an der Tür | Er stand an die Tür | Er standt an der Tür # Präteritum
חשבנו = wir dachten | wir denkten | wir dacht | wir dächten # denken, Präteritum
הלכנו הביתה = Wir gingen nach Hause | Wir gehten nach Hause | Wir ging nach Hause | Wir gingen zu Hause # Präteritum
הם נסעו לים = Sie fuhren ans Meer | Sie fahrten ans Meer | Sie fuhr ans Meer | Sie fuhren am Meer # Präteritum
הוא היה צריך ללכת = Er musste gehen | Er müsste gehen | Er musst gehen | Er mussten gehen # Präteritum
`,
  b: `
היה לנו בית גדול = Wir hatten ein großes Haus | Wir hatten einen großen Haus | Wir hatten ein großer Haus | Wir hätten ein großes Haus # Präteritum
לא יכולתי לבוא כי הייתי חולה = Ich konnte nicht kommen, weil ich krank war | Ich konnte nicht kommen, weil ich war krank | Ich konnte nicht kommen, weil ich krank wäre | Ich könnte nicht kommen, weil ich krank war # Präteritum
היה קר יותר מאתמול = Es war kälter als gestern | Es war kalter als gestern | Es war kälter wie gestern | Es wart kälter als gestern # Präteritum
היא אמרה שאין לה זמן = Sie sagte, dass sie keine Zeit hat | Sie sagt, dass sie keine Zeit hat | Sie sagte, dass sie hat keine Zeit | Sie sagtet, dass sie keine Zeit hat # Präteritum
כשהגענו, היה מאוחר = Als wir ankamen, war es spät | Wenn wir ankamen, war es spät | Als wir ankamen, es war spät | Als wir kamen an, war es spät # Präteritum, einmal
הוא שכח את המפתח שלו = Er vergaß seinen Schlüssel | Er vergesste seinen Schlüssel | Er vergaß sein Schlüssel | Er vergaßt seinen Schlüssel # Präteritum
הם ישבו ליד השולחן הגדול = Sie saßen am großen Tisch | Sie saßen am große Tisch | Sie saßen an den großen Tisch | Sie sitzten am großen Tisch # Präteritum
הייתי צריך לקום מוקדם = Ich musste früh aufstehen | Ich müsste früh aufstehen | Ich musste früh aufstand | Ich musste aufstehen früh # Präteritum || הייתי צריכה לקום מוקדם =
מי היה החבר הכי טוב שלך? = Wer war dein bester Freund? | Wer war deinen besten Freund? | Wer war dein beste Freund? | Wer wart dein bester Freund? # Präteritum
נסענו ברכבת לווינה = Wir fuhren mit dem Zug nach Wien | Wir fahrten mit dem Zug nach Wien | Wir fuhren mit den Zug nach Wien | Wir fuhren mit dem Zug zu Wien # Präteritum
היא התלבשה ויצאה = Sie zog sich an und ging | Sie zog ihr an und ging | Sie anzog sich und ging | Sie ziehte sich an und ging # Präteritum
לא ידעתי איפה הוא גר = Ich wusste nicht, wo er wohnte | Ich wusste nicht, wo wohnte er | Ich wisste nicht, wo er wohnte | Ich wusste nicht, wohin er wohnte # Präteritum
היו שם הרבה ילדים קטנים = Es gab dort viele kleine Kinder | Es gab dort viele kleinen Kinder | Es gab dort viele kleiner Kinder | Es gaben dort viele kleine Kinder # Präteritum
הוא נתן לאחותו את הספר = Er gab seiner Schwester das Buch | Er gab seine Schwester das Buch | Er gab seiner Schwester den Buch | Er gibt seiner Schwester das Buch # Präteritum
`,
});

// -----------------------------------------------------------------------------
// 27. Futur mit werden + zu-Infinitiv
// -----------------------------------------------------------------------------
deLevel({
  id: "de-future-zu",
  hebrew: "עתיד עם werden, ו־zu לפני שם הפועל",
  german: "Futur mit werden und zu + Infinitiv",
  words: `
// --- werden + infinitive ---
אני אבוא = ich werde kommen | ich wird kommen | ich werde komme | ich werde gekommen # werden
אתה תבוא? = Wirst du kommen? | Werdest du kommen? | Wirst du kommst? | Wird du kommen? # werden
היא תעבוד = sie wird arbeiten | sie werdet arbeiten | sie wird arbeitet | sie wirst arbeiten # werden
נלך = wir werden gehen | wir wird gehen | wir werden gehe | wir werdet gehen # werden
אתם תעשו את זה = Ihr werdet das machen | Ihr wird das machen | Ihr werden das machen | Ihr werdet das macht # werden
הם יראו = sie werden sehen | sie wird sehen | sie werden sieht | sie werdet sehen # werden
אני אהיה בבית = Ich werde zu Hause sein | Ich wird zu Hause sein | Ich werde zu Hause bin | Ich werde sein zu Hause # werden
מחר ירד גשם = Morgen wird es regnen | Morgen es wird regnen | Morgen wird es regnet | Morgen wird regnen es # werden
מחר אני אלך לבית הספר = Morgen werde ich zur Schule gehen | Morgen ich werde zur Schule gehen | Morgen werde ich zur Schule gehe | Morgen wird ich zur Schule gehen # werden
מה תעשה בקיץ? = Was wirst du im Sommer machen? | Was wirst du im Sommer machst? | Was wird du im Sommer machen? | Was du wirst im Sommer machen? # werden
לא אשכח את זה = Ich werde das nicht vergessen | Ich werde nicht das vergessen | Ich werde das nicht vergesse | Ich wird das nicht vergessen # werden
הוא יבוא מחר? = Wird er morgen kommen? | Werdet er morgen kommen? | Wird er morgen kommt? | Wird morgen er kommen? # werden
בשנה הבאה אגור בברלין = Nächstes Jahr werde ich in Berlin wohnen | Nächstes Jahr ich werde in Berlin wohnen | Nächstes Jahr werde ich in Berlin wohne | Nächstes Jahr wird ich in Berlin wohnen # werden
הם לא יבואו = Sie werden nicht kommen | Sie werden kommen nicht | Sie werden nicht kommt | Sie wird nicht kommen # werden
// --- zu + infinitive ---
קשה ללמוד גרמנית = Es ist schwer, Deutsch zu lernen | Es ist schwer, Deutsch lernen | Es ist schwer, zu Deutsch lernen | Es ist schwer, Deutsch zu lerne
אין לי זמן לקרוא = Ich habe keine Zeit zu lesen | Ich habe keine Zeit lesen | Ich habe keine Zeit zu liest | Ich habe keine Zeit um lesen
אין לי זמן לעשות את זה = Ich habe keine Zeit, das zu machen | Ich habe keine Zeit, das machen | Ich habe keine Zeit, zu das machen | Ich habe keine Zeit, das zu macht
אני מתחיל לעבוד = Ich fange an zu arbeiten | Ich fange an arbeiten | Ich anfange zu arbeiten | Ich fange an zu arbeite || אני מתחילה לעבוד =
הוא מנסה לישון = Er versucht zu schlafen | Er versucht schlafen | Er versucht zu schläft | Er zu versucht schlafen
היא הפסיקה לעשן = Sie hat aufgehört zu rauchen | Sie hat aufgehört rauchen | Sie ist aufgehört zu rauchen | Sie hat zu aufgehört rauchen # Perfekt
שכחתי להתקשר אליו = Ich habe vergessen, ihn anzurufen | Ich habe vergessen, ihn zu anrufen | Ich habe vergessen, ihn anrufen | Ich bin vergessen, ihn anzurufen # Perfekt
לא קל למצוא דירה = Es ist nicht leicht, eine Wohnung zu finden | Es ist nicht leicht, eine Wohnung finden | Es ist nicht leicht, zu eine Wohnung finden | Es ist nicht leicht, eine Wohnung zu fanden
אני מקווה לראות אותך בקרוב = Ich hoffe, dich bald zu sehen | Ich hoffe, dich bald sehen | Ich hoffe, dich zu bald sehen | Ich hoffe, dir bald zu sehen
זה כיף לשחות בים = Es macht Spaß, im Meer zu schwimmen | Es macht Spaß, im Meer schwimmen | Es macht Spaß, zu im Meer schwimmen | Es macht Spaß, im Meer zu schwimmt
// --- separable verbs: an-zu-rufen ---
להתקשר = anzurufen | zu anrufen | anrufenzu | anzuruft # zu + anrufen
לקום = aufzustehen | zu aufstehen | aufstehenzu | aufzusteht # zu + aufstehen
לעשות קניות = einzukaufen | zu einkaufen | einkaufenzu | einzukauft # zu + einkaufen
קשה לקום מוקדם = Es ist schwer, früh aufzustehen | Es ist schwer, früh zu aufstehen | Es ist schwer, früh aufstehen | Es ist schwer, früh aufzusteht
הוא מנסה להירדם = Er versucht einzuschlafen | Er versucht zu einschlafen | Er versucht einschlafen | Er versucht einzuschlaft
אל תשכח לסגור את הדלת! = Vergiss nicht, die Tür zuzumachen! | Vergiss nicht, die Tür zu zumachen! | Vergiss nicht, die Tür zumachen! | Vergiss nicht, zu die Tür zumachen!
// --- um ... zu: in order to ---
אני לומד גרמנית כדי לגור בברלין = Ich lerne Deutsch, um in Berlin zu wohnen | Ich lerne Deutsch, um in Berlin wohnen | Ich lerne Deutsch, für in Berlin zu wohnen | Ich lerne Deutsch, um zu in Berlin wohnen || אני לומדת גרמנית כדי לגור בברלין =
הוא חוסך כסף כדי לקנות מכונית = Er spart Geld, um ein Auto zu kaufen | Er spart Geld, um ein Auto kaufen | Er spart Geld, um zu ein Auto kaufen | Er spart Geld, für ein Auto zu kaufen
אני בא כדי לעזור = Ich komme, um zu helfen | Ich komme, um helfen | Ich komme, für zu helfen | Ich komme, zu um helfen || אני באה כדי לעזור =
נסענו לים כדי לשחות = Wir sind ans Meer gefahren, um zu schwimmen | Wir sind ans Meer gefahren, um schwimmen | Wir haben ans Meer gefahren, um zu schwimmen | Wir sind ans Meer gefahren, für zu schwimmen # Perfekt
היא קמה מוקדם כדי לעשות קניות = Sie steht früh auf, um einzukaufen | Sie steht früh auf, um zu einkaufen | Sie steht früh auf, um einkaufen | Sie steht früh auf, für einzukaufen # Präsens
// --- ohne ... zu: without ---
הוא הלך בלי להגיד שלום = Er ist gegangen, ohne Tschüss zu sagen | Er ist gegangen, ohne Tschüss sagen | Er ist gegangen, ohne zu Tschüss sagen | Er hat gegangen, ohne Tschüss zu sagen # Perfekt
אל תצא בלי לאכול! = Geh nicht, ohne zu essen! | Geh nicht, ohne essen! | Geh nicht, ohne zu isst! | Geh nicht, ohne zu gegessen!
היא עובדת בלי לדבר = Sie arbeitet, ohne zu sprechen | Sie arbeitet, ohne sprechen | Sie arbeitet, ohne zu spricht | Sie arbeitet, zu ohne sprechen
הוא נכנס בלי לדפוק = Er kommt herein, ohne zu klopfen | Er kommt herein, ohne klopfen | Er kommt herein, ohne zu klopft | Er kommt herein, für zu klopfen # Präsens
// --- more practice ---
אני אעשה את זה מחר = Ich werde das morgen machen | Ich wird das morgen machen | Ich werde das morgen mache | Ich werde morgen machen das # werden
את תאהבי את הסרט = Du wirst den Film mögen | Du wirst den Film magst | Du wird den Film mögen | Du wirst der Film mögen # werden, mögen
מה יקרה? = Was wird passieren? | Was wird passiert? | Was werden passieren? | Was wird passierst? # werden
אנחנו נראה = Wir werden sehen | Wir wird sehen | Wir werden sieht | Wir werdet sehen # werden
הוא לא יגיע בזמן = Er wird nicht pünktlich kommen | Er wird nicht pünktlich kommt | Er werdet nicht pünktlich kommen | Er wird nicht pünktlich gekommen # werden
אני מתחיל להבין = Ich fange an zu verstehen | Ich fange an verstehen | Ich anfange zu verstehen | Ich fange an zu verstehe || אני מתחילה להבין =
היא מנסה לעזור = Sie versucht zu helfen | Sie versucht helfen | Sie versucht zu hilft | Sie zu versucht helfen
אין לנו כסף לקנות מכונית = Wir haben kein Geld, ein Auto zu kaufen | Wir haben kein Geld, ein Auto kaufen | Wir haben kein Geld, zu ein Auto kaufen | Wir haben kein Geld, ein Auto zu kauft
חשוב לישון טוב = Es ist wichtig, gut zu schlafen | Es ist wichtig, gut schlafen | Es ist wichtig, gut zu schläft | Es ist wichtig, zu gut schlafen
יש לי הרבה מה לעשות = Ich habe viel zu tun | Ich habe viel tun | Ich habe viel zu tue | Ich habe zu tun viel
תפסיק לדבר! = Hör auf zu reden! | Hör auf reden! | Aufhör zu reden! | Hör zu auf reden!
קל להבין את זה = Es ist leicht, das zu verstehen | Es ist leicht, das verstehen | Es ist leicht, zu das verstehen | Es ist leicht, das zu versteht
לא שכחתי לעשות קניות = Ich habe nicht vergessen, einzukaufen | Ich habe nicht vergessen, zu einkaufen | Ich habe nicht vergessen, einkaufen | Ich bin nicht vergessen, einzukaufen # Perfekt
אני עובד כדי להרוויח כסף = Ich arbeite, um Geld zu verdienen | Ich arbeite, um Geld verdienen | Ich arbeite, für Geld zu verdienen | Ich arbeite, um zu Geld verdienen || אני עובדת כדי להרוויח כסף =
הוא הולך לסופר כדי לקנות חלב = Er geht zum Supermarkt, um Milch zu kaufen | Er geht zum Supermarkt, um Milch kaufen | Er geht zum Supermarkt, für Milch zu kaufen | Er geht zum Supermarkt, um zu Milch kaufen
היא הלכה בלי לאכול = Sie ist gegangen, ohne zu essen | Sie ist gegangen, ohne essen | Sie ist gegangen, ohne zu gegessen | Sie hat gegangen, ohne zu essen # Perfekt
אל תיסע בלי להתקשר! = Fahr nicht, ohne anzurufen! | Fahr nicht, ohne zu anrufen! | Fahr nicht, ohne anrufen! | Fahr nicht, anzurufen ohne!
`,
  b: `
אני אתקשר אליך מחר = Ich werde dich morgen anrufen | Ich werde dich morgen anzurufen | Ich werde dir morgen anrufen | Ich werde dich morgen angerufen # werden
מחר יהיה חם יותר = Morgen wird es wärmer sein | Morgen wird es wärmer ist | Morgen wird es warmer sein | Morgen es wird wärmer sein # werden
אני חושב שהוא יבוא = Ich glaube, dass er kommen wird | Ich glaube, dass er wird kommen | Ich glaube, dass er kommen werden | Ich glaube, dass wird er kommen # glauben, werden || אני חושבת שהוא יבוא =
אתמול היה קשה לקום = Gestern war es schwer, aufzustehen | Gestern es war schwer, aufzustehen | Gestern war es schwer, zu aufstehen | Gestern war es schwer, aufstehen # Präteritum
אני מנסה לדבר לאט יותר = Ich versuche, langsamer zu sprechen | Ich versuche, langsamer sprechen | Ich versuche, langsamer zu spreche | Ich versuche, langsam zu sprechen
היא שכחה לקנות לחם טרי = Sie hat vergessen, frisches Brot zu kaufen | Sie hat vergessen, frische Brot zu kaufen | Sie hat vergessen, frisches Brot kaufen | Sie hat vergessen, frisches Brot zu gekauft # Perfekt
הם יבואו כדי לעזור לנו = Sie werden kommen, um uns zu helfen | Sie werden kommen, um uns helfen | Sie werden kommen, um zu uns helfen | Sie werden kommen, um uns zu hilft # werden
אנחנו נתחתן בשנה הבאה = Wir werden nächstes Jahr heiraten | Wir wird nächstes Jahr heiraten | Wir werdet nächstes Jahr heiraten | Wir werden nächstes Jahr geheiratet # werden
אל תשכח להתלבש חם! = Vergiss nicht, dich warm anzuziehen! | Vergiss nicht, dich warm zu anziehen! | Vergiss nicht, dir warm anzuziehen! | Vergiss nicht, sich warm anzuziehen!
לא היה לי זמן לאכול = Ich hatte keine Zeit zu essen | Ich hatte keine Zeit essen | Ich hätte keine Zeit zu essen | Ich hatte keine Zeit zu gegessen # Präteritum
אם יהיה לי זמן, אבוא = Wenn ich Zeit habe, werde ich kommen | Wenn ich Zeit habe, ich werde kommen | Wenn ich habe Zeit, werde ich kommen | Wenn ich Zeit habe, werde ich komme # werden
הכי קל לנסוע ברכבת = Am einfachsten ist es, mit dem Zug zu fahren | Am einfachsten ist es, mit dem Zug fahren | Am einfachsten es ist, mit dem Zug zu fahren | Am einfachsten ist es, mit den Zug zu fahren
הוא הלך בלי לסגור את הדלת = Er ging, ohne die Tür zuzumachen | Er ging, ohne die Tür zu zumachen | Er ging, ohne die Tür zumachen | Er ging, ohne zu die Tür zumachen # Präteritum
אני שמח לראות אותך = Ich freue mich, dich zu sehen | Ich freue mich, dir zu sehen | Ich freue mir, dich zu sehen | Ich freue mich, dich sehen || אני שמחה לראות אותך =
הם יעברו לדירה גדולה יותר = Sie werden in eine größere Wohnung ziehen | Sie werden in einer größeren Wohnung ziehen | Sie werden in eine größere Wohnung ziehe | Sie werden in eine großere Wohnung ziehen # werden
`,
});

// -----------------------------------------------------------------------------
// 28. Konjunktiv II
// -----------------------------------------------------------------------------
deLevel({
  id: "de-konjunktiv",
  hebrew: "הייתי רוצה...: Konjunktiv II",
  german: "Konjunktiv II: würde, wäre, hätte",
  words: `
// --- würde + infinitive ---
הייתי בא = ich würde kommen | ich wurde kommen | ich werde kommen | ich würde komme # würde || הייתי באה =
היית עוזר לי? = Würdest du mir helfen? | Wurdest du mir helfen? | Würdest du mich helfen? | Würdest du mir hilfst? # würde
הוא היה קונה את זה = Er würde das kaufen | Er wurde das kaufen | Er würde das kauft | Er würdet das kaufen # würde
היינו נוסעים לים = Wir würden ans Meer fahren | Wir wurden ans Meer fahren | Wir würden ans Meer fahrt | Wir würden am Meer fahren # würde || היינו נוסעות לים =
מה היית עושה? = Was würdest du machen? | Was wurdest du machen? | Was würdest du machst? | Was würdet du machen? # würde
הייתי רוצה לנסוע לגרמניה = Ich würde gern nach Deutschland fahren | Ich wurde gern nach Deutschland fahren | Ich würde gern nach Deutschland fahre | Ich würde gern zu Deutschland fahren # würde
הם לא היו מבינים את זה = Sie würden das nicht verstehen | Sie wurden das nicht verstehen | Sie würden das nicht verstanden | Sie würde das nicht verstehen # würde
// --- wäre, hätte ---
הייתי שמח = Ich wäre froh | Ich war froh | Ich würde froh | Ich hätte froh # Konjunktiv || הייתי שמחה =
זה היה נהדר = Das wäre toll | Das war toll | Das würde toll | Das hätte toll # Konjunktiv
אילו הייתי עשיר = Wenn ich reich wäre | Wenn ich reich war | Wenn ich wäre reich | Wenn ich reich bin || אילו הייתי עשירה =
אילו היה לי כסף = Wenn ich Geld hätte | Wenn ich Geld hatte | Wenn ich hätte Geld | Wenn ich Geld habe
אילו היה לנו זמן = Wenn wir Zeit hätten | Wenn wir Zeit hatten | Wenn wir hätten Zeit | Wenn wir Zeit hättet
אילו הוא היה כאן = Wenn er hier wäre | Wenn er hier war | Wenn er wäre hier | Wenn er hier ist
// --- könnte, müsste, sollte ---
הייתי יכול = ich könnte | ich konnte | ich kann | ich kännte # Konjunktiv || הייתי יכולה =
היית יכול לעזור לי? = Könntest du mir helfen? | Konntest du mir helfen? | Könntest du mich helfen? | Könnest du mir helfen? # Konjunktiv
היינו יכולים ללכת לקולנוע = Wir könnten ins Kino gehen | Wir konnten ins Kino gehen | Wir könnten im Kino gehen | Wir könnten ins Kino gegangen # Konjunktiv || היינו יכולות ללכת לקולנוע =
הייתי צריך לעבוד יותר = Ich müsste mehr arbeiten | Ich musste mehr arbeiten | Ich müsste mehr arbeite | Ich müsstet mehr arbeiten # Konjunktiv (עכשיו, לא בעבר) || הייתי צריכה לעבוד יותר =
כדאי לך לישון יותר = Du solltest mehr schlafen | Du solltest mehr schläfst | Du solltest mehrere schlafen | Du solltet mehr schlafen
כדאי לך לנוח = Du solltest dich ausruhen | Du solltest dich ausruhst | Du solltest dir ausruhen | Du solltest sich ausruhen
כדאי לנו ללכת = Wir sollten gehen | Wir solltet gehen | Wir sollten gehe | Wir sollte gehen
// --- polite requests ---
הייתי רוצה קפה = Ich hätte gern einen Kaffee | Ich hatte gern einen Kaffee | Ich hätte gern ein Kaffee | Ich hätte gern einen Kaffees # haben
היית יכול לחזור על זה? = Könnten Sie das wiederholen? | Konnten Sie das wiederholen? | Könnten Sie das wiederholt? | Könntest Sie das wiederholen? # Sie
מה היית רוצה לשתות? = Was möchten Sie trinken? | Was mochten Sie trinken? | Was möchten Sie trinkt? | Was möchtet Sie trinken? # Sie
הייתי רוצה שני כרטיסים = Ich hätte gern zwei Karten | Ich hatte gern zwei Karten | Ich hätte gern zwei Karte | Ich hätte gern zwei Karten haben
היית יכול לסגור את הדלת? = Könntest du die Tür zumachen? | Konntest du die Tür zumachen? | Könntest du die Tür zuzumachen? | Könntest du die Tür machen zu? # Konjunktiv
// --- wishes: Ich wünschte ---
הלוואי שהיה לי כלב = Ich wünschte, ich hätte einen Hund | Ich wünschte, ich hatte einen Hund | Ich wünschte, ich hätte ein Hund | Ich wünschte, ich habe einen Hund
הלוואי שהייתי בבית = Ich wünschte, ich wäre zu Hause | Ich wünschte, ich war zu Hause | Ich wünschte, ich bin zu Hause | Ich wünschte, ich hätte zu Hause
הלוואי שהוא היה כאן = Ich wünschte, er wäre hier | Ich wünschte, er war hier | Ich wünschte, er ist hier | Ich wünschte, er hätte hier
הלוואי שיכולתי לבוא = Ich wünschte, ich könnte kommen | Ich wünschte, ich konnte kommen | Ich wünschte, ich kann kommen | Ich wünschte, ich könnte komme
// --- unreal conditions ---
אילו היה לי זמן, הייתי בא = Wenn ich Zeit hätte, würde ich kommen | Wenn ich Zeit hätte, ich würde kommen | Wenn ich Zeit hatte, würde ich kommen | Wenn ich hätte Zeit, würde ich kommen || אילו היה לי זמן, הייתי באה =
אילו הייתי ציפור, הייתי עף = Wenn ich ein Vogel wäre, würde ich fliegen | Wenn ich ein Vogel wäre, ich würde fliegen | Wenn ich ein Vogel war, würde ich fliegen | Wenn ich ein Vogel wäre, wurde ich fliegen || אילו הייתי ציפור, הייתי עפה =
אילו היא הייתה כאן, היא הייתה עוזרת = Wenn sie hier wäre, würde sie helfen | Wenn sie hier wäre, sie würde helfen | Wenn sie hier war, würde sie helfen | Wenn sie wäre hier, würde sie helfen
אילו היה לנו כסף, היינו קונים בית = Wenn wir Geld hätten, würden wir ein Haus kaufen | Wenn wir Geld hätten, wir würden ein Haus kaufen | Wenn wir Geld hatten, würden wir ein Haus kaufen | Wenn wir hätten Geld, würden wir ein Haus kaufen || אילו היה לנו כסף, היינו קונות בית =
אילו לא ירד גשם, היינו בחוץ = Wenn es nicht regnen würde, wären wir draußen | Wenn es nicht regnen würde, wir wären draußen | Wenn es nicht regnen wurde, wären wir draußen | Wenn es würde nicht regnen, wären wir draußen
// --- an deiner Stelle ---
במקומך הייתי הולך לרופא = An deiner Stelle würde ich zum Arzt gehen | An deiner Stelle ich würde zum Arzt gehen | An deiner Stelle würde ich zum Arzt gehe | An deiner Stelle wurde ich zum Arzt gehen || במקומך הייתי הולכת לרופא =
אני במקומך לא הייתי קונה את זה = Ich an deiner Stelle würde das nicht kaufen | Ich an deiner Stelle wurde das nicht kaufen | Ich an deiner Stelle würde das nicht kaufe | Ich an deine Stelle würde das nicht kaufen
הייתי שמח אם תבוא = Ich würde mich freuen, wenn du kommst | Ich wurde mich freuen, wenn du kommst | Ich würde mir freuen, wenn du kommst | Ich würde mich freuen, wenn kommst du || הייתי שמחה אם תבוא =
// --- more practice ---
(אילו) היינו = wir wären | wir waren | wir würden | wir wärt # Konjunktiv
(אילו) היה לך = du hättest | du hattest | du hast | du hätten # Konjunktiv
(אילו) הוא היה = er wäre | er war | er würde | er wärst # Konjunktiv
הם היו יכולים = sie könnten | sie konnten | sie können | sie könnte # Konjunktiv (לא עבר)
היית צריך ללמוד = Du müsstest lernen | Du musstest lernen | Du müsstest lernst | Du müsste lernen # Konjunktiv (עכשיו, לא בעבר)
כדאי לכם לבוא = Ihr solltet kommen | Ihr solltet kommt | Ihr sollten kommen | Ihr solltest kommen
זה היה טוב יותר = Das wäre besser | Das war besser | Das würde besser | Das hätte besser # Konjunktiv
אולי נשתה קפה? = Wir könnten einen Kaffee trinken | Wir konnten einen Kaffee trinken | Wir könnten ein Kaffee trinken | Wir könnten einen Kaffee getrunken # Konjunktiv
היית יכול לתת לי את המלח? = Könntest du mir das Salz geben? | Könntest du mich das Salz geben? | Konntest du mir das Salz geben? | Könntest du mir das Salz gibst? # Konjunktiv
הייתי רוצה לשאול שאלה = Ich würde gern eine Frage stellen | Ich wurde gern eine Frage stellen | Ich würde gern eine Frage stelle | Ich würde gern einen Frage stellen # würde
הלוואי שהיה לנו יותר זמן = Ich wünschte, wir hätten mehr Zeit | Ich wünschte, wir hatten mehr Zeit | Ich wünschte, wir haben mehr Zeit | Ich wünschte, wir hätten mehrere Zeit
אילו הייתי אתה = Wenn ich du wäre | Wenn ich du war | Wenn ich dich wäre | Wenn ich du bin
אילו הוא היה בא, הייתי שמח = Wenn er kommen würde, wäre ich froh | Wenn er kommen würde, ich wäre froh | Wenn er kommen wurde, wäre ich froh | Wenn er würde kommen, wäre ich froh || אילו הוא היה בא, הייתי שמחה =
אילו היה לו זמן, הוא היה עוזר = Wenn er Zeit hätte, würde er helfen | Wenn er Zeit hätte, er würde helfen | Wenn er Zeit hatte, würde er helfen | Wenn er hätte Zeit, würde er helfen
מה היית עושה במקומי? = Was würdest du an meiner Stelle machen? | Was würdest du an meiner Stelle machst? | Was wurdest du an meiner Stelle machen? | Was würdest du an mein Stelle machen?
מה הייתם עושים עם מיליון? = Was würdet ihr mit einer Million machen? | Was würdest ihr mit einer Million machen? | Was würden ihr mit einer Million machen? | Was würdet ihr mit einer Million macht?
היית בא איתי? = Würdest du mitkommen? | Wurdest du mitkommen? | Würdest du mitkommst? | Würdest du kommen mit? # würde
כדאי לך לשתות יותר מים = Du solltest mehr Wasser trinken | Du solltest mehr Wasser trinkst | Du solltest mehrere Wasser trinken | Du solltet mehr Wasser trinken
`,
  b: `
אילו היה לי בית גדול יותר = Wenn ich ein größeres Haus hätte | Wenn ich ein größeren Haus hätte | Wenn ich ein größeres Haus hatte | Wenn ich hätte ein größeres Haus
אילו לא היה כל כך קר, היינו שוחים = Wenn es nicht so kalt wäre, würden wir schwimmen | Wenn es nicht so kalt wäre, wir würden schwimmen | Wenn es nicht so kalt war, würden wir schwimmen | Wenn es nicht so kalt wäre, würden wir schwimmt || אילו לא היה כל כך קר, היינו שוחות =
הייתי שמח לראות אותך = Ich würde mich freuen, dich zu sehen | Ich würde mich freuen, dich sehen | Ich würde mir freuen, dich zu sehen | Ich wurde mich freuen, dich zu sehen || הייתי שמחה לראות אותך =
היית יכול לפתוח את החלון? = Könntest du das Fenster aufmachen? | Könntest du das Fenster aufzumachen? | Könntest du den Fenster aufmachen? | Könntest du das Fenster machen auf? # Konjunktiv
במקומך הייתי לוקח את הרכבת המהירה יותר = An deiner Stelle würde ich den schnelleren Zug nehmen | An deiner Stelle würde ich den schnelleren Zug nimmt | An deiner Stelle würde ich den schnellere Zug nehmen | An deiner Stelle würde ich dem schnelleren Zug nehmen || במקומך הייתי לוקחת את הרכבת המהירה יותר =
הלוואי שהייתי גבוה יותר = Ich wünschte, ich wäre größer | Ich wünschte, ich wäre großer | Ich wünschte, ich wäre mehr groß | Ich wünschte, ich war größer || הלוואי שהייתי גבוהה יותר =
כדאי לך להתלבש חם יותר = Du solltest dich wärmer anziehen | Du solltest dich wärmer anzuziehen | Du solltest dir wärmer anziehen | Du solltest dich warmer anziehen
הייתי בא, אבל אין לי זמן = Ich würde kommen, aber ich habe keine Zeit | Ich würde kommen, aber habe ich keine Zeit | Ich wurde kommen, aber ich habe keine Zeit | Ich würde kommen, aber ich habe kein Zeit || הייתי באה, אבל אין לי זמן =
אילו היה לך כסף, מה היית קונה? = Wenn du Geld hättest, was würdest du kaufen? | Wenn du Geld hättest, was du würdest kaufen? | Wenn du Geld hattest, was würdest du kaufen? | Wenn du Geld hättest, was wurdest du kaufen?
הוא היה בא איתנו, אילו היה יכול = Er würde mitkommen, wenn er könnte | Er würde mitkommen, wenn er kann | Er würde mitkommen, wenn er konnte | Er würde mitkommen, wenn könnte er
כדאי שנצא מוקדם יותר = Wir sollten früher losgehen | Wir sollten früher losgehe | Wir solltet früher losgehen | Wir sollten mehr früh losgehen
היית יכול לדבר לאט יותר? = Könnten Sie langsamer sprechen? | Könnten Sie langsam sprechen? | Könnten Sie langsamer sprecht? | Könntest Sie langsamer sprechen? # Sie
הייתי רוצה לגור בעיר גדולה = Ich würde gern in einer großen Stadt wohnen | Ich würde gern in einer große Stadt wohnen | Ich würde gern in eine große Stadt wohnen | Ich wurde gern in einer großen Stadt wohnen
אילו הייתי יודע את המספר שלו, הייתי מתקשר אליו = Wenn ich seine Nummer wüsste, würde ich ihn anrufen | Wenn ich seine Nummer wusste, würde ich ihn anrufen | Wenn ich seine Nummer wüsste, würde ich ihm anrufen | Wenn ich seine Nummer wüsste, ich würde ihn anrufen || אילו הייתי יודעת את המספר שלו, הייתי מתקשרת אליו =
`,
});

// -----------------------------------------------------------------------------
// 29. Relativsätze
// -----------------------------------------------------------------------------
deLevel({
  id: "de-relative",
  hebrew: "משפט זיקה: האיש ש...",
  german: "Relativsätze: der Mann, der …",
  words: `
// --- der, die, das (nominative) ---
האיש שעומד שם = der Mann, der dort steht | der Mann, die dort steht | der Mann, den dort steht | der Mann, der steht dort
האישה שגרה כאן = die Frau, die hier wohnt | die Frau, der hier wohnt | die Frau, das hier wohnt | die Frau, die wohnt hier
הילד שמשחק בגינה = das Kind, das im Garten spielt | das Kind, der im Garten spielt | das Kind, dass im Garten spielt | das Kind, das spielt im Garten
האנשים שעובדים כאן = die Leute, die hier arbeiten | die Leute, der hier arbeiten | die Leute, denen hier arbeiten | die Leute, die arbeiten hier
הכלב שנובח = der Hund, der bellt | der Hund, das bellt | der Hund, den bellt | der Hund, bellt der
יש לי חבר שגר בווינה = Ich habe einen Freund, der in Wien wohnt | Ich habe einen Freund, den in Wien wohnt | Ich habe einen Freund, der wohnt in Wien | Ich habe einen Freund, dem in Wien wohnt
אני מכיר אישה שמדברת שש שפות = Ich kenne eine Frau, die sechs Sprachen spricht | Ich kenne eine Frau, der sechs Sprachen spricht | Ich kenne eine Frau, die spricht sechs Sprachen | Ich kenne eine Frau, die sechs Sprachen sprecht || אני מכירה אישה שמדברת שש שפות =
// --- den, die, das (accusative) ---
הספר שאני קורא = das Buch, das ich lese | das Buch, den ich lese | das Buch, das lese ich | das Buch, dem ich lese || הספר שאני קוראת =
הסרט שראיתי = der Film, den ich gesehen habe | der Film, der ich gesehen habe | der Film, den ich habe gesehen | der Film, dem ich gesehen habe
המכונית שהוא קנה = das Auto, das er gekauft hat | das Auto, den er gekauft hat | das Auto, das er hat gekauft | das Auto, dass er gekauft hat
העוגה שאמא אופה = der Kuchen, den Mama backt | der Kuchen, der Mama backt | der Kuchen, den backt Mama | der Kuchen, dem Mama backt
החברים שהזמנו = die Freunde, die wir eingeladen haben | die Freunde, denen wir eingeladen haben | die Freunde, die wir haben eingeladen | die Freunde, den wir eingeladen haben
השמלה שהיא לובשת = das Kleid, das sie trägt | das Kleid, die sie trägt | das Kleid, das trägt sie | das Kleid, den sie trägt
// --- dem, der, denen (dative) ---
האיש שאני עוזר לו = der Mann, dem ich helfe | der Mann, den ich helfe | der Mann, der ich helfe | der Mann, dem helfe ich || האיש שאני עוזרת לו =
הילדים שנתתי להם מתנות = die Kinder, denen ich Geschenke gegeben habe | die Kinder, den ich Geschenke gegeben habe | die Kinder, die ich Geschenke gegeben habe | die Kinder, denen ich Geschenke habe gegeben
החברים שאני עוזר להם = die Freunde, denen ich helfe | die Freunde, den ich helfe | die Freunde, die ich helfe | die Freunde, denen helfe ich || החברים שאני עוזרת להם =
האישה שהספר שייך לה = die Frau, der das Buch gehört | die Frau, die das Buch gehört | die Frau, dem das Buch gehört | die Frau, der gehört das Buch
// --- with a preposition ---
האישה שאני מדבר איתה = die Frau, mit der ich spreche | die Frau, mit die ich spreche | die Frau, mit dem ich spreche | die Frau, mit der spreche ich || האישה שאני מדברת איתה =
החבר שאני גר אצלו = der Freund, bei dem ich wohne | der Freund, bei den ich wohne | der Freund, bei der ich wohne | der Freund, bei dem wohne ich || החבר שאני גרה אצלו =
האוטובוס שאני נוסע בו = der Bus, mit dem ich fahre | der Bus, mit den ich fahre | der Bus, mit der ich fahre | der Bus, mit dem fahre ich || האוטובוס שאני נוסעת בו =
העיר שאני בא ממנה = die Stadt, aus der ich komme | die Stadt, aus die ich komme | die Stadt, aus dem ich komme | die Stadt, aus der komme ich || העיר שאני באה ממנה =
החבר שאני מחכה לו = der Freund, auf den ich warte | der Freund, auf dem ich warte | der Freund, auf der ich warte | der Freund, auf den warte ich
הנושא שאני מתעניין בו = das Thema, für das ich mich interessiere | das Thema, für den ich mich interessiere | das Thema, für das ich mir interessiere | das Thema, für das interessiere ich mich || הנושא שאני מתעניינת בו =
// --- was ---
כל מה שאני יודע = alles, was ich weiß | alles, wo ich weiß | alles, was ich wisse | alles, was weiß ich || כל מה שאני יודעת =
זה כל מה שיש לי = Das ist alles, was ich habe | Das ist alles, wer ich habe | Das ist alles, was habe ich | Das ist alles, wo ich habe
משהו שאני לא מבין = etwas, was ich nicht verstehe | etwas, wo ich nicht verstehe | etwas, was ich verstehe nicht | etwas, der ich nicht verstehe || משהו שאני לא מבינה =
// --- wo: places ---
העיר שבה אני גר = die Stadt, wo ich wohne | die Stadt, wo wohne ich | die Stadt, wohin ich wohne | die Stadt, wer ich wohne || העיר שבה אני גרה =
המקום שבו נפגשנו = der Ort, wo wir uns getroffen haben | der Ort, wo wir haben uns getroffen | der Ort, wohin wir uns getroffen haben | der Ort, wo wir sich getroffen haben
// --- in the middle of the sentence ---
האיש שעומד שם הוא המורה שלי = Der Mann, der dort steht, ist mein Lehrer | Der Mann, die dort steht, ist mein Lehrer | Der Mann, der dort steht, mein Lehrer ist | Der Mann, der steht dort, ist mein Lehrer
הספר שקניתי מעניין = Das Buch, das ich gekauft habe, ist interessant | Das Buch, den ich gekauft habe, ist interessant | Das Buch, das ich gekauft habe, interessant ist | Das Buch, das ich habe gekauft, ist interessant
איפה המפתח שהיה על השולחן? = Wo ist der Schlüssel, der auf dem Tisch war? | Wo ist der Schlüssel, den auf dem Tisch war? | Wo ist der Schlüssel, der war auf dem Tisch? | Wo ist der Schlüssel, das auf dem Tisch war?
// --- als, wenn, wann ---
כשהייתי בגרמניה, דיברתי גרמנית = Als ich in Deutschland war, sprach ich Deutsch | Wenn ich in Deutschland war, sprach ich Deutsch | Wann ich in Deutschland war, sprach ich Deutsch | Als ich in Deutschland war, ich sprach Deutsch # Präteritum, einmal
כל פעם שיורד גשם, אני נשאר בבית = Immer wenn es regnet, bleibe ich zu Hause | Immer als es regnet, bleibe ich zu Hause | Immer wann es regnet, bleibe ich zu Hause | Immer wenn es regnet, ich bleibe zu Hause || כל פעם שיורד גשם, אני נשארת בבית =
אני לא יודע מתי הוא יבוא = Ich weiß nicht, wann er kommt | Ich weiß nicht, wenn er kommt | Ich weiß nicht, als er kommt | Ich weiß nicht, wann kommt er || אני לא יודעת מתי הוא יבוא =
כשהגענו לברלין, היה קר = Als wir nach Berlin kamen, war es kalt | Wenn wir nach Berlin kamen, war es kalt | Wann wir nach Berlin kamen, war es kalt | Als wir nach Berlin kamen, es war kalt # Präteritum, einmal
מתי אתה קם? = Wann stehst du auf? | Wenn stehst du auf? | Als stehst du auf? | Wann du stehst auf?
// --- more practice ---
המורה שמלמד אותנו = der Lehrer, der uns unterrichtet | der Lehrer, den uns unterrichtet | der Lehrer, der unterrichtet uns | der Lehrer, die uns unterrichtet
החתולה שישנה על הספה = die Katze, die auf dem Sofa schläft | die Katze, der auf dem Sofa schläft | die Katze, die schläft auf dem Sofa | die Katze, das auf dem Sofa schläft
הבית שעומד שם = das Haus, das dort steht | das Haus, der dort steht | das Haus, das steht dort | das Haus, dass dort steht
הילדים שמשחקים בחוץ = die Kinder, die draußen spielen | die Kinder, denen draußen spielen | die Kinder, die spielen draußen | die Kinder, das draußen spielen
האיש שאני רואה = der Mann, den ich sehe | der Mann, der ich sehe | der Mann, dem ich sehe | der Mann, den sehe ich
האישה שהוא אוהב = die Frau, die er liebt | die Frau, der er liebt | die Frau, den er liebt | die Frau, die liebt er
העוגה שאכלנו = der Kuchen, den wir gegessen haben | der Kuchen, der wir gegessen haben | der Kuchen, den wir haben gegessen | der Kuchen, dem wir gegessen haben
המכתבים שכתבתי = die Briefe, die ich geschrieben habe | die Briefe, den ich geschrieben habe | die Briefe, denen ich geschrieben habe | die Briefe, die ich habe geschrieben
התיק שאני מחפש = die Tasche, die ich suche | die Tasche, der ich suche | die Tasche, den ich suche | die Tasche, die suche ich || התיק שאני מחפשת =
האיש שאני נותן לו את הספר = der Mann, dem ich das Buch gebe | der Mann, den ich das Buch gebe | der Mann, der ich das Buch gebe | der Mann, dem gebe ich das Buch || האיש שאני נותנת לו את הספר =
החברה שאני כותב לה = die Freundin, der ich schreibe | die Freundin, die ich schreibe | die Freundin, dem ich schreibe | die Freundin, der schreibe ich || החברה שאני כותבת לה =
הילד שהכדור שייך לו = das Kind, dem der Ball gehört | das Kind, das der Ball gehört | das Kind, den der Ball gehört | das Kind, dem gehört der Ball
החברים שאני נוסע איתם = die Freunde, mit denen ich fahre | die Freunde, mit den ich fahre | die Freunde, mit die ich fahre | die Freunde, mit denen fahre ich || החברים שאני נוסעת איתם =
הכיסא שאתה יושב עליו = der Stuhl, auf dem du sitzt | der Stuhl, auf den du sitzt | der Stuhl, auf der du sitzt | der Stuhl, auf dem sitzt du
החדר שאנחנו ישנים בו = das Zimmer, in dem wir schlafen | das Zimmer, in das wir schlafen | das Zimmer, in der wir schlafen | das Zimmer, in dem schlafen wir || החדר שאנחנו ישנות בו =
כל מה שאתה רוצה = alles, was du willst | alles, wo du willst | alles, was willst du | alles, was du wollen
המסעדה שבה אכלנו = das Restaurant, wo wir gegessen haben | das Restaurant, wo wir haben gegessen | das Restaurant, wohin wir gegessen haben | das Restaurant, wo wir gegessen sind
הארץ שבה נולדתי = das Land, wo ich geboren bin | das Land, wo ich bin geboren | das Land, wohin ich geboren bin | das Land, wo ich geboren habe
הילדה שיושבת שם היא אחותי = Das Mädchen, das dort sitzt, ist meine Schwester | Das Mädchen, der dort sitzt, ist meine Schwester | Das Mädchen, das dort sitzt, meine Schwester ist | Das Mädchen, das sitzt dort, ist meine Schwester
`,
  b: `
זה הסרט הכי טוב שראיתי = Das ist der beste Film, den ich gesehen habe | Das ist der beste Film, der ich gesehen habe | Das ist der beste Film, den ich habe gesehen | Das ist der besten Film, den ich gesehen habe
האיש שדיברתי איתו היה נחמד = Der Mann, mit dem ich gesprochen habe, war nett | Der Mann, mit den ich gesprochen habe, war nett | Der Mann, mit dem ich gesprochen habe, nett war | Der Mann, mit dem ich gesprochen bin, war nett
הייתי רוצה מכונית שלא עולה הרבה = Ich hätte gern ein Auto, das nicht viel kostet | Ich hätte gern ein Auto, der nicht viel kostet | Ich hätte gern ein Auto, das kostet nicht viel | Ich hatte gern ein Auto, das nicht viel kostet
אנחנו מחפשים דירה שיש לה גינה = Wir suchen eine Wohnung, die einen Garten hat | Wir suchen eine Wohnung, der einen Garten hat | Wir suchen eine Wohnung, die hat einen Garten | Wir suchen eine Wohnung, die ein Garten hat || אנחנו מחפשות דירה שיש לה גינה =
האישה שגרה לידנו היא רופאה = Die Frau, die neben uns wohnt, ist Ärztin | Die Frau, der neben uns wohnt, ist Ärztin | Die Frau, die neben uns wohnt, Ärztin ist | Die Frau, die neben uns wohnen, ist Ärztin
הילדים שעזרנו להם היו שמחים = Die Kinder, denen wir geholfen haben, waren froh | Die Kinder, die wir geholfen haben, waren froh | Die Kinder, denen wir geholfen haben, froh waren | Die Kinder, denen wir geholfen sind, waren froh
זה המקום שבו אני רוצה לגור = Das ist der Ort, wo ich wohnen will | Das ist der Ort, wo ich will wohnen | Das ist der Ort, wohin ich wohnen will | Das ist der Ort, wo ich wohnen wollen
זה כל מה שאני צריך לדעת = Das ist alles, was ich wissen muss | Das ist alles, was ich muss wissen | Das ist alles, wo ich wissen muss | Das ist alles, was ich wissen müssen || זה כל מה שאני צריכה לדעת =
הספר שנתת לי טוב יותר = Das Buch, das du mir gegeben hast, ist besser | Das Buch, den du mir gegeben hast, ist besser | Das Buch, das du mich gegeben hast, ist besser | Das Buch, das du mir gegeben hast, ist guter
מי האישה שאתה מדבר איתה? = Wer ist die Frau, mit der du sprichst? | Wer ist die Frau, mit der sprichst du? | Wer ist die Frau, mit die du sprichst? | Wer ist die Frau, mit dem du sprichst?
תביא את הכוס שעומדת על השולחן = Bring das Glas, das auf dem Tisch steht! | Bring das Glas, der auf dem Tisch steht! | Bring das Glas, das auf den Tisch steht! | Bring das Glas, das steht auf dem Tisch! # das Glas
יש לי חבר שאני יכול לספר לו הכל = Ich habe einen Freund, dem ich alles erzählen kann | Ich habe einen Freund, den ich alles erzählen kann | Ich habe einen Freund, dem ich kann alles erzählen | Ich habe einen Freund, dem ich alles erzählen können || יש לי חבר שאני יכולה לספר לו הכל =
זה הבית שבו גדלתי = Das ist das Haus, in dem ich aufgewachsen bin | Das ist das Haus, in dem ich aufgewachsen habe | Das ist das Haus, in das ich aufgewachsen bin | Das ist das Haus, in dem ich bin aufgewachsen
אני מכיר את האיש שכתב את הספר = Ich kenne den Mann, der das Buch geschrieben hat | Ich kenne den Mann, den das Buch geschrieben hat | Ich kenne den Mann, der das Buch hat geschrieben | Ich kenne den Mann, der hat das Buch geschrieben || אני מכירה את האיש שכתב את הספר =
`,
});

// -----------------------------------------------------------------------------
// 30. Passiv + Genitiv
// -----------------------------------------------------------------------------
deLevel({
  id: "de-passive",
  hebrew: "סביל (נבנה, נכתב) ויחסת הקניין (Genitiv)",
  german: "Passiv und Genitiv",
  words: `
// --- Präsens: wird + Partizip ---
מדברים כאן גרמנית = Hier wird Deutsch gesprochen | Hier wird Deutsch gesprecht | Hier wird Deutsch sprechen | Hier werden Deutsch gesprochen # Passiv
הבית נבנה עכשיו = Das Haus wird jetzt gebaut | Das Haus wird jetzt bauen | Das Haus werden jetzt gebaut | Das Haus wird jetzt gebauen # Passiv
מתקנים את המכונית = Das Auto wird repariert | Das Auto wird gerepariert | Das Auto wird reparieren | Das Auto werden repariert # Passiv
התפוחים נמכרים בשוק = Die Äpfel werden auf dem Markt verkauft | Die Äpfel wird auf dem Markt verkauft | Die Äpfel werden auf dem Markt verkaufen | Die Äpfel werden auf dem Markt geverkauft
הדקדוק מוסבר = Die Grammatik wird erklärt | Die Grammatik wird geerklärt | Die Grammatik wird erklären | Die Grammatik werden erklärt # Passiv
התלמידים נשאלים = Die Schüler werden gefragt | Die Schüler wird gefragt | Die Schüler werden gefragen | Die Schüler werden fragen # Passiv
האוכל מוגש בשמונה = Das Essen wird um acht serviert | Das Essen wird um acht geserviert | Das Essen werden um acht serviert | Das Essen wird um acht servieren # Passiv
// --- Präteritum: wurde + Partizip ---
הבית נבנה ב־1990 = Das Haus wurde 1990 gebaut | Das Haus wird 1990 gebaut | Das Haus wurde 1990 bauen | Das Haus wurde 1990 gebauen # Präteritum
המכתב נכתב אתמול = Der Brief wurde gestern geschrieben | Der Brief wird gestern geschrieben | Der Brief wurde gestern geschreibt | Der Brief wurden gestern geschrieben # Präteritum
הוא הוזמן למסיבה = Er wurde zur Party eingeladen | Er wurde zur Party geeinladen | Er würde zur Party eingeladen | Er wurde zur Party einladen # Präteritum
הם הוזמנו = Sie wurden eingeladen | Sie wurde eingeladen | Sie wurden geeinladen | Sie würden eingeladen # Präteritum
החלון נפתח = Das Fenster wurde geöffnet | Das Fenster wurde geöffnen | Das Fenster wurden geöffnet | Das Fenster wurde öffnen # Präteritum, Passiv
נולדתי בתל אביב = Ich bin in Tel Aviv geboren | Ich habe in Tel Aviv geboren | Ich bin in Tel Aviv gebort | Ich bin in Tel Aviv gebären
// --- Perfekt: ist ... worden ---
הבית נבנה = Das Haus ist gebaut worden | Das Haus ist gebaut geworden | Das Haus hat gebaut worden | Das Haus ist worden gebaut # Perfekt
הגנב נתפס = Der Dieb ist gefangen worden | Der Dieb ist gefangen geworden | Der Dieb hat gefangen worden | Der Dieb ist gefangt worden # Perfekt
הכסף נמצא = Das Geld ist gefunden worden | Das Geld ist gefunden geworden | Das Geld hat gefunden worden | Das Geld ist gefindet worden # Perfekt
// --- with a modal verb: ... werden ---
צריך לעשות את זה = Das muss gemacht werden | Das muss gemacht worden | Das muss machen werden | Das muss werden gemacht
אפשר לתקן את זה = Das kann repariert werden | Das kann repariert worden | Das kann reparieren werden | Das kann gerepariert werden
אסור לעשן כאן = Hier darf nicht geraucht werden | Hier darf nicht geraucht worden | Hier darf nicht rauchen werden | Hier darf nicht geraucht wird
צריך לשטוף את הכלים = Das Geschirr muss gespült werden | Das Geschirr muss gespült worden | Das Geschirr muss spülen werden | Das Geschirr muss werden gespült
// --- von + dative: by whom ---
העוגה נאפתה על ידי אמא = Der Kuchen wurde von Mama gebacken | Der Kuchen wurde durch Mama backen | Der Kuchen wurde von Mama backen | Der Kuchen wurde mit Mama gebacken # Präteritum
הספר נכתב על ידי סופר מפורסם = Das Buch wurde von einem berühmten Autor geschrieben | Das Buch wurde von einen berühmten Autor geschrieben | Das Buch wurde von einem berühmter Autor geschrieben | Das Buch wurde mit einem berühmten Autor geschrieben # Präteritum
התמונה צוירה על ידי אמן = Das Bild wurde von einem Künstler gemalt | Das Bild wurde von einen Künstler gemalt | Das Bild wurde mit einem Künstler gemalt | Das Bild wurde von einem Künstler malen # Präteritum
// --- Genitiv: des, der ---
הבית של האיש = das Haus des Mannes | das Haus der Mannes | das Haus des Mann | das Haus dem Mannes
המכונית של האישה = das Auto der Frau | das Auto des Frau | das Auto die Frau | das Auto der Fraus
הספר של הילד = das Buch des Kindes | das Buch der Kindes | das Buch des Kind | das Buch dem Kindes
החדר של הילדים = das Zimmer der Kinder | das Zimmer des Kinder | das Zimmer den Kindern | das Zimmer der Kindern
המכונית של אבא שלי = das Auto meines Vaters | das Auto meiner Vaters | das Auto meines Vater | das Auto meinem Vaters
הספר של אחותי = das Buch meiner Schwester | das Buch meines Schwester | das Buch meine Schwester | das Buch meiner Schwesters
הספר של אנה = Annas Buch | Anna Buch | Annas Buches | Annas der Buch
המשרד של הבוס = das Büro des Chefs | das Büro der Chefs | das Büro des Chef | das Büro dem Chefs
של מי התיק הזה? = Wessen Tasche ist das? | Wem Tasche ist das? | Wessens Tasche ist das? | Wer Tasche ist das?
// --- wegen, trotz, während ---
בגלל הגשם = wegen des Regens | wegen der Regens | wegen des Regen | wegen die Regen
למרות מזג האוויר = trotz des Wetters | trotz der Wetters | trotz des Wetter | trotz die Wetter
במהלך השיעור = während des Unterrichts | während der Unterrichts | während des Unterricht | während dem Unterrichts
במהלך החופש = während der Ferien | während des Ferien | während die Ferien | während der Ferienen
בגלל המחלה שלו = wegen seiner Krankheit | wegen seines Krankheit | wegen seine Krankheit | wegen seinem Krankheit
לא באתי בגלל הגשם = Wegen des Regens bin ich nicht gekommen | Wegen des Regens ich bin nicht gekommen | Wegen der Regens bin ich nicht gekommen | Wegen des Regens habe ich nicht gekommen # Perfekt
// --- more practice ---
פותחים את החלון = Das Fenster wird geöffnet | Das Fenster wird geöffnen | Das Fenster werden geöffnet | Das Fenster wird öffnen # Passiv
מנקים את הבית כל שבוע = Das Haus wird jede Woche geputzt | Das Haus wird jede Woche geputzen | Das Haus werden jede Woche geputzt | Das Haus wird jede Woche putzen # Passiv
הילדים מוזמנים למסיבה = Die Kinder werden zur Party eingeladen | Die Kinder wird zur Party eingeladen | Die Kinder werden zur Party geeinladen | Die Kinder werden zur Party einladen # Passiv
נשאלתי = Ich wurde gefragt | Ich würde gefragt | Ich wurde gefragen | Ich werde gefragt # Präteritum
המכונית נגנבה = Das Auto wurde gestohlen | Das Auto wurde gestehlt | Das Auto wurden gestohlen | Das Auto wurde stehlen # Präteritum
הדלת נסגרה = Die Tür wurde geschlossen | Die Tür wurde geschließt | Die Tür wurden geschlossen | Die Tür wurde schließen # Präteritum, Passiv
הבתים נבנו = Die Häuser wurden gebaut | Die Häuser wurde gebaut | Die Häuser wurden gebauen | Die Häuser würden gebaut # Präteritum
העבודה נעשתה = Die Arbeit ist gemacht worden | Die Arbeit ist gemacht geworden | Die Arbeit hat gemacht worden | Die Arbeit ist worden gemacht # Perfekt
צריך לסגור את החלון = Das Fenster muss geschlossen werden | Das Fenster muss geschlossen worden | Das Fenster muss schließen werden | Das Fenster muss werden geschlossen
הצבע של המכונית = die Farbe des Autos | die Farbe der Autos | die Farbe des Auto | die Farbe dem Autos
השם של הילדה = der Name des Mädchens | der Name der Mädchens | der Name des Mädchen | der Name dem Mädchens
הסוף של הסרט = das Ende des Films | das Ende der Films | das Ende des Film | das Ende dem Films
הבית של ההורים שלי = das Haus meiner Eltern | das Haus meines Eltern | das Haus meine Eltern | das Haus meiner Elterns
החבר של אחי = der Freund meines Bruders | der Freund meiner Bruders | der Freund meines Bruder | der Freund meinem Bruders
הכלב של פטר = Peters Hund | Peter Hund | Peters Hundes | Peters der Hund
בגלל החום = wegen der Hitze | wegen des Hitze | wegen die Hitze | wegen der Hitzes
למרות הקור = trotz der Kälte | trotz des Kälte | trotz die Kälte | trotz der Kältes
במהלך הלילה = während der Nacht | während des Nacht | während die Nacht | während der Nachts
`,
  b: `
הבית שבו אני גר נבנה ב־1920 = Das Haus, in dem ich wohne, wurde 1920 gebaut | Das Haus, in dem ich wohne, wird 1920 gebaut | Das Haus, in das ich wohne, wurde 1920 gebaut | Das Haus, in dem ich wohne, wurde 1920 gebauen # Präteritum || הבית שבו אני גרה נבנה ב־1920 =
אני חושב שהמכונית תתוקן מחר = Ich glaube, dass das Auto morgen repariert wird | Ich glaube, dass das Auto morgen wird repariert | Ich glaube, dass das Auto morgen repariert werden | Ich glaube, dass das Auto morgen repariert hat # glauben || אני חושבת שהמכונית תתוקן מחר =
בגלל מזג האוויר הרע נשארנו בבית = Wegen des schlechten Wetters blieben wir zu Hause | Wegen des schlechte Wetters blieben wir zu Hause | Wegen dem schlechten Wetters blieben wir zu Hause | Wegen des schlechten Wetters wir blieben zu Hause # Präteritum
הספר הכי מפורסם של הסופר = das berühmteste Buch des Autors | das berühmteste Buch der Autors | das berühmteste Buch des Autor | das berühmteste Buch dem Autors
צריך לקנות את הכרטיסים מראש = Die Karten müssen vorher gekauft werden | Die Karten müssen vorher gekauft worden | Die Karten müssen vorher kaufen werden | Die Karten müssen vorher werden gekauft
הוא הוזמן, אבל הוא לא בא = Er wurde eingeladen, aber er kam nicht | Er wurde eingeladen, aber kam er nicht | Er würde eingeladen, aber er kam nicht | Er wurde eingeladen, aber er kommte nicht # Präteritum
המכתב נכתב על ידי סבתא שלי = Der Brief wurde von meiner Oma geschrieben | Der Brief wurde von meine Oma geschrieben | Der Brief wurde von meinem Oma geschrieben | Der Brief wurde von meiner Oma geschreibt # Präteritum
של מי המכונית שעומדת מול הבית? = Wessen Auto steht vor dem Haus? | Wessen Auto steht vor das Haus? | Wem Auto steht vor dem Haus? | Wessen Auto steht vor den Haus?
למרות הגשם הלכנו לשחות = Trotz des Regens sind wir schwimmen gegangen | Trotz des Regens wir sind schwimmen gegangen | Trotz der Regens sind wir schwimmen gegangen | Trotz des Regens haben wir schwimmen gegangen # Perfekt
השיר מושר בכל העולם = Das Lied wird auf der ganzen Welt gesungen | Das Lied wird auf der ganzen Welt gesingt | Das Lied werden auf der ganzen Welt gesungen | Das Lied wird auf der ganzen Welt singen
במהלך הקיץ החם נסענו לים = Während des heißen Sommers fuhren wir ans Meer | Während der heißen Sommers fuhren wir ans Meer | Während des heißen Sommer fuhren wir ans Meer | Während des heißen Sommers wir fuhren ans Meer # Präteritum
החדר של אחי גדול יותר מהחדר שלי = Das Zimmer meines Bruders ist größer als mein Zimmer | Das Zimmer meinem Bruders ist größer als mein Zimmer | Das Zimmer meines Bruder ist größer als mein Zimmer | Das Zimmer meines Bruders ist größer wie mein Zimmer
צריך לעשות את זה היום, לא מחר = Das muss heute gemacht werden, nicht morgen | Das muss heute gemacht worden, nicht morgen | Das muss heute machen werden, nicht morgen | Das muss heute werden gemacht, nicht morgen
הבית שנבנה ב־1900 הוא הכי ישן = Das Haus, das 1900 gebaut wurde, ist das älteste | Das Haus, das 1900 gebaut wird, ist das älteste | Das Haus, das 1900 wurde gebaut, ist das älteste | Das Haus, den 1900 gebaut wurde, ist das älteste # Präteritum
`,
});
