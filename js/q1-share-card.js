import {
  Q1_MAX_SHIELDS,
  Q1_MIXED_SUBJECTS,
  Q1_SUBJECT_LABELS,
  Q1_TITLE_IDS,
  Q1_TITLE_LABELS,
  isIsoDate,
  sanitizeQ1Store,
} from "./q1-progress.js?v=20261227p";

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;
export const SHARE_CARD_FONT = 'system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif';
export const SHARE_CARD_TITLE = "會考練功房 · 練習戰績卡";
export const SHARE_CARD_DISCLAIMER = "本機練習統計（僅供個人練習參考，非官方會考成績預測） · morrislin1114.github.io/school-math";
export const SHARE_CARD_STARTER = "每天 5 題，累積你的會考好手感！";
export const SHARE_CARD_FALLBACK = "這台裝置目前無法繪製戰績圖卡，請改用支援 Canvas 的瀏覽器。";

const SUBJECT_ORDER = Q1_MIXED_SUBJECTS.slice();
const TITLE_WHITELIST = Q1_TITLE_IDS.slice();
const MAX_STREAK = 100000;
const MAX_COUNT = 1000000;
const PII_KEY_RE = /(name|nick|email|school|account|phone|user|student|parent|address|token|message|nickname)/i;
const QUESTION_KEY_RE = /^(stem|passage|figures|options|question|prompt|citation)$/i;

function clampInt(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  const integer = Math.trunc(number);
  if (!Number.isFinite(integer)) return min;
  return Math.min(max, Math.max(min, integer));
}

function localTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const iso = `${year}-${month}-${day}`;
  return isIsoDate(iso) ? iso : "1970-01-01";
}

function safeDateLabel(todayIso) {
  return isIsoDate(todayIso) ? todayIso : localTodayIso();
}

function sanitizeTitles(raw) {
  const seen = new Set();
  const titles = [];
  for (const id of Array.isArray(raw) ? raw : []) {
    if (typeof id !== "string" || !TITLE_WHITELIST.includes(id) || seen.has(id)) continue;
    const label = Q1_TITLE_LABELS[id];
    if (typeof label !== "string" || !label) continue;
    seen.add(id);
    titles.push({ id, label });
  }
  return titles;
}

function subjectStatusText(attempted, correct, accuracyPct) {
  if (attempted === 0) return "尚待啟程";
  return `答對率 ${accuracyPct}%（${correct}/${attempted} 題）`;
}

function encouragementFor(model) {
  if (model.totalAttempted === 0 && model.streakDays === 0 && model.revengeCleared === 0 && model.unlockedTitles.length === 0) {
    return SHARE_CARD_STARTER;
  }
  if (model.unlockedTitles.some((title) => title.id === "streak_7") || model.bestStreakDays >= 7) {
    return "連勝節奏很穩，繼續把每天 5 題走完！";
  }
  if (model.revengeCleared >= 5) {
    return "錯題復仇累積起來了，弱點正在變成實力！";
  }
  if (model.revengeCleared >= 1) {
    return "復仇成功！每一次訂正都讓會考手感更穩。";
  }
  if (model.subjects.every((row) => row.attempted > 0)) {
    return "五科都已啟程，保持每天一點點的練習！";
  }
  if (model.streakDays >= 1) {
    return "打卡成功！明天再來 5 題，手感會更熟。";
  }
  return "每一次練習都在累積你的會考好手感！";
}

export function shareCardFileName(dateLabel) {
  return `school-math-card-${safeDateLabel(dateLabel)}.png`;
}

export function shareCardModelHasForbiddenFields(model) {
  if (!model || typeof model !== "object") return true;
  const allowed = new Set([
    "dateLabel",
    "title",
    "streakDays",
    "bestStreakDays",
    "shields",
    "revengeCleared",
    "totalAttempted",
    "totalCorrect",
    "subjects",
    "unlockedTitles",
    "encouragement",
    "disclaimer",
  ]);
  for (const key of Object.keys(model)) {
    if (!allowed.has(key) || PII_KEY_RE.test(key) || QUESTION_KEY_RE.test(key)) return true;
  }
  const text = JSON.stringify(model);
  if (/"stem"|"passage"|"figures"|"options"|"nickname"|"email"|"school"|"message"/.test(text)) return true;
  for (const row of Array.isArray(model.subjects) ? model.subjects : []) {
    if (!row || typeof row !== "object") return true;
    for (const key of Object.keys(row)) {
      if (!["key", "label", "attempted", "correct", "accuracyPct", "statusText"].includes(key)) return true;
      if (PII_KEY_RE.test(key) || QUESTION_KEY_RE.test(key)) return true;
    }
  }
  for (const title of Array.isArray(model.unlockedTitles) ? model.unlockedTitles : []) {
    if (!title || typeof title !== "object") return true;
    if (!TITLE_WHITELIST.includes(title.id) || title.label !== Q1_TITLE_LABELS[title.id]) return true;
  }
  return false;
}

