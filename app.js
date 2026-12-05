// The engine: rounds, Kotten, recorded speech, picture tasks (tap or drag to Kotten), the two street
// scenes, gentle hints, rising difficulty, the reward and progress kept on the device.
// The content (what is asked, the pictures, the lines) is in tasks.js.
import { APP, makeRound, SCENES, PRAISE, SHOW, DONE, HELLO } from './tasks.js';
import { signalCard, signalHead, street, pushBox, startScene } from './art.js';

const $ = (id) => document.getElementById(id);
const screens = ['start', 'task', 'done'];
const show = (name) => {
  screens.forEach((s) => { $(s).hidden = s !== name; });
  $('progress').parentElement.style.visibility = name === 'task' ? 'visible' : 'hidden';
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- progress, on this device only (no account, nothing leaves the device) ----
const store = {
  read() {
    try { return JSON.parse(localStorage.getItem(APP.storageKey)) || {}; } catch { return {}; }
  },
  write(patch) {
    try { localStorage.setItem(APP.storageKey, JSON.stringify({ ...this.read(), ...patch })); } catch { /* private mode: play without saving */ }
  },
};

// ---- what the maker learns: anonymous counts through skolappar's snippet (kotten.js), if it is loaded ----
const report = (name, value) => window.skolappar?.event(name, value);

// ---- the revision: from skolappar:version and skolappar:updated in <head>, shown on the start screen ----
(() => {
  const meta = (name) => document.querySelector(`meta[name="skolappar:${name}"]`)?.content?.trim();
  const at = $('version');
  if (at && meta('version')) at.textContent = `Version ${meta('version')}${meta('updated') ? ` · uppdaterad ${meta('updated')}` : ''}`;
})();

// ---- sound effects: made in the browser, no files ----
let soundOn = store.read().sound !== false;
let ctx;
function tone(notes) {
  if (!soundOn) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    let at = ctx.currentTime;
    for (const [hz, seconds] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.12, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + seconds);
      at += seconds * 0.8;
    }
  } catch { /* no sound on this device: the app works without it */ }
}
const sounds = {
  right: () => tone([[660, 0.12], [880, 0.2]]),
  wrong: () => tone([[300, 0.18]]),
  click: () => tone([[520, 0.06]]),
  done: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]),
};
function paintSound() {
  $('sound').textContent = soundOn ? '🔊' : '🔇';
  $('sound').setAttribute('aria-pressed', String(soundOn));
  $('sound').setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av');
}

// ---- speech: recorded lines only (ljud/<id>.mp3). No browser speech, not even as a fallback. ----
// speak() resolves when the line has been said (or at once without sound), so the next step can wait.
let playing = null;
let lastLine = null;
function speak(line) {
  if (!line) return Promise.resolve();
  lastLine = line;
  $('prompt').textContent = line.text ?? line.prompt;
  if (playing) { playing.pause(); playing.dispatchEvent(new Event('ended')); playing = null; }
  if (!soundOn || !line.sound) return Promise.resolve();
  const audio = new Audio(`ljud/${line.sound}.mp3`);
  playing = audio;
  return new Promise((resolve) => {
    const end = () => { if (playing === audio) playing = null; resolve(); };
    audio.addEventListener('ended', end, { once: true });
    audio.addEventListener('error', end, { once: true });
    audio.play().catch(end);
    setTimeout(end, 15000); // never wait for ever
  });
}

// ---- Kotten beside the question ----
function buddy(mood) { $('buddy').src = `kotten/${mood}.svg`; }
function wiggle(el) {
  el.classList.remove('wiggle');
  void el.offsetWidth;
  el.classList.add('wiggle');
}

// ---- a round ----
let level = Math.min(store.read().level || 1, APP.maxLevel);
let rounds = store.read().rounds || 0;
let round; // { tasks, done, firstTry, streak, missed, token }

function progress() {
  $('progress').style.width = `${(round.done / APP.roundLength) * 100}%`;
  const bar = $('progress').parentElement;
  bar.setAttribute('aria-valuenow', String(round.done));
  bar.setAttribute('aria-valuemax', String(APP.roundLength));
}

