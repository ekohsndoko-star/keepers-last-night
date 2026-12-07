// The Keeper's Last Night — the world: two scenes, their hotspots, the
// inventory, the dialogue, and the puzzle chain that ties them together.
// Nothing here draws or listens; it only knows what is true and what an
// action does, so the same functions drive both live play and the staged
// screenshot scenes.
//
// The story: Wren, keeper of the Greyhook light, has one night left before
// dawn. The lamp is dark. To light it she must (1) find the brass key in
// her coat and unlock the shed, (2) fill the empty oil can at the drum,
// (3) pry the stuck desk drawer open with the letter opener to get the lens
// cloth and clean the sooty lens, and (4) pour the oil and strike a match.
// Pip the gull watches from the windowsill and remembers what Wren has done.
import { WALK_SPEED } from './config.js';

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

// Every object Wren can carry. The inventory strip shows these, two at
// least in every screenshot that matters.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from the coat pocket.' },
  canEmpty: { id: 'canEmpty', name: 'Oil Can', blurb: 'Empty. It sloshes with nothing.' },
  canFull: { id: 'canFull', name: 'Oil Can', blurb: 'Full of lamp oil, heavy and sweet-smelling.' },
  opener: { id: 'opener', name: 'Letter Opener', blurb: 'A flat brass blade. Good for prying.' },
  cloth: { id: 'cloth', name: 'Lens Cloth', blurb: 'Soft, grey, smelling faintly of polish.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Three left. Strike them dry.' },
};

// One hotspot: where it is, where Wren stands to use it, what the cursor
// says, and what happens. `when` hides it until its condition holds.
function hotspot(id, scene, x, y, w, h, standX, standY, verb, label, action) {
  return { id, scene, x, y, w, h, standX, standY, verb, label, action, when: null };
}

export function buildWorld(seed) {
  const world = {
    seed,
    scene: SCENE_COTTAGE,
    // Wren starts by the door, coat still on the hook.
    keeper: { x: 640, y: 640, targetX: null, face: 1, walking: false, bob: 0 },
    inventory: [],
    selected: null,
    dialogue: null, // { speaker, text, shown }
    dialogueQueue: [],
    screen: 'title', // title | play | end
    showHotspots: false,
    hover: null,
    // The puzzle's memory: what has been done, so the gull and the keeper
    // can talk about it afterwards.
    flags: {
      keyTaken: false,
      shedOpen: false,
      canTaken: false,
      canFilled: false,
      openerTaken: false,
      drawerOpen: false,
      clothTaken: false,
      matchesTaken: false,
      lensClean: false,
      oilPoured: false,
      lampLit: false,
      pipMet: false,
      pipToldOil: false,
      pipToldLit: false,
    },
    stats: { examined: 0, steps: 0 },
  };
  world.hotspots = defineHotspots(world);
  attachVerbs(world);
  return world;
}

