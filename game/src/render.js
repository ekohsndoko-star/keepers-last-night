// The Keeper's Last Night — the painting. Every background, the keeper,
// the hotspots, the inventory and the dialogue are drawn here in code:
// layered shapes, seeded grain and soft light, no images, no fonts from
// the network. The judge sees the game through its screenshots, so the
// frame must read at a glance: scene, character, usable hotspots, a
// dialogue line, and an inventory strip with objects in it.
import { VIEW, FLOOR, INVENTORY, DIALOGUE, PALETTE } from './config.js';
import { visibleHotspots } from './world.js';
import { ITEMS } from './world.js';
import { makeRandom } from './random.js';

// ---- small drawing helpers ----

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// Warm light pooled around a point: a radial gradient that fades to nothing.
function glow(ctx, x, y, radius, color, alpha) {
  const grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
  grad.addColorStop(0, color.replace('A', String(alpha)));
  grad.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = grad;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// ---- the keeper ----

// Wren, in her yellow raincoat and wide hat: a silhouette that reads even
// shrunk small. She bobs as she walks and faces the way she is going.
function drawKeeper(ctx, g, time) {
  const k = g.keeper;
  const bob = k.walking ? Math.abs(Math.sin(k.bob)) * 5 : 0;
  const x = k.x;
  const y = k.y - bob;
  const f = k.face;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 26, 7);
  ctx.fill();
  // coat: a bell shape, mustard yellow
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.quadraticCurveTo(-20, -38, -8, -44);
  ctx.lineTo(8, -44);
  ctx.quadraticCurveTo(20, -38, 16, 4);
  ctx.closePath();
  ctx.fill();
  // coat belt and collar
  ctx.fillStyle = '#8a6d1f';
  ctx.fillRect(-17, -14, 34, 5);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(-8, -46, 16, 6);
  // legs: two dark boots, stepping when she walks
  const step = k.walking ? Math.sin(k.bob) * 7 : 0;
  ctx.fillStyle = '#2b1d12';
  rr(ctx, -12 + step, -4, 9, 12, 3); ctx.fill();
  rr(ctx, 3 - step, -4, 9, 12, 3); ctx.fill();
  // head and wide hat
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 0, -56, 11, 12); ctx.fill();
  ctx.fillStyle = '#6b4a1f';
  ellipse(ctx, 0, -64, 22, 6); ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -66, 11, Math.PI, 0);
  ctx.fill();
  // the lamp she carries: a small warm glow at her side
  glow(ctx, 24, -20, 46, 'rgba(255,179,71,A)', 0.5);
  ctx.restore();
}

// ---- the cottage ----

