// The Keeper's Last Night — the mouse. One click walks Wren to a spot or
// works a hotspot; clicking an inventory object selects it, and the next
// click on a hotspot tries to use it there. Hovering a hotspot names what
// the click will do, so the cursor always answers back at once.
import { VIEW, INVENTORY } from './config.js';
import { hotspotAt, walkTo, arriveAt } from './world.js';

// Translate a browser mouse event into logical canvas coordinates.
export function toLogical(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

// Which inventory slot, if any, sits under a point.
function slotAt(g, x, y) {
  if (y < INVENTORY.top + 10 || y > INVENTORY.top + 10 + INVENTORY.slot) return -1;
  const rel = x - 120;
  if (rel < 0) return -1;
  const i = Math.floor(rel / (INVENTORY.slot + INVENTORY.gap));
  if (i >= 5) return -1;
  if (rel - i * (INVENTORY.slot + INVENTORY.gap) > INVENTORY.slot) return -1;
  return i < g.inventory.length ? i : -1;
}

export function attachInput(canvas, g, audio) {
  const mouse = { x: 0, y: 0, inside: false };
  // The action Wren is walking toward, run once she arrives.
  let pending = null;

  canvas.addEventListener('mousemove', (ev) => {
    const p = toLogical(canvas, ev);
    mouse.x = p.x; mouse.y = p.y; mouse.inside = true;
    if (g.screen !== 'play') { g.hover = null; canvas.style.cursor = 'pointer'; return; }
    const h = hotspotAt(g, p.x, p.y);
    g.hover = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; g.hover = null; });

  canvas.addEventListener('click', (ev) => {
    const p = toLogical(canvas, ev);
    audio.unlock();
    if (g.screen === 'title') {
      g.screen = 'play';
      g.say('Wren', 'One night left before dawn. The lamp is dark, and the ships are out there.');
      audio.play('begin');
      return;
    }
    if (g.screen === 'end') {
      g.reset();
      audio.play('begin');
      return;
    }
    // A dialogue line showing: click finishes it, or moves on.
    if (g.dialogue && g.dialogue.shown < g.dialogue.text.length) {
      g.dialogue.shown = g.dialogue.text.length;
      return;
    }
    // The inventory strip: select (or unselect) an object.
    const slot = slotAt(g, p.x, p.y);
    if (slot >= 0) {
      const id = g.inventory[slot];
      g.selected = g.selected === id ? null : id;
      audio.play('select');
      return;
    }
    const h = hotspotAt(g, p.x, p.y);
    if (h) {
      // Walk to its stand point, then do its thing.
      pending = h;
      walkTo(g, h.standX);
      audio.play('step');
      return;
    }
    // Bare floor: just walk there.
    pending = null;
    walkTo(g, p.x);
  });

  // Called every frame: when Wren arrives, run the waiting action.
  function update() {
    if (pending && g.keeper.targetX === null) {
      const h = pending;
      pending = null;
      arriveAt(g, h);
      audio.play('act');
    }
  }

  return { mouse, update };
}
