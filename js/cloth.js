import * as THREE from "three";
import { createWeaveCanvas, weaveRepeat } from "./weave.js";
import { loadMejiImage, renderArtwork, usesDirectMejiArt } from "./artwork.js";
import {
  CLOTH_H,
  CLOTH_W,
  CROP_LEFT,
  CROP_TOP,
  FILL_LIGHT_POS,
  KEY_ELEVATION,
  KEY_AZIMUTH,
  KEY_LIGHT_POS,
  KEY_LIGHT_RADIUS,
  STAGE_H,
  STAGE_W,
} from "./defaults.js";

const SEG_X = 180;
const SEG_Y_DEFAULT = 112;
const PI = Math.PI;
const MEJI_ART_SRC = "assets/meji-meji-browser.png";

export const MOTION_PRESETS = {
  meji: { amplitude: 1, sway: 1, frequency: 1, turbulence: 0, speed: 1, pinning: "free" },
  silk: { amplitude: 0.72, sway: 1.25, frequency: 0.82, turbulence: 0.35, speed: 0.85, pinning: "free" },
  canvas: { amplitude: 0.55, sway: 0.45, frequency: 0.7, turbulence: 0.15, speed: 0.55, pinning: "top" },
  flag: { amplitude: 1.15, sway: 0.9, frequency: 1.2, turbulence: 0.55, speed: 1.35, pinning: "left" },
  ocean: { amplitude: 1.35, sway: 0.7, frequency: 0.55, turbulence: 0.25, speed: 0.7, pinning: "free" },
  ripple: { amplitude: 0.9, sway: 0.35, frequency: 1.55, turbulence: 0.8, speed: 1.1, pinning: "center" },
  zero: { amplitude: 0.8, sway: 1.4, frequency: 0.48, turbulence: 0.4, speed: 0.45, pinning: "free" },
  freeze: { amplitude: 0, sway: 0, frequency: 1, turbulence: 0, speed: 0, pinning: "free" },
};

function hexToColor(hex) {
  return new THREE.Color(hex || "#ffffff");
}

function pinWeight(u, v, mode) {
  if (mode === "top") return THREE.MathUtils.smoothstep(1 - v, 0.02, 0.42);
  if (mode === "left") return THREE.MathUtils.smoothstep(u, 0.02, 0.42);
  if (mode === "center") {
    const d = Math.hypot(u - 0.5, v - 0.5);
    return THREE.MathUtils.smoothstep(d, 0.04, 0.38);
  }
  if (mode === "corners") {
    const d = Math.min(
      Math.hypot(u, v),
      Math.hypot(1 - u, v),
      Math.hypot(u, 1 - v),
      Math.hypot(1 - u, 1 - v)
    );
    return THREE.MathUtils.smoothstep(d, 0.02, 0.28);
  }
  return 1;
}

function lightPosition(azimuth, elevation, radius = KEY_LIGHT_RADIUS) {
  const az = THREE.MathUtils.degToRad(azimuth);
  const el = THREE.MathUtils.degToRad(elevation);
  return new THREE.Vector3(
    Math.cos(el) * Math.cos(az) * radius,
    Math.sin(el) * radius,
    Math.cos(el) * Math.sin(az) * radius
  );
}