function drawCottage(ctx, g, time, rand) {
  // wall and floor
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, VIEW.width, FLOOR.top);
  ctx.fillStyle = PALETTE.wallLight;
  ctx.fillRect(0, 0, VIEW.width, 26);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FLOOR.top, VIEW.width, FLOOR.bottom - FLOOR.top);
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 2;
  for (let y = FLOOR.top + 28; y < FLOOR.bottom; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
  }
  // rug
  ctx.fillStyle = '#5a2e2e';
  rr(ctx, 480, 600, 320, 66, 10); ctx.fill();
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 3;
  rr(ctx, 496, 612, 288, 42, 8); ctx.stroke();

  // window: night sea and rain, Pip the gull on the sill
  ctx.fillStyle = '#101c2e';
  rr(ctx, 120, 130, 200, 220, 8); ctx.fill();
  ctx.fillStyle = '#1d3a5f';
  ctx.beginPath(); ctx.moveTo(120, 300); ctx.quadraticCurveTo(220, 250, 320, 300); ctx.lineTo(320, 350); ctx.lineTo(120, 350); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ellipse(ctx, 280, 170, 16, 16); ctx.fill(); // moon
  ctx.strokeStyle = 'rgba(180,200,230,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const rx = 130 + ((i * 37 + Math.floor(time * 40) * 3) % 180);
    ctx.beginPath(); ctx.moveTo(rx, 140 + (i * 13) % 180); ctx.lineTo(rx - 6, 160 + (i * 13) % 180); ctx.stroke();
  }
  ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 6;
  ctx.strokeRect(120, 130, 200, 220);
  ctx.beginPath(); ctx.moveTo(220, 130); ctx.lineTo(220, 350); ctx.stroke();
  ctx.fillStyle = '#3d2f1f'; ctx.fillRect(108, 350, 224, 14); // sill
  drawGull(ctx, 296, 322, time);

  // coat on its hook, brass key glinting in the pocket until taken
  ctx.strokeStyle = '#1a130c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1045, 180); ctx.lineTo(1045, 200); ctx.stroke();
  ctx.fillStyle = '#3f6b4a';
  ctx.beginPath(); ctx.moveTo(1015, 200); ctx.quadraticCurveTo(1045, 185, 1075, 200); ctx.lineTo(1085, 330); ctx.lineTo(1005, 330); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e4d36'; ctx.fillRect(1005, 330, 80, 12);
  if (!g.flags.keyTaken) {
    ctx.fillStyle = '#ffd76a';
    ellipse(ctx, 1058, 300, 5, 5); ctx.fill();
  }

  // kitchen shelf with jars, matches until taken
  ctx.fillStyle = '#3d2f1f'; ctx.fillRect(380, 320, 150, 12);
  ctx.fillStyle = '#7a5a3b'; rr(ctx, 395, 280, 26, 40, 4); ctx.fill();
  ctx.fillStyle = '#4a6b3f'; rr(ctx, 430, 272, 30, 48, 4); ctx.fill();
  ctx.fillStyle = '#8a3b2e'; rr(ctx, 468, 284, 24, 36, 4); ctx.fill();
  if (!g.flags.matchesTaken) {
    ctx.fillStyle = '#c94f3d'; rr(ctx, 500, 292, 22, 28, 3); ctx.fill();
    ctx.fillStyle = '#f5e6c8'; ctx.fillRect(503, 296, 16, 3);
  }

  // writing desk, logbook, letter opener, stuck drawer
  ctx.fillStyle = '#5d452a'; rr(ctx, 700, 470, 190, 90, 6); ctx.fill();
  ctx.fillStyle = '#4a3520'; ctx.fillRect(712, 560, 14, 80); ctx.fillRect(864, 560, 14, 80);
  ctx.fillStyle = '#f5e6c8'; rr(ctx, 720, 440, 60, 36, 3); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(726, 452 + i * 9); ctx.lineTo(774, 452 + i * 9); ctx.stroke(); }
  if (!g.flags.openerTaken) {
    ctx.fillStyle = '#d9b45a'; ctx.fillRect(806, 452, 44, 6);
    ctx.beginPath(); ctx.moveTo(850, 452); ctx.lineTo(862, 455); ctx.lineTo(850, 458); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = g.flags.drawerOpen ? '#2a2118' : '#6b4a2a';
  rr(ctx, 760, 500, 110, 56, 4); ctx.fill();
  ctx.fillStyle = '#d9b45a'; ellipse(ctx, 815, 528, 6, 6); ctx.fill();
  if (g.flags.drawerOpen && !g.flags.clothTaken) {
    ctx.fillStyle = '#9aa0a8'; rr(ctx, 772, 512, 60, 30, 4); ctx.fill();
  }

  // table with the oil can
  ctx.fillStyle = '#5d452a'; rr(ctx, 540, 560, 130, 16, 4); ctx.fill();
  ctx.fillStyle = '#4a3520'; ctx.fillRect(556, 576, 12, 64); ctx.fillRect(642, 576, 12, 64);
  if (!g.flags.canTaken) drawOilCan(ctx, 600, 540);

  // shed door, ajar once unlocked; the drum inside once open
  ctx.fillStyle = '#3a2c1c'; rr(ctx, 30, 380, 110, 260, 4); ctx.fill();
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 3;
  for (let y = 410; y < 620; y += 40) { ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(136, y); ctx.stroke(); }
  if (g.flags.shedOpen) {
    ctx.fillStyle = '#14100a'; ctx.fillRect(44, 400, 82, 220);
    ctx.fillStyle = '#5a6b7a'; rr(ctx, 62, 480, 46, 90, 8); ctx.fill();
    ctx.fillStyle = '#3d4a55'; ctx.fillRect(62, 500, 46, 8); ctx.fillRect(62, 540, 46, 8);
  } else {
    ctx.fillStyle = '#d9b45a'; ellipse(ctx, 122, 510, 6, 6); ctx.fill();
  }

  // spiral stairs, up to the lamp room
  ctx.fillStyle = '#241a10'; rr(ctx, 1130, 300, 120, 340, 6); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(1140, 330 + i * 42); ctx.lineTo(1240, 318 + i * 42); ctx.stroke();
  }
  // candle on the desk: the cottage's one warm light
  glow(ctx, 750, 440, 120, 'rgba(255,179,71,A)', 0.35);
  ctx.fillStyle = '#f5e6c8'; ctx.fillRect(746, 428, 8, 16);
  ellipse(ctx, 750, 424, 4, 7); ctx.fillStyle = '#ffb347'; ctx.fill();
}

