/** Procedural weave maps used as bump + diffuse shading. */

const SIZE = 256;

function makeCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  return canvas;
}

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function writeGray(data, i, value) {
  const v = Math.max(0, Math.min(255, value | 0));
  data[i] = v;
  data[i + 1] = v;
  data[i + 2] = v;
  data[i + 3] = 255;
}

function fillPlain(data) {
  const cell = 8;
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const cx = Math.floor(x / cell);
      const cy = Math.floor(y / cell);
      const over = (cx + cy) % 2 === 0;
      const lx = x % cell;
      const ly = y % cell;
      const warp = 1 - Math.abs(lx - cell / 2) / (cell / 2);
      const weft = 1 - Math.abs(ly - cell / 2) / (cell / 2);
      const thread = over ? warp * 0.55 + weft * 0.2 : weft * 0.55 + warp * 0.2;
      writeGray(data, (y * SIZE + x) * 4, 70 + thread * 150);
    }
  }
}

function fillTwill(data) {
  const cell = 7;
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const cx = Math.floor(x / cell);
      const cy = Math.floor(y / cell);
      const over = ((cx - cy + 64) % 3) !== 0;
      const lx = (x % cell) / cell;
      const ly = (y % cell) / cell;
      const rib = over ? 0.35 + 0.65 * Math.sin(lx * Math.PI) : 0.2 + 0.55 * Math.sin(ly * Math.PI);
      writeGray(data, (y * SIZE + x) * 4, 58 + rib * 170);
    }
  }
}

function fillHerringbone(data) {
  const cell = 8;
  const band = 16;
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const flip = Math.floor(y / band) % 2 === 0 ? 1 : -1;
      const cx = Math.floor(x / cell);
      const cy = Math.floor((y * flip + SIZE) / cell);
      const over = ((cx + cy) % 3) !== 0;
      const lx = (x % cell) / cell;
      const ly = (y % cell) / cell;
      const rib = over ? Math.sin(lx * Math.PI) : Math.sin(ly * Math.PI) * 0.75;
      writeGray(data, (y * SIZE + x) * 4, 62 + rib * 160);
    }
  }
}

function fillLinen(data) {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const slubX = 0.65 + hash(Math.floor(x / 3), 2.2) * 0.7;
      const slubY = 0.65 + hash(4.4, Math.floor(y / 3)) * 0.7;
      const warp = Math.sin((x / slubX) * 0.9) * 0.5 + 0.5;
      const weft = Math.sin((y / slubY) * 0.85) * 0.5 + 0.5;
      const n = hash(x, y) * 28;
      writeGray(data, (y * SIZE + x) * 4, 78 + warp * 70 + weft * 55 + n);
    }
  }
}

function fillRibbed(data) {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const wale = Math.sin((x / SIZE) * Math.PI * 18) * 0.5 + 0.5;
      const fiber = Math.sin(y * 0.55) * 0.08;
      writeGray(data, (y * SIZE + x) * 4, 48 + (wale + fiber) * 180);
    }
  }
}

function fillBurlap(data) {
  const cell = 14;
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const cx = Math.floor(x / cell);
      const cy = Math.floor(y / cell);
      const over = (cx + cy) % 2 === 0;
      const lx = Math.abs((x % cell) - cell / 2) / (cell / 2);
      const ly = Math.abs((y % cell) - cell / 2) / (cell / 2);
      const thread = over ? (1 - lx) * 0.95 : (1 - ly) * 0.95;
      const gap = Math.min(lx, ly);
      const n = hash(x * 0.7, y * 0.7) * 18;
      writeGray(data, (y * SIZE + x) * 4, 36 + thread * 190 - gap * 40 + n);
    }
  }
}

function fillSilk(data) {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const warp = Math.sin(x * 1.7) * 0.5 + 0.5;
      const weft = Math.sin(y * 1.55) * 0.5 + 0.5;
      const sheen = Math.sin((x + y) * 0.18) * 0.12;
      writeGray(data, (y * SIZE + x) * 4, 118 + warp * 28 + weft * 22 + sheen * 40);
    }
  }
}

function fillNone(data) {
  for (let i = 0; i < data.length; i += 4) writeGray(data, i, 128);
}

const FILLERS = {
  plain: fillPlain,
  twill: fillTwill,
  herringbone: fillHerringbone,
  linen: fillLinen,
  ribbed: fillRibbed,
  burlap: fillBurlap,
  silk: fillSilk,
  none: fillNone,
};

export const WEAVE_OPTIONS = [
  { value: "plain", label: "Plain Weave" },
  { value: "twill", label: "Twill" },
  { value: "herringbone", label: "Herringbone" },
  { value: "linen", label: "Linen / Slub" },
  { value: "ribbed", label: "Ribbed / Corduroy" },
  { value: "burlap", label: "Coarse Burlap" },
  { value: "silk", label: "Fine Silk / Satin" },
  { value: "none", label: "None" },
];

export function createWeaveCanvas(pattern) {
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  (FILLERS[pattern] || fillPlain)(image.data);
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export function weaveRepeat(pattern, scale) {
  const base = {
    plain: 18,
    twill: 16,
    herringbone: 14,
    linen: 20,
    ribbed: 10,
    burlap: 8,
    silk: 28,
    none: 1,
  }[pattern] || 18;
  return Math.max(1.5, base / Math.max(0.18, scale));
}
