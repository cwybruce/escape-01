// The Night Archivist — a one-room escape game.
//
// You are the night archivist of the Brinewick records vault. The tide
// came in, the door slammed, and the water is still rising under it.
// Three locks stand between you and the harbour dawn:
//
//   1. a padlocked desk drawer (its brass key is under the rug),
//   2. an iron safe with a combination dial (the combination is
//      written on the wall in ink only a UV torch can read),
//   3. the vault door itself: a keypad whose code has been circled
//      in red pencil on the tide poster all along, plus the iron key
//      sleeping inside the safe.
//
// Click to search. Select an inventory item, then click where to use it.

import { drawRoom, drawDial, drawKey, drawPadlock, rr, grad, text, TIDE_ROWS, TIDE_CIRCLES, charCentre, W, H } from './art.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const SAFE_CODE = [17, 42, 9];
const KEYPAD_CODE = '2841';

function freshState() {
  return {
    phase: 'intro',           // intro | play | escaped
    zoom: null,               // null | dial | keypad | poster | note
    rugLifted: false,
    hasBrassKey: false,
    drawerUnlocked: false,
    drawerOpen: false,
    hasTorch: false,
    hasNote: false,
    uvRevealed: false,
    dialValue: 0,
    dialEntered: [],
    safeOpen: false,
    hasIronKey: false,
    keypadEntry: '',
    keypadDone: false,
    escaped: false,
    inventory: [],            // item ids in pickup order
    selected: null,
    message: '',
    messageUntil: 0,
    startedAt: 0,
    finishedIn: 0,
    clicks: 0,
    hintsUsed: 0,
    hover: null,
    mouse: { x: -99, y: -99 },
    shake: 0,
  };
}
let S = freshState();

const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm from the rug. It fits a padlock.' },
  torch: { name: 'UV torch', blurb: 'A violet torch for reading faded ink.' },
  note: { name: 'Torn note', blurb: 'Click to read it.' },
  ironKey: { name: 'Iron key', blurb: 'Heavy. This is the vault door key.' },
};

function say(msg, seconds = 4.2) {
  S.message = msg;
  S.messageUntil = performance.now() / 1000 + seconds;
  statusEl.textContent = msg;
}

function objective() {
  if (S.phase === 'intro') return 'Find a way out before the tide bell.';
  if (S.escaped) return 'Out. The harbour has never looked better.';
  if (!S.hasBrassKey && !S.drawerUnlocked) return 'Search the room. Something small is hiding.';
  if (!S.drawerOpen) return 'Open the padlocked desk drawer.';
  if (!S.hasTorch) return 'Take what the drawer was keeping.';
  if (!S.uvRevealed) return 'The torch reads what eyes cannot. Try the bare wall.';
  if (!S.safeOpen) return 'Turn the safe dial: three numbers, in order.';
  if (!S.hasIronKey) return 'Take the iron key from the safe.';
  if (!S.keypadDone) return 'The door wants a code. It has been in plain sight all night.';
  return 'Code accepted. Now the iron key, in the door.';
}

function hint() {
  S.hintsUsed++;
  let h;
  if (!S.rugLifted && !S.hasBrassKey) h = 'The rug corner is folded up, and something glints beneath it.';
  else if (!S.hasBrassKey) h = 'Take the brass key from under the rug.';
  else if (!S.drawerUnlocked) h = 'Select the brass key, then click the desk drawer padlock.';
  else if (!S.drawerOpen) h = 'The drawer is unlocked. Click it again to open it.';
  else if (!S.hasTorch) h = 'Click the open drawer to take the UV torch and the note.';
  else if (!S.uvRevealed) h = 'Select the UV torch and shine it on the bare wall above the safe.';
  else if (!S.safeOpen) h = 'Click the safe. Dial 17, press SET, then 42, then 09.';
  else if (!S.hasIronKey) h = 'Click the open safe to take the iron key.';
  else if (!S.keypadDone) h = 'Read the tide poster: four digits are circled in red, top to bottom.';
  else h = 'Select the iron key and click the vault door.';
  say('Hint: ' + h, 6);
  sfx.click();
}

function give(id) {
  if (!S.inventory.includes(id)) S.inventory.push(id);
  S.selected = id;
}

