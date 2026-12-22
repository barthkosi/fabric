(() => {
  const $ = (sel, root = document) => root.querySelector(sel);

  const PRESETS = [
    {
      id: "linen",
      name: "Linen Card",
      layout: "card",
      align: "center",
      surface: "plain",
      accent: "#068bee",
      canvas: "#f4efe4",
      title: "Linen Card",
    },
    {
      id: "split",
      name: "Split Panel",
      layout: "split",
      align: "start",
      surface: "tint",
      accent: "#6b202c",
      canvas: "#f7f1ea",
      title: "Split Panel",
    },
    {
      id: "stack",
      name: "Stacked Rows",
      layout: "stack",
      align: "start",
      surface: "plain",
      accent: "#324038",
      canvas: "#eef3ea",
      title: "Stacked Rows",
    },
    {
      id: "night",
      name: "Night Contrast",
      layout: "card",
      align: "center",
      surface: "contrast",
      accent: "#dcd70c",
      canvas: "#1c1915",
      title: "Night Contrast",
    },
  ];

  const DEFAULTS = {
    preset: "linen",
    layout: "card",
    align: "center",
    surface: "plain",
    title: "Linen Card",
    scale: 1,
    padding: 24,
    radius: 16,
    gap: 12,
    showGrid: true,
    showLabels: true,
    accent: "#068bee",
    canvas: "#f4efe4",
    selected: "hero",
    layers: layersFor("card"),
  };

  function layersFor(layout) {
    if (layout === "split") {
      return [
        { id: "left", name: "Left pane", kind: "Panel", visible: true },
        { id: "right", name: "Right pane", kind: "Panel", visible: true },
      ];
    }
    if (layout === "stack") {
      return [
        { id: "row-1", name: "Row 1", kind: "Row", visible: true },
        { id: "row-2", name: "Row 2", kind: "Row", visible: true },
        { id: "row-3", name: "Row 3", kind: "Row", visible: true },
      ];
    }
    return [
      { id: "hero", name: "Hero card", kind: "Card", visible: true },
      { id: "caption", name: "Caption", kind: "Text", visible: true },
    ];
  }

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const state = clone(DEFAULTS);
  const history = [clone(state)];
  let future = [];
  let toastTimer = null;

  const preview = $("#preview");
  const artboard = $("#preview-artboard");
  const toastEl = $("#stage-toast");
  const layerCount = $("#tab-layer-count");
  const undoBtn = $("#tb-undo");
  const redoBtn = $("#tb-redo");
  const gridBtn = $("#tb-grid");
  const shuffleBtn = $("#tb-shuffle");
  const exportBtn = $("#tb-export");
  const exportCaret = $("#tb-export-caret");
  const exportPopover = $("#export-popover");
  const toolbarWrap = $("#stage-toolbar-wrap");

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
    syncControls();
    render();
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

  function applyLive(partial, { record = false } = {}) {
    Object.assign(state, partial);
    render();
    if (record) commit();
  }

  function setLayout(layout, { record = true } = {}) {
    state.layout = layout;
    state.layers = layersFor(layout);
    state.selected = state.layers[0].id;
    render();
    if (record) commit();
  }

  function applyPreset(id, { record = true } = {}) {
    const preset = PRESETS.find((item) => item.id === id) || PRESETS[0];
    Object.assign(state, {
      preset: preset.id,
      layout: preset.layout,
      align: preset.align,
      surface: preset.surface,
      accent: preset.accent,
      canvas: preset.canvas,
      title: preset.title,
      layers: layersFor(preset.layout),
    });
    state.selected = state.layers[0].id;
    syncControls();
    render();
    if (record) commit();
  }

  function render() {
    preview.dataset.layout = state.layout;
    preview.dataset.align = state.align;
    preview.dataset.surface = state.surface;
    preview.dataset.grid = state.showGrid ? "on" : "off";
    preview.dataset.labels = state.showLabels ? "on" : "off";
    preview.style.setProperty("--preview-scale", String(state.scale));
    preview.style.setProperty("--preview-padding", `${state.padding}px`);
    preview.style.setProperty("--preview-radius", `${state.radius}px`);
    preview.style.setProperty("--preview-gap", `${state.gap}px`);
    preview.style.setProperty("--preview-accent", state.accent);
    preview.style.setProperty("--preview-canvas", state.canvas);

    artboard.replaceChildren();
    state.layers.forEach((layer) => {
      const block = document.createElement("button");
      block.type = "button";
      block.className = "preview-block";
      block.dataset.layer = layer.id;
      if (layer.id === state.selected) block.classList.add("is-selected");
      if (!layer.visible) block.classList.add("is-hidden");
      block.innerHTML = `
        <span class="preview-kicker">${layer.kind}</span>
        <p class="preview-title">${state.layout === "card" && layer.id === "caption" ? "Starter preview" : state.title}</p>
        <p class="preview-copy">${layer.name} · ${state.layout} layout</p>
      `;
      block.addEventListener("click", () => {
        state.selected = layer.id;
        render();
      });
      artboard.appendChild(block);
    });

    document.querySelectorAll("[data-seg]").forEach((row) => {
      const key = row.dataset.seg;
      row.querySelectorAll(".if-seg-btn").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.value === state[key]));
      });
    });

    document.querySelectorAll(".preset-card").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.preset === state.preset);
    });

    gridBtn.classList.toggle("is-active", state.showGrid);
    layerCount.textContent = String(state.layers.length);
    renderLayers();
  }

  function renderLayers() {
    const list = $("#layer-list");
    list.replaceChildren();
    state.layers.forEach((layer) => {
      const item = document.createElement("li");
      item.className = "layer-row";
      if (layer.id === state.selected) item.classList.add("is-selected");
      if (!layer.visible) item.classList.add("is-hidden");

      const name = document.createElement("button");
      name.type = "button";
      name.className = "layer-name";
      name.innerHTML = `<span>${layer.name}</span><small>${layer.kind}</small>`;
      name.addEventListener("click", () => {
        state.selected = layer.id;
        render();
      });

      const vis = document.createElement("button");
      vis.type = "button";
      vis.className = "if-btn if-btn-plain if-btn-sm";
      vis.title = layer.visible ? "Hide layer" : "Show layer";
      vis.innerHTML = layer.visible ? IF.ICONS.frame : IF.ICONS.close;
      vis.addEventListener("click", () => {
        layer.visible = !layer.visible;
        render();
        commit();
      });

      item.append(name, vis);
      list.appendChild(item);
    });
  }

  function svgMarkup() {
    const blocks = state.layers
      .filter((layer) => layer.visible)
      .map((layer, index) => {
        const y = 36 + index * 54;
        return `<rect x="36" y="${y}" width="328" height="42" rx="${Math.max(8, state.radius / 2)}" fill="${state.accent}" fill-opacity="0.18"/><text x="52" y="${y + 26}" fill="${state.accent}" font-size="14" font-family="Manrope, sans-serif">${layer.name}</text>`;
      })
      .join("");
    return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" rx="${state.radius}" fill="${state.canvas}"/><text x="36" y="28" fill="${state.accent}" font-size="16" font-family="Manrope, sans-serif">${state.title}</text>${blocks}</svg>`;
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied`);
    } catch (err) {
      showToast(`Couldn't copy ${label.toLowerCase()}`);
    }
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  }

  // Toolbar icons + popover
  gridBtn.innerHTML = IF.ICONS.grid;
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
  function setExportOpen(next) {
    exportOpen = next;
    exportPopover.hidden = !next;
    exportCaret.setAttribute("aria-expanded", String(next));
  }

  IF.initTabs(
    $("#panel-tabs"),
    {
      controls: $("#pane-controls"),
      layouts: $("#pane-layouts"),
      layers: $("#pane-layers"),
    },
    "controls"
  );

  const titleWrap = document.createElement("div");
  titleWrap.className = "if-text-input-wrap";
  const titleInput = document.createElement("input");
  titleInput.className = "if-text-input";
  titleInput.type = "text";
  titleInput.maxLength = 40;
  titleInput.value = state.title;
  titleInput.setAttribute("aria-label", "Preview title");
  titleWrap.appendChild(titleInput);

  const layoutSec = IF.createSection({ title: "Layout", badge: "3 modes", defaultOpen: true });
  layoutSec.body.append(
    segmentRow("layout", [
      ["card", "Card"],
      ["split", "Split"],
      ["stack", "Stack"],
    ]),
    segmentRow("align", [
      ["start", "Start"],
      ["center", "Center"],
      ["end", "End"],
    ]),
    titleWrap
  );

  const metrics = document.createElement("div");
  metrics.className = "if-grid-2";
  const padding = IF.createInput({
    title: "Pad",
    value: state.padding,
    min: 8,
    max: 48,
    step: 1,
    onInput: (value) => applyLive({ padding: value }),
    onChange: () => commit(),
  });
  const radius = IF.createInput({
    title: "Radius",
    value: state.radius,
    min: 0,
    max: 40,
    step: 1,
    onInput: (value) => applyLive({ radius: value }),
    onChange: () => commit(),
  });
  metrics.append(padding.el, radius.el);

  const canvasSec = IF.createSection({ title: "Canvas", defaultOpen: true });
  const scale = IF.createSlider({
    title: "Scale",
    value: state.scale,
    min: 0.7,
    max: 1.2,
    step: 0.05,
    onInput: (value) => applyLive({ scale: value }),
    onChange: () => commit(),
  });
  const gap = IF.createSlider({
    title: "Gap",
    value: state.gap,
    min: 4,
    max: 28,
    step: 1,
    onInput: (value) => applyLive({ gap: value }),
    onChange: () => commit(),
  });
  canvasSec.body.append(scale.el, gap.el, metrics);

  const lookSec = IF.createSection({ title: "Appearance", defaultOpen: true });
  const surface = IF.createDropdown({
    title: "Surface",
    value: state.surface,
    options: [
      { value: "plain", label: "Plain" },
      { value: "tint", label: "Tint" },
      { value: "contrast", label: "Contrast" },
    ],
    onChange: (value) => applyLive({ surface: value }, { record: true }),
  });
  const accent = IF.createSwap({
    title: "Accent",
    value: state.accent,
    onInput: (value) => applyLive({ accent: value }),
    onChange: () => commit(),
  });
  const canvas = IF.createSwap({
    title: "Canvas",
    value: state.canvas,
    onInput: (value) => applyLive({ canvas: value }),
    onChange: () => commit(),
  });
  const showGrid = IF.createSelect({
    title: "Grid",
    checked: state.showGrid,
    onChange: (value) => applyLive({ showGrid: value }, { record: true }),
  });
  const showLabels = IF.createSelect({
    title: "Labels",
    checked: state.showLabels,
    onChange: (value) => applyLive({ showLabels: value }, { record: true }),
  });
  lookSec.body.append(surface.el, accent.el, canvas.el, showGrid.el, showLabels.el);

  $("#pane-controls").append(layoutSec.el, canvasSec.el, lookSec.el);

  const presetSec = IF.createSection({ title: "Preset Layouts", badge: String(PRESETS.length), defaultOpen: true });
  const presetGrid = document.createElement("div");
  presetGrid.className = "preset-grid";
  PRESETS.forEach((preset) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "preset-card";
    card.dataset.preset = preset.id;
    card.style.setProperty("--thumb-accent", preset.accent);
    card.style.setProperty("--thumb-canvas", preset.canvas);
    const thumb = document.createElement("div");
    thumb.className = "preset-thumb";
    thumb.dataset.layout = preset.layout;
    const count = preset.layout === "stack" ? 3 : preset.layout === "split" ? 2 : 1;
    for (let i = 0; i < count; i += 1) thumb.appendChild(document.createElement("span"));
    const name = document.createElement("span");
    name.className = "preset-name";
    name.textContent = preset.name;
    card.append(thumb, name);
    card.addEventListener("click", () => applyPreset(preset.id));
    presetGrid.appendChild(card);
  });
  presetSec.body.appendChild(presetGrid);

  const presetActions = document.createElement("div");
  presetActions.className = "if-grid-2";
  const cycleBtn = document.createElement("button");
  cycleBtn.type = "button";
  cycleBtn.className = "if-btn if-btn-secondary if-btn-full";
  cycleBtn.textContent = "Cycle preset";
  cycleBtn.addEventListener("click", cyclePreset);
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "if-btn if-btn-secondary if-btn-full";
  resetBtn.textContent = "Reset";
  resetBtn.addEventListener("click", resetAll);
  presetActions.append(cycleBtn, resetBtn);

  const layoutPaneSec = IF.createSection({ title: "Apply", defaultOpen: true });
  layoutPaneSec.body.appendChild(presetActions);
  $("#pane-layouts").append(presetSec.el, layoutPaneSec.el);

  function segmentRow(key, options) {
    const row = document.createElement("div");
    row.className = "if-seg-row";
    row.dataset.seg = key;
    row.setAttribute("role", "group");
    options.forEach(([value, label]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "if-seg-btn";
      btn.dataset.value = value;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        if (key === "layout") setLayout(value);
        else applyLive({ [key]: value }, { record: true });
      });
      row.appendChild(btn);
    });
    return row;
  }

  function cyclePreset() {
    const index = PRESETS.findIndex((item) => item.id === state.preset);
    applyPreset(PRESETS[(index + 1) % PRESETS.length].id);
  }

  function resetAll() {
    restore(DEFAULTS);
    history.length = 0;
    history.push(clone(DEFAULTS));
    future = [];
    syncHistoryButtons();
    showToast("Reset to default");
  }

  function syncControls() {
    titleInput.value = state.title;
    padding.setValue(state.padding);
    radius.setValue(state.radius);
    scale.setValue(state.scale);
    gap.setValue(state.gap);
    surface.setValue(state.surface);
    accent.setValue(state.accent);
    canvas.setValue(state.canvas);
    showGrid.setChecked(state.showGrid);
    showLabels.setChecked(state.showLabels);
  }

  titleInput.addEventListener("input", () => applyLive({ title: titleInput.value || "Untitled" }));
  titleInput.addEventListener("change", () => commit());

  gridBtn.addEventListener("click", () => {
    applyLive({ showGrid: !state.showGrid }, { record: true });
    showGrid.setChecked(state.showGrid);
  });
  undoBtn.addEventListener("click", undo);
  redoBtn.addEventListener("click", redo);
  shuffleBtn.addEventListener("click", cyclePreset);
  exportBtn.addEventListener("click", () => copyText(JSON.stringify(state, null, 2), "JSON"));
  exportCaret.addEventListener("click", () => setExportOpen(!exportOpen));
  $("#exp-copy-json").addEventListener("click", () => {
    setExportOpen(false);
    copyText(JSON.stringify(state, null, 2), "JSON");
  });
  $("#exp-copy-svg").addEventListener("click", () => {
    setExportOpen(false);
    copyText(svgMarkup(), "SVG");
  });
  $("#exp-download-svg").addEventListener("click", () => {
    setExportOpen(false);
    download("prototype.svg", svgMarkup(), "image/svg+xml");
  });
  $("#exp-reset").addEventListener("click", () => {
    setExportOpen(false);
    resetAll();
  });

  document.addEventListener("pointerdown", (e) => {
    if (exportOpen && !toolbarWrap.contains(e.target)) setExportOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (exportOpen && e.key === "Escape") setExportOpen(false);
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      e.shiftKey ? redo() : undo();
    }
    if (mod && e.key.toLowerCase() === "y") {
      e.preventDefault();
      redo();
    }
  });

  syncHistoryButtons();
  render();
})();