function configureArtTexture(texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export class ClothStudio {
  constructor(canvas, stage) {
    this.canvas = canvas;
    this.stage = stage;
    this.state = null;
    this.image = null;
    this.clock = 0;
    this.playing = true;
    this.scrub = null;
    this.raf = 0;
    this.pointer = { x: 0, y: 0, active: false, vx: 0, vy: 0 };
    this.windField = [];
    this.lastFrame = performance.now();
    this.fps = 60;
    this.recording = false;
    this.mejiTexture = null;
  }

  async init(state) {
    this.state = state;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.persp = new THREE.PerspectiveCamera(32, 1, 0.1, 6000);
    this.ortho = new THREE.OrthographicCamera(-STAGE_W / 2, STAGE_W / 2, STAGE_H / 2, -STAGE_H / 2, 0.1, 6000);
    this.camera = this.ortho;

    this.ambient = new THREE.AmbientLight(0xffffff, 1.518);
    this.key = new THREE.DirectionalLight(0xffffff, 1.914);
    this.key.position.set(KEY_LIGHT_POS.x, KEY_LIGHT_POS.y, KEY_LIGHT_POS.z);
    this.fill = new THREE.DirectionalLight(0xffffff, 0.462);
    this.fill.position.set(FILL_LIGHT_POS.x, FILL_LIGHT_POS.y, FILL_LIGHT_POS.z);
    this.scene.add(this.ambient, this.key, this.fill);

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.hit = new THREE.Vector3();

    this.buildCloth();
    await this.refreshArtwork();
    this.refreshWeave();
    this.applyMaterial();
    this.applyLights();
    this.applyBackground();
    this.resize();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
    window.__renderAt = (t) => {
      this.scrub = t / Math.max(0.001, this.state.loopDuration);
      this.playing = false;
      this.deform(t);
      this.renderer.render(this.scene, this.camera);
    };
  }

  clothSize() {
    const aspect = this.state.resolvedAspect;
    if (Math.abs(aspect - 16 / 10) < 1e-6) return { width: CLOTH_W, height: CLOTH_H };
    if (aspect >= 1) return { width: CLOTH_W, height: CLOTH_W / aspect };
    return { width: CLOTH_H * aspect, height: CLOTH_H };
  }

  segments() {
    const aspect = this.state.resolvedAspect;
    if (Math.abs(aspect - 16 / 10) < 1e-6) return { segX: SEG_X, segY: SEG_Y_DEFAULT };
    const segX = SEG_X;
    const segY = Math.max(48, Math.round(SEG_X / aspect));
    return { segX, segY };
  }

  buildCloth() {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
    }
    const { width, height } = this.clothSize();
    const { segX, segY } = this.segments();
    this.geometry = new THREE.PlaneGeometry(width, height, segX, segY);
    this.rest = this.geometry.attributes.position.array.slice();
    this.uvs = this.geometry.attributes.uv.array;
    this.material = new THREE.MeshPhysicalMaterial({
      transparent: true,
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0,
      sheen: 0.25,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(0x8a8a8a),
    });
    this.material.onBeforeCompile = (shader) => {
      shader.uniforms.uWeaveContrast = { value: this.state.weaveContrast };
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
           uniform float uWeaveContrast;`
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
           #ifdef USE_BUMPMAP
             float weaveShade = texture2D(bumpMap, vBumpMapUv).r;
             float weaveLow = mix(1.0, 0.78, uWeaveContrast);
             float weaveHigh = mix(1.0, 1.22, uWeaveContrast);
             diffuseColor.rgb *= mix(weaveLow, weaveHigh, smoothstep(0.30, 0.72, weaveShade));
           #endif`
        );
      this.shader = shader;
    };
    this.material.customProgramCacheKey = () => "cloth-weave";
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.scene.add(this.mesh);
    this.windField = new Float32Array(this.geometry.attributes.position.count);
  }

  async loadDirectMejiTexture() {
    if (this.mejiTexture) return this.mejiTexture;
    await loadMejiImage();
    const texture = await new Promise((resolve, reject) => {
      new THREE.TextureLoader().load(MEJI_ART_SRC, resolve, undefined, reject);
    });
    this.mejiTexture = configureArtTexture(texture);
    return this.mejiTexture;
  }

  async refreshArtwork() {
    if (this.map && this.map !== this.mejiTexture) this.map.dispose();
    if (usesDirectMejiArt(this.state)) {
      this.map = await this.loadDirectMejiTexture();
    } else {
      const canvas = await renderArtwork(this.state, this.image);
      this.map = configureArtTexture(new THREE.CanvasTexture(canvas));
    }
    this.material.map = this.map;
    this.material.needsUpdate = true;
  }

  refreshWeave() {
    const canvas = createWeaveCanvas(this.state.weavePattern);
    if (this.bump) this.bump.dispose();
    this.bump = new THREE.CanvasTexture(canvas);
    this.bump.wrapS = this.bump.wrapT = THREE.RepeatWrapping;
    this.bump.anisotropy = 8;
    const repeat = weaveRepeat(this.state.weavePattern, this.state.weaveScale, this.state.resolvedAspect);
    this.bump.repeat.set(repeat.x, repeat.y);
    this.bump.needsUpdate = true;
    this.material.bumpMap = this.state.weavePattern === "none" ? null : this.bump;
    this.material.bumpScale = this.state.weavePattern === "none" ? 0 : this.state.weaveDepth;
    this.material.needsUpdate = true;
  }

  applyMaterial() {
    this.material.roughness = this.state.roughness;
    this.material.sheen = this.state.sheen;
    this.material.sheenColor = hexToColor(this.state.sheenColor);
    this.material.opacity = this.state.opacity;
    this.material.bumpScale = this.state.weavePattern === "none" ? 0 : this.state.weaveDepth;
    if (this.shader) this.shader.uniforms.uWeaveContrast.value = this.state.weaveContrast;
    this.material.needsUpdate = true;
  }

  applyLights() {
    const warmth = this.state.lightWarmth;
    const warm = new THREE.Color().setRGB(1, 1 - warmth * 0.18, 1 - warmth * 0.38);
    const cool = new THREE.Color().setRGB(1 - warmth * 0.12, 1 - warmth * 0.04, 1);
    this.ambient.intensity = this.state.ambient;
    this.ambient.color.copy(warm);
    this.key.intensity = this.state.keyIntensity;
    this.key.color.copy(warm);
    const azDefault = Math.abs(this.state.keyAzimuth - KEY_AZIMUTH) < 1e-6;
    const elDefault = Math.abs(this.state.keyElevation - KEY_ELEVATION) < 1e-6;
    if (azDefault && elDefault) this.key.position.set(KEY_LIGHT_POS.x, KEY_LIGHT_POS.y, KEY_LIGHT_POS.z);
    else this.key.position.copy(lightPosition(this.state.keyAzimuth, this.state.keyElevation));
    this.fill.intensity = this.state.fillIntensity;
    this.fill.color.copy(cool);
    this.fill.position.set(FILL_LIGHT_POS.x, FILL_LIGHT_POS.y, FILL_LIGHT_POS.z);
  }

  applyBackground() {
    if (this.state.transparentBg) {
      this.scene.background = null;
      this.renderer.setClearColor(0x000000, 0);
      this.stage.dataset.transparent = "true";
    } else {
      this.scene.background = hexToColor(this.state.background);
      this.renderer.setClearColor(hexToColor(this.state.background), 1);
      this.stage.dataset.transparent = "false";
    }
    this.stage.style.setProperty("--stage-bg", this.state.transparentBg ? "transparent" : this.state.background);
  }

  fitView(contentW, contentH) {
    const aspect = this.viewAspect || 1;
    const scale = Math.max(0.05, this.state.fabricScale);
    let viewW;
    let viewH;
    if (aspect >= contentW / contentH) {
      viewH = contentH / scale;
      viewW = viewH * aspect;
    } else {
      viewW = contentW / scale;
      viewH = viewW / aspect;
    }
    return { viewW, viewH };
  }

  applyCamera() {
    const { width, height } = this.clothSize();
    const aspect = this.viewAspect || 1;
    this.camera = this.state.ortho ? this.ortho : this.persp;
    const cropped = this.state.framing === "cropped";
    const scale = this.state.fabricScale;

    if (cropped) {
      this.mesh.position.set(
        CROP_LEFT + width / 2 - STAGE_W / 2 + this.state.offsetX,
        -(CROP_TOP + height / 2 - STAGE_H / 2) + this.state.offsetY,
        0
      );
    } else {
      this.mesh.position.set(this.state.offsetX, this.state.offsetY, 0);
    }

    this.mesh.rotation.set(
      THREE.MathUtils.degToRad(this.state.tiltX),
      THREE.MathUtils.degToRad(this.state.tiltY),
      THREE.MathUtils.degToRad(this.state.rotZ)
    );

    const contentW = cropped ? STAGE_W : width * 1.12;
    const contentH = cropped ? STAGE_H : height * 1.12;
    const { viewW, viewH } = this.fitView(contentW, contentH);

    if (this.state.ortho) {
      this.ortho.left = -viewW / 2;
      this.ortho.right = viewW / 2;
      this.ortho.top = viewH / 2;
      this.ortho.bottom = -viewH / 2;
      this.ortho.near = 0.1;
      this.ortho.far = 6000;
      this.ortho.position.set(0, 0, 1800);
      this.ortho.lookAt(0, 0, 0);
      this.ortho.updateProjectionMatrix();
    } else {
      const vFov = THREE.MathUtils.degToRad(32);
      const distH = viewH / (2 * Math.tan(vFov / 2));
      const distW = viewW / (2 * Math.tan(vFov / 2) * aspect);
      const dist = Math.max(distH, distW);
      this.persp.aspect = aspect;
      this.persp.near = 0.1;
      this.persp.far = 6000;
      this.persp.fov = 32;
      this.persp.position.set(0, 0, dist);
      this.persp.lookAt(0, 0, 0);
      this.persp.updateProjectionMatrix();
    }
  }

  worldPerPixel() {
    const w = this.canvas.clientWidth || 1;
    if (this.camera?.isOrthographicCamera) return (this.camera.right - this.camera.left) / w;
    const dist = Math.abs(this.camera?.position.z || 1800);
    const vFov = THREE.MathUtils.degToRad(this.camera?.fov || 32);
    return (2 * Math.tan(vFov / 2) * dist) / (this.canvas.clientHeight || 1);
  }

  resize() {
    const w = this.stage.clientWidth || 1;
    const h = this.stage.clientHeight || 1;
    this.viewAspect = w / h;
    this.renderer.setSize(w, h, false);
    this.applyCamera();
  }

  setState(next) {
    this.state = next;
  }

  async sync(changed = {}) {
    const rebuild = changed.aspect || changed.surface === "rebuild-geo";
    if (rebuild) this.buildCloth();
    if (changed.artwork || rebuild) await this.refreshArtwork();
    if (changed.weave || rebuild) this.refreshWeave();
    this.applyMaterial();
    this.applyLights();
    this.applyBackground();
    this.applyCamera();
  }

  setImage(image) {
    this.image = image;
  }

  play() {
    this.playing = true;
    this.scrub = null;
  }

  pause() {
    this.playing = false;
  }

  setScrub(value) {
    this.scrub = value;
    this.playing = false;
  }

  loopTime() {
    const duration = Math.max(0.001, this.state.loopDuration);
    const speed = this.state.speed;
    if (this.scrub != null) return this.scrub * duration * speed;
    return this.clock;
  }

  deform(time) {
    const pos = this.geometry.attributes.position;
    const rest = this.rest;
    const uv = this.uvs;
    const { width, height } = this.clothSize();
    const t = time;
    const amp = this.state.amplitude;
    const sway = this.state.sway;
    const freq = this.state.frequency;
    const turb = this.state.turbulence;
    const wind = THREE.MathUtils.degToRad(this.state.windDir);
    const cos = Math.cos(wind);
    const sin = Math.sin(wind);
    const pinning = this.state.pinning;
    const count = pos.count;
    const sx = width / CLOTH_W;
    const sy = height / CLOTH_H;

    for (let i = 0; i < count; i += 1) {
      const ix = i * 3;
      const x0 = rest[ix];
      const y0 = rest[ix + 1];
      const px = x0 * (CLOTH_W / width);
      const py = y0 * (CLOTH_H / height);
      const xr = px * cos + py * sin;
      const yr = -px * sin + py * cos;

      let z =
        Math.sin(xr * 0.0034 * freq + yr * 0.0016 * freq + t * PI * 0.5) * 62 +
        Math.sin(yr * 0.0042 * freq - xr * 0.0012 * freq - t * PI) * 40 +
        Math.sin((xr + yr) * 0.0024 * freq + t * PI) * 24;
      let dx =
        Math.sin(yr * 0.0032 * freq + t * PI * 0.5) * 16 +
        Math.sin(xr * 0.0022 * freq - t * PI) * 8;
      let dy =
        Math.sin(xr * 0.003 * freq - t * PI * 0.5) * 14 +
        Math.sin(yr * 0.0024 * freq + t * PI * 1.5) * 7;

      if (turb > 0) {
        z += Math.sin(xr * 0.0071 * freq - yr * 0.0033 * freq + t * PI * 1.5) * 18 * turb;
        dx += Math.sin(yr * 0.0054 * freq + t * PI) * 6 * turb;
        dy += Math.sin(xr * 0.0048 * freq - t * PI * 0.5) * 5 * turb;
      }

      const u = uv[i * 2];
      const v = uv[i * 2 + 1];
      const pin = pinWeight(u, v, pinning);
      const windPush = this.windField[i] || 0;

      pos.array[ix] = x0 + dx * sway * pin * sx;
      pos.array[ix + 1] = y0 + dy * sway * pin * sy;
      pos.array[ix + 2] = (z * amp + windPush) * pin;
    }
    pos.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }

  updateCursorWind(dt) {
    const decay = Math.pow(0.08, dt);
    for (let i = 0; i < this.windField.length; i += 1) this.windField[i] *= decay;
    if (!this.state.cursorWind || !this.pointer.active || !this.mesh) return;

    this.ndc.set(this.pointer.x, this.pointer.y);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObject(this.mesh);
    if (!hits.length) return;
    this.mesh.worldToLocal(this.hit.copy(hits[0].point));
    const pos = this.geometry.attributes.position;
    const radius = 220;
    const force = 42 + Math.hypot(this.pointer.vx, this.pointer.vy) * 18;
    for (let i = 0; i < pos.count; i += 1) {
      const dx = this.rest[i * 3] - this.hit.x;
      const dy = this.rest[i * 3 + 1] - this.hit.y;
      const d = Math.hypot(dx, dy);
      if (d < radius) {
        const falloff = 1 - d / radius;
        this.windField[i] += falloff * falloff * force * dt * 8;
      }
    }
  }

  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.fps = this.fps * 0.9 + (1 / Math.max(dt, 0.0001)) * 0.1;
    if (this.playing && this.scrub == null) this.clock += dt * this.state.speed;
    this.updateCursorWind(dt);
    this.deform(this.loopTime());
    this.renderer.render(this.scene, this.camera);
  }

  pointerFromEvent(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    this.pointer.vx = x - this.pointer.x;
    this.pointer.vy = y - this.pointer.y;
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.active = true;
  }

  pointerLeave() {
    this.pointer.active = false;
  }

  async snapshot({ transparent = false } = {}) {
    const prev = this.state.transparentBg;
    if (transparent) {
      this.state = { ...this.state, transparentBg: true };
      this.applyBackground();
    }
    this.deform(this.loopTime());
    this.renderer.render(this.scene, this.camera);
    const blob = await new Promise((resolve) => this.canvas.toBlob(resolve, "image/png"));
    if (transparent) {
      this.state = { ...this.state, transparentBg: prev };
      this.applyBackground();
    }
    return blob;
  }

  pickMime() {
    const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];
    return types.find((type) => window.MediaRecorder && MediaRecorder.isTypeSupported(type)) || "";
  }

  async recordLoop(onProgress) {
    if (!this.canvas.captureStream || !window.MediaRecorder) {
      throw new Error("Video export is not supported in this browser.");
    }
    const mime = this.pickMime();
    const stream = this.canvas.captureStream(60);
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8_000_000 } : undefined);
    const chunks = [];
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size) chunks.push(event.data);
    };

    const duration = this.state.loopDuration / Math.max(0.05, this.state.speed || 1);
    const wasPlaying = this.playing;
    const prevScrub = this.scrub;
    this.recording = true;
    this.playing = false;
    this.scrub = 0;

    const done = new Promise((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new Error("Recording failed."));
    });

    recorder.start(100);
    const start = performance.now();
    await new Promise((resolve) => {
      const tick = (now) => {
        const t = Math.min(1, (now - start) / (duration * 1000));
        this.scrub = t;
        onProgress?.(t);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    recorder.stop();
    await done;
    stream.getTracks().forEach((track) => track.stop());

    this.recording = false;
    this.scrub = prevScrub;
    this.playing = wasPlaying;
    const type = recorder.mimeType || mime || "video/webm";
    const ext = type.includes("mp4") ? "mp4" : "webm";
    return { blob: new Blob(chunks, { type }), ext };
  }

  dispose() {
    cancelAnimationFrame(this.raf);
  }
}