// ------------------------------------------------------------- hotspots
const HOTSPOTS = [
  { id: 'keypad', x: 1142, y: 322, w: 68, h: 96, label: 'Door keypad' },
  { id: 'door', x: 1120, y: 108, w: 144, h: 452, label: 'Vault door' },
  { id: 'uvwall', x: 916, y: 262, w: 180, h: 70, label: 'Bare wall above the safe' },
  { id: 'safe', x: 914, y: 330, w: 196, h: 232, label: 'Iron safe' },
  { id: 'drawer', x: 644, y: 460, w: 166, h: 68, label: 'Desk drawer' },
  { id: 'poster', x: 598, y: 108, w: 154, h: 216, label: 'Tide poster' },
  { id: 'clock', x: 792, y: 100, w: 108, h: 214, label: 'Wall clock' },
  { id: 'window', x: 348, y: 96, w: 224, h: 296, label: 'Window' },
  { id: 'shelf', x: 100, y: 120, w: 220, h: 420, label: 'Ledger shelves' },
  { id: 'rug', x: 336, y: 548, w: 160, h: 86, label: 'Folded rug corner' },
  { id: 'cat', x: 952, y: 556, w: 190, h: 84, label: 'Mackerel, the vault cat' },
  { id: 'desk', x: 540, y: 330, w: 356, h: 140, label: 'Archivist\u2019s desk' },
];

function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

function clickRoom(id) {
  switch (id) {
    case 'rug':
      if (!S.rugLifted) {
        S.rugLifted = true;
        sfx.click();
        say('Under the folded rug corner: a brass key, hidden by whoever locked up last.');
      } else if (!S.hasBrassKey) {
        S.hasBrassKey = true;
        give('brassKey');
        sfx.pickup();
        say('Brass key taken. Small, and still warm.');
      } else say('Just dust and a pale rectangle where the key lay.');
      break;
    case 'drawer':
      if (!S.drawerUnlocked) {
        if (S.selected === 'brassKey') {
          S.drawerUnlocked = true;
          sfx.keyTurn();
          setTimeout(() => sfx.unlock(), 160);
          say('The padlock springs open. Click the drawer to look inside.');
        } else if (S.hasBrassKey) {
          sfx.deny();
          say('Padlocked. Select the brass key in your inventory first, then click here.');
        } else {
          sfx.deny();
          S.shake = 6;
          say('Padlocked shut. The key must be somewhere in this room.');
        }
      } else if (!S.drawerOpen) {
        S.drawerOpen = true;
        sfx.click();
        say('Inside: a UV torch and a torn note, kept dry for years.');
      } else if (!S.hasTorch) {
        S.hasTorch = true;
        S.hasNote = true;
        give('torch');
        S.inventory.push('note');
        sfx.pickup();
        say('UV torch and torn note taken. The note is in your inventory — click it to read.');
      } else say('Empty now, except for the smell of old paper.');
      break;
    case 'uvwall':
      if (S.uvRevealed) say('17 · 42 · 09 — “the bells, in order”. The safe dial will want these.');
      else if (S.selected === 'torch') {
        S.uvRevealed = true;
        sfx.unlock();
        say('Violet light wakes the wall: 17 · 42 · 09, and beneath, “the bells, in order”.');
      } else if (S.hasTorch) {
        sfx.deny();
        say('Faint smudges on the plaster. Select the UV torch and shine it here.');
      } else say('Bare plaster, faintly smudged, as if something was written and washed away.');
      break;
    case 'safe':
      if (!S.safeOpen) {
        S.zoom = 'dial';
        sfx.click();
        say(S.uvRevealed
          ? 'The Harrow & Sons dial. Three numbers, each confirmed with SET.'
          : 'A combination dial, 0 to 59. You do not know the numbers — yet.');
      } else if (!S.hasIronKey) {
        S.hasIronKey = true;
        give('ironKey');
        sfx.pickup();
        say('The iron key, heavy as a promise. Now the door.');
      } else say('Ledgers, coin rolls, and the smell of cold iron. Nothing else you need.');
      break;
    case 'keypad':
      if (S.keypadDone) say('The keypad glows green. The chain is off; only the key remains.');
      else {
        S.zoom = 'keypad';
        sfx.click();
        say('Four digits. Somewhere in this room they are already written down.');
      }
      break;
    case 'door':
      if (S.keypadDone && S.selected === 'ironKey') escape();
      else if (S.keypadDone && S.hasIronKey) {
        sfx.deny();
        say('The chain is off. Select the iron key, then click the door.');
      } else if (S.keypadDone) say('The keypad accepted its code, but the iron lock still holds. You need its key.');
      else {
        sfx.deny();
        S.shake = 6;
        say('Chained, keypad-locked, and key-locked. Three problems, one door.');
      }
      break;
    case 'poster':
      S.zoom = 'poster';
      sfx.click();
      break;
    case 'clock':
      say('Stopped at 11:47, when the water first came under the door. The pendulum still tries.');
      sfx.click();
      break;
    case 'window':
      say('Rain, the harbour, the lighthouse sweeping past. The tide is at the vault steps already.');
      sfx.click();
      break;
    case 'shelf':
      say('Forty years of harbour ledgers. Every ship that ever paid its dues, alphabetised.');
      sfx.click();
      break;
    case 'cat':
      say('Mackerel opens one eye, judges your progress, and goes back to sleep.');
      sfx.click();
      break;
    case 'desk':
      say('Tonight\u2019s ledger, an inkwell, a magnifier. Your handwriting stops mid-line at 11:47.');
      sfx.click();
      break;
    default:
      break;
  }
}