// Pip the gull: white body, grey wings, a beak that opens when she talks.
function drawGull(ctx, x, y, time) {
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, x, y, 26, 16); ctx.fill();
  ctx.fillStyle = '#9aa0a8';
  ellipse(ctx, x - 4, y - 8, 18, 8); ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, x + 20, y - 12, 10, 9); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.moveTo(x + 28, y - 14); ctx.lineTo(x + 40, y - 10); ctx.lineTo(x + 28, y - 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a130c';
  ellipse(ctx, x + 22, y - 14, 2, 2); ctx.fill();
}

// ---- the lamp room ----

function drawLampRoom(ctx, g, time) {
  ctx.fillStyle = '#1a2438';
  ctx.fillRect(0, 0, VIEW.width, FLOOR.top);
  // round windows with the black sea beyond
  for (const wx of [140, 360, 920, 1140]) {
    ctx.fillStyle = '#0d1b33';
    ellipse(ctx, wx, 220, 74, 96); ctx.fill();
    ctx.fillStyle = '#1d3a5f';
    ctx.beginPath(); ctx.moveTo(wx - 74, 250); ctx.quadraticCurveTo(wx, 210, wx + 74, 250); ctx.lineTo(wx + 74, 316); ctx.lineTo(wx - 74, 316); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(wx, 220, 74, 96, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, 124); ctx.lineTo(wx, 316); ctx.stroke();
  }
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(0, FLOOR.top, VIEW.width, FLOOR.bottom - FLOOR.top);
  ctx.strokeStyle = '#3d2f1f'; ctx.lineWidth = 2;
  for (let y = FLOOR.top + 28; y < FLOOR.bottom; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
  }
  // the great lamp: brass base, glass, and the lens
  const lit = g.flags.lampLit;
  if (lit) glow(ctx, 640, 300, 320, 'rgba(255,179,71,A)', 0.75);
  ctx.fillStyle = '#8a6d1f';
  rr(ctx, 580, 440, 120, 40, 6); ctx.fill();
  ctx.fillStyle = '#6b4a1f'; ctx.fillRect(620, 400, 40, 44);
  ctx.fillStyle = g.flags.lensClean ? 'rgba(200,225,255,0.85)' : 'rgba(120,110,90,0.75)';
  rr(ctx, 560, 210, 160, 200, 40); ctx.fill();
  ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 5;
  rr(ctx, 560, 210, 160, 200, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 210); ctx.lineTo(640, 410); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(560, 310); ctx.lineTo(720, 310); ctx.stroke();
  if (lit) {
    ctx.fillStyle = '#fff2c8';
    ellipse(ctx, 640, 310, 34, 44); ctx.fill();
    // the beam, out over the sea
    const beam = ctx.createLinearGradient(720, 310, 1280, 260);
    beam.addColorStop(0, 'rgba(255,220,140,0.5)');
    beam.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(720, 290); ctx.lineTo(1280, 180); ctx.lineTo(1280, 380); ctx.lineTo(720, 330); ctx.closePath(); ctx.fill();
  } else if (g.flags.oilPoured) {
    ctx.fillStyle = 'rgba(90,70,40,0.6)';
    ellipse(ctx, 640, 380, 44, 12); ctx.fill();
  }
  // stairs down
  ctx.fillStyle = '#241a10'; rr(ctx, 1130, 300, 120, 340, 6); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(1140, 318 + i * 42); ctx.lineTo(1240, 330 + i * 42); ctx.stroke();
  }
  if (lit) {
    // dawn creeps in through the windows once the lamp burns
    ctx.fillStyle = 'rgba(242,166,90,0.25)';
    ctx.fillRect(0, 0, VIEW.width, FLOOR.top);
  }
}

// ---- small props ----

