import { ClothStudio, MOTION_PRESETS } from "./js/cloth.js";
import { SURFACE_PRESETS } from "./js/artwork.js";
import { WEAVE_OPTIONS } from "./js/weave.js";
import { ASPECTS, BG_SWATCHES, DEFAULTS, RANDOM_LOOKS } from "./js/defaults.js";

const $ = (sel, root = document) => root.querySelector(sel);
const clone = (value) => JSON.parse(JSON.stringify(value));

const state = clone(DEFAULTS);
const history = [clone(state)];
let future = [];
let toastTimer = null;
let uploadedImage = null;
let studio = null;
let recording = false;

const toastEl = $("#stage-toast");
const stage = $("#stage");
const canvas = $("#cloth-canvas");
const undoBtn = $("#tb-undo");
const redoBtn = $("#tb-redo");
const playBtn = $("#tb-play");
const shuffleBtn = $("#tb-shuffle");
const exportBtn = $("#tb-export");
const exportCaret = $("#tb-export-caret");
const exportPopover = $("#export-popover");
const toolbarWrap = $("#stage-toolbar-wrap");
const fileInput = $("#file-input");
const progressEl = $("#export-progress");
const progressBar = $("#export-progress-bar");

const controls = {};

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 1800);
}

function snapshot() {
  return clone(state);
}

function commit() {
  history.push(snapshot());
  if (history.length > 40) history.shift();
  future = [];
  syncHistoryButtons();
}

function restore(next) {
  Object.assign(state, clone(next));
  resolveAspect();
  syncControls();
  studio.setState(state);
  studio.sync({ artwork: true, weave: true, aspect: true });
  syncHistoryButtons();
}

function undo() {
  if (history.length < 2) return;
  future.push(history.pop());
  restore(history[history.length - 1]);
}

function redo() {
  if (!future.length) return;
  const next = future.pop();
  history.push(next);
  restore(next);
}

function syncHistoryButtons() {
  undoBtn.disabled = history.length < 2;
  redoBtn.disabled = !future.length;
}

function resolveAspect() {
  if (state.aspect === "auto") state.resolvedAspect = state.imageAspect || 16 / 10;
  else state.resolvedAspect = ASPECTS[state.aspect] || 16 / 10;
}

function applyLive(partial, flags = {}) {
  const prevAspect = state.resolvedAspect;
  Object.assign(state, partial);
  resolveAspect();
  studio.setState(state);
  const aspectChanged = state.resolvedAspect !== prevAspect;
  studio.sync({
    artwork: Boolean(flags.artwork || aspectChanged),
    weave: Boolean(flags.weave),
    aspect: aspectChanged,
  });
  if (flags.record) commit();
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function textField(label, value, onInput) {
  const wrap = document.createElement("label");
  wrap.className = "if-text-input-wrap";
  const caption = document.createElement("span");
  caption.className = "field-caption";
  caption.textContent = label;
  const input = document.createElement("input");
  input.className = "if-text-input";
  input.type = "text";
  input.value = value;
  input.setAttribute("aria-label", label);
  input.addEventListener("input", () => onInput(input.value));
  input.addEventListener("change", () => commit());
  wrap.append(caption, input);
  wrap._input = input;
  return wrap;
}

function segmentRow(key, options, onPick) {
  const row = document.createElement("div");
  row.className = "if-seg-row";
  row.dataset.seg = key;
  row.style.gridTemplateColumns = `repeat(${Math.min(options.length, 4)}, 1fr)`;
  if (options.length > 4) row.classList.add("is-wrap");
  row.setAttribute("role", "group");
  options.forEach(([value, label]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "if-seg-btn";
    btn.dataset.value = value;
    btn.textContent = label;
    btn.addEventListener("click", () => {
      onPick(value);
      syncSegments();
    });
    row.appendChild(btn);
  });
  return row;
}

function syncSegments() {
  document.querySelectorAll("[data-seg]").forEach((row) => {
    const key = row.dataset.seg;
    row.querySelectorAll(".if-seg-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(String(btn.dataset.value) === String(state[key])));
    });
  });
  document.querySelectorAll(".preset-card").forEach((card) => {
    card.classList.toggle("is-active", card.dataset.preset === state.surface);
  });
  document.querySelectorAll(".bg-swatch").forEach((btn) => {
    const clear = btn.dataset.swatch === "clear";
    btn.setAttribute("aria-pressed", String(clear ? state.transparentBg : !state.transparentBg && state.background === btn.dataset.color));
  });
}