function escape() {
  S.escaped = true;
  S.phase = 'escaped';
  S.zoom = null;
  S.finishedIn = Math.max(1, Math.round((performance.now() - S.startedAt) / 1000));
  sfx.doorOpen();
  setTimeout(() => sfx.bell(), 500);
  say('The iron key turns. Dawn, gulls, and the tide bell — you are out.', 8);
}

// ------------------------------------------------------------- zoom logic
function dialTurn(delta) {
  S.dialValue = ((S.dialValue + delta) % 60 + 60) % 60;
  sfx.dialTick();
}

function dialSet() {
  S.dialEntered.push(S.dialValue);
  sfx.dialSet();
  if (S.dialEntered.length < 3) {
    say(`Set: ${S.dialEntered.map((n) => String(n).padStart(2, '0')).join(' · ')} — ${3 - S.dialEntered.length} to go.`);
    return;
  }
  const ok = S.dialEntered.every((n, i) => n === SAFE_CODE[i]);
  S.dialEntered = [];
  if (ok) {
    S.safeOpen = true;
    S.zoom = null;
    sfx.safeOpen();
    setTimeout(() => sfx.unlock(), 350);
    say('Somewhere inside the Harrow & Sons, bolts slide home. The safe is open.');
  } else {
    sfx.deny();
    S.shake = 8;
    say('A dull clunk. Wrong combination — the dial resets. The wall said 17 · 42 · 09.');
  }
}

function keypadPress(k) {
  if (k === 'C') {
    S.keypadEntry = '';
    sfx.click();
    return;
  }
  if (k === 'ENTER') {
    if (S.keypadEntry === KEYPAD_CODE) {
      S.keypadDone = true;
      S.keypadEntry = '';
      S.zoom = null;
      sfx.unlock();
      say('Green. The chain drops with a clatter. One lock left: the iron key.');
    } else {
      sfx.deny();
      S.shake = 8;
      S.keypadEntry = '';
      say('Red buzz. Wrong code. The tide poster has been trying to tell you all night.');
    }
    return;
  }
  if (S.keypadEntry.length < 4) {
    S.keypadEntry += k;
    sfx.beep();
  }
}

// ------------------------------------------------------------- layout
const INV_Y = 652;
const SLOT = 62;
function slotRect(i) {
  return { x: 442 + i * (SLOT + 12), y: INV_Y, w: SLOT, h: SLOT };
}
const HUD_BUTTONS = [
  { id: 'hint', x: 1012, y: 14, w: 78, h: 36, label: 'Hint' },
  { id: 'sound', x: 1100, y: 14, w: 78, h: 36, label: 'Sound' },
  { id: 'restart', x: 1188, y: 14, w: 78, h: 36, label: 'Restart' },
];

function zoomButtons() {
  if (S.zoom === 'dial') {
    return [
      { id: 'd-10', x: 408, y: 520, w: 92, h: 52, label: '−10' },
      { id: 'd-1', x: 512, y: 520, w: 92, h: 52, label: '−1' },
      { id: 'dset', x: 616, y: 512, w: 128, h: 60, label: 'SET' },
      { id: 'd+1', x: 756, y: 520, w: 92, h: 52, label: '+1' },
      { id: 'd+10', x: 860, y: 520, w: 92, h: 52, label: '+10' },
      { id: 'close', x: 948, y: 96, w: 44, h: 44, label: '✕' },
    ];
  }
  if (S.zoom === 'keypad') {
    const btns = [];
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'ENTER'];
    keys.forEach((k, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      btns.push({ id: 'k' + k, x: 516 + col * 92, y: 300 + row * 76, w: 80, h: 64, label: k });
    });
    btns.push({ id: 'close', x: 848, y: 96, w: 44, h: 44, label: '✕' });
    return btns;
  }
  if (S.zoom === 'poster') return [{ id: 'close', x: 848, y: 72, w: 44, h: 44, label: '✕' }];
  if (S.zoom === 'note') return [{ id: 'close', x: 848, y: 132, w: 44, h: 44, label: '✕' }];
  return [];
}

function hit(rects, x, y) {
  return rects.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) || null;
}

