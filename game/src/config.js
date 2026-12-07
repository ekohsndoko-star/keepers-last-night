// The Keeper's Last Night — shared constants for the whole game.
// One canvas, one logical size: every scene, hotspot and panel is laid out
// in these coordinates and the page scales the canvas to fit the window.
export const VIEW = { width: 1280, height: 800 };

// The floor the keeper walks on, and the strip along the bottom that holds
// the inventory. The dialogue panel sits just above the inventory strip.
export const FLOOR = { top: 560, bottom: 700 };
export const INVENTORY = { top: 704, height: 92, slot: 76, gap: 12 };
export const DIALOGUE = { x: 90, y: 586, width: 780, height: 104 };

// How fast Wren walks, in pixels per second, and how far a hotspot may be
// from the keeper before it counts as reached.
export const WALK_SPEED = 210;
export const REACH = 46;

// Colours of the night: deep blues for the storm outside, warm amber for
// the lamp light inside. The ending swaps the palette toward dawn.
export const PALETTE = {
  nightSky: '#0d1b33',
  dawnSky: '#f2a65a',
  wall: '#2a2118',
  wallLight: '#3d2f1f',
  floor: '#4a3520',
  floorLine: '#5d452a',
  amber: '#ffb347',
  cream: '#f5e6c8',
  ink: '#1a130c',
  panel: 'rgba(12, 10, 8, 0.82)',
  panelEdge: '#8a6d3b',
};