function defineHotspots(w) {
  const list = [
    hotspot('window', SCENE_COTTAGE, 120, 130, 200, 180, 260, 640, 'Look',
      'Storm window', (g) => {
        g.say('Wren', 'The storm is coming in from the east. If the light stays dark, the trawlers will never find the bay.');
      }),
    hotspot('pip', SCENE_COTTAGE, 250, 250, 90, 90, 300, 640, 'Talk',
      'Pip the gull', (g) => {
        if (g.flags.lampLit) { g.say('Pip', 'The gull puffs its chest. "SQUAWK." That is gull for well done.'); return; }
        if (g.flags.canFilled && !g.flags.pipToldOil) {
          g.flags.pipMet = true;
          g.flags.pipToldOil = true;
          g.say('Pip', 'The gull hops twice and eyes the oil can. It remembers the smell of the lamp.');
          return;
        }
        if (!g.flags.pipMet) {
          g.flags.pipMet = true;
          g.say('Pip', '"Squawk." The gull watches you with one bright eye. It has seen every keeper come and go.');
          return;
        }
        g.say('Pip', 'The gull tilts its head toward the stairs. Up. The lamp. It has always been up.');
      }),
    hotspot('coat', SCENE_COTTAGE, 990, 180, 110, 190, 1010, 640, 'Look',
      "Keeper's coat", (g) => {
        if (!g.flags.keyTaken) {
          g.flags.keyTaken = true;
          g.take('key');
          g.say('Wren', 'Something in the pocket — the brass key to the shed. I hung it there myself, years ago.');
        } else {
          g.say('Wren', 'Just my coat now. Salt-stiff, smelling of rain.');
        }
      }),
    hotspot('shelf', SCENE_COTTAGE, 380, 230, 150, 90, 440, 640, 'Look',
      'Kitchen shelf', (g) => {
        if (!g.flags.matchesTaken) {
          g.flags.matchesTaken = true;
          g.take('matches');
          g.say('Wren', 'Matches. Three left. I must strike them dry.');
        } else {
          g.say('Wren', 'Jars and tins. Nothing else the lamp needs.');
        }
      }),
    hotspot('desk', SCENE_COTTAGE, 700, 420, 190, 110, 790, 640, 'Look',
      'Writing desk', (g) => {
        if (!g.flags.openerTaken) {
          g.flags.openerTaken = true;
          g.take('opener');
          g.say('Wren', 'The letter opener. Flat brass — good for more than letters, if a drawer sticks.');
        } else {
          g.say('Wren', 'My logbook, half-written. "Night 4,109. The light holds." It will hold again.');
        }
      }),
    hotspot('drawer', SCENE_COTTAGE, 760, 500, 110, 60, 800, 640, 'Open',
      'Stuck drawer', (g) => {
        if (g.flags.drawerOpen) {
          if (!g.flags.clothTaken) {
            g.flags.clothTaken = true;
            g.take('cloth');
            g.say('Wren', 'The lens cloth, folded neat. Soft, grey, smelling faintly of polish.');
          } else {
            g.say('Wren', 'The drawer stands open and empty.');
          }
          return;
        }
        if (g.selected === 'opener' || g.has('opener')) {
          g.flags.drawerOpen = true;
          g.say('Wren', 'The opener slips under the lip — and the drawer gives with a sigh. There is the lens cloth.');
        } else {
          g.say('Wren', 'Stuck fast, swollen with damp. I need something thin and flat to pry it.');
        }
      }),
    hotspot('can', SCENE_COTTAGE, 560, 500, 80, 90, 600, 640, 'Take',
      'Oil can', (g) => {
        if (!g.flags.canTaken) {
          g.flags.canTaken = true;
          g.take('canEmpty');
          g.say('Wren', 'The oil can. Empty — it sloshes with nothing. The drum in the shed is where the oil lives.');
        } else {
          g.say('Wren', 'The table where the can stood. A ring of old oil marks the wood.');
        }
      }),
    hotspot('shed', SCENE_COTTAGE, 30, 380, 110, 260, 130, 640, 'Open',
      'Shed door', (g) => {
        if (g.flags.shedOpen) { g.say('Wren', 'The shed stands open. The drum waits inside.'); return; }
        if (g.selected === 'key' || g.has('key')) {
          g.flags.shedOpen = true;
          g.say('Wren', 'The brass key turns like it remembers. The shed door swings open on the oil drum.');
        } else {
          g.say('Wren', 'Locked. The key is in my coat, if I hung it where I always do.');
        }
      }),
    hotspot('drum', SCENE_COTTAGE, 55, 470, 80, 130, 130, 640, 'Use',
      'Oil drum', (g) => {
        if (!g.has('canEmpty')) {
          g.say('Wren', 'The drum is full of lamp oil. I need the can to carry any of it.');
          return;
        }
        g.remove('canEmpty');
        g.take('canFull');
        g.flags.canFilled = true;
        g.say('Wren', 'Glug, glug. The can fills, heavy and sweet-smelling. One step closer to light.');
      }),
    hotspot('stairs', SCENE_COTTAGE, 1130, 300, 120, 340, 1150, 640, 'Climb',
      'Spiral stairs', (g) => {
        g.scene = SCENE_LAMP;
        g.keeper.x = 640; g.keeper.y = 640; g.keeper.targetX = null;
        g.say('Wren', 'Up the spiral stair, where the lamp waits in the dark.');
      }),
    hotspot('lamp', SCENE_LAMP, 540, 150, 200, 300, 640, 640, 'Look',
      'The great lamp', (g) => {
        if (g.flags.lampLit) { g.say('Wren', 'The light turns, steady and gold, out over the black water.'); return; }
        if (g.selected === 'canFull' || (g.has('canFull') && !g.flags.oilPoured)) {
          if (!g.flags.oilPoured) {
            g.remove('canFull');
            g.take('canEmpty');
            g.flags.oilPoured = true;
            g.say('Wren', 'Oil into the reservoir. It takes it gladly, after so long dark.');
            return;
          }
        }
        if (g.selected === 'matches' || (g.has('matches') && g.flags.oilPoured)) {
          if (g.flags.oilPoured && g.flags.lensClean) { g.lightLamp(); return; }
          if (g.flags.oilPoured && !g.flags.lensClean) {
            g.say('Wren', 'Not yet — the lens is still sooty. A lit lamp behind a dirty lens is a smudge, not a signal.');
            return;
          }
          if (!g.flags.oilPoured) {
            g.say('Wren', 'Nothing to burn yet. The reservoir is dry.');
            return;
          }
        }
        if (!g.flags.oilPoured) {
          g.say('Wren', 'The great lamp, cold and dark. Its reservoir is dry — it needs oil.');
        } else if (!g.flags.lensClean) {
          g.say('Wren', 'Oil in, but the lens is sooty. It needs the cloth before I strike a match.');
        } else {
          g.say('Wren', 'Oil in, lens clean. One match, and the night ends.');
        }
      }),
    hotspot('lens', SCENE_LAMP, 580, 200, 120, 140, 640, 640, 'Clean',
      'Sooty lens', (g) => {
        if (g.flags.lensClean) { g.say('Wren', 'The lens is clean as creek water. It will throw the light for miles.'); return; }
        if (g.selected === 'cloth' || g.has('cloth')) {
          g.flags.lensClean = true;
          g.say('Wren', 'Slow circles, and the soot comes away. The glass clears — and through it, the whole black sea.');
        } else {
          g.say('Wren', 'Soot, thick as a winter coat. My hands alone will not shift it — I need the lens cloth.');
        }
      }),
    hotspot('stairsDown', SCENE_LAMP, 1130, 300, 120, 340, 1150, 640, 'Climb',
      'Stairs down', (g) => {
        g.scene = SCENE_COTTAGE;
        g.keeper.x = 640; g.keeper.y = 640; g.keeper.targetX = null;
        g.say('Wren', 'Down again, into the warm dark of the cottage.');
      }),
    hotspot('lampWindow', SCENE_LAMP, 120, 130, 200, 220, 260, 640, 'Look',
      'Lamp-room window', (g) => {
        g.say('Wren', 'From up here the whole bay is black water. Somewhere out there, the trawlers are waiting for my light.');
      }),
  ];
  // The drum only shows once the shed door stands open.
  list.find((h) => h.id === 'drum').when = (g) => g.flags.shedOpen;
  return list;
}