// ------------------------------------------------------------- input
function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (ev.clientX - rect.left - ox) / scale,
    y: (ev.clientY - rect.top - oy) / scale,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toLogical(ev);
  S.mouse = p;
  if (S.phase !== 'play') { S.hover = null; return; }
  if (S.zoom) {
    S.hover = hit(zoomButtons(), p.x, p.y);
  } else {
    const inv = S.inventory.findIndex((_, i) => hit([slotRect(i)], p.x, p.y));
    S.hover = hit(HUD_BUTTONS, p.x, p.y)
      || (inv >= 0 ? { id: 'inv', label: ITEMS[S.inventory[inv]].name } : hotspotAt(p.x, p.y));
  }
  canvas.style.cursor = S.hover ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toLogical(ev);
  S.clicks++;
  if (S.phase === 'intro') {
    S.phase = 'play';
    S.startedAt = performance.now();
    sfx.click();
    say('The door slammed at 11:47. The tide is rising. Search the room — click anything that catches your eye.', 6);
    return;
  }
  if (S.phase === 'escaped') {
    if (hit([{ x: 520, y: 520, w: 240, h: 58 }], p.x, p.y)) restart();
    return;
  }
  if (S.zoom) {
    const b = hit(zoomButtons(), p.x, p.y);
    if (!b) return;
    if (b.id === 'close') { S.zoom = null; sfx.click(); return; }
    if (b.id.startsWith('d')) {
      if (b.id === 'dset') dialSet();
      else dialTurn(parseInt(b.id.slice(1), 10));
      return;
    }
    if (b.id.startsWith('k')) keypadPress(b.id.slice(1));
    return;
  }
  const hud = hit(HUD_BUTTONS, p.x, p.y);
  if (hud) {
    if (hud.id === 'hint') hint();
    else if (hud.id === 'sound') { sfx.toggleMute(); say(sfx.muted ? 'Sound off.' : 'Sound on.'); }
    else if (hud.id === 'restart') restart();
    return;
  }
  const invIdx = S.inventory.findIndex((_, i) => hit([slotRect(i)], p.x, p.y));
  if (invIdx >= 0) {
    const id = S.inventory[invIdx];
    if (id === 'note') {
      S.zoom = 'note';
      sfx.click();
      return;
    }
    S.selected = S.selected === id ? null : id;
    sfx.click();
    say(S.selected ? `${ITEMS[id].name} selected. ${ITEMS[id].blurb}` : `${ITEMS[id].name} put away.`);
    return;
  }
  const spot = hotspotAt(p.x, p.y);
  if (spot) clickRoom(spot.id);
});

window.addEventListener('keydown', (ev) => {
  if (S.phase === 'intro' && (ev.key === 'Enter' || ev.key === ' ')) {
    canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, clientY: 0 }));
    return;
  }
  if (S.phase !== 'play') return;
  if (ev.key === 'Escape') { S.zoom = null; return; }
  if (ev.key === 'h' || ev.key === 'H') { if (!S.zoom) hint(); return; }
  if (S.zoom === 'dial') {
    if (ev.key === 'ArrowLeft') dialTurn(ev.shiftKey ? -10 : -1);
    else if (ev.key === 'ArrowRight') dialTurn(ev.shiftKey ? 10 : 1);
    else if (ev.key === 'Enter') dialSet();
  } else if (S.zoom === 'keypad') {
    if (/^[0-9]$/.test(ev.key)) keypadPress(ev.key);
    else if (ev.key === 'Enter') keypadPress('ENTER');
    else if (ev.key === 'Backspace') keypadPress('C');
  }
});

function restart() {
  const keepPhase = 'play';
  S = freshState();
  S.phase = keepPhase;
  S.startedAt = performance.now();
  sfx.click();
  say('11:47 again. The door slams, the tide rises. You know where everything hides now.', 5);
}

// ------------------------------------------------------------- drawing
function drawButton(c, b, opts = {}) {
  const hovered = S.hover && S.hover.id === b.id;
  c.fillStyle = opts.primary
    ? grad(c, b.x, b.y, b.x, b.y + b.h, [[0, hovered ? '#d9a84d' : '#b98a34'], [1, '#8a6420']])
    : grad(c, b.x, b.y, b.x, b.y + b.h, [[0, hovered ? '#3d4f59' : '#2c3a42'], [1, '#1c262c']]);
  rr(c, b.x, b.y, b.w, b.h, 9); c.fill();
  c.strokeStyle = opts.primary ? '#e8c87a' : '#54666f';
  c.lineWidth = 1.8;
  rr(c, b.x, b.y, b.w, b.h, 9); c.stroke();
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1,
    `${opts.primary ? '700 ' : '600 '}${opts.fontSize || 17}px Georgia, serif`,
    opts.primary ? '#2c1e08' : '#e8dfc8');
}