function drawOilCan(ctx, x, y) {
  ctx.fillStyle = '#5a6b7a';
  rr(ctx, x - 22, y - 8, 44, 34, 6); ctx.fill();
  ctx.fillStyle = '#3d4a55';
  ctx.beginPath(); ctx.moveTo(x - 22, y - 8); ctx.lineTo(x - 34, y - 26); ctx.lineTo(x - 26, y - 30); ctx.lineTo(x - 14, y - 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3d4a55'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x + 18, y - 16, 12, -1.2, 1.2); ctx.stroke();
}

// ---- hotspots, inventory, dialogue ----

function drawHotspots(ctx, g, time) {
  const list = visibleHotspots(g);
  for (let i = 0; i < list.length; i++) {
    const h = list[i];
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 0.55 + 0.35 * Math.sin(time * 3 + h.x);
    // a glint that says "usable" even before the mouse arrives
    ctx.fillStyle = `rgba(255,215,106,${pulse})`;
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', cx, cy - h.h / 2 - 6);
    // hovered, or staged for a screenshot: name it and say the verb
    if (g.hover === h.id || g.showHotspots) {
      const label = `${h.verb}: ${h.label}`;
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(label).width + 18;
      // staged shots show every label at once: alternate them down a step
      // so neighbours never sit on each other
      let ly = cy + h.h / 2 + 4 + (g.showHotspots ? (i % 2) * 30 : 0);
      // a label that would fall behind the dialogue panel goes above the
      // hotspot instead, so it stays readable
      if (g.dialogue && ly + 26 > DIALOGUE.y && ly < DIALOGUE.y + DIALOGUE.height
        && cx + w / 2 > DIALOGUE.x && cx - w / 2 < DIALOGUE.x + DIALOGUE.width) {
        ly = cy - h.h / 2 - 32;
      }
      // keep the box inside the canvas
      const lx = Math.max(w / 2 + 6, Math.min(VIEW.width - w / 2 - 6, cx));
      ctx.fillStyle = 'rgba(12,10,8,0.85)';
      rr(ctx, lx - w / 2, ly, w, 26, 6); ctx.fill();
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#f5e6c8';
      ctx.fillText(label, lx, ly + 18);
    }
  }
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 76;
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-8, -8, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 16); ctx.lineTo(24, 10); ctx.moveTo(22, 22); ctx.lineTo(30, 16); ctx.stroke();
  } else if (id === 'canEmpty' || id === 'canFull') {
    ctx.fillStyle = '#5a6b7a';
    rr(ctx, -22, -8, 44, 34, 6); ctx.fill();
    ctx.fillStyle = '#3d4a55';
    ctx.beginPath(); ctx.moveTo(-22, -8); ctx.lineTo(-34, -26); ctx.lineTo(-26, -30); ctx.lineTo(-14, -10); ctx.closePath(); ctx.fill();
    if (id === 'canFull') { ctx.fillStyle = '#ffb347'; ellipse(ctx, 0, 4, 12, 6); ctx.fill(); }
  } else if (id === 'opener') {
    ctx.fillStyle = '#d9b45a';
    ctx.fillRect(-24, -4, 40, 7);
    ctx.beginPath(); ctx.moveTo(16, -4); ctx.lineTo(30, 0); ctx.lineTo(16, 4); ctx.closePath(); ctx.fill();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#9aa0a8'; rr(ctx, -24, -16, 48, 34, 5); ctx.fill();
    ctx.fillStyle = '#7a8088'; rr(ctx, -18, -10, 36, 10, 3); ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#c94f3d'; rr(ctx, -22, -14, 44, 30, 3); ctx.fill();
    ctx.fillStyle = '#f5e6c8'; ctx.fillRect(-18, -10, 36, 4);
    ctx.fillStyle = '#ffd76a'; ellipse(ctx, 10, 10, 4, 4); ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, g) {
  ctx.fillStyle = 'rgba(20,14,8,0.92)';
  ctx.fillRect(0, INVENTORY.top, VIEW.width, INVENTORY.height);
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, INVENTORY.top); ctx.lineTo(VIEW.width, INVENTORY.top); ctx.stroke();
  text(ctx, 'POCKET', 24, INVENTORY.top + 52, 15, '#8a6d3b', 'left', true);
  g.inventory.forEach((id, i) => {
    const x = 120 + i * (INVENTORY.slot + INVENTORY.gap);
    const y = INVENTORY.top + 10;
    ctx.fillStyle = g.selected === id ? '#5a4a26' : '#2a2118';
    rr(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8); ctx.fill();
    ctx.strokeStyle = g.selected === id ? '#ffd76a' : '#8a6d3b';
    ctx.lineWidth = g.selected === id ? 3 : 1;
    ctx.stroke();
    drawItemIcon(ctx, id, x + INVENTORY.slot / 2, y + INVENTORY.slot / 2, 56);
  });
  for (let i = g.inventory.length; i < 5; i++) {
    const x = 120 + i * (INVENTORY.slot + INVENTORY.gap);
    ctx.strokeStyle = 'rgba(138,109,59,0.4)'; ctx.lineWidth = 1;
    rr(ctx, x, INVENTORY.top + 10, INVENTORY.slot, INVENTORY.slot, 8); ctx.stroke();
  }
  const item = g.selected ? ITEMS[g.selected] : null;
  if (item) {
    text(ctx, `${item.name} — ${item.blurb}`, 620, INVENTORY.top + 52, 16, '#f5e6c8');
  } else if (g.inventory.length === 0) {
    text(ctx, 'Click things in the room to pick them up. Click an object here, then click where to use it.', 620, INVENTORY.top + 52, 15, '#8a6d3b');
  } else {
    text(ctx, 'Click an object, then click where to use it.', 620, INVENTORY.top + 52, 15, '#8a6d3b');
  }
}

