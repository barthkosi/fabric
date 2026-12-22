// Shared Prototype UI — Icon Factory Component Library (Vanilla JS)
// API: window.IF = { ICONS, initSection, createSection, createInput, createSlider, createSelect, createDropdown, createSwap, initTabs }

window.IF = (() => {
  const ICONS = {
    grid: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.1875 4.8125H4.8125M4.8125 4.8125H9.1875M4.8125 4.8125V2.1875M4.8125 4.8125V9.1875M9.1875 4.8125H11.8125M9.1875 4.8125V2.1875M9.1875 4.8125V9.1875M4.8125 9.1875H2.1875M4.8125 9.1875H9.1875M4.8125 9.1875V11.8125M9.1875 9.1875H11.8125M9.1875 9.1875V11.8125" stroke="currentColor" stroke-width="1.18125" stroke-linecap="round"/></svg>`,
    crosshair: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M10.9375 7C10.9375 9.17462 9.17462 10.9375 7 10.9375C4.82538 10.9375 3.0625 9.17462 3.0625 7C3.0625 4.82538 4.82538 3.0625 7 3.0625C9.17462 3.0625 10.9375 4.82538 10.9375 7Z" stroke="currentColor" stroke-width="1.1375"/><path d="M7 1.3125V3.5M7 10.5V12.6875M1.3125 7H3.5M10.5 7H12.6875" stroke="currentColor" stroke-width="1.1375" stroke-linecap="round"/></svg>`,
    frame: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M4.15625 2.40625H9.84375C10.8102 2.40625 11.5938 3.18975 11.5938 4.15625V9.84375C11.5938 10.8102 10.8102 11.5938 9.84375 11.5938H4.15625C3.18975 11.5938 2.40625 10.8102 2.40625 9.84375V4.15625C2.40625 3.18975 3.18975 2.40625 4.15625 2.40625Z" stroke="currentColor" stroke-width="1.18125"/></svg>`,
    copy: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M6.125 4.59375H10.0625C10.9082 4.59375 11.5938 5.27931 11.5938 6.125V10.0625C11.5938 10.9082 10.9082 11.5938 10.0625 11.5938H6.125C5.27931 11.5938 4.59375 10.9082 4.59375 10.0625V6.125C4.59375 5.27931 5.27931 4.59375 6.125 4.59375Z" stroke="currentColor" stroke-width="1.18125"/><path d="M9.1875 4.59375V3.28125C9.1875 2.6775 8.6975 2.1875 8.09375 2.1875H3.28125C2.6775 2.1875 2.1875 2.6775 2.1875 3.28125V8.09375C2.1875 8.6975 2.6775 9.1875 3.28125 9.1875H4.59375" stroke="currentColor" stroke-width="1.18125"/></svg>`,
    download: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 2.1875V8.96875M9.40625 6.5625L7 8.96875L4.59375 6.5625M2.625 11.375H11.375" stroke="currentColor" stroke-width="1.18125" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.85 7.2L5.7 10.05L11.15 4.15" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    plus: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.375H11.75M7.375 3V11.75" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    close: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.75 3.75L10.25 10.25M10.25 3.75L3.75 10.25" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/></svg>`,
    reset: `<svg width="14" height="14" viewBox="0 0 14 15" fill="none" aria-hidden="true"><path d="M3.6625 5.78204C3.98871 4.90268 4.59564 4.15535 5.38939 3.6557C6.18313 3.15604 7.11942 2.93192 8.05337 3.01801C8.98732 3.10411 9.86687 3.49562 10.5559 4.13196C11.2449 4.7683 11.705 5.61399 11.8649 6.53816C12.0249 7.46234 11.8758 8.41346 11.4407 9.24436C11.0056 10.0753 10.3089 10.7396 9.45816 11.1346C8.60747 11.5295 7.65032 11.6331 6.73482 11.4293C5.81932 11.2255 4.99652 10.7256 4.39375 10.007M3.5 3.34454V5.94454H6.1" stroke="currentColor" stroke-width="1.09688" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    shuffle: `<svg width="14" height="14" viewBox="0 0 14 15" fill="none" aria-hidden="true"><path d="M2.50009 4.42188H4.69384L9.24384 10.1094H11.4376M9.81259 11.5312L11.4376 10.1094L9.81259 8.6875M11.4376 4.42188H9.24384L7.70009 6.37188M9.81259 5.84375L11.4376 4.42188L9.81259 3" stroke="currentColor" stroke-width="1.09688" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chevronUp: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.71875 8.53125L7 5.25L10.2812 8.53125" stroke="currentColor" stroke-width="1.225" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chevronDown: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.50024 5.4834L7.00024 8.9834L10.5002 5.4834" stroke="currentColor" stroke-width="1.45833" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    undo: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.5 3.5 2.5 6.5l3 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 6.5h7a3.5 3.5 0 0 1 0 7H7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    redo: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m10.5 3.5 3 3-3 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.5 6.5h-7a3.5 3.5 0 0 0 0 7H9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  function decimalsForStep(step, min = 0, max = 0) {
    return Math.min(
      10,
      Math.max(
        ...[step, min, max].map((v) => {
          const [coeff, exp = "0"] = String(v).toLowerCase().split("e");
          return Math.max(0, (coeff.split(".")[1]?.length ?? 0) - Number(exp));
        })
      )
    );
  }

  function roundValue(value, step, min, max) {
    const clamped = Math.max(min, Math.min(max, value));
    if (clamped === min || clamped === max || !Number.isFinite(step) || step <= 0) {
      return clamped;
    }
    const snapped = min + Math.round((clamped - min) / step) * step;
    return Math.max(min, Math.min(max, Number(snapped.toPrecision(14))));
  }

  function formatNumber(value, decimals) {
    if (Number.isInteger(value) && decimals <= 2 && value === 0) return "0";
    return Number(value.toFixed(decimals)).toString();
  }

  // ---- Tabs ---------------------------------------------------------------
  function initTabs(tabsContainer, panesMap, initialTab) {
    const buttons = [...tabsContainer.querySelectorAll(".panel-tab")];
    const indicator = tabsContainer.querySelector(".panel-tab-indicator");
    let active = initialTab || buttons[0]?.dataset.tab;

    function positionIndicator() {
      if (!indicator) return;
      const btn = buttons.find((b) => b.dataset.tab === active);
      if (!btn) return;
      const x = btn.offsetLeft + (btn.offsetWidth - indicator.offsetWidth) / 2;
      indicator.style.transform = `translateX(${x}px)`;
    }

    function setTab(tab) {
      active = tab;
      buttons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
      Object.entries(panesMap).forEach(([k, pane]) => {
        if (pane) pane.hidden = k !== tab;
      });
      positionIndicator();
    }

    buttons.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
    new ResizeObserver(positionIndicator).observe(tabsContainer);
    setTab(active);

    return { setTab, getTab: () => active, positionIndicator };
  }

  // ---- SectionContainer ---------------------------------------------------
  function initSection(sectionEl, defaultOpen = true) {
    const head = sectionEl.querySelector(":scope > .if-section-head");
    const collapse = sectionEl.querySelector(":scope > .if-section-collapse");
    if (!head || !collapse) return;

    let open = defaultOpen;
    const sync = (animate = false) => {
      head.setAttribute("aria-expanded", String(open));
      if (animate) sectionEl.classList.add("is-animating");
      sectionEl.classList.toggle("is-collapsed", !open);
    };
    sync(false);

    collapse.addEventListener("transitionend", (e) => {
      if (e.propertyName === "grid-template-rows") {
        sectionEl.classList.remove("is-animating");
      }
    });

    head.addEventListener("click", () => {
      open = !open;
      sync(true);
    });
  }

  function createSection({ title, badge, defaultOpen = true, showTitle = true }) {
    const section = document.createElement("section");
    section.className = "if-section";

    if (showTitle) {
      const head = document.createElement("button");
      head.type = "button";
      head.className = "if-section-head";
      head.setAttribute("aria-expanded", String(defaultOpen));

      const titleWrap = document.createElement("div");
      titleWrap.className = "if-section-title-wrap";
      const p = document.createElement("p");
      p.className = "if-section-title";
      p.textContent = title;
      titleWrap.appendChild(p);
      if (badge !== undefined) {
        const b = document.createElement("span");
        b.className = "if-section-badge";
        b.textContent = String(badge);
        titleWrap.appendChild(b);
      }

      const chev = document.createElement("div");
      chev.className = "if-section-chevron";
      chev.innerHTML = ICONS.chevronUp;

      head.append(titleWrap, chev);
      section.appendChild(head);

      const collapse = document.createElement("div");
      collapse.className = "if-section-collapse";
      const inner = document.createElement("div");
      inner.className = "if-section-inner";
      const stack = document.createElement("div");
      stack.className = "if-section-stack";
      inner.appendChild(stack);
      collapse.appendChild(inner);
      section.appendChild(collapse);

      initSection(section, defaultOpen);
      return { el: section, body: stack };
    }

    const stack = document.createElement("div");
    stack.className = "if-section-stack";
    section.appendChild(stack);
    return { el: section, body: stack };
  }

  // ---- Input (22px compact number input + brand focus ring) ---------------
  function createInput({ title, value = 0, min = -1000, max = 1000, step = 1, onInput, onChange }) {
    const decimals = decimalsForStep(step, min, max);
    let current = value;
    let draft = null;

    const root = document.createElement("label");
    root.className = "if-input";

    const labelEl = document.createElement("span");
    labelEl.className = "if-input-label";
    labelEl.textContent = title;

    const field = document.createElement("input");
    field.type = "text";
    field.inputMode = "decimal";
    field.className = "if-input-field";
    field.setAttribute("aria-label", title);
    field.value = formatNumber(current, decimals);

    root.append(labelEl, field);

    function setValue(next) {
      current = Number.isFinite(next) ? next : 0;
      if (draft === null) {
        field.value = formatNumber(current, decimals);
      }
    }

    function commitDraft() {
      if (draft !== null) {
        const parsed = parseFloat(draft);
        if (!Number.isNaN(parsed)) {
          const next = roundValue(parsed, step, min, max);
          current = next;
          onInput?.(current);
          onChange?.(current);
        }
      }
      draft = null;
      field.value = formatNumber(current, decimals);
    }

    field.addEventListener("focus", () => {
      draft = formatNumber(current, decimals);
      field.value = draft;
      field.select();
    });

    field.addEventListener("input", () => {
      draft = field.value;
      const parsed = parseFloat(draft);
      if (!Number.isNaN(parsed)) {
        const next = roundValue(parsed, step, min, max);
        if (next !== current) {
          current = next;
          onInput?.(current);
        }
      }
    });

    field.addEventListener("blur", commitDraft);

    field.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        const dir = e.key === "ArrowUp" ? 1 : -1;
        const jump = e.shiftKey ? 8 : 1;
        const base = draft !== null && !Number.isNaN(parseFloat(draft)) ? parseFloat(draft) : current;
        const next = Math.max(min, Math.min(max, Number((base + dir * jump).toFixed(decimals))));
        current = next;
        draft = formatNumber(current, decimals);
        field.value = draft;
        onInput?.(current);
        onChange?.(current);
      } else if (e.key === "Enter") {
        e.preventDefault();
        commitDraft();
        field.blur();
      } else if (e.key === "Escape") {
        e.preventDefault();
        draft = null;
        field.value = formatNumber(current, decimals);
        field.blur();
      }
    });

    return { el: root, setValue };
  }

  // ---- Slider (Fill Track + Rubber-band + Click/Drag/Edit) ----------------
  function createSlider({ title, value = 0, min = 0, max = 100, step = 1, format, onInput, onChange }) {
    const CLICK_THRESHOLD = 3;
    const TOUCH_SLOP = 6;
    const DEAD_ZONE = 32;
    const MAX_CURSOR_RANGE = 200;
    const MAX_STRETCH = 8;
    const decimals = decimalsForStep(step, min, max);

    let current = value;
    let isEditing = false;
    let pointerDown = null;
    let isDragging = false;
    let isClick = true;
    let wrapperRect = null;

    const wrap = document.createElement("div");
    wrap.className = "if-slider-wrap";

    const track = document.createElement("div");
    track.className = "if-slider";
    track.setAttribute("role", "slider");
    track.tabIndex = 0;
    track.setAttribute("aria-label", title);
    track.setAttribute("aria-valuemin", String(min));
    track.setAttribute("aria-valuemax", String(max));

    const fill = document.createElement("div");
    fill.className = "if-slider-fill";

    const titleEl = document.createElement("span");
    titleEl.className = "if-slider-title";
    titleEl.textContent = title;

    const valWrap = document.createElement("div");
    valWrap.className = "if-slider-val-wrap";

    const valEl = document.createElement("span");
    valEl.className = "if-slider-val";

    const inputEl = document.createElement("input");
    inputEl.type = "text";
    inputEl.inputMode = "decimal";
    inputEl.className = "if-slider-input";
    inputEl.setAttribute("aria-label", `${title} value`);
    inputEl.hidden = true;

    valWrap.append(valEl, inputEl);
    track.append(fill, titleEl, valWrap);
    wrap.appendChild(track);

    const displayText = (v) => (format ? format(v) : formatNumber(v, decimals));
    const pctOf = (v) => Math.max(0, Math.min(100, ((v - min) / (max - min || 1)) * 100));

    function render() {
      track.setAttribute("aria-valuenow", String(current));
      track.setAttribute("aria-valuetext", displayText(current));
      fill.style.width = `${pctOf(current)}%`;
      if (!isEditing) valEl.textContent = displayText(current);
    }
    render();

    function setValue(v) {
      current = roundValue(v, step, min, max);
      render();
    }

    function posToValue(clientX) {
      if (!wrapperRect) return current;
      const pct = Math.max(0, Math.min(1, (clientX - wrapperRect.left) / (wrapperRect.width || 1)));
      return min + pct * (max - min);
    }

    function setStretch(px) {
      if (px === 0) {
        track.style.width = "";
        track.style.transform = "";
      } else {
        track.style.width = `calc(100% + ${Math.abs(px)}px)`;
        track.style.transform = `translateX(${px < 0 ? px : 0}px)`;
      }
    }

    function startEdit() {
      isEditing = true;
      valEl.hidden = true;
      inputEl.hidden = false;
      inputEl.value = formatNumber(current, decimals);
      inputEl.focus();
      inputEl.select();
    }

    function endEdit(commit) {
      if (!isEditing) return;
      isEditing = false;
      if (commit) {
        const parsed = parseFloat(inputEl.value);
        if (!Number.isNaN(parsed)) {
          current = roundValue(parsed, step, min, max);
          render();
          onInput?.(current);
          onChange?.(current);
        }
      }
      inputEl.hidden = true;
      valEl.hidden = false;
      render();
    }

    valEl.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      e.preventDefault();
      startEdit();
    });

    inputEl.addEventListener("blur", () => endEdit(true));
    inputEl.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        endEdit(true);
        track.focus({ preventScroll: true });
      } else if (e.key === "Escape") {
        e.preventDefault();
        endEdit(false);
        track.focus({ preventScroll: true });
      }
    });
    inputEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    inputEl.addEventListener("click", (e) => e.stopPropagation());

    track.addEventListener("pointerdown", (e) => {
      if (isEditing || e.button !== 0) return;
      pointerDown = { x: e.clientX, y: e.clientY };
      isClick = true;
      wrapperRect = wrap.getBoundingClientRect();
      // Mouse: grab immediately. Touch/pen: wait until the gesture's axis is
      // known so vertical swipes can scroll the sidebar instead of scrubbing.
      isDragging = e.pointerType === "mouse";
      if (isDragging) {
        e.preventDefault();
        track.setPointerCapture(e.pointerId);
        track.style.transition = "none";
      }
    });

    track.addEventListener("pointermove", (e) => {
      if (!pointerDown) return;
      const dx = e.clientX - pointerDown.x;
      const dy = e.clientY - pointerDown.y;
      if (!isDragging) {
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        if (ax < TOUCH_SLOP && ay < TOUCH_SLOP) return;
        if (ay > ax) {
          // Vertical intent: hand the gesture to the browser for scrolling.
          pointerDown = null;
          return;
        }
        isDragging = true;
        isClick = false;
        try { track.setPointerCapture(e.pointerId); } catch {}
        track.style.transition = "none";
      }
      const dist = Math.hypot(dx, dy);
      if (isClick && dist > CLICK_THRESHOLD) isClick = false;
      if (!isClick) {
        if (wrapperRect) {
          if (e.clientX < wrapperRect.left) {
            const over = Math.max(0, wrapperRect.left - e.clientX - DEAD_ZONE);
            setStretch(-MAX_STRETCH * Math.sqrt(Math.min(over / MAX_CURSOR_RANGE, 1)));
          } else if (e.clientX > wrapperRect.right) {
            const over = Math.max(0, e.clientX - wrapperRect.right - DEAD_ZONE);
            setStretch(MAX_STRETCH * Math.sqrt(Math.min(over / MAX_CURSOR_RANGE, 1)));
          } else {
            setStretch(0);
          }
        }
        const next = roundValue(posToValue(e.clientX), step, min, max);
        if (next !== current) {
          current = next;
          render();
          onInput?.(current);
        }
      }
    });

    const finish = (e) => {
      if (!pointerDown) return;
      if (isClick && e) {
        const next = roundValue(posToValue(e.clientX), step, min, max);
        current = next;
        render();
        onInput?.(current);
      }
      track.style.transition = "width 0.28s cubic-bezier(0.16, 1, 0.3, 1), transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)";
      setStretch(0);
      pointerDown = null;
      isDragging = false;
      onChange?.(current);
    };

    track.addEventListener("pointerup", finish);
    track.addEventListener("pointercancel", () => {
      // Fired when the browser takes over a touch gesture (e.g. to scroll).
      const wasDragging = isDragging && pointerDown;
      pointerDown = null;
      isDragging = false;
      setStretch(0);
      if (wasDragging) onChange?.(current);
    });
    // Once a horizontal scrub is locked in, stop iOS from scrolling mid-drag.
    track.addEventListener("touchmove", (e) => {
      if (isDragging && e.cancelable) e.preventDefault();
    }, { passive: false });

    track.addEventListener("keydown", (e) => {
      if (isEditing || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "Enter") {
        e.preventDefault();
        startEdit();
        return;
      }
      let next;
      if (e.key === "Home") next = min;
      else if (e.key === "End") next = max;
      else if (["ArrowRight", "ArrowUp", "PageUp"].includes(e.key)) {
        next = roundValue(current + step * (e.shiftKey || e.key === "PageUp" ? 10 : 1), step, min, max);
      } else if (["ArrowLeft", "ArrowDown", "PageDown"].includes(e.key)) {
        next = roundValue(current - step * (e.shiftKey || e.key === "PageDown" ? 10 : 1), step, min, max);
      }
      if (next !== undefined) {
        e.preventDefault();
        current = next;
        render();
        onInput?.(current);
        onChange?.(current);
      }
    });

    return { el: wrap, setValue };
  }

  // ---- Select (Off/On Pill Switch) ----------------------------------------
  function createSelect({ title, checked = false, optionA = "Off", optionB = "On", onChange }) {
    let state = Boolean(checked);

    const root = document.createElement("div");
    root.className = "if-select";
    root.dataset.checked = String(state);

    const titleEl = document.createElement("span");
    titleEl.className = "if-select-title";
    titleEl.textContent = title;

    const group = document.createElement("div");
    group.className = "if-select-group";
    group.setAttribute("role", "radiogroup");
    group.setAttribute("aria-label", title);

    const thumb = document.createElement("div");
    thumb.className = "if-select-thumb";
    thumb.setAttribute("aria-hidden", "true");

    const btnOff = document.createElement("button");
    btnOff.type = "button";
    btnOff.className = "if-select-opt";
    btnOff.setAttribute("role", "radio");
    btnOff.textContent = optionA;

    const btnOn = document.createElement("button");
    btnOn.type = "button";
    btnOn.className = "if-select-opt";
    btnOn.setAttribute("role", "radio");
    btnOn.textContent = optionB;

    group.append(thumb, btnOff, btnOn);
    root.append(titleEl, group);

    function sync() {
      root.dataset.checked = String(state);
      btnOff.setAttribute("aria-checked", String(!state));
      btnOn.setAttribute("aria-checked", String(state));
    }
    sync();

    btnOff.addEventListener("click", () => {
      if (!state) return;
      state = false;
      sync();
      onChange?.(state);
    });
    btnOn.addEventListener("click", () => {
      if (state) return;
      state = true;
      sync();
      onChange?.(state);
    });

    return {
      el: root,
      setChecked(next) {
        state = Boolean(next);
        sync();
      },
    };
  }

  // ---- Dropdown (Portaled to document.body + Scroll Fades) ----------------
  function createDropdown({ title, value, options = [], onChange }) {
    const MENU_MAX_HEIGHT = 320;
    let current = String(value);
    let currentOptions = options;
    let isOpen = false;

    const root = document.createElement("div");
    root.className = "if-dropdown";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "if-dropdown-trigger";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "listbox");

    const titleEl = document.createElement("span");
    titleEl.className = "if-dropdown-title";
    titleEl.textContent = title;

    const right = document.createElement("div");
    right.className = "if-dropdown-right";

    const valEl = document.createElement("span");
    valEl.className = "if-dropdown-value";

    const caret = document.createElement("span");
    caret.className = "if-dropdown-caret";
    caret.innerHTML = ICONS.chevronDown;

    right.append(valEl, caret);
    trigger.append(titleEl, right);
    root.appendChild(trigger);

    // Portaled menu lives in document.body so overflow:clip never cuts it off
    const portal = document.createElement("div");
    portal.className = "if-dropdown-portal";
    portal.setAttribute("role", "listbox");
    portal.hidden = true;

    const scroller = document.createElement("div");
    scroller.className = "if-dropdown-scroller dropdown-scroll";

    const fadeTop = document.createElement("div");
    fadeTop.className = "if-dropdown-fade if-dropdown-fade-top";
    fadeTop.setAttribute("aria-hidden", "true");

    const fadeBottom = document.createElement("div");
    fadeBottom.className = "if-dropdown-fade if-dropdown-fade-bottom";
    fadeBottom.setAttribute("aria-hidden", "true");

    portal.append(scroller, fadeTop, fadeBottom);

    function updateFade() {
      fadeTop.classList.toggle("is-visible", scroller.scrollTop > 0);
      fadeBottom.classList.toggle("is-visible", scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1);
    }
    scroller.addEventListener("scroll", updateFade);

    function updatePosition() {
      const rect = trigger.getBoundingClientRect();
      const edge = 8;
      const gap = 4;
      const spaceBelow = window.innerHeight - rect.bottom - gap - edge;
      const spaceAbove = rect.top - gap - edge;
      const wanted = Math.min(currentOptions.length * 36 + 10, MENU_MAX_HEIGHT);
      const upward = spaceBelow < Math.min(wanted, 240) && spaceAbove > spaceBelow;
      const maxHeight = Math.max(72, Math.min(MENU_MAX_HEIGHT, upward ? spaceAbove : spaceBelow));

      portal.style.left = `${rect.left}px`;
      portal.style.width = `${rect.width}px`;
      portal.style.maxHeight = `${maxHeight}px`;
      scroller.style.maxHeight = `${maxHeight - 2}px`;

      if (upward) {
        portal.style.top = "";
        portal.style.bottom = `${window.innerHeight - rect.top + gap}px`;
      } else {
        portal.style.bottom = "";
        portal.style.top = `${rect.bottom + gap}px`;
      }
      const gutter = scroller.offsetWidth - scroller.clientWidth;
      scroller.style.paddingRight = `${Math.max(0, 4 - gutter)}px`;
      updateFade();
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      root.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      portal.hidden = true;
      portal.remove();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    }

    function open() {
      if (isOpen) return;
      isOpen = true;
      root.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      portal.hidden = false;
      document.body.appendChild(portal);
      updatePosition();
      window.addEventListener("resize", updatePosition);
      window.addEventListener("scroll", updatePosition, true);
    }

    function renderOptions() {
      scroller.replaceChildren();
      const found = currentOptions.find((o) => String(o.value) === current) ?? currentOptions[0];
      valEl.textContent = found ? found.label : current;
      currentOptions.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "if-dropdown-option";
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(String(opt.value) === current));
        btn.textContent = opt.label;
        btn.addEventListener("click", () => {
          current = String(opt.value);
          renderOptions();
          close();
          onChange?.(current);
        });
        scroller.appendChild(btn);
      });
      if (isOpen) updatePosition();
    }
    renderOptions();

    trigger.addEventListener("click", () => (isOpen ? close() : open()));
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen) { open(); return; }
        const idx = currentOptions.findIndex((o) => String(o.value) === current);
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const next = Math.max(0, Math.min(currentOptions.length - 1, idx + delta));
        if (currentOptions[next]) {
          current = String(currentOptions[next].value);
          renderOptions();
          onChange?.(current);
        }
      }
    });

    document.addEventListener("pointerdown", (e) => {
      if (isOpen && !root.contains(e.target) && !portal.contains(e.target)) close();
    });
    document.addEventListener("keydown", (e) => {
      if (isOpen && e.key === "Escape") {
        close();
        trigger.focus();
      }
    });

    return {
      el: root,
      setValue(next) {
        current = String(next);
        renderOptions();
      },
      setOptions(nextOpts, nextVal) {
        currentOptions = nextOpts;
        if (nextVal !== undefined) current = String(nextVal);
        renderOptions();
      },
    };
  }

  // ---- Swap (Color Hex + Swatch Picker) -----------------------------------
  function createSwap({ title, value = "#000000", onInput, onChange }) {
    let current = value.toLowerCase();
    let isEditing = false;

    const root = document.createElement("div");
    root.className = "if-swap";

    const titleEl = document.createElement("span");
    titleEl.className = "if-swap-title";
    titleEl.textContent = title;

    const right = document.createElement("div");
    right.className = "if-swap-right";

    const hexBtn = document.createElement("button");
    hexBtn.type = "button";
    hexBtn.className = "if-swap-hex-btn";
    hexBtn.textContent = current;

    const hexInput = document.createElement("input");
    hexInput.type = "text";
    hexInput.className = "if-swap-hex-input";
    hexInput.setAttribute("aria-label", `${title} hex`);
    hexInput.hidden = true;

    const swatchLabel = document.createElement("label");
    swatchLabel.className = "if-swap-swatch";
    swatchLabel.title = title;
    swatchLabel.style.backgroundColor = current;

    const colorInput = document.createElement("input");
    colorInput.type = "color";
    colorInput.value = current;
    colorInput.setAttribute("aria-label", title);

    swatchLabel.appendChild(colorInput);
    right.append(hexBtn, hexInput, swatchLabel);
    root.append(titleEl, right);

    function setValue(hex) {
      current = String(hex || "#000000").toLowerCase();
      if (!isEditing) hexBtn.textContent = current;
      swatchLabel.style.backgroundColor = current;
      if (/^#[0-9a-f]{6}$/i.test(current)) colorInput.value = current;
    }

    function commitHex() {
      if (!isEditing) return;
      isEditing = false;
      const trimmed = hexInput.value.trim();
      const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
      if (/^#[0-9a-f]{6}$/i.test(withHash)) {
        setValue(withHash);
        onInput?.(current);
        onChange?.(current);
      }
      hexInput.hidden = true;
      hexBtn.hidden = false;
      hexBtn.textContent = current;
    }

    hexBtn.addEventListener("click", () => {
      isEditing = true;
      hexBtn.hidden = true;
      hexInput.hidden = false;
      hexInput.value = current;
      hexInput.focus();
      hexInput.select();
    });

    hexInput.addEventListener("blur", commitHex);
    hexInput.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        commitHex();
      } else if (e.key === "Escape") {
        e.preventDefault();
        isEditing = false;
        hexInput.hidden = true;
        hexBtn.hidden = false;
      }
    });

    colorInput.addEventListener("input", () => {
      setValue(colorInput.value);
      onInput?.(current);
    });
    colorInput.addEventListener("change", () => {
      setValue(colorInput.value);
      onChange?.(current);
    });

    return { el: root, setValue };
  }

  return {
    ICONS,
    initTabs,
    initSection,
    createSection,
    createInput,
    createSlider,
    createSelect,
    createDropdown,
    createSwap,
  };
})();