function drawItemIcon(c, id, cx, cy, s = 1) {
  if (id === 'brassKey') drawKey(c, cx, cy, 0.95 * s, '#e3bc5e', -0.25);
  else if (id === 'ironKey') drawKey(c, cx, cy, 1.05 * s, '#cfd8e2', -0.25);
  else if (id === 'torch') {
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.6);
    c.scale(s, s);
    c.fillStyle = '#4a3560';
    rr(c, -8, -4, 34, 15, 5); c.fill();
    c.fillStyle = '#6b4e8c';
    rr(c, 22, -7, 12, 21, 4); c.fill();
    c.fillStyle = '#c9a0ff';
    c.beginPath(); c.ellipse(34, 3.5, 3.4, 8, 0, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(40, 3.5, 2, 40, 3.5, 30);
    g.addColorStop(0, 'rgba(170,110,255,0.55)');
    g.addColorStop(1, 'rgba(170,110,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(34, -4); c.lineTo(66, -16); c.lineTo(66, 24); c.lineTo(34, 11); c.closePath(); c.fill();
    c.restore();
  } else if (id === 'note') {
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.08);
    c.scale(s, s);
    c.fillStyle = '#e9dfc4';
    rr(c, -19, -24, 38, 48, 3); c.fill();
    c.strokeStyle = 'rgba(90,72,38,0.8)'; c.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(-13, -14 + i * 9); c.lineTo(13 - (i % 3) * 6, -14 + i * 9); c.stroke();
    }
    c.restore();
  }
}

function drawHUD(c, t) {
  // top bar
  c.fillStyle = 'rgba(10,14,20,0.82)';
  c.fillRect(0, 0, W, 62);
  c.fillStyle = 'rgba(201,162,77,0.5)';
  c.fillRect(0, 62, W, 2);
  text(c, 'THE NIGHT ARCHIVIST', 26, 24, '700 19px Georgia, serif', '#e8dfc8', 'left');
  text(c, objective(), 26, 47, 'italic 14.5px Georgia, serif', '#b9c8d2', 'left');
  // locks progress
  const locks = [
    { done: S.drawerOpen, label: 'drawer' },
    { done: S.safeOpen, label: 'safe' },
    { done: S.keypadDone, label: 'keypad' },
  ];
  locks.forEach((l, i) => {
    const lx = 768 + i * 58;
    drawPadlock(c, lx, 26, 0.72, l.done);
    text(c, l.label, lx, 50, '10.5px Georgia, serif', l.done ? '#5ee08c' : '#93a5ae');
  });
  // timer
  if (S.phase === 'play' || S.phase === 'escaped') {
    const secs = S.phase === 'escaped'
      ? S.finishedIn
      : Math.max(0, Math.floor((performance.now() - S.startedAt) / 1000));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    text(c, `${mm}:${ss}`, 966, 32, '700 19px monospace', '#e8dfc8');
  }
  HUD_BUTTONS.forEach((b) => drawButton(c, b, { fontSize: 15 }));
  if (sfx.muted) {
    c.strokeStyle = '#e05a4d'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(1106, 44); c.lineTo(1172, 20); c.stroke();
  }

  // inventory bar
  c.fillStyle = 'rgba(10,14,20,0.86)';
  rr(c, 300, INV_Y - 12, 680, SLOT + 24, 14); c.fill();
  c.strokeStyle = 'rgba(201,162,77,0.45)'; c.lineWidth = 1.6;
  rr(c, 300, INV_Y - 12, 680, SLOT + 24, 14); c.stroke();
  text(c, 'INVENTORY', 316, INV_Y + SLOT / 2, '700 12px Georgia, serif', '#93a5ae', 'left');
  if (S.inventory.length === 0) {
    text(c, 'empty pockets — search the room', 640, INV_Y + SLOT / 2, 'italic 15px Georgia, serif', '#6b7a83');
  }
  S.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const sel = S.selected === id;
    c.fillStyle = sel ? 'rgba(201,162,77,0.30)' : 'rgba(255,255,255,0.06)';
    rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
    c.strokeStyle = sel ? '#e8c87a' : '#54666f';
    c.lineWidth = sel ? 2.6 : 1.6;
    rr(c, r.x, r.y, r.w, r.h, 10); c.stroke();
    drawItemIcon(c, id, r.x + r.w / 2 - 4, r.y + r.h / 2);
  });
  const selName = S.selected ? ITEMS[S.selected].name : 'nothing selected';
  text(c, selName, 964, INV_Y + SLOT / 2, 'italic 13.5px Georgia, serif', '#b9c8d2', 'right');

  // message toast
  const now = performance.now() / 1000;
  if (S.message && now < S.messageUntil) {
    const fade = Math.min(1, (S.messageUntil - now) / 0.6);
    c.save();
    c.globalAlpha = fade;
    c.font = '16.5px Georgia, serif';
    const tw = Math.min(1080, c.measureText(S.message).width + 44);
    c.fillStyle = 'rgba(12,17,24,0.92)';
    rr(c, 640 - tw / 2, 576, tw, 42, 11); c.fill();
    c.strokeStyle = 'rgba(201,162,77,0.55)'; c.lineWidth = 1.6;
    rr(c, 640 - tw / 2, 576, tw, 42, 11); c.stroke();
    text(c, S.message, 640, 598, '16.5px Georgia, serif', '#f0e8d2');
    c.restore();
  }

  // hover label
  if (S.hover && S.hover.label && S.phase === 'play' && !S.zoom) {
    const label = S.hover.label;
    c.font = '600 14px Georgia, serif';
    const tw = c.measureText(label).width + 22;
    const lx = Math.min(W - tw - 8, Math.max(8, S.mouse.x + 16));
    const ly = Math.max(70, S.mouse.y - 38);
    c.fillStyle = 'rgba(12,17,24,0.9)';
    rr(c, lx, ly, tw, 28, 8); c.fill();
    c.strokeStyle = 'rgba(201,162,77,0.6)'; c.lineWidth = 1.4;
    rr(c, lx, ly, tw, 28, 8); c.stroke();
    text(c, label, lx + tw / 2, ly + 15, '600 14px Georgia, serif', '#f0e8d2');
  }
}