function nextTask() {
  const task = round.tasks[round.done];
  round.task = task;
  round.missed = false;
  round.wrong = 0;
  round.token = Symbol('task');
  $('feedback').textContent = '';
  progress();
  buddy('granskar');
  const stage = $('stage');
  stage.replaceChildren();
  stage.className = `stage stage-${task.type}`;
  stage.dataset.answer = task.answer || '';
  stage.dataset.n = String(round.done);
  if (task.type === 'pick') pick(task);
  else if (task.type === 'signal') signalScene();
  else lookScene();
}

// a wrong try: say so kindly, give a hint, nothing is lost
function missed(el, line) {
  round.missed = true;
  round.streak = 0;
  round.wrong += 1;
  if (el) wiggle(el);
  buddy('forsok');
  sounds.wrong();
  $('feedback').textContent = `↺ ${line.text}`;
  report('hint');
  return speak(line);
}

async function solved() {
  round.token = null; // no more taps on this task
  round.done += 1;
  if (!round.missed) { round.firstTry += 1; round.streak += 1; }
  // difficulty: up after three right in a row on the first try, down after a task that needed Kotten's help
  if (round.streak >= 3 && level < APP.maxLevel) { level += 1; round.streak = 0; report('level', level); }
  else if (round.wrong >= 2 && level > 1) level -= 1;
  progress();
  buddy(round.missed ? 'godkand' : 'gillar');
  sounds.right();
  const praise = PRAISE[(round.done + rounds) % PRAISE.length];
  $('feedback').textContent = `✓ ${praise.text}`;
  await Promise.all([speak(praise), wait(1200)]);
  if (round.done >= APP.roundLength) finish();
  else nextTask();
}

// ---- a picture task: tap the picture, or drag it to Kotten ----
function pick(task) {
  const cards = document.createElement('div');
  cards.className = `cards n${task.options.length}${task.dark ? ' dark' : ''}${task.wide ? ' wide' : ''}`;
  for (const option of task.options) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.id = option.id;
    card.setAttribute('aria-label', option.alt);
    card.innerHTML = option.signal ? signalCard(option.signal) : `<img src="${option.src}" alt="" draggable="false">`;
    if (task.dark && option.id === task.answer) card.insertAdjacentHTML('beforeend', '<span class="shine" aria-hidden="true">✦</span>');
    card.insertAdjacentHTML('beforeend', '<span class="mark" aria-hidden="true"></span>');
    card.addEventListener('click', () => { if (!card.dragged) choose(card, task); card.dragged = false; });
    draggable(card, task);
    cards.append(card);
  }
  $('stage').append(cards);
  speak(task);
}

function choose(card, task) {
  if (!round.token || card.classList.contains('wrong')) return;
  if (card.dataset.id !== task.answer) {
    card.classList.add('wrong');
    card.querySelector('.mark').textContent = '✗';
    const line = { sound: task.hintSound, text: `Nästan! ${task.hint}` };
    missed(card, line).then(() => {
      // after two tries Kotten shows the safe choice
      if (round.task === task && round.wrong >= 2 && round.token) showAnswer(task);
    });
    if (round.wrong >= 2) $('feedback').textContent = `↺ ${task.hint}`;
    return;
  }
  for (const c of $('stage').querySelectorAll('.card')) c.disabled = c !== card;
  card.classList.remove('show');
  card.classList.add('right');
  card.querySelector('.mark').textContent = '✓';
  solved();
}

function showAnswer(task) {
  const card = $('stage').querySelector(`.card[data-id="${task.answer}"]`);
  if (!card) return;
  card.classList.add('show');
  buddy('granskar');
  $('feedback').textContent = `👉 ${SHOW.text}`;
  speak(SHOW);
}

