// The Keeper's Last Night — the loop. Builds the world, wires the mouse
// and the sound, and paints a frame as fast as the browser asks. A
// ?shot=start|play|solve|end URL stages a screenshot scene instead of
// starting the title screen; the frame it paints is the real game.
import { VIEW } from './config.js';
import { buildWorld, stepWalk } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { makeAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const world = buildWorld(seed);
const audio = makeAudio();
const input = attachInput(canvas, world, audio);
// The world, for the curious and for automated playtests: reading it
// changes nothing about the game.
window.__world = world;

// Sounds for the things the world does on its own: a pickup chime when the
// pocket gains an object, a creak when the shed opens, a chord when the
// lamp catches. The loop notices the change and plays the sound.
const heard = { items: 0, shed: false, lit: false };

if (shot) {
  stageShot(shot, world);
} else {
  world.screen = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shot) {
    stepWalk(world, dt);
    input.update();
    // type the dialogue line out, a few dozen letters a second
    if (world.dialogue && world.dialogue.shown < world.dialogue.text.length) {
      world.dialogue.shown = Math.min(world.dialogue.text.length, world.dialogue.shown + dt * 45);
    }
    if (world.inventory.length > heard.items) { heard.items = world.inventory.length; audio.play('pickup'); }
    if (world.flags.shedOpen && !heard.shed) { heard.shed = true; audio.play('unlock'); }
    if (world.flags.lampLit && !heard.lit) { heard.lit = true; audio.play('lit'); }
  }
  render(ctx, world, t, input.mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// R flies again from the ending; Escape puts the selected object back.
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'r' || ev.key === 'R') {
    if (world.screen === 'end') world.reset();
  }
  if (ev.key === 'Escape') world.selected = null;
});
