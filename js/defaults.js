export const ASPECTS = {
  "16:10": 16 / 10,
  "4:3": 4 / 3,
  "1:1": 1,
  "4:5": 4 / 5,
  "9:16": 9 / 16,
};

export const STAGE_W = 1350;
export const STAGE_H = 1080;
export const CLOTH_W = 2400;
export const CLOTH_H = 1500;
export const CROP_LEFT = 195;
export const CROP_TOP = 224;
export const KEY_LIGHT_POS = { x: -900, y: 500, z: 420 };
export const FILL_LIGHT_POS = { x: 700, y: -300, z: 500 };
export const KEY_LIGHT_RADIUS = Math.hypot(KEY_LIGHT_POS.x, KEY_LIGHT_POS.y, KEY_LIGHT_POS.z);
export const KEY_AZIMUTH = (Math.atan2(KEY_LIGHT_POS.z, KEY_LIGHT_POS.x) * 180) / Math.PI;
export const KEY_ELEVATION = (Math.asin(KEY_LIGHT_POS.y / KEY_LIGHT_RADIUS) * 180) / Math.PI;

export const DEFAULTS = {
  surface: "meji",
  fit: "cover",
  cornerRadius: 0,
  fill: "#1c1e1d",
  tintStrength: 0,
  browserUrl: "mejimeji.co",
  browserTitle: "Meji Meji",
  browserCopy: "A quiet browser window, printed onto cloth.",
  posterHeadline: "Cloth in Motion",
  posterCopy: "A studio sheet for weave, light, and seamless breeze.",
  fabricScale: 1,
  aspect: "16:10",
  resolvedAspect: 16 / 10,
  imageAspect: 16 / 10,
  offsetX: 0,
  offsetY: 0,
  framing: "cropped",
  tiltX: 0,
  tiltY: 0,
  rotZ: 0,
  ortho: true,
  weavePattern: "plain",
  weaveScale: 1,
  weaveDepth: 1.8,
  weaveContrast: 1,
  roughness: 0.82,
  sheen: 0.25,
  sheenColor: "#8a8a8a",
  opacity: 1,
  motion: "meji",
  playing: true,
  scrub: 0,
  loopDuration: 4,
  amplitude: 1,
  sway: 1,
  frequency: 1,
  turbulence: 0,
  windDir: 0,
  speed: 1,
  pinning: "free",
  cursorWind: false,
  background: "#324038",
  transparentBg: false,
  keyAzimuth: KEY_AZIMUTH,
  keyElevation: KEY_ELEVATION,
  keyIntensity: 1.914,
  fillIntensity: 0.462,
  ambient: 1.518,
  lightWarmth: 0,
};

export const BG_SWATCHES = [
  { id: "meji", color: "#324038", label: "Meji Green" },
  { id: "white", color: "#ffffff", label: "White" },
  { id: "obsidian", color: "#0c0d0e", label: "Obsidian" },
  { id: "paper", color: "#f3efe8", label: "Warm Paper" },
  { id: "clear", color: "transparent", label: "Transparent" },
];

export const RANDOM_LOOKS = [
  { surface: "solid", fill: "#6b202c", weavePattern: "twill", weaveScale: 1.4, motion: "flag", pinning: "left", background: "#f3efe8", framing: "centered" },
  { surface: "silk", weavePattern: "silk", weaveScale: 0.7, weaveDepth: 1.4, motion: "silk", background: "#0c0d0e", framing: "centered", sheen: 0.7 },
  { surface: "swiss", weavePattern: "plain", weaveScale: 1.8, weaveDepth: 3.2, motion: "ripple", pinning: "corners", background: "#ffffff", framing: "centered" },
  { surface: "poster", weavePattern: "linen", weaveScale: 1.2, motion: "canvas", pinning: "top", background: "#324038", framing: "cropped" },
  { surface: "meji", weavePattern: "herringbone", weaveScale: 1.1, motion: "meji", background: "#324038", framing: "cropped" },
  { surface: "solid", fill: "#dcd70c", weavePattern: "burlap", weaveScale: 2.2, weaveDepth: 4.2, motion: "ocean", background: "#0c0d0e", fabricScale: 2.1 },
  { surface: "silk", weavePattern: "ribbed", weaveScale: 1.6, motion: "zero", background: "#f3efe8", framing: "centered", ortho: true },
];
