// Reusable SVG history player. Scene content lives in history-scripts.js.

import HistoryScripts from "./history-scripts.js?v=20261227l";

const SVG_NS = "http://www.w3.org/2000/svg";
const ALLOWED_TAGS = new Set([
  "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon",
  "text", "tspan", "defs", "marker", "linearGradient", "stop", "title",
]);
const ALLOWED_ATTRS = new Set([
  "id", "class", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry",
  "width", "height", "d", "points", "transform", "viewBox", "role", "focusable",
  "fill", "stroke", "marker-end", "markerWidth", "markerHeight", "refX", "refY",
  "orient", "aria-hidden", "aria-label",
]);
const TICK_MS = 100;

let activeMount = null;

function scriptsApi() {
  if (HistoryScripts && typeof HistoryScripts.getScript === "function") return HistoryScripts;
  if (typeof globalThis !== "undefined" && globalThis.HistoryScripts) return globalThis.HistoryScripts;
  return null;
}

function getScript(unitId) {
  const api = scriptsApi();
  return api && typeof api.getScript === "function" ? api.getScript(unitId) : null;
}

function shouldMount(context) {
  const track = context && context.track;
  const subject = context && context.subject;
  const unitId = context && context.unitId;
  return track === "cap" && subject === "social" && Boolean(getScript(unitId));
}