export function buildShareCardModel(store, todayIso) {
  const clean = sanitizeQ1Store(store);
  const subjects = SUBJECT_ORDER.map((key) => {
    const stats = clean.subjectStats?.[key] || { attempted: 0, correct: 0 };
    const attempted = clampInt(stats.attempted, 0, MAX_COUNT);
    const correct = Math.min(attempted, clampInt(stats.correct, 0, MAX_COUNT));
    const accuracyPct = attempted === 0 ? null : Math.round((correct / attempted) * 100);
    return {
      key,
      label: Q1_SUBJECT_LABELS[key],
      attempted,
      correct,
      accuracyPct,
      statusText: subjectStatusText(attempted, correct, accuracyPct),
    };
  });
  const totalAttempted = subjects.reduce((sum, row) => sum + row.attempted, 0);
  const totalCorrect = subjects.reduce((sum, row) => sum + row.correct, 0);
  const model = {
    dateLabel: safeDateLabel(todayIso),
    title: SHARE_CARD_TITLE,
    streakDays: clampInt(clean.streak, 0, MAX_STREAK),
    bestStreakDays: clampInt(clean.bestStreak, 0, MAX_STREAK),
    shields: clampInt(clean.shields, 0, Q1_MAX_SHIELDS),
    revengeCleared: clampInt(clean.revengeCleared, 0, MAX_COUNT),
    totalAttempted: clampInt(totalAttempted, 0, MAX_COUNT * SUBJECT_ORDER.length),
    totalCorrect: clampInt(totalCorrect, 0, MAX_COUNT * SUBJECT_ORDER.length),
    subjects,
    unlockedTitles: sanitizeTitles(clean.unlockedTitles),
    encouragement: "",
    disclaimer: SHARE_CARD_DISCLAIMER,
  };
  model.encouragement = encouragementFor(model);
  return model;
}

function font(weight, size) {
  return `${weight} ${size}px ${SHARE_CARD_FONT}`;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, fill) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const source = String(text || "");
  const chars = [...source];
  const lines = [];
  let current = "";
  for (const ch of chars) {
    const next = current + ch;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = ch;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function drawCenteredLines(ctx, lines, x, y, lineHeight) {
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });
}