// ---- the game's verbs: what an action does to the world ----

export function attachVerbs(g) {
  g.has = (id) => g.inventory.includes(id);
  g.take = (id) => { if (!g.has(id)) g.inventory.push(id); };
  g.remove = (id) => { g.inventory = g.inventory.filter((x) => x !== id); };
  g.say = (speaker, text) => {
    g.dialogue = { speaker, text, shown: 0 };
    g.dialogueQueue.push({ speaker, text });
    g.stats.examined += 1;
  };
  g.lightLamp = () => {
    g.flags.lampLit = true;
    g.screen = 'end';
    g.say('Wren', 'The match catches — and the lamp wakes, gold and steady, turning out over the black water. Dawn will find the light burning.');
  };
  g.reset = () => {
    const fresh = buildWorld(g.seed);
    Object.keys(fresh).forEach((k) => { g[k] = fresh[k]; });
    attachVerbs(g);
    g.screen = 'play';
  };
}

// Hotspots visible right now: in this scene, and whose condition holds.
export function visibleHotspots(g) {
  return g.hotspots.filter((h) => h.scene === g.scene && (!h.when || h.when(g)));
}

// The hotspot under a point, if any. Hotspots overlap on purpose — the
// drawer sits in the desk, the drum inside the shed, the lens inside the
// lamp — so when several contain the point, the smallest one wins: the
// thing the player actually meant to touch.
export function hotspotAt(g, x, y) {
  let best = null;
  for (const h of visibleHotspots(g)) {
    if (x < h.x || x > h.x + h.w || y < h.y || y > h.y + h.h) continue;
    if (!best || h.w * h.h < best.w * best.h) best = h;
  }
  return best;
}

// Walk the keeper toward a point on the floor.
export function walkTo(g, x) {
  g.keeper.targetX = Math.max(60, Math.min(1220, x));
}

// One frame of walking: move toward the target, bobbing as she goes.
export function stepWalk(g, dt) {
  const k = g.keeper;
  if (k.targetX === null) { k.walking = false; return; }
  const dx = k.targetX - k.x;
  if (Math.abs(dx) < 4) { k.x = k.targetX; k.targetX = null; k.walking = false; return; }
  k.face = dx > 0 ? 1 : -1;
  k.walking = true;
  k.bob += dt * 14;
  k.x += Math.sign(dx) * WALK_SPEED * dt;
}

// Run a hotspot's action once the keeper has arrived at its stand point.
export function arriveAt(g, hotspot) {
  g.stats.steps += 1;
  hotspot.action(g);
  g.selected = null;
}