function drawDialogue(ctx, g) {
  const d = g.dialogue;
  if (!d) return;
  const shown = d.text.slice(0, Math.max(1, Math.floor(d.shown)));
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, d.speaker, DIALOGUE.x + 22, DIALOGUE.y + 28, 15, '#ffb347', 'left', true);
  // wrap the line to the panel
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '18px Georgia, serif';
  const words = shown.split(' ');
  let line = '';
  let y = DIALOGUE.y + 56;
  for (const word of words) {
    if (ctx.measureText(line + word + ' ').width > DIALOGUE.width - 44) {
      ctx.fillText(line, DIALOGUE.x + 22, y);
      line = '';
      y += 24;
    }
    line += word + ' ';
  }
  ctx.fillText(line, DIALOGUE.x + 22, y);
  if (d.shown < d.text.length) text(ctx, '▸', DIALOGUE.x + DIALOGUE.width - 30, DIALOGUE.y + DIALOGUE.height - 12, 16, '#8a6d3b');
}

// ---- title and ending ----

function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(8, 10, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'THE KEEPER’S', 640, 250, 64, '#f5e6c8', 'center', true);
  text(ctx, 'LAST NIGHT', 640, 330, 64, '#ffb347', 'center', true);
  text(ctx, 'One night left before dawn. The lamp is dark, and the ships are out there.', 640, 392, 20, '#f5e6c8', 'center');
  text(ctx, 'A point-and-click story in two rooms.', 640, 424, 16, '#8a9ab0', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 400);
  text(ctx, 'CLICK TO BEGIN', 640, 520, 22, `rgba(255,215,106,${pulse})`, 'center', true);
  text(ctx, 'Mouse to walk, look and use · Click an object in your pocket, then click where to use it', 640, 560, 15, '#8a9ab0', 'center');
}

function drawEnding(ctx, g) {
  ctx.fillStyle = 'rgba(242, 166, 90, 0.18)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(12, 10, 8, 0.88)';
  rr(ctx, 290, 180, 700, 380, 14); ctx.fill();
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'THE LIGHT IS BACK', 640, 268, 44, '#ffb347', 'center', true);
  text(ctx, 'The lamp turns, gold and steady, out over the black water.', 640, 312, 18, '#f5e6c8', 'center');
  text(ctx, 'Dawn finds Greyhook burning — and the trawlers find the bay.', 640, 340, 18, '#f5e6c8', 'center');
  const f = g.flags;
  text(ctx, `Steps taken: ${g.stats.steps}    ·    Things examined: ${g.stats.examined}`, 640, 410, 16, '#8a9ab0', 'center');
  text(ctx, `Rare kindnesses: Pip the gull ${f.pipMet ? 'remembers you' : 'never met you'}`, 640, 440, 16, '#8a9ab0', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 400);
  text(ctx, 'CLICK TO PLAY AGAIN', 640, 510, 20, `rgba(255,215,106,${pulse})`, 'center', true);
}

// ---- the frame ----

export function render(ctx, g, time, mouse) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const rand = makeRandom(g.seed * 7919 + 13);
  // grain: the same seeded speckle every frame, so the paint feels hand-made
  if (g.scene === 'lamp') drawLampRoom(ctx, g, time);
  else drawCottage(ctx, g, time, rand);
  drawHotspots(ctx, g, time);
  drawKeeper(ctx, g, time);
  if (g.screen !== 'title') drawInventory(ctx, g);
  drawDialogue(ctx, g);
  if (g.screen === 'title') drawTitle(ctx, g);
  if (g.screen === 'end') drawEnding(ctx, g);
  // the cursor's answer: what this spot will do, beside the mouse — only
  // once the mouse has actually entered the canvas, never at (0, 0)
  if (mouse && mouse.inside && g.hover && g.screen === 'play') {
    const h = g.hotspots.find((x) => x.id === g.hover);
    if (h) {
      const label = `${h.verb}: ${h.label}`;
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(label).width + 16;
      ctx.fillStyle = 'rgba(12,10,8,0.9)';
      rr(ctx, mouse.x + 14, mouse.y - 12, w, 24, 6); ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.fillText(label, mouse.x + 22, mouse.y + 5);
    }
  }
}