function drawSparkle(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.18, -size * 0.18, size, 0);
  ctx.quadraticCurveTo(size * 0.18, size * 0.18, 0, size);
  ctx.quadraticCurveTo(-size * 0.18, size * 0.18, -size, 0);
  ctx.quadraticCurveTo(-size * 0.18, -size * 0.18, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFlame(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#e07a3d";
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.bezierCurveTo(-16, 10, -14, -6, -2, -22);
  ctx.bezierCurveTo(2, -10, 16, -8, 12, 8);
  ctx.bezierCurveTo(10, 18, 6, 22, 0, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f6d27a";
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.bezierCurveTo(-7, 8, -6, -2, 0, -10);
  ctx.bezierCurveTo(6, -2, 7, 8, 0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShield(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#2f6f8f";
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(18, -14);
  ctx.lineTo(16, 6);
  ctx.quadraticCurveTo(0, 24, 0, 24);
  ctx.quadraticCurveTo(0, 24, -16, 6);
  ctx.lineTo(-18, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d7eef6";
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(10, -9);
  ctx.lineTo(9, 4);
  ctx.quadraticCurveTo(0, 14, 0, 14);
  ctx.quadraticCurveTo(0, 14, -9, 4);
  ctx.lineTo(-10, -9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSword(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-Math.PI / 5);
  ctx.fillStyle = "#c9d3dc";
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(5, -16);
  ctx.lineTo(5, 8);
  ctx.lineTo(-5, 8);
  ctx.lineTo(-5, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8d2f24";
  ctx.fillRect(-12, 8, 24, 5);
  ctx.fillStyle = "#6e3b12";
  ctx.fillRect(-3, 13, 6, 12);
  ctx.restore();
}

function drawStar(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const inner = angle + Math.PI / 5;
    const ox = Math.cos(angle) * radius;
    const oy = Math.sin(angle) * radius;
    const ix = Math.cos(inner) * radius * 0.45;
    const iy = Math.sin(inner) * radius * 0.45;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBadge(ctx, x, y, w, h, label) {
  fillRoundRect(ctx, x, y, w, h, 18, "#fff7ea");
  ctx.strokeStyle = "#e2c49a";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  drawStar(ctx, x + 28, y + h / 2, 12, "#d0892b");
  ctx.fillStyle = "#3b2d22";
  ctx.font = font(700, 26);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const lines = wrapText(ctx, label, w - 56);
  ctx.fillText(lines[0], x + 48, y + h / 2);
}

function drawBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, SHARE_CARD_HEIGHT);
  gradient.addColorStop(0, "#f8e7c9");
  gradient.addColorStop(0.45, "#f3d7b0");
  gradient.addColorStop(1, "#e8c396");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

  ctx.fillStyle = "rgba(255, 250, 243, 0.28)";
  ctx.beginPath();
  ctx.arc(120, 90, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(980, 1240, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(156, 59, 46, 0.08)";
  ctx.beginPath();
  ctx.arc(980, 160, 140, 0, Math.PI * 2);
  ctx.fill();

  const sparkles = [
    [86, 210, 10], [990, 250, 12], [70, 1180, 9], [1010, 1080, 11],
    [160, 70, 7], [920, 80, 8], [540, 48, 6], [200, 1280, 7],
  ];
  for (const [x, y, size] of sparkles) {
    drawSparkle(ctx, x, y, size, "rgba(255, 252, 246, 0.85)");
  }
}

function drawHeader(ctx, model) {
  fillRoundRect(ctx, 48, 48, 984, 168, 28, "rgba(255, 250, 243, 0.92)");
  ctx.fillStyle = "#9c3b2e";
  ctx.font = font(700, 42);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const titleLines = wrapText(ctx, model.title, 900);
  drawCenteredLines(ctx, titleLines.slice(0, 2), 540, titleLines.length > 1 ? 96 : 108, 48);
  ctx.fillStyle = "#5c5146";
  ctx.font = font(600, 28);
  ctx.fillText(model.dateLabel, 540, 168);
}

function drawStatCard(ctx, x, y, w, h, icon, heading, value, footnote) {
  fillRoundRect(ctx, x, y, w, h, 24, "rgba(255, 250, 243, 0.94)");
  icon(ctx, x + w / 2, y + 42, 1);
  ctx.fillStyle = "#5c5146";
  ctx.font = font(600, 22);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(heading, x + w / 2, y + 86);
  ctx.fillStyle = "#1d1914";
  ctx.font = font(800, 40);
  ctx.fillText(value, x + w / 2, y + 132);
  if (footnote) {
    ctx.fillStyle = "#6b5d50";
    ctx.font = font(500, 20);
    ctx.fillText(footnote, x + w / 2, y + 168);
  }
}

function drawStats(ctx, model) {
  const y = 240;
  const h = 196;
  const gap = 18;
  const w = (984 - gap * 2) / 3;
  drawStatCard(ctx, 48, y, w, h, drawFlame, "連續打卡天數", `${model.streakDays} 天`, `最佳連勝 ${model.bestStreakDays} 天`);
  drawStatCard(ctx, 48 + w + gap, y, w, h, drawShield, "段考連勝盾", `×${model.shields}`, "最多 3 張");
  drawStatCard(ctx, 48 + (w + gap) * 2, y, w, h, drawSword, "錯題復仇成功", `${model.revengeCleared} 題`, "本機累計");
}

function drawSubjects(ctx, model) {
  fillRoundRect(ctx, 48, 460, 984, 430, 28, "rgba(255, 250, 243, 0.94)");
  ctx.fillStyle = "#1d1914";
  ctx.font = font(700, 30);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("五科練習進度", 80, 500);

  model.subjects.forEach((row, index) => {
    const top = 536 + index * 68;
    ctx.fillStyle = "#3b2d22";
    ctx.font = font(700, 26);
    ctx.textAlign = "left";
    ctx.fillText(row.label, 80, top + 16);
    ctx.fillStyle = row.attempted === 0 ? "#7a6b5c" : "#1e4d3d";
    ctx.font = font(600, 22);
    ctx.textAlign = "right";
    const statusLines = wrapText(ctx, row.statusText, 520);
    ctx.fillText(statusLines[0], 1000, top + 16);

    const barX = 80;
    const barY = top + 34;
    const barW = 920;
    const barH = 16;
    fillRoundRect(ctx, barX, barY, barW, barH, 8, "#eadfce");
    if (row.attempted === 0) {
      fillRoundRect(ctx, barX, barY, barW, barH, 8, "#e4d7c4");
    } else {
      const fillW = Math.max(16, Math.round((barW * (row.accuracyPct || 0)) / 100));
      fillRoundRect(ctx, barX, barY, Math.min(barW, fillW), barH, 8, "#2f7a5d");
    }
  });
}

function drawTitles(ctx, model) {
  fillRoundRect(ctx, 48, 914, 984, 286, 28, "rgba(255, 250, 243, 0.94)");
  ctx.fillStyle = "#1d1914";
  ctx.font = font(700, 30);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("預設趣味稱號", 80, 954);

  if (!model.unlockedTitles.length) {
    fillRoundRect(ctx, 80, 986, 920, 96, 20, "#f4e6cf");
    ctx.fillStyle = "#6e3b12";
    ctx.font = font(700, 28);
    ctx.textAlign = "center";
    const lines = wrapText(ctx, model.encouragement || SHARE_CARD_STARTER, 860);
    drawCenteredLines(ctx, lines.slice(0, 2), 540, lines.length > 1 ? 1018 : 1034, 34);
    ctx.fillStyle = "#5c5146";
    ctx.font = font(500, 22);
    ctx.fillText("完成快刷與錯題復仇後，就會解鎖預設稱號。", 540, 1124);
    return;
  }

  const badges = model.unlockedTitles.slice(0, 5);
  badges.forEach((title, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 80 + col * 460;
    const y = 980 + row * 56;
    drawBadge(ctx, x, y, 440, 48, title.label);
  });
  ctx.fillStyle = "#5c5146";
  ctx.font = font(500, 22);
  ctx.textAlign = "center";
  const cheer = wrapText(ctx, model.encouragement, 900);
  ctx.fillText(cheer[0], 540, 1168);
}

function drawDisclaimer(ctx, model) {
  ctx.fillStyle = "#5c5146";
  ctx.font = font(500, 20);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = wrapText(ctx, model.disclaimer, 960);
  const startY = lines.length > 1 ? 1228 : 1248;
  drawCenteredLines(ctx, lines.slice(0, 3), 540, startY, 26);
}

function safeModel(model) {
  if (model && typeof model === "object" && Array.isArray(model.subjects) && model.subjects.length === 5) {
    return model;
  }
  return buildShareCardModel(null, model?.dateLabel);
}

export function renderShareCardCanvas(canvas, model) {
  if (!canvas || typeof canvas.getContext !== "function") {
    return { ok: false, reason: SHARE_CARD_FALLBACK };
  }
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  let ctx = null;
  try {
    ctx = canvas.getContext("2d");
  } catch {
    ctx = null;
  }
  if (!ctx) return { ok: false, reason: SHARE_CARD_FALLBACK };

  const card = safeModel(model);
  ctx.save();
  ctx.clearRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);
  drawBackground(ctx);
  drawHeader(ctx, card);
  drawStats(ctx, card);
  drawSubjects(ctx, card);
  drawTitles(ctx, card);
  drawDisclaimer(ctx, card);
  ctx.restore();
  return { ok: true, reason: "" };
}

const Q1ShareCard = {
  SHARE_CARD_WIDTH,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_FONT,
  SHARE_CARD_TITLE,
  SHARE_CARD_DISCLAIMER,
  SHARE_CARD_STARTER,
  SHARE_CARD_FALLBACK,
  buildShareCardModel,
  renderShareCardCanvas,
  shareCardFileName,
  shareCardModelHasForbiddenFields,
};

if (typeof window !== "undefined") {
  window.Q1ShareCard = Q1ShareCard;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Q1ShareCard;
}

export default Q1ShareCard;