// drag with a finger or the mouse; dropped on Kotten it is chosen, anywhere else it goes back
function draggable(card, task) {
  card.addEventListener('pointerdown', (down) => {
    if (!round.token || card.disabled || down.button > 0) return;
    const sx = down.clientX, sy = down.clientY;
    let ghost = null;
    const move = (e) => {
      if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) < 14) return;
      if (!ghost) {
        const r = card.getBoundingClientRect();
        ghost = card.cloneNode(true);
        ghost.classList.add('ghost');
        Object.assign(ghost.style, { width: `${r.width}px`, height: `${r.height}px` });
        document.body.append(ghost);
        card.classList.add('lifted');
        $('buddy').classList.add('drop-ready');
      }
      ghost.style.transform = `translate(${e.clientX - ghost.offsetWidth / 2}px, ${e.clientY - ghost.offsetHeight / 2}px) scale(0.8)`;
    };
    const up = (e) => {
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerup', up);
      card.removeEventListener('pointercancel', up);
      if (!ghost) return; // a tap: the click event chooses
      card.dragged = true;
      ghost.remove();
      card.classList.remove('lifted');
      $('buddy').classList.remove('drop-ready');
      const b = $('buddy').getBoundingClientRect();
      const pad = 40;
      if (e.type === 'pointerup' && e.clientX > b.left - pad && e.clientX < b.right + pad && e.clientY > b.top - pad && e.clientY < b.bottom + pad) choose(card, task);
      setTimeout(() => { card.dragged = false; }, 0);
    };
    try { card.setPointerCapture(down.pointerId); } catch { /* synthetic events */ }
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
  });
}

// ---- the street scenes: a picture drawn in code with big buttons laid over it ----
function scene(svg) {
  const box = document.createElement('div');
  box.className = 'scene';
  box.innerHTML = `<svg class="street" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${svg}</svg>`;
  $('stage').append(box);
  return box;
}
// a button or a picture laid over the scene, in the scene's own units (400 × 300)
function over(box, tag, { x, y, w, h }, cls) {
  const el = document.createElement(tag);
  el.className = cls;
  Object.assign(el.style, { left: `${x / 4}%`, top: `${y / 3}%`, width: `${w / 4}%`, height: `${h / 3}%` });
  if (tag === 'button') el.type = 'button';
  box.append(el);
  return el;
}

async function cross(pair) {
  pair.classList.add('crossing');
  await wait(reduced ? 300 : 1700);
}

// A crossing with lamps: press the button, wait for the green man, tap him, cross together
function signalScene() {
  const s = SCENES.signal;
  const box = scene('');
  const svg = box.querySelector('svg');
  let state = 'start'; // start → waiting → green
  const paint = () => {
    svg.innerHTML = `${street({ signal: true })}${signalHead(state === 'green' ? 'green' : 'red', { x: 262, y: 2, scale: 0.9 })}${pushBox(state !== 'start')}`;
  };
  paint();
  const pair = over(box, 'img', { x: 132, y: 186, w: 112, h: 112 }, 'pair');
  pair.src = 'bilder/par.svg';
  pair.alt = '';
  const red = over(box, 'button', { x: 262, y: 2, w: 90, h: 90 }, 'hit lamp-hit');
  red.setAttribute('aria-label', 'Den röda gubben, högst upp');
  const green = over(box, 'button', { x: 262, y: 94, w: 90, h: 90 }, 'hit lamp-hit');
  green.setAttribute('aria-label', 'Den gröna gubben, längst ner');
  const push = over(box, 'button', { x: 266, y: 190, w: 84, h: 84 }, 'hit push-hit glow');
  push.setAttribute('aria-label', 'Knappen vid övergångsstället');
  const token = round.token;
  speak(s.start);

  push.addEventListener('click', async () => {
    if (round.token !== token) return;
    if (state !== 'start') { wiggle(red); speak(s.hint); return; }
    state = 'waiting';
    $('feedback').textContent = '';
    sounds.click();
    push.classList.remove('glow');
    paint();
    buddy('vantar');
    await Promise.all([speak(s.wait), wait(2500)]);
    if (round.token !== token) return;
    state = 'green';
    $('feedback').textContent = '';
    paint();
    green.classList.add('glow');
    buddy('granskar');
    speak(s.go);
  });
  const notYet = (el) => () => {
    if (round.token !== token) return;
    if (state === 'start') { wiggle(push); missed(push, s.start); return; }
    missed(el, s.hint);
  };
  red.addEventListener('click', notYet(red));
  green.addEventListener('click', async () => {
    if (round.token !== token) return;
    if (state !== 'green') { notYet(green)(); return; }
    round.token = null;
    green.classList.remove('glow');
    buddy('gillar');
    await cross(pair);
    round.token = token;
    solved();
  });
}