function applyMotionPreset(id, { record = true } = {}) {
  const preset = MOTION_PRESETS[id] || MOTION_PRESETS.meji;
  applyLive({ motion: id, ...preset, playing: id !== "freeze" }, { record });
  if (id === "freeze") studio.pause();
  else studio.play();
  syncControls();
}

function applySurface(id) {
  const fill = id === "solid" ? state.fill || "#324038" : id === "meji" ? "#1c1e1d" : state.fill;
  applyLive({ surface: id, fill }, { artwork: true, record: true });
  syncControls();
}

async function loadImageFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    showToast("Please choose an image");
    return;
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    uploadedImage = image;
    studio.setImage(image);
    state.imageAspect = image.naturalWidth / image.naturalHeight;
    applyLive({ surface: "upload", aspect: state.aspect === "auto" ? "auto" : state.aspect }, { artwork: true, record: true });
    syncControls();
    showToast("Image placed on cloth");
  } catch (err) {
    showToast("Couldn't read that image");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function resetFraming() {
  applyLive({ offsetX: 0, offsetY: 0, fabricScale: DEFAULTS.fabricScale, framing: DEFAULTS.framing }, { record: true });
  syncControls();
}

function resetAll() {
  uploadedImage = null;
  studio.setImage(null);
  restore(DEFAULTS);
  history.length = 0;
  history.push(clone(DEFAULTS));
  future = [];
  studio.play();
  syncHistoryButtons();
  showToast("Reset to Meji Breeze");
}

function randomize() {
  const look = RANDOM_LOOKS[Math.floor(Math.random() * RANDOM_LOOKS.length)];
  const motion = MOTION_PRESETS[look.motion] || MOTION_PRESETS.meji;
  applyLive({
    offsetX: 0,
    offsetY: 0,
    fabricScale: look.fabricScale || DEFAULTS.fabricScale,
    framing: look.framing || "centered",
    ...look,
    ...motion,
  }, { artwork: true, weave: true, record: true });
  studio.play();
  syncControls();
  showToast("Random fabric look");
}

async function exportPng(transparent = false) {
  const blob = await studio.snapshot({ transparent });
  downloadBlob(transparent ? "fabric-transparent.png" : "fabric.png", blob);
  showToast("PNG exported");
}

async function exportLoop() {
  if (recording) return;
  recording = true;
  progressEl.hidden = false;
  progressBar.style.width = "0%";
  showToast("Recording seamless loop");
  try {
    const { blob, ext } = await studio.recordLoop((t) => {
      progressBar.style.width = `${Math.round(t * 100)}%`;
    });
    downloadBlob(`fabric-loop.${ext}`, blob);
    showToast("Loop exported");
  } catch (err) {
    showToast(err.message || "Couldn't export video");
  } finally {
    recording = false;
    progressEl.hidden = true;
    if (state.playing) studio.play();
  }
}

function syncControls() {
  Object.entries(controls).forEach(([key, control]) => {
    if (!control) return;
    if (control.setValue) control.setValue(state[key]);
    if (control.setChecked) control.setChecked(Boolean(state[key]));
    if (control._input) control._input.value = state[key] ?? "";
  });
  playBtn.classList.toggle("is-active", state.playing);
  playBtn.setAttribute("aria-label", state.playing ? "Pause" : "Play");
  playBtn.title = state.playing ? "Pause" : "Play";
  playBtn.innerHTML = state.playing
    ? `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M4 3h2.2v8H4V3Zm3.8 0H10v8H7.8V3Z" fill="currentColor"/></svg>`
    : `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M4.2 2.8v8.4L11.2 7 4.2 2.8Z" fill="currentColor"/></svg>`;
  syncSegments();
}

function buildSurfacePane() {
  const pane = $("#pane-surface");
  const presetSec = IF.createSection({ title: "Artwork", badge: String(SURFACE_PRESETS.length - 1), defaultOpen: true });
  const grid = document.createElement("div");
  grid.className = "preset-grid";
  SURFACE_PRESETS.filter((item) => item.id !== "upload").forEach((preset) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "preset-card";
    card.dataset.preset = preset.id;
    const thumb = document.createElement("div");
    thumb.className = "preset-thumb";
    thumb.dataset.surface = preset.id;
    const name = document.createElement("span");
    name.className = "preset-name";
    name.textContent = preset.name;
    card.append(thumb, name);
    card.addEventListener("click", () => applySurface(preset.id));
    grid.appendChild(card);
  });
  presetSec.body.appendChild(grid);

  const uploadSec = IF.createSection({ title: "Custom Image", defaultOpen: true });
  const uploadBtn = document.createElement("button");
  uploadBtn.type = "button";
  uploadBtn.className = "if-btn if-btn-secondary if-btn-full";
  uploadBtn.textContent = "Upload image";
  uploadBtn.addEventListener("click", () => fileInput.click());
  const hint = document.createElement("p");
  hint.className = "if-empty-note";
  hint.textContent = "Drop onto the stage or paste with Ctrl+V";
  controls.fit = { el: segmentRow("fit", [["cover", "Cover"], ["contain", "Contain"], ["stretch", "Stretch"]], (value) => applyLive({ fit: value }, { artwork: true, record: true })) };
  controls.cornerRadius = IF.createSlider({
    title: "Corner Radius",
    value: state.cornerRadius,
    min: 0,
    max: 200,
    step: 1,
    format: (v) => `${Math.round(v)}px`,
    onInput: (value) => applyLive({ cornerRadius: value }, { artwork: true }),
    onChange: () => commit(),
  });
  controls.fill = IF.createSwap({
    title: "Fill / Tint",
    value: state.fill,
    onInput: (value) => applyLive({ fill: value }, { artwork: true }),
    onChange: () => commit(),
  });
  controls.tintStrength = IF.createSlider({
    title: "Tint Strength",
    value: state.tintStrength,
    min: 0,
    max: 1,
    step: 0.01,
    onInput: (value) => applyLive({ tintStrength: value }, { artwork: true }),
    onChange: () => commit(),
  });
  uploadSec.body.append(uploadBtn, hint, controls.fit.el, controls.cornerRadius.el, controls.fill.el, controls.tintStrength.el);

  const copySec = IF.createSection({ title: "Editable Copy", defaultOpen: false });
  controls.browserUrl = textField("URL", state.browserUrl, (value) => applyLive({ browserUrl: value }, { artwork: true }));
  controls.browserTitle = textField("Title", state.browserTitle, (value) => applyLive({ browserTitle: value }, { artwork: true }));
  controls.browserCopy = textField("Browser copy", state.browserCopy, (value) => applyLive({ browserCopy: value }, { artwork: true }));
  controls.posterHeadline = textField("Headline", state.posterHeadline, (value) => applyLive({ posterHeadline: value }, { artwork: true }));
  controls.posterCopy = textField("Subcopy", state.posterCopy, (value) => applyLive({ posterCopy: value }, { artwork: true }));
  copySec.body.append(controls.browserUrl, controls.browserTitle, controls.browserCopy, controls.posterHeadline, controls.posterCopy);

  pane.append(presetSec.el, uploadSec.el, copySec.el);
}

