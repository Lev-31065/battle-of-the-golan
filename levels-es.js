// levels-es.js — the Spanish course (Latin American Spanish, learned from English). Daniel 2026-12-13.
// Its own order (not a copy of the Hebrew course's): 2 number levels, 7 word-only levels, then 30 levels
// from "¡Hola!" to the subjunctive.
// words.js uses these instead of its Hebrew levels when the course is Spanish (course.js).
// There are no premade (teacher) decks in this course: those are for learning Hebrew only.
//
// HOW A LEVEL LOOKS:
//   esLevel({
//     id: "es-ar-verbs",                                  ← never change an id: saved progress uses it
//     english: "Present tense: -ar verbs",                ← the level's name in English
//     spanish: "Presente: verbos en -ar",                 ← … and in Spanish
//     words: `…one question per line…`,                   ← the A part
//     b: `…one question per line…`,                       ← the B part: sentences mixing in earlier topics
//   });
//
// HOW A LINE LOOKS:   english = right answer | wrong 1 | wrong 2 | wrong 3
//   the dog = el perro | la perro | los perros
//   Optional, at the end:  # hint           (shown small under the English, like the infinitive)
//     I speak = hablo | hablas | habla # hablar
//   Optional, for "I" / "we" lines that change for a girl:  || her right answer | her wrong ones
//     I am tired = Estoy cansado | Soy cansado || Estoy cansada | Soy cansada
//   Lines starting with // are notes, and empty lines are skipped.
//   Never use = | # or ` inside the words themselves.
//
// The checkpoints (✅ reviews) come after these levels:
const CHECKPOINTS_ES = ["level-es-ser", "level-es-er-ir-verbs", "level-es-stem-change", "level-es-direct-objects", "level-es-pret-vs-imperf", "level-es-subjunctive"];

const LEVELS_ES = [];   // the A parts, in order
const LEVEL_B_ES = {};  // the B parts, by level id

// Turn the text of a level into questions: { english, hebrew, wrong, hint?, f? }.
// ("hebrew" is the game's old name for "the answer in the language you learn": here it is the Spanish.)
function esLines(text, levelId) {
  const words = [];
  for (const raw of String(text || "").split(/\r?\n/)) {
    let line = raw.trim();
    if (!line || line.startsWith("//")) continue;
    let hint = "";
    const hash = line.indexOf(" # ");
    if (hash !== -1) { hint = line.slice(hash + 3).trim(); line = line.slice(0, hash); }
    const equals = line.indexOf(" = ");
    if (equals === -1) { console.warn("levels-es.js: no ' = ' in", levelId, raw); continue; }
    const english = line.slice(0, equals).trim();
    const [male, female] = line.slice(equals + 3).split("||");
    const answers = (part) => part.split("|").map((s) => s.trim()).filter(Boolean);
    const [right, ...wrong] = answers(male);
    if (!english || !right) { console.warn("levels-es.js: empty part in", levelId, raw); continue; }
    const word = { english, hebrew: right, wrong: wrong.filter((w) => w !== right) };
    if (hint) word.hint = hint;
    if (female) {
      const [fRight, ...fWrong] = answers(female);
      if (fRight) word.f = { hebrew: fRight, wrong: fWrong.filter((w) => w !== fRight) };
    }
    words.push(word);
  }
  return words;
}

// Add one level (in order). Its id gets "level-" in front, so its B part is "review-…".
// basics: true = a very first step (the numbers): before everything, no B part, not in the checkpoints,
// and Auto never STARTS there (like the Hebrew course's letter levels).
// A level with no b list has no B part at all (the word-only levels and ¡Hola!).
function esLevel({ id, english, spanish, words, b, basics }) {
  const levelId = "level-" + id;
  const listB = esLines(b, levelId);
  LEVELS_ES.push({ id: levelId, english, hebrew: spanish, words: esLines(words, levelId), basics: Boolean(basics), noB: !listB.length });
  if (listB.length) LEVEL_B_ES[levelId] = listB;
}

// =====================================================================================
// THE LEVELS
// =====================================================================================

// ----- The very first steps: numbers (basics: before everything; Auto only drops here if the words are too hard) -----
esLevel({
  id: "es-num-1", basics: true,
  english: "Numbers 0–20",
  spanish: "Los números del 0 al 20",
  words: `
0 = cero | ocho | once
1 = uno | once | nueve
2 = dos | doce | diez
3 = tres | trece | treinta
4 = cuatro | catorce | cuarenta
5 = cinco | quince | cincuenta
6 = seis | dieciséis | siete
7 = siete | seis | setenta
8 = ocho | dieciocho | ochenta
9 = nueve | nuevo | diecinueve
10 = diez | dos | doce
11 = once | uno | quince
12 = doce | dos | diez
13 = trece | tres | treinta
14 = catorce | cuatro | cuarenta
15 = quince | cinco | cincuenta
16 = dieciséis | seis | sesenta
17 = diecisiete | siete | setenta
18 = dieciocho | ocho | ochenta
19 = diecinueve | nueve | noventa
20 = veinte | doce | dos
`,
});

esLevel({
  id: "es-num-2", basics: true,
  english: "Numbers 21–100",
  spanish: "Los números del 21 al 100",
  words: `
21 = veintiuno | veinteuno | treinta y uno
22 = veintidós | veinte dos | doce
23 = veintitrés | treinta y dos | trece
24 = veinticuatro | catorce | cuarenta y dos
25 = veinticinco | cincuenta y dos | quince
26 = veintiséis | dieciséis | sesenta y dos
27 = veintisiete | setenta y dos | diecisiete
28 = veintiocho | ochenta y dos | dieciocho
29 = veintinueve | noventa y dos | diecinueve
30 = treinta | trece | tres
31 = treinta y uno | trece y uno | veintiuno
35 = treinta y cinco | trece y cinco | cincuenta y tres
40 = cuarenta | catorce | cuatro
44 = cuarenta y cuatro | catorce y cuatro | cuarenta y catorce
50 = cincuenta | quince | cinco
55 = cincuenta y cinco | quince y cinco | cincuenta y quince
60 = sesenta | setenta | dieciséis
66 = sesenta y seis | setenta y seis | dieciséis y seis
70 = setenta | sesenta | diecisiete
77 = setenta y siete | sesenta y siete | setenta y seis
80 = ochenta | dieciocho | ocho
88 = ochenta y ocho | dieciocho y ocho | ochenta y dieciocho
90 = noventa | nueve | diecinueve
99 = noventa y nueve | nueve y nueve | noventa y diecinueve
100 = cien | ciento | mil
`,
});

// ----- Words only: no sentences yet (no B part). Auto starts beginners at the first one. -----
esLevel({
  id: "es-words-animals",
  english: "First words: animals",
  spanish: "Primeras palabras: los animales",
  words: `
dog = perro | pero | pelo | gato
cat = gato | pato | gallo | perro
bird = pájaro | pato | paso | pez
fish (alive, in the water) = pez | pescado | pie | pato
horse = caballo | cabello | camello | cabra
cow = vaca | vaso | toro | oveja
pig = cerdo | cero | cordero | perro
sheep = oveja | abeja | oreja | cabra
goat = cabra | cebra | cabello | oveja
hen = gallina | galleta | camino | pato
rooster = gallo | caballo | gato | pollo
duck = pato | gato | plato | pájaro
mouse = ratón | botón | rato | conejo
rabbit = conejo | consejo | cangrejo | ratón
bear = oso | ojo | hueso | lobo
wolf = lobo | loco | oso | zorro
fox = zorro | gorro | toro | lobo
lion = león | leche | limón | tigre
tiger = tigre | tierra | león | tiburón
elephant = elefante | elegante | jirafa | serpiente
giraffe = jirafa | girasol | jarra | elefante
monkey = mono | mano | moto | oso
snake = serpiente | sartén | siempre | tortuga
turtle = tortuga | tortilla | torta | rana
frog = rana | rama | ratón | araña
spider = araña | arena | rana | abeja
bee = abeja | oveja | oreja | mosca
fly (the insect) = mosca | moto | mono | abeja
butterfly = mariposa | marisco | mariachi | pájaro
ant = hormiga | amiga | horno | araña
whale = ballena | botella | tiburón | delfín
shark = tiburón | timón | ballena | tigre
dolphin = delfín | dolor | delgado | ballena
bull = toro | torre | oro | vaca
donkey = burro | barro | caballo | perro
camel = camello | caballo | cabello | camión
owl = búho | humo | huevo | pájaro
eagle = águila | aguja | agua | pájaro
pet = mascota | máscara | mosca | mochila
animal = animal | anillo | ánimo | almohada
`,
});

esLevel({
  id: "es-words-food",
  english: "First words: food and drinks",
  spanish: "Primeras palabras: la comida y las bebidas",
  words: `
water = agua | aguja | ajo | leche
milk = leche | lechuga | noche | jugo
juice = jugo | juego | yogur | agua
coffee = café | calle | té | leche
tea = té | café | pan | sal
bread = pan | papa | pastel | pez
rice = arroz | arena | maíz | pasta
egg = huevo | hueso | nuevo | queso
cheese = queso | beso | hueso | huevo
meat = carne | carro | café | pescado
fish (to eat) = pescado | pez | pecado | pollo
chicken (to eat) = pollo | polo | pavo | pescado
apple = manzana | mañana | ventana | pera
orange (the fruit) = naranja | granja | manzana | limón
banana = plátano | plato | piña | pera
lemon = limón | melón | león | lima
strawberry = fresa | frase | mesa | cereza
grapes = uvas | uñas | peras | papas
pear = pera | perro | piña | papa
pineapple = piña | niña | pino | pera
watermelon = sandía | sandalia | melón | semilla
potato = papa | papá | pera | pan
tomato = tomate | tomar | chocolate | aguacate
avocado = aguacate | abogado | aguacero | tomate
onion = cebolla | botella | ceja | ajo
garlic = ajo | ojo | agua | sal
carrot = zanahoria | zapato | sandía | cebolla
corn = maíz | más | arroz | país
salt = sal | sol | sopa | azúcar
sugar = azúcar | azul | zapato | sal
soup = sopa | ropa | jabón | sal
cake = pastel | pastilla | papel | pan
cookie = galleta | gallina | maleta | pastel
chocolate = chocolate | caramelo | café | tomate
ice cream = helado | hielo | lado | queso
salad = ensalada | almohada | espalda | sopa
beans = frijoles | fresas | frío | arroz
breakfast = desayuno | despacio | almuerzo | cena
lunch = almuerzo | almohada | desayuno | cena
dinner = cena | cine | almuerzo | comida
food = comida | comedor | camino | bebida
drink (something to drink) = bebida | bebé | comida | botella
`,
});

esLevel({
  id: "es-words-home-school",
  english: "First words: home and school",
  spanish: "Primeras palabras: la casa y la escuela",
  words: `
house = casa | caza | cosa | cama
bedroom = cuarto | cuatro | cuadro | baño
kitchen = cocina | coche | cochino | baño
bathroom = baño | año | bajo | cuarto
bed = cama | casa | cara | mesa
table = mesa | misa | cama | silla
chair = silla | sello | mesa | sillón
door = puerta | puerto | perro | ventana
window = ventana | venta | mañana | puerta
roof = techo | hecho | pecho | piso
wall = pared | parque | red | puerta
garden = jardín | jabón | jarra | parque
key = llave | llama | lluvia | puerta
cell phone = celular | cereal | célula | computadora
computer = computadora | comprador | televisión | celular
lamp = lámpara | lápiz | lata | luz
light = luz | lunes | voz | lámpara
mirror = espejo | espada | conejo | ventana
school = escuela | escoba | cuchara | clase
teacher (m.) = maestro | maestra | ministro | estudiante
student = estudiante | estudio | escuela | maestro
book = libro | libre | libra | cuaderno
notebook = cuaderno | cuadro | cuarto | libro
pencil = lápiz | lámpara | lápices | pluma
pen = pluma | pelo | playa | lápiz
paper = papel | papá | pastel | pared
backpack = mochila | mejilla | maleta | cuaderno
eraser = borrador | borrar | brazo | lápiz
scissors = tijeras | tierra | tenedor | regla
ruler = regla | regalo | reina | tijeras
homework = tarea | tarde | tierra | examen
test / exam = examen | ejemplo | examinar | tarea
class = clase | casa | clave | escuela
clock = reloj | rojo | ropa | radio
car = carro | caro | carta | camión
plane = avión | camión | abeja | tren
train = tren | tres | trece | avión
bike = bicicleta | biblioteca | motocicleta | carro
ball = pelota | pelo | piloto | juego
toy = juguete | jugo | jugador | pelota
`,
});

esLevel({
  id: "es-words-people-body",
  english: "First words: people, family and the body",
  spanish: "Primeras palabras: la gente, la familia y el cuerpo",
  words: `
man = hombre | hambre | nombre | mujer
woman = mujer | mejor | hombre | madre
boy = niño | niña | nieto | hombre
girl = niña | niño | piña | mujer
baby = bebé | bebida | beber | niño
mom = mamá | papá | mañana | abuela
dad = papá | papa | mamá | tío
brother = hermano | hermana | hermoso | primo
sister = hermana | hermano | semana | prima
grandma = abuela | abuelo | abeja | tía
grandpa = abuelo | abuela | abrigo | tío
uncle = tío | tía | río | primo
aunt = tía | tío | día | prima
cousin (m.) = primo | prima | primero | hermano
son = hijo | hija | hielo | hermano
daughter = hija | hijo | hoja | hermana
family = familia | farmacia | fábrica | amiga
friend (m.) = amigo | amiga | abrigo | amor
friend (f.) = amiga | amigo | hormiga | mamá
neighbor (m.) = vecino | vecina | cocina | amigo
people = gente | diente | mente | familia
head = cabeza | cabello | cabra | cara
hair = pelo | perro | pera | cabeza
face = cara | casa | carro | ojo
eye = ojo | ajo | oreja | boca
ear = oreja | oveja | abeja | ojo
nose = nariz | raíz | maíz | boca
mouth = boca | bota | vaca | nariz
tooth = diente | mente | dentista | boca
hand = mano | mono | mañana | pie
arm = brazo | abrazo | barco | pierna
leg = pierna | piedra | pera | brazo
foot = pie | pez | pan | mano
finger = dedo | dado | dolor | mano
back (of the body) = espalda | espada | ensalada | pecho
heart = corazón | cerebro | ratón | cabeza
stomach = estómago | estrella | espalda | corazón
doctor (m.) = doctor | dolor | dentista | maestro
`,
});

esLevel({
  id: "es-words-clothes-colors",
  english: "First words: clothes and colors",
  spanish: "Primeras palabras: la ropa y los colores",
  words: `
clothes = ropa | sopa | roca | robo
shirt = camisa | cama | camino | falda
T-shirt = camiseta | camisa | casita | calcetín
pants = pantalones | pantallas | zapatos | faldas
shoes = zapatos | sapos | patos | calcetines
sneakers = tenis | tienda | toallas | pelotas
socks = calcetines | camisetas | zapatos | collares
dress = vestido | ventana | camisa | falda
skirt = falda | falta | vestido | camisa
hat = sombrero | sombra | sombrilla | gorra
cap = gorra | guerra | sombrero | zapato
coat = abrigo | abrazo | abril | camisa
glasses = lentes | dientes | lunes | gorras
umbrella = paraguas | paracaídas | parabrisas | sombrero
swimsuit = traje de baño | traje de novia | toalla | baño
towel = toalla | tortilla | taza | jabón
pajamas = pijama | piñata | playa | ropa
ring = anillo | amarillo | ardilla | collar
necklace = collar | color | cuello | anillo
belt = cinturón | cintura | cartón | collar
watch = reloj | rojo | ropa | anillo
red = rojo | reloj | roto | azul
blue = azul | azúcar | verde | gris
green = verde | verdad | ver | amarillo
yellow = amarillo | martillo | anillo | blanco
white = blanco | banco | blando | negro
black = negro | negocio | blanco | gris
gray = gris | gratis | grande | negro
brown = café | calle | carne | negro
pink = rosado | rizado | morado | rojo
purple = morado | mojado | moreno | rosado
orange (the color) = anaranjado | enojado | amarillo | rosado
color = color | calor | dolor | collar
`,
});

esLevel({
  id: "es-words-actions",
  english: "First words: action words (to eat, to run)",
  spanish: "Primeras palabras: los verbos (comer, correr)",
  words: `
to eat = comer | correr | comprar | beber
to drink = beber | deber | ver | comer
to run = correr | comer | cerrar | caminar
to walk = caminar | cambiar | cantar | correr
to speak = hablar | bailar | escuchar | cantar
to sing = cantar | contar | cenar | bailar
to dance = bailar | bajar | bañar | cantar
to sleep = dormir | despertar | dormido | soñar
to read = leer | ver | reír | escribir
to write = escribir | describir | escuchar | leer
to listen = escuchar | esconder | escribir | mirar
to see = ver | ir | leer | oír
to hear = oír | ir | ver | leer
to play (a game or sport) = jugar | juzgar | tocar | ganar
to play (an instrument) = tocar | tomar | jugar | cantar
to work = trabajar | viajar | bajar | estudiar
to study = estudiar | estudio | ayudar | trabajar
to learn = aprender | apretar | enseñar | aprobar
to teach = enseñar | soñar | señalar | aprender
to open = abrir | abril | subir | cerrar
to close = cerrar | cenar | correr | abrir
to buy = comprar | comparar | comer | vender
to sell = vender | venir | ver | comprar
to go = ir | oír | ver | venir
to come = venir | vender | vivir | ir
to live = vivir | venir | beber | ver
to cook = cocinar | cocina | caminar | comer
to wash = lavar | llevar | llorar | limpiar
to cry = llorar | llover | llamar | reír
to laugh = reír | leer | llorar | correr
to call = llamar | llevar | llegar | hablar
to arrive = llegar | llevar | llamar | salir
to swim = nadar | nadie | navegar | correr
to fly = volar | volver | votar | saltar
to jump = saltar | salir | saludar | volar
to want = querer | quedar | creer | poder
to help = ayudar | ayunar | andar | estudiar
to look for = buscar | bucear | besar | encontrar
to find = encontrar | encantar | contar | buscar
to win = ganar | gastar | gozar | perder
to lose = perder | pedir | prender | ganar
to travel = viajar | vigilar | vivir | volar
`,
});

esLevel({
  id: "es-words-describing",
  english: "First words: describing words (big, happy, fast)",
  spanish: "Primeras palabras: cómo es (grande, feliz, rápido)",
  words: `
big = grande | gordo | grado | pequeño
small = pequeño | pescado | poco | grande
tall = alto | auto | largo | bajo
short (not tall) = bajo | baño | corto | alto
long = largo | lago | lejos | corto
new = nuevo | nueve | huevo | viejo
old (not new) = viejo | vecino | joven | nuevo
young = joven | jueves | junto | viejo
good = bueno | nuevo | buzo | malo
bad = malo | mano | loco | bueno
happy = feliz | fácil | feo | triste
sad = triste | tarde | listo | feliz
pretty = bonito | botón | bueno | feo
ugly = feo | feliz | fuego | bonito
hot = caliente | cliente | calor | frío
cold = frío | río | fresa | caliente
fast = rápido | radio | rico | lento
slow = lento | lentes | lindo | rápido
easy = fácil | feliz | flaco | difícil
difficult = difícil | diferente | dulce | fácil
expensive = caro | carro | cara | barato
cheap = barato | barco | bajo | caro
clean = limpio | lindo | listo | sucio
dirty = sucio | suelo | sur | limpio
full = lleno | lento | lejos | vacío
empty = vacío | vaso | vivo | lleno
rich = rico | río | ruido | pobre
poor = pobre | padre | poder | rico
strong = fuerte | fuente | frente | débil
weak = débil | deber | doble | fuerte
tired = cansado | casado | contento | dormido
angry = enojado | enfermo | anaranjado | contento
sick = enfermo | enfermero | enojado | sano
funny = divertido | diferente | serio | aburrido
boring = aburrido | abierto | aburrir | divertido
nice / friendly = simpático | simple | sábado | antipático
smart = inteligente | interesante | elegante | tonto
very = muy | mucho | mal | poco
a lot = mucho | muy | mudo | poco
a little = poco | pozo | pequeño | mucho
`,
});

// ----- More words only (no B part): placed after the first 7 word levels -----
esLevel({
  id: "es-words-town",
  english: "First words: in town",
  spanish: "Primeras palabras: en la ciudad",
  words: `
// --- the town ---
city = ciudad | cuidado | ciudadano | pueblo
town / village = pueblo | puerto | público | ciudad
street = calle | calla | valle | camino
avenue = avenida | aventura | avena | calle
road / highway = carretera | carrera | cartera | cafetería
bridge = puente | fuente | puerta | pueblo
corner (of a street) = esquina | espina | cocina | calle
building = edificio | ejercicio | beneficio | oficina
square (in town) = plaza | playa | plata | parque
park = parque | parte | puerto | jardín
fountain = fuente | puente | frente | fuerte
city center = centro | cuento | cerca | barrio
traffic light = semáforo | sombrero | semana | señal
// --- places to go ---
store = tienda | tierra | tiempo | mercado
market = mercado | marcado | mercancía | tienda
supermarket = supermercado | superficie | mercado | tienda
bank (for money) = banco | barco | blanco | caja
pharmacy = farmacia | familia | fábrica | hospital
hospital = hospital | hostal | hotel | farmacia
library (to borrow books) = biblioteca | librería | bicicleta | libro
bookstore = librería | biblioteca | lechería | libro
church = iglesia | inglesa | igual | escuela
museum = museo | música | muslo | cine
movie theater = cine | cena | ciego | teatro
restaurant = restaurante | restaurar | estudiante | cafetería
café / coffee shop = cafetería | cafetera | carnicería | panadería
bakery = panadería | panadero | papelería | carnicería
hotel = hotel | hora | hotelero | hospital
office = oficina | oficio | cocina | edificio
factory = fábrica | fabricar | farmacia | oficina
stadium = estadio | estudio | estado | gimnasio
gym = gimnasio | gimnasta | genio | estadio
zoo = zoológico | zoólogo | lógico | parque
swimming pool = piscina | pisada | cocina | playa
mall = centro comercial | centro cultural | comercio central | mercado central
// --- getting around ---
airport = aeropuerto | aeroplano | puerto | estación
port / harbor = puerto | puerta | puente | playa
station (train or bus) = estación | estatua | estacionamiento | parada
bus stop = parada | pared | parado | estación
parking lot = estacionamiento | estación | establecimiento | parque
gas station = gasolinera | gasolina | gaseosa | gimnasio
police station = estación de policía | estación de bomberos | estación de tren | estación de radio
`,
});

esLevel({
  id: "es-words-nature",
  english: "First words: nature and weather",
  spanish: "Primeras palabras: la naturaleza y el clima",
  words: `
// --- plants and land ---
nature = naturaleza | natural | natación | nación
tree = árbol | árabe | abril | hoja
flower = flor | flojo | flan | hoja
leaf (of a tree) = hoja | ojo | hija | rama
branch (of a tree) = rama | rana | cama | hoja
grass = pasto | pasta | paso | hoja
plant = planta | plata | plato | flor
forest = bosque | bosquejo | buque | campo
jungle = selva | salsa | silla | bosque
field / countryside = campo | campana | cambio | bosque
mountain = montaña | mañana | montón | volcán
hill = colina | cocina | cortina | montaña
volcano = volcán | volar | balcón | montaña
desert = desierto | despierto | descuento | selva
stone = piedra | pierna | piel | arena
cave = cueva | cuerpo | nueva | piedra
earth / soil = tierra | tierno | terraza | arena
world = mundo | mudo | mando | tierra
// --- water ---
river = río | rico | frío | lago
lake = lago | largo | lado | mar
sea = mar | más | mal | lago
ocean = océano | ocaso | oscuro | mar
beach = playa | plaza | plata | arena
sand = arena | araña | avena | tierra
wave (of the sea) = ola | hola | olla | ala
island = isla | silla | sala | playa
waterfall = cascada | cáscara | casada | río
// --- sky and weather ---
sky = cielo | hielo | cine | nube
sun = sol | sal | sur | luna
moon = luna | lunes | lana | sol
star = estrella | estrecha | escalera | luna
cloud = nube | nueve | nuevo | cielo
air = aire | arte | arde | viento
wind = viento | vino | cuento | lluvia
rain (noun) = lluvia | llave | llover | nieve
snow (noun) = nieve | nieva | nube | nieto
storm = tormenta | tormento | tortuga | trueno
thunder = trueno | tren | trueque | rayo
lightning = rayo | raya | rato | trueno
fog = niebla | nieve | nube | tabla
ice = hielo | cielo | helado | nieve
rainbow = arcoíris | arco | ardilla | lluvia
fire = fuego | juego | feo | hielo
heat = calor | color | caldo | frío
`,
});

esLevel({
  id: "es-words-house",
  english: "First words: at home",
  spanish: "Primeras palabras: en la casa",
  words: `
// --- rooms and parts of the house ---
apartment = departamento | deportista | compartimento | edificio
living room = sala | salsa | sal | cocina
dining room = comedor | comida | corredor | cocina
floor (you walk on it) = piso | peso | paso | techo
stairs = escalera | escalar | escuela | elevador
elevator = elevador | elevado | alrededor | escalera
garage = garaje | garganta | gaseosa | jardín
balcony = balcón | balón | barco | ventana
patio = patio | pato | pavo | piso
// --- furniture ---
furniture = muebles | muelas | museos | mesas
sofa / couch = sofá | sopa | sordo | silla
armchair = sillón | silla | salón | sofá
shelf = estante | estudiante | estanque | cajón
drawer = cajón | caja | cajero | jabón
closet = clóset | colchón | cochera | cajón
pillow = almohada | almendra | alfombra | cama
blanket = cobija | cobra | coneja | almohada
rug / carpet = alfombra | almohada | alambre | cortina
curtain = cortina | cocina | corbata | ventana
picture (on the wall) = cuadro | cuarto | cuatro | cuaderno
fan (for air) = ventilador | ventana | ventaja | lámpara
doorbell = timbre | tiempo | tigre | puerta
// --- kitchen ---
fridge = refrigerador | refresco | regador | estufa
stove = estufa | estafa | escoba | horno
oven = horno | hongo | hombro | estufa
microwave = microondas | micrófono | microbús | horno
plate = plato | pato | plata | vaso
glass (for drinking) = vaso | vaca | caso | taza
cup / mug = taza | tapa | tiza | vaso
spoon = cuchara | cuchillo | cucaracha | tenedor
knife = cuchillo | cuchara | cuello | tenedor
fork = tenedor | teléfono | tendero | cuchara
pot (for cooking) = olla | ola | hoja | sartén
frying pan = sartén | sardina | satén | olla
trash = basura | basurero | bastón | ruido
trash can = basurero | basura | barrendero | caja
box = caja | cara | cama | cajón
// --- bathroom ---
shower = ducha | duda | dulce | baño
bathtub = tina | tinta | tiza | ducha
toilet = inodoro | incoloro | idioma | toalla
soap = jabón | jamón | botón | toalla
toothbrush = cepillo de dientes | cepillo de pelo | pasta de dientes | hilo de dientes
`,
});

esLevel({
  id: "es-words-time",
  english: "First words: time (hour, week, year)",
  spanish: "Primeras palabras: el tiempo (hora, semana, año)",
  words: `
// --- units of time ---
second (of time) = segundo | según | seguro | minuto
minute = minuto | menú | mínimo | segundo
hour = hora | ahora | oro | día
day = día | tía | diez | noche
week = semana | semilla | ventana | mes
month = mes | más | mesa | año
year = año | mano | baño | mes
century = siglo | silla | cielo | año
weekend = fin de semana | fin de mes | fin de año | semana fin
half an hour = media hora | medio hora | mitad hora | media ahora
a quarter of an hour = un cuarto de hora | un cuatro de hora | una cuarta de hora | un cuarto de ahora
// --- parts of the day ---
the morning = la mañana | la manzana | la semana | la tarde # mañana alone also means tomorrow
afternoon = tarde | tarea | carne | noche
night = noche | coche | leche | día
noon = mediodía | medianoche | medio | mediano
midnight = medianoche | mediodía | noche | media
tonight = esta noche | este noche | esa noche | anoche
the day after tomorrow = pasado mañana | pasada mañana | mañana pasado | anteayer
// --- months ---
February = febrero | fiebre | enero | abril
May = mayo | mayor | malo | marzo
July = julio | junio | jugo | jueves
October = octubre | ocho | octavo | diciembre
December = diciembre | diecisiete | noviembre | octubre
// --- when? ---
now = ahora | hora | aura | antes
later = más tarde | más temprano | muy tarde | tarde más
soon = pronto | prisa | primo | tarde
early = temprano | templado | tiempo | tarde
before = antes | antiguo | apenas | después
after = después | despacio | desde | antes
until = hasta | hacia | desde | entre
the past = el pasado | el pesado | la pasada | el futuro
future = futuro | fútbol | furioso | pasado
time (as in: I have no time) = tiempo | templo | temprano | hora
// --- dates and special days ---
date (day and month) = fecha | flecha | hecho | fiesta
calendar = calendario | caliente | colador | reloj
birthday = cumpleaños | cumplido | campaña | fiesta
party = fiesta | siesta | fresa | cena
nap = siesta | fiesta | sierra | noche
vacation = vacaciones | vacunas | vagones | fiestas
alarm clock = despertador | despertar | desayuno | reloj
`,
});

esLevel({
  id: "es-words-travel",
  english: "First words: getting around and travel",
  spanish: "Primeras palabras: el transporte y los viajes",
  words: `
// --- ways to travel ---
bus = autobús | autopista | automático | avión
truck (big, for cargo) = camión | camino | canción | autobús
motorcycle = moto | mono | foto | bici
boat = barco | barro | marco | puerto
taxi = taxi | tacos | texto | autobús
subway = metro | metal | meta | tren
helicopter = helicóptero | hélice | helado | avión
// --- on a trip ---
trip = viaje | viejo | traje | viajar
ticket = boleto | bolsa | bolero | balón
suitcase = maleta | maletín | muleta | mochila
luggage = equipaje | equipo | paisaje | pasaje
map = mapa | mapache | papa | maleta
passport = pasaporte | pasatiempo | pasajero | boleto
passenger = pasajero | pasaje | paisaje | pasaporte
tourist = turista | turismo | tarjeta | pasajero
flight = vuelo | vuela | abuelo | viaje
seat = asiento | aceite | asunto | acento
line (of people waiting) = fila | filo | hilo | fiesta
reservation = reservación | revolución | conversación | recepción
room (in a hotel) = habitación | habilidad | invitación | estación
guide (tour guide) = guía | guiar | gula | gira
camera = cámara | cama | camarón | camión
postcard = postal | postre | portal | carta
money = dinero | diario | dinamita | dedo
arrival = llegada | llegado | llegar | salida
departure = salida | salido | salir | llegada
// --- on the road ---
driver (m.) = conductor | conducir | constructor | pasajero
pilot = piloto | pelota | plato | pasajero
traffic = tráfico | trágico | tráiler | trabajo
gas (fuel for a car) = gasolina | gaseosa | gasolinera | galleta
tire = llanta | llanto | llama | lata
wheel = rueda | ruido | ruta | rama
driver's license = licencia | licenciado | silencio | ciencia
border (between countries) = frontera | frente | fruta | carrera
// --- directions ---
north = norte | noche | nota | sur
south = sur | sol | sal | norte
east = este | oeste | esto | estar
west = oeste | este | oreja | norte
left (direction) = izquierda | derecha | esquina | iglesia
right (direction, not left) = derecha | derecho | dedo | izquierda
`,
});

esLevel({
  id: "es-words-hobbies-jobs",
  english: "First words: hobbies, sports and jobs",
  spanish: "Primeras palabras: los pasatiempos, los deportes y los trabajos",
  words: `
// --- sports ---
sport = deporte | deportista | pasaporte | depósito
soccer = fútbol | básquetbol | béisbol | voleibol
basketball = básquetbol | béisbol | fútbol | balón
baseball = béisbol | balón | básquetbol | bastón
swimming = natación | nación | naturaleza | nadar
team = equipo | equipaje | equipado | estadio
player (m.) = jugador | jugadora | juguete | jugar
goal (in soccer) = gol | col | gel | sol
match (a soccer game) = partido | partir | pariente | parque
race (running) = carrera | carretera | cartera | correr
// --- hobbies ---
hobby = pasatiempo | pasaporte | pasajero | pasado
music = música | músico | museo | magia
video game = videojuego | videoclip | juguete | película
movie = película | peluca | pelícano | cine
dance (noun) = baile | bailar | calle | balde
drawing (a picture) = dibujo | dibujar | debajo | dulce
painting (the art) = pintura | pintor | cintura | pintar
art = arte | aire | arde | parte
guitar = guitarra | guitarrista | guerra | gorra
piano = piano | pino | plano | pintor
// --- jobs ---
job = empleo | empleado | ejemplo | emblema
teacher (f.) = maestra | maestro | muestra | maceta
doctor (f.) = doctora | doctor | doctorado | decorada
nurse (f.) = enfermera | enfermero | enferma | enfermería
dentist = dentista | dentadura | diente | dentro
vet (m.) = veterinario | veterinaria | veterano | vecino
cook (m.) = cocinero | cocinera | cocina | cocinar
waitress = mesera | mesero | mesa | mesada
baker (m.) = panadero | panadera | panadería | pandero
farmer (m.) = granjero | granjera | granja | extranjero
lawyer (f.) = abogada | abogado | aguacate | ahogada
engineer (m.) = ingeniero | ingeniera | ingenioso | ingenuo
mechanic (m.) = mecánico | mecánica | médico | máquina
salesperson (m.) = vendedor | vendedora | vender | venado
boss (f.) = jefa | jefe | jefes | jirafa
journalist = periodista | periódico | periodo | pianista
writer (f.) = escritora | escritor | escritorio | escribir
painter (m.) = pintor | pintora | pintura | pintar
artist = artista | artículo | artesano | atleta
musician (m.) = músico | música | mágico | médico
actor = actor | actriz | acción | autor
actress = actriz | actor | actitud | matriz
`,
});

esLevel({
  id: "es-words-more-actions",
  english: "First words: more action words (to wait, to pay)",
  spanish: "Primeras palabras: más verbos (esperar, pagar)",
  words: `
// --- everyday verbs ---
to have = tener | temer | tender | traer
to do / to make = hacer | nacer | hacia | poner
to be able to (can) = poder | podar | pedir | querer
to say / to tell = decir | decidir | dejar | dormir
to give = dar | dejar | dato | traer
to put = poner | poder | ponen | tener
to bring = traer | traje | tirar | llevar
to carry / to take along = llevar | lavar | llover | traer
to take (the bus, a drink) = tomar | tomate | tumbar | tirar
to wait = esperar | espiar | separar | escapar
to start = empezar | empujar | pensar | terminar
to finish = terminar | término | temer | empezar
to use = usar | usted | asar | pasar
to need = necesitar | necesidad | necesario | merecer
to change = cambiar | caminar | cambio | combinar
// --- coming and going ---
to go out / to leave = salir | saltar | subir | entrar
to go in / to enter = entrar | entre | encontrar | salir
to go up = subir | sufrir | sumar | bajar
to go down = bajar | bañar | viajar | subir
to come back / to return = volver | volar | vender | venir
to drive = manejar | manejo | mandar | mojar
to visit = visitar | invitar | vigilar | vestir
to invite = invitar | imitar | evitar | visitar
// --- thinking and talking ---
to think = pensar | pesar | pasar | penar
to know (a fact) = saber | sabor | subir | conocer
to know (a person or place) = conocer | cocer | conocido | saber
to understand = entender | tender | entrar | aprender
to believe = creer | crecer | crear | querer
to remember = recordar | recortar | regalar | olvidar
to forget = olvidar | olvido | oliva | recordar
to ask (a question) = preguntar | pregunta | pedir | contestar
to ask for / to order = pedir | medir | perder | preguntar
to answer = contestar | contar | protestar | preguntar
// --- at home and in stores ---
to clean = limpiar | lamentar | limpio | llenar
to pay = pagar | pegar | pagado | gastar
to spend (money) = gastar | gustar | ganar | pagar
to try / to taste = probar | probable | prueba | aprobar
to send = mandar | manchar | andar | manejar
to rest = descansar | descargar | cansar | despertar
to turn on (a light) = prender | aprender | prestar | apagar
to turn off = apagar | pagar | apretar | prender
to break = romper | robar | ropa | rompe
to draw = dibujar | dibujo | debajo | pintar
to paint = pintar | pintor | pinta | dibujar
`,
});

esLevel({
  id: "es-words-short-phrases",
  english: "First words: short phrases (the big dog)",
  spanish: "Primeras palabras: frases cortas (el perro grande)",
  words: `
// --- two words ---
my house = mi casa | mis casa | mi casas | me casa
my brother = mi hermano | mi hermana | mis hermano | me hermano
my friend (f.) = mi amiga | mi amigo | mis amiga | me amiga
two cats = dos gatos | dos gato | los gatos | doce gatos
mom and dad = mamá y papá | mamá y papa | mamá o papá | mamá e papá
bread and cheese = pan y queso | pan e queso | pan o queso | pan sin queso
hot coffee = café caliente | caliente café | café calientes | café calor
a lot of water = mucha agua | mucho agua | muy agua | mucha aguas
a lot of friends (m.) = muchos amigos | muchas amigos | mucho amigos | muy amigos
very big = muy grande | mucho grande | muy gran | más grande
// --- the / a + word + color ---
the white cat = el gato blanco | el blanco gato | la gato blanca | el gato blanca
a red apple = una manzana roja | un manzana rojo | una manzana rojo | una roja manzana
a black horse = un caballo negro | una caballo negra | un caballo negra | un negro caballo
the yellow house = la casa amarilla | la casa amarillo | el casa amarilla | la amarilla casa
the green shirt = la camisa verde | el camisa verde | la verde camisa | la camisa verdes
the red ball = la pelota roja | el pelota rojo | la pelota rojo | la roja pelota
the blue sky = el cielo azul | la cielo azul | el azul cielo | el cielo azules
the black shoes = los zapatos negros | las zapatos negras | los zapato negro | los negros zapatos
the white dogs = los perros blancos | las perros blancas | los perros blanco | los blancos perros
three red flowers = tres flores rojas | tres flor rojas | tres flores rojos | tres rojas flores
// --- the / a + word + describing word ---
the big dog = el perro grande | el grande perro | la perro grande | el perro grandes
a big city = una ciudad grande | un ciudad grande | una ciudad grandes | una grande ciudad
a tall man = un hombre alto | una hombre alta | un hombre alta | unos hombre alto
a happy girl = una niña feliz | un niña feliz | una niña felices | una niña fácil
the sad boy = el niño triste | la niño triste | el niño tristes | el niña triste
the old car = el carro viejo | la carro vieja | el carro vieja | el carros viejo
the new school = la escuela nueva | el escuela nueva | la escuela nuevo | la escuelas nueva
a fast car = un carro rápido | una carro rápida | un carro rápida | un carros rápido
an expensive car = un carro caro | una carro cara | un carro cara | un carros caro
the long street = la calle larga | el calle largo | la calle largo | las calle larga
the dirty clothes = la ropa sucia | el ropa sucio | la ropa sucio | las ropa sucias
the empty glass = el vaso vacío | la vaso vacía | el vaso vacía | el vacío vaso
a cold night = una noche fría | un noche frío | una noche frío | una noche fríos
two big trees = dos árboles grandes | dos árbol grande | dos árboles grande | dos árbol grandes
// --- three words ---
a very good book = un libro muy bueno | un libro mucho bueno | un libro muy buena | una libro muy bueno
my new phone = mi celular nuevo | mi celular nueva | mis celular nuevo | me celular nuevo
a cat and a dog = un gato y un perro | una gato y una perro | un gato e un perro | un gato y una perro
coffee with milk = café con leche | café sin leche | café de lecha | café y leche
rice with chicken = arroz con pollo | arroz sin pollo | pollo con arroz | arroz con pollos
a little water = un poco de agua | un poco agua | una poca de agua | un pocos de agua
in the house = en la casa | en el casa | a la casa | en las casa
with my friend (m.) = con mi amigo | con mi amiga | sin mi amigo | con me amigo
the cold water = el agua fría | el agua frío | la agua fría | los agua fría # agua uses el but is feminine
`,
});

// ----- 1. Hello! First words -----
esLevel({
  id: "es-hello",
  english: "Hello! First words",
  spanish: "¡Hola! Primeras palabras",
  words: `
// --- hello and goodbye ---
hello = hola | adiós | gracias | perdón
goodbye = adiós | hola | de nada | gracias
bye (informal) = chao | hola | bueno | claro
see you later = hasta luego | hasta mañana | buenas tardes | de nada
see you tomorrow = hasta mañana | hasta luego | hasta la mañana | buenos días
see you soon = hasta pronto | hasta mañana | de pronto | hasta el pronto
see you = nos vemos | nos ven | te vemos | nos vimos
good morning = buenos días | buenas días | buenos tardes | buenas noches
good afternoon = buenas tardes | buenos tardes | buenos días | buenas noches
good evening / good night = buenas noches | buenos noches | buenas tardes | buena noche
welcome (to a boy) = bienvenido | bienvenida | bienvenidos | benvenido
welcome (to a girl) = bienvenida | bienvenido | bienvenidas | bienvenda
// --- polite words ---
please = por favor | gracias | de nada | perdón
thank you = gracias | por favor | de nada | lo siento
thank you very much = muchas gracias | muchos gracias | mucho gusto | mucha gracias
you're welcome = de nada | de gracias | por favor | con nada
yes = sí | no | se | y
no = no | sí | nada | ni
excuse me / sorry = perdón | perdido | pardón | perdonar
I'm sorry = lo siento | la siento | me siento | lo sentí
I'm very sorry = lo siento mucho | lo siento muy | la siento mucho | lo sentimos mucho
excuse me (to get past someone) = con permiso | sin permiso | con perdón | de permiso
no problem = no hay problema | no hay problemo | no ha problema | no hay la problema
of course = claro | caro | clara | cloro
OK / all right = está bien | es bien | estás bien | eres bien
good luck = buena suerte | bueno suerte | buen suerte | buenas suertes
congratulations = felicidades | felices | felicidad | feliz
happy birthday = feliz cumpleaños | feliz año | feliz cumpleaño | fiesta cumpleaños
maybe = tal vez | a veces | tal vez no | tal ves
// --- Mr., Mrs., Miss ---
Mr. / sir = señor | señora | señorita | señores
Mrs. / ma'am = señora | señor | señorita | señoras
Miss / young lady = señorita | señora | señor | señito
// --- how are you? ---
fine / well = bien | mal | más | buen
badly / not well = mal | bien | más | muy
very well = muy bien | muy mal | mucho bien | bien muy
so-so = más o menos | más y menos | mucho o poco | menos o más
What's up? = ¿Qué tal? | ¿Qué tan? | ¿Cómo tal? | ¿Qué es?
How are you? (informal) = ¿Cómo estás? | ¿Cómo está? | ¿Cómo eres? | ¿Qué estás?
How are you? (formal) = ¿Cómo está usted? | ¿Cómo estás usted? | ¿Cómo es usted? | ¿Cómo están ustedes?
How are you all? = ¿Cómo están? | ¿Cómo estás? | ¿Cómo está? | ¿Cómo son?
And you? (informal) = ¿Y tú? | ¿Y te? | ¿Y usted? | ¿Y yo?
And you? (formal) = ¿Y usted? | ¿Y tú? | ¿Y ustedes? | ¿Y él?
That's great! = ¡Qué bien! | ¡Qué mal! | ¡Cómo bien! | ¡Qué tal!
That's too bad! = ¡Qué pena! | ¡Qué bien! | ¡Qué pan! | ¡Cómo pena!
// --- names ---
My name is Ana = Me llamo Ana | Te llamas Ana | Se llama Ana | Me llama Ana
What's your name? (informal) = ¿Cómo te llamas? | ¿Cómo se llama? | ¿Cómo me llamo? | ¿Qué te llamas?
What's your name? (formal) = ¿Cómo se llama usted? | ¿Cómo te llamas usted? | ¿Cómo se llaman ustedes? | ¿Cómo me llamo usted?
His name is Pablo = Se llama Pablo | Me llamo Pablo | Te llamas Pablo | Se llaman Pablo
nice to meet you = mucho gusto | muchas gracias | mucha gusto | mucho gracias
the pleasure is mine = el gusto es mío | la gusto es mía | el gusto es tuyo | el mío es gusto
likewise = igualmente | finalmente | lentamente | igualdad
// --- putting it together ---
Hi, my name is Carlos = Hola, me llamo Carlos | Hola, te llamas Carlos | Hola, se llama Carlos | Adiós, me llamo Carlos
Nice to meet you, Ana = Mucho gusto, Ana | Mucha gusto, Ana | Muchas gracias, Ana | Mucho gracias, Ana
Good morning, how are you? (informal) = Buenos días, ¿cómo estás? | Buenas días, ¿cómo estás? | Buenos días, ¿cómo eres? | Buenas noches, ¿cómo estás?
Good morning, Mr. López = Buenos días, señor López | Buenas días, señor López | Buenos días, señora López | Buenas noches, señor López
How are you, Mrs. Díaz? (formal) = ¿Cómo está, señora Díaz? | ¿Cómo estás, señora Díaz? | ¿Cómo está, señor Díaz? | ¿Cómo es, señora Díaz?
Good afternoon, miss = Buenas tardes, señorita | Buenos tardes, señorita | Buenas tardes, señora | Buenas noches, señorita
Fine, thanks = Bien, gracias | Bien, de nada | Mal, gracias | Bien, por favor
So-so, and you? (formal) = Más o menos, ¿y usted? | Más o menos, ¿y tú? | Más y menos, ¿y usted? | Más o menos, ¿y ustedes?
Very well, and you? (informal) = Muy bien, ¿y tú? | Mucho bien, ¿y tú? | Muy bien, ¿y usted? | Muy mal, ¿y tú?
Yes, please = Sí, por favor | Sí, de nada | No, por favor | Sí, perdón
No, thank you = No, gracias | No, de nada | Sí, gracias | No, por favor
Thank you, ma'am = Gracias, señora | Gracias, señor | Gracias, señorita | De nada, señora
You're welcome, sir = De nada, señor | De nada, señora | Por favor, señor | Gracias, señor
Sorry, what's your name? (informal) = Perdón, ¿cómo te llamas? | Perdón, ¿cómo se llama? | Perdón, ¿cómo me llamo? | Perdón, ¿qué te llamas?
See you later, Pedro = Hasta luego, Pedro | Hasta mañana, Pedro | Hola, Pedro | Hasta la luego, Pedro
Good night, see you tomorrow = Buenas noches, hasta mañana | Buenos noches, hasta mañana | Buenas noches, hasta luego | Buenas tardes, hasta mañana
Welcome, Sofía! = ¡Bienvenida, Sofía! | ¡Bienvenido, Sofía! | ¡Bienvenidas, Sofía! | ¡Buenvenida, Sofía!
Of course, no problem = Claro, no hay problema | Claro, no hay problemo | Caro, no hay problema | Claro, no ha problema
`,
  b: ``,
});

// ----- 2. Nouns with el / la -----
esLevel({
  id: "es-nouns",
  english: "Nouns with el / la",
  spanish: "Sustantivos con el / la",
  words: `
// --- el or la? ---
the dog = el perro | la perro | lo perro | el perra
the cat = el gato | la gato | lo gato | el gata
the house = la casa | el casa | lo casa | la caso
the book = el libro | la libro | lo libro | el libra
the table = la mesa | el mesa | lo mesa | la meso
the chair = la silla | el silla | la sillo | lo silla
the door = la puerta | el puerta | la puerto | lo puerta
the window = la ventana | el ventana | la ventano | lo ventana
the boy = el chico | la chico | el chica | lo chico
the girl = la chica | el chica | la chico | lo chica
the man = el hombre | la hombre | el hombra | lo hombre
the woman = la mujer | el mujer | la mujera | lo mujer
the friend (m.) = el amigo | la amigo | el amiga | lo amigo
the friend (f.) = la amiga | el amiga | la amigo | lo amiga
the teacher (m.) = el maestro | la maestro | el maestra | lo maestro
the teacher (f.) = la maestra | el maestra | la maestro | la maestre
the student (f.) = la estudiante | el estudiante | la estudianta | la estudiento
// --- home ---
the school = la escuela | el escuela | la escuelo | lo escuela
the bedroom = el cuarto | la cuarto | el cuarta | lo cuarto
the kitchen = la cocina | el cocina | la cocino | lo cocina
the bathroom = el baño | la baño | el baña | lo baño
the bed = la cama | el cama | la camo | lo cama
the key = la llave | el llave | la llava | lo llave
the car = el carro | la carro | el carra | lo carro
// --- tricky ones ---
the day = el día | la día | el dío | lo día
the map = el mapa | la mapa | el mapo | lo mapa
the problem = el problema | la problema | el problemo | lo problema # many -ma words use el
the topic = el tema | la tema | el temo | lo tema
the language = el idioma | la idioma | el idiomo | lo idioma
the hand = la mano | el mano | la mana | lo mano
the photo = la foto | el foto | la fota | lo foto # short for la fotografía
the water = el agua | la agua | lo agua | el aguo
the city = la ciudad | el ciudad | la ciuda | lo ciudad # -dad words use la
the university = la universidad | el universidad | la universidada | lo universidad
the song = la canción | el canción | la canciona | lo canción # -ción words use la
the television = la televisión | el televisión | la televisiona | lo televisión
the night = la noche | el noche | la nocha | lo noche
the flower = la flor | el flor | la flora | lo flor
the tree = el árbol | la árbol | el árbola | lo árbol
// --- school and things ---
the phone (cell phone) = el celular | la celular | el celulara | lo celular
the computer = la computadora | el computadora | la computador | lo computadora
the notebook = el cuaderno | la cuaderno | el cuaderna | lo cuaderno
the backpack = la mochila | el mochila | la mochilo | lo mochila
the pencil = el lápiz | la lápiz | el lápiza | lo lápiz
the class = la clase | el clase | la claso | lo clase
the homework = la tarea | el tarea | la tareo | lo tarea
the test / exam = el examen | la examen | el examena | lo examen
// --- food ---
the bread = el pan | la pan | el pana | lo pan
the milk = la leche | el leche | la lecha | lo leche
the cheese = el queso | la queso | el quesa | lo queso
the apple = la manzana | el manzana | la manzano | lo manzana
the juice = el jugo | la jugo | el juga | lo jugo
the coffee = el café | la café | el cafeta | lo café
the rice = el arroz | la arroz | el arroza | lo arroz
the chicken = el pollo | la pollo | lo pollo | el poyo
the egg = el huevo | la huevo | lo huevo | el uevo
the potato = la papa | el papa | la papo | lo papa
the pizza = la pizza | el pizza | lo pizza | la pizzo
// --- animals ---
the horse = el caballo | la caballo | el caballa | lo caballo
the cow = la vaca | el vaca | la vaco | lo vaca
the bird = el pájaro | la pájaro | el pájara | lo pájaro
the fish = el pez | la pez | el peza | lo pez # a live fish
// --- a few phrases ---
The water, please = El agua, por favor | La agua, por favor | Lo agua, por favor | El aguo, por favor
Hello, teacher! (f.) = ¡Hola, maestra! | ¡Hola, maestro! | ¡Hola, la maestra! | ¡Adiós, maestra!
Thanks for the photo = Gracias por la foto | Gracias por el foto | Gracias por lo foto | Gracias por la fota
Excuse me, the bathroom? = Perdón, ¿el baño? | Perdón, ¿la baño? | Perdón, ¿lo baño? | Perdón, ¿el baña?
Thanks for the song = Gracias por la canción | Gracias por el canción | Gracias por lo canción | Gracias por la canciona
`,
  b: `
Good morning, teacher (m.)! The homework, please = ¡Buenos días, maestro! La tarea, por favor | ¡Buenos días, maestro! El tarea, por favor | ¡Buenas días, maestro! La tarea, por favor | ¡Buenos días, maestra! La tarea, por favor
Thank you very much for the coffee, ma'am = Muchas gracias por el café, señora | Muchas gracias por la café, señora | Muchos gracias por el café, señora | Muchas gracias por el café, señor
Excuse me, sir, the bathroom? = Perdón, señor, ¿el baño? | Perdón, señor, ¿la baño? | Perdón, señora, ¿el baño? | Perdón, señor, ¿lo baño?
Hi, Ana! Thanks for the photo = ¡Hola, Ana! Gracias por la foto | ¡Hola, Ana! Gracias por el foto | ¡Adiós, Ana! Gracias por la foto | ¡Hola, Ana! De nada por la foto
Sorry, the map, please = Perdón, el mapa, por favor | Perdón, la mapa, por favor | Perdón, el mapo, por favor | Perdón, lo mapa, por favor
Good afternoon, Mrs. Ruiz. How is the dog? = Buenas tardes, señora Ruiz. ¿Cómo está el perro? | Buenas tardes, señora Ruiz. ¿Cómo está la perro? | Buenos tardes, señora Ruiz. ¿Cómo está el perro? | Buenas tardes, señora Ruiz. ¿Cómo es el perro?
Hi, friend (f.)! What's up? = ¡Hola, amiga! ¿Qué tal? | ¡Hola, amigo! ¿Qué tal? | ¡Hola, la amiga! ¿Qué tal? | ¡Hola, amiga! ¿Qué tan?
The pizza, please. Thank you very much! = La pizza, por favor. ¡Muchas gracias! | El pizza, por favor. ¡Muchas gracias! | La pizza, de nada. ¡Muchas gracias! | La pizza, por favor. ¡Muchos gracias!
Excuse me, the key, please = Perdón, la llave, por favor | Perdón, el llave, por favor | Perdón, la llava, por favor | Perdón, lo llave, por favor
Thanks for the bread, Mr. Gómez = Gracias por el pan, señor Gómez | Gracias por la pan, señor Gómez | Gracias por el pan, señora Gómez | De nada por el pan, señor Gómez
See you tomorrow in class, teacher (f.)! = ¡Hasta mañana en la clase, maestra! | ¡Hasta mañana en el clase, maestra! | ¡Hasta mañana en la clase, maestro! | ¡Hasta luego en la clase, maestra!
Thank you for the flower, miss = Gracias por la flor, señorita | Gracias por el flor, señorita | Gracias por la flor, señora | Gracias por la flora, señorita
Welcome to the school, Sofía! = ¡Bienvenida a la escuela, Sofía! | ¡Bienvenido a la escuela, Sofía! | ¡Bienvenida a lo escuela, Sofía! | ¡Bienvenida a la escuelo, Sofía!
Welcome to the class, Tomás! = ¡Bienvenido a la clase, Tomás! | ¡Bienvenida a la clase, Tomás! | ¡Bienvenido a lo clase, Tomás! | ¡Bienvenido a la claso, Tomás!
`,
});

// ----- 3. Plurals and un / una -----
esLevel({
  id: "es-plurals",
  english: "Plurals and un / una / unos / unas",
  spanish: "Plurales y un / una / unos / unas",
  words: `
// --- un or una? ---
a dog = un perro | una perro | uno perro | un perra
a house = una casa | un casa | uno casa | una caso
a book = un libro | una libro | uno libro | un libra
a girl = una chica | un chica | una chico | uno chica
a boy = un chico | una chico | uno chico | un chica
a day = un día | una día | uno día | un dío
a problem = un problema | una problema | uno problema | un problemo
a hand = una mano | un mano | uno mano | una mana
a photo = una foto | un foto | uno foto | una fota
a map = un mapa | una mapa | uno mapa | un mapo
an idea = una idea | un idea | uno idea | una ideo
an apple = una manzana | un manzana | uno manzana | una manzano
a city = una ciudad | un ciudad | uno ciudad | una ciudada
a song = una canción | un canción | uno canción | una canciona
a pencil = un lápiz | una lápiz | uno lápiz | un lápices
a cell phone = un celular | una celular | uno celular | un celulares
a computer = una computadora | un computadora | uno computadora | una computadoras
a friend (f.) = una amiga | un amiga | una amigo | uno amiga
a sandwich = un sándwich | una sándwich | uno sándwich | un sándwiches
// --- plurals: add -s ---
the books = los libros | las libros | los libro | el libros
the houses = las casas | los casas | las casa | la casas
the cats = los gatos | las gatos | los gato | el gatos
the girls = las chicas | los chicas | las chica | la chicas
the days = los días | las días | los día | el días
the problems = los problemas | las problemas | los problema | los problemes
the hands = las manos | los manos | las mano | las manes
the photos = las fotos | los fotos | las foto | las fotoes
the maps = los mapas | las mapas | los mapa | los mapes
the classes = las clases | los clases | las clase | la clases
the cars = los carros | las carros | los carro | el carros
the students (all girls) = las estudiantes | los estudiantes | las estudiantas | la estudiantes
// --- plurals: add -es ---
the cities = las ciudades | los ciudades | las ciudads | las ciudad
the trees = los árboles | las árboles | los árbols | los árbol
the flowers = las flores | los flores | las flors | las flor
the women = las mujeres | los mujeres | las mujers | las mujer
the songs = las canciones | los canciones | las cancións | las canción
the tests / exams = los exámenes | las exámenes | los exámens | los examen
the cell phones = los celulares | las celulares | los celulars | los celular
// --- z becomes c ---
the pencils = los lápices | los lápizes | las lápices | los lápiz
the lights = las luces | las luzes | los luces | las luz
the fish (more than one, alive) = los peces | los pezes | las peces | los pez
// --- unos, unas ---
some books = unos libros | unas libros | unos libro | uno libros
some friends (m.) = unos amigos | unas amigos | unos amigas | uno amigos
some girls = unas chicas | unos chicas | unas chica | una chicas
some cookies = unas galletas | unos galletas | unas galleta | una galletas
some pencils = unos lápices | unas lápices | unos lápizes | uno lápices
some cities = unas ciudades | unos ciudades | unas ciudads | una ciudades
some problems = unos problemas | unas problemas | unos problema | uno problemas
some photos = unas fotos | unos fotos | unas foto | una fotos
some trees = unos árboles | unas árboles | unos árbols | uno árboles
// --- mixed groups ---
the friends (boys and girls) = los amigos | las amigas | los amigas | las amigos
the kids (boys and girls) = los niños | las niñas | los niñas | el niños
the parents = los padres | las padres | los parientes | los padre # mom and dad
the brothers and sisters = los hermanos | las hermanas | los hermanas | el hermanos
// --- a few phrases ---
The keys, please = Las llaves, por favor | Los llaves, por favor | Las llave, por favor | La llaves, por favor
Hi, girls! = ¡Hola, chicas! | ¡Hola, chicos! | ¡Hola, chica! | ¡Hola, las chicas!
Thanks for the flowers = Gracias por las flores | Gracias por los flores | Gracias por las flors | Gracias por la flores
A coffee, please = Un café, por favor | Una café, por favor | Uno café, por favor | Un cafés, por favor
A pizza, please = Una pizza, por favor | Un pizza, por favor | Uno pizza, por favor | Una pizzas, por favor
Some cookies, please = Unas galletas, por favor | Unos galletas, por favor | Una galletas, por favor | Unas galleta, por favor
`,
  b: `
Good morning, teacher (f.)! Some cookies for the class = ¡Buenos días, maestra! Unas galletas para la clase | ¡Buenos días, maestra! Unos galletas para la clase | ¡Buenos días, maestra! Unas galletas para el clase | ¡Buenos días, maestro! Unas galletas para la clase
Thank you very much for the flowers, Mrs. Ruiz = Muchas gracias por las flores, señora Ruiz | Muchas gracias por los flores, señora Ruiz | Muchas gracias por la flores, señora Ruiz | Muchos gracias por las flores, señora Ruiz
Excuse me, sir, the keys, please = Perdón, señor, las llaves, por favor | Perdón, señor, los llaves, por favor | Perdón, señor, la llaves, por favor | Perdón, señor, las llave, por favor
Hi, girls! How are you all? = ¡Hola, chicas! ¿Cómo están? | ¡Hola, chicos! ¿Cómo están? | ¡Hola, chicas! ¿Cómo estás? | ¡Hola, las chicas! ¿Cómo están?
Good night, kids (boys and girls)! See you tomorrow = ¡Buenas noches, niños! Hasta mañana | ¡Buenos noches, niños! Hasta mañana | ¡Buenas noches, niñas! Hasta mañana | ¡Buenas noches, los niños! Hasta mañana
A cheese sandwich, please = Un sándwich de queso, por favor | Una sándwich de queso, por favor | Uno sándwich de queso, por favor | Un queso de sándwich, por favor
Welcome to the class, girls! = ¡Bienvenidas a la clase, chicas! | ¡Bienvenidos a la clase, chicas! | ¡Bienvenidas a las clase, chicas! | ¡Bienvenidas a la clase, chica!
Thanks for the photos, Miss López = Gracias por las fotos, señorita López | Gracias por los fotos, señorita López | Gracias por las foto, señorita López | Gracias por las fotos, señora López
Good afternoon, ma'am. Some apples, please = Buenas tardes, señora. Unas manzanas, por favor | Buenas tardes, señora. Unos manzanas, por favor | Buenos tardes, señora. Unas manzanas, por favor | Buenas tardes, señora. Una manzanas, por favor
Hello, Mr. Díaz. A juice, please = Hola, señor Díaz. Un jugo, por favor | Hola, señor Díaz. Una jugo, por favor | Hola, señor Díaz. Uno jugo, por favor | Hola, señor Díaz. Un jugos, por favor
Excuse me, ma'am, a pencil, please = Perdón, señora, un lápiz, por favor | Perdón, señora, una lápiz, por favor | Perdón, señora, uno lápiz, por favor | Perdón, señora, un lápices, por favor
Thank you very much for the cookies, see you tomorrow = Muchas gracias por las galletas, hasta mañana | Muchas gracias por los galletas, hasta mañana | Muchas gracias por la galletas, hasta mañana | Muchas gracias por las galletas, hasta luego
Good morning, Mrs. Vega! How are the dogs? = ¡Buenos días, señora Vega! ¿Cómo están los perros? | ¡Buenos días, señora Vega! ¿Cómo están las perros? | ¡Buenos días, señora Vega! ¿Cómo está los perros? | ¡Buenos días, señora Vega! ¿Cómo son los perros?
`,
});

// ----- 4. Numbers 0–30 and colors -----
esLevel({
  id: "es-numbers-colors",
  english: "Numbers 0–30 and colors",
  spanish: "Números del 0 al 30 y colores",
  words: `
// --- 0 to 10 ---
zero = cero | cera | sero | nada
one = uno | ono | once | dos
two = dos | tres | doce | dios
three = tres | trece | treinta | tros
four = cuatro | catorce | cuarto | cuatra
five = cinco | quince | cincuenta | cinto
six = seis | siete | dieciséis | sies
seven = siete | seis | setenta | siente
eight = ocho | ochenta | noche | ocha
nine = nueve | nuevo | nieve | noventa
ten = diez | dos | doce | dies
// --- 11 to 20 ---
eleven = once | onze | uno | doce
twelve = doce | dos | diez | dose
thirteen = trece | tres | treinta | tresce
fourteen = catorce | cuatro | cuatroce | cuarenta
fifteen = quince | cinco | cincuenta | cinquince
sixteen = dieciséis | diecisiete | seisdiez | diezseis
seventeen = diecisiete | dieciséis | setenta | sietediez
eighteen = dieciocho | ochenta | diecinueve | ochodiez
nineteen = diecinueve | dieciocho | noventa | nuevediez
twenty = veinte | veintiuno | doce | vente
// --- 21 to 30 ---
twenty-one = veintiuno | veinteuno | uno veinte | veintiocho
twenty-two = veintidós | veintidiez | doce | dosveinte
twenty-three = veintitrés | veintitreces | trece | treinta y tres
twenty-five = veinticinco | veinticuatro | cincuenta | quinceveinte
twenty-eight = veintiocho | dieciocho | veintinueve | ochenta
thirty = treinta | trece | tres | trenta
// --- colors ---
// --- colors agree ---
a red car = un carro rojo | un carro roja | un rojo carro | una carro rojo
a red house = una casa roja | una casa rojo | una roja casa | un casa roja
a white cat = un gato blanco | un gato blanca | un blanco gato | una gato blanco
a black backpack = una mochila negra | una mochila negro | una negra mochila | un mochila negra
a yellow pencil = un lápiz amarillo | un lápiz amarilla | un amarillo lápiz | una lápiz amarillo
a green apple = una manzana verde | una manzana verda | una verde manzana | un manzana verde
a blue chair = una silla azul | una silla azula | una azul silla | un silla azul
two black dogs = dos perros negros | dos perros negro | dos negros perros | dos perro negros
three red cars = tres carros rojos | tres carros rojo | tres rojos carros | tres carros rojas
four white houses = cuatro casas blancas | cuatro casas blancos | cuatro casas blanca | cuatro blancas casas
the blue shoes = los zapatos azules | los zapatos azuls | las zapatos azules | los zapatos azul
the green trees = los árboles verdes | los árboles verde | las árboles verdes | los árbols verdes
the gray cats = los gatos grises | los gatos grisos | los gatos gris | las gatos grises
five purple flowers = cinco flores moradas | cinco flores morados | cinco flores morada | cinco moradas flores
the pink backpack = la mochila rosada | la mochila rosado | el mochila rosada | la rosada mochila
some yellow pencils = unos lápices amarillos | unos lápices amarillas | unas lápices amarillos | unos lápizes amarillos
the brown dog = el perro café | el perro cafés | la perro café | el café perro
// --- one: uno, un, una ---
one book = un libro | uno libro | una libro | un libros # uno becomes un before a noun
one apple = una manzana | uno manzana | un manzana | una manzanas
twenty-one dogs = veintiún perros | veintiuno perros | veintiuna perros | veintiún perro
twenty-one girls = veintiuna chicas | veintiuno chicas | veintiún chicas | veintiuna chica
// --- y, también, no ---
and = y | o | ni | ya
also / too = también | tampoco | tan bien | mucho
no / not = no | ni | nunca | nada
a dog and a cat = un perro y un gato | un perro y una gato | una perro y un gato | un perro o un gato
two coffees and a juice = dos cafés y un jugo | dos café y un jugo | dos cafés y una jugo | dos cafés o un jugo
No, the blue car = No, el carro azul | No, el azul carro | No, la carro azul | Sí, el carro azul
A black cat too = Un gato negro también | Un gato negra también | Una gato negro también | Un gato negro tampoco
Ten red apples, please = Diez manzanas rojas, por favor | Diez manzanas rojos, por favor | Diez rojas manzanas, por favor | Doce manzanas rojas, por favor
Fifteen white flowers, please = Quince flores blancas, por favor | Quince flores blancos, por favor | Cinco flores blancas, por favor | Quince flores blanca, por favor
Thirty black pencils = Treinta lápices negros | Trece lápices negros | Treinta lápices negras | Treinta lápiz negros
`,
  b: `
Two coffees and a juice, please = Dos cafés y un jugo, por favor | Dos café y un jugo, por favor | Dos cafés y una jugo, por favor | Doce cafés y un jugo, por favor
Thank you very much for the red flowers, Mrs. Díaz = Muchas gracias por las flores rojas, señora Díaz | Muchas gracias por los flores rojos, señora Díaz | Muchas gracias por las flores rojos, señora Díaz | Muchas gracias por las rojas flores, señora Díaz
Good morning! Three cheese sandwiches, please = ¡Buenos días! Tres sándwiches de queso, por favor | ¡Buenos días! Tres sándwich de queso, por favor | ¡Buenas días! Tres sándwiches de queso, por favor | ¡Buenos días! Trece sándwiches de queso, por favor
Excuse me, the black backpack, please = Perdón, la mochila negra, por favor | Perdón, la mochila negro, por favor | Perdón, el mochila negra, por favor | Perdón, la negra mochila, por favor
Twenty-one girls and twelve boys in the class = Veintiuna chicas y doce chicos en la clase | Veintiún chicas y doce chicos en la clase | Veintiuno chicas y doce chicos en la clase | Veintiuna chicas y dos chicos en la clase
A white cat and two black dogs = Un gato blanco y dos perros negros | Un gato blanca y dos perros negros | Un gato blanco y dos perros negro | Una gato blanco y dos perros negros
No, thank you. The red pencils, please = No, gracias. Los lápices rojos, por favor | No, gracias. Los lápiz rojos, por favor | No, gracias. Las lápices rojas, por favor | No, de nada. Los lápices rojos, por favor
Some green apples too, please = Unas manzanas verdes también, por favor | Unos manzanas verdes también, por favor | Unas manzanas verdes tampoco, por favor | Unas manzanas verdas también, por favor
Two white shirts and a gray shirt, please = Dos camisas blancas y una camisa gris, por favor | Dos camisas blancos y una camisa gris, por favor | Dos camisas blancas y un camisa gris, por favor | Dos camisas blancas y una camisa grisa, por favor
Thanks for the pink flowers, see you later = Gracias por las flores rosadas, hasta luego | Gracias por los flores rosados, hasta luego | Gracias por las flores rosados, hasta luego | Gracias por las flores rosadas, hasta mañana
Twenty-two students and one teacher (f.) = Veintidós estudiantes y una maestra | Veintidós estudiantes y uno maestra | Veintidós estudiantes y un maestra | Doce estudiantes y una maestra
Excuse me, ma'am, four green pencils too = Perdón, señora, cuatro lápices verdes también | Perdón, señora, catorce lápices verdes también | Perdón, señora, cuatro lápices verde también | Perdón, señora, cuatro lápices verdes tampoco
A black coffee and an orange juice, please = Un café negro y un jugo de naranja, por favor | Un café negra y un jugo de naranja, por favor | Un negro café y un jugo de naranja, por favor | Un café negro y una jugo de naranja, por favor
`,
});

// ----- 5. I am…: ser -----
esLevel({
  id: "es-ser",
  english: "I am…: subject pronouns and ser",
  spanish: "Yo soy…: pronombres y el verbo ser",
  words: `
// --- subject pronouns ---
I = yo | tú | él | me
you (informal) = tú | tu | usted | te
you (formal) = usted | tú | ustedes | su
he = él | el | ella | ellos
she = ella | él | ellas | la
we = nosotros | ustedes | ellos | nos || nosotras | ustedes | ellas | nos
you all = ustedes | usted | nosotros | ellos
they (m.) = ellos | ellas | él | ustedes
they (f.) = ellas | ellos | ella | nosotras
// --- the verb ser ---
I am (ser) = soy | eres | es | somos # ser
you (informal) are (ser) = eres | es | soy | son # ser
he is (ser) = es | eres | son | soy # ser
you (formal) are (ser) = es | eres | son | soy # ser
we are (ser) = somos | son | soy | es # ser
they are (ser) = son | somos | es | eres # ser
you all are (ser) = son | somos | es | eres # ser
// --- names and people ---
I'm Ana = Soy Ana | Eres Ana | Es Ana | Somos Ana
He's Pablo = Él es Pablo | Él eres Pablo | Él soy Pablo | Él son Pablo
She's the teacher = Ella es la maestra | Ella es el maestra | Ella eres la maestra | Ella son la maestra
We are friends = Somos amigos | Son amigos | Somos amigo | Soy amigos || Somos amigas | Son amigas | Somos amiga | Soy amigas
They (m.) are brothers = Ellos son hermanos | Ellos somos hermanos | Ellos es hermanos | Ellas son hermanas
Are you Carlos? (informal) = ¿Eres Carlos? | ¿Es Carlos? | ¿Soy Carlos? | ¿Son Carlos?
It's a dog = Es un perro | Es una perro | Son un perro | Eres un perro
// --- nationalities ---
Mexican (m.) = mexicano | mexicana | mexicanos | México
Colombian (f.) = colombiana | colombiano | colombianas | Colombia
American (from the US) = estadounidense | estadounidensa | Estados Unidos | estadosunidos
Canadian = canadiense | canadiensa | canadiano | Canadá
Spanish (f., from Spain) = española | español | españoles | España
English (m., from England) = inglés | ingléso | inglesa | Inglaterra
French (f.) = francesa | francés | francesas | Francia
German (m.) = alemán | alemano | alemana | Alemania
Japanese (f.) = japonesa | japonés | japonesas | Japón
Chinese (m.) = chino | china | chinos | chinés
Argentinian (m.) = argentino | argentina | argentinos | argentiniano
Peruvian (f.) = peruana | peruano | peruanas | Perú
// --- nationalities in sentences ---
I'm Mexican = Soy mexicano | Eres mexicano | Es mexicano | Soy mexicanos || Soy mexicana | Eres mexicana | Es mexicana | Soy mexicanas
She is Colombian = Ella es colombiana | Ella es colombiano | Ella eres colombiana | Ella son colombiana
He is Canadian = Él es canadiense | Él eres canadiense | Él son canadiense | Él es canadienses
We are Argentinian = Somos argentinos | Son argentinos | Somos argentino | Soy argentinos || Somos argentinas | Son argentinas | Somos argentina | Soy argentinas
They (f.) are French = Ellas son francesas | Ellas son franceses | Ellas son francés | Ellas somos francesas
They (m.) are German = Ellos son alemanes | Ellos son alemanos | Ellos son alemán | Ellos es alemanes
You are Peruvian (informal, to a girl) = Eres peruana | Eres peruano | Es peruana | Eres peruanas
// --- jobs ---
the doctor (f.) = la doctora | el doctora | la doctor | la doctra
the nurse (m.) = el enfermero | la enfermero | el enfermera | el enfermo
the engineer (f.) = la ingeniera | la ingeniero | el ingeniera | la ingenia
the lawyer (m.) = el abogado | la abogado | el abogada | el abogato
the cook (f.) = la cocinera | la cocina | el cocinera | la cocinero
the police officer (m.) = el policía | el policío | el político | la policío
the singer (f.) = la cantante | el cantante | la cantanta | la canción
the firefighter (m.) = el bombero | la bombero | el bombera | el bombo
I'm a student = Soy estudiante | Eres estudiante | Es estudiante | Soy estudiantes
He's a doctor = Él es doctor | Él es doctora | Él eres doctor | Él son doctor
She's a nurse = Ella es enfermera | Ella es enfermero | Ella es enferma | Ella son enfermera
I'm a teacher = Soy maestro | Eres maestro | Es maestro | Soy maestros || Soy maestra | Eres maestra | Es maestra | Soy maestras
We are engineers = Somos ingenieros | Son ingenieros | Somos ingeniero | Soy ingenieros || Somos ingenieras | Son ingenieras | Somos ingeniera | Soy ingenieras
They (m.) are police officers = Ellos son policías | Ellos son policía | Ellos somos policías | Ellos es policías
You are a singer (formal) = Usted es cantante | Usted eres cantante | Usted son cantante | Usted es cantantes
// --- where from? ---
I'm from Mexico = Soy de México | Soy en México | Soy México | Eres de México
Where are you from? (informal) = ¿De dónde eres? | ¿De dónde es? | ¿Dónde eres? | ¿De dónde soy?
Where are you from? (formal) = ¿De dónde es usted? | ¿De dónde eres usted? | ¿Dónde es usted? | ¿De dónde son ustedes?
Where are you all from? = ¿De dónde son ustedes? | ¿De dónde es usted? | ¿De dónde somos? | ¿Dónde son ustedes?
She is from Chile = Ella es de Chile | Ella es en Chile | Ella eres de Chile | Ella son de Chile
We are from Colombia = Somos de Colombia | Son de Colombia | Somos en Colombia | Soy de Colombia
They (m.) are from Peru = Ellos son de Perú | Ellos son en Perú | Ellos somos de Perú | Ellos es de Perú
Are you from Spain? (informal) = ¿Eres de España? | ¿Es de España? | ¿Eres en España? | ¿Soy de España?
Is he from Cuba? = ¿Él es de Cuba? | ¿Él eres de Cuba? | ¿Él es en Cuba? | ¿Él son de Cuba?
I'm not from here = No soy de aquí | Soy no de aquí | No soy en aquí | No eres de aquí
The teachers (m.) are from Argentina = Los maestros son de Argentina | Los maestros es de Argentina | Las maestros son de Argentina | Los maestros somos de Argentina
`,
  b: `
Hi, I'm Lucas. I'm from Colombia = Hola, soy Lucas. Soy de Colombia | Hola, soy Lucas. Eres de Colombia | Hola, eres Lucas. Soy de Colombia | Hola, soy Lucas. Soy en Colombia
Nice to meet you! I'm Sofía, and I'm Mexican = ¡Mucho gusto! Soy Sofía y soy mexicana | ¡Mucho gusto! Soy Sofía y soy mexicano | ¡Mucho gusto! Soy Sofía y es mexicana | ¡Mucha gusto! Soy Sofía y soy mexicana
Good morning, Mrs. Ruiz. Are you the teacher? (formal) = Buenos días, señora Ruiz. ¿Usted es la maestra? | Buenos días, señora Ruiz. ¿Usted eres la maestra? | Buenos días, señora Ruiz. ¿Usted es el maestra? | Buenas días, señora Ruiz. ¿Usted es la maestra?
We are twenty students in the class = Somos veinte estudiantes en la clase | Son veinte estudiantes en la clase | Somos doce estudiantes en la clase | Soy veinte estudiantes en la clase
Ana and Marta are from Peru, and Luis too = Ana y Marta son de Perú, y Luis también | Ana y Marta es de Perú, y Luis también | Ana y Marta son de Perú, y Luis tampoco | Ana y Marta somos de Perú, y Luis también
No, I'm not Canadian, I'm American = No, no soy canadiense, soy estadounidense | No, no eres canadiense, soy estadounidense | No, soy no canadiense, soy estadounidense | No, no soy canadiense, eres estadounidense
Where are you from, Pablo? (informal) = ¿De dónde eres, Pablo? | ¿De dónde es, Pablo? | ¿Dónde eres, Pablo? | ¿De dónde son, Pablo?
Excuse me, are you Mr. López? (formal) = Perdón, ¿usted es el señor López? | Perdón, ¿tú eres el señor López? | Perdón, ¿usted eres el señor López? | Perdón, ¿usted es la señor López?
She is a nurse, and he is a doctor = Ella es enfermera y él es doctor | Ella es enfermero y él es doctor | Ella es enferma y él es doctor | Ella eres enfermera y él es doctor
We are friends, and we are from Chile = Somos amigos y somos de Chile | Son amigos y son de Chile | Somos amigos y somos en Chile | Somos amigo y somos de Chile || Somos amigas y somos de Chile | Son amigas y son de Chile | Somos amigas y somos en Chile | Somos amiga y somos de Chile
It's a white dog, not a black dog = Es un perro blanco, no un perro negro | Es un perro blanca, no un perro negro | Es una perro blanco, no un perro negro | Son un perro blanco, no un perro negro
They (f.) are the three Japanese students = Ellas son las tres estudiantes japonesas | Ellas son los tres estudiantes japoneses | Ellas son las tres estudiantes japonés | Ellas somos las tres estudiantes japonesas
Thank you very much, doctor (f.). See you tomorrow = Muchas gracias, doctora. Hasta mañana | Muchas gracias, doctor. Hasta mañana | Muchas gracias, doctora. Hasta luego | Muchos gracias, doctora. Hasta mañana
`,
});

// ----- 6. Describing: adjectives -----
esLevel({
  id: "es-adjectives",
  english: "Describing: adjectives and agreement",
  spanish: "Describir: los adjetivos y la concordancia",
  words: `
// --- describing words ---
pretty / beautiful = bonito | feo | bueno | barato
old (for things) = viejo | nuevo | joven | vaso
nice (person) = simpático | antipático | sensible | sinfónico
interesting = interesante | interesado | interestante | aburrido
fun = divertido | aburrido | diversión | divertir
funny = chistoso | chiste | serio | aburrido
shy = tímido | timidez | simpático | serio
hardworking = trabajador | trabajo | perezoso | trabajando
lazy = perezoso | trabajador | pereza | perroso
// --- adjectives agree ---
a tall boy = un chico alto | un chico alta | una chico alto | un chico altos
a tall girl = una chica alta | una chica alto | un chica alta | una chica altas
a small house = una casa pequeña | una casa pequeño | un casa pequeña | una casa pequeñas
a new phone = un celular nuevo | un celular nueva | una celular nuevo | un celular nuevos
an old car = un carro viejo | un carro vieja | una carro viejo | un carro viejos
an easy test = un examen fácil | un examen fáciles | una examen fácil | un examen fácila
a difficult class = una clase difícil | una clase difíciles | un clase difícil | una clase difícila
an interesting book = un libro interesante | un libro interesanto | una libro interesante | un libro interesantes
a fun teacher (f.) = una maestra divertida | una maestra divertido | un maestra divertida | una maestra divertidas
a nice friend (m.) = un amigo simpático | un amigo simpática | una amigo simpático | un amigo simpáticos
a Mexican boy = un chico mexicano | un mexicano chico | un chico mexicana | una chico mexicano
the big dogs = los perros grandes | los perros grande | las perros grandes | los perros grandos
the small cats = los gatos pequeños | los gatos pequeño | los gatos pequeñas | las gatos pequeños
the pretty flowers = las flores bonitas | las flores bonitos | las flores bonita | los flores bonitas
the new shoes = los zapatos nuevos | los zapatos nuevas | los zapatos nuevo | las zapatos nuevos
the smart girls = las chicas inteligentes | las chicas inteligente | las chicas inteligentas | los chicas inteligentes
some expensive books = unos libros caros | unos libros caras | unos libros caro | unas libros caros
some cheap shirts = unas camisas baratas | unas camisas baratos | unas camisas barata | unos camisas baratas
// --- muy, un poco ---
a little (bit) = un poco | una poca | un pequeño | un pocos
very tall = muy alto | mucho alto | muy altos | más alto
very easy = muy fácil | mucho fácil | muy fáciles | muy fácila
a little shy = un poco tímido | una poca tímido | un poco tímidos | un pequeño tímido
very expensive = muy caro | mucho caro | muy carro | muy caros
// --- ser + adjective ---
The dog is big = El perro es grande | El perro es grandes | El perro son grande | La perro es grande
The house is very pretty = La casa es muy bonita | La casa es muy bonito | La casa es mucho bonita | La casa son muy bonita
The test is difficult = El examen es difícil | El examen es difíciles | El examen son difícil | La examen es difícil
Spanish is easy = El español es fácil | El español es fáciles | El español son fácil | El español es fácila
The cars are expensive = Los carros son caros | Los carros son caro | Los carros es caros | Los carros son caras
The girls are very funny = Las chicas son muy chistosas | Las chicas son muy chistosos | Las chicas es muy chistosas | Las chicas son mucho chistosas
I'm tall = Soy alto | Soy altos | Eres alto | Es alto || Soy alta | Soy altas | Eres alta | Es alta
I'm a little shy = Soy un poco tímido | Soy una poca tímido | Soy un poco tímidos | Eres un poco tímido || Soy un poco tímida | Soy una poca tímida | Soy un poco tímidas | Eres un poco tímida
We are very hardworking = Somos muy trabajadores | Somos muy trabajador | Son muy trabajadores | Somos mucho trabajadores || Somos muy trabajadoras | Somos muy trabajadora | Son muy trabajadoras | Somos mucho trabajadoras
You are very smart (informal) = Eres muy inteligente | Es muy inteligente | Eres mucho inteligente | Eres muy inteligentes
She is young and very nice = Ella es joven y muy simpática | Ella es joven y muy simpático | Ella es jóvenes y muy simpática | Ella eres joven y muy simpática
He is strong but a little lazy = Él es fuerte pero un poco perezoso | Él es fuerte pero un poco perezosa | Él es fuerte pero una poca perezoso | Él eres fuerte pero un poco perezoso
The books are new and cheap = Los libros son nuevos y baratos | Los libros son nuevo y barato | Los libros son nuevas y baratas | Los libros es nuevos y baratos
The class is very boring = La clase es muy aburrida | La clase es muy aburrido | La clase son muy aburrida | El clase es muy aburrida
The teachers (f.) are very fun = Las maestras son muy divertidas | Las maestras son muy divertidos | Las maestras es muy divertidas | Las maestras son muy divertida
The car is old but fast = El carro es viejo pero rápido | El carro es vieja pero rápida | El carro es viejo pero rápidos | El carro son viejo pero rápido
They (m.) are tall and strong = Ellos son altos y fuertes | Ellos son alto y fuerte | Ellos son altas y fuertes | Ellos es altos y fuertes
You all are very funny = Ustedes son muy chistosos | Ustedes es muy chistosos | Ustedes son muy chistoso | Ustedes son mucho chistosos
`,
  b: `
Mrs. Torres is a very nice Mexican teacher = La señora Torres es una maestra mexicana muy simpática | La señora Torres es una maestra mexicano muy simpático | La señora Torres es un maestra mexicana muy simpática | La señora Torres son una maestra mexicana muy simpática
The two red cars are very new = Los dos carros rojos son muy nuevos | Los dos carros rojo son muy nuevo | Los dos carros rojos es muy nuevos | Las dos carros rojas son muy nuevas
Hi, I'm Lucas. I'm tall and a little shy = Hola, soy Lucas. Soy alto y un poco tímido | Hola, soy Lucas. Soy alta y un poco tímida | Hola, soy Lucas. Eres alto y un poco tímido | Hola, soy Lucas. Soy alto y una poca tímido
We are Peruvian and very funny = Somos peruanos y muy chistosos | Somos peruanos y muy chistosas | Son peruanos y muy chistosos | Somos peruano y muy chistoso || Somos peruanas y muy chistosas | Somos peruanas y muy chistosos | Son peruanas y muy chistosas | Somos peruana y muy chistosa
The Spanish class is easy, but the math class is difficult = La clase de español es fácil, pero la clase de matemáticas es difícil | La clase de español es fáciles, pero la clase de matemáticas es difíciles | El clase de español es fácil, pero el clase de matemáticas es difícil | La clase de español es difícil, pero la clase de matemáticas es fácil
Ana is a smart girl, and she is very nice = Ana es una chica inteligente y es muy simpática | Ana es una chica inteligenta y es muy simpática | Ana es un chica inteligente y es muy simpático | Ana es una chica inteligente y es muy simpático
The black cats are small, but the white dog is big = Los gatos negros son pequeños, pero el perro blanco es grande | Los gatos negros son pequeño, pero el perro blanco es grandes | Los gatos negras son pequeñas, pero el perro blanco es grande | Los gatos negros es pequeños, pero el perro blanco son grande
Are you Argentinian? You're very funny! (informal, to a boy) = ¿Eres argentino? ¡Eres muy chistoso! | ¿Eres argentina? ¡Eres muy chistosa! | ¿Es argentino? ¡Es muy chistoso! | ¿Eres argentino? ¡Eres mucho chistoso!
Thank you very much, Mr. Díaz, the book is very interesting = Muchas gracias, señor Díaz, el libro es muy interesante | Muchas gracias, señor Díaz, la libro es muy interesante | Muchas gracias, señor Díaz, el libro es mucho interesante | Muchas gracias, señor Díaz, el libro son muy interesante
Twenty new students are from Japan = Veinte estudiantes nuevos son de Japón | Veinte estudiantes nuevo son de Japón | Veinte estudiantes nuevos es de Japón | Doce estudiantes nuevos son de Japón
The pizza is good, but it's a little expensive = La pizza es buena, pero es un poco cara | La pizza es bueno, pero es un poco caro | La pizza es buena, pero es una poca cara | La pizza es bien, pero es un poco cara
The doctor (f.) is young and very smart = La doctora es joven y muy inteligente | La doctora es jóvenes y muy inteligente | El doctora es joven y muy inteligente | La doctora es joven y mucho inteligente
They (f.) are French and very nice = Ellas son francesas y muy simpáticas | Ellas son francesas y muy simpáticos | Ellas son franceses y muy simpáticas | Ellas es francesas y muy simpáticas
Good morning! The new teacher (m.) is from Chile = ¡Buenos días! El maestro nuevo es de Chile | ¡Buenos días! El maestro nueva es de Chile | ¡Buenos días! La maestro nuevo es de Chile | ¡Buenas días! El maestro nuevo es de Chile
`,
});

// ----- 7. estar: where and how -----
esLevel({
  id: "es-estar",
  english: "estar: where you are and how you feel",
  spanish: "Estar: dónde estás y cómo estás",
  words: `
// --- estar: the forms ---
I am (estar) = estoy | soy | estás | está # estar
you (informal) are (estar) = estás | eres | estoy | están # estar
he / she is (estar) = está | es | estás | están # estar
you (formal) are (estar) = está | es | estás | estoy # estar
we are (estar) = estamos | somos | están | estoy # estar
they are (estar) = están | son | estamos | está # estar
you all are (estar) = están | son | estás | estamos # estar
// --- how you feel ---
tired (m.) = cansado | cansada | casado | aburrido
angry (m.) = enojado | enojada | enfermo | ocupado
nervous (f.) = nerviosa | nervioso | preocupada | ocupada
bored (m.) = aburrido | aburrida | ocupado | cansado
sick (f.) = enferma | enfermo | enfermera | ocupada
busy (m.) = ocupado | ocupada | preocupado | cansado
worried (f.) = preocupada | preocupado | ocupada | enojada
glad, pleased (m.) = contento | contenta | cansado | caliente
calm (m.) = tranquilo | tranquila | triste | lento
ready (f.) = lista | listo | lenta | limpia
// --- where ---
here = aquí | allí | ahora | así
there = allí | aquí | así | ahora
at home = en casa | a casa | de casa | en cama
where? = ¿dónde? | ¿de dónde? | ¿cómo? | ¿cuándo?
// --- where you are ---
I am at home = Estoy en casa | Soy en casa | Está en casa | Estoy a casa
I am tired = Estoy cansado | Soy cansado | Está cansado || Estoy cansada | Soy cansada | Está cansada
I'm fine, thanks = Estoy bien, gracias | Soy bien, gracias | Estás bien, gracias | Están bien, gracias
Are you OK? (informal) = ¿Estás bien? | ¿Eres bien? | ¿Está bien? | ¿Estás buen?
You (informal) are at school = Estás en la escuela | Eres en la escuela | Está en la escuela | Estás a la escuela
We are in class = Estamos en clase | Somos en clase | Están en clase | Estamos a clase
They are in the park = Están en el parque | Son en el parque | Estamos en el parque | Están en la parque
Where is the bathroom? = ¿Dónde está el baño? | ¿Dónde es el baño? | ¿Dónde están el baño? | ¿Dónde está la baño?
Where are the keys? = ¿Dónde están las llaves? | ¿Dónde son las llaves? | ¿Dónde está las llaves? | ¿Dónde están los llaves?
Where are you? (informal) = ¿Dónde estás? | ¿Dónde eres? | ¿De dónde eres? | ¿Dónde está?
The phone is on the table = El celular está en la mesa | El celular es en la mesa | El celular están en la mesa | El celular está a la mesa
The books are in the backpack = Los libros están en la mochila | Los libros son en la mochila | Los libros está en la mochila | Los libros están en el mochila
Grandma is at the hospital = La abuela está en el hospital | La abuela es en el hospital | La abuela están en el hospital | La abuela está en la hospital
The students are in the library = Los estudiantes están en la biblioteca | Los estudiantes están en la librería | Los estudiantes son en la biblioteca | Los estudiantes está en la biblioteca
Madrid is in Spain = Madrid está en España | Madrid es en España | Madrid están en España | Madrid está a España
Pablo and Sofía are at the beach = Pablo y Sofía están en la playa | Pablo y Sofía son en la playa | Pablo y Sofía está en la playa | Pablo y Sofía están en el playa
// --- how you are ---
She is sick = Está enferma | Es enfermera | Es enferma | Está enfermo
I'm sick = Estoy enfermo | Soy enfermo | Estoy enfermero | Está enfermo || Estoy enferma | Soy enferma | Estoy enfermera | Está enferma
He is very sad today = Está muy triste hoy | Es muy triste hoy | Están muy tristes hoy | Estoy muy triste hoy
I'm nervous today = Estoy nervioso hoy | Soy nervioso hoy | Está nervioso hoy || Estoy nerviosa hoy | Soy nerviosa hoy | Está nerviosa hoy
I'm worried = Estoy preocupado | Soy preocupado | Estoy ocupado || Estoy preocupada | Soy preocupada | Estoy ocupada
I'm busy = Estoy ocupado | Soy ocupado | Estoy preocupado || Estoy ocupada | Soy ocupada | Estoy preocupada
We are tired = Estamos cansados | Somos cansados | Están cansados | Estamos cansado || Estamos cansadas | Somos cansadas | Están cansadas | Estamos cansada
We are glad = Estamos contentos | Somos contentos | Están contentos | Estamos contento || Estamos contentas | Somos contentas | Están contentas | Estamos contenta
They (f.) are angry = Están enojadas | Son enojadas | Están enojados | Estamos enojadas
The teacher (m.) is angry = El maestro está enojado | El maestro es enojado | El maestro está enojada | El maestro están enojado
Are you sick? (informal, to a boy) = ¿Estás enfermo? | ¿Eres enfermo? | ¿Está enfermo? | ¿Estás enferma?
Are you all ready? = ¿Están listos? | ¿Son listos? | ¿Estamos listos? | ¿Está listo?
// --- ser or estar? ---
She is ready = Está lista | Es lista | Está listo | Están listas # estar lista: ready
She is clever = Es lista | Está lista | Es listo | Son listas # ser lista: clever
He is bored = Está aburrido | Es aburrido | Está aburrida | Están aburridos
He is boring = Es aburrido | Está aburrido | Es aburrida | Son aburridos
I'm bored = Estoy aburrido | Soy aburrido | Está aburrido || Estoy aburrida | Soy aburrida | Está aburrida
The movie is boring = La película es aburrida | La película está aburrida | La película es aburrido | La película son aburridas
He is a calm person = Es una persona tranquila | Está una persona tranquila | Es un persona tranquilo | Es una persona tranquilo
The coffee is cold = El café está frío | El café es frío | El café está fría | El café están fríos
The water is hot = El agua está caliente | El agua es caliente | La agua está caliente | El agua están calientes
The soup tastes great = La sopa está rica | La sopa es rica | La sopa está rico | La sopa están ricas
The kitchen is dirty = La cocina está sucia | La cocina es sucia | La cocina está sucio | La cocina están sucias
The party is at school = La fiesta es en la escuela | La fiesta está en la escuela | La fiesta son en la escuela | La fiesta es a la escuela # events use ser
I'm from Mexico, but I'm in Peru = Soy de México, pero estoy en Perú | Estoy de México, pero soy en Perú | Soy de México, pero soy en Perú | Estoy de México, pero estoy en Perú
He is a doctor, but today he is sick = Es doctor, pero hoy está enfermo | Está doctor, pero hoy es enfermo | Es doctor, pero hoy es enfermo | Está doctor, pero hoy está enfermo
Ana is a student and she is at school = Ana es estudiante y está en la escuela | Ana está estudiante y es en la escuela | Ana es estudiante y es en la escuela | Ana está estudiante y está en la escuela
`,
  b: `
The red car is in the street = El carro rojo está en la calle | El carro rojo es en la calle | El carro roja está en la calle | El rojo carro está en la calle
The two black dogs are in the garden = Los dos perros negros están en el jardín | Los dos perros negros son en el jardín | Los dos perros negras están en el jardín | Los dos negros perros están en el jardín
Sofía is Mexican, but she is in Chile = Sofía es mexicana, pero está en Chile | Sofía está mexicana, pero es en Chile | Sofía es mexicano, pero está en Chile | Sofía es mexicana, pero es en Chile
Hi, how are you? (informal) I'm fine, thanks = Hola, ¿cómo estás? Estoy bien, gracias | Hola, ¿cómo eres? Soy bien, gracias | Hola, ¿cómo estás? Soy bien, gracias | Hola, ¿cómo está? Estás bien, gracias
The teacher (f.) is very nice, but today she is angry = La maestra es muy simpática, pero hoy está enojada | La maestra está muy simpática, pero hoy es enojada | La maestra es muy simpático, pero hoy está enojado | La maestra es muy simpática, pero hoy es enojada
The new students are a little nervous today = Los estudiantes nuevos están un poco nerviosos hoy | Los estudiantes nuevos son un poco nerviosos hoy | Los estudiantes nuevos está un poco nerviosos hoy | Los estudiantes nuevos están un poco nerviosas hoy
We are students and we are very tired = Somos estudiantes y estamos muy cansados | Estamos estudiantes y somos muy cansados | Somos estudiantes y somos muy cansados | Estamos estudiantes y estamos muy cansados || Somos estudiantes y estamos muy cansadas | Estamos estudiantes y somos muy cansadas | Somos estudiantes y somos muy cansadas | Estamos estudiantes y estamos muy cansadas
The three blue pencils are in the backpack = Los tres lápices azules están en la mochila | Los tres lápices azules son en la mochila | Los tres lápiz azules están en la mochila | Los tres lápices azul están en la mochila
The movie is boring and I'm bored = La película es aburrida y estoy aburrido | La película está aburrida y soy aburrido | La película es aburrido y estoy aburrido | La película es aburrida y soy aburrido || La película es aburrida y estoy aburrida | La película está aburrida y soy aburrida | La película es aburrido y estoy aburrida | La película es aburrida y soy aburrida
Where are the white shoes? = ¿Dónde están los zapatos blancos? | ¿Dónde son los zapatos blancos? | ¿Dónde están los zapatos blancas? | ¿Dónde está los zapatos blancos?
The small house is very clean = La casa pequeña está muy limpia | La casa pequeña es muy limpia | La casa pequeño está muy limpia | La casa pequeña está muy limpio
Carlos is from Colombia and he is very happy here = Carlos es de Colombia y está muy contento aquí | Carlos está de Colombia y es muy contento aquí | Carlos es de Colombia y es muy contento aquí | Carlos está de Colombia y está muy contento aquí
You are very smart, but you aren't ready (informal, to a boy) = Eres muy inteligente, pero no estás listo | Estás muy inteligente, pero no eres listo | Eres muy inteligente, pero no eres listo | Eres muy inteligente, pero no estás lista
Excuse me, where is the bathroom? = Perdón, ¿dónde está el baño? | Perdón, ¿dónde es el baño? | Perdón, ¿dónde están el baño? | Perdón, ¿dónde está la baño?
The coffee is cold and the water is hot = El café está frío y el agua está caliente | El café es frío y el agua es caliente | El café está fría y la agua está caliente | El café está frío y la agua está caliente
`,
});

// ----- 8. hay + places in town -----
esLevel({
  id: "es-hay-places",
  english: "There is / there are (hay), places in town, where things are",
  spanish: "Hay, lugares de la ciudad y dónde están las cosas",
  words: `
// --- hay ---
there is / there are = hay | ahí | está | es
there isn't / there aren't = no hay | no ahí | no está | hay no
of the (de + el) = del | de el | al | de la
to the (a + el) = al | a el | del | a la
// --- places in town ---
the bank = el banco | la banco | el baño | los bancos
the library = la biblioteca | la librería | el biblioteca | el libro
the bookstore = la librería | la biblioteca | el librero | el librería
the supermarket = el supermercado | la supermercado | el mercado | los supermercados
the pharmacy = la farmacia | el farmacia | la fábrica | las farmacias
the movie theater = el cine | la cine | el teatro | los cines
the restaurant = el restaurante | la restaurante | los restaurantes | el restaurantes
the store = la tienda | el tienda | la tierra | las tiendas
the church = la iglesia | el iglesia | la inglesa | las iglesias
the town square = la plaza | el plaza | la playa | las plazas
the train station = la estación de tren | el estación de tren | la estación en tren | la estación a tren
the bus stop = la parada de autobús | el parada de autobús | la parada en autobús | la pared de autobús
the hospital = el hospital | la hospital | el hostal | los hospitales
the museum = el museo | la museo | los museos | el mesero
the post office = la oficina de correos | el oficina de correos | la oficina en correos | la cocina de correos
the stadium = el estadio | la estadio | el estudio | el estado
the gym = el gimnasio | la gimnasia | la gimnasio | los gimnasios
the mall = el centro comercial | la centro comercial | el comercial centro | el centro comerciales
the bakery = la panadería | el panadero | el panadería | las panaderías
the gas station = la gasolinera | el gasolinera | la gasolina | las gasolineras
the corner = la esquina | el esquina | el esquí | las esquinas
the airport = el aeropuerto | la aeropuerto | el puerto | los aeropuertos
the neighborhood = el barrio | el barro | la barrio | los barrios
downtown = el centro | la centro | el central | los centros
// --- where things are ---
near the bank = cerca del banco | cerca de el banco | lejos del banco | cerca de la banco
far from the school = lejos de la escuela | lejos del escuela | cerca de la escuela | lejos de el escuela
next to the park = al lado del parque | al lado de el parque | a lado del parque | al lado de la parque
across from the hospital = enfrente del hospital | enfrente de el hospital | detrás del hospital | enfrente de la hospital
behind the church = detrás de la iglesia | detrás del iglesia | enfrente de la iglesia | detrás de el iglesia
between the bank and the store = entre el banco y la tienda | entre la banco y el tienda | entre del banco y la tienda | entre al banco y la tienda
under the table = debajo de la mesa | debajo del mesa | encima de la mesa | debajo de el mesa
on top of the bed = encima de la cama | encima del cama | debajo de la cama | encima a la cama
to the right = a la derecha | a la izquierda | al derecho | a el derecha
to the left of the museum = a la izquierda del museo | a la izquierda de el museo | a la derecha del museo | al izquierda del museo
inside the box = dentro de la caja | dentro del caja | fuera de la caja | dentro a la caja
on the corner = en la esquina | en el esquina | a la esquina | de la esquina
// --- hay or está? ---
There is a bank = Hay un banco | Hay el banco | Está un banco | Es un banco
There are two pharmacies = Hay dos farmacias | Hay dos farmacia | Están dos farmacias | Son dos farmacias
There's no supermarket = No hay supermercado | No hay el supermercado | No está supermercado | Hay no supermercado
Is there a bathroom? = ¿Hay un baño? | ¿Está un baño? | ¿Hay el baño? | ¿Es un baño?
Is there a gym near here? = ¿Hay un gimnasio cerca de aquí? | ¿Está un gimnasio cerca de aquí? | ¿Hay el gimnasio cerca de aquí? | ¿Hay una gimnasio cerca de aquí?
Is there a pharmacy downtown? = ¿Hay una farmacia en el centro? | ¿Hay un farmacia en el centro? | ¿Está una farmacia en el centro? | ¿Hay la farmacia en el centro?
There are a lot of people in the square = Hay mucha gente en la plaza | Hay mucho gente en la plaza | Están mucha gente en la plaza | Hay mucha gente en la playa
There are three restaurants downtown = Hay tres restaurantes en el centro | Hay tres restaurante en el centro | Están tres restaurantes en el centro | Hay trece restaurantes en el centro
There's a big park in the neighborhood = Hay un parque grande en el barrio | Está un parque grande en el barrio | Hay una parque grande en el barrio | Hay un grande parque en el barrio
There's a cat on the roof = Hay un gato en el techo | Está un gato en el techo | Hay el gato en el techo | Hay una gato en el techo
The cat is on the roof = El gato está en el techo | Hay el gato en el techo | Hay un gato en el techo | El gato es en el techo
There are some shoes under the bed = Hay unos zapatos debajo de la cama | Están unos zapatos debajo de la cama | Hay unas zapatos debajo de la cama | Hay unos zapatos encima de la cama
Where is the museum? = ¿Dónde está el museo? | ¿Dónde hay el museo? | ¿Dónde es el museo? | ¿Dónde están el museo?
// --- where is it? ---
The bank is near the park = El banco está cerca del parque | Hay el banco cerca del parque | El banco está cerca de el parque | El banco está lejos del parque
The pharmacy is next to the bank = La farmacia está al lado del banco | La farmacia hay al lado del banco | La farmacia está al lado de el banco | La farmacia está al lado de la banco
The school is far from the beach = La escuela está lejos de la playa | La escuela está cerca de la playa | La escuela hay lejos de la playa | La escuela está lejos de la plaza
The cat is under the bed = El gato está debajo de la cama | El gato está encima de la cama | El gato hay debajo de la cama | El gato está debajo del cama
The keys are on top of the fridge = Las llaves están encima del refrigerador | Las llaves están debajo del refrigerador | Las llaves están encima de el refrigerador | Las llaves hay encima del refrigerador
The hotel is between the bank and the church = El hotel está entre el banco y la iglesia | El hotel hay entre el banco y la iglesia | El hotel está entre la banco y el iglesia | El hotel está entre del banco y la iglesia
The bus stop is in front of the school = La parada de autobús está enfrente de la escuela | La parada de autobús está detrás de la escuela | La parada de autobús está enfrente del escuela | La parada de autobús hay enfrente de la escuela
The bakery is on the corner = La panadería está en la esquina | La panadería hay en la esquina | La panadería está en el esquina | La panadero está en la esquina
The library is to the right of the bank = La biblioteca está a la derecha del banco | La librería está a la derecha del banco | La biblioteca está a la izquierda del banco | La biblioteca está a la derecha de el banco
The bathroom is to the left = El baño está a la izquierda | El baño está a la derecha | El baño hay a la izquierda | El baño está al izquierda
Is the hospital far? = ¿Está lejos el hospital? | ¿Hay lejos el hospital? | ¿Están lejos el hospital? | ¿Está lejos la hospital?
The airport is very far from downtown = El aeropuerto está muy lejos del centro | El aeropuerto está muy lejos de el centro | El aeropuerto está muy cerca del centro | El aeropuerto hay muy lejos del centro
The movie theater is next to the mall = El cine está al lado del centro comercial | El cine está al lado de el centro comercial | La cine está al lado del centro comercial | El cine hay al lado del centro comercial
The church is across from the square = La iglesia está enfrente de la plaza | La iglesia está enfrente de la playa | La iglesia está detrás de la plaza | La iglesia hay enfrente de la plaza
The ball is between the two cars = La pelota está entre los dos carros | La pelota hay entre los dos carros | La pelota está entre las dos carros | La pelota está entre los dos carro
`,
  b: `
Excuse me, is there a bank near here? = Perdón, ¿hay un banco cerca de aquí? | Perdón, ¿está un banco cerca de aquí? | Perdón, ¿hay el banco cerca de aquí? | Perdón, ¿hay un banco lejos de aquí?
There are two red cars in front of the hotel = Hay dos carros rojos enfrente del hotel | Están dos carros rojos enfrente del hotel | Hay dos carros rojas enfrente del hotel | Hay dos carros rojos enfrente de el hotel
The new library is next to the park and it's very big = La biblioteca nueva está al lado del parque y es muy grande | La biblioteca nueva es al lado del parque y está muy grande | La librería nueva está al lado del parque y es muy grande | La biblioteca nueva está al lado de el parque y es muy grande
There are twenty students in the classroom = Hay veinte estudiantes en el salón de clases | Están veinte estudiantes en el salón de clases | Hay veinte estudiante en el salón de clases | Hay doce estudiantes en el salón de clases
I'm at the mall and I'm very bored = Estoy en el centro comercial y estoy muy aburrido | Soy en el centro comercial y soy muy aburrido | Estoy en el centro comercial y soy muy aburrido | Hay en el centro comercial y estoy muy aburrido || Estoy en el centro comercial y estoy muy aburrida | Soy en el centro comercial y soy muy aburrida | Estoy en el centro comercial y soy muy aburrida | Hay en el centro comercial y estoy muy aburrida
There's a small dog under the table = Hay un perro pequeño debajo de la mesa | Está un perro pequeño debajo de la mesa | Hay un perro pequeña debajo de la mesa | Hay un perro pequeño encima de la mesa
The pharmacy is between the bakery and the bank = La farmacia está entre la panadería y el banco | La farmacia hay entre la panadería y el banco | La farmacia está entre la panadería y la banco | La farmacia está entre del panadería y el banco
Where are the keys? They're on top of the table = ¿Dónde están las llaves? Están encima de la mesa | ¿Dónde son las llaves? Son encima de la mesa | ¿Dónde están las llaves? Hay encima de la mesa | ¿Dónde están las llaves? Están debajo de la mesa
There are many good restaurants downtown = Hay muchos restaurantes buenos en el centro | Hay muchas restaurantes buenos en el centro | Están muchos restaurantes buenos en el centro | Hay muchos restaurantes buenas en el centro
We're from Peru, and we are at the airport = Somos de Perú y estamos en el aeropuerto | Estamos de Perú y somos en el aeropuerto | Somos de Perú y hay en el aeropuerto | Somos de Perú y somos en el aeropuerto
The church is old and it is next to the square = La iglesia es vieja y está al lado de la plaza | La iglesia está vieja y es al lado de la plaza | La iglesia es viejo y está al lado de la plaza | La iglesia es vieja y está al lado de la playa
Is there a supermarket near the school? No, but there's a store = ¿Hay un supermercado cerca de la escuela? No, pero hay una tienda | ¿Hay un supermercado cerca de la escuela? No, pero está una tienda | ¿Está un supermercado cerca de la escuela? No, pero hay una tienda | ¿Hay un supermercado cerca de la escuela? No, pero hay un tienda
The gym is far from here, to the left of the stadium = El gimnasio está lejos de aquí, a la izquierda del estadio | El gimnasio hay lejos de aquí, a la izquierda del estadio | El gimnasio está lejos de aquí, a la izquierda de el estadio | El gimnasio está cerca de aquí, a la izquierda del estadio
Thank you very much, the museum is to the right = Muchas gracias, el museo está a la derecha | Muchas gracias, el museo hay a la derecha | Muchas gracias, la museo está a la derecha | Muchas gracias, el museo está al derecho
`,
});

// ----- 9. Present tense: -ar verbs -----
esLevel({
  id: "es-ar-verbs",
  english: "Present tense: -ar verbs (hablar, trabajar)",
  spanish: "Presente: verbos en -ar (hablar, trabajar)",
  words: `
// --- hablar: all persons ---
I speak = hablo | hablas | habla | hablan # hablar
you (informal) speak = hablas | hablo | habla | hablan # hablar
he / she speaks = habla | hablas | hablo | hablan # hablar
you (formal) speak = habla | hablas | hablan | hablamos # hablar
we speak = hablamos | hablan | hablo | hablas # hablar
they speak = hablan | hablamos | habla | hablas # hablar
you all speak = hablan | hablamos | hablas | habla # hablar
// --- more -ar verbs ---
I work = trabajo | trabaja | trabajas | trabajamos # trabajar
we study = estudiamos | estudian | estudio | estudias # estudiar
she walks = camina | camino | caminas | caminan # caminar
they cook = cocinan | cocina | cocinamos | cocino # cocinar
you (informal) listen = escuchas | escucha | escucho | escuchan # escuchar
I need = necesito | necesita | necesitas | necesitamos # necesitar
he buys = compra | compro | compras | compran # comprar
we arrive = llegamos | llegan | llego | llega # llegar
you all dance = bailan | bailamos | baila | bailas # bailar
I sing = canto | canta | cantas | cantan # cantar
she helps = ayuda | ayudo | ayudas | ayudan # ayudar
they travel = viajan | viajamos | viaja | viajo # viajar
we watch = miramos | miran | mira | miro # mirar
I take / I drink = tomo | toma | tomas | tomamos # tomar
// --- sentences ---
I speak Spanish = Hablo español | Habla español | Hablas español | Hablamos español
She speaks English and Spanish = Habla inglés y español | Hablo inglés y español | Hablas inglés y español | Hablan inglés y español
I work at a restaurant = Trabajo en un restaurante | Trabaja en un restaurante | Trabajas en un restaurante | Trabajamos en un restaurante
We study at night = Estudiamos en la noche | Estudian en la noche | Estudio en la noche | Estudias en la noche
They walk to school = Caminan a la escuela | Caminamos a la escuela | Camina a la escuela | Caminas a la escuela
Do you (informal) cook? = ¿Cocinas? | ¿Cocina? | ¿Cocino? | ¿Cocinan?
I listen to music = Escucho música | Escucho a música | Escucha música | Escuchas música
We watch TV = Miramos la tele | Miramos a la tele | Miran la tele | Mira la tele
He needs a new phone = Necesita un celular nuevo | Necesito un celular nuevo | Necesitas un celular nuevo | Necesita una celular nueva
I buy bread at the bakery = Compro pan en la panadería | Compra pan en la panadería | Compramos pan en la panadería | Compro pan en el panadero
She drinks a lot of water = Toma mucha agua | Toma mucho agua | Tomo mucha agua | Tomas mucha agua
I take the bus = Tomo el autobús | Toma el autobús | Tomas el autobús | Tomamos el autobús
The bus arrives late = El autobús llega tarde | El autobús llegan tarde | El autobús llego tarde | El autobús llegas tarde
We always arrive early = Siempre llegamos temprano | Siempre llegan temprano | Siempre llego temprano | Siempre llegamos tarde
You all dance very well = Bailan muy bien | Bailamos muy bien | Baila muy bien | Bailan muy bueno
I don't sing well = No canto bien | Canto no bien | No canta bien | No canto bueno
She helps at home = Ayuda en casa | Ayudo en casa | Ayudas en casa | Ayudan en casa
They travel a lot = Viajan mucho | Viajamos mucho | Viaja mucho | Viajan muy
Do you (formal) speak English? = ¿Habla usted inglés? | ¿Hablas usted inglés? | ¿Hablan usted inglés? | ¿Hablo usted inglés?
Do they speak Spanish? = ¿Hablan español? | ¿Habla español? | ¿Hablamos español? | ¿Hablas español?
Do you all work here? = ¿Trabajan aquí? | ¿Trabajamos aquí? | ¿Trabajas aquí? | ¿Trabaja aquí?
We don't need help = No necesitamos ayuda | No necesitan ayuda | Necesitamos no ayuda | No necesito ayuda
He works and studies = Trabaja y estudia | Trabajo y estudio | Trabaja y estudio | Trabajan y estudian
I practice soccer every day = Practico fútbol todos los días | Practica fútbol todos los días | Practicas fútbol todos los días | Practicamos fútbol todos los días # practicar
They swim in the ocean = Nadan en el mar | Nadamos en el mar | Nada en el mar | Nadas en el mar # nadar
I clean the room = Limpio el cuarto | Limpia el cuarto | Limpias el cuarto | Limpiamos el cuarto # limpiar
The teacher (f.) teaches math = La maestra enseña matemáticas | La maestra enseño matemáticas | La maestra enseñas matemáticas | La maestra enseñan matemáticas # enseñar
I wait for the bus = Espero el autobús | Espero para el autobús | Espera el autobús | Esperas el autobús # esperar
I look for the keys = Busco las llaves | Busco para las llaves | Busca las llaves | Buscas las llaves # buscar
He pays for the pizza = Paga la pizza | Paga para la pizza | Pago la pizza | Pagan la pizza # pagar
I use the computer a lot = Uso mucho la computadora | Usa mucho la computadora | Usas mucho la computadora | Uso muy la computadora # usar
We send messages = Mandamos mensajes | Mandan mensajes | Mando mensajes | Manda mensajes # mandar
You (informal) rest a lot = Descansas mucho | Descansa mucho | Descanso mucho | Descansan mucho # descansar
The team always wins = El equipo siempre gana | El equipo siempre ganan | El equipo siempre gano | El equipo siempre ganas # ganar
I ask a lot in class = Pregunto mucho en clase | Pregunta mucho en clase | Preguntas mucho en clase | Preguntan mucho en clase # preguntar
She plays the guitar = Toca la guitarra | Juega la guitarra | Toco la guitarra | Tocas la guitarra # tocar
You (informal) sing and dance = Cantas y bailas | Canta y baila | Canto y bailo | Cantas y baila
Ana and I study in the library = Ana y yo estudiamos en la biblioteca | Ana y yo estudian en la biblioteca | Ana y yo estudio en la biblioteca | Ana y yo estudia en la biblioteca
Pablo and Luis walk to the park = Pablo y Luis caminan al parque | Pablo y Luis camina al parque | Pablo y Luis caminamos al parque | Pablo y Luis caminan a el parque
We need to study = Necesitamos estudiar | Necesitamos estudiamos | Necesitan estudiar | Necesitamos a estudiar
You (informal) need to rest = Necesitas descansar | Necesitas descansas | Necesita descansar | Necesitas a descansar
`,
  b: `
I work in a big restaurant downtown = Trabajo en un restaurante grande en el centro | Trabaja en un restaurante grande en el centro | Trabajo en una restaurante grande en el centro | Trabajo en un restaurante grandes en el centro
We study in the library next to the park = Estudiamos en la biblioteca al lado del parque | Estudiamos en la librería al lado del parque | Estudian en la biblioteca al lado del parque | Estudiamos en la biblioteca al lado de el parque
She works a lot and she is very tired = Trabaja mucho y está muy cansada | Trabaja mucho y es muy cansada | Trabajo mucho y está muy cansada | Trabaja muy y está muy cansada
They speak Spanish, but they are from Canada = Hablan español, pero son de Canadá | Hablan español, pero están de Canadá | Hablamos español, pero somos de Canadá | Habla español, pero es de Canadá
There are many kids in the park, and they dance and sing = Hay muchos niños en el parque y bailan y cantan | Están muchos niños en el parque y bailan y cantan | Hay muchos niños en el parque y bailamos y cantamos | Hay muchas niños en el parque y bailan y cantan
I buy two white shirts at the mall = Compro dos camisas blancas en el centro comercial | Compra dos camisas blancas en el centro comercial | Compro dos camisas blancos en el centro comercial | Compro dos camisa blancas en el centro comercial
The bus arrives late and I'm nervous = El autobús llega tarde y estoy nervioso | El autobús llega tarde y soy nervioso | El autobús llego tarde y estoy nervioso | El autobús llegan tarde y estoy nervioso || El autobús llega tarde y estoy nerviosa | El autobús llega tarde y soy nerviosa | El autobús llego tarde y estoy nerviosa | El autobús llegan tarde y estoy nerviosa
You (informal) cook very well, and the soup tastes great = Cocinas muy bien y la sopa está rica | Cocina muy bien y la sopa es rica | Cocinas muy bueno y la sopa está rica | Cocinas muy bien y la sopa está rico
We walk to school with two friends (f.) = Caminamos a la escuela con dos amigas | Caminan a la escuela con dos amigas | Caminamos a la escuela con dos amigos | Caminamos en la escuela con dos amigas
Do you (formal) need help? The pharmacy is to the right = ¿Necesita ayuda? La farmacia está a la derecha | ¿Necesitas ayuda? La farmacia está a la derecha | ¿Necesita ayuda? La farmacia hay a la derecha | ¿Necesita ayuda? La farmacia está a la izquierda
Sofía and I travel a lot, and we are always happy = Sofía y yo viajamos mucho y siempre estamos contentos | Sofía y yo viajan mucho y siempre están contentos | Sofía y yo viajamos mucho y siempre somos contentos | Sofía y yo viajamos muy y siempre estamos contentos || Sofía y yo viajamos mucho y siempre estamos contentas | Sofía y yo viajan mucho y siempre están contentas | Sofía y yo viajamos mucho y siempre somos contentas | Sofía y yo viajamos muy y siempre estamos contentas
Luis is very nice and he always helps at home = Luis es muy simpático y siempre ayuda en casa | Luis está muy simpático y siempre ayuda en casa | Luis es muy simpático y siempre ayudo en casa | Luis es muy simpática y siempre ayuda en casa
There's a new gym and we practice there every day = Hay un gimnasio nuevo y practicamos allí todos los días | Está un gimnasio nuevo y practicamos allí todos los días | Hay un gimnasio nuevo y practican allí todos los días | Hay una gimnasio nueva y practicamos allí todos los días
I listen to music and look at photos on the phone = Escucho música y miro fotos en el celular | Escucho a música y miro fotos en el celular | Escucha música y mira fotos en el celular | Escucho música y miro fotos en la celular
The teachers (m.) talk a lot, and the students are bored = Los maestros hablan mucho y los estudiantes están aburridos | Los maestros hablan mucho y los estudiantes son aburridos | Los maestros habla mucho y los estudiantes están aburridos | Los maestros hablan muy y los estudiantes están aburridos
`,
});

// ----- 10. Present tense: -er and -ir verbs -----
esLevel({
  id: "es-er-ir-verbs",
  english: "Present tense: -er and -ir verbs (comer, vivir)",
  spanish: "Presente: verbos en -er e -ir (comer, vivir)",
  words: `
// --- comer: all persons ---
I eat = como | come | comes | comen # comer
you (informal) eat = comes | come | como | comen # comer
he / she eats = come | comes | como | comen # comer
we eat = comemos | comen | come | comes # comer
they eat = comen | comemos | come | comes # comer
// --- more -er verbs ---
I drink = bebo | bebe | bebes | bebemos # beber
I read = leo | lee | lees | leen # leer
they read = leen | leemos | lee | lees # leer
you (informal) learn = aprendes | aprende | aprendo | aprenden # aprender
I understand = comprendo | comprende | comprendes | comprenden # comprender
he runs = corre | corro | corres | corren # correr
we sell = vendemos | venden | vendo | vende # vender
I must / I should = debo | debe | debes | debemos # deber
I believe = creo | cree | crees | creemos # creer
// --- -ir verbs: watch the "we" form ---
I live = vivo | vive | vives | viven # vivir
we live = vivimos | vivemos | viven | vivo # vivir
you all live = viven | vivimos | vive | vives # vivir
she writes = escribe | escribo | escribes | escriben # escribir
we write = escribimos | escribemos | escriben | escribo # escribir
I open = abro | abre | abres | abrimos # abrir
we receive = recibimos | recibemos | reciben | recibo # recibir
they share = comparten | compartimos | comparte | compartes # compartir
you (formal) decide = decide | decides | deciden | decido # decidir
I go up / I get on = subo | sube | subes | suben # subir
// --- sentences ---
I eat at home = Como en casa | Come en casa | Comes en casa | Comen en casa
We eat a lot of fruit = Comemos mucha fruta | Comemos mucho fruta | Comen mucha fruta | Como mucha fruta
She drinks orange juice = Bebe jugo de naranja | Bebo jugo de naranja | Bebes jugo de naranja | Bebe jugo de naranjo
I read a lot of books = Leo muchos libros | Lee muchos libros | Leo muchas libros | Leemos muchos libros
They learn English = Aprenden inglés | Aprendemos inglés | Aprende inglés | Aprendes inglés
I don't understand = No comprendo | No comprende | Comprendo no | No comprendes
Do you (informal) understand? = ¿Comprendes? | ¿Comprende? | ¿Comprendo? | ¿Comprenden?
He runs in the park = Corre en el parque | Corro en el parque | Corres en el parque | Corren en el parque
They sell shoes = Venden zapatos | Vende zapatos | Vendemos zapatos | Vendo zapatos
Where do you (informal) live? = ¿Dónde vives? | ¿Dónde vive? | ¿Dónde vivo? | ¿Dónde viven?
I live in an apartment = Vivo en un departamento | Vive en un departamento | Vivo en una departamento | Vivimos en un departamento
We live near the beach = Vivimos cerca de la playa | Vivemos cerca de la playa | Viven cerca de la playa | Vivimos cerca del playa
She writes a letter = Escribe una carta | Escribo una carta | Escribe un carta | Escriben una carta
We write emails = Escribimos correos | Escribemos correos | Escriben correos | Escribo correos
I open the window = Abro la ventana | Abre la ventana | Abro el ventana | Abrimos la ventana
They receive a lot of messages = Reciben muchos mensajes | Recibimos muchos mensajes | Recibe muchos mensajes | Reciben muchas mensajes
We share the pizza = Compartimos la pizza | Compartemos la pizza | Comparten la pizza | Comparto la pizza
You decide! (informal) = Tú decides | Tú decide | Tú decido | Tú deciden
I get on the bus = Subo al autobús | Sube al autobús | Subo a el autobús | Subimos al autobús
I upload photos = Subo fotos | Sube fotos | Subes fotos | Subimos fotos
You (informal) should study = Debes estudiar | Debe estudiar | Debes estudias | Debes a estudiar
We should eat vegetables = Debemos comer verduras | Debemos comemos verduras | Deben comer verduras | Debemos a comer verduras
I think so = Creo que sí | Creo que si | Cree que sí | Creo sí
I don't think so = Creo que no | Cree que no | Creo no | Crees que no
Do you (formal) live here? = ¿Vive usted aquí? | ¿Vives usted aquí? | ¿Viven usted aquí? | ¿Vivo usted aquí?
Do you all read the news? = ¿Leen las noticias? | ¿Leemos las noticias? | ¿Lee las noticias? | ¿Lees las noticias?
I learn a lot in class = Aprendo mucho en clase | Aprende mucho en clase | Aprendo muy en clase | Aprendemos mucho en clase
He eats and drinks a lot = Come y bebe mucho | Como y bebo mucho | Come y bebe muy | Comen y beben mucho
I attend class every day = Asisto a clase todos los días | Asisto clase todos los días | Asiste a clase todos los días | Ayudo en clase todos los días # asistir
The store opens early = La tienda abre temprano | La tienda abro temprano | La tienda abren temprano | La tienda abre tarde
She answers quickly = Responde rápido | Respondo rápido | Respondes rápido | Responden rápido # responder
Pablo and I live in Lima = Pablo y yo vivimos en Lima | Pablo y yo viven en Lima | Pablo y yo vivo en Lima | Pablo y yo vivemos en Lima
You all write very well = Escriben muy bien | Escribimos muy bien | Escribe muy bien | Escriben muy bueno
I don't eat meat = No como carne | Como no carne | No come carne | No comes carne
She talks and eats = Habla y come | Habla y coma | Hable y come | Hablo y como
They work and live in Bogotá = Trabajan y viven en Bogotá | Trabajan y vivan en Bogotá | Trabajamos y vivimos en Bogotá | Trabaja y vive en Bogotá
We run fast = Corremos rápido | Corren rápido | Corro rápido | Corre rápido
`,
  b: `
We eat at a small restaurant next to the bank = Comemos en un restaurante pequeño al lado del banco | Comen en un restaurante pequeño al lado del banco | Comemos en una restaurante pequeña al lado del banco | Comemos en un restaurante pequeño al lado de el banco
She reads a lot and she is very smart = Lee mucho y es muy inteligente | Lee mucho y está muy inteligente | Lee muy y es muy inteligente | Leo mucho y es muy inteligente
I live in a big house near the school = Vivo en una casa grande cerca de la escuela | Vive en una casa grande cerca de la escuela | Vivo en un casa grande cerca de la escuela | Vivo en una casa grande cerca del escuela
We write messages and listen to music = Escribimos mensajes y escuchamos música | Escribemos mensajes y escuchamos música | Escriben mensajes y escuchan música | Escribimos mensajes y escuchamos a música
There's a store downtown that sells cheap phones = Hay una tienda en el centro que vende celulares baratos | Está una tienda en el centro que vende celulares baratos | Hay una tienda en el centro que venden celulares baratos | Hay una tienda en el centro que vende celulares baratas
They run in the park, but I'm tired = Corren en el parque, pero estoy cansado | Corren en el parque, pero soy cansado | Corre en el parque, pero estoy cansado | Corremos en el parque, pero estoy cansado || Corren en el parque, pero estoy cansada | Corren en el parque, pero soy cansada | Corre en el parque, pero estoy cansada | Corremos en el parque, pero estoy cansada
You (informal) work a lot and you should rest = Trabajas mucho y debes descansar | Trabaja mucho y debe descansar | Trabajas mucho y debes descansas | Trabajas mucho y debes a descansar
The students open the books and read = Los estudiantes abren los libros y leen | Los estudiantes abrimos los libros y leemos | Los estudiantes abre los libros y lee | Los estudiantes abren las libros y leen
I get twenty messages, but I don't answer = Recibo veinte mensajes, pero no respondo | Recibe veinte mensajes, pero no responde | Recibo veinte mensajes, pero respondo no | Recibo doce mensajes, pero no respondo
We share a red car = Compartimos un carro rojo | Compartemos un carro rojo | Comparten un carro rojo | Compartimos una carro roja
Ana and Luis are from Mexico, but they live in Chile = Ana y Luis son de México, pero viven en Chile | Ana y Luis están de México, pero viven en Chile | Ana y Luis son de México, pero vivimos en Chile | Ana y Luis son de México, pero vive en Chile
I drink coffee and eat bread at the bakery = Tomo café y como pan en la panadería | Toma café y come pan en la panadería | Tomo café y como pan en la panadero | Tomo café y como pan a la panadería
The cat is on top of the bed and it doesn't eat = El gato está encima de la cama y no come | El gato es encima de la cama y no come | El gato está encima de la cama y no comes | Hay el gato encima de la cama y no come
You all learn a lot, and the class isn't boring = Aprenden mucho y la clase no es aburrida | Aprendemos mucho y la clase no es aburrida | Aprenden muy y la clase no es aburrida | Aprenden mucho y la clase no es aburrido
We should study, but we watch TV = Debemos estudiar, pero miramos la tele | Debemos estudiar, pero miran la tele | Debemos estudiamos, pero miramos la tele | Deben estudiar, pero miramos la tele
`,
});

// ----- 11. Question words -----
esLevel({
  id: "es-questions",
  english: "Asking questions: what, who, where, when, why, how many",
  spanish: "Las preguntas: qué, quién, dónde, cuándo, por qué, cuántos",
  words: `
// --- the question words ---
what? = ¿qué? | ¿quién? | ¿dónde? | ¿cuándo?
who? (one person) = ¿quién? | ¿quiénes? | ¿qué? | ¿cuál?
who? (more than one) = ¿quiénes? | ¿quién? | ¿cuáles? | ¿cuántos?
where? (location) = ¿dónde? | ¿adónde? | ¿de dónde? | ¿cuándo?
where to? = ¿adónde? | ¿dónde? | ¿de dónde? | ¿cuándo?
where from? = ¿de dónde? | ¿adónde? | ¿dónde? | ¿de quién?
when? = ¿cuándo? | ¿cuánto? | ¿dónde? | ¿cómo?
how? = ¿cómo? | ¿qué? | ¿cuánto? | ¿cuándo?
why? = ¿por qué? | ¿porque? | ¿por quién? | ¿para quién?
because = porque | por qué | porqué | pero
how much? (m.) = ¿cuánto? | ¿cuánta? | ¿cuántos? | ¿cuándo?
how many? (f.) = ¿cuántas? | ¿cuántos? | ¿cuánta? | ¿cuándo?
which one? = ¿cuál? | ¿cuáles? | ¿quién? | ¿cuánto?
which ones? = ¿cuáles? | ¿cuál? | ¿quiénes? | ¿cuántos?
// --- qué and cuál ---
What is it? = ¿Qué es? | ¿Quién es? | ¿Cuál es? | ¿Qué está?
What is a museum? = ¿Qué es un museo? | ¿Cuál es un museo? | ¿Quién es un museo? | ¿Qué es una museo?
What does playa mean? = ¿Qué significa playa? | ¿Qué significan playa? | ¿Cuál significa playa? | ¿Qué significas playa?
What's the problem? = ¿Cuál es el problema? | ¿Qué es el problema? | ¿Cuál es la problema? | ¿Cuáles es el problema? # cuál + es
What is the capital of Peru? = ¿Cuál es la capital de Perú? | ¿Qué es la capital de Perú? | ¿Cuál es el capital de Perú? | ¿Cuáles es la capital de Perú?
What do you (informal) eat? = ¿Qué comes? | ¿Cuál comes? | ¿Qué come? | ¿Quién comes?
What does he need? = ¿Qué necesita? | ¿Qué necesitas? | ¿Cuál necesita? | ¿Qué necesitan?
What do they sell? = ¿Qué venden? | ¿Qué vende? | ¿Cuál venden? | ¿Qué vendemos?
What do you all study? = ¿Qué estudian? | ¿Qué estudiamos? | ¿Cuál estudian? | ¿Qué estudia?
What's in the box? = ¿Qué hay en la caja? | ¿Cuál hay en la caja? | ¿Qué hay en el caja? | ¿Quién hay en la caja?
What color is the car? = ¿De qué color es el carro? | ¿De cuál color es el carro? | ¿De qué color es la carro? | ¿De qué color son el carro?
Which one do you (informal) need? = ¿Cuál necesitas? | ¿Cuáles necesitas? | ¿Cuál necesita? | ¿Quién necesitas?
// --- quién / quiénes ---
Who is she? = ¿Quién es ella? | ¿Quiénes es ella? | ¿Qué es ella? | ¿Quién está ella?
Who are they? = ¿Quiénes son? | ¿Quién son? | ¿Quiénes es? | ¿Qué son?
Who speaks English? = ¿Quién habla inglés? | ¿Quiénes habla inglés? | ¿Quién hablas inglés? | ¿Qué habla inglés?
Who lives here? (several people) = ¿Quiénes viven aquí? | ¿Quién viven aquí? | ¿Quiénes vive aquí? | ¿Quiénes vivimos aquí?
Who cooks at home? = ¿Quién cocina en casa? | ¿Quién cocinas en casa? | ¿Quiénes cocina en casa? | ¿Cuál cocina en casa?
Who is at the door? = ¿Quién está en la puerta? | ¿Quién es en la puerta? | ¿Quiénes está en la puerta? | ¿Qué está en la puerta?
Who are the new students? = ¿Quiénes son los estudiantes nuevos? | ¿Quién son los estudiantes nuevos? | ¿Quiénes son las estudiantes nuevos? | ¿Quiénes están los estudiantes nuevos?
// --- dónde, adónde, de dónde ---
Where do you (informal) work? = ¿Dónde trabajas? | ¿Adónde trabajas? | ¿De dónde trabajas? | ¿Dónde trabaja?
Where is it? (the phone) = ¿Dónde está? | ¿Dónde es? | ¿Dónde hay? | ¿Adónde está?
Where do you (formal) live? = ¿Dónde vive usted? | ¿Adónde vive usted? | ¿Dónde vives usted? | ¿De dónde vive usted?
Where is she from? = ¿De dónde es? | ¿Dónde es? | ¿De dónde está? | ¿Adónde es?
Where are you all from? = ¿De dónde son? | ¿Dónde son? | ¿De dónde están? | ¿Adónde son?
Where do they travel to? = ¿Adónde viajan? | ¿De dónde viajan? | ¿Adónde viajamos? | ¿Adónde viaja?
Where do you (informal) walk to? = ¿Adónde caminas? | ¿De dónde caminas? | ¿Adónde camina? | ¿Cuándo caminas?
// --- cuándo, cómo ---
When do you (informal) study? = ¿Cuándo estudias? | ¿Cuánto estudias? | ¿Cuándo estudia? | ¿Cómo estudias?
When does the train arrive? = ¿Cuándo llega el tren? | ¿Cuándo llegan el tren? | ¿Cuánto llega el tren? | ¿Cuándo el tren llega?
When do you all arrive? = ¿Cuándo llegan? | ¿Cuándo llegamos? | ¿Cuánto llegan? | ¿Cuándo llega?
When is the party? = ¿Cuándo es la fiesta? | ¿Cuándo está la fiesta? | ¿Cuánto es la fiesta? | ¿Dónde es la fiesta?
How is the food? = ¿Cómo está la comida? | ¿Qué está la comida? | ¿Cómo están la comida? | ¿Cuál está la comida?
What is the teacher (f.) like? = ¿Cómo es la maestra? | ¿Cómo está la maestra? | ¿Qué es la maestra? | ¿Cómo es el maestro?
How do you (informal) travel? = ¿Cómo viajas? | ¿Qué viajas? | ¿Cómo viaja? | ¿Cuándo viajas?
Is she Mexican? = ¿Es mexicana? | ¿Está mexicana? | ¿Es mexicano? | ¿Qué es mexicana?
// --- por qué / porque ---
Why do you (informal) study Spanish? = ¿Por qué estudias español? | ¿Porque estudias español? | ¿Por qué estudia español? | ¿Cuál estudias español?
Why don't you (informal) eat? = ¿Por qué no comes? | ¿Porque no comes? | ¿Por qué comes no? | ¿Por qué no come?
Why are you (informal) sad? = ¿Por qué estás triste? | ¿Porque estás triste? | ¿Por qué eres triste? | ¿Por qué está triste?
Because it's easy = Porque es fácil | Por qué es fácil | Porque son fácil | Porque es fáciles
Because the class is boring = Porque la clase es aburrida | Por qué la clase es aburrida | Porque la clase es aburrido | Porque el clase es aburrida
// --- cuánto, cuánta, cuántos, cuántas ---
How many books do you read? (informal) = ¿Cuántos libros lees? | ¿Cuántas libros lees? | ¿Cuánto libros lees? | ¿Cuántos libros lee?
How many languages do you speak? (informal) = ¿Cuántos idiomas hablas? | ¿Cuántas idiomas hablas? | ¿Cuánto idiomas hablas? | ¿Cuántos idiomas habla? # el idioma
How much water do you drink? (informal) = ¿Cuánta agua bebes? | ¿Cuánto agua bebes? | ¿Cuántas agua bebes? | ¿Cuánta agua bebe? # el agua is feminine
How much money do you need? (formal) = ¿Cuánto dinero necesita? | ¿Cuánta dinero necesita? | ¿Cuántos dinero necesita? | ¿Cuánto dinero necesitas?
How much fruit do you eat? (informal) = ¿Cuánta fruta comes? | ¿Cuánto fruta comes? | ¿Cuántas fruta comes? | ¿Cuánta fruta come?
How many people are there? = ¿Cuántas personas hay? | ¿Cuántos personas hay? | ¿Cuánta personas hay? | ¿Cuántas personas son?
How much is it? = ¿Cuánto es? | ¿Cuánta es? | ¿Cuándo es? | ¿Cuántos es?
`,
  b: `
Where do you (informal) live? I live near the park = ¿Dónde vives? Vivo cerca del parque | ¿Adónde vives? Vivo cerca del parque | ¿Dónde vives? Vive cerca del parque | ¿Dónde vives? Vivo cerca de el parque
Why are you all here? Because there's a party = ¿Por qué están aquí? Porque hay una fiesta | ¿Porque están aquí? Por qué hay una fiesta | ¿Por qué son aquí? Porque hay una fiesta | ¿Por qué están aquí? Porque está una fiesta
How many students are there in the library? = ¿Cuántos estudiantes hay en la biblioteca? | ¿Cuántos estudiantes hay en la librería? | ¿Cuánto estudiantes hay en la biblioteca? | ¿Cuántas estudiantes hay en la biblioteca?
Who is the tall boy next to the door? = ¿Quién es el chico alto al lado de la puerta? | ¿Quién está el chico alto al lado de la puerta? | ¿Quiénes es el chico alto al lado de la puerta? | ¿Quién es el chico alta al lado de la puerta?
What do you (informal) need? I need a new backpack = ¿Qué necesitas? Necesito una mochila nueva | ¿Cuál necesitas? Necesito una mochila nueva | ¿Qué necesitas? Necesitas una mochila nueva | ¿Qué necesitas? Necesito un mochila nuevo
When do they arrive? They arrive late = ¿Cuándo llegan? Llegan tarde | ¿Cuánto llegan? Llegan tarde | ¿Cuándo llegan? Llegamos tarde | ¿Cuándo llega? Llegan tarde
What is the teacher (m.) like? He is very nice = ¿Cómo es el maestro? Es muy simpático | ¿Cómo está el maestro? Está muy simpático | ¿Qué es el maestro? Es muy simpático | ¿Cómo es el maestro? Es muy simpática
How is Grandma? She's sick and tired = ¿Cómo está la abuela? Está enferma y cansada | ¿Cómo es la abuela? Es enferma y cansada | ¿Cómo está la abuela? Está enfermo y cansado | ¿Qué está la abuela? Está enferma y cansada
Where are you all from, and where do you live? = ¿De dónde son y dónde viven? | ¿Dónde son y de dónde viven? | ¿De dónde están y dónde viven? | ¿De dónde son y adónde viven?
How much water do the kids drink? = ¿Cuánta agua beben los niños? | ¿Cuánto agua beben los niños? | ¿Cuánta agua bebe los niños? | ¿Cuántas agua beben los niños?
What's the problem? The computer doesn't work = ¿Cuál es el problema? La computadora no funciona | ¿Qué es el problema? La computadora no funciona | ¿Cuál es el problema? La computadora funciona no | ¿Cuál es la problema? La computadora no funciona
Which one is the new bank? The big one = ¿Cuál es el banco nuevo? El grande | ¿Qué es el banco nuevo? El grande | ¿Cuáles es el banco nuevo? El grande | ¿Cuál es el banco nuevo? La grande
Who sings and who dances? = ¿Quién canta y quién baila? | ¿Quién cantas y quién bailas? | ¿Qué canta y qué baila? | ¿Quiénes canta y quiénes baila?
How many books are there on top of the table? = ¿Cuántos libros hay encima de la mesa? | ¿Cuántas libros hay encima de la mesa? | ¿Cuántos libros hay debajo de la mesa? | ¿Cuánto libros hay encima de la mesa?
Why don't you (informal) study? Because I'm bored = ¿Por qué no estudias? Porque estoy aburrido | ¿Porque no estudias? Por qué estoy aburrido | ¿Por qué no estudias? Porque soy aburrido | ¿Por qué no estudia? Porque estoy aburrido || ¿Por qué no estudias? Porque estoy aburrida | ¿Porque no estudias? Por qué estoy aburrida | ¿Por qué no estudias? Porque soy aburrida | ¿Por qué no estudia? Porque estoy aburrida
`,
});

// ----- 12. tener -----
esLevel({
  id: "es-tener",
  english: "tener: family, age, and how you feel (hungry, cold…)",
  spanish: "Tener: la familia, la edad y tener hambre, frío…",
  words: `
// --- tener: the forms ---
I have = tengo | tiene | tienes | tenemos # tener
you (informal) have = tienes | tiene | tengo | tienen # tener
he / she has = tiene | tienes | tengo | tienen # tener
we have = tenemos | tienemos | tienen | tengo # tener
they have = tienen | tenemos | tiene | tienes # tener
// --- the family ---
the mother = la madre | el padre | la madrina | el madre
the father = el padre | la madre | el pariente | los padres
the relatives = los parientes | los padres | los primos | los pariente
the brother = el hermano | la hermana | el hermoso | los hermanos
the sister = la hermana | el hermano | la hermosa | las hermanas
the siblings (brothers and sisters) = los hermanos | las hermanas | el hermano | los hermanas
the son = el hijo | la hija | el hilo | los hijos
the daughter = la hija | el hijo | la hoja | las hijas
the grandparents = los abuelos | las abuelas | el abuelo | los abuelas
the uncle = el tío | la tía | los tíos | el tía
the aunt = la tía | el tío | las tías | la tío
the cousin (m.) = el primo | la prima | el primero | los primos
the cousin (f.) = la prima | el primo | la primera | las primas
the husband = el esposo | la esposa | el espejo | los esposos
the wife = la esposa | el esposo | la esposo | las esposas
the pet = la mascota | el mascota | la máscara | las mascotas
the family = la familia | el familia | la famosa | las familias
// --- tener + feeling ---
to be hungry = tener hambre | estar hambre | ser hambre | tener hombre
to be thirsty = tener sed | estar sed | ser sed | tener sede
to be cold (a person) = tener frío | estar frío | ser frío | tener fría
to be hot (a person) = tener calor | estar calor | ser calor | tener color
to be sleepy = tener sueño | estar sueño | ser sueño | tener sueños
to be afraid = tener miedo | estar miedo | ser miedo | tener medio
to be right = tener razón | estar razón | ser razón | tener razones
to be in a hurry = tener prisa | estar prisa | ser prisa | tener prima
to be lucky = tener suerte | estar suerte | ser suerte | tener sueño
to have to (do something) = tener que | tener de | tener a | tener para
// --- family and age ---
I have a sister = Tengo una hermana | Tengo un hermana | Tiene una hermana | Tengo una hermano
Do you (informal) have brothers and sisters? = ¿Tienes hermanos? | ¿Tiene hermanos? | ¿Tienes parientes? | ¿Tienes primos?
He has two daughters = Tiene dos hijas | Tiene dos hijos | Tengo dos hijas | Tiene dos hija
We have three cousins = Tenemos tres primos | Tienemos tres primos | Tienen tres primos | Tenemos tres primeros
They have a big family = Tienen una familia grande | Tienen un familia grande | Tenemos una familia grande | Tienen una familia grandes
The aunt has two sons = La tía tiene dos hijos | La tía tiene dos hijas | El tío tiene dos hijos | La tía tienen dos hijos
Ana has a cat and a dog = Ana tiene un gato y un perro | Ana tienes un gato y un perro | Ana tiene una gato y un perro | Ana tienen un gato y un perro
We have a new pet = Tenemos una mascota nueva | Tenemos un mascota nuevo | Tenemos una mascota nuevo | Tienen una mascota nueva
Do you all have pets? = ¿Tienen mascotas? | ¿Tenemos mascotas? | ¿Tienes mascotas? | ¿Tiene mascotas?
How many cousins do you (informal) have? = ¿Cuántos primos tienes? | ¿Cuántas primos tienes? | ¿Cuánto primos tienes? | ¿Cuántos primos tiene?
How old are you? (informal) = ¿Cuántos años tienes? | ¿Cuántos años eres? | ¿Cuántos años estás? | ¿Cuántas años tienes?
I'm fifteen years old = Tengo quince años | Soy quince años | Estoy quince años | Tengo quince año
She is twelve = Tiene doce años | Es doce años | Tiene dos años | Tienes doce años
The baby is two years old = El bebé tiene dos años | El bebé es dos años | El bebé está dos años | El bebé tiene doce años
Do you (formal) have a pencil? = ¿Tiene usted un lápiz? | ¿Tienes usted un lápiz? | ¿Tiene usted una lápiz? | ¿Tienen usted un lápiz?
I don't have a phone = No tengo celular | Tengo no celular | No tiene celular | No tienes celular
Who has the keys? = ¿Quién tiene las llaves? | ¿Quién tienes las llaves? | ¿Quiénes tiene las llaves? | ¿Qué tiene las llaves?
Luis has a lot of homework = Luis tiene mucha tarea | Luis tiene mucho tarea | Luis tienes mucha tarea | Luis tiene muchas tarea
// --- hungry, cold, afraid ---
I'm hungry = Tengo hambre | Estoy hambre | Soy hambre | Tengo hombre
I'm very hungry = Tengo mucha hambre | Tengo mucho hambre | Tengo muy hambre | Estoy muy hambre # el hambre is feminine
Are you thirsty? (informal) = ¿Tienes sed? | ¿Estás sed? | ¿Eres sed? | ¿Tiene sed?
We're very cold = Tenemos mucho frío | Estamos mucho frío | Tenemos muy frío | Tenemos mucha frío
They feel hot = Tienen calor | Están calor | Son calor | Tiene calor
She feels cold = Tiene frío | Es fría | Está fría | Tienes frío
The soup is cold = La sopa está fría | La sopa tiene frío | La sopa es fría | La sopa está frío
The baby is sleepy = El bebé tiene sueño | El bebé está sueño | El bebé es sueño | El bebé tienes sueño
The dog is afraid = El perro tiene miedo | El perro está miedo | El perro es miedo | El perro tiene medio
You're right (informal) = Tienes razón | Estás razón | Eres razón | Tiene razón
I'm in a hurry = Tengo prisa | Estoy prisa | Soy prisa | Tengo prima
// --- tener que ---
I have to study = Tengo que estudiar | Tengo estudiar | Tengo de estudiar | Tengo que estudio
You (informal) have to eat = Tienes que comer | Tienes comer | Tienes que comes | Tiene que comer
We have to work tomorrow = Tenemos que trabajar mañana | Tenemos trabajar mañana | Tienen que trabajar mañana | Tenemos que trabajamos mañana
She has to clean the kitchen = Tiene que limpiar la cocina | Tiene limpiar la cocina | Tiene que limpia la cocina | Tengo que limpiar la cocina
They don't have to run = No tienen que correr | Tienen que no correr | No tienen correr | No tiene que correr
`,
  b: `
I have two brothers, and they are very tall = Tengo dos hermanos y son muy altos | Tengo dos hermanas y son muy altas | Tiene dos hermanos y son muy altos | Tengo dos hermanos y son muy altas
Do you (informal) have a sister? Where does she live? = ¿Tienes una hermana? ¿Dónde vive? | ¿Tienes una hermana? ¿Adónde vive? | ¿Tiene una hermana? ¿Dónde vive? | ¿Tienes un hermana? ¿Dónde vive?
Grandpa is sick, and he has to rest = El abuelo está enfermo y tiene que descansar | El abuelo es enfermo y tiene que descansar | El abuelo está enfermo y tiene descansar | El abuelo está enfermo y tienen que descansar
We're hungry. Is there a restaurant near here? = Tenemos hambre. ¿Hay un restaurante cerca de aquí? | Estamos hambre. ¿Hay un restaurante cerca de aquí? | Tenemos hambre. ¿Está un restaurante cerca de aquí? | Tienen hambre. ¿Hay un restaurante cerca de aquí?
How old is the cousin (f.)? She's twenty = ¿Cuántos años tiene la prima? Tiene veinte años | ¿Cuántos años es la prima? Es veinte años | ¿Cuántas años tiene la prima? Tiene veinte años | ¿Cuántos años tiene el primo? Tiene veinte años
I'm thirsty and I drink a lot of water = Tengo sed y bebo mucha agua | Estoy sed y bebo mucha agua | Tengo sed y bebo mucho agua | Tengo sed y bebe mucha agua
They have to study because they have a test = Tienen que estudiar porque tienen un examen | Tienen estudiar porque tienen un examen | Tienen que estudiar por qué tienen un examen | Tienen que estudiar porque tienen una examen
You're right (informal), the movie is boring = Tienes razón, la película es aburrida | Eres razón, la película es aburrida | Tienes razón, la película es aburrido | Tiene razón, la película es aburrida
The kids feel cold, and the water is cold too = Los niños tienen frío y el agua está fría también | Los niños están fríos y el agua tiene frío también | Los niños tienen frío y el agua está frío también | Los niños tiene frío y el agua está fría también
We have a small dog that eats a lot = Tenemos un perro pequeño que come mucho | Tienemos un perro pequeño que come mucho | Tenemos un perro pequeña que come mucho | Tenemos un perro pequeño que comen mucho
Sofía has a cousin (m.) who lives in Mexico = Sofía tiene un primo que vive en México | Sofía tiene una primo que vive en México | Sofía tienes un primo que vive en México | Sofía tiene un primo que vives en México
I'm in a hurry; I have to take the bus = Tengo prisa, tengo que tomar el autobús | Estoy prisa, tengo que tomar el autobús | Tengo prisa, tengo tomar el autobús | Tengo prisa, tengo que tomo el autobús
Why are you (informal) afraid? Because there's a big dog = ¿Por qué tienes miedo? Porque hay un perro grande | ¿Por qué estás miedo? Porque hay un perro grande | ¿Porque tienes miedo? Por qué hay un perro grande | ¿Por qué tienes miedo? Porque está un perro grande
The aunt and uncle have three kids and they live in Lima = Los tíos tienen tres hijos y viven en Lima | Los tíos tienen tres hijos y vivimos en Lima | Los tíos tiene tres hijos y viven en Lima | Las tías tienen tres hijos y viven en Lima
We have to clean the house, but we are very tired = Tenemos que limpiar la casa, pero estamos muy cansados | Tenemos limpiar la casa, pero estamos muy cansados | Tenemos que limpiar la casa, pero somos muy cansados | Tenemos que limpiar la casa, pero tenemos muy cansados || Tenemos que limpiar la casa, pero estamos muy cansadas | Tenemos limpiar la casa, pero estamos muy cansadas | Tenemos que limpiar la casa, pero somos muy cansadas | Tenemos que limpiar la casa, pero tenemos muy cansadas
`,
});

// ----- 13. Possessives and demonstratives -----
esLevel({
  id: "es-possessives",
  english: "My, your, his, our + this, that (mi, tu, su, nuestro, este, ese)",
  spanish: "Posesivos y demostrativos (mi, tu, su, nuestro, este, ese)",
  words: `
// --- my, your, his, her, our, their ---
my book = mi libro | mis libro | mi libros | tu libro
my books = mis libros | mi libros | mis libro | tus libros
my sister = mi hermana | mis hermana | mi hermano | tu hermana
my phone = mi celular | mis celular | mi celulares | tu celular
your (informal) dog = tu perro | tú perro | su perro | tus perro
your (informal) shoes = tus zapatos | tu zapatos | sus zapatos | tus zapato
your (informal) brothers = tus hermanos | tu hermanos | sus hermanos | tus hermanas
his house = su casa | sus casa | tu casa | mi casa
her backpack = su mochila | sus mochila | su mochilas | tu mochila
her cats = sus gatos | su gatos | tus gatos | sus gato
your (formal) car = su carro | tu carro | sus carro | mi carro
their parents = sus padres | su padres | sus padre | nuestros padres
their teacher (f.) = su maestra | sus maestra | su maestro | nuestra maestra
our house = nuestra casa | nuestro casa | nuestras casa | su casa
our school = nuestra escuela | nuestro escuela | nuestras escuela | mi escuela
our dog = nuestro perro | nuestra perro | nuestros perro | su perro
our friends = nuestros amigos | nuestras amigos | nuestro amigos | sus amigos
our cousins (f.) = nuestras primas | nuestros primas | nuestra primas | sus primas
our problem = nuestro problema | nuestra problema | nuestros problema | su problema
// --- de: whose? ---
my dad's car = el carro de mi papá | la carro de mi papá | mi papá carro | el carro a mi papá
Ana's dog = el perro de Ana | la perro de Ana | Ana perro | el perro a Ana
my mom's phone = el celular de mi mamá | la celular de mi mamá | mi mamá celular | el celular a mi mamá
Luis's sisters = las hermanas de Luis | los hermanas de Luis | Luis hermanas | las hermanas a Luis
the teacher's (m.) book = el libro del maestro | el libro de el maestro | el libro al maestro | la libro del maestro
the girl's ball = la pelota de la niña | la pelota del niña | el pelota de la niña | la pelota a la niña
my friends' house = la casa de mis amigos | la casa de mi amigos | mis amigos casa | la casa a mis amigos
Whose is it? = ¿De quién es? | ¿Quién es? | ¿De qué es? | ¿Quién es de?
// --- this, that, these, those ---
this book = este libro | esta libro | ese libro | esto libro
this house = esta casa | este casa | esa casa | esto casa
this day = este día | esta día | ese día | esto día
this hand = esta mano | este mano | esa mano | esto mano
these shoes = estos zapatos | estas zapatos | esos zapatos | este zapatos
these problems = estos problemas | estas problemas | esos problemas | este problemas
that dog = ese perro | esa perro | este perro | eso perro
that window = esa ventana | ese ventana | esta ventana | eso ventana
those cookies = esas galletas | esos galletas | estas galletas | esa galletas
those boys = esos chicos | esas chicos | estos chicos | ese chicos
this (thing) = esto | eso | estos | esas # neuter: an idea or unknown thing
that (thing) = eso | esto | esos | estas # neuter: an idea or unknown thing
// --- sentences ---
What is this? = ¿Qué es esto? | ¿Qué es este? | ¿Qué es eso? | ¿Qué esto es?
That's true = Eso es verdad | Esto es verdad | Ese es verdad | Eso está verdad
This is my room = Este es mi cuarto | Esta es mi cuarto | Este es mis cuarto | Este está mi cuarto
This is my sister = Esta es mi hermana | Este es mi hermana | Esta es mis hermana | Esta está mi hermana
These are my friends = Estos son mis amigos | Estas son mis amigos | Estos son mi amigos | Estos están mis amigos
These are your keys (informal) = Estas son tus llaves | Estos son tus llaves | Estas son tu llaves | Estas son sus llaves
Those girls are my cousins = Esas chicas son mis primas | Esos chicas son mis primas | Esas chicas son mis primos | Esas chicas son mi primas
My cat is black = Mi gato es negro | Mis gato es negro | Mi gato es negra | Mi gato son negro
Your house is very big (informal) = Tu casa es muy grande | Tú casa es muy grande | Tus casa es muy grande | Tu casa es muy grandes
Her brothers are tall = Sus hermanos son altos | Su hermanos son altos | Sus hermanos son altas | Sus hermanos es altos
Our teacher (f.) is very nice = Nuestra maestra es muy simpática | Nuestro maestra es muy simpática | Nuestra maestra es muy simpático | Nuestras maestra es muy simpática
Our classes are difficult = Nuestras clases son difíciles | Nuestros clases son difíciles | Nuestras clases son difícil | Nuestra clases son difíciles
Where are my keys? = ¿Dónde están mis llaves? | ¿Dónde está mis llaves? | ¿Dónde están mi llaves? | ¿Dónde son mis llaves?
What's your name? (informal) = ¿Cuál es tu nombre? | ¿Cuál es tú nombre? | ¿Cuál es su nombre? | ¿Qué es tu nombre?
What's your address? (formal) = ¿Cuál es su dirección? | ¿Cuál es tu dirección? | ¿Qué es su dirección? | ¿Cuál es sus dirección?
Do you have your phone? (informal) = ¿Tienes tu celular? | ¿Tienes tú celular? | ¿Tienes su celular? | ¿Tiene tu celular?
Is that your bag? (formal) = ¿Es esa su bolsa? | ¿Es ese su bolsa? | ¿Es esa tu bolsa? | ¿Es esa sus bolsa?
Whose backpack is this? = ¿De quién es esta mochila? | ¿Quién es esta mochila? | ¿De quién es este mochila? | ¿De quién es esto mochila?
Whose shoes are these? = ¿De quién son estos zapatos? | ¿De quién es estos zapatos? | ¿Quién son estos zapatos? | ¿De quién son estas zapatos?
That car is my uncle's = Ese carro es de mi tío | Esa carro es de mi tío | Ese carro es mi tío | Ese carro está de mi tío
This pizza is delicious = Esta pizza está deliciosa | Este pizza está deliciosa | Esta pizza está delicioso | Esto pizza está deliciosa
These cookies are for you (informal) = Estas galletas son para ti | Estos galletas son para ti | Estas galletas son para tú | Estas galletas es para ti
I need that book = Necesito ese libro | Necesito esa libro | Necesito eso libro | Necesitas ese libro # necesitar
I don't understand this = No comprendo esto | No comprendo este | No comprendo eso | No comprende esto # comprender
That's not my problem = Eso no es mi problema | Esa no es mi problema | Eso no es mis problema | Eso no está mi problema
We have our tickets = Tenemos nuestros boletos | Tenemos nuestras boletos | Tenemos sus boletos | Tienen nuestros boletos
They live with their grandparents = Viven con sus abuelos | Viven con su abuelos | Viven con nuestros abuelos | Vive con sus abuelos
My parents' house is near the park = La casa de mis padres está cerca del parque | La casa de mis padres es cerca del parque | La casa de mi padres está cerca del parque | La casa de mis padres está cerca de el parque
We eat at our grandmother's house = Comemos en la casa de nuestra abuela | Comemos en la casa de nuestro abuela | Comemos en la casa de su abuela | Comen en la casa de nuestra abuela
`,
  b: `
My sister is fifteen years old = Mi hermana tiene quince años | Mi hermana es quince años | Mis hermana tiene quince años | Mi hermana tiene quince año
Our house has three bedrooms = Nuestra casa tiene tres cuartos | Nuestro casa tiene tres cuartos | Nuestra casa tienen tres cuartos | Nuestra casa hay tres cuartos
Where does your cousin (f.) live? (informal) = ¿Dónde vive tu prima? | ¿Dónde vives tu prima? | ¿Dónde vive tú prima? | ¿Adónde vive tu prima?
This restaurant is next to our school = Este restaurante está al lado de nuestra escuela | Este restaurante es al lado de nuestra escuela | Esta restaurante está al lado de nuestra escuela | Este restaurante está al lado de nuestro escuela
My friends speak English and Spanish = Mis amigos hablan inglés y español | Mi amigos hablan inglés y español | Mis amigos habla inglés y español | Mis amigos hablamos inglés y español
That girl is my brother's friend = Esa chica es la amiga de mi hermano | Ese chica es la amiga de mi hermano | Esa chica es el amigo de mi hermano | Esa chica es la amiga a mi hermano
My dad's car is red and very old = El carro de mi papá es rojo y muy viejo | El carro de mi papá es roja y muy vieja | La carro de mi papá es rojo y muy viejo | El carro de mi papá está rojo y muy viejo
Why are your parents angry? (informal) = ¿Por qué están enojados tus padres? | ¿Por qué son enojados tus padres? | ¿Por qué están enojados tu padres? | ¿Porque están enojados tus padres?
We have to clean our room = Tenemos que limpiar nuestro cuarto | Tenemos limpiar nuestro cuarto | Tenemos que limpiar nuestra cuarto | Tienen que limpiar nuestro cuarto
How many students are there in your class? (informal) = ¿Cuántos estudiantes hay en tu clase? | ¿Cuánto estudiantes hay en tu clase? | ¿Cuántos estudiantes son en tu clase? | ¿Cuántos estudiantes hay en tú clase?
I read my brother's books = Leo los libros de mi hermano | Leo los libros a mi hermano | Leo las libros de mi hermano | Lee los libros de mi hermano
Our grandparents live far from the city = Nuestros abuelos viven lejos de la ciudad | Nuestras abuelos viven lejos de la ciudad | Nuestros abuelos viven lejos del ciudad | Nuestros abuelos vivimos lejos de la ciudad
Is this sandwich for me? = ¿Este sándwich es para mí? | ¿Esta sándwich es para mí? | ¿Este sándwich es para me? | ¿Este sándwich está para mí?
Those dogs are always hungry = Esos perros siempre tienen hambre | Esas perros siempre tienen hambre | Esos perros siempre son hambre | Esos perros siempre están hambre
`,
});

// ----- 14. ir and irregular "yo" verbs -----
esLevel({
  id: "es-ir-irregular",
  english: "Going: ir, ir a + verb, and irregular \"I\" forms (hago, salgo, sé)",
  spanish: "Ir, ir a + infinitivo y verbos irregulares en \"yo\" (hago, salgo, sé)",
  words: `
// --- ir: to go ---
I go = voy | va | vas | soy # ir
you (informal) go = vas | va | vamos | van # ir
he goes = va | van | vas | voy # ir
we go = vamos | van | vemos | va # ir
they go = van | vamos | va | ven # ir
you all go = van | vamos | vas | va # ir
to the movies = al cine | a el cine | del cine | en el cine
to the beach = a la playa | al playa | a el playa | en la playa
to the park = al parque | a el parque | a la parque | del parque
I go to school = Voy a la escuela | Voy al escuela | Voy en la escuela | Va a la escuela
They go to the beach = Van a la playa | Van al playa | Vamos a la playa | Va a la playa
My parents go to the market = Mis padres van al mercado | Mis padres va al mercado | Mis padres van a el mercado | Mis padres vamos al mercado
Where are you going? (informal) = ¿Adónde vas? | ¿Adónde va? | ¿De dónde vas? | ¿Adónde eres?
// --- ir a + infinitive: the near future ---
I'm going to eat = Voy a comer | Voy comer | Va a comer | Voy a como
You're going to win (informal) = Vas a ganar | Vas ganar | Va a ganar | Vas a ganas
She's going to study = Va a estudiar | Va estudiar | Vas a estudiar | Va a estudia
We're going to travel = Vamos a viajar | Vamos viajar | Van a viajar | Vamos a viajamos
They're going to dance = Van a bailar | Van bailar | Vamos a bailar | Van a bailan
I'm not going to sing = No voy a cantar | No voy cantar | No va a cantar | No voy a canto
It's going to be fun = Va a ser divertido | Va ser divertido | Van a ser divertido | Va a es divertido
// --- irregular "yo" forms ---
I do / I make = hago | hace | haces | hacemos # hacer
I put = pongo | pone | pono | pones # poner
I go out / I leave = salgo | sale | salo | sales # salir
I bring = traigo | trae | trago | traes # traer
I come = vengo | viene | veno | vienes # venir
I say / I tell = digo | dice | dico | dices # decir
I know (a fact) = sé | se | sabo | sabe # saber
I know (a person or place) = conozco | conoce | conosco | conozo # conocer
I give = doy | da | do | das # dar
I see = veo | ve | vo | ves # ver
// --- the other persons ---
you (informal) do = haces | hace | hago | hacen # hacer
we do = hacemos | hacimos | hacen | hago # hacer
she goes out = sale | sala | salgo | salen # salir
we go out = salimos | salemos | salen | salgo # salir
she brings = trae | trai | traigo | traen # traer
he says = dice | dece | dicen | digo # decir
they say = dicen | decen | dice | decimos # decir
we come = venimos | vienemos | vienen | vengo # venir
you all come = vienen | venen | vienes | venimos # venir
// --- sentences ---
I do my homework = Hago mi tarea | Hace mi tarea | Hago mis tarea | Haga mi tarea # hacer
I put the book on the table = Pongo el libro en la mesa | Pone el libro en la mesa | Pongo la libro en la mesa | Pono el libro en la mesa # poner
I go out with my friends = Salgo con mis amigos | Salo con mis amigos | Sale con mis amigos | Salgo con mi amigos # salir
I bring the drinks = Traigo las bebidas | Trae las bebidas | Traigo los bebidas | Trago las bebidas # traer
I come with my brother = Vengo con mi hermano | Viene con mi hermano | Veno con mi hermano | Vengo con mis hermano # venir
I always tell the truth = Siempre digo la verdad | Siempre dice la verdad | Siempre digo el verdad | Siempre dico la verdad # decir
I don't know = No sé | No se | No sabo | No conozco # saber
I know the answer = Sé la respuesta | Sabe la respuesta | Sabo la respuesta | Sé el respuesta # saber
I know this city = Conozco esta ciudad | Sé esta ciudad | Conoce esta ciudad | Conozco este ciudad # conocer
I give my opinion = Doy mi opinión | Da mi opinión | Do mi opinión | Doy mis opinión # dar
I watch TV = Veo la tele | Ve la tele | Vo la tele | Veo el tele # ver
What do you do on weekends? (informal) = ¿Qué haces los fines de semana? | ¿Qué hace los fines de semana? | ¿Qué hago los fines de semana? | ¿Qué haces las fines de semana?
She leaves the house early = Sale de la casa temprano | Sale la casa temprano | Salgo de la casa temprano | Sala de la casa temprano # salir
They come from school = Vienen de la escuela | Venen de la escuela | Vienen del escuela | Viene de la escuela # venir
What does he say? = ¿Qué dice? | ¿Qué dece? | ¿Qué digo? | ¿Qué dicen? # decir
We make a cake = Hacemos un pastel | Hacimos un pastel | Hacen un pastel | Hacemos una pastel # hacer
Are you coming? (informal) = ¿Vienes? | ¿Viene? | ¿Venes? | ¿Vengo? # venir
Are you all coming with us? = ¿Vienen con nosotros? | ¿Venen con nosotros? | ¿Vienes con nosotros? | ¿Venimos con nosotros? # venir
What are you going to do? (informal) = ¿Qué vas a hacer? | ¿Qué vas hacer? | ¿Qué va a hacer? | ¿Qué vas a haces?
I'm going to go out tonight = Voy a salir esta noche | Voy salir esta noche | Voy a salgo esta noche | Va a salir esta noche
We're going to watch a movie = Vamos a ver una película | Vamos ver una película | Vamos a vemos una película | Van a ver una película
Are you going to bring your guitar? (informal) = ¿Vas a traer tu guitarra? | ¿Vas traer tu guitarra? | ¿Vas a traes tu guitarra? | ¿Va a traer tu guitarra?
He's going to tell the truth = Va a decir la verdad | Va decir la verdad | Va a dice la verdad | Van a decir la verdad
`,
  b: `
My brother and I go to the park after school = Mi hermano y yo vamos al parque después de la escuela | Mi hermano y yo van al parque después de la escuela | Mi hermano y yo vamos a el parque después de la escuela | Mi hermano y yo voy al parque después de la escuela
I'm going to eat at my grandmother's house = Voy a comer en la casa de mi abuela | Voy comer en la casa de mi abuela | Voy a comer en la casa a mi abuela | Voy a como en la casa de mi abuela
I don't know where the bank is = No sé dónde está el banco | No sé dónde es el banco | No sabo dónde está el banco | No conozco dónde está el banco
Are you going to come to my party? (informal) = ¿Vas a venir a mi fiesta? | ¿Vas venir a mi fiesta? | ¿Vas a vienes a mi fiesta? | ¿Va a venir a mi fiesta?
I'm very tired, I'm going to go home = Estoy muy cansado, voy a ir a casa | Soy muy cansado, voy a ir a casa | Estoy muy cansado, voy ir a casa | Estoy muy cansado, va a ir a casa || Estoy muy cansada, voy a ir a casa | Soy muy cansada, voy a ir a casa | Estoy muy cansada, voy ir a casa | Estoy muy cansada, va a ir a casa
When do you go out with your friends? (informal) = ¿Cuándo sales con tus amigos? | ¿Cuándo salgo con tus amigos? | ¿Cuándo sales con tu amigos? | ¿Cuándo sale con tus amigos?
I know a very good restaurant near here = Conozco un restaurante muy bueno cerca de aquí | Sé un restaurante muy bueno cerca de aquí | Conozco una restaurante muy buena cerca de aquí | Conozco un restaurante muy bueno cerca aquí
We have to do our homework first = Tenemos que hacer nuestra tarea primero | Tenemos hacer nuestra tarea primero | Tenemos que hacemos nuestra tarea primero | Tienen que hacer nuestra tarea primero
My friends come to my house every weekend = Mis amigos vienen a mi casa todos los fines de semana | Mis amigos venen a mi casa todos los fines de semana | Mis amigos viene a mi casa todos los fines de semana | Mis amigos vienen al mi casa todos los fines de semana
Who is going to bring the drinks? = ¿Quién va a traer las bebidas? | ¿Quién van a traer las bebidas? | ¿Quién va traer las bebidas? | ¿Quién va a trae las bebidas?
From my window I see the mountains = Desde mi ventana veo las montañas | Desde mi ventana vo las montañas | Desde mi ventana ve las montañas | Desde mi ventana veo los montañas
The train leaves from the station = El tren sale de la estación | El tren sala de la estación | El tren sale del estación | El tren salgo de la estación
What are you all going to do this weekend? = ¿Qué van a hacer este fin de semana? | ¿Qué van hacer este fin de semana? | ¿Qué vamos a hacer este fin de semana? | ¿Qué van a hacen este fin de semana?
I put my keys in my backpack = Pongo mis llaves en mi mochila | Pono mis llaves en mi mochila | Pongo mi llaves en mi mochila | Pone mis llaves en mi mochila
`,
});

// ----- 15. Stem-changing verbs -----
esLevel({
  id: "es-stem-change",
  english: "Stem-changing verbs (quiero, puedo, pido, juego)",
  spanish: "Verbos con cambio de raíz (quiero, puedo, pido, juego)",
  words: `
// --- e > ie ---
I want = quiero | quero | quiere | queremos # querer
we want = queremos | quieremos | quieren | quiero # querer
you (informal) think = piensas | pensas | piensa | pienso # pensar
I start = empiezo | empezo | empieza | empiezas # empezar
she prefers = prefiere | prefere | prefieres | preferimos # preferir
I understand = entiendo | entendo | entiende | entendemos # entender
they close = cierran | cerran | cierra | cerramos # cerrar
we close = cerramos | cierramos | cierran | cierro # cerrar
// --- o > ue ---
I can = puedo | podo | puede | podemos # poder
we can = podemos | puedemos | pueden | puedo # poder
I sleep = duermo | dormo | duerme | dormimos # dormir
you all sleep = duermen | dormen | duermes | dormimos # dormir
he comes back = vuelve | volve | vuelvo | vuelven # volver
I find = encuentro | encontro | encuentra | encontramos # encontrar
it costs = cuesta | costa | cuestan | cuesto # costar
they cost = cuestan | costan | cuesta | cuestamos # costar
I have lunch = almuerzo | almorzo | almuerza | almorzamos # almorzar
we have lunch = almorzamos | almuerzamos | almuerzan | almuerzo # almorzar
// --- e > i ---
I ask for / I order = pido | pide | piden | pedimos # pedir
you (informal) repeat = repites | repetes | repite | repito # repetir
they serve = sirven | serven | sirve | servimos # servir
I follow = sigo | sego | sigue | seguimos # seguir
// --- jugar: u > ue ---
I play = juego | jugo | juega | jugamos # jugar
we play = jugamos | juegamos | juegan | juego # jugar
She plays soccer = Juega al fútbol | Jugo al fútbol | Juga al fútbol | Juegan al fútbol # jugar
They play video games = Juegan videojuegos | Jugan videojuegos | Juegamos videojuegos | Juega videojuegos # jugar
// --- sentences ---
I want a new phone = Quiero un celular nuevo | Quero un celular nuevo | Quiere un celular nuevo | Quiero una celular nueva # querer
I want to sleep = Quiero dormir | Quiero duermo | Quiero a dormir | Quero dormir
I don't want to go = No quiero ir | No quero ir | No quiero a ir | No quiere ir
We want to go to the beach = Queremos ir a la playa | Quieremos ir a la playa | Queremos a ir a la playa | Quieren ir a la playa
Do you want to play? (informal) = ¿Quieres jugar? | ¿Quieres juegar? | ¿Quieres a jugar? | ¿Quiere jugar?
Can you come? (informal) = ¿Puedes venir? | ¿Puedes vienes? | ¿Puedes a venir? | ¿Puede venir?
We can't go = No podemos ir | No puedemos ir | No podemos a ir | No pueden ir
They can't sleep = No pueden dormir | No poden dormir | No pueden duermen | No puede dormir
I can swim = Puedo nadar | Podo nadar | Puede nadar | Puedo nado # poder
I don't understand the question = No entiendo la pregunta | No entendo la pregunta | No entiende la pregunta | No entiendo el pregunta # entender
Do you understand? (formal) = ¿Entiende? | ¿Entiendes? | ¿Entende? | ¿Entendemos? # entender
Do you all understand Spanish? = ¿Entienden español? | ¿Entenden español? | ¿Entiendes español? | ¿Entendemos español? # entender
The class starts now = La clase empieza ahora | La clase empeza ahora | La clase empiezan ahora | El clase empieza ahora # empezar
The movie begins = La película empieza | La película empeza | La película empiezan | El película empieza # empezar
I begin my homework = Empiezo mi tarea | Empezo mi tarea | Empieza mi tarea | Empiezo mis tarea # empezar
What do you think? (informal) = ¿Qué piensas? | ¿Qué pensas? | ¿Qué piensa? | ¿Qué pienso? # pensar
I think it's a good idea = Pienso que es una buena idea | Penso que es una buena idea | Piensa que es una buena idea | Pienso que está una buena idea # pensar
I prefer juice = Prefiero jugo | Prefero jugo | Prefiere jugo | Prefiero juego # preferir
Do you all prefer to walk? = ¿Prefieren caminar? | ¿Preferen caminar? | ¿Prefieres caminar? | ¿Prefieren caminan? # preferir
The bank closes early = El banco cierra temprano | El banco cerra temprano | El banco cierran temprano | La banco cierra temprano # cerrar
How much does it cost? = ¿Cuánto cuesta? | ¿Cuánto costa? | ¿Cuánto cuestan? | ¿Cuánta cuesta? # costar
How much do the shoes cost? = ¿Cuánto cuestan los zapatos? | ¿Cuánto cuesta los zapatos? | ¿Cuánto costan los zapatos? | ¿Cuántos cuestan los zapatos? # costar
How much do these tickets cost? = ¿Cuánto cuestan estos boletos? | ¿Cuánto cuesta estos boletos? | ¿Cuánto costan estos boletos? | ¿Cuánto cuestan estas boletos? # costar
I sleep eight hours = Duermo ocho horas | Dormo ocho horas | Duerme ocho horas | Duermo ocho hora # dormir
The baby sleeps a lot = El bebé duerme mucho | El bebé dorme mucho | El bebé duermen mucho | El bebé duermo mucho # dormir
When do you come back? (informal) = ¿Cuándo vuelves? | ¿Cuándo vuelve? | ¿Cuándo vuelvo? | ¿Cuándo volvemos? # volver
We go back home tomorrow = Volvemos a casa mañana | Vuelvemos a casa mañana | Vuelven a casa mañana | Volvemos al casa mañana # volver
I can't find my keys = No encuentro mis llaves | No encontro mis llaves | No encuentra mis llaves | No encuentro mi llaves # encontrar
She finds money in the street = Encuentra dinero en la calle | Encontra dinero en la calle | Encuentro dinero en la calle | Encuentra dinero en el calle # encontrar
We have lunch at school = Almorzamos en la escuela | Almuerzamos en la escuela | Almuerzan en la escuela | Almorzamos en el escuela # almorzar
I order a hamburger = Pido una hamburguesa | Pide una hamburguesa | Pido un hamburguesa | Pedimos una hamburguesa # pedir
My brother always asks for more pizza = Mi hermano siempre pide más pizza | Mi hermano siempre pede más pizza | Mi hermano siempre pido más pizza | Mi hermano siempre piden más pizza # pedir
Can you repeat, please? (formal) = ¿Puede repetir, por favor? | ¿Puedes repetir, por favor? | ¿Puede repite, por favor? | ¿Puede repetir, para favor? # repetir
The teacher (f.) repeats the word = La maestra repite la palabra | La maestra repete la palabra | La maestra repiten la palabra | La maestra repite el palabra # repetir
The waiter serves the food = El mesero sirve la comida | El mesero serve la comida | El mesero sirven la comida | La mesero sirve la comida # servir
We follow the map = Seguimos el mapa | Siguemos el mapa | Siguen el mapa | Seguimos la mapa # seguir
`,
  b: `
I want to go to the movies with my friends = Quiero ir al cine con mis amigos | Quiero ir a el cine con mis amigos | Quero ir al cine con mis amigos | Quiero voy al cine con mis amigos
My sister can't sleep because she's nervous about the exam = Mi hermana no puede dormir porque está nerviosa por el examen | Mi hermana no puede dormir porque es nerviosa por el examen | Mi hermana no puede duerme porque está nerviosa por el examen | Mi hermana no pode dormir porque está nerviosa por el examen
How much does this red jacket cost? = ¿Cuánto cuesta esta chaqueta roja? | ¿Cuánto cuestan esta chaqueta roja? | ¿Cuánto cuesta este chaqueta rojo? | ¿Cuánto costa esta chaqueta roja?
We're going to have lunch at a restaurant downtown = Vamos a almorzar en un restaurante del centro | Vamos almorzar en un restaurante del centro | Vamos a almuerzar en un restaurante del centro | Van a almorzar en un restaurante del centro
I don't understand why you're sad (informal) = No entiendo por qué estás triste | No entiendo porque estás triste | No entendo por qué estás triste | No entiendo por qué eres triste
My brother always wants to play with my phone = Mi hermano siempre quiere jugar con mi celular | Mi hermano siempre quiere juega con mi celular | Mi hermano siempre quiero jugar con mi celular | Mi hermano siempre quiere jugar con mis celular
Do you prefer to watch a movie or play video games? (informal) = ¿Prefieres ver una película o jugar videojuegos? | ¿Preferes ver una película o jugar videojuegos? | ¿Prefieres ves una película o juegas videojuegos? | ¿Prefiere ver una película o jugar videojuegos?
The store closes early, we have to go now = La tienda cierra temprano, tenemos que ir ahora | La tienda cerra temprano, tenemos que ir ahora | La tienda cierran temprano, tenemos que ir ahora | La tienda cierra temprano, tenemos ir ahora
Where can I find a pharmacy? = ¿Dónde puedo encontrar una farmacia? | ¿Dónde podo encontrar una farmacia? | ¿Dónde puedo encuentro una farmacia? | ¿Adónde puedo encontrar una farmacia?
My parents come back from work very tired = Mis padres vuelven del trabajo muy cansados | Mis padres volven del trabajo muy cansados | Mis padres vuelven de el trabajo muy cansados | Mis padres vuelven del trabajo muy cansado
In this restaurant they serve very good tacos = En este restaurante sirven tacos muy buenos | En este restaurante serven tacos muy buenos | En esta restaurante sirven tacos muy buenos | En este restaurante sirven tacos muy buenas
I'm going to order a pizza for everyone = Voy a pedir una pizza para todos | Voy pedir una pizza para todos | Voy a pido una pizza para todos | Voy a pedir un pizza para todos
I think my teacher (m.) is very intelligent = Pienso que mi maestro es muy inteligente | Penso que mi maestro es muy inteligente | Piensa que mi maestro es muy inteligente | Pienso que mi maestro está muy inteligente
They play soccer in the park near my house = Juegan al fútbol en el parque cerca de mi casa | Jugan al fútbol en el parque cerca de mi casa | Juega al fútbol en el parque cerca de mi casa | Juegan al fútbol en la parque cerca de mi casa
`,
});

// ----- 16. Time, dates and weather -----
esLevel({
  id: "es-time-weather",
  english: "Time, dates and weather (¿qué hora es?, hace frío)",
  spanish: "La hora, las fechas y el tiempo (¿qué hora es?, hace frío)",
  words: `
// --- days ---
Monday = lunes | martes | miércoles | domingo
Tuesday = martes | lunes | jueves | marzo
Wednesday = miércoles | martes | viernes | marzo
Thursday = jueves | martes | viernes | junio
Friday = viernes | jueves | sábado | febrero
Saturday = sábado | domingo | viernes | lunes
Sunday = domingo | sábado | lunes | diciembre
on Monday = el lunes | en lunes | a lunes | lunes el
on Saturdays = los sábados | las sábados | en sábados | a sábados
// --- months and seasons ---
January = enero | junio | julio | febrero
March = marzo | mayo | martes | mar
April = abril | agosto | enero | octubre
June = junio | julio | enero | jueves
August = agosto | octubre | abril | otoño
September = septiembre | diciembre | noviembre | siete
November = noviembre | diciembre | septiembre | nueve
spring = la primavera | el verano | el otoño | el primavera
summer = el verano | la verano | la primavera | el invierno
fall / autumn = el otoño | la otoña | el invierno | la primavera
winter = el invierno | la invierna | el verano | el otoño
// --- time words ---
today = hoy | ayer | mañana | ahora
yesterday = ayer | hoy | mañana | anoche
tomorrow = mañana | la mañana | ayer | hoy
the week = la semana | el semana | el mes | el año
the weekend = el fin de semana | la fin de semana | el fin del semana | la semana
// --- numbers 31 to 1000 ---
thirty-one = treinta y uno | trece y uno | trenta y uno | tres y uno
forty = cuarenta | catorce | cuatrocientos | cuarto
fifty = cincuenta | quince | quinientos | cinco
sixty = sesenta | setenta | seiscientos | dieciséis
seventy = setenta | sesenta | setecientos | diecisiete
eighty = ochenta | ochocientos | dieciocho | ocho
ninety = noventa | nueventa | novecientos | diecinueve
one hundred = cien | ciento | cientos | un cien
two hundred = doscientos | dos cientos | dos cien | dosciento
five hundred = quinientos | cincocientos | cinco cientos | cincuenta
nine hundred = novecientos | nuevecientos | noventa | nueve cientos
one thousand = mil | un mil | cien | miles
// --- telling time ---
What time is it? = ¿Qué hora es? | ¿Qué hora son? | ¿Cuál hora es? | ¿Qué hora está?
It's one o'clock = Es la una | Son la una | Es las una | Son las uno
It's two o'clock = Son las dos | Es las dos | Son los dos | Es la dos
It's three thirty = Son las tres y media | Es las tres y media | Son las tres y medio | Son las tres y mitad
It's a quarter past four = Son las cuatro y cuarto | Son las cuatro y cuatro | Es las cuatro y cuarto | Son las cuatro y cuarta
It's ten to eight = Son las ocho menos diez | Son las diez menos ocho | Son las siete menos diez | Es las ocho menos diez
It's noon = Es mediodía | Es medianoche | Son mediodía | Está mediodía
at nine = a las nueve | en las nueve | a la nueve | son las nueve
at eight in the morning = a las ocho de la mañana | a las ocho de la tarde | a la ocho de la mañana | a las ocho de mañana
At what time does the class start? = ¿A qué hora empieza la clase? | ¿Qué hora empieza la clase? | ¿En qué hora empieza la clase? | ¿A qué hora empiezan la clase?
The movie starts at seven = La película empieza a las siete | La película empieza en las siete | La película empieza a la siete | La película empieza son las siete
I have lunch at one = Almuerzo a la una | Almuerzo a las una | Almuerzo en la una | Almuerzo a la uno
// --- dates ---
What day is today? = ¿Qué día es hoy? | ¿Qué día está hoy? | ¿Qué días es hoy? | ¿Qué día es mañana?
Today is Friday = Hoy es viernes | Hoy está viernes | Hoy son viernes | Hoy es jueves
What's today's date? = ¿Cuál es la fecha de hoy? | ¿Cuál es el fecha de hoy? | ¿Qué es la fecha de hoy? | ¿Cuál está la fecha de hoy?
My birthday is October third = Mi cumpleaños es el tres de octubre | Mi cumpleaños es el octubre tres | Mi cumpleaños es el tres del octubre | Mi cumpleaños está el tres de octubre
My grandmother is eighty-one years old = Mi abuela tiene ochenta y un años | Mi abuela tiene ochenta y uno años | Mi abuela es ochenta y un años | Mi abuela tiene ochenta y una años
The book costs two hundred fifty pesos = El libro cuesta doscientos cincuenta pesos | El libro cuesta dos cientos cincuenta pesos | El libro cuesta doscientos cincuenta y pesos | El libro cuestan doscientos cincuenta pesos
// --- weather ---
the rain = la lluvia | el lluvia | la nieve | la llueve
the snow = la nieve | el nieve | la nieva | la lluvia
What's the weather like? = ¿Qué tiempo hace? | ¿Qué tiempo es? | ¿Qué tiempo está? | ¿Cómo tiempo hace?
It's cold = Hace frío | Es frío | Tiene frío | Hace fría
It's hot = Hace calor | Es calor | Tiene calor | Hace caliente
It's sunny = Hace sol | Es sol | Está sol | Hace soleado
It's windy = Hace viento | Es viento | Está viento | Hace ventoso
It's raining = Llueve | Lluvia | Llueven | Lloviendo # llover
It's snowing = Nieva | Nieve | Nievan | Neva # nevar
It's cloudy = Está nublado | Es nublado | Hace nublado | Está nublada
The weather is nice = Hace buen tiempo | Hace bueno tiempo | Es buen tiempo | Hace mal tiempo
It's very cold = Hace mucho frío | Hace muy frío | Es mucho frío | Hace mucha frío
It's thirty degrees = Hace treinta grados | Es treinta grados | Hace treinta grado | Hace trece grados
It rains a lot in April = Llueve mucho en abril | Lluvia mucho en abril | Llueve muy en abril | Llueven mucho en abril
`,
  b: `
On Saturdays I play soccer with my friends = Los sábados juego al fútbol con mis amigos | Los sábados jugo al fútbol con mis amigos | El sábados juego al fútbol con mis amigos | Los sábados juego al fútbol con mi amigos
It's very cold, I'm not going to go out = Hace mucho frío, no voy a salir | Hace muy frío, no voy a salir | Es mucho frío, no voy a salir | Hace mucho frío, no voy a salgo
What time do you all have lunch? = ¿A qué hora almuerzan? | ¿Qué hora almuerzan? | ¿A qué hora almorzan? | ¿A qué hora almuerzas?
My brother's birthday is on July fourth = El cumpleaños de mi hermano es el cuatro de julio | El cumpleaños de mi hermano es el julio cuatro | El cumpleaños de mi hermano está el cuatro de julio | La cumpleaños de mi hermano es el cuatro de julio
When it rains, we watch movies at home = Cuando llueve, vemos películas en casa | Cuando lluvia, vemos películas en casa | Cuando llueve, vamos películas en casa | Cuando llueve, vemos películas a casa
The bus leaves at a quarter past seven = El autobús sale a las siete y cuarto | El autobús sale a las siete y cuatro | El autobús sale en las siete y cuarto | El autobús salgo a las siete y cuarto
In the winter it snows a lot in the mountains = En el invierno nieva mucho en las montañas | En el invierno nieve mucho en las montañas | En la invierno nieva mucho en las montañas | En el invierno nieva muy en las montañas
Tomorrow we're going to the beach because it's going to be sunny = Mañana vamos a la playa porque va a hacer sol | Mañana vamos a la playa porque va a ser sol | Mañana vamos al playa porque va a hacer sol | Mañana vamos a la playa por qué va a hacer sol
This phone costs six hundred dollars = Este celular cuesta seiscientos dólares | Este celular cuesta seis cientos dólares | Este celular cuesta sesenta dólares | Este celular cuestan seiscientos dólares
I can't go out today, I have to study = Hoy no puedo salir, tengo que estudiar | Hoy no podo salir, tengo que estudiar | Hoy no puedo salgo, tengo que estudiar | Hoy no puedo salir, tengo estudiar
My favorite season is autumn = Mi estación favorita es el otoño | Mi estación favorito es el otoño | Mi estación favorita es la otoño | Mi estación favorita está el otoño
On Sundays my family eats at my grandparents' house = Los domingos mi familia come en la casa de mis abuelos | El domingos mi familia come en la casa de mis abuelos | Los domingos mi familia come en la casa a mis abuelos | Los domingos mi familia comemos en la casa de mis abuelos
It's cloudy, but it's not cold = Está nublado, pero no hace frío | Es nublado, pero no hace frío | Hace nublado, pero no hace frío | Está nublado, pero no es frío
Our class starts at eight in the morning = Nuestra clase empieza a las ocho de la mañana | Nuestra clase empieza a la ocho de la mañana | Nuestra clase empieza a las ocho de la tarde | Nuestro clase empieza a las ocho de la mañana
`,
});

// ----- 17. gustar and similar verbs -----
esLevel({
  id: "es-gustar",
  english: "Likes and dislikes: gustar, encantar, doler (me gusta, me duele)",
  spanish: "Gustos: gustar, encantar, doler (me gusta, me duele)",
  words: `
// --- the body (for doler) ---
the head = la cabeza | el cabeza | la cabeca | el cuello
the stomach = el estómago | la estómaga | el estómaco | la espalda
the back = la espalda | el espalda | la espaldo | el pecho
the throat = la garganta | el garganta | la gargante | la boca
the tooth = el diente | la diente | el dente | el dedo
the foot = el pie | la pie | el pies | la pierna
the leg = la pierna | el pierno | la pie | el brazo
the arm = el brazo | la braza | el brazos | la mano
the ear = la oreja | el oreja | la orejo | el ojo
// --- gustar ---
I like music = Me gusta la música | Me gustan la música | Yo gusto la música | Me gusta música
I like dogs = Me gustan los perros | Me gusta los perros | Me gustan perros | Gusto los perros
I like to read = Me gusta leer | Me gustan leer | Me gusta leo | Gusto leer
You like pizza (informal) = Te gusta la pizza | Te gustas la pizza | Tú gustas la pizza | Le gusta la pizza
He likes soccer = Le gusta el fútbol | Les gusta el fútbol | Te gusta el fútbol | Él gusta el fútbol
She likes cats = Le gustan los gatos | Le gusta los gatos | Les gustan los gatos | Ella gusta los gatos
You like coffee (formal) = Le gusta el café | Te gusta el café | Les gusta el café | Le gustan el café
We like the beach = Nos gusta la playa | Nos gustamos la playa | Nos gustan la playa | Les gusta la playa
They like video games = Les gustan los videojuegos | Les gusta los videojuegos | Le gustan los videojuegos | Ellos gustan los videojuegos
You all like to dance = Les gusta bailar | Les gustan bailar | Nos gusta bailar | Te gusta bailar
I like this jacket = Me gusta esta chaqueta | Me gustan esta chaqueta | Me gusta este chaqueta | Gusto esta chaqueta
I don't like vegetables = No me gustan las verduras | No me gusta las verduras | Me no gustan las verduras | No gusto las verduras
We don't like Mondays = No nos gustan los lunes | No nos gusta los lunes | No nos gustamos los lunes | Nos no gustan los lunes
They don't like to wait = No les gusta esperar | No les gustan esperar | Ellos no gustan esperar | No nos gusta esperar
Do you like chocolate? (informal) = ¿Te gusta el chocolate? | ¿Te gustas el chocolate? | ¿Tú gustas el chocolate? | ¿Le gusta el chocolate?
Do you like horror movies? (informal) = ¿Te gustan las películas de terror? | ¿Te gusta las películas de terror? | ¿Te gustan los películas de terror? | ¿Le gustan las películas de terror?
Do you all like to cook? = ¿Les gusta cocinar? | ¿Les gustan cocinar? | ¿Nos gusta cocinar? | ¿Te gusta cocinar?
What do you like to do? (informal) = ¿Qué te gusta hacer? | ¿Qué te gustan hacer? | ¿Qué tú gusta hacer? | ¿Qué le gusta hacer?
What kind of music do you like? (informal) = ¿Qué tipo de música te gusta? | ¿Qué tipo de música te gustan? | ¿Qué tipo de música tú gustas? | ¿Qué tipo de música le gusta?
Who likes ice cream? = ¿A quién le gusta el helado? | ¿Quién le gusta el helado? | ¿A quién le gustan el helado? | ¿A quién gusta el helado?
// --- a mí también / a mí tampoco ---
Me too! (I like it too) = ¡A mí también! | ¡A mí tampoco! | ¡Mí también! | ¡A me también!
Me neither! (I don't like it either) = ¡A mí tampoco! | ¡A mí también! | ¡Mí tampoco! | ¡A me tampoco!
I do! (answer to "I don't like it") = ¡A mí sí! | ¡A mí también! | ¡Mí sí! | ¡A me sí!
// --- a + person ---
My brother likes to sing = A mi hermano le gusta cantar | Mi hermano le gusta cantar | A mi hermano les gusta cantar | A mi hermano gusta cantar
Ana likes animals = A Ana le gustan los animales | Ana le gustan los animales | A Ana le gusta los animales | A Ana les gustan los animales
My parents like to travel = A mis padres les gusta viajar | Mis padres les gusta viajar | A mis padres le gusta viajar | A mis padres les gustan viajar
// --- encantar ---
I love chocolate = Me encanta el chocolate | Me encantan el chocolate | Encanto el chocolate | Me encanta chocolate
I love your shoes (informal) = Me encantan tus zapatos | Me encanta tus zapatos | Me encantan tu zapatos | Encanto tus zapatos
We love this song = Nos encanta esta canción | Nos encantamos esta canción | Nos encanta este canción | Les encanta esta canción
She loves to dance = Le encanta bailar | Le encantan bailar | Les encanta bailar | Ella encanta bailar
My sister loves horses = A mi hermana le encantan los caballos | Mi hermana le encantan los caballos | A mi hermana le encanta los caballos | A mi hermana les encantan los caballos
The kids love the park = A los niños les encanta el parque | Los niños les encanta el parque | A los niños le encanta el parque | A los niños les encantan el parque
// --- interesar, molestar ---
I'm interested in history = Me interesa la historia | Me interesan la historia | Soy interesado en la historia | Me interesa el historia
Are you interested in sports? (informal) = ¿Te interesan los deportes? | ¿Te interesa los deportes? | ¿Eres interesado en los deportes? | ¿Le interesan los deportes?
The noise bothers me = Me molesta el ruido | Me molestan el ruido | Molesto el ruido | Me molesta la ruido
Mosquitoes bother me = Me molestan los mosquitos | Me molesta los mosquitos | Molesto los mosquitos | Me molestan las mosquitos
Does the music bother you? (formal) = ¿Le molesta la música? | ¿Te molesta la música? | ¿Les molesta la música? | ¿Le molestan la música?
// --- doler ---
My head hurts = Me duele la cabeza | Me duele mi cabeza | Me duelen la cabeza | Me dolen la cabeza
My feet hurt = Me duelen los pies | Me duele los pies | Me duelen mis pies | Me dolen los pies
My eyes hurt = Me duelen los ojos | Me duele los ojos | Me duelen las ojos | Me dolen los ojos
His back hurts = Le duele la espalda | Les duele la espalda | Le duelen la espalda | Le duele el espalda
Does your stomach hurt? (informal) = ¿Te duele el estómago? | ¿Te duele tu estómago? | ¿Te duelen el estómago? | ¿Le duele el estómago?
// --- faltar, importar ---
I'm two dollars short = Me faltan dos dólares | Me falta dos dólares | Falto dos dólares | Me faltan dos dólar
We're missing one player = Nos falta un jugador | Nos faltan un jugador | Nos falta una jugador | Les falta un jugador
What's missing? = ¿Qué falta? | ¿Qué faltan? | ¿Qué falto? | ¿Qué es falta?
I don't care = No me importa | No me importan | No importo | Me no importa
Money doesn't matter to me = No me importa el dinero | No me importan el dinero | No importo el dinero | No me importa la dinero
Do grades matter to you? (informal) = ¿Te importan las notas? | ¿Te importa las notas? | ¿Te importan los notas? | ¿Le importan las notas?
Family matters a lot to us = Nos importa mucho la familia | Nos importan mucho la familia | Nos importamos mucho la familia | Les importa mucho la familia
`,
  b: `
My sister likes to read, but I like to play soccer = A mi hermana le gusta leer, pero a mí me gusta jugar al fútbol | A mi hermana le gusta leer, pero yo me gusta jugar al fútbol | Mi hermana le gusta leer, pero a mí me gusta jugar al fútbol | A mi hermana le gustan leer, pero a mí me gusta jugar al fútbol
My head hurts because there is a lot of noise = Me duele la cabeza porque hay mucho ruido | Me duele la cabeza porque es mucho ruido | Me duele mi cabeza porque hay mucho ruido | Me duelen la cabeza porque hay mucho ruido
Do you like to go to the beach in the summer? (informal) = ¿Te gusta ir a la playa en el verano? | ¿Te gustas ir a la playa en el verano? | ¿Te gusta ir al playa en el verano? | ¿Le gusta ir a la playa en el verano?
We love this restaurant's tacos = Nos encantan los tacos de este restaurante | Nos encanta los tacos de este restaurante | Nos encantamos los tacos de este restaurante | Nos encantan los tacos de esta restaurante
My parents don't like my music = A mis padres no les gusta mi música | Mis padres no les gusta mi música | A mis padres no le gusta mi música | A mis padres no les gustan mi música
I love that red jacket, how much does it cost? = Me encanta esa chaqueta roja, ¿cuánto cuesta? | Me encantan esa chaqueta roja, ¿cuánto cuesta? | Me encanta esa chaqueta rojo, ¿cuánto cuesta? | Me encanta esa chaqueta roja, ¿cuánto cuestan?
We're missing two players for the game = Nos faltan dos jugadores para el partido | Nos falta dos jugadores para el partido | Nos faltamos dos jugadores para el partido | Nos faltan dos jugadores para la partido
When it's cold, my hands hurt = Cuando hace frío, me duelen las manos | Cuando hace frío, me duele las manos | Cuando es frío, me duelen las manos | Cuando hace frío, me duelen los manos
Mosquitoes bother me a lot in the summer = En el verano me molestan mucho los mosquitos | En el verano me molesta mucho los mosquitos | En el verano molesto mucho los mosquitos | En la verano me molestan mucho los mosquitos
My friends and I love to go out on Fridays = A mis amigos y a mí nos encanta salir los viernes | Mis amigos y yo nos encanta salir los viernes | A mis amigos y a mí les encanta salir los viernes | A mis amigos y a mí nos encanta salgo los viernes
My grandfather doesn't care about the rain = A mi abuelo no le importa la lluvia | Mi abuelo no le importa la lluvia | A mi abuelo no les importa la lluvia | A mi abuelo no le importan la lluvia
What do you like to do on weekends? (formal) = ¿Qué le gusta hacer los fines de semana? | ¿Qué te gusta hacer los fines de semana? | ¿Qué les gusta hacer los fines de semana? | ¿Qué le gustan hacer los fines de semana?
Are you interested in learning Chinese? (informal) = ¿Te interesa aprender chino? | ¿Te interesas aprender chino? | ¿Te interesan aprender chino? | ¿Le interesa aprender chino?
I don't like to wait for the bus = No me gusta esperar el autobús | No me gustan esperar el autobús | Yo no gusto esperar el autobús | Me no gusta esperar el autobús
`,
});

// ----- 18. Reflexive verbs and the daily routine -----
esLevel({
  id: "es-reflexive",
  english: "Daily routine: reflexive verbs (me levanto, te duchas)",
  spanish: "La rutina diaria: verbos reflexivos (me levanto, te duchas)",
  words: `
// --- the routine ---
I get up = me levanto | me levanta | se levanto | te levantas # levantarse
you (informal) get up = te levantas | te levanta | se levantas | me levantas # levantarse
he wakes up = se despierta | se desperta | te despierta | me despierto # despertarse
we wake up = nos despertamos | nos despiertamos | se despiertan | nos despierta # despertarse
I shower = me ducho | me ducha | se ducho | te duchas # ducharse
she takes a bath = se baña | se bañan | te bañas | me baña # bañarse
I get dressed = me visto | me vesto | me viste | se viste # vestirse
they get dressed = se visten | se vesten | se viste | nos vestimos # vestirse
I go to bed = me acuesto | me acosto | se acuesta | te acuestas # acostarse
we go to bed = nos acostamos | nos acuestamos | nos acuesta | se acuestan # acostarse
I comb my hair = me peino | me peina | se peino | te peinas # peinarse
I shave = me afeito | me afeita | se afeito | te afeitas # afeitarse
she puts on makeup = se maquilla | se maquila | me maquilla | te maquillas # maquillarse
we get up = nos levantamos | nos levantan | se levantamos | nos levanto # levantarse
they wake up = se despiertan | se despertan | se despierta | nos despertamos # despertarse
I take a bath = me baño | me baña | se baño | te bañas # bañarse
you (informal) go to bed = te acuestas | te acostas | te acuesta | se acuesta # acostarse
she feels = se siente | se sente | se sienten | me siento # sentirse
I have fun = me divierto | me diverto | me divierte | se divierte # divertirse
you (informal) stay = te quedas | te queda | se quedas | me quedo # quedarse
he worries = se preocupa | se preocupan | te preocupas | me preocupo # preocuparse
// --- sentences ---
I wash my hands = Me lavo las manos | Lavo me las manos | Se lava las manos | Me lava las manos # lavarse
I brush my teeth = Me cepillo los dientes | Cepillo me los dientes | Se cepilla los dientes | Me cepilla los dientes # cepillarse
I dry my hair = Me seco el pelo | Seco me el pelo | Se seca el pelo | Me seca el pelo # secarse
I put on my shoes = Me pongo los zapatos | Pongo me los zapatos | Me pono los zapatos | Se pone los zapatos # ponerse
The kids wash their hands = Los niños se lavan las manos | Los niños se lava las manos | Los niños lavan las manos | Los niños nos lavamos las manos # lavarse
Do you shower in the morning? (informal) = ¿Te duchas por la mañana? | ¿Te ducha por la mañana? | ¿Se duchas por la mañana? | ¿Duchas por la mañana? # ducharse
My dad shaves every day = Mi papá se afeita todos los días | Mi papá se afeitan todos los días | Mi papá afeita todos los días | Mi papá me afeita todos los días # afeitarse
We get dressed quickly = Nos vestimos rápido | Nos vestemos rápido | Nos vistimos rápido | Se visten rápido # vestirse
Where are you all staying? = ¿Dónde se quedan? | ¿Dónde se quedamos? | ¿Dónde nos quedan? | ¿Dónde te quedan? # quedarse
I get up at seven = Me levanto a las siete | Me levanta a las siete | Levanto a las siete | Me levanto en las siete # levantarse
She gets up early = Se levanta temprano | Me levanta temprano | Se levantan temprano | Te levanta temprano # levantarse
At what time do you go to bed? (informal) = ¿A qué hora te acuestas? | ¿A qué hora te acostas? | ¿A qué hora se acuesta? | ¿A qué hora te acuesta? # acostarse
I go to bed late on weekends = Los fines de semana me acuesto tarde | Los fines de semana me acosto tarde | Los fines de semana se acuesta tarde | Los fines de semana acuesto tarde # acostarse
My brother showers at night = Mi hermano se ducha por la noche | Mi hermano me ducha por la noche | Mi hermano ducha por la noche | Mi hermano se duchan por la noche # ducharse
My name is Sofía = Me llamo Sofía | Mi llamo Sofía | Me llama Sofía | Se llamo Sofía # llamarse
What's his name? = ¿Cómo se llama? | ¿Cómo te llamas? | ¿Cómo se llamas? | ¿Cómo me llama? # llamarse
What are your names? (you all) = ¿Cómo se llaman? | ¿Cómo se llama? | ¿Cómo nos llamamos? | ¿Cómo te llaman? # llamarse
How do you feel? (informal) = ¿Cómo te sientes? | ¿Cómo te sentes? | ¿Cómo se siente? | ¿Cómo te sienten? # sentirse
I feel sick = Me siento enfermo | Me sento enfermo | Se siente enfermo | Siento enfermo || Me siento enferma | Me sento enferma | Se siente enferma | Siento enferma # sentirse
I feel happy today = Hoy me siento feliz | Hoy me sento feliz | Hoy se siente feliz | Hoy siento feliz # sentirse
I'm staying here = Me quedo aquí | Se quedo aquí | Quedo me aquí | Me quedamos aquí # quedarse
We stay at home = Nos quedamos en casa | Nos quedan en casa | Se quedamos en casa | Nos quedamos a casa # quedarse
I'm leaving = Me voy | Me va | Se voy | Voy me # irse
They're leaving = Se van | Se va | Se vamos | Nos van # irse
Why are you leaving? (informal) = ¿Por qué te vas? | ¿Por qué se vas? | ¿Por qué te va? | ¿Por qué vas te? # irse
We have fun = Nos divertimos | Nos divertemos | Nos diviertimos | Se divierten # divertirse
Are you all having fun? = ¿Se divierten? | ¿Se diviertes? | ¿Nos divertimos? | ¿Se divierte? # divertirse
We always have fun at the beach = Siempre nos divertimos en la playa | Siempre nos divertemos en la playa | Siempre divertimos en la playa | Siempre se divierten en la playa # divertirse
I worry a lot = Me preocupo mucho | Se preocupo mucho | Preocupo mucho | Me preocupo muy # preocuparse
My mom worries about me = Mi mamá se preocupa por mí | Mi mamá me preocupa por mí | Mi mamá se preocupa por me | Mi mamá se preocupa para mí # preocuparse
They worry about the exam = Se preocupan por el examen | Se preocupa por el examen | Nos preocupamos por el examen | Se preocupan para el examen # preocuparse
// --- where the pronoun goes ---
I'm going to take a shower = Voy a ducharme | Voy a duchar | Voy a ducharse | Voy ducharme # ducharse
I'm going to go to bed = Me voy a acostar | Se voy a acostar | Me voy acostar | Me va a acostar # acostarse
We're going to get dressed = Vamos a vestirnos | Vamos a vestirse | Vamos vestirnos | Vamos a vestimos # vestirse
Are you going to get up? (informal) = ¿Te vas a levantar? | ¿Se vas a levantar? | ¿Te va a levantar? | ¿Te vas levantar? # levantarse
I can't wake up early = No puedo despertarme temprano | No puedo despertarse temprano | No puedo me despertar temprano | No podo despertarme temprano # despertarse
She wants to stay = Quiere quedarse | Quiere quedarme | Quiere se quedar | Quiero quedarse # quedarse
`,
  b: `
During the week I get up at six thirty = Durante la semana me levanto a las seis y media | Durante la semana me levanta a las seis y media | Durante la semana levanto a las seis y media | Durante la semana me levanto a la seis y media
My sister showers and then gets dressed = Mi hermana se ducha y luego se viste | Mi hermana se ducha y luego se veste | Mi hermana me ducha y luego me viste | Mi hermana se ducha y luego viste
We're going to stay at our grandparents' house = Vamos a quedarnos en la casa de nuestros abuelos | Vamos a quedarse en la casa de nuestros abuelos | Vamos quedarnos en la casa de nuestros abuelos | Vamos a quedarnos en la casa de nuestras abuelos
I'm very tired, I'm going to go to bed = Estoy muy cansado, me voy a acostar | Soy muy cansado, me voy a acostar | Estoy muy cansado, me voy acostar | Estoy muy cansado, se va a acostar || Estoy muy cansada, me voy a acostar | Soy muy cansada, me voy a acostar | Estoy muy cansada, me voy acostar | Estoy muy cansada, se va a acostar
Why do you wake up early on Saturdays? (informal) = ¿Por qué te despiertas temprano los sábados? | ¿Por qué te despertas temprano los sábados? | ¿Por qué se despierta temprano los sábados? | ¿Porque te despiertas temprano los sábados?
When it's cold, I put on my jacket = Cuando hace frío, me pongo la chaqueta | Cuando hace frío, me pono la chaqueta | Cuando es frío, me pongo la chaqueta | Cuando hace frío, pongo me la chaqueta
My friends and I always have fun at parties = Mis amigos y yo siempre nos divertimos en las fiestas | Mis amigos y yo siempre se divierten en las fiestas | Mis amigos y yo siempre nos divertemos en las fiestas | Mis amigos y yo siempre divertimos en las fiestas
I don't feel well, my head hurts = No me siento bien, me duele la cabeza | No me sento bien, me duele la cabeza | No siento bien, me duele la cabeza | No me siento bien, me duelen la cabeza
My parents worry when I go out at night = Mis padres se preocupan cuando salgo de noche | Mis padres se preocupa cuando salgo de noche | Mis padres se preocupan cuando salo de noche | Mis padres nos preocupan cuando salgo de noche
What time do you all go to bed on Fridays? = ¿A qué hora se acuestan los viernes? | ¿A qué hora se acostan los viernes? | ¿A qué hora nos acostamos los viernes? | ¿A qué hora se acuestas los viernes?
Before school, I brush my teeth and comb my hair = Antes de la escuela, me cepillo los dientes y me peino | Antes de la escuela, me cepilla los dientes y me peina | Antes de la escuela, se cepilla los dientes y se peina | Antes de la escuela, cepillo los dientes y peino
His name is Diego and he's from Colombia = Se llama Diego y es de Colombia | Se llama Diego y está de Colombia | Se llamo Diego y es de Colombia | Me llamo Diego y es de Colombia
I want to stay in bed all day = Quiero quedarme en la cama todo el día | Quiero quedarse en la cama todo el día | Quiero me quedar en la cama todo el día | Quiero quedarme en el cama todo el día
Are you leaving now? (informal) = ¿Te vas ahora? | ¿Se vas ahora? | ¿Te va ahora? | ¿Vas te ahora?
`,
});

// ----- 19. Food, the restaurant and shopping -----
esLevel({
  id: "es-food-shopping",
  english: "Food, the restaurant and shopping",
  spanish: "La comida, el restaurante y las compras",
  words: `
// --- food ---
the chicken (food) = el pollo | la pollo | el pescado | el polvo
the fish (food) = el pescado | el pez | el pecado | el pollo
the strawberry = la fresa | el fresa | la fruta | la frase
the onion = la cebolla | el cebollo | la ceja | el ajo
the ice cream = el helado | la helada | el hielo | el pastel
the dessert = el postre | la postre | el póster | el pastel
// --- restaurant ---
the menu = el menú | la mesa | el mesero | el mantel
the waiter = el mesero | la mesera | el mercado | el menú
the check (the bill) = la cuenta | el cuento | la carta | la cuesta
the tip (for the waiter) = la propina | el precio | la receta | la oferta
the fork = el tenedor | la tenedora | el cuchillo | la cuchara
spicy = picante | picado | pesado | salado
delicious = delicioso | delicado | dulce | divertido
// --- shopping ---
the price = el precio | la precia | el premio | la prisa
the size (clothing) = la talla | el tallo | la tela | la toalla
the fitting room = el probador | la probadora | el prestador | el comedor
the shirt = la camisa | el camiso | la camiseta | la cama
the T-shirt = la camiseta | el camiseto | la camisa | la caseta
the shoes = los zapatos | las zapatos | los sapos | los platos
the jacket = la chaqueta | el chaqueto | la chancla | la etiqueta
on sale (cheaper) = en oferta | en venta | a oferta | por oferta
with a card = con tarjeta | con carta | en tarjeta | sin tarjeta
in cash = en efectivo | en efecto | de efectivo | a efectivo
to go (food) = para llevar | por llevar | para comer | para traer
// --- sentences ---
I would like a coffee = Quisiera un café | Quisiera una café | Quisieras un café | Quiere un café # polite
I would like the soup, please = Quisiera la sopa, por favor | Quisiera el sopa, por favor | Quisiera la sopa, para favor | Quisieras la sopa, por favor # polite
A table for four, please = Una mesa para cuatro, por favor | Un mesa para cuatro, por favor | Una mesa por cuatro, por favor | Una mesa para cuarto, por favor
Can you bring me a glass of water? (formal) = ¿Me trae un vaso de agua? | ¿Me traes un vaso de agua? | ¿Le trae un vaso de agua? | ¿Me trae una vaso de agua?
What do you recommend? (formal) = ¿Qué me recomienda? | ¿Qué me recomiendas? | ¿Qué le recomienda? | ¿Qué me recomenda? # recomendar
I'm ready to order = Estoy listo para pedir | Soy listo para pedir | Estoy listo por pedir | Estoy listos para pedir || Estoy lista para pedir | Soy lista para pedir | Estoy lista por pedir | Estoy listas para pedir
I'm going to order the chicken with rice = Voy a pedir el pollo con arroz | Voy a pido el pollo con arroz | Voy a pedir la pollo con arroz | Voy pedir el pollo con arroz
For me, the fish = Para mí, el pescado | Para mi, el pescado | Por mí, el pescado | Para mí, el pez
Without onion, please = Sin cebolla, por favor | Con cebolla, por favor | Sin cebolla, para favor | Sin cebollo, por favor
For dessert, an ice cream = De postre, un helado | De postre, una helada | De postre, un hielo | Del postre, un helado
Do you want something to drink? (formal) = ¿Quiere algo de tomar? | ¿Quieres algo de tomar? | ¿Quiere nada de tomar? | ¿Quiere algo de toma?
Nothing else, thanks = Nada más, gracias | Nada menos, gracias | Algo más, gracias | Nadie más, gracias
I like spicy food = Me gusta la comida picante | Me gustan la comida picante | Me gusto la comida picante | Me gusta la comida picanta
I'm a vegetarian = Soy vegetariano | Estoy vegetariano | Es vegetariano | Soy vegetarianos || Soy vegetariana | Estoy vegetariana | Es vegetariana | Soy vegetarianas
I'm allergic to nuts = Soy alérgico a las nueces | Soy alérgico de las nueces | Soy alérgico a los nueces | Soy alérgicos a las nueces || Soy alérgica a las nueces | Soy alérgica de las nueces | Soy alérgica a los nueces | Soy alérgicas a las nueces
The check, please = La cuenta, por favor | El cuento, por favor | La cuenta, para favor | La cuesta, por favor
Is the tip included? = ¿Está incluida la propina? | ¿Está incluido la propina? | ¿Es incluida la propina? | ¿Están incluidas la propina?
For here or to go? = ¿Para aquí o para llevar? | ¿Por aquí o por llevar? | ¿Para aquí o para traer? | ¿Para aquí o por llevar?
How much does the T-shirt cost? = ¿Cuánto cuesta la camiseta? | ¿Cuánto cuestan la camiseta? | ¿Cuánta cuesta la camiseta? | ¿Cuánto cuesta el camiseta?
It costs ten dollars = Cuesta diez dólares | Cuestan diez dólares | Cuesta diez dólar | Costa diez dólares
It's very expensive = Es muy caro | Es muy barato | Es muy carro | Es mucho caro
The strawberries are on sale = Las fresas están en oferta | Las fresas son en oferta | Las fresas están en venta | Los fresas están en oferta
I need a kilo of tomatoes = Necesito un kilo de tomates | Necesito una kilo de tomates | Necesito un kilo los tomates | Necesita un kilo de tomates
Half a kilo of cheese, please = Medio kilo de queso, por favor | Media kilo de queso, por favor | Medio kilo del queso, por favor | Mitad kilo de queso, por favor
A dozen eggs = Una docena de huevos | Un docena de huevos | Una docena de huesos | Una docena huevos
Can I pay with a card? = ¿Puedo pagar con tarjeta? | ¿Puedo pago con tarjeta? | ¿Puedo pagar con carta? | ¿Puedes pagar con tarjeta?
I'm going to pay in cash = Voy a pagar en efectivo | Voy a pagar en efecto | Voy pagar en efectivo | Va a pagar en efectivo
What size do you wear? (formal) = ¿Qué talla usa? | ¿Qué talla usas? | ¿Qué tallo usa? | ¿Qué tela usa?
Can I try on this jacket? = ¿Puedo probarme esta chaqueta? | ¿Puedo probarme este chaqueta? | ¿Puedo probar me esta chaqueta? | ¿Puedo pruebarme esta chaqueta? # probarse
Where is the fitting room? = ¿Dónde está el probador? | ¿Dónde es el probador? | ¿Dónde está la probador? | ¿Dónde hay el probador?
The shirt is too big on me = La camisa me queda grande | La camisa te queda grande | La camisa me queda grandes | La camisa me quedo grande # quedar
The pants are too small on me = Los pantalones me quedan pequeños | Los pantalones me queda pequeños | Los pantalones me quedan pequeñas | Los pantalones le quedan pequeños # quedar
The dress looks good on you (informal) = El vestido te queda bien | El vestido te queda bueno | El vestido me queda bien | El vestido te quedas bien
`,
  b: `
My brother always orders pizza without cheese = Mi hermano siempre pide pizza sin queso | Mi hermano siempre pede pizza sin queso | Mi hermano siempre pide pizza con queso | Mi hermano siempre pido pizza sin queso
We are very hungry and the waiter isn't coming = Tenemos mucha hambre y el mesero no viene | Estamos mucha hambre y el mesero no viene | Tenemos mucho hambre y el mesero no viene | Tenemos mucha hambre y el mesero no vienen
I would like the chicken, but without rice, please = Quisiera el pollo, pero sin arroz, por favor | Quisiera la pollo, pero sin arroz, por favor | Quisiera el pollo, pero con arroz, por favor | Quisiera el pollo, pero sin arroz, para favor
These shoes are too big on me = Estos zapatos me quedan grandes | Estos zapatos me queda grandes | Estas zapatos me quedan grandes | Estos zapatos me quedan grande
My mom pays with a card, but I pay in cash = Mi mamá paga con tarjeta, pero yo pago en efectivo | Mi mamá pago con tarjeta, pero yo paga en efectivo | Mi mamá paga en tarjeta, pero yo pago en efectivo | Mi mamá paga con tarjeta, pero yo pago en efecto
How much do the strawberries at the market cost? = ¿Cuánto cuestan las fresas en el mercado? | ¿Cuánto cuesta las fresas en el mercado? | ¿Cuántas cuestan las fresas en el mercado? | ¿Cuánto cuestan los fresas en el mercado?
I don't like onion, so I order the salad without onion = No me gusta la cebolla, así que pido la ensalada sin cebolla | No me gusta la cebolla, así que pido el ensalada sin cebolla | No me gustan la cebolla, así que pido la ensalada sin cebolla | No me gusta la cebolla, así que pide la ensalada sin cebolla
We are going to the supermarket at five = Vamos al supermercado a las cinco | Vamos a el supermercado a las cinco | Vamos al supermercado a la cinco | Van al supermercado a las cinco
Can you bring us the check? (formal) = ¿Nos trae la cuenta? | ¿Nos traes la cuenta? | ¿Nos trae el cuento? | ¿Les trae la cuenta?
My sister tries on ten dresses, but she doesn't buy any = Mi hermana se prueba diez vestidos, pero no compra ninguno | Mi hermana se prueba diez vestidas, pero no compra ninguna | Mi hermana me prueba diez vestidos, pero no compra ninguno | Mi hermana se prueba diez vestidos, pero no compro ninguno
In the summer I drink a lot of cold lemonade = En el verano tomo mucha limonada fría | En el verano tomo mucho limonada fría | En el verano tomo mucha limonada frío | En el verano toma mucha limonada fría
This restaurant is near my house and it's very cheap = Este restaurante está cerca de mi casa y es muy barato | Este restaurante es cerca de mi casa y está muy barato | Este restaurante está cerca de mi casa y es muy barata | Esta restaurante está cerca de mi casa y es muy barato
I want to get up early to go to the market = Quiero levantarme temprano para ir al mercado | Quiero levantar temprano para ir al mercado | Quiero me levantar temprano para ir al mercado | Quiero levantarme temprano para ir a el mercado
We need eggs, milk and bread for breakfast = Necesitamos huevos, leche y pan para el desayuno | Necesitan huevos, leche y pan para el desayuno | Necesitamos huesos, leche y pan para el desayuno | Necesitamos huevos, leche y pan para la desayuno
`,
});

// ----- 20. Direct object pronouns -----
esLevel({
  id: "es-direct-objects",
  english: "Direct object pronouns (lo, la, los, las) and the personal a",
  spanish: "Pronombres de objeto directo (lo, la, los, las) y la a personal",
  words: `
// --- the pronouns ---
it (masculine thing, object) = lo | la | le | los
it (feminine thing, object) = la | lo | le | las
them (masculine things, object) = los | las | les | lo
them (feminine things, object) = las | los | les | la
me (object) = me | mi | yo | te
you (informal, object) = te | tu | tú | ti
us (object) = nos | nosotros | nuestro | los
him (object) = lo | la | él | los
her (object) = la | lo | ella | las
// --- short answers ---
I see it (the book) = Lo veo | La veo | Le veo | Veo lo
I see her = La veo | Lo veo | Veo la | Las veo
I see him = Lo veo | La veo | Veo lo | Los veo
I buy it (the shirt) = La compro | Lo compro | Compro la | Le compro
I read it (the magazine) = La leo | Lo leo | Leo la | La lee
I eat them (the cookies) = Las como | Los como | Como las | Les como
I wash it (the car) = Lo lavo | La lavo | Lavo lo | Le lavo
I open it (the window) = La abro | Lo abro | Abro la | La abre
I close them (the doors) = Las cierro | Los cierro | Las cerro | Cierro las
I don't need it (the umbrella) = No lo necesito | No la necesito | No necesito lo | Lo no necesito
I always forget it (my password) = Siempre la olvido | Siempre lo olvido | Siempre olvido la | Siempre la olvida # la contraseña
I can't find them (my glasses) = No los encuentro | No las encuentro | No encuentro los | No les encuentro # los lentes
Do you want it? (the cake, informal) = ¿Lo quieres? | ¿La quieres? | ¿Quieres lo? | ¿Lo quiere?
Where do you buy them? (the sneakers, informal) = ¿Dónde los compras? | ¿Dónde las compras? | ¿Dónde compras los? | ¿Dónde los compra? # los tenis
// --- the personal a ---
I see María = Veo a María | Veo María | Veo de María | Ve a María
I know Carlos = Conozco a Carlos | Conozco Carlos | Sé a Carlos | Conoce a Carlos
I hug my mom = Abrazo a mi mamá | Abrazo mi mamá | Abraza a mi mamá | Abrazo a mí mamá
I visit my grandparents on Sundays = Visito a mis abuelos los domingos | Visito mis abuelos los domingos | Visito a mis abuelos en domingos | Visita a mis abuelos los domingos
I call my grandma every Sunday = Llamo a mi abuela todos los domingos | Llamo mi abuela todos los domingos | Llama a mi abuela todos los domingos | Llamo a mi abuela todos las domingos
We are looking for the teacher (f.) = Buscamos a la maestra | Buscamos la maestra | Buscamos por la maestra | Buscamos a el maestra
I'm looking for a job = Busco un trabajo | Busco a un trabajo | Busco por un trabajo | Busca un trabajo
I need my phone = Necesito mi celular | Necesito a mi celular | Necesita mi celular | Necesito mí celular
I watch TV after dinner = Veo la tele después de cenar | Veo a la tele después de cenar | Ve la tele después de cenar | Veo el tele después de cenar
I wait for my friend (f.) after class = Espero a mi amiga después de clase | Espero mi amiga después de clase | Espero por mi amiga después de clase | Espera a mi amiga después de clase
Do you know my cousin (m.)? (informal) = ¿Conoces a mi primo? | ¿Conoces mi primo? | ¿Sabes a mi primo? | ¿Conoce a mi primo?
We invite our friends to the party = Invitamos a nuestros amigos a la fiesta | Invitamos nuestros amigos a la fiesta | Invitamos a nuestros amigos en la fiesta | Invitan a nuestros amigos a la fiesta
// --- me, te, nos ---
Do you hear me? (informal) = ¿Me oyes? | ¿Te oyes? | ¿Me oye? | ¿Mi oyes?
Do you understand me? (informal) = ¿Me entiendes? | ¿Te entiendes? | ¿Me entiende? | ¿Mí entiendes?
I don't understand you (informal) = No te entiendo | No me entiendo | No tu entiendo | No te entiende
I don't believe you (informal) = No te creo | No me creo | No tu creo | No te cree
My parents call me every day = Mis papás me llaman todos los días | Mis papás me llama todos los días | Mis papás mi llaman todos los días | Mis papás llaman me todos los días
Nobody invites me = Nadie me invita | Nadie mi invita | Nadie me invito | Nadie invita me
Who invites you to the party? (informal) = ¿Quién te invita a la fiesta? | ¿Quién te invitas a la fiesta? | ¿Quién tu invita a la fiesta? | ¿Quién ti invita a la fiesta?
The teacher (f.) doesn't see us = La maestra no nos ve | La maestra no nos ven | La maestra nos no ve | La maestra no los ve
Grandma takes care of us = La abuela nos cuida | La abuela nos cuidan | La abuela cuida nos | La abuela los cuida
The dog follows me everywhere = El perro me sigue por todas partes | El perro mi sigue por todas partes | El perro me sigo por todas partes | El perro sigue me por todas partes
My little brother bothers me = Mi hermanito me molesta | Mi hermanito mi molesta | Mi hermanito me molesto | Mi hermanito molesta me
Can you help us? (formal) = ¿Nos puede ayudar? | ¿Nos puedes ayudar? | ¿Les puede ayudar? | ¿Nosotros puede ayudar?
// --- questions and answers ---
Yes, I know him = Sí, lo conozco | Sí, la conozco | Sí, conozco lo | Sí, lo sé
I don't know her = No la conozco | No lo conozco | No la sé | No conozco la
Yes, I have them (the keys) = Sí, las tengo | Sí, los tengo | Sí, tengo las | Sí, les tengo
Yes, I have them (the tickets) = Sí, los tengo | Sí, las tengo | Sí, tengo los | Sí, los tienes
Mario has it (the pizza) = Mario la tiene | Mario lo tiene | Mario tiene la | Mario la tienen
I put it on the table (the plate) = Lo pongo en la mesa | La pongo en la mesa | Pongo lo en la mesa | Lo pone en la mesa
I bring them (the drinks) = Las traigo | Los traigo | Traigo las | Las trae
We don't see them (f.) = No las vemos | No los vemos | No las ven | No vemos las
// --- with an infinitive (attached) ---
I'm going to buy it (the jacket) = Voy a comprarla | Voy a comprarlo | Voy a compro la | Voy comprarla
I want to see it (the movie) = Quiero verla | Quiero verlo | Quiero la ver | Quiero ver la
We can do it = Podemos hacerlo | Podemos hacerla | Podemos lo hacer | Podemos hacer lo
She wants to buy them (the shoes) = Quiere comprarlos | Quiere comprarlas | Quiere los comprar | Quiere comprar los
Yes, I'm going to watch it (the game) = Sí, voy a verlo | Sí, voy a verla | Sí, voy a lo ver | Sí, voy verlo
They are going to visit us = Van a visitarnos | Van a visitarlos | Van a nos visitar | Vamos a visitarnos
I'm going to call you tonight (informal) = Voy a llamarte esta noche | Voy a llamarme esta noche | Voy a te llamar esta noche | Voy llamarte esta noche
I'm going to wake you up at seven (informal) = Voy a despertarte a las siete | Voy a despertarme a las siete | Voy a te despertar a las siete | Voy despertarte a las siete
// --- with an infinitive (before) ---
I'm going to wear it today (the dress) = Lo voy a usar hoy | La voy a usar hoy | Voy lo a usar hoy | Lo va a usar hoy
I can't find it (my backpack) = No la puedo encontrar | No lo puedo encontrar | No puedo la encontrar | La no puedo encontrar # la mochila
We want to see them (the photos) = Las queremos ver | Los queremos ver | Queremos las ver | Las quieren ver
Can you call me later? (informal) = ¿Me puedes llamar más tarde? | ¿Te puedes llamar más tarde? | ¿Me puede llamar más tarde? | ¿Puedes me llamar más tarde?
`,
  b: `
I like this jacket, so I'm going to buy it = Me gusta esta chaqueta, así que voy a comprarla | Me gusta esta chaqueta, así que voy a comprarlo | Me gusta esta chaqueta, así que voy a la comprar | Me gusta este chaqueta, así que voy a comprarla
Where is my phone? I can't find it = ¿Dónde está mi celular? No lo encuentro | ¿Dónde está mi celular? No la encuentro | ¿Dónde es mi celular? No lo encuentro | ¿Dónde está mi celular? No encuentro lo
The waiter brings the soup and we eat it right away = El mesero trae la sopa y la comemos enseguida | El mesero trae la sopa y lo comemos enseguida | El mesero trae la sopa y comemos la enseguida | El mesero traen la sopa y la comemos enseguida
My grandparents live far away, but I call them every Sunday = Mis abuelos viven lejos, pero los llamo todos los domingos | Mis abuelos viven lejos, pero las llamo todos los domingos | Mis abuelos viven lejos, pero llamo los todos los domingos | Mis abuelos viven lejos, pero los llama todos los domingos
Do you know Sofía? Yes, I know her from school = ¿Conoces a Sofía? Sí, la conozco de la escuela | ¿Conoces Sofía? Sí, la conozco de la escuela | ¿Conoces a Sofía? Sí, lo conozco de la escuela | ¿Sabes a Sofía? Sí, la sé de la escuela
My mom wakes me up at seven every day = Mi mamá me despierta a las siete todos los días | Mi mamá se despierta a las siete todos los días | Mi mamá me despierto a las siete todos los días | Mi mamá despierta me a las siete todos los días
The cookies are delicious and I want to try them = Las galletas están deliciosas y quiero probarlas | Las galletas están deliciosas y quiero probarlos | Las galletas están deliciosas y quiero las probar | Los galletas están deliciosos y quiero probarlos
I need the tickets, but my brother has them = Necesito los boletos, pero mi hermano los tiene | Necesito los boletos, pero mi hermano las tiene | Necesito los boletos, pero mi hermano tiene los | Necesito los boletos, pero mi hermano los tienen
Can you help me with my homework? (informal) = ¿Me puedes ayudar con mi tarea? | ¿Te puedes ayudar con mi tarea? | ¿Me puede ayudar con mi tarea? | ¿Mi puedes ayudar con mi tarea?
We look for Daniel at the park, but we don't see him = Buscamos a Daniel en el parque, pero no lo vemos | Buscamos Daniel en el parque, pero no lo vemos | Buscamos a Daniel en el parque, pero no la vemos | Buscamos a Daniel en el parque, pero no vemos lo
My dad washes the car on Saturdays and I dry it = Mi papá lava el carro los sábados y yo lo seco | Mi papá lava el carro los sábados y yo la seco | Mi papá lava el carro los sábados y yo seco lo | Mi papá lava el carro los sábados y yo lo seca
These pants are too big on me, so I'm not going to buy them = Estos pantalones me quedan grandes, así que no voy a comprarlos | Estos pantalones me quedan grandes, así que no voy a comprarlas | Estos pantalones me quedan grandes, así que no voy a los comprar | Estos pantalones me queda grandes, así que no voy a comprarlos
The teacher (f.) always understands us when we speak Spanish = La maestra siempre nos entiende cuando hablamos español | La maestra siempre nos entienden cuando hablamos español | La maestra siempre los entiende cuando hablamos español | La maestra siempre nos entiende cuando hablan español
I'm going to invite Pablo and his sister to my party = Voy a invitar a Pablo y a su hermana a mi fiesta | Voy a invitar Pablo y su hermana a mi fiesta | Voy a invitar a Pablo y a su hermana en mi fiesta | Voy a invita a Pablo y a su hermana a mi fiesta
`,
});

// ----- 21. Indirect object pronouns and double pronouns -----
esLevel({
  id: "es-indirect-objects",
  english: "Indirect object pronouns (le, les) and double pronouns (se lo)",
  spanish: "Pronombres de objeto indirecto (le, les) y dobles (se lo)",
  words: `
// --- the pronouns ---
(to) me = me | mi | yo | le
(to) you (informal) = te | ti | tu | le
(to) him / (to) her = le | lo | la | les
(to) them = les | los | las | le
(to) us = nos | les | los | nuestro
le + lo becomes = se lo | le lo | lo le | les lo
// --- giving, sending, telling ---
I give him a gift = Le doy un regalo | Lo doy un regalo | Les doy un regalo | Le da un regalo
I give her the book = Le doy el libro | La doy el libro | Les doy el libro | Le doy la libro
She writes me a message = Me escribe un mensaje | Mi escribe un mensaje | Me escriben un mensaje | Le escribe un mensaje
I send you a photo (informal) = Te mando una foto | Te mando un foto | Ti mando una foto | Le mando una foto
They send me messages every day = Me mandan mensajes todos los días | Me manda mensajes todos los días | Mi mandan mensajes todos los días | Les mandan mensajes todos los días
My grandma gives us money = Mi abuela nos da dinero | Mi abuela nos dan dinero | Mi abuela los da dinero | Mi abuela da nos dinero
The teacher (f.) explains the lesson to us = La maestra nos explica la lección | La maestra les explica la lección | La maestra nos explican la lección | La maestra los explica la lección
I tell them the truth = Les digo la verdad | Los digo la verdad | Le digo la verdad | Les dice la verdad
I tell my sister everything = Le cuento todo a mi hermana | La cuento todo a mi hermana | Les cuento todo a mi hermana | Le cuento todo de mi hermana
Grandpa tells us jokes = El abuelo nos cuenta chistes | El abuelo nos cuentan chistes | El abuelo nos conta chistes | El abuelo les cuenta chistes
Mom reads us a story every night = Mamá nos lee un cuento todas las noches | Mamá nos leen un cuento todas las noches | Mamá nos lee una cuento todas las noches | Mamá los lee un cuento todas las noches
I lend him my bike = Le presto mi bicicleta | Lo presto mi bicicleta | Les presto mi bicicleta | Le presto mí bicicleta
Can you lend me your pencil? (informal) = ¿Me prestas tu lápiz? | ¿Te prestas tu lápiz? | ¿Mi prestas tu lápiz? | ¿Me presta tu lápiz?
I show you my room (informal) = Te enseño mi cuarto | Te enseñas mi cuarto | Ti enseño mi cuarto | Le enseño mi cuarto
Can you pass me the salt? (informal) = ¿Me pasas la sal? | ¿Me pasas el sal? | ¿Me pasa la sal? | ¿Te pasas la sal?
Can you bring me a fork? (formal) = ¿Me trae un tenedor? | ¿Me traes un tenedor? | ¿Le trae un tenedor? | ¿Me trae una tenedor?
The waiter brings us the menu = El mesero nos trae el menú | El mesero nos traen el menú | El mesero los trae el menú | El mesero trae nos el menú
Who gives you the money? (informal) = ¿Quién te da el dinero? | ¿Quién ti da el dinero? | ¿Quién te dan el dinero? | ¿Quién le da el dinero?
Does your dad buy you clothes? (informal) = ¿Tu papá te compra ropa? | ¿Tu papá te compras ropa? | ¿Tú papá te compra ropa? | ¿Tu papá le compra ropa?
I answer him = Le contesto | Lo contesto | Les contesto | Le contesta
Can you tell me the time? (informal) = ¿Me puedes decir la hora? | ¿Te puedes decir la hora? | ¿Me puede decir la hora? | ¿Mi puedes decir la hora?
I'm going to send my grandma a postcard = Le voy a mandar una postal a mi abuela | La voy a mandar una postal a mi abuela | Les voy a mandar una postal a mi abuela | Le voy a mandar un postal a mi abuela
Our teacher (m.) gives us a lot of homework = Nuestro maestro nos da mucha tarea | Nuestro maestro nos dan mucha tarea | Nuestro maestro los da mucha tarea | Nuestro maestro nos da mucho tarea
The waiter brings them the drinks = El mesero les trae las bebidas | El mesero los trae las bebidas | El mesero le trae las bebidas | El mesero les traen las bebidas
I sell him my old bike = Le vendo mi bicicleta vieja | Lo vendo mi bicicleta vieja | Le vendo mi bicicleta viejo | Les vendo mi bicicleta vieja
// --- asking: pedir vs preguntar ---
I ask the teacher (f.) a question = Le hago una pregunta a la maestra | Le pido una pregunta a la maestra | La hago una pregunta a la maestra | Le hago una pregunta la maestra
I ask my parents for money = Les pido dinero a mis papás | Les pregunto dinero a mis papás | Los pido dinero a mis papás | Les pido dinero de mis papás
My friends ask me for help = Mis amigos me piden ayuda | Mis amigos me preguntan ayuda | Mis amigos mi piden ayuda | Mis amigos me pide ayuda
I ask him where he lives = Le pregunto dónde vive | Le pido dónde vive | Lo pregunto dónde vive | Les pregunto dónde vive
// --- with an infinitive ---
What are you going to tell your mom? (informal) = ¿Qué le vas a decir a tu mamá? | ¿Qué la vas a decir a tu mamá? | ¿Qué les vas a decir a tu mamá? | ¿Qué le va a decir a tu mamá?
I want to give them a gift = Quiero darles un regalo | Quiero darlos un regalo | Quiero darle un regalo | Quiero les dar un regalo
I'm going to write to you tomorrow (informal) = Voy a escribirte mañana | Voy a escribirme mañana | Voy a te escribir mañana | Voy escribirte mañana
I don't tell anybody anything = No le digo nada a nadie | No le digo algo a nadie | No lo digo nada a nadie | No le digo nada a alguien
// --- double pronouns: me lo, te la, nos los ---
You give it to me (the ball, informal) = Me la das | Me lo das | La me das | Me la da # la pelota
Yes, he buys it for me (the clothes) = Sí, me la compra | Sí, me lo compra | Sí, la me compra | Sí, me la compro # la ropa
I buy it for you (the T-shirt, informal) = Te la compro | Te lo compro | La te compro | Se la compro
I show it to you (my room, informal) = Te lo enseño | Te la enseño | Lo te enseño | Se lo enseño
I pass it to you (the salt, informal) = Te la paso | Te lo paso | La te paso | Se la paso
We send them to you (the photos, informal) = Te las mandamos | Te los mandamos | Se las mandamos | Las te mandamos
They give them to us (the keys) = Nos las dan | Nos los dan | Las nos dan | Nos las da
The waiter brings it to us (the menu) = El mesero nos lo trae | El mesero nos la trae | El mesero lo nos trae | El mesero se lo trae
// --- le / les + lo = se lo ---
I give it to him (the book) = Se lo doy | Le lo doy | Se la doy | Lo se doy
I give it to her (the pizza) = Se la doy | Le la doy | Se lo doy | La se doy
I tell it to them (the secret) = Se lo digo | Les lo digo | Se la digo | Lo les digo
She lends them to him (the sneakers) = Se los presta | Le los presta | Se las presta | Los se presta # los tenis
We explain it to them (the problem) = Se lo explicamos | Les lo explicamos | Se la explicamos | Se lo explican
I sell it to him (the bike) = Se la vendo | Le la vendo | Se lo vendo | La se vendo
They bring them to us (the drinks) = Nos las traen | Nos los traen | Las nos traen | Se las traen
Can you explain it to me? (the homework, informal) = ¿Me la puedes explicar? | ¿Me lo puedes explicar? | ¿La me puedes explicar? | ¿Me la puede explicar? # la tarea
// --- double pronouns with an infinitive ---
Can you lend it to me? (the bike, informal) = ¿Me la puedes prestar? | ¿Me lo puedes prestar? | ¿La me puedes prestar? | ¿Me la puede prestar?
Can you lend it to me? (the phone, informal) = ¿Me lo puedes prestar? | ¿Me la puedes prestar? | ¿Lo me puedes prestar? | ¿Te lo puedes prestar?
I'm going to tell it to you tomorrow (the secret, informal) = Te lo voy a decir mañana | Lo te voy a decir mañana | Te la voy a decir mañana | Se lo voy a decir mañana
The phone? I'm going to give it to my brother = ¿El celular? Se lo voy a dar a mi hermano | ¿El celular? Le lo voy a dar a mi hermano | ¿El celular? Se la voy a dar a mi hermano | ¿El celular? Lo se voy a dar a mi hermano
The cake? We are going to give it to Grandma = ¿El pastel? Vamos a dárselo a la abuela | ¿El pastel? Vamos a dárlelo a la abuela | ¿El pastel? Vamos a dársela a la abuela | ¿El pastel? Vamos a se lo dar a la abuela
I want to show it to you (my new phone, informal) = Quiero enseñártelo | Quiero enseñártela | Quiero te lo enseñar | Quiero enseñárselo
`,
  b: `
It's my mom's birthday, so I'm going to buy her flowers = Es el cumpleaños de mi mamá, así que voy a comprarle flores | Es el cumpleaños de mi mamá, así que voy a comprarla flores | Es el cumpleaños de mi mamá, así que voy a comprarles flores | Es el cumpleaños de mi mamá, así que voy a le comprar flores
My friend needs my notebook, so I lend it to him = Mi amigo necesita mi cuaderno, así que se lo presto | Mi amigo necesita mi cuaderno, así que le lo presto | Mi amigo necesita mi cuaderno, así que se la presto | Mi amigo necesita mi cuaderno, así que lo se presto
The waitress brings us the check and we pay in cash = La mesera nos trae la cuenta y pagamos en efectivo | La mesera nos trae la cuenta y pagamos en efecto | La mesera les trae la cuenta y pagamos en efectivo | La mesera nos traen la cuenta y pagamos en efectivo
I have a new video game, but I don't lend it to my brother = Tengo un videojuego nuevo, pero no se lo presto a mi hermano | Tengo un videojuego nuevo, pero no le lo presto a mi hermano | Tengo un videojuego nuevo, pero no se la presto a mi hermano | Tengo un videojuego nuevo, pero se no lo presto a mi hermano
My grandparents always give us money for our birthday = Mis abuelos siempre nos dan dinero para nuestro cumpleaños | Mis abuelos siempre nos da dinero para nuestro cumpleaños | Mis abuelos siempre los dan dinero para nuestro cumpleaños | Mis abuelos siempre dan nos dinero para nuestro cumpleaños
Do you like my bracelet? I can lend it to you (informal) = ¿Te gusta mi pulsera? Te la puedo prestar | ¿Te gusta mi pulsera? Te lo puedo prestar | ¿Te gusta mi pulsera? La te puedo prestar | ¿Te gustas mi pulsera? Te la puedo prestar
When I don't understand, I ask the teacher (f.) for help = Cuando no entiendo, le pido ayuda a la maestra | Cuando no entiendo, le pregunto ayuda a la maestra | Cuando no entiendo, la pido ayuda a la maestra | Cuando no entiendo, le pide ayuda a la maestra
My dad makes us breakfast on Sundays = Mi papá nos hace el desayuno los domingos | Mi papá nos hacen el desayuno los domingos | Mi papá los hace el desayuno los domingos | Mi papá nos hace la desayuno los domingos
My head hurts, so I ask my mom for medicine = Me duele la cabeza, así que le pido una medicina a mi mamá | Me duelo la cabeza, así que le pido una medicina a mi mamá | Me duele la cabeza, así que la pido una medicina a mi mamá | Me duele la cabeza, así que le pregunto una medicina a mi mamá
These shoes are too small on me. Can you give them to my sister? (informal) = Estos zapatos me quedan pequeños. ¿Se los puedes dar a mi hermana? | Estos zapatos me quedan pequeños. ¿Le los puedes dar a mi hermana? | Estos zapatos me quedan pequeños. ¿Se las puedes dar a mi hermana? | Estos zapatos me quedan pequeños. ¿Se los puede dar a mi hermana?
We are going to tell Grandpa the news tonight = Vamos a contarle la noticia al abuelo esta noche | Vamos a contarla la noticia al abuelo esta noche | Vamos a contarles la noticia al abuelo esta noche | Vamos a le contar la noticia al abuelo esta noche
Every morning my dog brings me my shoes = Todas las mañanas mi perro me trae mis zapatos | Todas las mañanas mi perro me traes mis zapatos | Todas las mañanas mi perro mi trae mis zapatos | Todas las mañanas mi perro le trae mis zapatos
I want to give my friend (f.) a gift, but I don't know what to buy her = Quiero darle un regalo a mi amiga, pero no sé qué comprarle | Quiero darle un regalo a mi amiga, pero no sé qué comprarla | Quiero darla un regalo a mi amiga, pero no sé qué comprarle | Quiero darle un regalo a mi amiga, pero no conozco qué comprarle
My brother asks me for help with his homework = Mi hermano me pide ayuda con su tarea | Mi hermano me pregunta ayuda con su tarea | Mi hermano mi pide ayuda con su tarea | Mi hermano me pido ayuda con su tarea
`,
});

// ----- 22. Right now (estar + -ando) and comparisons -----
esLevel({
  id: "es-progressive-compare",
  english: "Right now (estar + -ing) and comparisons (more than, as... as)",
  spanish: "Ahora mismo (estar + gerundio) y comparaciones",
  words: `
// --- -ando / -iendo ---
speaking = hablando | hablendo | hablanto | hablar
eating = comiendo | comando | comiento | comer
writing = escribiendo | escribando | escribindo | escribir
reading = leyendo | leiendo | leendo | leer
sleeping = durmiendo | dormiendo | duermiendo | dormir
asking for = pidiendo | pediendo | pidendo | pedir
saying = diciendo | deciendo | dicendo | decir
playing (a game) = jugando | juegando | jugiendo | jugar
// --- comparison words ---
more... than = más... que | más... de | mucho... que | tan... que
less... than = menos... que | menos... de | poco... que | más... que
as... as = tan... como | tan... que | tanto... como | más... como
better = mejor | peor | mayor | menor
worse = peor | mejor | menor | pero
older (age) = mayor | menor | mejor | peor
younger = menor | mayor | menos | mejor
my older sister = mi hermana mayor | mi hermana menor | mi hermana mejor | mi hermano mayor
my younger brother = mi hermano menor | mi hermano mayor | mi hermano menos | mi hermana menor
the tallest girl = la chica más alta | la chica la más alta | la más alta chica | la chica más alto
the best student (m.) = el mejor estudiante | el más bueno estudiante | la mejor estudiante | el mejor estudiantes
// --- estar + -ando / -iendo ---
I'm eating = Estoy comiendo | Soy comiendo | Estoy comer | Está comiendo
She's reading a book = Está leyendo un libro | Está leiendo un libro | Es leyendo un libro | Estás leyendo un libro
The kids are sleeping = Los niños están durmiendo | Los niños están dormiendo | Los niños son durmiendo | Los niños está durmiendo
What are you doing? (informal) = ¿Qué estás haciendo? | ¿Qué eres haciendo? | ¿Qué estás hacer? | ¿Qué está haciendo?
I'm studying for the exam = Estoy estudiando para el examen | Estoy estudiendo para el examen | Soy estudiando para el examen | Estamos estudiando para el examen
We're watching a movie = Estamos viendo una película | Estamos veyendo una película | Somos viendo una película | Estamos viendo un película
It's raining right now = Está lloviendo ahora | Está llovendo ahora | Es lloviendo ahora | Están lloviendo ahora
My dad is cooking dinner = Mi papá está cocinando la cena | Mi papá es cocinando la cena | Mi papá está cocinendo la cena | Mi papá están cocinando la cena
They're playing soccer in the park = Están jugando fútbol en el parque | Están juegando fútbol en el parque | Son jugando fútbol en el parque | Está jugando fútbol en el parque
The baby is crying = El bebé está llorando | El bebé es llorando | El bebé está llorendo | El bebé están llorando
What is she saying? = ¿Qué está diciendo? | ¿Qué está deciendo? | ¿Qué es diciendo? | ¿Qué están diciendo?
He's asking for the check = Está pidiendo la cuenta | Está pediendo la cuenta | Está preguntando la cuenta | Es pidiendo la cuenta
Who is following us? = ¿Quién nos está siguiendo? | ¿Quién nos está seguiendo? | ¿Quién nos es siguiendo? | ¿Quién los está siguiendo?
Are you listening to me? (informal) = ¿Me estás escuchando? | ¿Te estás escuchando? | ¿Me estás escuchendo? | ¿Me eres escuchando?
I'm getting dressed = Me estoy vistiendo | Me estoy vestiendo | Me soy vistiendo | Se está vistiendo
She's writing a message to her friend (f.) = Le está escribiendo un mensaje a su amiga | Le está escribando un mensaje a su amiga | Le es escribiendo un mensaje a su amiga | Le están escribiendo un mensaje a su amiga
We're waiting for the bus = Estamos esperando el autobús | Estamos esperiendo el autobús | Somos esperando el autobús | Estamos esperando por el autobús
// --- más / menos ... que ---
My brother is taller than me = Mi hermano es más alto que yo | Mi hermano es más alto que mí | Mi hermano es más alto de yo | Mi hermano es más alta que yo
Math is more difficult than history = Las matemáticas son más difíciles que la historia | Las matemáticas son más difícil que la historia | Las matemáticas son más difíciles de la historia | Las matemáticas son menos difíciles que la historia
This phone is less expensive than that one = Este celular es menos caro que ese | Este celular es más caro que ese | Este celular es menos caro de ese | Este celular es menos cara que ese
My cat sleeps more than me = Mi gato duerme más que yo | Mi gato duerme más de yo | Mi gato duerme más que mí | Mi gato dorme más que yo
I have more than three cousins = Tengo más de tres primos | Tengo más que tres primos | Tengo menos de tres primos | Tengo más de tres primo
We have less homework than you all = Tenemos menos tarea que ustedes | Tenemos menos tarea de ustedes | Tenemos más tarea que ustedes | Tienen menos tarea que ustedes
Brazil is bigger than Mexico = Brasil es más grande que México | Brasil es más grande de México | Brasil es menos grande que México | Brasil es tan grande que México
Today it's colder than yesterday = Hoy hace más frío que ayer | Hoy es más frío que ayer | Hoy hace más frío de ayer | Hoy hace menos frío que ayer
// --- tan / tanto ... como ---
I'm as tall as my dad = Soy tan alto como mi papá | Soy tan alto que mi papá | Soy tanto alto como mi papá | Soy tan alto como mí papá || Soy tan alta como mi papá | Soy tan alta que mi papá | Soy tanta alta como mi papá | Soy tan alta como mí papá
Ana is as smart as Pedro = Ana es tan inteligente como Pedro | Ana es tanto inteligente como Pedro | Ana es tan inteligente que Pedro | Ana es tan inteligente de Pedro
I have as many books as you (informal) = Tengo tantos libros como tú | Tengo tantos libros como tu | Tengo tan libros como tú | Tengo tantas libros como tú
She has as much homework as I do = Tiene tanta tarea como yo | Tiene tanto tarea como yo | Tiene tan tarea como yo | Tiene tanta tarea que yo
I study as much as my sister = Estudio tanto como mi hermana | Estudio tan como mi hermana | Estudio tanta como mi hermana | Estudio tanto que mi hermana
The bus isn't as fast as the train = El autobús no es tan rápido como el tren | El autobús no es tanto rápido como el tren | El autobús no es tan rápido que el tren | El autobús no es tan rápida como el tren
// --- mejor, peor, mayor, menor ---
This pizza is better than that one = Esta pizza es mejor que esa | Esta pizza es más mejor que esa | Esta pizza es mejor de esa | Esta pizza es peor que esa
Your team plays worse than my team (informal) = Tu equipo juega peor que mi equipo | Tu equipo juega mejor que mi equipo | Tu equipo juega peor de mi equipo | Tu equipo juegan peor que mi equipo
My cousin (f.) is two years older than me = Mi prima es dos años mayor que yo | Mi prima es dos años menor que yo | Mi prima es dos años mayor de yo | Mi primo es dos años mayor que yo
Lucas is the oldest in the family = Lucas es el mayor de la familia | Lucas es el menor de la familia | Lucas es la mayor de la familia | Lucas es el más mayor de la familia
// --- el más / la más ---
She is the tallest in the class = Es la más alta de la clase | Es el más alto de la clase | Es la más alta que la clase | Es la mayor alta de la clase
It's the best restaurant in the city = Es el mejor restaurante de la ciudad | Es el más bueno restaurante de la ciudad | Es el mejor restaurante que la ciudad | Es la mejor restaurante de la ciudad
This is the worst day of my life = Este es el peor día de mi vida | Este es el más malo día de mi vida | Este es la peor día de mi vida | Este es el peor día que mi vida
Who is the funniest in your family? (informal) = ¿Quién es el más chistoso de tu familia? | ¿Quién es el más chistoso que tu familia? | ¿Quién es más el chistoso de tu familia? | ¿Quién es el mayor chistoso de tu familia?
They are the cheapest shoes in the store = Son los zapatos más baratos de la tienda | Son los zapatos más baratas de la tienda | Son los más zapatos baratos de la tienda | Son los zapatos más baratos que la tienda
// --- -ísimo ---
The test is super easy = El examen es facilísimo | El examen es facilísima | El examen es muy facilísimo | El examen es dificilísimo
The food is really, really tasty = La comida está riquísima | La comida está riquísimo | La comida está muy riquísima | La comida está ricísima
The movie is super boring = La película es aburridísima | La película es aburridísimo | La película es muy aburridísima | La película es aburrísima
I'm super tired = Estoy cansadísimo | Soy cansadísimo | Estoy muy cansadísimo | Estás cansadísimo || Estoy cansadísima | Soy cansadísima | Estoy muy cansadísima | Estás cansadísima
These sneakers are really, really expensive = Estos tenis son carísimos | Estos tenis son carísimas | Estos tenis son muy carísimos | Estos tenis son caroísimos
`,
  b: `
My little brother is playing video games instead of doing his homework = Mi hermano menor está jugando videojuegos en vez de hacer su tarea | Mi hermano menor está juegando videojuegos en vez de hacer su tarea | Mi hermano menor es jugando videojuegos en vez de hacer su tarea | Mi hermano mayor está jugando videojuegos en vez de hacer su tarea
We're eating at the cheapest restaurant in town = Estamos comiendo en el restaurante más barato de la ciudad | Estamos comiendo en el más barato restaurante de la ciudad | Somos comiendo en el restaurante más barato de la ciudad | Estamos comiendo en el restaurante más barato que la ciudad
My mom is making a cake for my birthday = Mi mamá está haciendo un pastel para mi cumpleaños | Mi mamá está hacendo un pastel para mi cumpleaños | Mi mamá es haciendo un pastel para mi cumpleaños | Mi mamá está haciendo una pastel para mi cumpleaños
It's raining, so I'm staying home = Está lloviendo, así que me quedo en casa | Es lloviendo, así que me quedo en casa | Está lloviendo, así que se queda en casa | Está lloviendo, así que me quedo a casa
This T-shirt is cheaper than that one, but I like it less = Esta camiseta es más barata que esa, pero me gusta menos | Esta camiseta es más barato que esa, pero me gusta menos | Esta camiseta es más barata de esa, pero me gusta menos | Esta camiseta es más barata que esa, pero me gusta menor
My sister is older than me, but I'm taller than her = Mi hermana es mayor que yo, pero yo soy más alto que ella | Mi hermana es menor que yo, pero yo soy más alto que ella | Mi hermana es mayor que mí, pero yo soy más alto que ella | Mi hermana es más mayor que yo, pero yo soy más alto que ella || Mi hermana es mayor que yo, pero yo soy más alta que ella | Mi hermana es menor que yo, pero yo soy más alta que ella | Mi hermana es mayor que mí, pero yo soy más alta que ella | Mi hermana es más mayor que yo, pero yo soy más alta que ella
Who are you talking to on the phone? (informal) = ¿Con quién estás hablando por teléfono? | ¿Quién estás hablando por teléfono? | ¿Con quién eres hablando por teléfono? | ¿Con quién está hablando por teléfono?
The kids are sleeping, so we speak very quietly = Los niños están durmiendo, así que hablamos en voz baja | Los niños están dormiendo, así que hablamos en voz baja | Los niños son durmiendo, así que hablamos en voz baja | Los niños están durmiendo, así que hablan en voz baja
For me, Spanish is easier than math = Para mí, el español es más fácil que las matemáticas | Para mi, el español es más fácil que las matemáticas | Para mí, el español es más fácil de las matemáticas | Para mí, el español es más fácil como las matemáticas
My best friend (f.) lives closer to the school than I do = Mi mejor amiga vive más cerca de la escuela que yo | Mi mejor amiga vive más cerca de la escuela de yo | Mi mejor amiga vive más lejos de la escuela que yo | Mi más buena amiga vive más cerca de la escuela que yo
I'm waiting for my friends, but they're always late = Estoy esperando a mis amigos, pero siempre llegan tarde | Estoy esperando mis amigos, pero siempre llegan tarde | Estoy esperando a mis amigos, pero siempre llega tarde | Soy esperando a mis amigos, pero siempre llegan tarde
These shoes are the most comfortable in the store = Estos zapatos son los más cómodos de la tienda | Estos zapatos son las más cómodas de la tienda | Estos zapatos son más cómodos de la tienda | Estos zapatos son los mejores cómodos de la tienda
Today it's hotter than yesterday, and I'm super thirsty = Hoy hace más calor que ayer y tengo muchísima sed | Hoy es más calor que ayer y tengo muchísima sed | Hoy hace más calor de ayer y tengo muchísima sed | Hoy hace más calor que ayer y tengo muchísimo sed
My dad is getting dressed for work = Mi papá se está vistiendo para el trabajo | Mi papá me está vistiendo para el trabajo | Mi papá se está vestiendo para el trabajo | Mi papá se es vistiendo para el trabajo
`,
});

// ----- 23. Preterite: regular verbs -----
esLevel({
  id: "es-preterite",
  english: "The past (preterite): regular verbs",
  spanish: "El pretérito: verbos regulares",
  words: `
// --- time words ---
last night = anoche | esta noche | ayer | antenoche
last week = la semana pasada | la próxima semana | el semana pasado | la semana pasado
last year = el año pasado | el próximo año | la año pasada | el año que viene
the day before yesterday = anteayer | pasado mañana | ayer | anoche
// --- -ar verbs ---
I spoke = hablé | hablo | habló | hablaste # hablar
he spoke = habló | hablo | hablé | hablaron # hablar
you (informal) bought = compraste | comprastes | compró | compré # comprar
they danced = bailaron | bailamos | bailó | bailan # bailar
// --- -er / -ir verbs ---
you (informal) ate = comiste | comistes | comió | comí # comer
they ate = comieron | comimos | comió | comen # comer
I lived = viví | vivo | vivió | viviste # vivir
we wrote = escribimos | escribieron | escribí | escribió # escribir
she opened = abrió | abrí | abre | abrieron # abrir
// --- -car / -gar / -zar (yo forms) ---
I looked for = busqué | buscé | buscó | busco # buscar
I arrived = llegué | llegé | llegó | llego # llegar
I started = empecé | empezé | empezó | empiezo # empezar
I played (a sport) = jugué | jugé | jugó | juego # jugar
I paid = pagué | pagé | pagó | pago # pagar
I played (an instrument) = toqué | tocé | tocó | toco # tocar
I had lunch = almorcé | almorzé | almorzó | almuerzo # almorzar
// --- sentences ---
Yesterday I studied a lot = Ayer estudié mucho | Ayer estudio mucho | Ayer estudió mucho | Ayer estudiaste mucho
Last night we watched a movie = Anoche miramos una película | Anoche miraron una película | Anoche miré una película | Anoche mira una película
She called me last night = Me llamó anoche | Me llamo anoche | Me llamé anoche | Me llamaron anoche
Did you buy the tickets? (informal) = ¿Compraste los boletos? | ¿Compré los boletos? | ¿Compró los boletos? | ¿Comprastes los boletos?
Last year they traveled to Peru = El año pasado viajaron a Perú | El año pasado viajamos a Perú | El año pasado viajó a Perú | El año pasado viajan a Perú
This morning I arrived late to class = Esta mañana llegué tarde a clase | Esta mañana llegé tarde a clase | Esta mañana llegó tarde a clase | Esta mañana llego tarde a clase
Last Saturday I played soccer with my friends = El sábado pasado jugué fútbol con mis amigos | El sábado pasado jugé fútbol con mis amigos | El sábado pasado jugó fútbol con mis amigos | El sábado pasado juego fútbol con mis amigos
Yesterday I paid with a card = Ayer pagué con tarjeta | Ayer pagé con tarjeta | Ayer pagó con tarjeta | Ayer pago con tarjeta
I already paid the check = Ya pagué la cuenta | Ya pagé la cuenta | Ya pagó la cuenta | Ya pago la cuenta
Yesterday I looked for my keys all day = Ayer busqué mis llaves todo el día | Ayer buscé mis llaves todo el día | Ayer buscó mis llaves todo el día | Ayer busco mis llaves todo el día
Last week I started a new book = La semana pasada empecé un libro nuevo | La semana pasada empezé un libro nuevo | La semana pasada empezó un libro nuevo | La semana pasada empiezo un libro nuevo
On Sunday I had lunch with my grandma = El domingo almorcé con mi abuela | El domingo almorzé con mi abuela | El domingo almorzó con mi abuela | El domingo almuerzo con mi abuela
At the party I played the guitar = En la fiesta toqué la guitarra | En la fiesta tocé la guitarra | En la fiesta tocó la guitarra | En la fiesta jugué la guitarra
Last summer I took a lot of photos at the beach = El verano pasado saqué muchas fotos en la playa | El verano pasado sacé muchas fotos en la playa | El verano pasado sacó muchas fotos en la playa | El verano pasado saco muchas fotos en la playa
Yesterday I practiced the piano for an hour = Ayer practiqué el piano una hora | Ayer practicé el piano una hora | Ayer practicó el piano una hora | Ayer practico el piano una hora
Last Saturday we danced all night at the party = El sábado pasado bailamos toda la noche en la fiesta | El sábado pasado bailaron toda la noche en la fiesta | El sábado pasado bailé toda la noche en la fiesta | El sábado pasado bailamos todo la noche en la fiesta
Last night we ate pizza = Anoche comimos pizza | Anoche comemos pizza | Anoche comieron pizza | Anoche comí pizza
Did you all learn a lot yesterday? = ¿Aprendieron mucho ayer? | ¿Aprendimos mucho ayer? | ¿Aprendió mucho ayer? | ¿Aprenden mucho ayer?
My grandparents lived in Mexico for ten years = Mis abuelos vivieron en México diez años | Mis abuelos vivimos en México diez años | Mis abuelos vivió en México diez años | Mis abuelos viven en México diez años
Yesterday I wrote an email to the teacher (f.) = Ayer le escribí un correo a la maestra | Ayer le escribió un correo a la maestra | Ayer la escribí un correo a la maestra | Ayer le escribo un correo a la maestra
Who opened the window? = ¿Quién abrió la ventana? | ¿Quién abrí la ventana? | ¿Quién abre la ventana? | ¿Quién abrieron la ventana?
This morning I received a message from Ana = Esta mañana recibí un mensaje de Ana | Esta mañana recibió un mensaje de Ana | Esta mañana recibo un mensaje de Ana | Esta mañana recibiste un mensaje de Ana
Last night they decided to stay home = Anoche decidieron quedarse en casa | Anoche decidimos quedarse en casa | Anoche decidió quedarse en casa | Anoche deciden quedarse en casa
Last month we sold our old car = El mes pasado vendimos nuestro carro viejo | El mes pasado vendieron nuestro carro viejo | El mes pasado vendemos nuestro carro viejo | El mes pasado vendimos nuestra carro viejo
Did you understand the lesson? (informal) = ¿Entendiste la lección? | ¿Entiendiste la lección? | ¿Entendió la lección? | ¿Entendistes la lección?
I didn't understand anything = No entendí nada | No entendió nada | No entiendo nada | No entendí algo
Yesterday I lost my phone = Ayer perdí mi celular | Ayer pierdí mi celular | Ayer perdió mi celular | Ayer pierdo mi celular
Last night he came back home at ten = Anoche volvió a casa a las diez | Anoche vuelvió a casa a las diez | Anoche volví a casa a las diez | Anoche vuelve a casa a las diez
Yesterday I ran five kilometers = Ayer corrí cinco kilómetros | Ayer corrió cinco kilómetros | Ayer corro cinco kilómetros | Ayer corriste cinco kilómetros
Last Friday she went out with her friends (f.) = El viernes pasado salió con sus amigas | El viernes pasado salí con sus amigas | El viernes pasado sale con sus amigas | El viernes pasado salió con su amigas
This morning I got up early = Esta mañana me levanté temprano | Esta mañana me levantó temprano | Esta mañana se levantó temprano | Esta mañana me levanto temprano
Yesterday we woke up at six = Ayer nos despertamos a las seis | Ayer se despertaron a las seis | Ayer nos despertaron a las seis | Ayer me desperté a las seis
Last night my sisters shared a pizza = Anoche mis hermanas compartieron una pizza | Anoche mis hermanas compartimos una pizza | Anoche mis hermanas compartió una pizza | Anoche mis hermanas comparten una pizza
What did you eat for breakfast this morning? (informal) = ¿Qué desayunaste esta mañana? | ¿Qué desayunó esta mañana? | ¿Qué desayunas esta mañana? | ¿Qué desayunastes esta mañana?
Did you find your backpack? (formal) = ¿Encontró su mochila? | ¿Encontraste su mochila? | ¿Encuentró su mochila? | ¿Encontré su mochila?
Today the class started at eight = Hoy la clase empezó a las ocho | Hoy la clase empecé a las ocho | Hoy la clase empezaron a las ocho | Hoy la clase empezó a la ocho
Yesterday it rained all day = Ayer llovió todo el día | Ayer llueve todo el día | Ayer llovieron todo el día | Ayer llovió toda el día
Yesterday they didn't call us = Ayer no nos llamaron | Ayer no nos llamamos | Ayer no los llamaron | Ayer no nos llamó
I liked the concert a lot = Me gustó mucho el concierto | Me gusté mucho el concierto | Me gustaron mucho el concierto | Me gusta mucho el concierto
I loved the shoes = Me encantaron los zapatos | Me encantó los zapatos | Me encanté los zapatos | Me encantan los zapatos
Did you all like the movie? = ¿Les gustó la película? | ¿Les gustaron la película? | ¿Le gustó la película? | ¿Les gusta la película?
Last year my cousin (m.) learned to drive = El año pasado mi primo aprendió a manejar | El año pasado mi primo aprendí a manejar | El año pasado mi primo aprende a manejar | El año pasado mi primo aprendió manejar
`,
  b: `
Last night I ate too much and today my stomach hurts = Anoche comí demasiado y hoy me duele el estómago | Anoche comió demasiado y hoy me duele el estómago | Anoche comí demasiado y hoy me duelo el estómago | Anoche como demasiado y hoy me duele el estómago
Yesterday I bought a jacket and I paid in cash = Ayer compré una chaqueta y pagué en efectivo | Ayer compré una chaqueta y pagé en efectivo | Ayer compró una chaqueta y pagó en efectivo | Ayer compro una chaqueta y pago en efectivo
Last weekend my friends and I played video games all afternoon = El fin de semana pasado mis amigos y yo jugamos videojuegos toda la tarde | El fin de semana pasado mis amigos y yo jugaron videojuegos toda la tarde | El fin de semana pasado mis amigos y yo jugué videojuegos toda la tarde | El fin de semana pasado mis amigos y yo jugamos videojuegos todo la tarde
This morning I got up late and I arrived late to school = Esta mañana me levanté tarde y llegué tarde a la escuela | Esta mañana me levanté tarde y llegé tarde a la escuela | Esta mañana me levanto tarde y llego tarde a la escuela | Esta mañana me levantó tarde y llegó tarde a la escuela
Yesterday my mom called me, but I didn't answer the phone = Ayer mi mamá me llamó, pero no contesté el teléfono | Ayer mi mamá me llamé, pero no contestó el teléfono | Ayer mi mamá la llamó, pero no contesté el teléfono | Ayer mi mamá me llama, pero no contesto el teléfono
Did you like the soup? I didn't (informal) = ¿Te gustó la sopa? A mí no | ¿Te gustó la sopa? Yo no gusté | ¿Te gustaste la sopa? A mí no | ¿Te gustó la sopa? A mi no
Last year we moved to a small apartment = El año pasado nos mudamos a un departamento pequeño | El año pasado se mudaron a un departamento pequeño | El año pasado nos mudamos a una departamento pequeño | El año pasado nos mudamos en un departamento pequeño
Last night my dad cooked dinner and I washed the dishes = Anoche mi papá cocinó la cena y yo lavé los platos | Anoche mi papá cociné la cena y yo lavó los platos | Anoche mi papá cocina la cena y yo lavo los platos | Anoche mi papá cocinó la cena y yo lavó los platos
Yesterday I sent you a message, but you didn't answer me (informal) = Ayer te mandé un mensaje, pero no me contestaste | Ayer te mandé un mensaje, pero no me contestó | Ayer te mando un mensaje, pero no me contestas | Ayer te mandé un mensaje, pero no te contestaste
Last night the movie started at nine and ended at eleven = Anoche la película empezó a las nueve y terminó a las once | Anoche la película empecé a las nueve y terminé a las once | Anoche la película empieza a las nueve y termina a las once | Anoche la película empezó a la nueve y terminó a las once
Last summer my cousins traveled to Costa Rica and swam in the sea = El verano pasado mis primos viajaron a Costa Rica y nadaron en el mar | El verano pasado mis primos viajamos a Costa Rica y nadamos en el mar | El verano pasado mis primos viajó a Costa Rica y nadó en el mar | El verano pasado mis primos viajan a Costa Rica y nadan en el mar
Yesterday I looked for the remote control everywhere = Ayer busqué el control remoto por todas partes | Ayer buscé el control remoto por todas partes | Ayer buscó el control remoto por todas partes | Ayer busco el control remoto por todas partes
On Saturday we ate at a Mexican restaurant and the waiter recommended the tacos to us = El sábado comimos en un restaurante mexicano y el mesero nos recomendó los tacos | El sábado comimos en un restaurante mexicano y el mesero nos recomendé los tacos | El sábado comimos en un restaurante mexicano y el mesero los recomendó los tacos | El sábado comimos en un restaurante mexicano y el mesero nos recomienda los tacos
Did you finish your homework? Yes, I finished it an hour ago (informal) = ¿Terminaste tu tarea? Sí, la terminé hace una hora | ¿Terminaste tu tarea? Sí, lo terminé hace una hora | ¿Terminaste tu tarea? Sí, la terminó hace una hora | ¿Terminastes tu tarea? Sí, la terminé hace una hora
`,
});

// ----- 24. Preterite: irregular verbs -----
esLevel({
  id: "es-preterite-irregular",
  english: "The past (preterite): irregular verbs (fui, tuve, hice, dije)",
  spanish: "El pretérito: verbos irregulares (fui, tuve, hice, dije)",
  words: `
// --- ir / ser ---
I went = fui | fue | voy | fuiste # ir
she went = fue | fui | va | fueron # ir
we went = fuimos | fueron | vamos | fue # ir
they went = fueron | fuimos | van | fue # ir
// --- other irregular forms ---
I did / I made = hice | hací | hizo | hago # hacer
she did / she made = hizo | hició | hice | hace # hacer
I came = vine | viní | vino | vengo # venir
he came = vino | vine | venió | viene # venir
I said = dije | decí | dijo | digo # decir
they said = dijeron | dijieron | dijimos | dicen # decir
I brought = traje | traí | trajo | traigo # traer
they brought = trajeron | trajieron | traeron | traen # traer
I gave = di | dio | doy | diste # dar
I saw = vi | vio | veo | viste # ver
he read = leyó | leió | lee | leí # leer
she slept = durmió | dormió | duerme | dormí # dormir
he ordered (food) = pidió | pedió | pide | pedí # pedir
// --- ir / ser in sentences ---
Yesterday I went to the movies = Ayer fui al cine | Ayer fue al cine | Ayer voy al cine | Ayer fui a el cine
Last summer we went to the beach = El verano pasado fuimos a la playa | El verano pasado fueron a la playa | El verano pasado vamos a la playa | El verano pasado fuimos al playa
Where did you go on Saturday? (informal) = ¿Adónde fuiste el sábado? | ¿Adónde fue el sábado? | ¿Adónde vas el sábado? | ¿Adónde fuistes el sábado?
Did you all go to the concert last night? = ¿Fueron al concierto anoche? | ¿Fuimos al concierto anoche? | ¿Van al concierto anoche? | ¿Fue al concierto anoche?
Yesterday was a great day = Ayer fue un día increíble | Ayer fue una día increíble | Ayer fui un día increíble | Ayer es un día increíble
Last night's party was fantastic = La fiesta de anoche fue fantástica | La fiesta de anoche fue fantástico | La fiesta de anoche fui fantástica | La fiesta de anoche es fantástica
// --- tener, estar ---
Yesterday I had a math test = Ayer tuve un examen de matemáticas | Ayer tuvo un examen de matemáticas | Ayer tengo un examen de matemáticas | Ayer tení un examen de matemáticas
Last night we had to walk home = Anoche tuvimos que caminar a casa | Anoche tuvieron que caminar a casa | Anoche tenemos que caminar a casa | Anoche tuvimos de caminar a casa
Where were you yesterday afternoon? (informal) = ¿Dónde estuviste ayer en la tarde? | ¿Dónde fuiste ayer en la tarde? | ¿Dónde estuvo ayer en la tarde? | ¿Dónde estás ayer en la tarde?
Last month I was sick for a week = El mes pasado estuve enfermo una semana | El mes pasado fui enfermo una semana | El mes pasado estuvo enfermo una semana | El mes pasado estoy enfermo una semana || El mes pasado estuve enferma una semana | El mes pasado fui enferma una semana | El mes pasado estuvo enferma una semana | El mes pasado estoy enferma una semana
Last weekend I was at my grandma's house = El fin de semana pasado estuve en la casa de mi abuela | El fin de semana pasado fui en la casa de mi abuela | El fin de semana pasado estuvo en la casa de mi abuela | El fin de semana pasado estoy en la casa de mi abuela
// --- hacer, poder, poner, querer ---
What did you do last weekend? (informal) = ¿Qué hiciste el fin de semana pasado? | ¿Qué hizo el fin de semana pasado? | ¿Qué haciste el fin de semana pasado? | ¿Qué hiciste el fin de semana pasada?
Last night I did my homework after dinner = Anoche hice la tarea después de cenar | Anoche hizo la tarea después de cenar | Anoche hací la tarea después de cenar | Anoche hago la tarea después de cenar
Yesterday my mom made a chocolate cake = Ayer mi mamá hizo un pastel de chocolate | Ayer mi mamá hice un pastel de chocolate | Ayer mi mamá hició un pastel de chocolate | Ayer mi mamá hace un pastel de chocolate
Last night I couldn't sleep = Anoche no pude dormir | Anoche no podí dormir | Anoche no pudo dormir | Anoche no puedo dormir
Where did you put my keys? (informal) = ¿Dónde pusiste mis llaves? | ¿Dónde poniste mis llaves? | ¿Dónde puso mis llaves? | ¿Dónde pones mis llaves?
This morning I put the milk in the fridge = Esta mañana puse la leche en el refrigerador | Esta mañana poní la leche en el refrigerador | Esta mañana puso la leche en el refrigerador | Esta mañana pongo la leche en el refrigerador
Yesterday my dog refused to eat = Ayer mi perro no quiso comer | Ayer mi perro no quizo comer | Ayer mi perro no querió comer | Ayer mi perro no quiere comer # querer
// --- venir, decir, traer ---
On Sunday my cousins came to my house = El domingo mis primos vinieron a mi casa | El domingo mis primos venieron a mi casa | El domingo mis primos vino a mi casa | El domingo mis primos vinimos a mi casa
Why didn't you come to the party last night? (informal) = ¿Por qué no viniste a la fiesta anoche? | ¿Por qué no veniste a la fiesta anoche? | ¿Por qué no vino a la fiesta anoche? | ¿Por qué no vienes a la fiesta anoche?
What did she tell you? (informal) = ¿Qué te dijo? | ¿Qué te dije? | ¿Qué te dició? | ¿Qué te dice?
They told me the truth = Me dijeron la verdad | Me dijieron la verdad | Me dijimos la verdad | Me dicen la verdad
I said no = Dije que no | Dijo que no | Digo que no | Decí que no
Who brought the drinks? = ¿Quién trajo las bebidas? | ¿Quién traí las bebidas? | ¿Quién trajeron las bebidas? | ¿Quién trae las bebidas?
Yesterday I brought my guitar to the party = Ayer traje mi guitarra a la fiesta | Ayer traí mi guitarra a la fiesta | Ayer trajo mi guitarra a la fiesta | Ayer traigo mi guitarra a la fiesta
// --- saber (found out), dar, ver ---
When did you find out the news? (informal) = ¿Cuándo supiste la noticia? | ¿Cuándo sabiste la noticia? | ¿Cuándo supo la noticia? | ¿Cuándo sabes la noticia? # saber
I found out yesterday = Lo supe ayer | Lo sabí ayer | Lo supo ayer | Lo sé ayer # saber
For my birthday my grandpa gave me twenty dollars = Para mi cumpleaños mi abuelo me dio veinte dólares | Para mi cumpleaños mi abuelo me di veinte dólares | Para mi cumpleaños mi abuelo mi dio veinte dólares | Para mi cumpleaños mi abuelo me dieron veinte dólares
Last week we gave him a gift = La semana pasada le dimos un regalo | La semana pasada le dieron un regalo | La semana pasada lo dimos un regalo | La semana pasada le damos un regalo
Yesterday I saw your brother at the mall = Ayer vi a tu hermano en el centro comercial | Ayer vi tu hermano en el centro comercial | Ayer vio a tu hermano en el centro comercial | Ayer veo a tu hermano en el centro comercial
Did you see the game last night? (informal) = ¿Viste el partido anoche? | ¿Vio el partido anoche? | ¿Ves el partido anoche? | ¿Vistes el partido anoche?
On Friday we saw a very funny movie = El viernes vimos una película muy chistosa | El viernes vieron una película muy chistosa | El viernes vemos una película muy chistosa | El viernes vimos un película muy chistosa
// --- leyó, durmió, pidió ---
She read the whole book in one day = Leyó todo el libro en un día | Leió todo el libro en un día | Leí todo el libro en un día | Lee todo el libro en un día
This morning they read the news = Esta mañana leyeron las noticias | Esta mañana leieron las noticias | Esta mañana leímos las noticias | Esta mañana leen las noticias
Last night the baby slept all night = Anoche el bebé durmió toda la noche | Anoche el bebé dormió toda la noche | Anoche el bebé duerme toda la noche | Anoche el bebé durmieron toda la noche
On Saturday we slept ten hours = El sábado dormimos diez horas | El sábado durmimos diez horas | El sábado durmieron diez horas | El sábado dormí diez horas
Last night at the restaurant my dad ordered fish = Anoche en el restaurante mi papá pidió pescado | Anoche en el restaurante mi papá pedió pescado | Anoche en el restaurante mi papá pidió pez | Anoche en el restaurante mi papá pide pescado
They asked for the check = Pidieron la cuenta | Pedieron la cuenta | Preguntaron la cuenta | Pidimos la cuenta
She had a lot of fun at the party = Se divirtió mucho en la fiesta | Se divertió mucho en la fiesta | Me divertí mucho en la fiesta | Se divierte mucho en la fiesta # divertirse
Yesterday he felt sick after lunch = Ayer se sintió mal después del almuerzo | Ayer se sentió mal después del almuerzo | Ayer se sentó mal después del almuerzo | Ayer se siente mal después del almuerzo # sentirse
`,
  b: `
Last Saturday we went to the mall and I bought some sneakers = El sábado pasado fuimos al centro comercial y compré unos tenis | El sábado pasado fueron al centro comercial y compró unos tenis | El sábado pasado vamos al centro comercial y compro unos tenis | El sábado pasado fuimos a el centro comercial y compré unos tenis
Last night my friends came to my house and brought a pizza = Anoche mis amigos vinieron a mi casa y trajeron una pizza | Anoche mis amigos venieron a mi casa y trajieron una pizza | Anoche mis amigos vinieron a mi casa y trajimos una pizza | Anoche mis amigos vienen a mi casa y traen una pizza
I told my mom the truth, but she didn't believe me = Le dije la verdad a mi mamá, pero no me creyó | La dije la verdad a mi mamá, pero no me creyó | Le dije la verdad a mi mamá, pero no me creí | Le dijo la verdad a mi mamá, pero no me creyó
Yesterday I had a terrible headache and I couldn't go to school = Ayer tuve un dolor de cabeza terrible y no pude ir a la escuela | Ayer tuvo un dolor de cabeza terrible y no pudo ir a la escuela | Ayer tuve un dolor de cabeza terrible y no podí ir a la escuela | Ayer tengo un dolor de cabeza terrible y no puedo ir a la escuela
What did you order at the restaurant? I ordered the chicken (informal) = ¿Qué pediste en el restaurante? Pedí el pollo | ¿Qué pidiste en el restaurante? Pedí el pollo | ¿Qué pediste en el restaurante? Pidí el pollo | ¿Qué pidió en el restaurante? Pidió el pollo
On Friday my little sister slept at my grandparents' house = El viernes mi hermana menor durmió en la casa de mis abuelos | El viernes mi hermana menor dormió en la casa de mis abuelos | El viernes mi hermana mayor durmió en la casa de mis abuelos | El viernes mi hermana menor duerme en la casa de mis abuelos
On Sunday I saw the movie, but I didn't like it = El domingo vi la película, pero no me gustó | El domingo vi la película, pero no me gusté | El domingo vio la película, pero no me gustó | El domingo veo la película, pero no me gusta
Where did you put the shirt I gave you? (informal) = ¿Dónde pusiste la camisa que te di? | ¿Dónde poniste la camisa que te di? | ¿Dónde pusiste la camisa que te dio? | ¿Dónde pones la camisa que te doy?
Last year my sister was the best player on the team = El año pasado mi hermana fue la mejor jugadora del equipo | El año pasado mi hermana fue el mejor jugador del equipo | El año pasado mi hermana fue la más buena jugadora del equipo | El año pasado mi hermana fui la mejor jugadora del equipo
Yesterday we were at the beach for three hours and had a lot of fun = Ayer estuvimos en la playa tres horas y nos divertimos mucho | Ayer fuimos en la playa tres horas y nos divertimos mucho | Ayer estuvieron en la playa tres horas y se divirtieron mucho | Ayer estuvimos en la playa tres horas y nos divirtimos mucho
This morning my dad read the newspaper and then he made breakfast = Esta mañana mi papá leyó el periódico y luego hizo el desayuno | Esta mañana mi papá leió el periódico y luego hició el desayuno | Esta mañana mi papá leyó el periódico y luego hice el desayuno | Esta mañana mi papá lee el periódico y luego hace el desayuno
When I found out the news, I called my best friend (f.) = Cuando supe la noticia, llamé a mi mejor amiga | Cuando sabí la noticia, llamé a mi mejor amiga | Cuando supe la noticia, llamé mi mejor amiga | Cuando supe la noticia, llamó a mi mejor amiga
Last night the waiter brought us the food, but he forgot the drinks = Anoche el mesero nos trajo la comida, pero olvidó las bebidas | Anoche el mesero nos traje la comida, pero olvidó las bebidas | Anoche el mesero nos trajo la comida, pero olvidé las bebidas | Anoche el mesero nos traió la comida, pero olvidó las bebidas
Last month I gave my old phone to my brother = El mes pasado le di mi celular viejo a mi hermano | El mes pasado le dio mi celular viejo a mi hermano | El mes pasado lo di mi celular viejo a mi hermano | El mes pasado le doy mi celular viejo a mi hermano
Last night my parents went to a concert and came back very late = Anoche mis papás fueron a un concierto y volvieron muy tarde | Anoche mis papás fuimos a un concierto y volvimos muy tarde | Anoche mis papás fueron a un concierto y vuelvieron muy tarde | Anoche mis papás van a un concierto y vuelven muy tarde
`,
});

// ----- 25. Imperfect -----
esLevel({
  id: "es-imperfect",
  english: "Imperfect: used to, was -ing, descriptions in the past",
  spanish: "Imperfecto: lo que hacía, lo que pasaba, cómo era",
  words: `
// --- regular forms ---
I used to talk = hablaba | hablé | hablo | hablaban # hablar
we used to talk = hablábamos | hablamos | hablaban | hablaba # hablar
you (informal) used to eat = comías | comiste | comes | comían # comer
they used to live = vivían | vivieron | viven | vivíamos # vivir
she used to write = escribía | escribió | escribe | escribías # escribir
I used to play = jugaba | jugué | juego | jugábamos # jugar
you all used to dance = bailaban | bailaron | bailan | bailábamos # bailar
we used to read = leíamos | leímos | leemos | leían # leer
he used to drink = bebía | bebió | bebe | bebían # beber
you (formal) used to work = trabajaba | trabajó | trabaja | trabajabas # trabajar
// --- the only three irregulars ---
I used to go = iba | fui | voy | veía # ir
we used to go = íbamos | fuimos | vamos | iban # ir
you (informal) used to go = ibas | fuiste | vas | iba # ir
they used to see = veían | vieron | ven | vían # ver
she used to see = veía | vio | ve | vía # ver
I used to be = era | fui | soy | iba # ser
you (informal) used to be = eras | fuiste | eres | ibas # ser
we used to be = éramos | fuimos | somos | eran # ser
there was / there were = había | habían | hay | estaba # haber (description)
// --- time words ---
always = siempre | nunca | a veces | todavía
every day = todos los días | todo el día | cada vez | algunos días
often = a menudo | nunca | casi nunca | una vez
sometimes = a veces | siempre | otra vez | a menudo
every summer = todos los veranos | todo el verano | el verano pasado | este verano
while = mientras | cuando | después | luego
usually = normalmente | nunca | ya | todavía
back then = en esa época | ese día | anoche | la semana pasada
// --- habits ---
When I was a child = Cuando era niño | Cuando fui niño | Cuando soy niño | Cuando estaba niño || Cuando era niña | Cuando fui niña | Cuando soy niña | Cuando estaba niña
When we were young = Cuando éramos jóvenes | Cuando fuimos jóvenes | Cuando estábamos jóvenes | Cuando eran jóvenes
I used to live in Mexico = Vivía en México | Viví en México | Vivo en México | Vivían en México
I used to have cereal for breakfast = Desayunaba cereal | Desayuné cereal | Desayuno cereal | Desayunábamos cereal
My grandmother used to cook on Sundays = Mi abuela cocinaba los domingos | Mi abuela cocinó los domingos | Mi abuela cocina los domingos | Mi abuela cocinaban los domingos
My parents used to work a lot = Mis papás trabajaban mucho | Mis papás trabajaron mucho | Mis papás trabajan mucho | Mis papás trabajábamos mucho
Every day I walked to school = Todos los días caminaba a la escuela | Todos los días caminé a la escuela | Todos los días camino a la escuela | Todos los días caminaban a la escuela
We often went to my aunt's house = A menudo íbamos a la casa de mi tía | A menudo fuimos a la casa de mi tía | A menudo vamos a la casa de mi tía | A menudo iban a la casa de mi tía
We used to go to the beach every summer = Íbamos a la playa todos los veranos | Fuimos a la playa todos los veranos | Vamos a la playa todos los veranos | Iban a la playa todos los veranos
We used to play soccer after school = Jugábamos fútbol después de la escuela | Jugamos fútbol después de la escuela | Jugaban fútbol después de la escuela | Jugaba fútbol después de la escuela
What did you (informal) use to do on weekends? = ¿Qué hacías los fines de semana? | ¿Qué hiciste los fines de semana? | ¿Qué haces los fines de semana? | ¿Qué hacían los fines de semana?
Where did you (informal) use to live? = ¿Dónde vivías? | ¿Dónde viviste? | ¿Dónde vives? | ¿Dónde vivían?
You (formal) used to work here, right? = Usted trabajaba aquí, ¿verdad? | Usted trabajó aquí, ¿verdad? | Usted trabaja aquí, ¿verdad? | Usted trabajabas aquí, ¿verdad?
Did you all use to take the bus? = ¿Tomaban el autobús? | ¿Tomaron el autobús? | ¿Toman el autobús? | ¿Tomábamos el autobús?
Did you (informal) use to have a cat? = ¿Tenías un gato? | ¿Tuviste un gato? | ¿Tienes un gato? | ¿Tenían un gato?
I didn't use to like vegetables = No me gustaban las verduras | No me gustaron las verduras | No me gustaba las verduras | No me gustan las verduras
My dog used to sleep on my bed = Mi perro dormía en mi cama | Mi perro durmió en mi cama | Mi perro duerme en mi cama | Mi perro durmía en mi cama
My grandparents used to have a farm = Mis abuelos tenían una granja | Mis abuelos tuvieron una granja | Mis abuelos tienen una granja | Mis abuelos tenían un granja
The teacher (f.) used to give us a lot of homework = La maestra nos daba mucha tarea | La maestra nos dio mucha tarea | La maestra nos da mucha tarea | La maestra nos daban mucha tarea
// --- descriptions ---
He was tall and thin = Era alto y delgado | Fue alto y delgado | Eran altos y delgados | Era alta y delgada # description
My brother used to be very shy = Mi hermano era muy tímido | Mi hermano fue muy tímido | Mi hermano es muy tímido | Mi hermano era muy tímida
The house was big and old = La casa era grande y vieja | La casa fue grande y vieja | La casa era grande y viejo | La casa es grande y vieja # description
She was sixteen years old = Tenía dieciséis años | Tuvo dieciséis años | Era dieciséis años | Tiene dieciséis años
It was very late = Era muy tarde | Eran muy tarde | Estaba muy tarde | Es muy tarde
It was one o'clock = Era la una | Eran la una | Fue la una | Estaba la una
It was three o'clock = Eran las tres | Era las tres | Fueron las tres | Estaban las tres
It used to be cold in winter = En invierno hacía frío | En invierno hizo frío | En invierno hace frío | En invierno tenía frío
Every afternoon it was sunny and hot = Todas las tardes hacía sol y calor | Todas las tardes hizo sol y calor | Todas las tardes hace sol y calor | Todas las tardes estaba sol y calor
It was raining = Llovía | Llovió | Llueve | Nevaba
There was a park near my house = Había un parque cerca de mi casa | Habían un parque cerca de mi casa | Hay un parque cerca de mi casa | Estaba un parque cerca de mi casa
There were two dogs in the yard = Había dos perros en el patio | Habían dos perros en el patio | Hay dos perros en el patio | Eran dos perros en el patio
There were a lot of people = Había mucha gente | Habían mucha gente | Hay mucha gente | Era mucha gente
Back then I was always tired = En esa época siempre estaba cansado | En esa época siempre era cansado | En esa época siempre estoy cansado | En esa época siempre estaban cansados || En esa época siempre estaba cansada | En esa época siempre era cansada | En esa época siempre estoy cansada | En esa época siempre estaban cansadas
Before every exam we were nervous = Antes de cada examen estábamos nerviosos | Antes de cada examen éramos nerviosos | Antes de cada examen estamos nerviosos | Antes de cada examen estaban nerviosos || Antes de cada examen estábamos nerviosas | Antes de cada examen éramos nerviosas | Antes de cada examen estamos nerviosas | Antes de cada examen estaban nerviosas
// --- was / were -ing ---
I was reading a book = Leía un libro | Leí un libro | Leo un libro | Leíamos un libro
We were watching TV = Veíamos la tele | Vimos la tele | Veían la tele | Víamos la tele
She was wearing a red dress = Llevaba un vestido rojo | Llevó un vestido rojo | Lleva un vestido rojo | Llevaba una vestido roja
The kids were playing in the park = Los niños jugaban en el parque | Los niños jugaron en el parque | Los niños juegan en el parque | Los niños jugaba en el parque
My friends were always laughing = Mis amigos siempre se reían | Mis amigos siempre se rieron | Mis amigos siempre se ríen | Mis amigos siempre se reía
`,
  b: `
When I was ten, I got up at seven every day = Cuando tenía diez años, me levantaba a las siete todos los días | Cuando tuve diez años, me levanté a las siete todos los días | Cuando era diez años, me levantaba a las siete todos los días | Cuando tenía diez años, levantaba a las siete todos los días
My grandfather used to tell us very funny stories = Mi abuelo nos contaba historias muy chistosas | Mi abuelo nos contó historias muy chistosas | Mi abuelo les contaba historias muy chistosas | Mi abuelo nos contaba historias muy chistosos
My sister used to be taller than me = Mi hermana era más alta que yo | Mi hermana fue más alta que yo | Mi hermana era más alta que mí | Mi hermana era más alto que yo
Back then my brother and I loved chocolate ice cream = En esa época a mi hermano y a mí nos encantaba el helado de chocolate | En esa época a mi hermano y a mí nos encantó el helado de chocolate | En esa época a mi hermano y a mí nos encantaban el helado de chocolate | En esa época a mi hermano y a mí les encantaba el helado de chocolate
Every Saturday my dad washed the car and I helped him = Todos los sábados mi papá lavaba el carro y yo lo ayudaba | Todos los sábados mi papá lavó el carro y yo lo ayudé | Todos los sábados mi papá lavaba el carro y yo la ayudaba | Todos los sábados mi papá lavaban el carro y yo lo ayudaba
There were more students than chairs in my classroom = Había más estudiantes que sillas en mi salón | Habían más estudiantes que sillas en mi salón | Había más estudiantes de sillas en mi salón | Hay más estudiantes que sillas en mi salón
While I was taking a shower, my brother was singing in his room = Mientras me bañaba, mi hermano cantaba en su cuarto | Mientras me bañé, mi hermano cantó en su cuarto | Mientras bañaba, mi hermano cantaba en su cuarto | Mientras me bañaba, mi hermano cantó en su cuarto
My friends and I always went to the movies on Fridays = Mis amigos y yo siempre íbamos al cine los viernes | Mis amigos y yo siempre fuimos al cine los viernes | Mis amigos y yo siempre iban al cine los viernes | Mis amigos y yo siempre íbamos a el cine los viernes
Did you (informal) use to read comics before going to sleep? = ¿Leías cómics antes de dormir? | ¿Leíste cómics antes de dormir? | ¿Lees cómics antes de dormir? | ¿Leían cómics antes de dormir?
My mom was cooking and my dad was reading the newspaper = Mi mamá cocinaba y mi papá leía el periódico | Mi mamá cocinó y mi papá leyó el periódico | Mi mamá cocinaba y mi papá leyó el periódico | Mi mamá cocinaba y mi papá leía la periódico
Our first apartment was smaller but prettier = Nuestro primer departamento era más pequeño pero más bonito | Nuestro primer departamento estaba más pequeño pero más bonito | Nuestro primer departamento era más pequeña pero más bonita | Nuestro primero departamento era más pequeño pero más bonito
My grandma's knees used to hurt all the time = A mi abuela le dolían las rodillas todo el tiempo | A mi abuela le dolieron las rodillas todo el tiempo | A mi abuela le dolía las rodillas todo el tiempo | A mi abuela les dolían las rodillas todo el tiempo
I used to wake up early, but yesterday I got up at noon = Me despertaba temprano, pero ayer me levanté al mediodía | Me desperté temprano, pero ayer me levantaba al mediodía | Me despertaba temprano, pero ayer me levantaba al mediodía | Me despertaba temprano, pero ayer levanté al mediodía
We used to visit our cousins, who lived in Chile = Visitábamos a nuestros primos, que vivían en Chile | Visitábamos nuestros primos, que vivían en Chile | Visitamos a nuestros primos, que vivieron en Chile | Visitábamos a nuestros primos, que vivíamos en Chile
`,
});

// ----- 26. Preterite vs imperfect -----
esLevel({
  id: "es-pret-vs-imperf",
  english: "Preterite vs imperfect: telling a story",
  spanish: "Pretérito o imperfecto: contar una historia",
  words: `
// --- story words ---
suddenly = de repente | a menudo | mientras | siempre
once (one time) = una vez | a veces | otra vez | cada vez
at that moment = en ese momento | en esa época | todos los días | a menudo
at first = al principio | por fin | al final | de repente
finally = por fin | al principio | de repente | todavía
// --- verbs that change meaning ---
I met (for the first time) = conocí | conocía | supe | sabía # conocer
I knew (a person, already) = conocía | conocí | sabía | supe # conocer
I found out = supe | sabía | conocí | conocía # saber
I knew (a fact) = sabía | supe | conocía | conocí # saber
I managed to = pude | podía | quise | supe # poder
I couldn't (I tried and failed) = no pude | no podía | no quise | no supe # poder
I refused to = no quise | no quería | no pude | no sabía # querer
I wanted to (a feeling) = quería | quise | podía | sabía # querer
she met (for the first time) = conoció | conocía | supo | sabía # conocer
they found out = supieron | sabían | conocieron | sabieron # saber
I met my best friend (f.) last year = Conocí a mi mejor amiga el año pasado | Conocía a mi mejor amiga el año pasado | Supe a mi mejor amiga el año pasado | Conocí mi mejor amiga el año pasado
I already knew her = Ya la conocía | Ya la conocí | Ya le conocía | Ya la sabía
I met her parents at the party = Conocí a sus papás en la fiesta | Conocía a sus papás en la fiesta | Conocí sus papás en la fiesta | Supe a sus papás en la fiesta
I found out the truth yesterday = Supe la verdad ayer | Sabía la verdad ayer | Conocí la verdad ayer | Sé la verdad ayer
When did you (informal) find out? = ¿Cuándo lo supiste? | ¿Cuándo lo sabías? | ¿Cuándo lo conociste? | ¿Cuándo lo sabes?
I didn't know you (informal) had a sister = No sabía que tenías una hermana | No supe que tenías una hermana | No conocía que tenías una hermana | No sabía que tuviste una hermana
Did you (informal) know that he was sick? = ¿Sabías que estaba enfermo? | ¿Conocías que estaba enfermo? | ¿Sabías que era enfermo? | ¿Sabes que estaba enfermo?
I knew the answer, but I didn't say it = Sabía la respuesta, pero no la dije | Supe la respuesta, pero no la dije | Sabía la respuesta, pero no la decía | Sabía la respuesta, pero no lo dije
I couldn't open the door (I tried) = No pude abrir la puerta | No podía abrir la puerta | No quise abrir la puerta | No puedo abrir la puerta
Finally I managed to finish = Por fin pude terminar | Por fin podía terminar | Por fin quise terminar | Por fin puedo terminar
He refused to eat the vegetables = No quiso comer las verduras | No quería comer las verduras | No pudo comer las verduras | No quiere comer las verduras
She didn't want to go, but she went anyway = No quería ir, pero fue de todos modos | No quiso ir, pero fue de todos modos | No quería ir, pero iba de todos modos | No quería ir, pero era de todos modos
I had to study all weekend (and I did) = Tuve que estudiar todo el fin de semana | Tenía que estudiar todo el fin de semana | Tengo que estudiar todo el fin de semana | Tuvo que estudiar todo el fin de semana
I was supposed to study, but I watched TV = Tenía que estudiar, pero vi la tele | Tuve que estudiar, pero vi la tele | Tenía que estudiar, pero veía la tele | Tuve que estudiar, pero veía la tele
He wanted to call you (informal), but he didn't have your number = Quería llamarte, pero no tenía tu número | Quiso llamarte, pero no tuvo tu número | Quería llamarte, pero no tuvo tu número | Quería llamarte, pero no tenías tu número
// --- background + event ---
I was reading when the phone rang = Estaba leyendo cuando sonó el teléfono | Estuve leyendo cuando sonó el teléfono | Estaba leyendo cuando sonaba el teléfono | Leí cuando sonó el teléfono
I was sleeping when you (informal) called = Dormía cuando llamaste | Dormí cuando llamaste | Dormía cuando llamabas | Dormí cuando llamabas
We were eating when the power went out = Comíamos cuando se fue la luz | Comimos cuando se fue la luz | Comíamos cuando se iba la luz | Comimos cuando se iba la luz
She was walking to school when she saw a dog = Caminaba a la escuela cuando vio un perro | Caminó a la escuela cuando vio un perro | Caminaba a la escuela cuando veía un perro | Caminó a la escuela cuando veía un perro
We were walking when it started to rain = Caminábamos cuando empezó a llover | Caminamos cuando empezó a llover | Caminábamos cuando empezaba a llover | Caminamos cuando empezaba a llover
My mom called while I was taking a shower = Mi mamá llamó mientras me bañaba | Mi mamá llamaba mientras me bañé | Mi mamá llamó mientras me bañé | Mi mamá llamaba mientras me bañaba
When I arrived, everyone was dancing = Cuando llegué, todos bailaban | Cuando llegaba, todos bailaron | Cuando llegué, todos bailaron | Cuando llegaba, todos bailaban
What were you (informal) doing when I called you? = ¿Qué hacías cuando te llamé? | ¿Qué hiciste cuando te llamé? | ¿Qué hacías cuando te llamaba? | ¿Qué hacías cuando le llamé?
Where were you (informal) when the game ended? = ¿Dónde estabas cuando terminó el partido? | ¿Dónde eras cuando terminó el partido? | ¿Dónde estabas cuando terminaba el partido? | ¿Dónde estás cuando terminó el partido?
It was sunny when we went out = Hacía sol cuando salimos | Hizo sol cuando salimos | Hacía sol cuando salíamos | Hace sol cuando salimos
It was ten o'clock when the movie started = Eran las diez cuando empezó la película | Fueron las diez cuando empezó la película | Eran las diez cuando empezaba la película | Era las diez cuando empezó la película
I was sixteen when I learned to drive = Tenía dieciséis años cuando aprendí a manejar | Tuve dieciséis años cuando aprendí a manejar | Tenía dieciséis años cuando aprendía a manejar | Era dieciséis años cuando aprendí a manejar
It was raining, so we stayed home = Llovía, así que nos quedamos en casa | Llovió, así que nos quedábamos en casa | Llovía, así que nos quedábamos en casa | Llueve, así que nos quedamos en casa
There was a lot of traffic, so we arrived late = Había mucho tráfico, así que llegamos tarde | Habían mucho tráfico, así que llegamos tarde | Había mucho tráfico, así que llegábamos tarde | Hay mucho tráfico, así que llegamos tarde
He was tired, so he went to bed early = Estaba cansado, así que se acostó temprano | Estuvo cansado, así que se acostaba temprano | Estaba cansado, así que se acostaba temprano | Era cansado, así que se acostó temprano
I didn't go out because I was sick = No salí porque estaba enfermo | No salía porque estaba enfermo | No salí porque era enfermo | No salgo porque estaba enfermo || No salí porque estaba enferma | No salía porque estaba enferma | No salí porque era enferma | No salgo porque estaba enferma
She was nervous because she had an exam = Estaba nerviosa porque tenía un examen | Estuvo nerviosa porque tuvo un examen | Era nerviosa porque tenía un examen | Estaba nervioso porque tenía un examen
The kids were happy because it was snowing = Los niños estaban felices porque nevaba | Los niños estuvieron felices porque nevó | Los niños eran felices porque nevaba | Los niños estaban felices porque neva
The store didn't have what I needed, so I left = La tienda no tenía lo que necesitaba, así que me fui | La tienda no tuvo lo que necesitaba, así que me iba | La tienda no tenía lo que necesitaba, así que me iba | La tienda no tenía lo que necesitaba, así que fui
// --- the event itself ---
At that moment, I understood everything = En ese momento entendí todo | En ese momento entendía todo | En ese momento entiendo todo | En ese momento entendió todo
Suddenly, the dog started to bark = De repente, el perro empezó a ladrar | De repente, el perro empezaba a ladrar | De repente, el perro empieza a ladrar | De repente, el perro empezó ladrar
Once, I broke my arm = Una vez me rompí el brazo | Una vez me rompía el brazo | Una vez rompí mi brazo | Una vez me rompió el brazo
// --- one time vs. habit ---
Every summer we went to the beach = Todos los veranos íbamos a la playa | Todos los veranos fuimos a la playa | Todos los veranos vamos a la playa | Todos los veranos iban a la playa
Yesterday I played video games for three hours = Ayer jugué videojuegos durante tres horas | Ayer jugaba videojuegos durante tres horas | Ayer juego videojuegos durante tres horas | Ayer jugó videojuegos durante tres horas
I used to play video games for hours = Jugaba videojuegos durante horas | Jugué videojuegos durante horas | Juego videojuegos durante horas | Jugaban videojuegos durante horas
They lived in Lima for five years = Vivieron en Lima durante cinco años | Vivían en Lima durante cinco años | Viven en Lima durante cinco años | Vivieron en Lima hace cinco años
When my dad was young, he lived in Lima = Cuando mi papá era joven, vivía en Lima | Cuando mi papá fue joven, vivió en Lima | Cuando mi papá estaba joven, vivía en Lima | Cuando mi papá era joven, vive en Lima
The house had three bedrooms = La casa tenía tres cuartos | La casa tuvo tres cuartos | La casa había tres cuartos | La casa tiene tres cuartos
`,
  b: `
I was taking a shower when my friend called me = Me bañaba cuando mi amigo me llamó | Me bañé cuando mi amigo me llamaba | Me bañaba cuando mi amigo me llamaba | Bañaba cuando mi amigo me llamó
When we got to the restaurant, there were no free tables = Cuando llegamos al restaurante, no había mesas libres | Cuando llegamos al restaurante, no habían mesas libres | Cuando llegábamos al restaurante, no había mesas libres | Cuando llegamos a el restaurante, no había mesas libres
I met Ana at a party; she was wearing a blue dress = Conocí a Ana en una fiesta; llevaba un vestido azul | Conocía a Ana en una fiesta; llevaba un vestido azul | Conocí a Ana en una fiesta; llevó un vestido azul | Conocí Ana en una fiesta; llevaba un vestido azul
My brother was sleeping, so I didn't turn on the light = Mi hermano dormía, así que no prendí la luz | Mi hermano durmió, así que no prendía la luz | Mi hermano dormía, así que no prendía la luz | Mi hermano dormía, así que no la prendí la luz
I wanted to buy the shoes, but they were too expensive = Quería comprar los zapatos, pero eran demasiado caros | Quise comprar los zapatos, pero fueron demasiado caros | Quería comprar los zapatos, pero eran demasiado caras | Quería comprar los zapatos, pero eran demasiados caros
We couldn't watch the game because the TV wasn't working = No pudimos ver el partido porque la tele no funcionaba | No podíamos ver el partido porque la tele no funcionó | No pudimos ver el partido porque el tele no funcionaba | No supimos ver el partido porque la tele no funcionaba
It was cold and dark when we left the movie theater = Hacía frío y estaba oscuro cuando salimos del cine | Hizo frío y estuvo oscuro cuando salimos del cine | Hacía frío y era oscuro cuando salimos del cine | Hacía frío y estaba oscuro cuando salíamos del cine
While my mom was cooking, I set the table = Mientras mi mamá cocinaba, yo puse la mesa | Mientras mi mamá cocinó, yo ponía la mesa | Mientras mi mamá cocinaba, yo puso la mesa | Mientras mi mamá cocinaba, yo pongo la mesa
When I found out the news, I called my grandmother = Cuando supe la noticia, llamé a mi abuela | Cuando sabía la noticia, llamé a mi abuela | Cuando supe la noticia, llamaba a mi abuela | Cuando supe la noticia, llamé mi abuela
Since it was raining, the kids got bored = Como llovía, los niños se aburrieron | Como llovió, los niños se aburrían | Como llovía, los niños se aburrió | Como llovía, los niños aburrieron
Last night I wanted to sleep, but my neighbors were having a party = Anoche quería dormir, pero mis vecinos tenían una fiesta | Anoche quise dormir, pero mis vecinos tuvieron una fiesta | Anoche quería dormir, pero mis vecinos tuvieron una fiesta | Anoche quería dormir, pero mis vecinos tenía una fiesta
I was going to call you (informal), but I forgot = Iba a llamarte, pero se me olvidó | Fui a llamarte, pero se me olvidó | Iba a llamarte, pero se me olvidaba | Iba a llamarte, pero me olvidó
My grandfather was eighty when he learned to use a cell phone = Mi abuelo tenía ochenta años cuando aprendió a usar un celular | Mi abuelo tuvo ochenta años cuando aprendió a usar un celular | Mi abuelo tenía ochenta años cuando aprendía a usar un celular | Mi abuelo era ochenta años cuando aprendió a usar un celular
At first I didn't like my new school, but then I met some great friends = Al principio no me gustaba mi nueva escuela, pero luego conocí a unos amigos geniales | Al principio no me gustó mi nueva escuela, pero luego conocía a unos amigos geniales | Al principio no me gustaba mi nueva escuela, pero luego conocía a unos amigos geniales | Al principio no me gustaban mi nueva escuela, pero luego conocí a unos amigos geniales
`,
});

// ----- 27. Present perfect -----
esLevel({
  id: "es-perfect",
  english: "Present perfect: I have done, I have never seen",
  spanish: "Pretérito perfecto: he hecho, nunca he visto",
  words: `
// --- little words ---
already = ya | todavía | nunca | alguna vez
not yet = todavía no | ya no | nunca | ya
no longer = ya no | todavía no | nunca | ya
ever (in questions) = alguna vez | nunca | una vez | otra vez
never = nunca | siempre | alguna vez | todavía
// --- regular forms ---
I have eaten = he comido | ha comido | he comida | tengo comido # comer
you (informal) have spoken = has hablado | ha hablado | has hablada | hemos hablado # hablar
she has lived = ha vivido | ha vivo | he vivido | han vivido # vivir
we have learned = hemos aprendido | habemos aprendido | han aprendido | hemos aprendida # aprender
they have played = han jugado | ha jugado | han jugados | hemos jugado # jugar
// --- irregular participles ---
I have done = he hecho | he hacido | ha hecho | he hecha # hacer
you (informal) have seen = has visto | has veído | ha visto | has vido # ver
he has said = ha dicho | ha decido | he dicho | ha dichos # decir
we have written = hemos escrito | hemos escribido | han escrito | hemos escrita # escribir
you all have put = han puesto | han ponido | ha puesto | hemos puesto # poner
they have returned = han vuelto | han volvido | ha vuelto | hemos vuelto # volver
she has broken = ha roto | ha rompido | he roto | ha rota # romper
you (formal) have opened = ha abierto | ha abrido | has abierto | ha abierta # abrir
you (informal) have read = has leído | has lido | ha leído | has leyendo # leer
I have been (somewhere) = he estado | he sido | ha estado | he estando # estar
// --- participles as adjectives ---
The door is open = La puerta está abierta | La puerta es abierta | La puerta está abierto | La puerta ha abierta
The window is closed = La ventana está cerrada | La ventana es cerrada | La ventana está cerrado | La ventana está cerrando
My phone is broken = Mi celular está roto | Mi celular está rompido | Mi celular es roto | Mi celular está rota
The homework is done = La tarea está hecha | La tarea está hecho | La tarea es hecha | La tarea está hacida
The stores are closed = Las tiendas están cerradas | Las tiendas están cerrados | Las tiendas son cerradas | Las tiendas están cerrada
The letter is written in Spanish = La carta está escrita en español | La carta está escrito en español | La carta está escribida en español | La carta ha escrita en español
The plant is dead = La planta está muerta | La planta es muerta | La planta está muerto | La planta ha muerta
We are seated = Estamos sentados | Somos sentados | Estamos sentando | Hemos sentados || Estamos sentadas | Somos sentadas | Estamos sentando | Hemos sentadas
// --- ya, todavía no, nunca, alguna vez ---
I have already eaten = Ya he comido | Ya he comida | Todavía no he comido | Ya ha comido
I haven't finished yet = Todavía no he terminado | Ya no he terminado | Todavía no ha terminado | Todavía no he terminando
I have never seen snow = Nunca he visto nieve | Nunca he veído nieve | Nunca ha visto nieve | Nunca he vista nieve
Have you (informal) ever been to Mexico? = ¿Alguna vez has estado en México? | ¿Alguna vez has sido en México? | ¿Alguna vez ha estado en México? | ¿Alguna vez estás en México?
Have you (formal) ever eaten ceviche? = ¿Alguna vez ha comido ceviche? | ¿Alguna vez has comido ceviche? | ¿Alguna vez he comido ceviche? | ¿Alguna vez ha comida ceviche?
We have never been to a concert = Nunca hemos ido a un concierto | Nunca hemos ir a un concierto | Nunca han ido a un concierto | Nunca hemos ido en un concierto
She has already left = Ya se ha ido | Ya se he ido | Ya se ha idos | Ya ha se ido
Has the movie started yet? = ¿Ya ha empezado la película? | ¿Ya ha empezada la película? | ¿Ya han empezado la película? | ¿Ya ha empezando la película?
I haven't done my homework yet = Todavía no he hecho mi tarea | Todavía no he hacido mi tarea | Ya no he hecho mi tarea | Todavía no he hecha mi tarea
// --- what has happened ---
What have you all done? = ¿Qué han hecho? | ¿Qué han hacido? | ¿Qué hemos hecho? | ¿Qué ha hecho?
Who has broken the window? = ¿Quién ha roto la ventana? | ¿Quién ha rompido la ventana? | ¿Quién han roto la ventana? | ¿Quién ha rota la ventana?
We have lost the keys = Hemos perdido las llaves | Hemos perdidas las llaves | Han perdido las llaves | Habemos perdido las llaves
Have you (informal) seen my phone? = ¿Has visto mi celular? | ¿Has vido mi celular? | ¿Has veído mi celular? | ¿Ha visto mi celular?
They haven't said anything = No han dicho nada | No han decido nada | No ha dicho nada | No han dicho algo
I have put the milk in the fridge = He puesto la leche en el refrigerador | He ponido la leche en el refrigerador | He puesta la leche en el refrigerador | Ha puesto la leche en el refrigerador
He has written three songs = Ha escrito tres canciones | Ha escribido tres canciones | Ha escritas tres canciones | He escrito tres canciones
My parents have returned from their trip = Mis papás han vuelto de su viaje | Mis papás han volvido de su viaje | Mis papás ha vuelto de su viaje | Mis papás han vueltos de su viaje
I have opened the windows = He abierto las ventanas | He abrido las ventanas | He abiertas las ventanas | Ha abierto las ventanas
Have you all finished the exam? = ¿Han terminado el examen? | ¿Han terminados el examen? | ¿Hemos terminado el examen? | ¿Ha terminado el examen?
I have been sick all week = He estado enfermo toda la semana | He sido enfermo toda la semana | Ha estado enfermo toda la semana | He estado enfermo todo la semana || He estado enferma toda la semana | He sido enferma toda la semana | Ha estado enferma toda la semana | He estado enferma todo la semana
It has rained a lot this month = Ha llovido mucho este mes | Ha llovida mucho este mes | Han llovido mucho este mes | Ha lluvido mucho este mes
This year I have learned a lot = Este año he aprendido mucho | Este año he aprendida mucho | Este año ha aprendido mucho | Este año he aprender mucho
// --- pronouns go before haber ---
I have seen it (the movie) = La he visto | Lo he visto | He la visto | He visto la
I have already told him the truth = Ya le he dicho la verdad | Ya lo he dicho la verdad | Ya he le dicho la verdad | Ya le ha dicho la verdad
We have gotten up early = Nos hemos levantado temprano | Hemos nos levantado temprano | Nos han levantado temprano | Nos hemos levantados temprano
Have you all washed your hands? = ¿Se han lavado las manos? | ¿Han se lavado las manos? | ¿Se ha lavado las manos? | ¿Se han lavados las manos?
// --- acabar de: just did ---
I just ate = Acabo de comer | Acabo comer | Acabé de comer | Acabo de comí # acabar de
We just arrived = Acabamos de llegar | Acabamos llegar | Acaban de llegar | Acabamos de llegamos
She just called me = Me acaba de llamar | Me acaba llamar | Me acabo de llamar | Le acaba de llamar
They just won the game = Acaban de ganar el partido | Acaban ganar el partido | Acaba de ganar el partido | Acaban de ganaron el partido
I just woke up = Acabo de despertarme | Acabo de despertarse | Acabo despertarme | Acabé de despertarme
`,
  b: `
Have you (informal) ever eaten tacos al pastor? = ¿Alguna vez has comido tacos al pastor? | ¿Alguna vez has comidos tacos al pastor? | ¿Alguna vez ha comido tacos al pastor? | ¿Alguna vez has comer tacos al pastor?
I have never been to a soccer game in a stadium = Nunca he ido a un partido de fútbol en un estadio | Nunca he ir a un partido de fútbol en un estadio | Nunca ha ido a un partido de fútbol en un estadio | Nunca he sido a un partido de fútbol en un estadio
My friends have already seen the movie, but I haven't seen it yet = Mis amigos ya han visto la película, pero yo todavía no la he visto | Mis amigos ya han visto la película, pero yo todavía no lo he visto | Mis amigos ya han vido la película, pero yo todavía no la he vido | Mis amigos ya ha visto la película, pero yo todavía no la he visto
Someone has broken my phone and now it doesn't work = Alguien ha roto mi celular y ahora no funciona | Alguien ha rompido mi celular y ahora no funciona | Alguien han roto mi celular y ahora no funciona | Alguien ha roto mi celular y ahora no funcionan
We have just arrived and the store is already closed = Acabamos de llegar y la tienda ya está cerrada | Acabamos llegar y la tienda ya está cerrada | Acabamos de llegar y la tienda ya es cerrada | Acabamos de llegar y la tienda ya está cerrado
Have you all done your homework yet? = ¿Ya han hecho su tarea? | ¿Ya han hacido su tarea? | ¿Ya han hecha su tarea? | ¿Ya hemos hecho su tarea?
My sister has gotten up early every day this week = Mi hermana se ha levantado temprano todos los días esta semana | Mi hermana ha levantado temprano todos los días esta semana | Mi hermana se ha levantada temprano todos los días esta semana | Mi hermana se han levantado temprano todos los días esta semana
I've told you (informal) a thousand times! = ¡Te lo he dicho mil veces! | ¡Te lo he decido mil veces! | ¡Te lo ha dicho mil veces! | ¡Te he lo dicho mil veces!
The windows are open because it has been very hot = Las ventanas están abiertas porque ha hecho mucho calor | Las ventanas están abiertos porque ha hecho mucho calor | Las ventanas son abiertas porque ha hecho mucho calor | Las ventanas están abiertas porque ha hacido mucho calor
Have you (informal) ever been in a city bigger than this one? = ¿Alguna vez has estado en una ciudad más grande que esta? | ¿Alguna vez has sido en una ciudad más grande que esta? | ¿Alguna vez has estado en una ciudad más grande como esta? | ¿Alguna vez ha estado en una ciudad más grande que esta?
My parents have bought a new car, and I love it = Mis papás han comprado un carro nuevo, y me encanta | Mis papás han comprados un carro nuevo, y me encanta | Mis papás ha comprado un carro nuevo, y me encanta | Mis papás han comprado un carro nuevo, y me encantan
I just remembered that the dog hasn't eaten yet = Acabo de recordar que el perro todavía no ha comido | Acabo recordar que el perro todavía no ha comido | Acabo de recordar que el perro ya no ha comido | Acabo de recordar que el perro todavía no he comido
They have lived in this building since they were kids = Han vivido en este edificio desde que eran niños | Han vivido en este edificio desde que fueron niños | Han vivido en este edificio desde que son niños | Han vivo en este edificio desde que eran niños
What has happened? Nobody has told me anything = ¿Qué ha pasado? Nadie me ha dicho nada | ¿Qué ha pasado? Nadie me ha dicho algo | ¿Qué han pasado? Nadie me ha dicho nada | ¿Qué ha pasado? Nadie me he dicho nada
`,
});

// ----- 28. Future and conditional -----
esLevel({
  id: "es-future-conditional",
  english: "Future and conditional: I will go, I would like",
  spanish: "Futuro y condicional: iré, me gustaría",
  words: `
// --- future: regular ---
I will speak = hablaré | hablaría | hablé | hablará # hablar
we will eat = comeremos | comeríamos | comemos | comerán # comer
they will live = vivirán | vivirían | viven | viviremos # vivir
I will go = iré | iría | iba | irá # ir
// --- future: irregular stems ---
you (informal) will have = tendrás | tenerás | tendrías | tendrá # tener
she will do = hará | hacerá | haría | haré # hacer
we will be able to = podremos | poderemos | podríamos | podrán # poder
they will go out = saldrán | salirán | saldrían | saldremos # salir
I will say = diré | deciré | diría | dirá # decir
you (formal) will know = sabrá | saberá | sabría | sabrás # saber
you all will come = vendrán | venirán | vendrían | vendremos # venir
I will put = pondré | poneré | pondría | pondrá # poner
it will be = será | sería | fue | serán # ser
there will be = habrá | habrán | habría | haberá # hay
// --- conditional forms ---
I would go = iría | iré | iba | irías # ir
I would like = me gustaría | me gustará | me gustaba | te gustaría # gustar
you (informal) should = deberías | deberás | debería | deberíamos # deber
it would be = sería | será | era | serían # ser
he would do = haría | hará | hacería | haré # hacer
we would have = tendríamos | tendremos | teneríamos | teníamos # tener
they would say = dirían | dirán | decirían | decían # decir
you (informal) could (would be able to) = podrías | podrás | podías | podría # poder
// --- the future ---
I will call you (informal) tomorrow = Te llamaré mañana | Te llamaría mañana | Te llamé mañana | Le llamaré mañana
It will rain tomorrow = Lloverá mañana | Llovería mañana | Llovió mañana | Llueverá mañana
What will you (informal) do this summer? = ¿Qué harás este verano? | ¿Qué hacerás este verano? | ¿Qué harías este verano? | ¿Qué hará este verano?
I won't have time = No tendré tiempo | No teneré tiempo | No tendría tiempo | No tendrá tiempo
They will come to the party = Vendrán a la fiesta | Venirán a la fiesta | Vendrían a la fiesta | Vendremos a la fiesta
I will be able to help you (informal) on Saturday = Podré ayudarte el sábado | Poderé ayudarte el sábado | Podría ayudarte el sábado | Podré ayudarle el sábado
She will know the answer = Sabrá la respuesta | Saberá la respuesta | Sabría la respuesta | Sabré la respuesta
We will leave at six = Saldremos a las seis | Saliremos a las seis | Saldríamos a las seis | Saldrán a las seis
I'll tell you (informal) the truth = Te diré la verdad | Te deciré la verdad | Te diría la verdad | Le diré la verdad
Where will he put the TV? = ¿Dónde pondrá la tele? | ¿Dónde ponerá la tele? | ¿Dónde pondría la tele? | ¿Dónde pondré la tele?
We'll see each other next week = Nos veremos la próxima semana | Nos veríamos la próxima semana | Nos vimos la próxima semana | Se verán la próxima semana
I'll do it later = Lo haré más tarde | Lo haría más tarde | Lo hice más tarde | Lo hacerá más tarde
Will you (informal) come with us? = ¿Vendrás con nosotros? | ¿Vendrías con nosotros? | ¿Venirás con nosotros? | ¿Vendrá con nosotros?
There will be a lot of food = Habrá mucha comida | Habrán mucha comida | Habría mucha comida | Haberá mucha comida
Tomorrow will be a great day = Mañana será un gran día | Mañana sería un gran día | Mañana estará un gran día | Mañana será una gran día
In ten years I will be a doctor = En diez años seré médico | En diez años sería médico | En diez años estaré médico | En diez años soy médico || En diez años seré médica | En diez años sería médica | En diez años estaré médica | En diez años soy médica
We'll win the game = Ganaremos el partido | Ganaríamos el partido | Ganarán el partido | Ganeremos el partido
// --- guessing: the future of probability ---
I wonder where my phone is = ¿Dónde estará mi celular? | ¿Dónde estaría mi celular? | ¿Dónde será mi celular? | ¿Dónde estuvo mi celular?
It's probably ten o'clock = Serán las diez | Serían las diez | Será las diez | Estarán las diez
She's probably tired = Estará cansada | Será cansada | Estaría cansada | Estará cansado
I wonder who that is = ¿Quién será? | ¿Quién estará? | ¿Quién sería? | ¿Quién serás?
He's probably at home = Estará en casa | Será en casa | Estaría en casa | Estarás en casa
// --- the conditional: polite and hypothetical ---
I would like a glass of water = Me gustaría un vaso de agua | Me gustará un vaso de agua | Me gustaba un vaso de agua | Me gustarían un vaso de agua
I'd love to = Me encantaría | Me encantará | Me encantaba | Te encantaría
Could you (formal) help me? = ¿Podría ayudarme? | ¿Podrá ayudarme? | ¿Podrías ayudarme? | ¿Podría ayudarle?
Could you (informal) pass me the salt? = ¿Me podrías pasar la sal? | ¿Me podría pasar la sal? | ¿Me podrás pasar la sal? | ¿Te podrías pasar la sal?
Would you (formal) like something to drink? = ¿Le gustaría algo de tomar? | ¿Te gustaría algo de tomar? | ¿Le gustará algo de tomar? | ¿Les gustaría algo de tomar?
Would you all like to come? = ¿Les gustaría venir? | ¿Te gustaría venir? | ¿Les gustará venir? | ¿Les gustarían venir?
You (informal) should study more = Deberías estudiar más | Deberás estudiar más | Debería estudiar más | Deberías estudias más
We should leave now = Deberíamos irnos ya | Deberíamos irse ya | Deberemos irnos ya | Deberían irnos ya
What would you (informal) do? = ¿Qué harías? | ¿Qué harás? | ¿Qué hacerías? | ¿Qué haría?
I would buy a new phone = Compraría un celular nuevo | Compraré un celular nuevo | Compraba un celular nuevo | Compraríamos un celular nuevo
It would be fun = Sería divertido | Será divertido | Era divertido | Estaría divertido
It would be better to wait = Sería mejor esperar | Será mejor esperar | Sería más mejor esperar | Estaría mejor esperar
I would go, but I don't have money = Iría, pero no tengo dinero | Iré, pero no tengo dinero | Voy, pero no tengo dinero | Irías, pero no tengo dinero
He said he would come = Dijo que vendría | Dijo que venería | Dice que vendría | Dijeron que vendría
They would never say that = Nunca dirían eso | Nunca decirían eso | Nunca dirán eso | Nunca diría eso
`,
  b: `
Next year I will travel to Argentina with my family = El próximo año viajaré a Argentina con mi familia | El próximo año viajaría a Argentina con mi familia | El próximo año viajé a Argentina con mi familia | El próximo año viajaremos a Argentina con mi familia
Would you (informal) like to go to the movies with me on Saturday? = ¿Te gustaría ir al cine conmigo el sábado? | ¿Te gustará ir al cine conmigo el sábado? | ¿Le gustaría ir al cine conmigo el sábado? | ¿Te gustaría ir al cine con mí el sábado?
I'm sure they'll arrive late, as always = Estoy seguro de que llegarán tarde, como siempre | Estoy seguro de que llegarían tarde, como siempre | Soy seguro de que llegarán tarde, como siempre | Estoy seguro de que llegaron tarde, como siempre || Estoy segura de que llegarán tarde, como siempre | Estoy segura de que llegarían tarde, como siempre | Soy segura de que llegarán tarde, como siempre | Estoy segura de que llegaron tarde, como siempre
Could you (formal) tell me where the bank is? = ¿Podría decirme dónde está el banco? | ¿Podrías decirme dónde está el banco? | ¿Podría decirme dónde es el banco? | ¿Podrá decirme dónde está el banco?
You (informal) should go to bed earlier = Deberías acostarte más temprano | Deberías acostarse más temprano | Deberás acostarte más temprano | Debería acostarte más temprano
The teacher (m.) isn't here; he's probably sick = El maestro no está; estará enfermo | El maestro no está; será enfermo | El maestro no es; estará enfermo | El maestro no está; estaría enfermo
My brother said he would help me with the dishes = Mi hermano dijo que me ayudaría con los platos | Mi hermano dijo que me ayudaría con las platos | Mi hermano dijo que le ayudaría con los platos | Mi hermano dice que me ayudaría con los platos
Tomorrow we'll get up at six and leave at seven = Mañana nos levantaremos a las seis y saldremos a las siete | Mañana nos levantaremos a las seis y saliremos a las siete | Mañana levantaremos a las seis y saldremos a las siete | Mañana nos levantaríamos a las seis y saldríamos a las siete
I would never eat a spider = Nunca comería una araña | Nunca comeré una araña | Nunca comía una araña | Nunca comería un araña
There will be more people than last year = Habrá más gente que el año pasado | Habrán más gente que el año pasado | Habría más gente que el año pasado | Habrá más gente de el año pasado
My friends would never leave without me = Mis amigos nunca se irían sin mí | Mis amigos nunca se irán sin mí | Mis amigos nunca se irían sin yo | Mis amigos nunca se irían sin me
What will you (informal) tell your parents? = ¿Qué les dirás a tus papás? | ¿Qué les decirás a tus papás? | ¿Qué les dirías a tus papás? | ¿Qué les dirá a tus papás?
I'd like to know where you (informal) bought those sneakers = Me gustaría saber dónde compraste esos tenis | Me gustaría saber dónde comprabas esos tenis | Me gustará saber dónde compraste esos tenis | Me gustaría saber dónde comprarías esos tenis
It would be easier to take the bus than to walk = Sería más fácil tomar el autobús que caminar | Será más fácil tomar el autobús que caminar | Sería más fácil tomar el autobús de caminar | Sería más fácil tomar el autobús como caminar
`,
});

// ----- 29. Commands -----
esLevel({
  id: "es-commands",
  english: "Commands: do it, don't do it, let's go",
  spanish: "El imperativo: hazlo, no lo hagas, vamos",
  words: `
// --- tú: affirmative ---
speak! (informal) = habla | hable | hablas | hablar # hablar
eat! (informal) = come | coma | comes | comer # comer
write! (informal) = escribe | escriba | escribes | escribir # escribir
come! (informal) = ven | venga | vienes | viene # venir
put! (informal) = pon | ponga | pones | pone # poner
go out! (informal) = sal | salga | sales | sale # salir
have! (informal) = ten | tenga | tienes | tiene # tener
do! (informal) = haz | haga | haces | hace # hacer
say! (informal) = di | diga | dices | dice # decir
go! (informal) = ve | vaya | vas | va # ir
be! (informal) = sé | sea | eres | es # ser
// --- tú: negative ---
don't speak! (informal) = no hables | no habla | no hable | no hablas
don't eat! (informal) = no comas | no come | no coma | no comes
don't come! (informal) = no vengas | no ven | no venga | no vienes
don't do that! (informal) = no hagas eso | no haz eso | no haga eso | no haces eso
don't go! (informal) = no vayas | no ve | no vaya | no vas
don't go out! (informal) = no salgas | no sal | no salga | no sales
// --- usted and ustedes ---
speak! (formal) = hable | habla | hables | hablen
come in! (formal) = pase | pasa | pases | pasen
eat! (you all) = coman | comen | coma | comas
come! (you all) = vengan | vienen | venga | vengas
listen! (you all) = escuchen | escuchan | escuche | escucha
sit down! (formal) = siéntese | siéntate | se sienta | siéntense
sit down! (informal) = siéntate | siéntese | te sientas | siéntense
// --- let's ---
Let's go! = ¡Vamos! | ¡Ve! | ¡Vayan! | ¡Vaya!
Let's get out of here! = ¡Vámonos! | ¡Vámosnos! | ¡Vamos nos! | ¡Váyanse!
Let's eat! = ¡Vamos a comer! | ¡Vamos comer! | ¡Vamos a comemos! | ¡Van a comer!
Let's dance! = ¡Vamos a bailar! | ¡Vamos bailar! | ¡Vamos a bailamos! | ¡Van a bailar!
// --- everyday commands ---
Close the door, please (informal) = Cierra la puerta, por favor | Cierre la puerta, por favor | Cerra la puerta, por favor | Cierras la puerta, por favor
Turn off your phone (informal) = Apaga tu celular | Apague tu celular | Apagas tu celular | Apaga su celular
Do your homework (informal) = Haz tu tarea | Hace tu tarea | Haga tu tarea | Has tu tarea
Come here! (informal) = ¡Ven aquí! | ¡Venga aquí! | ¡Vienes aquí! | ¡Viene aquí!
Put the plates on the table (informal) = Pon los platos en la mesa | Ponga los platos en la mesa | Pones los platos en la mesa | Pone los platos en la mesa
Be careful! (informal) = ¡Ten cuidado! | ¡Tenga cuidado! | ¡Tienes cuidado! | ¡Haz cuidado!
Be good! (informal, to a boy) = ¡Sé bueno! | ¡Sea bueno! | ¡Eres bueno! | ¡Está bueno!
Tell me the truth (informal) = Dime la verdad | Dígame la verdad | Me dices la verdad | Dice me la verdad
Leave now! (informal) = ¡Sal ahora! | ¡Salga ahora! | ¡Sales ahora! | ¡Sale ahora!
Go to your room! (informal) = ¡Ve a tu cuarto! | ¡Vaya a tu cuarto! | ¡Vas a tu cuarto! | ¡Va a tu cuarto!
Don't touch that! (informal) = ¡No toques eso! | ¡No toca eso! | ¡No toque eso! | ¡No tocas eso!
Don't be late (informal) = No llegues tarde | No llega tarde | No llegue tarde | No llegas tarde
Don't forget your keys (informal) = No olvides tus llaves | No olvida tus llaves | No olvide tus llaves | No olvidas tus llaves
Don't run in the hallway (you all) = No corran en el pasillo | No corren en el pasillo | No corra en el pasillo | No corras en el pasillo
Open your books (you all) = Abran sus libros | Abren sus libros | Abra sus libros | Abre sus libros
Please speak more slowly (formal) = Hable más despacio, por favor | Habla más despacio, por favor | Hables más despacio, por favor | Hablen más despacio, por favor
Turn right (formal) = Doble a la derecha | Dobla a la derecha | Dobles a la derecha | Doblen a la derecha
Bring me a fork, please (formal) = Tráigame un tenedor, por favor | Tráeme un tenedor, por favor | Tráiganme un tenedor, por favor | Traerme un tenedor, por favor
// --- commands with pronouns ---
Help me! (informal) = ¡Ayúdame! | ¡Ayúdeme! | ¡Me ayuda! | ¡Ayudarme!
Call me tomorrow (informal) = Llámame mañana | Llámeme mañana | Me llama mañana | Llámate mañana
Don't call me after ten (informal) = No me llames después de las diez | No llámame después de las diez | No me llamas después de las diez | No me llame después de las diez
Give me the phone (informal) = Dame el celular | Deme el celular | Dale el celular | Dé el celular
Tell it to me (informal) = Dímelo | Dílome | Me lo di | Dígamelo
Don't tell it to me (informal) = No me lo digas | No dímelo | No me lo dices | No me lo diga
Tell him (informal) = Dile | Dilo | Dígale | Le di
Don't tell her anything (informal) = No le digas nada | No la digas nada | No dile nada | No le dices nada
Buy it! (the shirt, informal) = ¡Cómprala! | ¡Cómpralo! | ¡La compra! | ¡Cómprela!
Don't buy it! (the shirt, informal) = ¡No la compres! | ¡No cómprala! | ¡No lo compres! | ¡No la compras!
Send me the photo (informal) = Mándame la foto | Mándeme la foto | Me manda la foto | Mándate la foto
Send it to me (the photo, informal) = Mándamela | Mándamelo | Mándemela | Me la manda
// --- reflexive commands ---
Don't worry (informal) = No te preocupes | No preocúpate | No te preocupas | No se preocupe
Don't worry (formal) = No se preocupe | No te preocupes | No se preocupa | No preocúpese
Don't worry (you all) = No se preocupen | No se preocupan | No preocúpense | No te preocupes
Get up! (informal) = ¡Levántate! | ¡Levántese! | ¡Te levantas! | ¡Levanta!
Don't get up (formal) = No se levante | No levántese | No te levantes | No se levanta
Have fun! (informal) = ¡Diviértete! | ¡Diviértase! | ¡Te diviertes! | ¡Divierte!
Have fun! (you all) = ¡Diviértanse! | ¡Diviértense! | ¡Se divierten! | ¡Diviértete!
Wash your hands (informal) = Lávate las manos | Lávese las manos | Te lavas las manos | Lávete las manos
Be quiet! (you all) = ¡Cállense! | ¡Cállate! | ¡Se callan! | ¡Cállanse!
Go to bed! (informal) = ¡Acuéstate! | ¡Acuéstese! | ¡Te acuestas! | ¡Acuesta!
`,
  b: `
Please don't forget to call your grandmother (informal) = Por favor, no te olvides de llamar a tu abuela | Por favor, no olvídate de llamar a tu abuela | Por favor, no te olvidas de llamar a tu abuela | Por favor, no se olvide de llamar a tu abuela
Come in and sit down, please (formal) = Pase y siéntese, por favor | Pasa y siéntate, por favor | Pase y siéntase, por favor | Pase y se sienta, por favor
Put on your jacket, it's cold outside (informal) = Ponte la chaqueta, hace frío afuera | Póngase la chaqueta, hace frío afuera | Te pones la chaqueta, hace frío afuera | Ponte la chaqueta, está frío afuera
Don't tell your brother what I bought him (informal) = No le digas a tu hermano lo que le compré | No dile a tu hermano lo que le compré | No le dices a tu hermano lo que le compré | No le digas a tu hermano lo que la compré
Kids, wash your hands and come eat = Niños, lávense las manos y vengan a comer | Niños, lávense las manos y vienen a comer | Niños, lávanse las manos y vengan a comer | Niños, lávate las manos y ven a comer
Let's go to the beach this weekend! = ¡Vamos a la playa este fin de semana! | ¡Vayan a la playa este fin de semana! | ¡Vamos en la playa este fin de semana! | ¡Ve a la playa este fin de semana!
That's my sandwich, don't eat it! (informal) = Es mi sándwich, ¡no lo comas! | Es mi sándwich, ¡no cómelo! | Es mi sándwich, ¡no la comas! | Es mi sándwich, ¡no lo comes!
Ma'am, please give me your name and your phone number = Señora, por favor, deme su nombre y su número de teléfono | Señora, por favor, dame su nombre y su número de teléfono | Señora, por favor, deme tu nombre y tu número de teléfono | Señora, por favor, dele su nombre y su número de teléfono
Don't be afraid; the dog is very friendly (informal) = No tengas miedo; el perro es muy amigable | No ten miedo; el perro es muy amigable | No tienes miedo; el perro es muy amigable | No tengan miedo; el perro es muy amigable
Do me a favor and turn off the TV (informal) = Hazme un favor y apaga la tele | Hazme un favor y apague la tele | Hace me un favor y apaga la tele | Hazme un favor y apagas la tele
Go to the store and buy me some milk, please (informal) = Ve a la tienda y cómprame leche, por favor | Va a la tienda y cómprame leche, por favor | Ve a la tienda y cómpreme leche, por favor | Ve a la tienda y me compra leche, por favor
Don't worry, guys, we'll get there on time = No se preocupen, chicos, llegaremos a tiempo | No te preocupes, chicos, llegaremos a tiempo | No se preocupan, chicos, llegaremos a tiempo | No se preocupen, chicos, llegaríamos a tiempo
Tell me what happened yesterday (informal) = Dime qué pasó ayer | Dígame qué pasó ayer | Dime qué pasaba ayer | Dice me qué pasó ayer
Please don't sit there; that chair is broken (formal) = Por favor, no se siente ahí; esa silla está rota | Por favor, no te sientes ahí; esa silla está rota | Por favor, no siéntese ahí; esa silla está rota | Por favor, no se siente ahí; esa silla es rota
`,
});

// ----- 30. Subjunctive, si clauses, por vs para -----
esLevel({
  id: "es-subjunctive",
  english: "The subjunctive, if clauses, and por vs para",
  spanish: "El subjuntivo, las frases con si, y por o para",
  words: `
// --- subjunctive forms ---
that I speak (subjunctive) = que hable | que hablo | que hablé | que hablas # hablar
that you (informal) eat (subjunctive) = que comas | que comes | que coma | que comías # comer
that we live (subjunctive) = que vivamos | que vivimos | que vivemos | que vivíamos # vivir
that you (informal) come (subjunctive) = que vengas | que vienes | que venas | que venga # venir
that we go (subjunctive) = que vayamos | que vamos | que vayemos | que íbamos # ir
that he has (subjunctive) = que tenga | que tiene | que tienga | que tenía # tener
that they do (subjunctive) = que hagan | que hacen | que hacan | que hicieron # hacer
that it is (subjunctive) = que sea | que es | que esté | que era # ser
that you (informal) are (subjunctive) = que estés | que estás | que seas | que esté # estar
that she knows (subjunctive) = que sepa | que sabe | que sepas | que supo # saber
that you all can (subjunctive) = que puedan | que pueden | que podan | que puedas # poder
// --- wanting, hoping, feeling ---
I want you (informal) to come = Quiero que vengas | Quiero que vienes | Quiero venir | Quiero que venir
My mom wants me to clean my room = Mi mamá quiere que limpie mi cuarto | Mi mamá quiere que limpio mi cuarto | Mi mamá quiere limpiar mi cuarto | Mi mamá quiere que limpia mi cuarto
The teacher (f.) wants us to read more = La maestra quiere que leamos más | La maestra quiere que leemos más | La maestra quiere que lean más | La maestra quiere leer más
I need you (informal) to help me = Necesito que me ayudes | Necesito que me ayudas | Necesito ayudarme | Necesito que te ayudes
Tell him to call me (informal) = Dile que me llame | Dile que me llama | Dile que llamarme | Dile me llame
I hope it doesn't rain = Espero que no llueva | Espero que no llueve | Espero que no lloverá | Espero no llover
Hopefully we'll win = Ojalá ganemos | Ojalá ganamos | Ojalá ganaremos
Hopefully it's sunny tomorrow = Ojalá haga sol mañana | Ojalá hace sol mañana | Ojalá esté sol mañana | Ojalá hará sol mañana
I'm glad you're (informal) here = Me alegra que estés aquí | Me alegra que estás aquí | Me alegra que seas aquí | Me alegra estar aquí
// --- it's ... that ---
It's important that you all study = Es importante que estudien | Es importante que estudian | Es importante que estudies | Es importante estudian
It's possible that he's sick = Es posible que esté enfermo | Es posible que está enfermo | Es posible que sea enfermo | Es posible que estaba enfermo
It's better that we leave now = Es mejor que nos vayamos ya | Es mejor que nos vamos ya | Es mejor que se vayan ya | Es mejor que nos íbamos ya
It's necessary that you (informal) rest = Es necesario que descanses | Es necesario que descansas | Es necesario que descanse | Es necesario descansas
// --- doubt vs. certainty ---
I doubt she knows = Dudo que sepa | Dudo que sabe | Dudo que sabía
I don't think it's true = No creo que sea verdad | No creo que es verdad | No creo que esté verdad | No creo que era verdad
I don't think they'll come = No creo que vengan | No creo que vienen | No creo que venían | No creo que vengamos
I think it's true = Creo que es verdad | Creo que sea verdad | Creo que esté verdad | Creo que está verdad
I know you're (informal) right = Sé que tienes razón | Sé que tengas razón | Sé que eres razón | Sé que estás razón
// --- cuando, para que, antes de que ---
When you (informal) arrive, call me = Cuando llegues, llámame | Cuando llegas, llámame | Cuando llegarás, llámame | Cuando llegues, llámeme
When I have money, I'll buy a bike = Cuando tenga dinero, compraré una bicicleta | Cuando tengo dinero, compraré una bicicleta | Cuando tendré dinero, compraré una bicicleta | Cuando tuve dinero, compraré una bicicleta
I'll call you (informal) when I get home = Te llamaré cuando llegue a casa | Te llamaré cuando llego a casa | Te llamaré cuando llegaré a casa | Te llamaré cuando llegué a casa
Every day, when I get home, I rest = Todos los días, cuando llego a casa, descanso | Todos los días, cuando llegue a casa, descanso | Todos los días, cuando llegaré a casa, descanso | Todos los días, cuando llegué a casa, descanso
I'm saving money so that we can travel = Ahorro dinero para que podamos viajar | Ahorro dinero para que podemos viajar | Ahorro dinero por que podamos viajar | Ahorro dinero para podamos viajar
I'll explain it to you (informal) so that you understand = Te lo explico para que entiendas | Te lo explico para que entiendes | Te lo explico por que entiendas | Te lo explico para entiendas
Before you (informal) leave, turn off the light = Antes de que salgas, apaga la luz | Antes de que sales, apaga la luz | Antes de que saldrás, apaga la luz | Antes de que salgas, apague la luz
Let's eat before the food gets cold = Vamos a comer antes de que se enfríe la comida | Vamos a comer antes de que se enfría la comida | Vamos a comer antes de que se enfriará la comida | Vamos a comer antes de se enfríe la comida
// --- if clauses ---
If I have time, I'll go = Si tengo tiempo, voy | Si tenga tiempo, voy | Si tendré tiempo, voy | Si tuve tiempo, voy
If it rains, we'll stay home = Si llueve, nos quedamos en casa | Si llueva, nos quedamos en casa | Si lloverá, nos quedamos en casa | Si llovió, nos quedamos en casa
If I had money, I would travel = Si tuviera dinero, viajaría | Si tendría dinero, viajaría | Si tenía dinero, viajaría | Si tenga dinero, viajaría
If I were you, I would study = Si yo fuera tú, estudiaría | Si yo sería tú, estudiaría | Si yo era tú, estudiaría | Si yo sea tú, estudiaría
What would you (informal) do if you won the lottery? = ¿Qué harías si ganaras la lotería? | ¿Qué harías si ganarías la lotería? | ¿Qué harás si ganaras la lotería? | ¿Qué harías si ganes la lotería?
If we lived near the beach, we would swim every day = Si viviéramos cerca de la playa, nadaríamos todos los días | Si viviríamos cerca de la playa, nadaríamos todos los días | Si vivamos cerca de la playa, nadaríamos todos los días | Si viviéramos cerca de la playa, nadaremos todos los días
// --- por vs para ---
in order to = para | por | porque | por qué
three times a week = tres veces por semana | tres veces para semana | tres tiempos por semana
because of the rain = por la lluvia | para la lluvia | porque la lluvia
This gift is for you (informal) = Este regalo es para ti | Este regalo es por ti | Este regalo es para tú | Este regalo es para te
Thanks for the help = Gracias por la ayuda | Gracias para la ayuda | Gracias por el ayuda
Thanks for coming = Gracias por venir | Gracias para venir | Gracias por vienes
I'm leaving for Mexico tomorrow = Salgo para México mañana | Salgo por México mañana | Salgo de México mañana
We walked through the park = Caminamos por el parque | Caminamos para el parque | Caminamos a el parque
I paid ten dollars for the shirt = Pagué diez dólares por la camisa | Pagué diez dólares para la camisa | Pagué diez dólares de la camisa
My sister is studying to be a vet = Mi hermana estudia para ser veterinaria | Mi hermana estudia por ser veterinaria | Mi hermana estudia para ser veterinario | Mi hermana estudia para es veterinaria
The homework is for Monday = La tarea es para el lunes | La tarea es por el lunes | La tarea está para el lunes | La tarea es para lunes
We need the project by Friday = Necesitamos el proyecto para el viernes | Necesitamos el proyecto por el viernes | Necesitamos el proyecto para viernes
I talked to her on the phone = Hablé con ella por teléfono | Hablé con ella para teléfono | Hablé a ella por teléfono
This bus is for students = Este autobús es para estudiantes | Este autobús es por estudiantes | Este autobús está para estudiantes
`,
  b: `
My parents want me to get better grades = Mis papás quieren que saque mejores notas | Mis papás quieren que saco mejores notas | Mis papás quieren sacar mejores notas | Mis papás quieren que saque más buenas notas
I hope you (informal) have a lot of fun at the party = Espero que te diviertas mucho en la fiesta | Espero que te diviertes mucho en la fiesta | Espero divertirte mucho en la fiesta | Espero que se divierta mucho en la fiesta
When you (informal) finish your homework, you'll be able to play video games = Cuando termines tu tarea, podrás jugar videojuegos | Cuando terminas tu tarea, podrás jugar videojuegos | Cuando terminarás tu tarea, podrás jugar videojuegos | Cuando termines tu tarea, podrías jugar videojuegos
I don't think the movie is going to be good = No creo que la película vaya a ser buena | No creo que la película va a ser buena | No creo que la película vaya a ser bueno | No creo que la película vaya ser buena
It's possible that it will snow tomorrow = Es posible que nieve mañana | Es posible que nieva mañana | Es posible que nevará mañana | Es posible que neve mañana
I'm going to lend you my notes so that you can study (informal) = Te voy a prestar mis apuntes para que puedas estudiar | Te voy a prestar mis apuntes para que puedes estudiar | Te voy a prestar mis apuntes por que puedas estudiar | Te voy a prestar mis apuntes para puedas estudiar
Call me before you leave the house (informal) = Llámame antes de que salgas de la casa | Llámame antes de que sales de la casa | Llámeme antes de que salgas de la casa | Llámame antes de que saldrás de la casa
If I had a dog, I would take it to the park every day = Si tuviera un perro, lo llevaría al parque todos los días | Si tendría un perro, lo llevaría al parque todos los días | Si tuviera un perro, la llevaría al parque todos los días | Si tuviera un perro, lo llevaré al parque todos los días
If you (informal) need help, call me = Si necesitas ayuda, llámame | Si necesites ayuda, llámame | Si necesitarás ayuda, llámame | Si necesitas ayuda, llámeme
Thanks for everything; this card is for you (informal) = Gracias por todo; esta tarjeta es para ti | Gracias para todo; esta tarjeta es para ti | Gracias por todo; esta tarjeta es por ti | Gracias por todo; esta tarjeta es para tú
It's important that you all bring your passports = Es importante que traigan sus pasaportes | Es importante que traen sus pasaportes | Es importante que traigas tus pasaportes | Es importante traen sus pasaportes
Hopefully my team wins the championship this year = Ojalá que mi equipo gane el campeonato este año | Ojalá que mi equipo gana el campeonato este año | Ojalá que mi equipo ganará el campeonato este año | Ojalá que mi equipo ganó el campeonato este año
I doubt my brother will clean his room = Dudo que mi hermano limpie su cuarto | Dudo que mi hermano limpia su cuarto | Dudo que mi hermano limpiará su cuarto | Dudo mi hermano limpie su cuarto
We walked along the beach for two hours = Caminamos por la playa durante dos horas | Caminamos para la playa durante dos horas | Caminamos por la playa para dos horas
If it's sunny on Saturday, we'll go to the park = Si hace sol el sábado, vamos al parque | Si haga sol el sábado, vamos al parque | Si hará sol el sábado, vamos al parque | Si hace sol el sábado, vamos a el parque
`,
});
