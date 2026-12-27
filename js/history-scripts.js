// Original junior-high history animation scripts, keyed by social-studies unit id.
// Taiwan units live in history-scripts-tw.js; China units live in history-scripts-cn.js;
// world-history units live in history-scripts-world.js; civics units live in civics-scripts.js.

import { TW_HISTORY_SCRIPTS } from "./history-scripts-tw.js?v=20261227q";
import { CN_HISTORY_SCRIPTS } from "./history-scripts-cn.js?v=20261227q";
import { WORLD_HISTORY_SCRIPTS } from "./history-scripts-world.js?v=20261227q";
import { CIVICS_SCRIPTS } from "./civics-scripts.js?v=20261227q";

const HISTORY_SCRIPTS = {
  ...TW_HISTORY_SCRIPTS,
  ...CN_HISTORY_SCRIPTS,
  ...WORLD_HISTORY_SCRIPTS,
  ...CIVICS_SCRIPTS,
};

function sceneNarrationText(scene) {
  const spoken = scene && typeof scene.narration === "string" ? scene.narration.trim() : "";
  if (spoken) return spoken;
  const title = scene && scene.title ? String(scene.title).trim() : "";
  const caption = scene && scene.caption != null && String(scene.caption).trim()
    ? String(scene.caption).trim()
    : (scene && scene.summary ? String(scene.summary).trim() : "");
  if (title && caption) return `${title}。${caption}`;
  return title || caption;
}

function getScript(unitId) {
  if (!unitId || typeof unitId !== "string") return null;
  if (!Object.hasOwn(HISTORY_SCRIPTS, unitId)) return null;
  return HISTORY_SCRIPTS[unitId] || null;
}

function hasHistoryScript(unitId) {
  return Boolean(getScript(unitId));
}

function getHistoryScript(unitId) {
  return getScript(unitId);
}

function listScriptUnits() {
  return Object.keys(HISTORY_SCRIPTS);
}

function totalDurationSec(script) {
  if (!script || !Array.isArray(script.scenes)) return 0;
  return script.scenes.reduce((sum, scene) => sum + (Number(scene.durationSec) || 0), 0);
}

const HistoryScripts = {
  HISTORY_SCRIPTS,
  getScript,
  getHistoryScript,
  hasHistoryScript,
  listScriptUnits,
  totalDurationSec,
  sceneNarrationText,
};

if (typeof window !== "undefined") {
  window.HistoryScripts = HistoryScripts;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = HistoryScripts;
}

export default HistoryScripts;
export {
  HISTORY_SCRIPTS,
  getScript,
  getHistoryScript,
  hasHistoryScript,
  listScriptUnits,
  totalDurationSec,
  sceneNarrationText,
};
