// ui-text.js — the game's own words (buttons, messages, tips) in Spanish and German.
// (course.js uses it: in the Spanish course, the Spanish goes on top and the English under it.
// In the German course, the German goes on top and the Hebrew under it.)
//
// One text per line:   English | Spanish | German
// {} = a part that changes (a name, a number…). {1}, {2}… = the 1st, 2nd… part, in another order.
// A leading emoji can be left out: "🛒 Shop" finds "Shop" (and keeps the 🛒).
// Extra parts, for texts that name a language:
//   en=…  the English line in the Spanish course     he=…  the Hebrew line in the German course
// Spanish: Latin American, "tú". German: "du". Not word-for-word: what a game would really say.

const UI_TEXT = `
# ----- The farm (home screen) and its menu -----
Log in | Iniciar sesión | Anmelden
Logged in | Sesión iniciada | Angemeldet
Animals | Animales | Tiere
Play | Jugar | Spielen
Vehicles | Vehículos | Fahrzeuge
⚔️ Battle of the Golan | ⚔️ La Batalla del Golán | ⚔️ Die Schlacht um den Golan
Masculine | Estoy listo | Ich bin bereit
Feminine | Estoy lista | Ich bin bereit
Private room | Sala privada | Privater Raum
Looks | Ropa | Outfits
Decks | Mazos | Kartenstapel
Usage | Uso | Nutzung
Room | Sala | Raum
Log out | Cerrar sesión | Abmelden
Delete my account | Borrar mi cuenta | Mein Konto löschen
Privacy | Privacidad | Datenschutz
← Back | ← Volver | ← Zurück
Close | Cerrar | Schließen
Got it | Entendido | Verstanden
Language | Idioma | Sprache
Pick language to learn | Elige qué idioma aprender | Sprache zum Lernen wählen
⭐ {} mastery points to spend | ⭐ {} puntos de dominio para gastar | ⭐ {} Meisterpunkte zum Ausgeben
⭐ {} mastery points are waiting: log in to keep them | ⭐ {} puntos de dominio te esperan: inicia sesión para guardarlos | ⭐ {} Meisterpunkte warten auf dich: melde dich an, um sie zu behalten
⭐ Every right answer = 1 mastery point | ⭐ Cada respuesta correcta = 1 punto de dominio | ⭐ Jede richtige Antwort = 1 Meisterpunkt
📚 Every question you answer is saved to your account. | 📚 Cada pregunta que respondes se guarda en tu cuenta. | 📚 Jede Frage, die du beantwortest, wird in deinem Konto gespeichert.
📚 Every question you answer is saved on this phone. | 📚 Cada pregunta que respondes se guarda en este celular. | 📚 Jede Frage, die du beantwortest, wird auf diesem Handy gespeichert.
📚 Words: {} practiced · {} known well | 📚 Palabras: {} practicadas · {} bien sabidas | 📚 Wörter: {} geübt · {} gut gekonnt
⭐ +{} from your {}! | ⭐ ¡+{} de tu {}! | ⭐ {2}: +{1} Punkte!
🌾 Your {} is hungry: no food in the barn | 🌾 Tu {} tiene hambre: no hay comida en el granero | 🌾 {}: Hunger! Kein Futter in der Scheune
⏳ Your {} makes {} points an hour. Come back soon! | ⏳ Tu {} da {} puntos por hora. ¡Vuelve pronto! | ⏳ {}: macht {} Punkte pro Stunde. Komm bald wieder!
📱 Tip: tap ⛶ (next to the sound button) to play full screen | 📱 Consejo: toca ⛶ (junto al botón de sonido) para jugar en pantalla completa | 📱 Tipp: Tippe auf ⛶ (neben dem Ton-Knopf) für Vollbild
🗣️ Voice on | 🗣️ Voz activada | 🗣️ Stimme an
🤐 Voice off | 🤐 Voz desactivada | 🤐 Stimme aus
⚠️ Problem: {} | ⚠️ Problema: {} | ⚠️ Problem: {}

# ----- The language picker -----
Pick your language | Elige tu idioma | Wähle deine Sprache

# ----- Logging in -----
🔑 Not available now | 🔑 No disponible ahora | 🔑 Gerade nicht verfügbar
Email | Correo electrónico | E-Mail
Password | Contraseña | Passwort
I'm 13 or older | Tengo 13 años o más | Ich bin 13 oder älter
What we save (privacy) | Qué guardamos (privacidad) | Was wir speichern (Datenschutz)
✉️ No password? Email me a sign-in link | ✉️ ¿Sin contraseña? Envíame un enlace para entrar | ✉️ Kein Passwort? Schick mir einen Anmelde-Link
Create an account | Crear una cuenta | Konto erstellen
Create account | Crear cuenta | Konto erstellen
Already have an account? Log in | ¿Ya tienes una cuenta? Inicia sesión | Schon ein Konto? Anmelden
New here? Create an account | ¿Eres nuevo? Crea una cuenta | Neu hier? Konto erstellen
Type your email. | Escribe tu correo. | Gib deine E-Mail ein.
Please confirm you're 13 or older. | Confirma que tienes 13 años o más. | Bitte bestätige, dass du 13 oder älter bist.
Type a password. | Escribe una contraseña. | Gib ein Passwort ein.
Logging in… | Iniciando sesión… | Anmeldung läuft…
Creating your account… | Creando tu cuenta… | Dein Konto wird erstellt…
There's already an account with this email. Try logging in. | Ya hay una cuenta con este correo. Intenta iniciar sesión. | Mit dieser E-Mail gibt es schon ein Konto. Versuch dich anzumelden.
📧 Check your email and tap the link to finish. | 📧 Revisa tu correo y toca el enlace para terminar. | 📧 Schau in deine E-Mails und tippe auf den Link.
Sending the link… | Enviando el enlace… | Link wird gesendet…
📧 Check your email and tap the link to log in. | 📧 Revisa tu correo y toca el enlace para entrar. | 📧 Schau in deine E-Mails und tippe auf den Link, um dich anzumelden.
Wrong email or password. | Correo o contraseña incorrectos. | E-Mail oder Passwort falsch.
Please confirm your email first (check your inbox). | Primero confirma tu correo (revisa tu bandeja de entrada). | Bitte bestätige zuerst deine E-Mail (schau in dein Postfach).
The password needs at least 6 characters. | La contraseña necesita al menos 6 caracteres. | Das Passwort braucht mindestens 6 Zeichen.
No account with this email yet. Tap “Create an account” first. | Todavía no hay una cuenta con este correo. Toca “Crear una cuenta” primero. | Mit dieser E-Mail gibt es noch kein Konto. Tippe zuerst auf „Konto erstellen“.
Too many tries. Wait a little and try again. | Demasiados intentos. Espera un poco y vuelve a intentarlo. | Zu viele Versuche. Warte kurz und versuch es nochmal.
Something went wrong: {} | Algo salió mal: {} | Etwas ist schiefgelaufen: {}
👋 Logged out. | 👋 Sesión cerrada. | 👋 Abgemeldet.
✅ You're logged in! | ✅ ¡Iniciaste sesión! | ✅ Du bist angemeldet!
⚠️ That email link is too old or was already used. Ask for a new one. | ⚠️ Ese enlace es muy viejo o ya se usó. Pide uno nuevo. | ⚠️ Dieser Link ist zu alt oder wurde schon benutzt. Fordere einen neuen an.
🔑 Want to keep your progress? | 🔑 ¿Quieres guardar tu progreso? | 🔑 Willst du deinen Fortschritt behalten?
Log in or sign up | Inicia sesión o regístrate | Anmelden oder registrieren
Not now | Ahora no | Jetzt nicht
🗑️ Delete your account? | 🗑️ ¿Borrar tu cuenta? | 🗑️ Dein Konto löschen?
This deletes your login, your saved progress and your decks. It can't be undone. | Esto borra tu cuenta, tu progreso guardado y tus mazos. No se puede deshacer. | Das löscht dein Konto, deinen Fortschritt und deine Kartenstapel. Das kann man nicht rückgängig machen.
Yes, delete it | Sí, borrarla | Ja, löschen
No, keep it | No, conservarla | Nein, behalten
Deleting… | Borrando… | Wird gelöscht…
Something went wrong. Nothing was deleted. Try again later. | Algo salió mal. No se borró nada. Inténtalo más tarde. | Etwas ist schiefgelaufen. Nichts wurde gelöscht. Versuch es später nochmal.
🗑️ Your account was deleted. | 🗑️ Tu cuenta fue borrada. | 🗑️ Dein Konto wurde gelöscht.

# ----- Starting a game -----
Pick a game | Elige un juego | Wähle ein Spiel
Mt Hermon Racing | Carrera del Monte Hermón | Hermon-Rennen
A sled race on the snow, even alone | Una carrera de trineos en la nieve, incluso solo | Ein Schlittenrennen im Schnee, auch allein
Capture the Flag | Captura la Bandera | Flaggenjagd
Two teams, one flag each | Dos equipos, una bandera cada uno | Zwei Teams, jedes hat eine Flagge
With a code, for friends or a class | Con un código, para amigos o una clase | Mit Code, für Freunde oder eine Klasse
🏠 Home | 🏠 Inicio | 🏠 Start
Your nickname | Tu apodo | Dein Spitzname
Create a room | Crear una sala | Raum erstellen
or join a friend's room | o entra a la sala de un amigo | oder tritt dem Raum eines Freundes bei
Join a friend's room | Entra a la sala de un amigo | Tritt dem Raum eines Freundes bei
or make a new room | o crea una sala nueva | oder mach einen neuen Raum
Join | Entrar | Beitreten
Class game: you pick the words for everyone. | Juego de clase: tú eliges las palabras para todos. | Klassenspiel: Du wählst die Wörter für alle.
Your last room was {}. Tap Join to go back in. | Tu última sala fue {}. Toca Entrar para volver. | Dein letzter Raum war {}. Tippe auf Beitreten, um zurückzugehen.
You've been invited! Type your nickname and tap Join. | ¡Te invitaron! Escribe tu apodo y toca Entrar. | Du wurdest eingeladen! Gib deinen Spitznamen ein und tippe auf Beitreten.
Type a nickname first 🙂 | Primero escribe un apodo 🙂 | Gib zuerst einen Spitznamen ein 🙂
All the public games are full right now. Try again in a minute. | Todos los juegos públicos están llenos. Inténtalo en un minuto. | Alle öffentlichen Spiele sind gerade voll. Versuch es in einer Minute nochmal.
Finding a game… | Buscando un juego… | Spiel wird gesucht…
That game closed. Finding a new one… | Ese juego se cerró. Buscando otro… | Das Spiel wurde beendet. Ein neues wird gesucht…
Creating a room… | Creando una sala… | Raum wird erstellt…
Room codes have 4 letters. | Los códigos de sala tienen 4 letras. | Raumcodes haben 4 Buchstaben.
Joining… | Entrando… | Beitreten…
The host left the game. | El anfitrión salió del juego. | Der Gastgeber hat das Spiel verlassen.
Lost connection to the host. | Se perdió la conexión con el anfitrión. | Verbindung zum Gastgeber verloren.
No room with that code. Check the code and try again. | No hay ninguna sala con ese código. Revisa el código e inténtalo de nuevo. | Es gibt keinen Raum mit diesem Code. Prüf den Code und versuch es nochmal.
Couldn't reach the game server. Check your internet connection. | No se pudo llegar al servidor del juego. Revisa tu conexión a internet. | Der Spielserver ist nicht erreichbar. Prüf deine Internetverbindung.
This browser can't play online. Try Chrome or Safari. | Este navegador no puede jugar en línea. Prueba Chrome o Safari. | Dieser Browser kann nicht online spielen. Probier Chrome oder Safari.
Couldn't load the multiplayer library. Check your internet connection. | No se pudo cargar el modo multijugador. Revisa tu conexión a internet. | Der Mehrspieler-Modus konnte nicht laden. Prüf deine Internetverbindung.
Couldn't connect to that room. Check the code and that you're online. | No se pudo conectar a esa sala. Revisa el código y tu conexión. | Keine Verbindung zu diesem Raum. Prüf den Code und ob du online bist.

# ----- The lobby -----
Room code: friends type it in | Código de sala: tus amigos lo escriben | Raumcode: Freunde geben ihn ein
Public game: anyone can join | Juego público: cualquiera puede entrar | Öffentliches Spiel: Jeder kann mitmachen
📋 Share | 📋 Compartir | 📋 Teilen
A game is going on right now. Join whenever you're ready! | Hay un juego en curso. ¡Entra cuando estés listo! | Gerade läuft ein Spiel. Mach mit, wenn du bereit bist!
🎮 Join the game! | 🎮 ¡Entra al juego! | 🎮 Mach mit!
🔵 Blue | 🔵 Azul | 🔵 Blau
🔴 Red | 🔴 Rojo | 🔴 Rot
🛷 Racers | 🛷 Corredores | 🛷 Fahrer
📚 Words for this game | 📚 Palabras de este juego | 📚 Wörter für dieses Spiel
📚 Your level (everyone picks their own) | 📚 Tu nivel (cada uno elige el suyo) | 📚 Dein Level (jeder wählt sein eigenes)
Your level: {} · You know {} of {} well | Tu nivel: {} · Sabes bien {} de {} | Dein Level: {} · Du kannst {} von {} gut
You know {} of {} well | Sabes bien {} de {} | Du kannst {} von {} gut
You know {} of {} well · The host picks the words | Sabes bien {} de {} · El anfitrión elige las palabras | Du kannst {} von {} gut · Der Gastgeber wählt die Wörter
🛷 Your ride | 🛷 Tu vehículo | 🛷 Dein Fahrzeug
Start | Arranque | Start
Top speed | Velocidad máxima | Höchstgeschwindigkeit
Off-road | Todoterreno | Gelände
Acceleration | Aceleración | Beschleunigung
Off-road: snow, trees, rocks | Todoterreno: nieve, árboles, rocas | Gelände: Schnee, Bäume, Felsen
Weight: light = longer jumps | Peso: ligero = saltos más largos | Gewicht: leicht = weitere Sprünge
Joining in the middle? You ride a sled this race. Your pick is back for the next one. | ¿Entras a la mitad? En esta carrera vas en trineo. Tu elección vuelve en la próxima. | Mitten im Rennen dabei? Diesmal fährst du Schlitten. Deine Wahl gilt ab dem nächsten.
🛍️ Shop | 🛍️ Tienda | 🛍️ Laden
⇄ Switch team | ⇄ Cambiar de equipo | ⇄ Team wechseln
Start the battle! | ¡Que empiece la batalla! | Los geht die Schlacht!
Start the race! | ¡Que empiece la carrera! | Los geht das Rennen!
Waiting for the host to start… | Esperando a que el anfitrión empiece… | Warten, bis der Gastgeber startet…
Waiting for one more player… | Esperando a un jugador más… | Warten auf noch einen Spieler…
The game starts in {}… | El juego empieza en {}… | Das Spiel beginnt in {}…
Back to the lobby in a moment… | Volvemos a la sala en un momento… | Gleich geht es zurück in die Lobby…
📋 Invite link copied! Paste it to your friends. | 📋 ¡Enlace copiado! Pégaselo a tus amigos. | 📋 Einladungslink kopiert! Schick ihn deinen Freunden.
Room code: {} | Código de sala: {} | Raumcode: {}
Room {} | Sala {} | Raum {}
Level {} | Nivel {} | Level {}
🔍 Finding your level: now trying level {} | 🔍 Buscando tu nivel: probando el nivel {} | 🔍 Wir suchen dein Level: jetzt Level {}
✅ Found your level: level {} | ✅ Encontramos tu nivel: nivel {} | ✅ Dein Level ist gefunden: Level {}
⬆️ Level up! Now level {} | ⬆️ ¡Subiste de nivel! Ahora nivel {} | ⬆️ Level aufgestiegen! Jetzt Level {}
⬇️ Back to level {} for some practice | ⬇️ De vuelta al nivel {} para practicar | ⬇️ Zurück zu Level {} zum Üben
👋 {} joined the game | 👋 {} entró al juego | 👋 {} ist dabei
👋 {} joined the Blue team | 👋 {} entró al equipo azul | 👋 {} ist im blauen Team
👋 {} joined the Red team | 👋 {} entró al equipo rojo | 👋 {} ist im roten Team
👋 {} left the game | 👋 {} salió del juego | 👋 {} hat das Spiel verlassen

# ----- Leaving -----
🚪 Leave the game? | 🚪 ¿Salir del juego? | 🚪 Spiel verlassen?
Yes, leave | Sí, salir | Ja, verlassen
No, stay | No, me quedo | Nein, bleiben
🐣 Start with self-steering? | 🐣 ¿Empezar con dirección automática? | 🐣 Mit Selbstlenkung anfangen?
The sled follows the path by itself, and you only change lanes. You can change this any time in the room. | El trineo sigue el camino solo, y tú solo cambias de carril. Puedes cambiarlo cuando quieras en la sala. | Der Schlitten folgt der Piste von selbst, und du wechselst nur die Spur. Du kannst das jederzeit im Raum ändern.
Yes, I want to start with self-steering | Sí, quiero empezar con dirección automática | Ja, ich möchte mit Selbstlenkung anfangen
No, I have some experience with games | No, ya tengo algo de experiencia con juegos | Nein, ich habe etwas Erfahrung mit Spielen
You're the host: if you leave, the room closes for everyone. | Eres el anfitrión: si sales, la sala se cierra para todos. | Du bist der Gastgeber: Wenn du gehst, schließt der Raum für alle.
To come back later, join room {} again. | Para volver después, entra otra vez a la sala {}. | Um später zurückzukommen, tritt Raum {} wieder bei.

# ----- Full screen, phone -----
⛶ Full screen on iPhone | ⛶ Pantalla completa en iPhone | ⛶ Vollbild auf dem iPhone
In Safari, tap the Share button <b>⬆️</b> | En Safari, toca el botón Compartir <b>⬆️</b> | Tippe in Safari auf den Teilen-Knopf <b>⬆️</b>
Choose <b>“Add to Home Screen”</b> | Elige <b>“Agregar a inicio”</b> | Wähle <b>„Zum Home-Bildschirm“</b>
Open the game from the new icon: it fills the whole screen | Abre el juego desde el nuevo ícono: ocupa toda la pantalla | Öffne das Spiel über das neue Symbol: Es füllt den ganzen Bildschirm
Log in there too, so your progress comes with you. | Inicia sesión ahí también, para que tu progreso te acompañe. | Melde dich dort auch an, damit dein Fortschritt mitkommt.
Turn your phone sideways to see more of the map! | ¡Gira tu celular para ver más del mapa! | Dreh dein Handy quer, um mehr von der Karte zu sehen!

# ----- Questions -----
How do you say this in Hebrew? | ¿Cómo se dice esto en español? | Wie sagt man das auf Deutsch? | en=How do you say this in Spanish? | he=איך אומרים את זה בגרמנית?
Levels | Niveles | Stufen
Auto: a level for each player | Auto: un nivel para cada jugador | Auto: ein Level für jeden Spieler
✅ Correct! | ✅ ¡Correcto! | ✅ Richtig!
❌ The answer is {} | ❌ La respuesta es {} | ❌ Die Antwort ist {}
Next question in {}… | Siguiente pregunta en {}… | Nächste Frage in {}…

# ----- The shop (looks, rides, animals) -----
👕 Looks | 👕 Ropa | 👕 Outfits
🛷 Rides | 🛷 Vehículos | 🛷 Fahrzeuge
🐾 Animals | 🐾 Animales | 🐾 Tiere
⭐ {} points to spend | ⭐ {} puntos para gastar | ⭐ {} Punkte zum Ausgeben
You get a point for every right answer. What you buy is yours for good. | Ganas un punto por cada respuesta correcta. Lo que compras es tuyo para siempre. | Für jede richtige Antwort bekommst du einen Punkt. Was du kaufst, gehört dir für immer.
🔑 Log in to buy looks and mounts. The points you earn on this phone come with you. | 🔑 Inicia sesión para comprar ropa y vehículos. Los puntos de este celular vienen contigo. | 🔑 Melde dich an, um Outfits und Fahrzeuge zu kaufen. Die Punkte von diesem Handy kommen mit.
🏠 Leave it at home ({} with me) | 🏠 Dejarlo en casa ({} conmigo) | 🏠 Zu Hause lassen ({} dabei)
🐾 Take it along ({} with me) | 🐾 Llevarlo conmigo ({} conmigo) | 🐾 Mitnehmen ({} dabei)
✓ Wearing it | ✓ Lo llevas puesto | ✓ Hast du an
👕 Wear it | 👕 Ponértelo | 👕 Anziehen
🏇 Ride it | 🏇 Montarlo | 🏇 Losfahren
🛍️ Buy · ⭐ {} | 🛍️ Comprar · ⭐ {} | 🛍️ Kaufen · ⭐ {}
🔒 ⭐ {} · {} more to go | 🔒 ⭐ {} · te faltan {} | 🔒 ⭐ {} · noch {} fehlen
🐾 You can take {} animals along. Leave one at home first. | 🐾 Puedes llevar {} animales. Primero deja uno en casa. | 🐾 Du kannst {} Tiere mitnehmen. Lass zuerst eins zu Hause.
🔑 Log in first to buy and wear things | 🔑 Primero inicia sesión para comprar y usar cosas | 🔑 Melde dich zuerst an, um Sachen zu kaufen und zu benutzen
Log in to buy {}. Your {} points and your farm come with you. | Inicia sesión para comprar {}. Tus {} puntos y tu granja vienen contigo. | Melde dich an, um {} zu kaufen. Deine {} Punkte und dein Bauernhof kommen mit.
🛍️ You bought: {} | 🛍️ Compraste: {} | 🛍️ Gekauft: {}
🛍️ You can buy: {}. Open the shop 🎭 | 🛍️ Ya puedes comprar: {}. Abre la tienda 🎭 | 🛍️ Du kannst kaufen: {}. Öffne den Laden 🎭
⭐ +{} mastery points! You have {} to spend | ⭐ ¡+{} puntos de dominio! Tienes {} para gastar | ⭐ +{} Meisterpunkte! Du hast {} zum Ausgeben
You earned {} mastery points this game ({} so far). Log in to keep them, save your words, and buy looks and mounts. | Ganaste {} puntos de dominio en este juego ({} en total). Inicia sesión para guardarlos, guardar tus palabras y comprar ropa y vehículos. | Du hast in diesem Spiel {} Meisterpunkte verdient ({} insgesamt). Melde dich an, um sie zu behalten, deine Wörter zu speichern und Outfits und Fahrzeuge zu kaufen.
Log in to save your words, earn mastery points, and buy looks and mounts. | Inicia sesión para guardar tus palabras, ganar puntos de dominio y comprar ropa y vehículos. | Melde dich an, um deine Wörter zu speichern, Meisterpunkte zu sammeln und Outfits und Fahrzeuge zu kaufen.
It makes points only while there is food in the barn. | Solo da puntos mientras haya comida en el granero. | Es macht nur Punkte, solange Futter in der Scheune ist.
points an hour | puntos por hora | Punkte pro Stunde
food an hour | comida por hora | Futter pro Stunde
Start: how fast it gets going | Arranque: qué tan rápido arranca | Start: wie schnell es losfährt
Top speed: how fast it can go | Velocidad máxima: qué tan rápido puede ir | Höchstgeschwindigkeit: wie schnell es fahren kann
Off-road: deep snow, trees and rocks slow it less | Todoterreno: la nieve profunda, los árboles y las rocas lo frenan menos | Gelände: Tiefschnee, Bäume und Felsen bremsen es weniger
Weight: light ones fly further off jumps, heavy ones land sooner | Peso: los ligeros vuelan más lejos en los saltos, los pesados aterrizan antes | Gewicht: Leichte fliegen bei Sprüngen weiter, schwere landen früher
# (the looks)
Just me | Solo yo | Nur ich
Kippah | Kipá | Kippa
Ninja | Ninja | Ninja
Farmer | Granjero | Bauer
Wizard | Mago | Zauberer
Archer | Arquero | Bogenschütze
# (the rides)
Sled | Trineo | Schlitten
Snow tube | Flotador de nieve | Schneereifen
Skis | Esquís | Skier
Snowboard | Snowboard | Snowboard
Tractor | Tractor | Traktor
Bobsled | Bobsleigh | Bob
Horse | Caballo | Pferd
Snowmobile | Moto de nieve | Schneemobil
# (the animals)
No pet | Sin mascota | Kein Tier
Dog | Perro | Hund
Fox | Zorro | Fuchs
Penguin | Pingüino | Pinguin
Ibex | Íbice | Steinbock
Parrot | Loro | Papagei
Unicorn | Unicornio | Einhorn
Dragon | Dragón | Drache

# ----- Mt Hermon Racing -----
⬇ Drop | ⬇ Soltar | ⬇ Fallen lassen
Skid | Derrapar | Rutschen
Left | Izquierda | Links
Right | Derecha | Rechts
↩ Back to the path | ↩ Volver al camino | ↩ Zurück zur Piste
↩ Back on the path | ↩ De vuelta en el camino | ↩ Zurück auf der Piste
How to play | Cómo jugar | So wird gespielt
🛷 Your sled goes by itself. Hold the <b>left</b> or <b>right</b> side of the screen to steer. | 🛷 Tu trineo avanza solo. Mantén presionado el lado <b>izquierdo</b> o <b>derecho</b> de la pantalla para girar. | 🛷 Dein Schlitten fährt von selbst. Halte die <b>linke</b> oder <b>rechte</b> Seite des Bildschirms gedrückt, um zu lenken.
🐣 <b>Easy mode:</b> the sled follows the path by itself. Tap the arrows to change lanes (that is how you pick an answer at a gate, pass another sled, and choose a way where the path splits). An arrow glowing gold? Go to that edge of the path and tap it once more: a secret shortcut! | 🐣 <b>Modo fácil:</b> el trineo sigue el camino solo. Toca las flechas para cambiar de carril (así eliges una respuesta en una puerta, rebasas a otro trineo y escoges el camino donde se divide). ¿Una flecha brilla dorada? Ve a esa orilla del camino y tócala otra vez: ¡un atajo secreto! | 🐣 <b>Einfacher Modus:</b> Der Schlitten folgt der Piste von selbst. Tippe auf die Pfeile, um die Spur zu wechseln (so wählst du an einem Tor eine Antwort, überholst einen Schlitten und wählst den Weg, wo sich die Piste teilt). Ein Pfeil leuchtet golden? Fahr an diesen Rand der Piste und tippe noch einmal: eine geheime Abkürzung!
💨 A sharp bend? Hold the <b>skid button</b> next to the arrow on that side: the sled skids and turns much sharper, but it slows down. | 💨 ¿Una curva cerrada? Mantén presionado el <b>botón de derrape</b> junto a la flecha de ese lado: el trineo derrapa y gira mucho más cerrado, pero frena. | 💨 Eine scharfe Kurve? Halte den <b>Rutsch-Knopf</b> neben dem Pfeil auf dieser Seite: Der Schlitten rutscht und lenkt viel schärfer, wird aber langsamer.
❄️ You can leave the path and go any way you like! The deep snow is a bit slower, and there are trees and rocks. The <b>Back to the path</b> button puts you back. | ❄️ ¡Puedes salir del camino e ir por donde quieras! La nieve profunda es un poco más lenta, y hay árboles y rocas. El botón <b>Volver al camino</b> te regresa. | ❄️ Du kannst die Piste verlassen und fahren, wohin du willst! Im Tiefschnee bist du etwas langsamer, und es gibt Bäume und Felsen. Der Knopf <b>Zurück zur Piste</b> bringt dich zurück.
🤫 Look for <b>secret shortcuts</b>: a gap in the rocks on a zigzag, or a narrow trail between the trees. | 🤫 Busca <b>atajos secretos</b>: un hueco entre las rocas en un zigzag, o un sendero angosto entre los árboles. | 🤫 Such nach <b>geheimen Abkürzungen</b>: eine Lücke in den Felsen im Zickzack oder ein schmaler Pfad zwischen den Bäumen.
🚧 Every <b>gate</b> has an English word. Drive under the <b>right Hebrew</b> for a speed boost and a gift! A wrong answer? The gate bounces you back to try again. | 🚧 Cada <b>puerta</b> tiene una palabra en inglés. ¡Pasa por debajo del <b>español correcto</b> y gana turbo y un regalo! ¿Respuesta incorrecta? La puerta te rebota para que lo intentes otra vez. | 🚧 Jedes <b>Tor</b> hat ein hebräisches Wort. Fahr unter dem <b>richtigen deutschen Wort</b> durch und hol dir Turbo und ein Geschenk! Falsche Antwort? Das Tor wirft dich zurück und du versuchst es nochmal. | en=🚧 Every <b>gate</b> has an English word. Drive under the <b>right Spanish</b> for a speed boost and a gift! A wrong answer? The gate bounces you back to try again. | he=🚧 בכל <b>שער</b> יש מילה בעברית. נוסעים מתחת ל<b>תרגום הנכון בגרמנית</b> ומקבלים טורבו ומתנה! תשובה לא נכונה? השער מקפיץ אתכם אחורה, ומנסים שוב.
🎁 The gifts: a <b>mango</b> (thrown ahead), a <b>rimon</b> (throw it ahead or drop it behind you, and it blows up), a <b>gas cloud</b>, an <b>orange</b> (a huge burst of speed), a <b>penguin</b> (it slides all the way to the sled in first place and drags it off the path), a <b>pigeon</b> (it flies to the sled in first place and makes it spin out) or an <b>eagle</b> (it carries you far down the mountain). Hit by a mango, a rimon or a pigeon? Answer a question to wipe the mess off your screen. Further back in the race you get more pigeons, penguins and eagles. Riding right behind another sled = a <b>slipstream</b>: you go faster. | 🎁 Los regalos: un <b>mango</b> (se lanza hacia adelante), una <b>granada</b> (lánzala hacia adelante o suéltala atrás, y explota), una <b>nube de gas</b>, una <b>naranja</b> (un gran impulso de velocidad), un <b>pingüino</b> (se desliza hasta el trineo en primer lugar y lo saca del camino), una <b>paloma</b> (vuela al trineo en primer lugar y lo hace girar) o un <b>águila</b> (te lleva lejos montaña abajo). ¿Te pegó un mango, una granada o una paloma? Responde una pregunta para limpiar tu pantalla. Más atrás en la carrera recibes más palomas, pingüinos y águilas. Ir justo detrás de otro trineo = <b>rebufo</b>: vas más rápido. | 🎁 Die Geschenke: eine <b>Mango</b> (nach vorne geworfen), ein <b>Granatapfel</b> (nach vorne werfen oder hinter dir fallen lassen, und er explodiert), eine <b>Gaswolke</b>, eine <b>Orange</b> (ein riesiger Geschwindigkeitsschub), ein <b>Pinguin</b> (er rutscht bis zum Schlitten auf Platz 1 und zieht ihn von der Piste), eine <b>Taube</b> (sie fliegt zum Schlitten auf Platz 1 und bringt ihn ins Schleudern) oder ein <b>Adler</b> (er trägt dich weit den Berg hinunter). Von einer Mango, einem Granatapfel oder einer Taube getroffen? Beantworte eine Frage, um deinen Bildschirm sauber zu wischen. Weiter hinten im Rennen bekommst du mehr Tauben, Pinguine und Adler. Direkt hinter einem anderen Schlitten fahren = <b>Windschatten</b>: Du wirst schneller.
↪️ In the curves, steer to the inside or you'll slide out. | ↪️ En las curvas, gira hacia adentro o te vas a salir. | ↪️ Lenk in den Kurven nach innen, sonst rutschst du raus.
🏁 Slide all the way down from Mt Hermon to the <b>Kinneret</b>. First one there wins! | 🏁 Deslízate desde el Monte Hermón hasta el <b>Kinéret</b>. ¡El primero en llegar gana! | 🏁 Rutsch vom Hermon ganz hinunter zum <b>See Genezareth</b>. Wer zuerst ankommt, gewinnt!
🐣 Easy mode: ON | 🐣 Modo fácil: ACTIVADO | 🐣 Einfacher Modus: AN
🐣 Easy mode: off | 🐣 Modo fácil: apagado | 🐣 Einfacher Modus: aus
🐣 Easy mode | 🐣 Modo fácil | 🐣 Einfacher Modus
🤫 A secret shortcut! | 🤫 ¡Un atajo secreto! | 🤫 Eine geheime Abkürzung!
🤫 A secret trail! | 🤫 ¡Un sendero secreto! | 🤫 Ein geheimer Pfad!
🦅 Too close to a gate! Use the eagle after it | 🦅 ¡Muy cerca de una puerta! Usa el águila después | 🦅 Zu nah an einem Tor! Benutz den Adler danach
💨 Slipstream! Stay right behind a sled to go faster | 💨 ¡Rebufo! Quédate justo detrás de un trineo para ir más rápido | 💨 Windschatten! Bleib direkt hinter einem Schlitten, dann bist du schneller
🐧 No way back for you: ride back to the path yourself! | 🐧 No hay regreso automático: ¡vuelve al camino tú solo! | 🐧 Kein Weg zurück für dich: Fahr selbst zurück zur Piste!
🌽 +200 g of food for your farm | 🌽 +200 g de comida para tu granja | 🌽 +200 g Futter für deinen Bauernhof
Gate {} skipped: no gift | Saltaste la puerta {}: sin regalo | Tor {} übersprungen: kein Geschenk
🚩 Gate {}: you rode through it. Now its question! | 🚩 Puerta {}: la pasaste. ¡Ahora su pregunta! | 🚩 Tor {}: Du bist durchgefahren. Jetzt kommt die Frage!
🪨 A rock! Answer to hop over it | 🪨 ¡Una roca! Responde para saltarla | 🪨 Ein Felsen! Antworte, um drüberzuspringen
🪨 A boulder! Answer to hop over it | 🪨 ¡Una roca gigante! Responde para saltarla | 🪨 Ein riesiger Felsen! Antworte, um drüberzuspringen
🥭 Mango juice all over! Answer to wipe it off | 🥭 ¡Jugo de mango por todos lados! Responde para limpiarlo | 🥭 Überall Mangosaft! Antworte, um ihn wegzuwischen
💥 Rimon seeds everywhere! Answer to wipe them off | 💥 ¡Semillas de granada por todos lados! Responde para limpiarlas | 💥 Überall Granatapfelkerne! Antworte, um sie wegzuwischen
🕊️ Feathers in your face! Answer to shake them off | 🕊️ ¡Plumas en tu cara! Responde para sacudirlas | 🕊️ Federn im Gesicht! Antworte, um sie abzuschütteln
🏁 {} finished in {} place! | 🏁 ¡{} terminó en {} lugar! | 🏁 {} ist auf Platz {} ins Ziel gekommen!
☁️ {}'s gas! You can hardly see! | ☁️ ¡El gas de {}! ¡Casi no ves nada! | ☁️ Gas von {}! Du siehst kaum etwas!
🐧 A penguin caught the leader! It's dragging you way off the path! Find your own way back! | 🐧 ¡Un pingüino atrapó al líder! ¡Te arrastra lejos del camino! ¡Encuentra tú solo el regreso! | 🐧 Ein Pinguin hat den Führenden erwischt! Er zieht dich weit von der Piste! Find selbst zurück!
🐧 A penguin caught you! It's dragging you off the path! Find your own way back! | 🐧 ¡Un pingüino te atrapó! ¡Te arrastra fuera del camino! ¡Encuentra tú solo el regreso! | 🐧 Ein Pinguin hat dich erwischt! Er zieht dich von der Piste! Find selbst zurück!
🐧 Your penguin caught {}! | 🐧 ¡Tu pingüino atrapó a {}! | 🐧 Dein Pinguin hat {} erwischt!
🍌 You slipped on a banana peel! | 🍌 ¡Te resbalaste con una cáscara de plátano! | 🍌 Du bist auf einer Bananenschale ausgerutscht!
🕊️ {}'s pigeon dived at you! | 🕊️ ¡La paloma de {} se lanzó contra ti! | 🕊️ Die Taube von {} hat dich angegriffen!
🕊️ A pigeon dived at you! | 🕊️ ¡Una paloma se lanzó contra ti! | 🕊️ Eine Taube hat dich angegriffen!
💥 {}'s rimon blew up next to you! | 💥 ¡La granada de {} explotó junto a ti! | 💥 Der Granatapfel von {} ist neben dir explodiert!
💥 A rimon blew up next to you! | 💥 ¡Una granada explotó junto a ti! | 💥 Ein Granatapfel ist neben dir explodiert!
🥭 {}'s mango hit you! | 🥭 ¡El mango de {} te pegó! | 🥭 Die Mango von {} hat dich getroffen!
🥭 A mango hit you! | 🥭 ¡Un mango te pegó! | 🥭 Eine Mango hat dich getroffen!
🎯 You got {}! | 🎯 ¡Le diste a {}! | 🎯 Du hast {} getroffen!
🏆 1st place: {} | 🏆 Primer lugar: {} | 🏆 1. Platz: {}
⏱️ The race is over | ⏱️ La carrera terminó | ⏱️ Das Rennen ist vorbei
Results | Resultados | Ergebnisse
didn't finish | no terminó | nicht im Ziel
# (the gifts)
Banana peel | Cáscara de plátano | Bananenschale
Mango | Mango | Mango
Gas cloud | Nube de gas | Gaswolke
Anona: speed boost | Anona: turbo | Annone: Turbo
Orange: super burst | Naranja: súper turbo | Orange: Superschub
Pigeon | Paloma | Taube
Eagle: fly! | Águila: ¡a volar! | Adler: flieg!
Throw rimon | Lanzar granada | Granatapfel werfen
🍌 A banana peel! Tap the button to drop it behind you | 🍌 ¡Una cáscara de plátano! Toca el botón para soltarla detrás de ti | 🍌 Eine Bananenschale! Tippe auf den Knopf, um sie hinter dir fallen zu lassen
🥭 A mango! Tap the button to throw it ahead | 🥭 ¡Un mango! Toca el botón para lanzarlo hacia adelante | 🥭 Eine Mango! Tippe auf den Knopf, um sie nach vorne zu werfen
☁️ Gas! Tap the button: the sleds close behind you will hardly see a thing | ☁️ ¡Gas! Toca el botón: los trineos que vienen detrás casi no verán nada | ☁️ Gas! Tippe auf den Knopf: Die Schlitten direkt hinter dir sehen kaum noch etwas
🍈 An anona! Tap the button for a burst of speed | 🍈 ¡Una anona! Toca el botón para un impulso de velocidad | 🍈 Eine Annone! Tippe auf den Knopf für einen Geschwindigkeitsschub
🍊 An orange! Tap the button for a very fast, very short burst | 🍊 ¡Una naranja! Toca el botón para un impulso muy rápido y muy corto | 🍊 Eine Orange! Tippe auf den Knopf für einen sehr schnellen, sehr kurzen Schub
🕊️ A pigeon! Tap the button: it flies fast to the sled in FIRST place and makes it spin out | 🕊️ ¡Una paloma! Toca el botón: vuela rápido al trineo en PRIMER lugar y lo hace girar | 🕊️ Eine Taube! Tippe auf den Knopf: Sie fliegt schnell zum Schlitten auf Platz EINS und bringt ihn ins Schleudern
🦅 An eagle! Tap the button: it picks up your sled and carries it far down the path | 🦅 ¡Un águila! Toca el botón: levanta tu trineo y lo lleva lejos camino abajo | 🦅 Ein Adler! Tippe auf den Knopf: Er hebt deinen Schlitten hoch und trägt ihn weit die Piste hinunter
🐧 A penguin! Tap the button: it slides all the way to the sled in FIRST place and drags it off the path | 🐧 ¡Un pingüino! Toca el botón: se desliza hasta el trineo en PRIMER lugar y lo saca del camino | 🐧 Ein Pinguin! Tippe auf den Knopf: Er rutscht bis zum Schlitten auf Platz EINS und zieht ihn von der Piste
💣 A rimon! Big button = throw it ahead. Small button = drop it behind you | 💣 ¡Una granada! Botón grande = lanzarla adelante. Botón chico = soltarla atrás | 💣 Ein Granatapfel! Großer Knopf = nach vorne werfen. Kleiner Knopf = hinter dir fallen lassen
# (drawn on the race screen)
Correct! {} = {} · ⚡ Boost + 🎁 gift! | ¡Correcto! {} = {} · ⚡ ¡Turbo + 🎁 regalo! | Richtig! {} = {} · ⚡ Turbo + 🎁 Geschenk!
Not that one. Try again: {} | Esa no. Intenta otra vez: {} | Nicht das. Nochmal: {}
Go THROUGH the gate: {} | Pasa POR la puerta: {} | Fahr DURCH das Tor: {}
You finished! {} place | ¡Terminaste! {} lugar | Im Ziel! {} Platz
{} of {} | {} de {} | {} von {}
km/h | km/h | km/h
Spinning out! | ¡Girando! | Schleudern!
Jump! | ¡Salto! | Sprung!
Skid! | ¡Derrape! | Rutschen!
Boost! | ¡Turbo! | Turbo!
❄️ Off the path — slow! | ❄️ Fuera del camino: ¡lento! | ❄️ Neben der Piste – langsam!
Go! | ¡Ya! | Los!
Easy mode: the sled follows the path by itself | Modo fácil: el trineo sigue el camino solo | Einfacher Modus: Der Schlitten folgt der Piste von selbst
Tap ◀ or ▶ to change lanes | Toca ◀ o ▶ para cambiar de carril | Tippe auf ◀ oder ▶, um die Spur zu wechseln
Hold ◀ or ▶ (or anywhere on that side) to turn | Mantén ◀ o ▶ (o cualquier parte de ese lado) para girar | Halte ◀ oder ▶ (oder irgendwo auf der Seite), um zu lenken
Skid buttons: only for a very sharp bend (sharper, but slower) | Botones de derrape: solo para curvas muy cerradas (más cerrado, pero más lento) | Rutsch-Knöpfe: nur für sehr scharfe Kurven (schärfer, aber langsamer)
MT HERMON RACING | CARRERA DEL HERMÓN | HERMON-RENNEN
KINNERET | KINÉRET | SEE GENEZARETH

# ----- Capture the Flag -----
🌊 In the river — slow, and the current pulls you! | 🌊 En el río: ¡lento, y la corriente te arrastra! | 🌊 Im Fluss – langsam, und die Strömung zieht dich mit!
🪵 Hiding in a log — nobody can see you! | 🪵 Escondido en un tronco: ¡nadie te ve! | 🪵 Versteckt in einem Baumstamm – niemand sieht dich!
🌿 In a bush — slow! | 🌿 En un arbusto: ¡lento! | 🌿 In einem Busch – langsam!
Shop | Tienda | Laden
Hit | Golpear | Schlagen
Throw | Lanzar | Werfen
Plant | Plantar | Pflanzen
Drop | Soltar | Ablegen
Grab | Agarrar | Nehmen
🕹️ Drag on the <b>left side</b> of the screen to walk. | 🕹️ Arrastra en el <b>lado izquierdo</b> de la pantalla para caminar. | 🕹️ Wisch auf der <b>linken Seite</b> des Bildschirms, um zu laufen.
👆 You can also drag <b>from your own player</b> to walk, tap an <b>enemy</b> to hit them, and (holding something to throw) tap <b>anywhere</b> to throw it there. | 👆 También puedes arrastrar <b>desde tu jugador</b> para caminar, tocar a un <b>enemigo</b> para golpearlo y (si tienes algo para lanzar) tocar <b>cualquier lugar</b> para lanzarlo ahí. | 👆 Du kannst auch <b>von deiner Figur aus</b> wischen, um zu laufen, auf einen <b>Gegner</b> tippen, um ihn zu schlagen, und (wenn du etwas zum Werfen hast) <b>irgendwohin</b> tippen, um es dorthin zu werfen.
🛒 Visit your <b>shopkeeper</b> and answer Hebrew questions to buy <b>weapons</b>. Tap one in your toolbar to hold it. | 🛒 Ve con tu <b>vendedor</b> y responde preguntas de español para comprar <b>armas</b>. Toca una en tu barra para agarrarla. | 🛒 Geh zu deinem <b>Händler</b> und beantworte Deutschfragen, um <b>Waffen</b> zu kaufen. Tippe in deiner Leiste auf eine, um sie zu halten. | en=🛒 Visit your <b>shopkeeper</b> and answer Spanish questions to buy <b>weapons</b>. Tap one in your toolbar to hold it. | he=🛒 הולכים <b>למוכר</b> ועונים על שאלות בגרמנית כדי לקנות <b>נשק</b>. לוחצים עליו בסרגל הכלים כדי להחזיק אותו.
🎯 To <b>throw</b>: drag from the Throw button to aim, then let go. A rock freezes whoever it hits. | 🎯 Para <b>lanzar</b>: arrastra desde el botón Lanzar para apuntar y suelta. Una piedra congela a quien golpea. | 🎯 Zum <b>Werfen</b>: Wisch vom Werfen-Knopf aus zum Zielen und lass los. Ein Stein friert jeden ein, den er trifft.
🍒 Eat <b>berries</b> to run faster and get health back. | 🍒 Come <b>moras</b> para correr más rápido y recuperar salud. | 🍒 Iss <b>Beeren</b>, um schneller zu laufen und Gesundheit zurückzubekommen.
🚩 Answer a question to <b>grab the enemy flag</b>, then carry it back to your base. First to <b>3</b> wins! | 🚩 Responde una pregunta para <b>agarrar la bandera enemiga</b> y llévala a tu base. ¡El primero en llegar a <b>3</b> gana! | 🚩 Beantworte eine Frage, um <b>die gegnerische Flagge zu nehmen</b>, und bring sie zu deiner Basis. Wer zuerst <b>3</b> hat, gewinnt!
💥 Knocked out? You drop the flag and come back at your base with nothing. | 💥 ¿Te noquearon? Sueltas la bandera y vuelves a tu base sin nada. | 💥 K. o.? Du verlierst die Flagge und startest ohne alles in deiner Basis.
🪨 Rocks are solid. Bump into one and you must answer a question to pass through. | 🪨 Las rocas son sólidas. Si chocas con una, tienes que responder una pregunta para pasar. | 🪨 Felsen sind fest. Wenn du gegen einen läufst, musst du eine Frage beantworten, um durchzukommen.
⚡ Smash the speed box in the middle for a burst of speed. | ⚡ Rompe la caja de velocidad del centro para un impulso. | ⚡ Zerschlag die Turbokiste in der Mitte für einen Geschwindigkeitsschub.
Tap something to buy it. You pay by answering Hebrew questions. Only right answers count! | Toca algo para comprarlo. Pagas respondiendo preguntas de español. ¡Solo cuentan las correctas! | Tippe etwas an, um es zu kaufen. Du bezahlst mit Antworten auf Deutschfragen. Nur richtige Antworten zählen! | en=Tap something to buy it. You pay by answering Spanish questions. Only right answers count! | he=לוחצים על משהו כדי לקנות אותו. משלמים בתשובות לשאלות בגרמנית. רק תשובות נכונות נחשבות!
1 question | 1 pregunta | 1 Frage
{} questions | {} preguntas | {} Fragen
Owned ✓ | Ya es tuyo ✓ | Gehört dir ✓
{} of {} ✓ | {} de {} ✓ | {} von {} ✓
{} {}: question {} of {} | {} {}: pregunta {} de {} | {} {}: Frage {} von {}
✋ No weapon | ✋ Sin arma | ✋ Keine Waffe
🚩 Carrying your flag — take it home! | 🚩 Llevas tu bandera: ¡llévala a casa! | 🚩 Du trägst deine Flagge – bring sie nach Hause!
🚩 Carrying the Blue flag — run home! | 🚩 Llevas la bandera azul: ¡corre a casa! | 🚩 Du trägst die blaue Flagge – lauf nach Hause!
🚩 Carrying the Red flag — run home! | 🚩 Llevas la bandera roja: ¡corre a casa! | 🚩 Du trägst die rote Flagge – lauf nach Hause!
⚡ Speed boost {}s | ⚡ Turbo {} s | ⚡ Turbo {} s
🍒 Berries: +{}% speed, {}s | 🍒 Moras: +{}% de velocidad, {} s | 🍒 Beeren: +{}% Tempo, {} s
💥 Knocked out! Back in {}… | 💥 ¡Noqueado! Vuelves en {}… | 💥 K. o.! Zurück in {}…
🧊 A rock hit you! You're frozen. Answer to break free | 🧊 ¡Te pegó una piedra! Estás congelado. Responde para liberarte | 🧊 Ein Stein hat dich getroffen! Du bist eingefroren. Antworte, um dich zu befreien
🚩 Answer correctly to grab the Blue flag | 🚩 Responde bien para agarrar la bandera azul | 🚩 Antworte richtig, um die blaue Flagge zu nehmen
🚩 Answer correctly to grab the Red flag | 🚩 Responde bien para agarrar la bandera roja | 🚩 Antworte richtig, um die rote Flagge zu nehmen
🪨 You bumped into a rock! Answer to pass through | 🪨 ¡Chocaste con una roca! Responde para pasar | 🪨 Du bist gegen einen Felsen gelaufen! Antworte, um durchzukommen
🪨 You can walk through rocks for {} seconds! | 🪨 ¡Puedes atravesar rocas durante {} segundos! | 🪨 Du kannst {} Sekunden lang durch Felsen laufen!
🪵 From inside a log, throw out of an open end. | 🪵 Desde dentro de un tronco, lanza por un extremo abierto. | 🪵 Aus einem Baumstamm wirfst du durch ein offenes Ende.
{} You put on the {}! Bushes don't slow you down now. | {} ¡Te pusiste las {}! Ahora los arbustos no te frenan. | {} Du hast die {} an! Büsche bremsen dich jetzt nicht mehr.
{} You got a Pomegranate tree! Walk to a good spot and press Plant. | {} ¡Tienes un granado! Camina a un buen lugar y toca Plantar. | {} Du hast einen Granatapfelbaum! Geh an eine gute Stelle und drück auf Pflanzen.
{} +1 Spear! Touch an enemy with the tip to knock them out. | {} ¡+1 lanza! Toca a un enemigo con la punta para noquearlo. | {} +1 Speer! Berühr einen Gegner mit der Spitze, um ihn k. o. zu schlagen.
{} +{} {}! Drag from the Throw button to aim. | {} ¡+{} {}! Arrastra desde el botón Lanzar para apuntar. | {} +{} {}! Wisch vom Werfen-Knopf aus, um zu zielen.
{} You got the {}! It's in your toolbar. | {} ¡Conseguiste: {}! Está en tu barra. | {} Du hast: {}! Es ist in deiner Leiste.
Blue team wins! | ¡Gana el equipo azul! | Das blaue Team gewinnt!
Red team wins! | ¡Gana el equipo rojo! | Das rote Team gewinnt!
Final score: Blue {} – {} Red | Resultado final: Azul {} – {} Rojo | Endstand: Blau {} – {} Rot
🔱 Your spear broke. {} left. | 🔱 Tu lanza se rompió. Te quedan {}. | 🔱 Dein Speer ist zerbrochen. Noch {} übrig.
🔱 Your spear broke. Buy a new one at the shop. | 🔱 Tu lanza se rompió. Compra otra en la tienda. | 🔱 Dein Speer ist zerbrochen. Kauf einen neuen im Laden.
🌳 You can't plant a tree here. Try an open spot (not a river, base, rock or log). | 🌳 Aquí no puedes plantar un árbol. Prueba en un lugar abierto (no en un río, base, roca o tronco). | 🌳 Hier kannst du keinen Baum pflanzen. Versuch eine freie Stelle (kein Fluss, keine Basis, kein Felsen, kein Baumstamm).
🌳 Tree planted! It will drop hidden pomegranate grenades. | 🌳 ¡Árbol plantado! Va a soltar granadas escondidas. | 🌳 Baum gepflanzt! Er lässt versteckte Granatäpfel fallen.
🧊 You froze {}! | 🧊 ¡Congelaste a {}! | 🧊 Du hast {} eingefroren!
⚡ Speed boost! {}× speed for {} seconds | ⚡ ¡Turbo! Velocidad ×{} durante {} segundos | ⚡ Turbo! {}× Tempo für {} Sekunden
💥 {} knocked out {}! | 💥 ¡{} noqueó a {}! | 💥 {} hat {} k. o. geschlagen!
Too slow — someone else grabbed it! | Muy lento: ¡alguien más la agarró! | Zu langsam – jemand anderes war schneller!
🚩 Got your flag back! Carry it home. | 🚩 ¡Recuperaste tu bandera! Llévala a casa. | 🚩 Deine Flagge ist zurück! Bring sie nach Hause.
🚩 You've got the flag! Run back to your base! | 🚩 ¡Tienes la bandera! ¡Corre a tu base! | 🚩 Du hast die Flagge! Lauf zurück zu deiner Basis!
🚨 {} grabbed the Blue flag! | 🚨 ¡{} agarró la bandera azul! | 🚨 {} hat die blaue Flagge!
🚨 {} grabbed the Red flag! | 🚨 ¡{} agarró la bandera roja! | 🚨 {} hat die rote Flagge!
🏠 {} brought the Blue flag home! | 🏠 ¡{} llevó la bandera azul a casa! | 🏠 {} hat die blaue Flagge nach Hause gebracht!
🏠 {} brought the Red flag home! | 🏠 ¡{} llevó la bandera roja a casa! | 🏠 {} hat die rote Flagge nach Hause gebracht!
↩️ The Blue flag returned to its base. | ↩️ La bandera azul volvió a su base. | ↩️ Die blaue Flagge ist zurück in ihrer Basis.
↩️ The Red flag returned to its base. | ↩️ La bandera roja volvió a su base. | ↩️ Die rote Flagge ist zurück in ihrer Basis.
🎉 {} scores for Blue! {} | 🎉 ¡{} anota para Azul! {} | 🎉 {} punktet für Blau! {}
🎉 {} scores for Red! {} | 🎉 ¡{} anota para Rojo! {} | 🎉 {} punktet für Rot! {}
🎉 Point for Blue! {} | 🎉 ¡Punto para Azul! {} | 🎉 Punkt für Blau! {}
🎉 Point for Red! {} | 🎉 ¡Punto para Rojo! {} | 🎉 Punkt für Rot! {}
({} of {}) | ({} de {}) | ({} von {})
⚠️ Your own flag must be in your base too before you can score! | ⚠️ ¡Tu bandera también tiene que estar en tu base para anotar! | ⚠️ Deine eigene Flagge muss auch in deiner Basis sein, bevor du punkten kannst!
⚔️ The battle begins! Grab the enemy flag! | ⚔️ ¡Empieza la batalla! ¡Agarra la bandera enemiga! | ⚔️ Die Schlacht beginnt! Hol dir die gegnerische Flagge!
🛒 Too far from the shop: walk back to it and buy again. | 🛒 Muy lejos de la tienda: regresa y vuelve a comprar. | 🛒 Zu weit vom Laden weg: Geh zurück und kauf nochmal.
💥 Snap! | 💥 ¡Crac! | 💥 Knacks!
Frozen! | ¡Congelado! | Eingefroren!
⚡ SPEED! | ⚡ ¡VELOCIDAD! | ⚡ TURBO!
💥 KO! | 💥 ¡KO! | 💥 K. o.!
BLUE BASE | BASE AZUL | BLAUE BASIS
RED BASE | BASE ROJA | ROTE BASIS
SHOP | TIENDA | LADEN
⚡ back in {}s | ⚡ vuelve en {} s | ⚡ zurück in {} s
# (the weapons)
Rock | Piedra | Stein
Stick | Palo | Stock
Forest boots | Botas de bosque | Waldstiefel
Hammer | Martillo | Hammer
Spear | Lanza | Speer
Pomegranate grenade | Granada de mano | Granatapfel-Granate
Ninja stars | Estrellas ninja | Ninjasterne
Pomegranate tree | Granado | Granatapfelbaum
Speed box | Caja de velocidad | Turbokiste
Throw it: whoever it hits freezes until they answer a question | Lánzala: a quien golpea se congela hasta que responde una pregunta | Wirf ihn: Wen er trifft, der friert ein, bis er eine Frage beantwortet
Super fast, but weak | Súper rápido, pero débil | Superschnell, aber schwach
Walk through bushes at full speed | Atraviesa arbustos a toda velocidad | Lauf mit voller Geschwindigkeit durch Büsche
Strong: hits every enemy close to you | Fuerte: golpea a todos los enemigos cerca de ti | Stark: trifft alle Gegner in deiner Nähe
No button: touch an enemy with the tip = knocked out! Breaks after one stab | Sin botón: toca a un enemigo con la punta = ¡noqueado! Se rompe después de un golpe | Ohne Knopf: Berühr einen Gegner mit der Spitze = k. o.! Zerbricht nach einem Stich
You get 2. Throw one: it hides, and blows up when an enemy comes near (half their health) | Recibes 2. Lanza una: se esconde y explota cuando se acerca un enemigo (la mitad de su salud) | Du bekommst 2. Wirf eine: Sie versteckt sich und explodiert, wenn ein Gegner näher kommt (halbe Gesundheit)
You get 5. Each one hits every enemy in its path | Recibes 5. Cada una golpea a todos los enemigos en su camino | Du bekommst 5. Jeder trifft alle Gegner auf seinem Weg
Plant it anywhere: it drops 4 hidden grenades over 2 minutes, then becomes a log | Plántalo donde quieras: suelta 4 granadas escondidas en 2 minutos y luego se vuelve un tronco | Pflanz ihn irgendwo: Er lässt in 2 Minuten 4 versteckte Granaten fallen und wird dann zum Baumstamm
`;