function prefersReducedMotion(win) {
  const view = win || (typeof window !== "undefined" ? window : null);
  if (!view || typeof view.matchMedia !== "function") return false;
  try {
    return view.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function createController(script, options = {}) {
  const scenes = script && Array.isArray(script.scenes) ? script.scenes : [];
  const setIntervalFn = options.setIntervalFn || (typeof setInterval === "function" ? setInterval : null);
  const clearIntervalFn = options.clearIntervalFn || (typeof clearInterval === "function" ? clearInterval : null);
  const tickMs = Number(options.tickMs) > 0 ? Number(options.tickMs) : TICK_MS;
  const listeners = new Set();

  const state = {
    sceneIndex: 0,
    playing: false,
    ended: false,
    elapsedMs: 0,
    destroyed: false,
    timerId: null,
  };

  function sceneDurationMs(index = state.sceneIndex) {
    const scene = scenes[index];
    const sec = scene && Number(scene.durationSec);
    return (Number.isFinite(sec) && sec > 0 ? sec : 12) * 1000;
  }

  function snapshot() {
    const durationMs = sceneDurationMs();
    const totalMs = scenes.reduce((sum, _scene, index) => sum + sceneDurationMs(index), 0);
    let passed = 0;
    for (let i = 0; i < state.sceneIndex; i += 1) passed += sceneDurationMs(i);
    const overallMs = state.ended ? totalMs : passed + Math.min(state.elapsedMs, durationMs);
    return {
      sceneIndex: state.sceneIndex,
      sceneCount: scenes.length,
      playing: state.playing,
      ended: state.ended,
      elapsedMs: state.elapsedMs,
      durationMs,
      progress: durationMs ? Math.min(1, state.elapsedMs / durationMs) : 0,
      overallProgress: totalMs ? Math.min(1, overallMs / totalMs) : 0,
      destroyed: state.destroyed,
      canPrev: state.sceneIndex > 0,
      canNext: state.sceneIndex < scenes.length - 1,
    };
  }

  function emit() {
    const snap = snapshot();
    listeners.forEach((fn) => fn(snap));
    return snap;
  }

  function stopTimer() {
    if (state.timerId != null && clearIntervalFn) clearIntervalFn(state.timerId);
    state.timerId = null;
  }

  function finishPlayback() {
    state.playing = false;
    state.ended = true;
    state.elapsedMs = sceneDurationMs();
    stopTimer();
  }

  function tick() {
    if (state.destroyed || !state.playing) return;
    state.elapsedMs += tickMs;
    if (state.elapsedMs >= sceneDurationMs()) {
      if (state.sceneIndex >= scenes.length - 1) {
        finishPlayback();
        emit();
        return;
      }
      state.sceneIndex += 1;
      state.elapsedMs = 0;
    }
    emit();
  }

  function startTimer() {
    stopTimer();
    if (!setIntervalFn || state.destroyed) return;
    state.timerId = setIntervalFn(tick, tickMs);
  }

  function play() {
    if (state.destroyed || !scenes.length) return snapshot();
    if (state.ended) return replay();
    state.playing = true;
    state.ended = false;
    startTimer();
    return emit();
  }

  function pause() {
    if (state.destroyed) return snapshot();
    state.playing = false;
    stopTimer();
    return emit();
  }

  function goTo(index, { keepPlaying = false } = {}) {
    if (state.destroyed || !scenes.length) return snapshot();
    const next = Math.max(0, Math.min(scenes.length - 1, Number(index) || 0));
    state.sceneIndex = next;
    state.elapsedMs = 0;
    state.ended = false;
    if (!keepPlaying) {
      state.playing = false;
      stopTimer();
    } else if (state.playing) {
      startTimer();
    }
    return emit();
  }

  function next() {
    if (state.sceneIndex >= scenes.length - 1) return snapshot();
    return goTo(state.sceneIndex + 1, { keepPlaying: state.playing });
  }

  function prev() {
    if (state.sceneIndex <= 0) return snapshot();
    return goTo(state.sceneIndex - 1, { keepPlaying: state.playing });
  }

  function jump(index) {
    return goTo(index, { keepPlaying: state.playing });
  }

  function replay() {
    if (state.destroyed || !scenes.length) return snapshot();
    state.sceneIndex = 0;
    state.elapsedMs = 0;
    state.ended = false;
    state.playing = true;
    startTimer();
    return emit();
  }

  function destroy() {
    state.destroyed = true;
    state.playing = false;
    stopTimer();
    listeners.clear();
    return snapshot();
  }

  function subscribe(fn) {
    if (typeof fn === "function") listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return {
    play,
    pause,
    next,
    prev,
    jump,
    replay,
    destroy,
    subscribe,
    getState: snapshot,
    tick,
    hasTimer() {
      return state.timerId != null;
    },
  };
}

function clearNode(node) {
  if (!node) return;
  while (node.firstChild) node.removeChild(node.firstChild);
}

function safeAttrName(key) {
  const name = String(key || "");
  if (!name || /^on/i.test(name)) return "";
  if (name === "href" || name === "xlink:href" || name.endsWith(":href")) return "";
  return ALLOWED_ATTRS.has(name) ? name : "";
}

function svgEl(tag, attrs, className) {
  const node = document.createElementNS(SVG_NS, tag);
  if (className) node.setAttribute("class", className);
  if (attrs) {
    Object.keys(attrs).forEach((key) => {
      if (key === "class" || key === "className") return;
      const safe = safeAttrName(key);
      if (!safe) return;
      node.setAttribute(safe, String(attrs[key]));
    });
  }
  return node;
}

function renderSvgNode(spec) {
  if (!spec || !ALLOWED_TAGS.has(spec.tag)) return null;
  const node = svgEl(spec.tag, spec.attrs, spec.className);
  if (spec.text) node.textContent = spec.text;
  if (Array.isArray(spec.children)) {
    spec.children.forEach((child) => {
      const rendered = renderSvgNode(child);
      if (rendered) node.append(rendered);
    });
  }
  return node;
}

function renderSceneSvg(scene) {
  const visual = scene && scene.visual ? scene.visual : {};
  const svg = svgEl("svg", {
    viewBox: visual.viewBox || "0 0 640 340",
    role: "img",
    focusable: "false",
  }, "ha-svg");
  const title = svgEl("title");
  title.textContent = scene && scene.title ? scene.title : "歷史動畫";
  svg.append(title);
  const nodes = Array.isArray(visual.nodes) ? visual.nodes : [];
  nodes.forEach((spec) => {
    const rendered = renderSvgNode(spec);
    if (rendered) svg.append(rendered);
  });
  return svg;
}

function button(label, action, className) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = className || "btn ghost";
  node.dataset.haAction = action;
  node.textContent = label;
  return node;
}

function mount(host, options = {}) {
  if (!host || typeof document === "undefined") return null;
  unmount();
  const script = options.script || getScript(options.unitId);
  if (!script || !Array.isArray(script.scenes) || script.scenes.length === 0) return null;

  const reduced = options.reducedMotion != null ? Boolean(options.reducedMotion) : prefersReducedMotion();
  const controller = createController(script, options.clock || {});
  const questionsEl = options.questionsEl || document.getElementById("problems");

  host.hidden = false;
  host.classList.add("history-anim", "no-print");
  host.dataset.unit = script.unit || "";
  if (reduced) host.classList.add("is-reduced-motion");
  else host.classList.remove("is-reduced-motion");
  clearNode(host);

  const header = document.createElement("div");
  header.className = "ha-header";
  const heading = document.createElement("h2");
  heading.className = "ha-heading";
  heading.id = "history-anim-heading";
  heading.textContent = "🎬 1 分鐘看懂這段歷史";
  const toggle = button("收合", "toggle", "btn ghost ha-toggle");
  toggle.setAttribute("aria-expanded", "true");
  toggle.setAttribute("aria-controls", "history-anim-body");
  header.append(heading, toggle);

  const body = document.createElement("div");
  body.className = "ha-body";
  body.id = "history-anim-body";

  const meta = document.createElement("p");
  meta.className = "ha-meta";
  const era = document.createElement("span");
  era.className = "ha-era";
  const sceneTitle = document.createElement("span");
  sceneTitle.className = "ha-scene-title";
  const sceneCount = document.createElement("span");
  sceneCount.className = "ha-scene-count";
  meta.append(era, sceneTitle, sceneCount);

  const mapHud = document.createElement("div");
  mapHud.className = "ha-map-hud";
  const yearBadge = document.createElement("span");
  yearBadge.className = "ha-html-year";
  const eventBadge = document.createElement("span");
  eventBadge.className = "ha-html-event";
  mapHud.append(yearBadge, eventBadge);

  const stage = document.createElement("div");
  stage.className = "ha-stage";

  const legend = document.createElement("div");
  legend.className = "ha-html-legend";
  legend.setAttribute("aria-label", "圖例");

  const summary = document.createElement("p");
  summary.className = "ha-summary";

  const chips = document.createElement("div");
  chips.className = "ha-keywords";
  chips.setAttribute("aria-label", "會考關鍵詞");

  const progress = document.createElement("div");
  progress.className = "ha-progress";
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", "100");
  const progressBar = document.createElement("div");
  progressBar.className = "ha-progress-bar";
  progress.append(progressBar);

  const timeline = document.createElement("div");
  timeline.className = "ha-timeline";
  timeline.setAttribute("role", "tablist");
  timeline.setAttribute("aria-label", "動畫幕次");
  script.scenes.forEach((scene, index) => {
    const node = document.createElement("button");
    node.type = "button";
    node.className = "ha-node";
    node.dataset.haAction = "jump";
    node.dataset.scene = String(index);
    node.id = `history-anim-tab-${index + 1}`;
    node.setAttribute("role", "tab");
    node.setAttribute("aria-controls", "history-anim-stage");
    node.setAttribute("aria-selected", index === 0 ? "true" : "false");
    node.setAttribute("aria-label", `第 ${index + 1} 幕：${scene.title}`);
    node.textContent = String(index + 1);
    timeline.append(node);
  });
  stage.id = "history-anim-stage";
  stage.setAttribute("role", "tabpanel");

  const controls = document.createElement("div");
  controls.className = "ha-controls";
  const prevBtn = button("上一幕", "prev");
  const playBtn = button("播放", "play", "btn primary");
  const nextBtn = button("下一幕", "next");
  const replayBtn = button("重播", "replay");
  controls.append(prevBtn, playBtn, nextBtn, replayBtn);

  body.append(meta, mapHud, stage, legend, summary, chips, progress, timeline, controls);

  const practice = button("開始練本單元會考真題 ↓", "practice", "btn primary ha-practice");
  host.append(header, body, practice);

  let expanded = options.expanded !== false;
  let lastRenderedSceneIndex = -1;
  let lastRenderedUnitId = "";

  function paintScene(scene, snap) {
    era.textContent = scene.era || "";
    sceneTitle.textContent = scene.title || "";
    sceneCount.textContent = `第 ${snap.sceneIndex + 1} / ${snap.sceneCount} 幕`;
    yearBadge.textContent = scene.hud?.year || scene.era || "";
    eventBadge.textContent = scene.hud?.event || scene.title || "";
    summary.textContent = scene.summary || "";
    clearNode(chips);
    (scene.keywords || []).forEach((word) => {
      const chip = document.createElement("span");
      chip.className = "ha-chip";
      chip.textContent = word;
      chips.append(chip);
    });
    clearNode(legend);
    const legendTitle = document.createElement("span");
    legendTitle.className = "ha-html-legend-title";
    legendTitle.textContent = "圖例";
    legend.append(legendTitle);
    (scene.legend || []).forEach((item) => {
      const row = document.createElement("span");
      row.className = "ha-html-legend-item";
      const dot = document.createElement("span");
      dot.className = `ha-html-legend-dot ${item.swatch || ""}`.trim();
      const text = document.createElement("span");
      text.textContent = item.text || "";
      row.append(dot, text);
      legend.append(row);
    });
    clearNode(stage);
    stage.append(renderSceneSvg(scene));
    lastRenderedSceneIndex = snap.sceneIndex;
    lastRenderedUnitId = script.unit || "";
    stage.setAttribute("aria-labelledby", `history-anim-tab-${snap.sceneIndex + 1}`);
  }

  function paintProgress(snap) {
    const pct = Math.round(snap.overallProgress * 100);
    progressBar.style.width = `${pct}%`;
    progress.setAttribute("aria-valuenow", String(pct));
    prevBtn.disabled = !snap.canPrev;
    nextBtn.disabled = !snap.canNext;
    playBtn.textContent = snap.ended ? "重播" : snap.playing ? "暫停" : "播放";
    [...timeline.children].forEach((node, index) => {
      const current = index === snap.sceneIndex;
      node.classList.toggle("is-current", current);
      node.setAttribute("aria-selected", current ? "true" : "false");
      node.setAttribute("aria-current", current ? "true" : "false");
    });
    host.dataset.scene = String(snap.sceneIndex + 1);
    host.dataset.playing = snap.playing ? "1" : "0";
    host.dataset.ended = snap.ended ? "1" : "0";
  }

  function paint(snap) {
    const scene = script.scenes[snap.sceneIndex] || script.scenes[0];
    const unitId = script.unit || "";
    if (snap.sceneIndex !== lastRenderedSceneIndex || unitId !== lastRenderedUnitId) {
      paintScene(scene, snap);
    }
    paintProgress(snap);
  }

  function setExpanded(next) {
    expanded = next;
    body.hidden = !expanded;
    practice.hidden = !expanded;
    toggle.textContent = expanded ? "收合" : "展開";
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    if (!expanded) controller.pause();
  }

  function scrollToQuestions() {
    if (!questionsEl) return;
    const behavior = prefersReducedMotion() ? "auto" : "smooth";
    if (typeof questionsEl.scrollIntoView === "function") {
      questionsEl.scrollIntoView({ behavior, block: "start" });
    }
    if (!questionsEl.hasAttribute("tabindex")) questionsEl.setAttribute("tabindex", "-1");
    if (typeof questionsEl.focus === "function") questionsEl.focus({ preventScroll: true });
  }

  function onClick(event) {
    const actionNode = event.target.closest("[data-ha-action]");
    if (!actionNode || !host.contains(actionNode)) return;
    const action = actionNode.dataset.haAction;
    if (action === "toggle") setExpanded(!expanded);
    else if (action === "play") {
      const snap = controller.getState();
      if (snap.ended) controller.replay();
      else if (snap.playing) controller.pause();
      else controller.play();
    } else if (action === "prev") controller.prev();
    else if (action === "next") controller.next();
    else if (action === "replay") controller.replay();
    else if (action === "jump") controller.jump(Number(actionNode.dataset.scene));
    else if (action === "practice") scrollToQuestions();
  }

  host.addEventListener("click", onClick);
  const unsubscribe = controller.subscribe(paint);
  setExpanded(true);
  paint(controller.getState());

  activeMount = {
    host,
    controller,
    stage,
    get lastRenderedSceneIndex() {
      return lastRenderedSceneIndex;
    },
    get lastRenderedUnitId() {
      return lastRenderedUnitId;
    },
    destroy() {
      host.removeEventListener("click", onClick);
      unsubscribe();
      controller.destroy();
      clearNode(host);
      host.hidden = true;
      host.dataset.unit = "";
      host.dataset.playing = "0";
      host.dataset.ended = "0";
    },
  };
  return activeMount;
}

function unmount() {
  if (!activeMount) return false;
  activeMount.destroy();
  activeMount = null;
  return true;
}

function getActiveMount() {
  return activeMount;
}

const HistoryAnim = {
  SVG_NS,
  getScript,
  shouldMount,
  prefersReducedMotion,
  createController,
  renderSceneSvg,
  mount,
  unmount,
  getActiveMount,
};

if (typeof window !== "undefined") {
  window.HistoryAnim = HistoryAnim;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = HistoryAnim;
}

export default HistoryAnim;
export {
  createController,
  getScript,
  shouldMount,
  prefersReducedMotion,
  mount,
  unmount,
};