function panel(c, x, y, w, h) {
  c.fillStyle = 'rgba(6,9,14,0.66)';
  c.fillRect(0, 0, W, H);
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#26333d'], [1, '#17212a']]);
  rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = 'rgba(201,162,77,0.65)'; c.lineWidth = 2.2;
  rr(c, x, y, w, h, 18); c.stroke();
}

function drawZoom(c, t) {
  const btns = zoomButtons();
  if (S.zoom === 'dial') {
    panel(c, 348, 84, 644, 528);
    text(c, 'HARROW & SONS — COMBINATION DIAL', 640, 126, '700 21px Georgia, serif', '#e8dfc8');
    text(c, S.uvRevealed
      ? 'The wall said 17 · 42 · 09. Turn, then SET each number.'
      : 'Three numbers open it. You have not found them yet.',
      640, 156, 'italic 15.5px Georgia, serif', '#b9c8d2');
    drawDial(c, 640, 330, 128, S.dialValue, t);
    // entered progress
    for (let i = 0; i < 3; i++) {
      const px = 588 + i * 52;
      const has = i < S.dialEntered.length;
      c.fillStyle = has ? 'rgba(94,224,140,0.22)' : 'rgba(255,255,255,0.06)';
      rr(c, px - 21, 468, 42, 34, 8); c.fill();
      c.strokeStyle = has ? '#5ee08c' : '#54666f'; c.lineWidth = 1.8;
      rr(c, px - 21, 468, 42, 34, 8); c.stroke();
      text(c, has ? String(S.dialEntered[i]).padStart(2, '0') : '··', px, 486,
        '700 17px monospace', has ? '#5ee08c' : '#6b7a83');
    }
    btns.forEach((b) => drawButton(c, b, { primary: b.id === 'dset', fontSize: b.id === 'dset' ? 21 : 19 }));
  } else if (S.zoom === 'keypad') {
    panel(c, 448, 84, 444, 528);
    text(c, 'VAULT DOOR KEYPAD', 640, 126, '700 21px Georgia, serif', '#e8dfc8');
    text(c, 'Four digits, then ENTER.', 640, 156, 'italic 15.5px Georgia, serif', '#b9c8d2');
    c.fillStyle = '#0c2418';
    rr(c, 516, 186, 248, 76, 12); c.fill();
    c.strokeStyle = '#3fae6a'; c.lineWidth = 2.2;
    rr(c, 516, 186, 248, 76, 12); c.stroke();
    const shown = (S.keypadEntry + '····').slice(0, 4).split('').join(' ');
    text(c, shown, 640, 226, '700 40px monospace', '#5ee08c');
    btns.forEach((b) => drawButton(c, b, {
      primary: b.id === 'kENTER',
      fontSize: b.id === 'kENTER' ? 16 : 22,
    }));
  } else if (S.zoom === 'poster') {
    panel(c, 428, 60, 464, 600);
    const x = 478, y = 92, w = 364, h = 520;
    c.fillStyle = grad(c, x, y, x, y + h, [[0, '#eee2c8'], [1, '#dbc9a2']]);
    rr(c, x, y, w, h, 6); c.fill();
    c.strokeStyle = '#8a7648'; c.lineWidth = 2.4;
    rr(c, x + 12, y + 12, w - 24, h - 24, 4); c.stroke();
    text(c, 'BRINEWICK', 640, y + 52, '700 34px Georgia, serif', '#4a3a20');
    text(c, 'TIDE TABLE · WINTER', 640, y + 90, '700 21px Georgia, serif', '#4a3a20');
    c.strokeStyle = '#8a7648'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x + 36, y + 118); c.lineTo(x + w - 36, y + 118); c.stroke();
    TIDE_ROWS.forEach((row, i) => {
      const ry = y + 152 + i * 42;
      text(c, row[0], x + 52, ry, '700 23px Georgia, serif', '#5a4826', 'left');
      text(c, row[1], x + 142, ry, '23px Georgia, serif', '#5a4826', 'left');
      text(c, row[2], x + w - 48, ry, '23px Georgia, serif', '#5a4826', 'right');
    });
    c.strokeStyle = 'rgba(178,44,36,0.92)'; c.lineWidth = 3.4;
    TIDE_CIRCLES.forEach((circ, i) => {
      const row = TIDE_ROWS[circ.row];
      const sy = y + 152 + circ.row * 42;
      const sx = circ.field === 2
        ? charCentre(c, row[2], x + w - 48, 'right', circ.idx, '23px Georgia, serif')
        : charCentre(c, row[1], x + 142, 'left', circ.idx, '23px Georgia, serif');
      c.beginPath();
      c.ellipse(sx, sy, 17, 15, i % 2 ? -0.22 : 0.18, 0.3, Math.PI * 2 + 0.7);
      c.stroke();
    });
    text(c, 'mind the bell — E.', 640, y + h - 36, 'italic 20px Georgia, serif', '#7a2c24');
    text(c, 'Four digits, circled in red pencil. Read them top to bottom.',
      640, 688, 'italic 16px Georgia, serif', '#b9c8d2');
    btns.forEach((b) => drawButton(c, b, { fontSize: 19 }));
  } else if (S.zoom === 'note') {
    panel(c, 428, 120, 464, 440);
    const x = 478, y = 156, w = 364, h = 340;
    c.save();
    c.translate(640, y + h / 2);
    c.rotate(-0.012);
    c.translate(-w / 2, -h / 2);
    c.fillStyle = grad(c, 0, 0, 0, h, [[0, '#eee2c8'], [1, '#e0d0aa']]);
    rr(c, 0, 0, w, h, 5); c.fill();
    c.strokeStyle = 'rgba(138,118,72,0.6)'; c.lineWidth = 2;
    rr(c, 10, 10, w - 20, h - 20, 4); c.stroke();
    const lines = [
      'If you are reading this, the',
      'door has done it again.',
      '',
      'The drawer keeps my violet torch.',
      'Shine it on the bare wall above',
      'the safe — I wrote the dial',
      'numbers there in ink that only',
      'violet light can wake.',
      '',
      'The door code is circled on the',
      'tide poster, where it has hung',
      'in plain sight for years.',
      '',
      'Feed Mackerel. — E.',
    ];
    lines.forEach((ln, i) => {
      text(c, ln, 36, 44 + i * 21.5, 'italic 17.5px Georgia, serif', '#4a3a20', 'left');
    });
    c.restore();
    btns.forEach((b) => drawButton(c, b, { fontSize: 19 }));
  }
}