function buildFabricPane() {
  const pane = $("#pane-fabric");
  const frameSec = IF.createSection({ title: "Size & Framing", defaultOpen: true });
  controls.fabricScale = IF.createSlider({
    title: "Fabric Scale",
    value: state.fabricScale,
    min: 0.45,
    max: 3.4,
    step: 0.01,
    onInput: (value) => applyLive({ fabricScale: value }),
    onChange: () => commit(),
  });
  controls.aspect = IF.createDropdown({
    title: "Aspect",
    value: state.aspect,
    options: [
      { value: "16:10", label: "16:10" },
      { value: "4:3", label: "4:3" },
      { value: "1:1", label: "1:1" },
      { value: "4:5", label: "4:5" },
      { value: "9:16", label: "9:16" },
      { value: "auto", label: "Auto" },
    ],
    onChange: (value) => applyLive({ aspect: value }, { artwork: true, record: true }),
  });
  const offsets = document.createElement("div");
  offsets.className = "if-grid-2";
  controls.offsetX = IF.createSlider({
    title: "Offset X",
    value: state.offsetX,
    min: -900,
    max: 900,
    step: 1,
    onInput: (value) => applyLive({ offsetX: value }),
    onChange: () => commit(),
  });
  controls.offsetY = IF.createSlider({
    title: "Offset Y",
    value: state.offsetY,
    min: -900,
    max: 900,
    step: 1,
    onInput: (value) => applyLive({ offsetY: value }),
    onChange: () => commit(),
  });
  offsets.append(controls.offsetX.el, controls.offsetY.el);
  const framingRow = segmentRow("framing", [["cropped", "Original Crop"], ["centered", "Centered"]], (value) => applyLive({ framing: value }, { record: true }));
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "if-btn if-btn-secondary if-btn-full";
  resetBtn.textContent = "Reset Framing";
  resetBtn.addEventListener("click", resetFraming);
  frameSec.body.append(controls.fabricScale.el, controls.aspect.el, offsets, framingRow, resetBtn);

  const camSec = IF.createSection({ title: "3D Tilt", defaultOpen: true });
  controls.tiltX = IF.createSlider({
    title: "Tilt X",
    value: state.tiltX,
    min: -40,
    max: 40,
    step: 0.5,
    format: (v) => `${v}°`,
    onInput: (value) => applyLive({ tiltX: value }),
    onChange: () => commit(),
  });
  controls.tiltY = IF.createSlider({
    title: "Tilt Y",
    value: state.tiltY,
    min: -40,
    max: 40,
    step: 0.5,
    format: (v) => `${v}°`,
    onInput: (value) => applyLive({ tiltY: value }),
    onChange: () => commit(),
  });
  controls.rotZ = IF.createSlider({
    title: "Rotation Z",
    value: state.rotZ,
    min: -30,
    max: 30,
    step: 0.5,
    format: (v) => `${v}°`,
    onInput: (value) => applyLive({ rotZ: value }),
    onChange: () => commit(),
  });
  controls.ortho = IF.createSelect({
    title: "Camera",
    checked: state.ortho,
    optionA: "Persp",
    optionB: "Ortho",
    onChange: (value) => applyLive({ ortho: value }, { record: true }),
  });
  camSec.body.append(controls.tiltX.el, controls.tiltY.el, controls.rotZ.el, controls.ortho.el);

  const weaveSec = IF.createSection({ title: "Weave & Material", badge: "8 weaves", defaultOpen: true });
  controls.weavePattern = IF.createDropdown({
    title: "Pattern",
    value: state.weavePattern,
    options: WEAVE_OPTIONS,
    onChange: (value) => applyLive({ weavePattern: value }, { weave: true, record: true }),
  });
  controls.weaveScale = IF.createSlider({
    title: "Weave Size",
    value: state.weaveScale,
    min: 0.25,
    max: 3.5,
    step: 0.01,
    onInput: (value) => applyLive({ weaveScale: value }, { weave: true }),
    onChange: () => commit(),
  });
  controls.weaveDepth = IF.createSlider({
    title: "Weave Depth",
    value: state.weaveDepth,
    min: 0,
    max: 6,
    step: 0.05,
    onInput: (value) => applyLive({ weaveDepth: value }),
    onChange: () => commit(),
  });
  controls.weaveContrast = IF.createSlider({
    title: "Weave Contrast",
    value: state.weaveContrast,
    min: 0,
    max: 1.6,
    step: 0.01,
    onInput: (value) => applyLive({ weaveContrast: value }),
    onChange: () => commit(),
  });
  controls.roughness = IF.createSlider({
    title: "Roughness",
    value: state.roughness,
    min: 0.05,
    max: 1,
    step: 0.01,
    onInput: (value) => applyLive({ roughness: value }),
    onChange: () => commit(),
  });
  controls.sheen = IF.createSlider({
    title: "Sheen",
    value: state.sheen,
    min: 0,
    max: 1,
    step: 0.01,
    onInput: (value) => applyLive({ sheen: value }),
    onChange: () => commit(),
  });
  controls.sheenColor = IF.createSwap({
    title: "Sheen Color",
    value: state.sheenColor,
    onInput: (value) => applyLive({ sheenColor: value }),
    onChange: () => commit(),
  });
  controls.opacity = IF.createSlider({
    title: "Edge Softness",
    value: state.opacity,
    min: 0.15,
    max: 1,
    step: 0.01,
    onInput: (value) => applyLive({ opacity: value }),
    onChange: () => commit(),
  });
  weaveSec.body.append(
    controls.weavePattern.el,
    controls.weaveScale.el,
    controls.weaveDepth.el,
    controls.weaveContrast.el,
    controls.roughness.el,
    controls.sheen.el,
    controls.sheenColor.el,
    controls.opacity.el
  );

  pane.append(frameSec.el, camSec.el, weaveSec.el);
}

