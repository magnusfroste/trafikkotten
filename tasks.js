// THE CONTENT OF THE APP: what Kotten asks, the pictures to choose from and the two street scenes.
// app.js is the engine. Every line Kotten says is a recorded file in ljud/ (ljud/lines.json).
//
// A picture task (type 'pick'):
//   sound      the recorded question (ljud/<sound>.mp3); prompt is the same text, for the adult
//   options    2–3 pictures: {id, src | signal, alt}; the first is always the right one
//   hintSound  "Nästan! …" – said after a wrong try
//   dark       the cards are shown at night (the reflex task)
//   wide       the pictures are street scenes (4:3), not single things
// A street task (type 'signal' or 'look') is played by app.js (scenes).

export const APP = {
  title: 'Trafikkotten',
  storageKey: 'trafikkotten', // progress (level, rounds) is kept on this device under this name
  roundLength: 5,             // five small tasks, then Kotten cheers
  maxLevel: 2,                // 1: two pictures to choose from · 2: three where there are three
};

const pic = (id, alt) => ({ id, src: `bilder/${id}.svg`, alt });

export const PICKS = [
  {
    id: 'gubbe-ga', topic: 'gubbe', sound: 'gubbe-ga',
    prompt: 'Tryck på gubben som säger att vi får gå.',
    options: [
      { id: 'gron', signal: 'green', alt: 'Grön gubbe som går, längst ner' },
      { id: 'rod', signal: 'red', alt: 'Röd gubbe som står still, högst upp' },
    ],
    hint: 'Den gröna gubben går. Han lyser längst ner.', hintSound: 'tips-gron',
  },
  {
    id: 'gubbe-sta', topic: 'gubbe', sound: 'gubbe-sta',
    prompt: 'Tryck på gubben som säger stopp. Då står vi still och väntar.',
    options: [
      { id: 'rod', signal: 'red', alt: 'Röd gubbe som står still, högst upp' },
      { id: 'gron', signal: 'green', alt: 'Grön gubbe som går, längst ner' },
    ],
    hint: 'Den röda gubben står still. Han lyser högst upp.', hintSound: 'tips-rod',
  },
  {
    id: 'reflex-1', topic: 'reflex', sound: 'reflex-1', dark: true,
    prompt: 'Det är mörkt ute. Vilket barn syns bäst när bilens lampor lyser?',
    options: [pic('reflex-barn', 'Ett barn med reflexväst'), pic('morkt-barn', 'Ett barn i mörka kläder utan reflex')],
    hint: 'Reflexen lyser när lampor träffar den. Då syns du.', hintSound: 'tips-reflex',
  },
  {
    id: 'reflex-2', topic: 'reflex', sound: 'reflex-2',
    prompt: 'Vad gör att du syns i mörkret?',
    options: [pic('reflex', 'En reflex'), pic('nalle', 'En nalle'), pic('boll', 'En boll')],
    hint: 'Reflexen lyser när lampor träffar den. Då syns du.', hintSound: 'tips-reflex',
  },
  {
    id: 'hjalm-1', topic: 'hjalm', sound: 'hjalm-1',
    prompt: 'Vilket barn är redo att cykla?',
    options: [pic('cykel-hjalm', 'Ett barn på cykel med hjälm'), pic('cykel-utan', 'Ett barn på cykel utan hjälm')],
    hint: 'När vi cyklar har vi alltid hjälm på huvudet.', hintSound: 'tips-hjalm',
  },
  {
    id: 'hjalm-2', topic: 'hjalm', sound: 'hjalm-2',
    prompt: 'Vad ska du ha på huvudet när du cyklar?',
    options: [pic('hjalm', 'En cykelhjälm'), pic('kastrull', 'En kastrull'), pic('krona', 'En krona')],
    hint: 'När vi cyklar har vi alltid hjälm på huvudet.', hintSound: 'tips-hjalm',
  },
  {
    id: 'bil-1', topic: 'bil', sound: 'bil-1',
    prompt: 'Vad sitter du i när du åker bil?',
    options: [pic('bilbarnstol', 'En bilbarnstol'), pic('pall', 'En pall'), pic('gunga', 'En gunga')],
    hint: 'I bilen sitter du i bilbarnstolen, med bältet på. Klick!', hintSound: 'tips-bil',
  },
  {
    id: 'trottoar-1', topic: 'trottoar', wide: true, sound: 'trottoar-1',
    prompt: 'Var går vi när vi är ute och går?',
    options: [pic('trottoar', 'Ett barn och en vuxen går på trottoaren'), pic('gatan', 'Ett barn går mitt på gatan')],
    hint: 'Vi går på trottoaren, bredvid en vuxen. Gatan är för bilarna.', hintSound: 'tips-trottoar',
  },
  {
    id: 'leka-1', topic: 'leka', wide: true, sound: 'leka-1',
    prompt: 'Var är det bra att leka med bollen?',
    options: [pic('lekplats', 'Ett barn leker med boll på gräset'), pic('gata-boll', 'Ett barn leker med boll på gatan')],
    hint: 'Vi leker där det inte kör bilar, på gården eller på lekplatsen.', hintSound: 'tips-leka',
  },
  {
    id: 'hand-1', topic: 'hand', wide: true, sound: 'hand-1',
    prompt: 'Vilket barn gör ett säkert val vid gatan?',
    options: [pic('hand-kant', 'Ett barn håller en vuxen i handen vid kanten'), pic('springer', 'Ett barn springer ensamt mot gatan')],
    hint: 'Vid gatan håller vi en vuxen i handen och stannar vid kanten.', hintSound: 'tips-hand',
  },
];

