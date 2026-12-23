/** High-res Canvas2D artwork for cloth surfaces, with alpha-masked corners. */

const LONG_SIDE = 2048;
const MEJI_ART_SRC = "assets/meji-meji-browser.png";

export const SURFACE_PRESETS = [
  { id: "meji", name: "Meji Meji Browser" },
  { id: "poster", name: "Editorial Poster" },
  { id: "silk", name: "Gradient Silk" },
  { id: "swiss", name: "Swiss Grid" },
  { id: "solid", name: "Solid Dyed Cloth" },
  { id: "upload", name: "Uploaded Image" },
];

let mejiImagePromise = null;

export function loadMejiImage() {
  if (!mejiImagePromise) {
    mejiImagePromise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Couldn't load Meji Meji artwork"));
      image.src = MEJI_ART_SRC;
    });
  }
  return mejiImagePromise;
}

export function mejiCopyIsDefault(state) {
  return (
    (state.browserUrl || "mejimeji.co") === "mejimeji.co" &&
    (state.browserTitle || "Meji Meji") === "Meji Meji" &&
    (state.browserCopy || "A quiet browser window, printed onto cloth.") ===
      "A quiet browser window, printed onto cloth."
  );
}

export function usesDirectMejiArt(state) {
  return (
    state.surface === "meji" &&
    mejiCopyIsDefault(state) &&
    (state.cornerRadius || 0) <= 0 &&
    (state.tintStrength || 0) <= 0 &&
    Math.abs((state.resolvedAspect || 16 / 10) - 16 / 10) < 1e-6
  );
}