function buildMotionPane() {
  const pane = $("#pane-motion");
  const motionSec = IF.createSection({ title: "Motion", defaultOpen: true });
  controls.motion = IF.createDropdown({
    title: "Preset",
    value: state.motion,
    options: [
      { value: "meji", label: "Meji Breeze" },
      { value: "silk", label: "Fluid Silk" },
      { value: "canvas", label: "Heavy Canvas" },
      { value: "flag", label: "Flag in Wind" },
      { value: "ocean", label: "Ocean Swell" },
      { value: "ripple", label: "Ripple Pond" },
      { value: "zero", label: "Zero-G Drift" },
      { value: "freeze", label: "Freeze" },
    ],
    onChange: (value) => applyMotionPreset(value),
  });
  controls.playing = IF.createSelect({
    title: "Playback",
    checked: state.playing,
    optionA: "Pause",
    optionB: "Play",
    onChange: (value) => {
      state.playing = value;
      if (value) studio.play();
      else studio.pause();
      syncControls();
    },
  });
  controls.scrub = IF.createSlider({
    title: "Timeline",
    value: 0,
    min: 0,
    max: 100,
    step: 0.5,
    format: (v) => `${Math.round(v)}%`,
    onInput: (value) => {
      state.scrub = value / 100;
      state.playing = false;
      studio.setScrub(state.scrub);
      controls.playing.setChecked(false);
      syncControls();
    },
    onChange: () => commit(),
  });
  controls.loopDuration = IF.createSlider({
    title: "Loop Duration",
    value: state.loopDuration,
    min: 2,
    max: 12,
    step: 0.1,
    format: (v) => `${v.toFixed(1)}s`,
    onInput: (value) => applyLive({ loopDuration: value }),
    onChange: () => commit(),
  });
  motionSec.body.append(controls.motion.el, controls.playing.el, controls.scrub.el, controls.loopDuration.el);

  const waveSec = IF.createSection({ title: "Wave", defaultOpen: true });
  controls.amplitude = IF.createSlider({
    title: "Amplitude Z",
    value: state.amplitude,
    min: 0,
    max: 2.4,
    step: 0.01,
    onInput: (value) => applyLive({ amplitude: value }),
    onChange: () => commit(),
  });
  controls.sway = IF.createSlider({
    title: "XY Sway",
    value: state.sway,
    min: 0,
    max: 2.4,
    step: 0.01,
    onInput: (value) => applyLive({ sway: value }),
    onChange: () => commit(),
  });
  controls.frequency = IF.createSlider({
    title: "Frequency",
    value: state.frequency,
    min: 0.25,
    max: 2.5,
    step: 0.01,
    onInput: (value) => applyLive({ frequency: value }),
    onChange: () => commit(),
  });
  controls.turbulence = IF.createSlider({
    title: "Turbulence",
    value: state.turbulence,
    min: 0,
    max: 1.5,
    step: 0.01,
    onInput: (value) => applyLive({ turbulence: value }),
    onChange: () => commit(),
  });
  controls.windDir = IF.createSlider({
    title: "Wind Direction",
    value: state.windDir,
    min: 0,
    max: 360,
    step: 1,
    format: (v) => `${Math.round(v)}°`,
    onInput: (value) => applyLive({ windDir: value }),
    onChange: () => commit(),
  });
  controls.speed = IF.createSlider({
    title: "Speed",
    value: state.speed,
    min: 0,
    max: 2.5,
    step: 0.01,
    onInput: (value) => applyLive({ speed: value }),
    onChange: () => commit(),
  });
  waveSec.body.append(
    controls.amplitude.el,
    controls.sway.el,
    controls.frequency.el,
    controls.turbulence.el,
    controls.windDir.el,
    controls.speed.el
  );

  const pinSec = IF.createSection({ title: "Pinning & Wind", defaultOpen: true });
  controls.pinning = IF.createDropdown({
    title: "Anchor",
    value: state.pinning,
    options: [
      { value: "free", label: "Free Floating" },
      { value: "top", label: "Top Edge Pinned" },
      { value: "left", label: "Left Edge Pinned" },
      { value: "corners", label: "Four Corners Pinned" },
      { value: "center", label: "Center Pinned" },
    ],
    onChange: (value) => applyLive({ pinning: value }, { record: true }),
  });
  controls.cursorWind = IF.createSelect({
    title: "Cursor Wind",
    checked: state.cursorWind,
    onChange: (value) => applyLive({ cursorWind: value }, { record: true }),
  });
  pinSec.body.append(controls.pinning.el, controls.cursorWind.el);
  pane.append(motionSec.el, waveSec.el, pinSec.el);
}