// A crossing without lamps: stop, look left, right (a car passes), left again, then cross together
function lookScene() {
  const s = SCENES.look;
  const box = scene(street());
  const pair = over(box, 'img', { x: 144, y: 186, w: 112, h: 112 }, 'pair');
  pair.src = 'bilder/par.svg';
  pair.alt = '';
  const car = over(box, 'img', { x: 410, y: 94, w: 120, h: 72 }, 'car');
  car.src = 'bilder/bil.svg';
  car.alt = '';
  const cone = over(box, 'div', { x: 0, y: 92, w: 200, h: 128 }, 'cone');
  const arrows = {
    left: over(box, 'button', { x: 8, y: 206, w: 92, h: 90 }, 'hit arrow left'),
    right: over(box, 'button', { x: 300, y: 206, w: 92, h: 90 }, 'hit arrow right'),
  };
  arrows.left.innerHTML = '<span aria-hidden="true">👀</span><b aria-hidden="true">◀</b>';
  arrows.right.innerHTML = '<b aria-hidden="true">▶</b><span aria-hidden="true">👀</span>';
  arrows.left.setAttribute('aria-label', 'Titta åt vänster');
  arrows.right.setAttribute('aria-label', 'Titta åt höger');
  const token = round.token;
  let step = 0;
  let busy = false;
  const ask = () => {
    $('feedback').textContent = '';
    const want = s.steps[step].side;
    for (const [side, el] of Object.entries(arrows)) el.classList.toggle('glow', side === want);
    buddy('granskar');
    speak(s.steps[step]);
  };
  ask();
  const look = (side) => async () => {
    if (round.token !== token || busy) return;
    if (side !== s.steps[step].side) { missed(arrows[side], s.hint); return; }
    busy = true;
    sounds.click();
    arrows[side].classList.remove('glow');
    cone.className = `cone on ${side}`;
    Object.assign(cone.style, { left: side === 'left' ? '0%' : '50%' });
    if (step === 1) {
      // to the right a car comes on the far lane; we wait until it has gone by
      buddy('vantar');
      car.classList.add('driving');
      await Promise.all([speak(s.car), wait(reduced ? 600 : 3200)]);
      car.classList.add('gone');
    } else await wait(700);
    cone.className = 'cone';
    step += 1;
    busy = false;
    if (round.token !== token) return;
    if (step < s.steps.length) { ask(); return; }
    round.token = null;
    buddy('gillar');
    await Promise.all([speak(s.clear), cross(pair)]);
    round.token = token;
    solved();
  };
  arrows.left.addEventListener('click', look('left'));
  arrows.right.addEventListener('click', look('right'));
}

// ---- the end of a round ----
function finish() {
  rounds += 1;
  store.write({ level, rounds });
  report('round_done', Math.round((round.firstTry / APP.roundLength) * 100));
  round.done = APP.roundLength;
  progress();
  // every task gives a star: the round is about doing it, not about a score
  $('result').textContent = '★'.repeat(APP.roundLength);
  show('done');
  sounds.done();
  setTimeout(() => speak(DONE), 500);
}

function start() {
  round = { tasks: makeRound(rounds, level), done: 0, firstTry: 0, streak: 0, missed: false, wrong: 0, token: null };
  show('task');
  report('round_start');
  report('level', level);
  nextTask();
}

// ---- wiring ----
show('start');
$('start-scene').innerHTML = startScene();
paintSound();
$('play').addEventListener('click', start);
$('again').addEventListener('click', start);
$('hello').addEventListener('click', () => { wiggle($('hello')); speak(HELLO); });
$('speak').addEventListener('click', () => speak(lastLine));
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.write({ sound: soundOn });
  if (!soundOn && playing) { playing.pause(); playing.dispatchEvent(new Event('ended')); }
  if (!soundOn) report('sound_off');
  paintSound();
});
