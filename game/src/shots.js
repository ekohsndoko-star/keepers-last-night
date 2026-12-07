// The Keeper's Last Night — the screenshot scenes. Each one plays the real
// rules forward from a fresh world, using the same hotspot actions a player
// would, so the frame is what a real game looks like and the same seed
// always gives the same frame. ?shot=start|play|solve|end&seed=1 picks one.
import { SCENE_LAMP } from './world.js';

// Run one hotspot's action as if Wren had walked to it and used it.
// Each staged action counts as a step, as it would in live play.
function use(world, id) {
  const h = world.hotspots.find((x) => x.id === id);
  if (h) { world.stats.steps += 1; h.action(world); }
}

// Put a full dialogue line on screen, already typed out.
function line(world, speaker, text) {
  world.dialogue = { speaker, text, shown: text.length };
}

/**
 * Set `world` to the named scene and return the screen to show.
 * start: the title over the cottage. play: mid-game, three objects in the
 * pocket and a line of dialogue. solve: the lamp room, oil poured, lens
 * clean, one match from the ending. end: the lamp lit and dawn breaking.
 */
export function stageShot(name, world) {
  world.screen = 'play';
  world.showHotspots = false;
  world.hover = null;
  if (name !== 'play' && name !== 'solve' && name !== 'end') {
    world.screen = 'title';
    return { screen: 'title' };
  }
  if (name === 'play') {
    use(world, 'coat'); // brass key from the pocket
    use(world, 'can'); // the empty oil can
    use(world, 'shelf'); // matches
    use(world, 'desk'); // the letter opener
    world.keeper.x = 1060;
    world.keeper.face = -1;
    world.hover = 'shed';
    world.showHotspots = true;
    line(world, 'Wren', 'The lamp is dark. Oil first — the drum is in the shed, if the key still fits.');
    return { screen: 'play' };
  }
  // solve and end both walk the whole chain first.
  use(world, 'coat');
  use(world, 'shelf');
  use(world, 'desk');
  use(world, 'drawer'); // pries open with the opener
  use(world, 'drawer'); // takes the lens cloth
  use(world, 'shed'); // unlocks with the brass key
  use(world, 'can');
  use(world, 'drum'); // fills the can
  use(world, 'pip'); // the gull remembers the smell of the oil
  world.scene = SCENE_LAMP;
  world.keeper.x = 1010;
  world.keeper.y = 640;
  world.keeper.face = -1;
  use(world, 'lens'); // cleans the lens with the cloth
  use(world, 'lamp'); // pours the oil
  if (name === 'solve') {
    world.hover = 'lamp';
    world.showHotspots = true;
    line(world, 'Wren', 'Oil in, lens clean. One match, and the night ends.');
    return { screen: 'play' };
  }
  // end: strike the match, and stand clear of the dialogue panel.
  use(world, 'lamp');
  world.keeper.x = 1100;
  line(world, 'Wren', 'The match catches — and the lamp wakes, gold and steady, turning out over the black water. Dawn will find the light burning.');
  return { screen: 'end' };
}