function buildStagePane() {
  const pane = $("#pane-stage");
  const lightSec = IF.createSection({ title: "Lighting & Stage", defaultOpen: true });
  controls.background = IF.createSwap({
    title: "Background",
    value: state.background,
    onInput: (value) => applyLive({ background: value, transparentBg: false }),
    onChange: () => commit(),
  });
  const swatches = document.createElement("div");
  swatches.className = "if-swatches-row";
  BG_SWATCHES.forEach((swatch) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bg-swatch";
    btn.dataset.swatch = swatch.id;
    btn.dataset.color = swatch.color;
    btn.title = swatch.label;
    btn.setAttribute("aria-label", swatch.label);
    if (swatch.id === "clear") btn.classList.add("is-clear");
    else btn.style.setProperty("--sw", swatch.color);
    btn.addEventListener("click", () => {
      if (swatch.id === "clear") applyLive({ transparentBg: true }, { record: true });
      else applyLive({ background: swatch.color, transparentBg: false }, { record: true });
      controls.background.setValue(swatch.color === "transparent" ? state.background : swatch.color);
      syncSegments();
    });
    swatches.appendChild(btn);
  });
  controls.keyAzimuth = IF.createSlider({
    title: "Key Azimuth",
    value: state.keyAzimuth,
    min: 0,
    max: 360,
    step: 0.1,
    format: (v) => `${Math.round(v)}°`,
    onInput: (value) => applyLive({ keyAzimuth: value }),
    onChange: () => commit(),
  });
  controls.keyElevation = IF.createSlider({
    title: "Key Elevation",
    value: state.keyElevation,
    min: 5,
    max: 85,
    step: 0.1,
    format: (v) => `${Math.round(v)}°`,
    onInput: (value) => applyLive({ keyElevation: value }),
    onChange: () => commit(),
  });
  controls.keyIntensity = IF.createSlider({
    title: "Key Intensity",
    value: state.keyIntensity,
    min: 0,
    max: 3,
    step: 0.01,
    onInput: (value) => applyLive({ keyIntensity: value }),
    onChange: () => commit(),
  });
  controls.fillIntensity = IF.createSlider({
    title: "Fill Intensity",
    value: state.fillIntensity,
    min: 0,
    max: 2,
    step: 0.01,
    onInput: (value) => applyLive({ fillIntensity: value }),
    onChange: () => commit(),
  });
  controls.ambient = IF.createSlider({
    title: "Ambient",
    value: state.ambient,
    min: 0,
    max: 2.5,
    step: 0.01,
    onInput: (value) => applyLive({ ambient: value }),
    onChange: () => commit(),
  });
  controls.lightWarmth = IF.createSlider({
    title: "Light Warmth",
    value: state.lightWarmth,
    min: 0,
    max: 1,
    step: 0.01,
    onInput: (value) => applyLive({ lightWarmth: value }),
    onChange: () => commit(),
  });
  lightSec.body.append(
    controls.background.el,
    swatches,
    controls.keyAzimuth.el,
    controls.keyElevation.el,
    controls.keyIntensity.el,
    controls.fillIntensity.el,
    controls.ambient.el,
    controls.lightWarmth.el
  );

  const exportSec = IF.createSection({ title: "Export & Utility", defaultOpen: true });
  const actions = document.createElement("div");
  actions.className = "if-grid-2";
  const randBtn = document.createElement("button");
  randBtn.type = "button";
  randBtn.className = "if-btn if-btn-secondary if-btn-full";
  randBtn.textContent = "Randomize";
  randBtn.addEventListener("click", randomize);
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "if-btn if-btn-secondary if-btn-full";
  resetBtn.textContent = "Reset";
  resetBtn.addEventListener("click", resetAll);
  actions.append(randBtn, resetBtn);
  const pngBtn = document.createElement("button");
  pngBtn.type = "button";
  pngBtn.className = "if-btn if-btn-primary if-btn-full";
  pngBtn.textContent = "Export PNG";
  pngBtn.addEventListener("click", () => exportPng(false));
  const pngClear = document.createElement("button");
  pngClear.type = "button";
  pngClear.className = "if-btn if-btn-secondary if-btn-full";
  pngClear.textContent = "PNG Transparent";
  pngClear.addEventListener("click", () => exportPng(true));
  const videoBtn = document.createElement("button");
  videoBtn.type = "button";
  videoBtn.className = "if-btn if-btn-secondary if-btn-full";
  videoBtn.textContent = "Export Seamless Loop";
  videoBtn.addEventListener("click", exportLoop);
  exportSec.body.append(actions, pngBtn, pngClear, videoBtn);
  pane.append(lightSec.el, exportSec.el);
}