export function canvasSize(aspect) {
  if (aspect >= 1) return { width: LONG_SIDE, height: Math.round(LONG_SIDE / aspect) };
  return { width: Math.round(LONG_SIDE * aspect), height: LONG_SIDE };
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function applyCornerMask(ctx, width, height, radiusPx) {
  if (radiusPx <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = "destination-in";
  roundRectPath(ctx, 0, 0, width, height, radiusPx);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.restore();
}

function drawImageFit(ctx, image, width, height, fit) {
  const iw = image.naturalWidth || image.width;
  const ih = image.naturalHeight || image.height;
  if (!iw || !ih) return;
  if (fit === "stretch") {
    ctx.drawImage(image, 0, 0, width, height);
    return;
  }
  const scale = fit === "contain" ? Math.min(width / iw, height / ih) : Math.max(width / iw, height / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(image, (width - dw) / 2, (height - dh) / 2, dw, dh);
}

function drawMejiBrowser(ctx, w, h, state) {
  ctx.fillStyle = "#1c1e1d";
  ctx.fillRect(0, 0, w, h);

  const pad = Math.round(w * 0.028);
  const barH = Math.round(h * 0.092);
  ctx.fillStyle = "#161817";
  ctx.fillRect(0, 0, w, barH);

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = Math.max(2, w * 0.0015);
  ctx.beginPath();
  ctx.moveTo(0, barH);
  ctx.lineTo(w, barH);
  ctx.stroke();

  const cy = barH / 2;
  ctx.strokeStyle = "#d8d6d0";
  ctx.lineWidth = Math.max(3, w * 0.0032);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(pad + w * 0.012, cy - h * 0.012);
  ctx.lineTo(pad, cy);
  ctx.lineTo(pad + w * 0.012, cy + h * 0.012);
  ctx.stroke();

  const badgeX = pad + w * 0.038;
  const badgeW = w * 0.168;
  const badgeH = barH * 0.52;
  roundRectPath(ctx, badgeX, cy - badgeH / 2, badgeW, badgeH, badgeH / 2);
  ctx.fillStyle = "#2a2d2b";
  ctx.fill();
  ctx.fillStyle = "#f3efe8";
  ctx.beginPath();
  ctx.arc(badgeX + badgeH * 0.52, cy, badgeH * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#eceae4";
  ctx.font = `600 ${Math.round(h * 0.028)}px Manrope, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText("Meji Meji", badgeX + badgeH * 0.92, cy + 1);

  const iconY = cy;
  const iconStart = badgeX + badgeW + w * 0.03;
  const drawNav = (x, kind) => {
    ctx.strokeStyle = "#c8c6c0";
    ctx.lineWidth = Math.max(2.4, w * 0.0024);
    ctx.beginPath();
    if (kind === "back") {
      ctx.moveTo(x + 10, iconY - 9);
      ctx.lineTo(x, iconY);
      ctx.lineTo(x + 10, iconY + 9);
    } else if (kind === "fwd") {
      ctx.moveTo(x, iconY - 9);
      ctx.lineTo(x + 10, iconY);
      ctx.lineTo(x, iconY + 9);
    } else {
      ctx.arc(x + 7, iconY, 9, 0.4, Math.PI * 1.7);
      ctx.moveTo(x + 14, iconY - 8);
      ctx.lineTo(x + 16, iconY - 1);
      ctx.lineTo(x + 8, iconY - 2);
    }
    ctx.stroke();
  };
  drawNav(iconStart, "back");
  drawNav(iconStart + w * 0.028, "fwd");
  drawNav(iconStart + w * 0.056, "refresh");

  const urlX = iconStart + w * 0.09;
  const urlW = w - urlX - pad;
  const urlH = barH * 0.5;
  roundRectPath(ctx, urlX, cy - urlH / 2, urlW, urlH, urlH / 2);
  ctx.fillStyle = "#242725";
  ctx.fill();
  ctx.fillStyle = "#b7b5ae";
  ctx.font = `500 ${Math.round(h * 0.026)}px Manrope, sans-serif`;
  ctx.fillText(state.browserUrl || "mejimeji.co", urlX + urlH * 0.55, cy + 1);

  ctx.fillStyle = "#f4f1ea";
  ctx.font = `600 ${Math.round(h * 0.072)}px Manrope, sans-serif`;
  ctx.fillText(state.browserTitle || "Meji Meji", pad * 1.4, barH + h * 0.16);

  ctx.fillStyle = "rgba(244,241,234,0.55)";
  ctx.font = `500 ${Math.round(h * 0.032)}px Manrope, sans-serif`;
  wrapText(ctx, state.browserCopy || "A quiet browser window, printed onto cloth.", pad * 1.4, barH + h * 0.24, w - pad * 2.8, h * 0.046);

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(pad * 1.4, h * 0.78);
  ctx.lineTo(w - pad * 1.4, h * 0.78);
  ctx.stroke();

  ctx.fillStyle = "rgba(244,241,234,0.38)";
  ctx.font = `500 ${Math.round(h * 0.024)}px Manrope, sans-serif`;
  ctx.fillText("mejimeji.co  ·  cloth study", pad * 1.4, h * 0.84);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(/\s+/);
  let line = "";
  let yy = y;
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = next;
    }
  });
  if (line) ctx.fillText(line, x, yy);
}

function drawPoster(ctx, w, h, state) {
  ctx.fillStyle = state.fill || "#f3efe8";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#141414";
  ctx.fillRect(0, 0, w * 0.018, h);
  ctx.fillStyle = "#6b202c";
  ctx.fillRect(w * 0.018, 0, w * 0.01, h);

  ctx.fillStyle = "#141414";
  ctx.font = `800 ${Math.round(h * 0.13)}px Manrope, sans-serif`;
  ctx.textBaseline = "top";
  wrapText(ctx, (state.posterHeadline || "CLOTH IN MOTION").toUpperCase(), w * 0.08, h * 0.12, w * 0.84, h * 0.14);

  ctx.fillStyle = "#324038";
  ctx.font = `600 ${Math.round(h * 0.038)}px Manrope, sans-serif`;
  wrapText(ctx, state.posterCopy || "A studio sheet for weave, light, and seamless breeze.", w * 0.08, h * 0.62, w * 0.7, h * 0.05);

  ctx.fillStyle = "#141414";
  ctx.font = `700 ${Math.round(h * 0.028)}px Manrope, sans-serif`;
  ctx.fillText("FABRIC  /  01", w * 0.08, h * 0.88);
}

function drawSilk(ctx, w, h, state) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#6b202c");
  g.addColorStop(0.28, "#c45c4a");
  g.addColorStop(0.52, "#e8b86d");
  g.addColorStop(0.74, "#324038");
  g.addColorStop(1, "#1c1e1d");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(w * 0.3, h * 0.25, 20, w * 0.3, h * 0.25, w * 0.7);
  g2.addColorStop(0, "rgba(255,255,255,0.28)");
  g2.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  if (state.fill && state.fill !== "#1c1e1d") {
    ctx.fillStyle = state.fill;
    ctx.globalAlpha = 0.18;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}

function drawSwiss(ctx, w, h) {
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, w, h);
  const cols = 8;
  const rows = 5;
  ctx.strokeStyle = "rgba(20,20,20,0.16)";
  ctx.lineWidth = Math.max(2, w * 0.0018);
  for (let i = 0; i <= cols; i += 1) {
    const x = (i / cols) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j += 1) {
    const y = (j / rows) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#dcd70c";
  ctx.fillRect(0, 0, w / cols, (h / rows) * 2);
  ctx.fillStyle = "#6b202c";
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.38, Math.min(w, h) * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#324038";
  ctx.fillRect(w * 0.125, h * 0.6, w * 0.375, h * 0.4);
  ctx.fillStyle = "#141414";
  ctx.font = `800 ${Math.round(h * 0.08)}px Manrope, sans-serif`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("GRID", w * 0.16, h * 0.82);
}

function drawSolid(ctx, w, h, state) {
  ctx.fillStyle = state.fill || "#324038";
  ctx.fillRect(0, 0, w, h);
}

export async function renderArtwork(state, image) {
  await document.fonts.ready.catch(() => {});
  const aspect = state.resolvedAspect;
  const { width, height } = canvasSize(aspect);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.fillStyle = state.fill || "#1c1e1d";
  ctx.fillRect(0, 0, width, height);

  if (state.surface === "upload" && image) {
    drawImageFit(ctx, image, width, height, state.fit);
    if (state.tintStrength > 0) {
      ctx.fillStyle = state.fill;
      ctx.globalAlpha = state.tintStrength;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
  } else if (state.surface === "poster") drawPoster(ctx, width, height, state);
  else if (state.surface === "silk") drawSilk(ctx, width, height, state);
  else if (state.surface === "swiss") drawSwiss(ctx, width, height);
  else if (state.surface === "solid") drawSolid(ctx, width, height, state);
  else if (mejiCopyIsDefault(state)) {
    const meji = await loadMejiImage();
    drawImageFit(ctx, meji, width, height, state.fit || "stretch");
    if (state.tintStrength > 0) {
      ctx.fillStyle = state.fill;
      ctx.globalAlpha = state.tintStrength;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
  } else drawMejiBrowser(ctx, width, height, state);

  const radiusPx = (state.cornerRadius / 200) * Math.min(width, height) * 0.22;
  applyCornerMask(ctx, width, height, radiusPx);
  return canvas;
}