function drawIntro(c, t) {
  c.fillStyle = 'rgba(6,9,14,0.58)';
  c.fillRect(0, 0, W, H);
  const x = 290, y = 128, w = 700, h = 430;
  c.fillStyle = grad(c, x, y, x, y + h, [[0, 'rgba(30,42,52,0.97)'], [1, 'rgba(18,26,34,0.97)']]);
  rr(c, x, y, w, h, 20); c.fill();
  c.strokeStyle = 'rgba(201,162,77,0.75)'; c.lineWidth = 2.4;
  rr(c, x, y, w, h, 20); c.stroke();
  text(c, 'THE NIGHT ARCHIVIST', 640, y + 66, '700 44px Georgia, serif', '#f0e8d2');
  text(c, 'an escape room in one flooded vault', 640, y + 106, 'italic 18px Georgia, serif', '#b9c8d2');
  c.strokeStyle = 'rgba(201,162,77,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(470, y + 132); c.lineTo(810, y + 132); c.stroke();
  const lines = [
    'Brinewick, 11:47 pm. The tide came in faster than the table promised,',
    'the records-vault door slammed behind you, and the water is still',
    'rising under it. Mackerel the cat is asleep. You are not.',
    '',
    'Three locks stand between you and the harbour dawn: a padlocked',
    'drawer, an iron safe with a combination dial, and the door itself —',
    'a keypad, a chain, and a key you have not found yet.',
    '',
    'Click to search the room. Select an item, then click where to use it.',
    'Every clue you need is already in this room. One of them is in plain sight.',
  ];
  lines.forEach((ln, i) => {
    text(c, ln, 640, y + 160 + i * 23, '16.5px Georgia, serif', '#d8e2ea');
  });
  const pulse = 0.75 + Math.sin(t * 2.6) * 0.25;
  c.save();
  c.globalAlpha = pulse;
  text(c, '— click anywhere to begin —', 640, y + h - 40, '700 19px Georgia, serif', '#e8c87a');
  c.restore();
}