function bindStage() {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
    studio.pointerFromEvent(event);
  });
  canvas.addEventListener("pointermove", (event) => {
    studio.pointerFromEvent(event);
    if (!dragging) return;
    const world = studio.worldPerPixel();
    const dx = (event.clientX - lastX) * world;
    const dy = (event.clientY - lastY) * -world;
    lastX = event.clientX;
    lastY = event.clientY;
    applyLive({ offsetX: state.offsetX + dx, offsetY: state.offsetY + dy });
    controls.offsetX.setValue(state.offsetX);
    controls.offsetY.setValue(state.offsetY);
  });
  const endDrag = () => {
    if (dragging) commit();
    dragging = false;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointerleave", () => {
    studio.pointerLeave();
    endDrag();
  });

  stage.addEventListener("dragover", (event) => {
    event.preventDefault();
    stage.classList.add("is-drop");
  });
  stage.addEventListener("dragleave", () => stage.classList.remove("is-drop"));
  stage.addEventListener("drop", (event) => {
    event.preventDefault();
    stage.classList.remove("is-drop");
    const file = event.dataTransfer?.files?.[0];
    if (file) loadImageFile(file);
  });
}

function bindToolbar() {
  undoBtn.innerHTML = IF.ICONS.undo;
  redoBtn.innerHTML = IF.ICONS.redo;
  shuffleBtn.innerHTML = IF.ICONS.shuffle;
  $("#tb-export-icon").innerHTML = IF.ICONS.download;
  exportCaret.innerHTML = IF.ICONS.chevronDown;
  document.querySelectorAll("[data-icon]").forEach((el) => {
    const icon = IF.ICONS[el.dataset.icon];
    if (icon) el.insertAdjacentHTML("afterbegin", icon);
  });

  let exportOpen = false;
  const setExportOpen = (next) => {
    exportOpen = next;
    exportPopover.hidden = !next;
    exportCaret.setAttribute("aria-expanded", String(next));
  };

  playBtn.addEventListener("click", () => {
    state.playing = !state.playing;
    if (state.playing) studio.play();
    else studio.pause();
    controls.playing.setChecked(state.playing);
    syncControls();
  });
  undoBtn.addEventListener("click", undo);
  redoBtn.addEventListener("click", redo);
  shuffleBtn.addEventListener("click", randomize);
  exportBtn.addEventListener("click", () => exportPng(false));
  exportCaret.addEventListener("click", () => setExportOpen(!exportOpen));
  $("#exp-png").addEventListener("click", () => {
    setExportOpen(false);
    exportPng(false);
  });
  $("#exp-png-clear").addEventListener("click", () => {
    setExportOpen(false);
    exportPng(true);
  });
  $("#exp-loop").addEventListener("click", () => {
    setExportOpen(false);
    exportLoop();
  });
  $("#exp-reset").addEventListener("click", () => {
    setExportOpen(false);
    resetAll();
  });

  document.addEventListener("pointerdown", (event) => {
    if (exportOpen && !toolbarWrap.contains(event.target)) setExportOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (exportOpen && event.key === "Escape") setExportOpen(false);
    const mod = event.metaKey || event.ctrlKey;
    if (mod && event.key.toLowerCase() === "z") {
      event.preventDefault();
      event.shiftKey ? redo() : undo();
    }
    if (mod && event.key.toLowerCase() === "y") {
      event.preventDefault();
      redo();
    }
    if (event.code === "Space" && event.target === document.body) {
      event.preventDefault();
      playBtn.click();
    }
  });
  document.addEventListener("paste", (event) => {
    const item = [...(event.clipboardData?.items || [])].find((entry) => entry.type.startsWith("image/"));
    if (!item) return;
    const file = item.getAsFile();
    if (file) loadImageFile(file);
  });
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file) loadImageFile(file);
    fileInput.value = "";
  });
}

async function boot() {
  IF.initTabs(
    $("#panel-tabs"),
    {
      surface: $("#pane-surface"),
      fabric: $("#pane-fabric"),
      motion: $("#pane-motion"),
      stage: $("#pane-stage"),
    },
    "surface"
  );
  buildSurfacePane();
  buildFabricPane();
  buildMotionPane();
  buildStagePane();
  bindToolbar();
  bindStage();

  studio = new ClothStudio(canvas, $("#preview"));
  await studio.init(state);
  window.__fabric = studio;
  new ResizeObserver(() => studio.resize()).observe($("#preview"));
  const followTimeline = () => {
    if (studio && state.playing && controls.scrub) {
      const period = Math.max(0.2, state.loopDuration);
      const t = ((studio.clock / period) % 1 + 1) % 1;
      controls.scrub.setValue(t * 100);
    }
    requestAnimationFrame(followTimeline);
  };
  followTimeline();
  syncControls();
  syncHistoryButtons();
}

boot().catch((err) => {
  console.error(err);
  showToast("Couldn't start the cloth studio");
});