// The lines for the street scenes, in the order they are said
export const SCENES = {
  signal: {
    start: { sound: 'knapp-1', text: 'Här är ett övergångsställe med lampor. Tryck på knappen.' },
    wait: { sound: 'knapp-2', text: 'Bra. Nu lyser den röda gubben. Vi står still och väntar på den gröna.' },
    go: { sound: 'knapp-3', text: 'Nu lyser den gröna gubben! Vi tittar ändå åt båda hållen. Tryck på den gröna gubben, så går vi över tillsammans.' },
    hint: { sound: 'tips-vanta', text: 'Den röda gubben står still. Vi väntar på den gröna.' },
  },
  look: {
    steps: [
      { side: 'left', sound: 'titta-1', text: 'Här finns inga lampor. Vid kanten stannar vi och håller en vuxen i handen. Vi tittar och lyssnar. Titta först åt vänster. Tryck på pilen som lyser.' },
      { side: 'right', sound: 'titta-2', text: 'Inga bilar där. Titta åt höger.' },
      { side: 'left', sound: 'titta-3', text: 'Nu tittar vi åt vänster igen.' },
    ],
    car: { sound: 'titta-bil', text: 'Där kommer en bil. Vi väntar tills den har kört förbi.' },
    clear: { sound: 'titta-klar', text: 'Vägen är tom. Nu går vi över tillsammans.' },
    hint: { sound: 'tips-pil', text: 'Tryck på pilen som lyser.' },
  },
};

export const PRAISE = [
  { sound: 'ratt-1', text: 'Ja! Bra val.' },
  { sound: 'ratt-2', text: 'Precis! Så gör vi.' },
  { sound: 'ratt-3', text: 'Ja, det är säkert.' },
  { sound: 'ratt-4', text: 'Snyggt! Du kan det här.' },
];
export const SHOW = { sound: 'visa', text: 'Titta här. Det här är det säkra valet.' };
export const DONE = { sound: 'klart', text: 'Hurra! Du vet hur man är säker i trafiken. Vill du spela en gång till?' };
export const HELLO = { sound: 'valkommen', text: 'Hej! Jag är Kotten. Följ med mig ut i trafiken. Vi är alltid tillsammans med en vuxen.' };

const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// A round: one street scene (they take turns) and four picture tasks on four different topics.
// Without the crossing with lamps in the round, one of the picture tasks is about the green and red man.
export function makeRound(roundNo, level) {
  const scene = roundNo % 2 === 0 ? 'signal' : 'look';
  const byTopic = {};
  for (const p of shuffle(PICKS)) (byTopic[p.topic] ||= p);
  let topics = shuffle(Object.keys(byTopic).filter((t) => t !== 'gubbe'));
  topics = scene === 'look' ? ['gubbe', ...topics.slice(0, 3)] : topics.slice(0, 4);
  const picks = shuffle(topics.map((t) => byTopic[t])).map((p) => {
    const options = level >= 2 ? p.options : p.options.slice(0, 2);
    return { ...p, type: 'pick', answer: p.options[0].id, options: shuffle(options) };
  });
  const at = 1 + Math.floor(Math.random() * 3); // the scene in the middle of the round, never first
  picks.splice(at, 0, { type: scene, id: scene });
  return picks;
}