function drawEscaped(c, t) {
  const x = 340, y = 150, w = 600, h = 400;
  c.fillStyle = grad(c, x, y, x, y + h, [[0, 'rgba(34,44,54,0.96)'], [1, 'rgba(20,28,36,0.96)']]);
  rr(c, x, y, w, h, 20); c.fill();
  c.strokeStyle = 'rgba(201,162,77,0.8)'; c.lineWidth = 2.4;
  rr(c, x, y, w, h, 20); c.stroke();
  text(c, 'YOU ARE OUT', 640, y + 64, '700 42px Georgia, serif', '#f0e8d2');
  text(c, 'dawn over Brinewick harbour, and the tide bell ringing', 640, y + 104,
    'italic 17px Georgia, serif', '#b9c8d2');
  const mm = Math.floor(S.finishedIn / 60);
  const ss = String(S.finishedIn % 60).padStart(2, '0');
  const rows = [
    ['Time in the vault', `${mm}:${ss}`],
    ['Clicks', String(S.clicks)],
    ['Hints used', String(S.hintsUsed)],
    ['Locks opened', '3 of 3'],
    ['Cat', 'still asleep'],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 158 + i * 40;
    text(c, k, x + 90, ry, '17px Georgia, serif', '#b9c8d2', 'left');
    text(c, v, x + w - 90, ry, '700 19px Georgia, serif', '#f0e8d2', 'right');
    if (i < rows.length - 1) {
      c.strokeStyle = 'rgba(201,162,77,0.25)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x + 90, ry + 20); c.lineTo(x + w - 90, ry + 20); c.stroke();
    }
  });
  drawButton(c, { id: 'again', x: 520, y: 520, w: 240, h: 58, label: 'Play again' },
    { primary: true, fontSize: 20 });
}

// ------------------------------------------------------------- frame
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let shotFrozen = false;
function frame(nowMs) {
  const t = shotFrozen ? 3.25 : nowMs / 1000;
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const ox = (canvas.width - W * scale) / 2;
  const oy = (canvas.height - H * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  if (S.shake > 0) {
    ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6);
    S.shake *= 0.82;
    if (S.shake < 0.4) S.shake = 0;
  }
  drawRoom(ctx, t, S);
  if (S.phase !== 'intro') drawHUD(ctx, t);
  if (S.zoom) drawZoom(ctx, t);
  if (S.phase === 'intro') drawIntro(ctx, t);
  if (S.phase === 'escaped') drawEscaped(ctx, t);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- shot mode
// ?shot=room|dial|keypad|end renders a deterministic state for screenshots.
function applyShot(name) {
  shotFrozen = true;
  S.phase = 'play';
  S.startedAt = performance.now() - 187000;
  if (name === 'room') {
    S.rugLifted = true;
    S.hasBrassKey = true;
    S.drawerUnlocked = true;
    S.drawerOpen = true;
    S.hasTorch = true;
    S.hasNote = true;
    S.inventory = ['brassKey', 'torch', 'note'];
    S.selected = 'torch';
    say('Violet light wakes the wall: 17 · 42 · 09 — “the bells, in order”.', 9999);
    S.uvRevealed = true;
  } else if (name === 'dial') {
    S.rugLifted = true; S.hasBrassKey = true; S.drawerUnlocked = true; S.drawerOpen = true;
    S.hasTorch = true; S.hasNote = true; S.uvRevealed = true;
    S.inventory = ['brassKey', 'torch', 'note'];
    S.dialValue = 42;
    S.dialEntered = [17];
    S.zoom = 'dial';
  } else if (name === 'keypad') {
    S.rugLifted = true; S.hasBrassKey = true; S.drawerUnlocked = true; S.drawerOpen = true;
    S.hasTorch = true; S.hasNote = true; S.uvRevealed = true;
    S.safeOpen = true; S.hasIronKey = true;
    S.inventory = ['brassKey', 'torch', 'note', 'ironKey'];
    S.selected = 'ironKey';
    S.keypadEntry = '28';
    S.zoom = 'keypad';
  } else if (name === 'end') {
    S.rugLifted = true; S.hasBrassKey = true; S.drawerUnlocked = true; S.drawerOpen = true;
    S.hasTorch = true; S.hasNote = true; S.uvRevealed = true;
    S.safeOpen = true; S.hasIronKey = true; S.keypadDone = true;
    S.inventory = ['brassKey', 'torch', 'note', 'ironKey'];
    S.escaped = true;
    S.phase = 'escaped';
    S.finishedIn = 264;
    S.clicks = 41;
    S.hintsUsed = 1;
  }
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) applyShot(params.get('shot'));
requestAnimationFrame(frame);
