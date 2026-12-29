/* ui.js — 马克思主义基本原理 · 2026 题库复习
 * 纯静态界面层。状态全部经由 window.Store / SRS / Engine / Stats 访问。
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* 基础数据与常量                                                      */
  /* ------------------------------------------------------------------ */

  var QB = window.QB || {};
  var META = QB.meta || {};
  var CHAPTERS = META.chapters || [];
  var QUESTIONS = QB.questions || [];
  var QMAP = {};
  QUESTIONS.forEach(function (q) { QMAP[q.id] = q; });

  var DAY = 86400000;
  var TYPE_LABEL = { single: "单项选择", multiple: "多项选择", judge: "判断" };
  var TYPE_SHORT = { single: "单选", multiple: "多选", judge: "判断" };
  var DIFFICULTY = {
    1: { label: "易", cls: "easy" },
    2: { label: "中", cls: "mid" },
    3: { label: "难", cls: "hard" }
  };
  var TYPE_COUNTS = { single: 0, multiple: 0, judge: 0 };
  QUESTIONS.forEach(function (q) {
    if (TYPE_COUNTS[q.type] !== undefined) TYPE_COUNTS[q.type]++;
  });
  var CHAPTER_INDEX = {};
  CHAPTERS.forEach(function (c, i) { CHAPTER_INDEX[c.key] = i; });

  var ICONS = {
    home: '<path d="M3 10.8 12 3l9 7.8"/><path d="M5.5 9.6V21h13V9.6"/><path d="M9.8 21v-6.2h4.4V21"/>',
    practice: '<rect x="5" y="3" width="14" height="18" rx="2.2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4.2"/>',
    wrong: '<path d="M5 4.5A1.8 1.8 0 0 1 6.8 2.7H19v18.6H6.8A1.8 1.8 0 0 1 5 19.5z"/><path d="M5 17.4h14"/><path d="M8.6 6h7"/>',
    memorize: '<rect x="7" y="7" width="13.5" height="13.5" rx="2.4"/><path d="M4 16.5V5.4A1.4 1.4 0 0 1 5.4 4H16"/>',
    stats: '<path d="M4 20V11"/><path d="M10 20V5"/><path d="M16 20v-6"/><path d="M22 20H2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34h-.04a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.55h-.04a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87v-.04a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.1v-.04a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.04a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55h.04a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.04a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    flame: '<path d="M12 22c3.9 0 7-2.8 7-6.6 0-3.2-2-5.4-3.5-7.1C14.2 6.8 13 5.4 13 3c-2.8 1.7-4.2 3.9-4.2 6.2 0 .9.2 1.7.6 2.4-.9-.4-1.6-1.1-2-2.1C6.2 11 5 13 5 15.4 5 19.2 8.1 22 12 22z"/><path d="M12 22c-1.7 0-3-1.2-3-2.8 0-1.3.9-2.3 1.8-3.2.6-.7 1.2-1.4 1.2-2.4 1.4.9 3 2.6 3 5.1 0 1.9-1.2 3.3-3 3.3z"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    arrowRight: '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H5"/><path d="m11 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
    sparkles: '<path d="m12 3 1.7 4.6L18 9.3l-4.3 1.7L12 15.6l-1.7-4.6L6 9.3l4.3-1.7z"/><path d="m18.5 15.5.8 2.5 2.5.8-2.5.8-.8 2.5-.8-2.5-2.5-.8 2.5-.8z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.4-3.4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 21h16"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 15h10l1-15"/><path d="M10 10v7M14 10v7"/>',
    check: '<path d="m5 12.5 4.2 4L19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
    dot: '<circle cx="12" cy="12" r="2"/>'
  };

  function ico(name, extra) {
    return '<svg class="ico' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.dot) + "</svg>";
  }

  /* ------------------------------------------------------------------ */
  /* 通用工具                                                            */
  /* ------------------------------------------------------------------ */

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function num(v) { return Number(v) || 0; }
  function pct(a, b) { return b > 0 ? Math.round((a / b) * 100) : 0; }
  function pad2(v) { return (v < 10 ? "0" : "") + v; }
  function qno(id) { return String(id).padStart(4, "0"); }

  function chapterMeta(key) {
    for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].key === key) return CHAPTERS[i];
    return { key: key || "未分类", short: key || "未分类", title: "", code: "" };
  }
  function chapterShort(key) { return chapterMeta(key).short; }

  function typeLabel(type) { return TYPE_LABEL[type] || "题目"; }
  function typeShort(type) { return TYPE_SHORT[type] || "题"; }
  function diffOf(q) { return DIFFICULTY[q.difficulty] || DIFFICULTY[2]; }

  function answerText(q) {
    if (q.type === "judge") {
      return (q.answer === "是" || q.answer === "正确" || q.answer === "T" || q.answer === true) ? "正确" : "错误";
    }
    return String(q.answer || "").split("").join("、");
  }

  function relTime(ts) {
    if (!ts) return "尚未作答";
    var diff = Date.now() - ts;
    if (diff < 45000) return "刚刚";
    if (diff < 3600000) return Math.floor(diff / 60000) + " 分钟前";
    if (diff < DAY) return Math.floor(diff / 3600000) + " 小时前";
    if (diff < 30 * DAY) return Math.floor(diff / DAY) + " 天前";
    var d = new Date(ts);
    return (d.getMonth() + 1) + "月" + d.getDate() + "日";
  }

  function startOfDay(ts) {
    var d = new Date(ts || Date.now());
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function dateKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function fmtMD(ts) {
    var d = new Date(ts);
    return pad2(d.getMonth() + 1) + "/" + pad2(d.getDate());
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function daysUntil(dateStr) {
    if (!dateStr) return null;
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return null;
    var target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(target.getTime())) return null;
    target.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - startOfDay()) / DAY);
  }
  function fmtDuration(ms) {
    var sec = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    if (h > 0) return h + ":" + pad2(m) + ":" + pad2(s);
    return pad2(m) + ":" + pad2(s);
  }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function copyObj(obj) { return JSON.parse(JSON.stringify(obj || null)); }

  /* ------------------------------------------------------------------ */
  /* 核心模块读取                                                        */
  /* ------------------------------------------------------------------ */

  function stateRecords() {
    var st = window.Store && Store.state;
    return (st && st.records) || {};
  }
  function hasDailyState() {
    var st = window.Store && Store.state;
    return !!(st && st.daily && typeof st.daily === "object");
  }
  function statsArg() {
    return hasDailyState() ? Store.state : stateRecords();
  }
  function favIds() {
    var st = window.Store && Store.state;
    return (st && Array.isArray(st.fav)) ? st.fav : [];
  }
  function settings() {
    var st = window.Store && Store.state;
    if (!st) st = window.Store.load();
    if (!st.settings) st.settings = {};
    return st.settings;
  }
  function ensureState() {
    var st = window.Store && Store.state;
    if (!st) st = Store.load();
    if (!st.records) st.records = {};
    if (!Array.isArray(st.fav)) st.fav = [];
    if (!st.settings) st.settings = {};
    if (st.settings.theme == null) st.settings.theme = "dark";
    if (st.settings.fontScale == null) st.settings.fontScale = 1;
    if (st.settings.examDate === undefined) st.settings.examDate = null;
    return st;
  }
  function saveSafe() {
    try { Store.save(); } catch (e) { /* 存储失败不应阻塞界面 */ }
  }

  function resolvedTheme() {
    var choice = settings().theme || "dark";
    if (choice === "system") {
      try {
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      } catch (e) { return "dark"; }
    }
    return choice === "light" ? "light" : "dark";
  }

  function applyShell() {
    var theme = resolvedTheme();
    document.documentElement.setAttribute("data-theme", theme);
    var fs = Number(settings().fontScale) || 1;
    document.documentElement.setAttribute("data-fs", fs < 0.98 ? "small" : fs > 1.02 ? "large" : "normal");
  }

  function isWrongRec(r) {
    return !!r && num(r.wrong) > 0 && num(r.streak) < 2;
  }
  function wrongQuestions() {
    return QUESTIONS.filter(function (q) { return isWrongRec(Store.rec(q.id)); });
  }
  function memorizedCount() {
    var recs = stateRecords();
    var count = 0;
    Object.keys(recs).forEach(function (k) {
      if (recs[k] && recs[k].mem === 1) count++;
    });
    return count;
  }
  function dueCountSafe() {
    var recs = stateRecords();
    try { return num(SRS.dueCount(recs)); } catch (e) {
      var n = 0;
      Object.keys(recs).forEach(function (k) { if (SRS.isDue(recs[k])) n++; });
      return n;
    }
  }
  function overallSafe() {
    var recs = stateRecords();
    var o = null;
    try { o = Stats.overall(recs, QUESTIONS); } catch (e) { o = null; }
    var done = 0, right = 0, wrong = 0, mastered = 0;
    Object.keys(recs).forEach(function (k) {
      var r = recs[k];
      if (!r) return;
      done++;
      if (r.last === 1) right++; else wrong++;
      if (num(r.streak) >= 2) mastered++;
    });
    if (!o || typeof o.done !== "number") {
      o = { done: done, total: QUESTIONS.length, right: right, wrong: wrong, mastered: mastered, accuracy: pct(right, done) };
    } else {
      o.done = num(o.done); o.total = num(o.total) || QUESTIONS.length;
      o.right = num(o.right); o.wrong = num(o.wrong); o.mastered = num(o.mastered);
      o.accuracy = typeof o.accuracy === "number" ? o.accuracy : pct(o.right, o.done);
    }
    return o;
  }
  function chapterRowsSafe() {
    var recs = stateRecords();
    var raw = null;
    try { raw = Stats.byChapter(QUESTIONS, recs); } catch (e) { raw = null; }
    var map = {};
    if (Array.isArray(raw)) raw.forEach(function (r) { if (r && r.ch) map[r.ch] = r; });
    return CHAPTERS.map(function (meta) {
      var r = map[meta.key];
      if (!r) {
        return { ch: meta.key, short: meta.short, title: meta.title, total: meta.counts ? meta.counts.all : 0, done: 0, right: 0, wrong: 0, accuracy: 0 };
      }
      return {
        ch: r.ch, short: r.short || meta.short, title: r.title || meta.title,
        total: num(r.total), done: num(r.done), right: num(r.right), wrong: num(r.wrong),
        accuracy: typeof r.accuracy === "number" ? r.accuracy : pct(num(r.right), num(r.done))
      };
    });
  }
  function weakestChapter(rows) {
    var api = null;
    try { api = Stats.weakest(rows); } catch (e) { api = null; }
    if (api && api.ch) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].ch === api.ch) {
          var merged = copyObj(rows[i]);
          if (typeof api.accuracy === "number") merged.accuracy = api.accuracy;
          return merged;
        }
      }
    }
    var candidates = rows.filter(function (r) { return r.done >= 3; });
    if (!candidates.length) return null;
    var best = candidates[0];
    candidates.forEach(function (r) { if (r.accuracy < best.accuracy) best = r; });
    return best;
  }

  function deriveLast14() {
    var recs = stateRecords();
    var counts = {};
    Object.keys(recs).forEach(function (k) {
      var r = recs[k];
      if (r && r.ts) {
        var key = dateKey(r.ts);
        counts[key] = (counts[key] || 0) + 1;
      }
    });
    var out = [];
    var base = startOfDay();
    for (var i = 13; i >= 0; i--) {
      var ts = base - i * DAY;
      var d = new Date(ts);
      out.push({ date: fmtMD(d.getTime()), count: counts[dateKey(d.getTime())] || 0, ts: d.getTime() });
    }
    return out;
  }
  function last14Safe() {
    var derived = deriveLast14();
    var api = null;
    try { api = Stats.last14(statsArg(), Date.now()); } catch (e) { api = null; }
    var usable = Array.isArray(api) && api.length === 14 && !api.some(function (x) {
      return !x || !x.date || x.date === "—";
    });
    if (usable) {
      return api.map(function (x, i) {
        return { date: x.date, count: num(x.count), ts: x.ts || derived[i].ts };
      });
    }
    return derived;
  }
  function todayCountSafe() {
    if (hasDailyState()) {
      try { return num(Stats.todayCount(Store.state, Date.now())); } catch (e) { /* 回退 */ }
    }
    var key = dateKey(Date.now());
    var derived = 0;
    var recs = stateRecords();
    Object.keys(recs).forEach(function (k) {
      var r = recs[k];
      if (r && r.ts && dateKey(r.ts) === key) derived++;
    });
    return derived;
  }
  function streakSafe() {
    if (hasDailyState()) {
      try { return num(Stats.streakDays(Store.state, Date.now())); } catch (e) { /* 回退 */ }
    }
    var recs = stateRecords();
    var keys = Object.keys(recs);
    if (!keys.length) return 0;
    var days = {};
    keys.forEach(function (k) {
      var r = recs[k];
      if (r && r.ts) days[dateKey(r.ts)] = true;
    });
    var cursor = startOfDay();
    if (!days[dateKey(cursor)]) cursor -= DAY;
    var derived = 0;
    while (days[dateKey(cursor)]) {
      derived++;
      cursor -= DAY;
    }
    return derived;
  }

  /* ------------------------------------------------------------------ */
  /* 组卷 / 筛选                                                         */
  /* ------------------------------------------------------------------ */

  function defaultCfg(scope) {
    return { type: "all", chapter: "all", diff: "all", scope: scope || "all", order: "seq", size: 20 };
  }

  function filterConds(cfg) {
    return {
      types: cfg.type === "all" ? [] : [cfg.type],
      chapters: cfg.chapter === "all" ? [] : [cfg.chapter],
      difficulty: cfg.diff === "all" ? [] : [Number(cfg.diff)]
    };
  }

  function scopeMatch(q, scope) {
    var r = Store.rec(q.id);
    switch (scope) {
      case "unseen": return !r || (num(r.right) + num(r.wrong) === 0);
      case "wrong": return isWrongRec(r);
      case "fav": return Store.isFav(q.id);
      case "due": return SRS.isDue(r);
      case "unmemorized": return !r || !r.mem;
      default: return true;
    }
  }

  function matchingPool(cfg) {
    var cond = filterConds(cfg);
    var base = [];
    try {
      base = Engine.buildSession({
        filter: { types: cond.types, chapters: cond.chapters, difficulty: cond.difficulty, scope: "all" },
        order: "seq",
        size: 0
      }).list || [];
    } catch (e) {
      base = QUESTIONS.filter(function (q) {
        var c = filterConds(cfg);
        if (c.types.length && c.types.indexOf(q.type) < 0) return false;
        if (c.chapters.length && c.chapters.indexOf(q.ch) < 0) return false;
        if (c.difficulty.length && c.difficulty.indexOf(q.difficulty) < 0) return false;
        return true;
      });
    }
    var list = base.filter(function (q) { return scopeMatch(q, cfg.scope); });
    if (cfg.order === "random") shuffle(list);
    return list;
  }

  function sessionList(cfg) {
    var list = matchingPool(cfg);
    return cfg.size > 0 ? list.slice(0, cfg.size) : list;
  }

  function cfgSubtitle(cfg) {
    var t = cfg.type === "all" ? "混合题型" : typeLabel(cfg.type);
    var ch = cfg.chapter === "all" ? "全部章节" : cfg.chapter;
    return t + " · " + ch;
  }

  /* ------------------------------------------------------------------ */
  /* 片段组件                                                            */
  /* ------------------------------------------------------------------ */

  function pageHead(eyebrow, title, desc, actions) {
    return '<header class="page-head">' +
      '<div class="page-head-main">' +
      '<div class="eyebrow">' + eyebrow + '</div>' +
      '<h1>' + title + '</h1>' +
      (desc ? '<p>' + desc + '</p>' : '') +
      '</div>' +
      (actions ? '<div class="page-actions">' + actions + '</div>' : '') +
      '</header>';
  }

  function chaptersPill() {
    return '<span class="meta-pill">' + CHAPTERS.length + ' 个章节</span>';
  }

  function streakPill(n) {
    return '<span class="meta-pill streak-pill">' + ico("flame") + '连续 ' + n + ' 天</span>';
  }

  function chapterSelect(cfg, target) {
    var opts = '<option value="all"' + (cfg.chapter === "all" ? " selected" : "") + '>全部章节</option>';
    CHAPTERS.forEach(function (c) {
      opts += '<option value="' + esc(c.key) + '"' + (cfg.chapter === c.key ? " selected" : "") + '>' +
        esc(c.key) + " · " + esc(c.title) + '</option>';
    });
    return '<div class="select-wrap"><select class="select" id="' + target + '-chapter" aria-label="选择章节">' +
      opts + '</select>' + ico("chevronDown", "select-arrow") + '</div>';
  }

  function typePills(cfg, target) {
    var html = '<button type="button" class="pill' + (cfg.type === "all" ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="type" data-value="all">全部 <span class="pill-count">' + QUESTIONS.length + '</span></button>';
    ["single", "multiple", "judge"].forEach(function (t) {
      html += '<button type="button" class="pill' + (cfg.type === t ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="type" data-value="' + t + '">' +
        typeShort(t) + ' <span class="pill-count">' + TYPE_COUNTS[t] + '</span></button>';
    });
    return html;
  }

  function diffPills(cfg, target) {
    var html = '<button type="button" class="pill' + (cfg.diff === "all" ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="diff" data-value="all">全部 <span class="pill-count">' + QUESTIONS.length + '</span></button>';
    [1, 2, 3].forEach(function (d) {
      var count = 0;
      QUESTIONS.forEach(function (q) { if (q.difficulty === d) count++; });
      html += '<button type="button" class="pill' + (String(cfg.diff) === String(d) ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="diff" data-value="' + d + '">' +
        DIFFICULTY[d].label + ' <span class="pill-count">' + count + '</span></button>';
    });
    return html;
  }

  function scopeTiles(cfg, target, mode) {
    var scopes = mode === "memorize" ? [
      { v: "all", t: "全部题目", s: "从头过一遍" },
      { v: "unmemorized", t: "未背过", s: "还没背熟" },
      { v: "due", t: "今日到期", s: "到复习时间" },
      { v: "wrong", t: "错题本", s: "重点消化" },
      { v: "fav", t: "收藏", s: "自标重点" }
    ] : [
      { v: "all", t: "全部题目", s: "题库全部" },
      { v: "unseen", t: "未刷过", s: "从未作答" },
      { v: "wrong", t: "错题", s: "错题本中" },
      { v: "fav", t: "收藏", s: "已标重点" },
      { v: "due", t: "今日到期", s: "到复习时间" }
    ];
    return scopes.map(function (s) {
      return '<button type="button" class="scope-tile' + (cfg.scope === s.v ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="scope" data-value="' + s.v + '">' +
        '<span class="scope-title">' + s.t + '</span><span class="scope-sub">' + s.s + '</span></button>';
    }).join("");
  }

  function orderPills(cfg, target) {
    return '<button type="button" class="pill' + (cfg.order === "seq" ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="order" data-value="seq">顺序</button>' +
      '<button type="button" class="pill' + (cfg.order === "random" ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="order" data-value="random">随机</button>';
  }

  function sizePills(cfg, target) {
    var out = "";
    [10, 20, 30, 50].forEach(function (n) {
      out += '<button type="button" class="pill' + (cfg.size === n ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="size" data-value="' + n + '">' + n + '</button>';
    });
    out += '<button type="button" class="pill' + (cfg.size === 0 ? " active" : "") + '" data-action="cfg-pill" data-target="' + target + '" data-group="size" data-value="all">全部</button>';
    return out;
  }

  function statCard(opts) {
    var glow = opts.glow === false ? "" : " glow glow-" + (opts.tone || "rose");
    return '<section class="card stat-card' + glow + '">' +
      '<span class="icon-tile ' + (opts.tone || "rose") + '">' + ico(opts.icon) + '</span>' +
      '<div class="stat-num' + (opts.small ? " sm" : "") + '">' + opts.value + '</div>' +
      '<div class="stat-label">' + opts.label + '</div>' +
      (opts.foot ? '<div class="stat-foot">' + opts.foot + '</div>' : '') +
      '</section>';
  }

  function chartHTML(data) {
    var max = 1;
    data.forEach(function (d) { if (d.count > max) max = d.count; });
    var cols = data.map(function (d, i) {
      var isToday = i === data.length - 1;
      var h = d.count > 0 ? Math.max(6, Math.round((d.count / max) * 100)) : 0;
      return '<div class="chart-col' + (isToday ? " is-today" : "") + '" title="' + esc(d.date) + " · " + d.count + ' 题">' +
        '<div class="chart-track"><span class="chart-fill' + (isToday ? " is-today" : "") + '" style="height:' + h + '%"></span></div>' +
        '<span class="chart-date' + (isToday ? " is-today" : "") + '">' + esc(d.date) + '</span>' +
        '</div>';
    }).join("");
    return '<div class="chart" role="img" aria-label="最近 14 天练习量柱状图">' + cols + '</div>';
  }

  function emptyState(icon, title, desc, action) {
    return '<div class="empty-state">' +
      '<span class="empty-icon">' + ico(icon) + '</span>' +
      '<h3>' + title + '</h3>' +
      '<p>' + desc + '</p>' +
      (action ? '<div class="empty-action">' + action + '</div>' : '') +
      '</div>';
  }

  function kbd(text) { return '<kbd>' + esc(text) + '</kbd>'; }

  /* ------------------------------------------------------------------ */
  /* 首页                                                                */
  /* ------------------------------------------------------------------ */

  function examBarHTML() {
    var examDate = settings().examDate;
    var o = overallSafe();
    var unseen = Math.max(0, o.total - o.done);
    if (!examDate) {
      return '<section class="card exam-bar glow-amber">' +
        '<span class="exam-icon icon-tile amber">' + ico("calendar") + '</span>' +
        '<div class="exam-main"><div class="exam-label">考试倒计时</div><div class="exam-big">未设置</div></div>' +
        '<span class="exam-divider" aria-hidden="true"></span>' +
        '<div class="exam-hint">设置考试日期后，会按剩余天数估算每日题量。</div>' +
        '<a class="btn btn-secondary btn-sm" href="#/settings">设置</a>' +
        '</section>';
    }
    var days = daysUntil(examDate);
    var passed = days !== null && days < 0;
    var suggested = days !== null && days > 0 ? Math.ceil(unseen / days) : 0;
    var hint;
    if (passed) hint = "考试日期已过，可在设置中调整日期。";
    else if (unseen <= 0) hint = "全部题目已刷过，建议转入错题与到期复习。";
    else if (days === 0) hint = "今天考试。还有 " + unseen + " 道题没刷过，优先复习错题与到期题目。";
    else hint = "还有 " + unseen + " 道题没刷过，建议每天 " + Math.max(1, suggested) + " 题。";
    return '<section class="card exam-bar glow-amber">' +
      '<span class="exam-icon icon-tile amber">' + ico("calendar") + '</span>' +
      '<div class="exam-main"><div class="exam-label">' + (passed ? "考试已过" : "距离考试") + '</div><div class="exam-big">' + Math.abs(days) + ' <span>天</span></div></div>' +
      '<span class="exam-divider" aria-hidden="true"></span>' +
      '<div class="exam-hint">' + hint + '</div>' +
      '<a class="btn btn-secondary btn-sm" href="#/settings">修改</a>' +
      '</section>';
  }

  function renderHome() {
    var o = overallSafe();
    var due = dueCountSafe();
    var wrong = wrongQuestions();
    var wrongCount = wrong.length;
    var mastered = o.mastered;
    var accuracy = o.accuracy;
    var today = todayCountSafe();
    var streak = streakSafe();
    var favCount = favIds().length;
    var unseen = Math.max(0, o.total - o.done);
    var chRows = chapterRowsSafe();
    var weak = weakestChapter(chRows);
    var last14 = last14Safe();
    var totalRecent = last14.reduce(function (s, x) { return s + x.count; }, 0);

    var stats =
      '<div class="grid-4">' +
      statCard({ icon: "bolt", value: today, label: "今日已练", foot: "刷题与背题合计", tone: "rose" }) +
      statCard({ icon: "timer", value: due, label: "待复习", foot: "按遗忘曲线到期", tone: "amber" }) +
      statCard({ icon: "bookmark", value: wrongCount, label: "错题本", foot: "答错自动收录", tone: "rose" }) +
      statCard({ icon: "target", value: accuracy + '<span class="unit">%</span>', label: "累计正确率", foot: "基于 " + o.done + " 题作答", tone: "green" }) +
      '</div>';

    var reviewPanel = '<section class="card panel glow-rose review-panel">' +
      '<div class="panel-head"><div><div class="eyebrow">SPACED REVIEW</div><h2 class="panel-title">今日复习</h2></div>' +
      '<button type="button" class="icon-btn" data-action="refresh-home" aria-label="刷新数据" title="刷新数据">' + ico("refresh") + '</button></div>' +
      '<div class="review-big">' + due + '<span>题到期</span></div>' +
      '<p class="panel-desc">' + (due > 0
        ? "这些题已到复习时间。优先完成复习，再开始新题，记忆会更稳。"
        : "目前没有到期的题。完成一次刷题后，题目会按 1/2/4/7/15/30 天的节奏安排复习。") + '</p>' +
      (due > 0
        ? '<button type="button" class="btn btn-primary" data-action="start-due">' + ico("play") + '开始复习</button>'
        : '<button type="button" class="btn btn-secondary" disabled>暂无到期题目</button>') +
      '<div class="review-foot"><span>错题 <b>' + wrongCount + '</b></span><span>收藏 <b>' + favCount + '</b></span><span>已掌握 <b>' + mastered + '</b></span></div>' +
      '</section>';

    var weakBand = weak
      ? '<div class="weak-band">' + ico("target") +
        '<span class="weak-text">薄弱章节：<b>' + esc(weak.short) + '</b>，正确率 ' + weak.accuracy + '%。</span>' +
        '<button type="button" class="btn-tiny" data-action="chapter-go" data-ch="' + esc(weak.ch) + '">去练</button></div>'
      : '<div class="weak-band weak-neutral">' + ico("info") +
        '<span class="weak-text">各章节数据尚不足。完成一组练习后，这里会显示薄弱章节。</span>' +
        '<button type="button" class="btn-tiny" data-action="quick" data-kind="unseen">去刷题</button></div>';

    var quickPanel = '<section class="card panel glow-amber quick-panel">' +
      '<div class="panel-head"><div><div class="eyebrow">QUICK START</div><h2 class="panel-title">快速开始</h2></div>' +
      '<span class="panel-icon">' + ico("sparkles") + '</span></div>' +
      '<div class="quick-grid">' +
      '<button type="button" class="quick-item" data-action="quick" data-kind="unseen"><span class="quick-ico">' + ico("practice") + '</span><span class="quick-text"><span class="quick-title">未刷 20 题</span><span class="quick-sub">按章节顺序推进</span></span>' + ico("arrowRight", "quick-arrow") + '</button>' +
      '<button type="button" class="quick-item" data-action="quick" data-kind="random"><span class="quick-ico amber">' + ico("shuffle") + '</span><span class="quick-text"><span class="quick-title">随机 20 题</span><span class="quick-sub">打乱顺序自测</span></span>' + ico("arrowRight", "quick-arrow") + '</button>' +
      '<button type="button" class="quick-item" data-action="quick" data-kind="wrong"><span class="quick-ico">' + ico("wrong") + '</span><span class="quick-text"><span class="quick-title">只练错题</span><span class="quick-sub">' + (wrongCount ? wrongCount + " 道错题待消化" : "错题本为空") + '</span></span>' + ico("arrowRight", "quick-arrow") + '</button>' +
      '<button type="button" class="quick-item" data-action="quick" data-kind="memorize"><span class="quick-ico green">' + ico("memorize") + '</span><span class="quick-text"><span class="quick-title">背题模式</span><span class="quick-sub">直接看答案，快速过题</span></span>' + ico("arrowRight", "quick-arrow") + '</button>' +
      '</div>' + weakBand +
      '</section>';

    var chapterCards = chRows.map(function (c) {
      var barPct = pct(c.done, c.total);
      var okCls = c.done > 0 && c.accuracy >= 80 ? " ok" : "";
      var accText = c.done > 0 ? c.accuracy + "%" : "—";
      return '<button type="button" class="chapter-card" data-action="chapter-go" data-ch="' + esc(c.ch) + '">' +
        '<span class="chapter-top"><span class="chapter-key">' + esc(c.short) + '</span></span>' +
        '<span class="chapter-name">' + esc(c.title) + '</span>' +
        '<span class="bar' + okCls + '"><i style="width:' + barPct + '%"></i></span>' +
        '<span class="chapter-foot"><span>' + c.done + "/" + c.total + ' 已学</span><span class="chapter-acc' + (c.done && c.accuracy < 50 ? " low" : "") + '">正确率 ' + accText + '</span></span>' +
        '</button>';
    }).join("");

    var chaptersPanel = '<section class="card chapters-panel glow">' +
      '<div class="section-head"><div><div class="eyebrow">CHAPTERS</div><h2 class="section-title">章节掌握度</h2></div>' +
      '<a class="btn btn-secondary btn-sm" href="#/stats">查看统计 ' + ico("arrowRight") + '</a></div>' +
      '<div class="chapter-grid">' + chapterCards + '</div>' +
      '</section>';

    var chartPanel = '<section class="card chart-panel">' +
      '<div class="section-head"><div><div class="eyebrow">LAST 14 DAYS</div><h2 class="section-title">最近 14 天</h2></div>' +
      streakPill(streak) + '</div>' +
      chartHTML(last14) +
      '<div class="chart-foot"><span>刷题 + 背题总量</span><span>今天 · 已练 <b>' + today + '</b> 题</span></div>' +
      '</section>';

    return '<div class="page page-home">' +
      '<section class="hero">' +
      '<div class="eyebrow">' + esc(META.title || "马克思主义基本原理") + ' · 2026</div>' +
      '<h1>把原理，一条线串起来。</h1>' +
      '<p class="hero-sub">已收录 ' + (META.total || QUESTIONS.length) + ' 道题，覆盖 ' + CHAPTERS.length + ' 章。刷题、错题、背题和抗遗忘复习都在这里。</p>' +
      '<div class="hero-actions">' +
      '<div class="chips">' +
      '<span class="chip">单选 ' + TYPE_COUNTS.single + '</span>' +
      '<span class="chip">多选 ' + TYPE_COUNTS.multiple + '</span>' +
      '<span class="chip">判断 ' + TYPE_COUNTS.judge + '</span>' +
      '<span class="chip chip-flame">' + ico("flame") + '连续 ' + streak + ' 天</span>' +
      '</div>' +
      '<div class="hero-btns">' +
      '<a class="btn btn-primary" href="#/practice">' + ico("play") + '开始刷题</a>' +
      '<a class="btn btn-secondary" href="#/memorize">' + ico("memorize") + '背题模式</a>' +
      '</div></div></section>' +
      stats + examBarHTML() +
      '<div class="two-col">' + reviewPanel + quickPanel + '</div>' +
      chaptersPanel +
      (totalRecent >= 0 ? chartPanel : "") +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* 刷题设置                                                            */
  /* ------------------------------------------------------------------ */

  function setupGroup(title, hint, controls, extraClass) {
    return '<section class="setup-group' + (extraClass ? " " + extraClass : "") + '">' +
      '<div class="group-head"><span class="group-title">' + title + '</span><span class="group-hint">' + hint + '</span></div>' +
      '<div class="group-controls">' + controls + '</div>' +
      '</section>';
  }

  function selectedCard(cfg, target) {
    var all = matchingPool(cfg);
    var count = cfg.size > 0 ? Math.min(cfg.size, all.length) : all.length;
    var isMem = target === "memorize";
    return '<aside class="card selected-card glow-rose">' +
      '<div class="eyebrow">SELECTED</div>' +
      '<div class="selected-num">' + count + '<span>道题</span></div>' +
      '<div class="selected-meta">' + esc(cfgSubtitle(cfg)) + '</div>' +
      '<div class="selected-track"><i></i></div>' +
      '<div class="selected-count">共 ' + all.length + ' 题符合条件' + (cfg.size > 0 && all.length > count ? "，本次抽取 " + count + " 题" : "") + '</div>' +
      (count > 0
        ? '<button type="button" class="btn btn-primary btn-block" data-action="' + (isMem ? "memorize-start" : "practice-start") + '">' + ico(isMem ? "memorize" : "play") + (isMem ? "开始背题" : "开始刷题") + '</button>'
        : '<button type="button" class="btn btn-primary btn-block" disabled>没有符合条件的题目</button>') +
      (isMem
        ? '<div class="tip-list"><span>先用「显示答案」核对，再做自评</span><span>自评只安排复习节奏，不计正确率</span><span class="tip-keys">' + kbd("Space") + ' 显示答案 · ' + kbd("1") + ' 认识 · ' + kbd("2") + ' 不熟</span></div>'
        : '<div class="tip-list"><span>答对自动进入下一题</span><span>答错自动收进错题本</span><span class="tip-keys">' + kbd("1") + '–' + kbd("4") + ' 选择 · ' + kbd("Enter") + ' 提交 / 下一题</span></div>') +
      '</aside>';
  }

  function renderPractice() {
    var cfg = UI.practiceCfg;
    var body =
      '<div class="setup-grid">' +
      '<section class="card setup-card">' +
      setupGroup("题型", "按考试题型筛选", '<div class="pill-group">' + typePills(cfg, "practice") + '</div>') +
      setupGroup("章节", "也可以从首页章节卡片直接进入", chapterSelect(cfg, "practice")) +
      setupGroup("难度", "易 / 中 / 难", '<div class="pill-group">' + diffPills(cfg, "practice") + '</div>') +
      setupGroup("范围", "新题、错题、收藏或到复习期", '<div class="scope-row">' + scopeTiles(cfg, "practice", "practice") + '</div>') +
      '<div class="setup-group dual-group">' +
      '<div class="dual-col"><div class="group-head"><span class="group-title">顺序</span><span class="group-hint">随机更适合自测</span></div><div class="pill-group">' + orderPills(cfg, "practice") + '</div></div>' +
      '<div class="dual-col"><div class="group-head"><span class="group-title">数量</span><span class="group-hint">一组建议 20 题左右</span></div><div class="pill-group">' + sizePills(cfg, "practice") + '</div></div>' +
      '</div>' +
      '</section>' +
      selectedCard(cfg, "practice") +
      '</div>';

    return '<div class="page page-practice">' +
      pageHead("PRACTICE", "按你的节奏刷题", "先选范围和难度，答完立刻判题；答错会自动进入错题本。") +
      body + '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* 练习中                                                              */
  /* ------------------------------------------------------------------ */

  function validSession() {
    return !!(UI.session && UI.session.list && UI.session.list.length);
  }
  function currentQuestion() {
    var s = UI.session;
    return s && s.list[s.idx] ? s.list[s.idx] : null;
  }

  function quizTopBar(s, q) {
    var progress = Math.round(((s.idx + 1) / s.list.length) * 100);
    var fav = Store.isFav(q.id);
    return '<div class="quiz-top">' +
      '<a class="btn btn-ghost btn-sm quiz-back" href="#/practice">' + ico("arrowLeft") + '返回</a>' +
      '<div class="quiz-meta"><span class="quiz-meta-label">' + esc(q.ch) + ' · ' + typeLabel(q.type) + '</span>' +
      '<div class="quiz-progress"><span class="bar"><i style="width:' + progress + '%"></i></span><span class="quiz-count">' + (s.idx + 1) + " / " + s.list.length + '</span></div></div>' +
      '<div class="quiz-tools">' +
      '<span class="quiz-timer">' + ico("timer") + '<span data-timer>' + fmtDuration((s.endedAt || Date.now()) - s.startedAt) + '</span></span>' +
      '<button type="button" class="fav-btn' + (fav ? " on" : "") + '" data-action="quiz-fav" aria-pressed="' + (fav ? "true" : "false") + '" title="收藏快捷键 F">' + ico("star") + '<span>' + (fav ? "已收藏" : "收藏") + '</span></button>' +
      '</div></div>';
  }

  function optionClass(q, key, result, pending) {
    if (!result) return pending && pending.indexOf(key) >= 0 ? " sel" : "";
    var correct = (result.correct || []).indexOf(key) >= 0;
    var picked = (result.picked || []).indexOf(key) >= 0;
    if (correct) return " correct";
    if (picked) return " incorrect";
    return " dim";
  }

  function optionsHTML(q, result, pending) {
    var locked = !!result;
    if (q.type === "judge") {
      var values = ["是", "否"];
      var labels = ["正确", "错误"];
      return '<div class="judge-options">' + values.map(function (v, i) {
        var cls = optionClass(q, v, result, pending);
        return '<button type="button" class="option judge-option' + cls + '" data-action="quiz-pick" data-key="' + v + '"' + (locked ? " disabled" : "") + '>' +
          '<span class="judge-label">' + labels[i] + '</span>' +
          (result && (result.correct || []).indexOf(v) >= 0 ? '<span class="option-flag">' + ico("check") + '正确答案</span>' : "") +
          (result && (result.picked || []).indexOf(v) >= 0 && (result.correct || []).indexOf(v) < 0 ? '<span class="option-flag bad">' + ico("x") + '你的选择</span>' : "") +
          '</button>';
      }).join("") + '</div>';
    }
    return '<div class="options">' + (q.options || []).map(function (opt) {
      var cls = optionClass(q, opt.key, result, pending);
      return '<button type="button" class="option' + cls + '" data-action="quiz-pick" data-key="' + esc(opt.key) + '"' + (locked ? " disabled" : "") + '>' +
        '<span class="option-key">' + esc(opt.key) + '</span><span class="option-text">' + esc(opt.text) + '</span></button>';
    }).join("") + '</div>';
  }

  function answerPanel(q, result) {
    if (!result) return "";
    var ex = q.explain || (q.point ? "本题考查：" + q.point : "");
    return '<section class="answer-panel ' + (result.ok ? "is-ok" : "is-bad") + '">' +
      '<div class="answer-head"><span class="answer-dot"></span><span class="answer-title">' + (result.ok ? "回答正确" : "回答错误") + '</span>' +
      '<span class="answer-key">正确答案 ' + esc(answerText(q)) + '</span></div>' +
      (ex ? '<p class="answer-body">' + esc(ex) + '</p>' : "") +
      '</section>';
  }

  function quizBottom(s, q, result, pending) {
    var last = s.idx === s.list.length - 1;
    var right = "";
    if (result) {
      right = '<button type="button" class="btn btn-primary" data-action="quiz-next">' + (last ? "完成" : "下一题") + ico("arrowRight") + '</button>';
    } else if (q.type === "multiple") {
      right = '<button type="button" class="btn btn-primary" data-action="quiz-submit"' + (pending && pending.length ? "" : " disabled") + '>提交答案</button>';
    } else {
      right = '<button type="button" class="btn btn-secondary" data-action="quiz-next">' + (last ? "完成" : "下一题") + '</button>';
    }
    return '<div class="quiz-bottom">' +
      '<div class="quiz-bottom-side">' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="quiz-prev"' + (s.idx === 0 ? " disabled" : "") + '>' + ico("chevronLeft") + '上一题</button>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost btn-sm answer-card-btn" data-action="quiz-open-card">' + ico("grid") + '答题卡</button>' +
      '<div class="quiz-bottom-side right">' + right + '</div>' +
      '</div>';
  }

  function renderQuiz() {
    var s = UI.session;
    if (s.endedAt) return renderQuizSummary();
    var q = currentQuestion();
    if (!q) { return ""; }
    var result = s.results[q.id] || null;
    var pending = s.pending[q.id] || [];
    var diff = diffOf(q);
    var stemCard =
      '<section class="card quiz-card glow">' +
      '<div class="q-head">' +
      '<span class="chip chip-type">' + typeLabel(q.type) + '</span>' +
      '<span class="chip chip-' + diff.cls + '">' + diff.label + '</span>' +
      '<span class="q-no">题号 ' + qno(q.id) + '</span>' +
      '</div>' +
      '<h2 class="q-stem">' + esc(q.stem) + '</h2>' +
      optionsHTML(q, result, pending) +
      (q.type === "multiple" && !result ? '<div class="multi-hint">可多选，确认后提交；提交前可反选。</div>' : "") +
      answerPanel(q, result) +
      '</section>';

    return '<div class="page page-quiz">' +
      quizTopBar(s, q) + stemCard + quizBottom(s, q, result, pending) +
      '<div class="quiz-hint">' + kbd("1") + '–' + kbd("4") + ' / ' + kbd("A") + '–' + kbd("D") + ' 选择 · ' + kbd("Enter") + ' 提交 / 下一题 · ' + kbd("←") + kbd("→") + ' 切题 · ' + kbd("F") + ' 收藏</div>' +
      '</div>';
  }

  function renderQuizSummary() {
    var s = UI.session;
    var right = 0, wrong = 0;
    s.list.forEach(function (q) {
      var r = s.results[q.id];
      if (r) { if (r.ok) right++; else wrong++; }
    });
    var answered = right + wrong;
    var unanswered = s.list.length - answered;
    var accuracy = answered ? Math.round((right / answered) * 100) : 0;
    var duration = (s.endedAt || Date.now()) - s.startedAt;
    var desc = s.descriptor || {};
    return '<div class="page page-quiz">' +
      '<div class="quiz-summary-wrap">' +
      '<section class="card summary-card glow-rose">' +
      '<span class="summary-icon">' + ico("check") + '</span>' +
      '<div class="eyebrow">SESSION COMPLETE</div>' +
      '<h1 class="summary-title">本组练习完成</h1>' +
      '<p class="summary-desc">用时 ' + fmtDuration(duration) + ' · 共 ' + s.list.length + ' 题 · ' + (s.mode === "review" ? "错题重练" : "常规练习") + '</p>' +
      '<div class="summary-score"><b>' + accuracy + '<span>%</span></b><em>本次作答正确率</em></div>' +
      '<div class="summary-grid">' +
      '<div class="summary-cell"><b class="good">' + right + '</b><span>答对</span></div>' +
      '<div class="summary-cell"><b class="bad">' + wrong + '</b><span>答错</span></div>' +
      '<div class="summary-cell"><b>' + unanswered + '</b><span>未做</span></div>' +
      '</div>' +
      '<div class="summary-actions">' +
      (wrong > 0 ? '<button type="button" class="btn btn-primary" data-action="summary-retry-wrong">' + ico("refresh") + '重练错题（' + wrong + '）</button>' : "") +
      (unanswered > 0 ? '<button type="button" class="btn btn-secondary" data-action="summary-continue">继续未答 ' + unanswered + ' 题</button>' : "") +
      '<button type="button" class="btn ' + (wrong === 0 && unanswered === 0 ? "btn-primary" : "btn-secondary") + '" data-action="summary-home">回首页</button>' +
      '</div>' +
      (desc.source === "wrong" ? '<div class="summary-foot"><a href="#/wrong">回到错题本</a></div>' : "") +
      '</section></div></div>';
  }

  function renderDrawer() {
    var s = UI.session;
    if (!s) return;
    var correct = 0, wrong = 0, blank = 0;
    var cells = s.list.map(function (q, i) {
      var r = s.results[q.id];
      var cls = i === s.idx ? " current" : "";
      if (r) {
        if (r.ok) { cls += " correct"; correct++; }
        else { cls += " wrong"; wrong++; }
      } else { blank++; }
      return '<button type="button" class="qcell' + cls + '" data-action="quiz-jump" data-idx="' + i + '" title="第 ' + (i + 1) + ' 题">' + (i + 1) + '</button>';
    }).join("");
    var html = '<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">' +
      '<div class="drawer-head"><div><div class="eyebrow">ANSWER SHEET</div><h3 id="drawer-title">答题卡</h3></div>' +
      '<button type="button" class="icon-btn" data-action="close-overlay" data-autofocus aria-label="关闭答题卡">' + ico("x") + '</button></div>' +
      '<p class="drawer-sub">已答 ' + (s.list.length - blank) + ' / ' + s.list.length + ' 题 · 正确 ' + correct + ' · 错误 ' + wrong + '</p>' +
      '<div class="drawer-grid">' + cells + '</div>' +
      '<div class="q-legend"><span><i class="dot ok"></i>正确</span><span><i class="dot bad"></i>错误</span><span><i class="dot current"></i>当前</span><span><i class="dot blank"></i>未做</span></div>' +
      '<div class="drawer-note">' + ico("info") + '点击题号可直接跳题，作答结果不会丢失。</div>' +
      '</div>';
    openOverlay(html, "drawer");
  }

  /* ------------------------------------------------------------------ */
  /* 背题                                                                */
  /* ------------------------------------------------------------------ */

  function renderMemorize() {
    var cfg = UI.memCfg;
    var notice = '<div class="notice-band">' +
      '<span class="notice-icon">' + ico("headset") + '</span>' +
      '<div><b>背题不会计入正确率</b><p>答错题仍然要去「刷题」里重做，才会形成错题记录。自评只用于安排下一次复习。</p></div>' +
      '</div>';
    var body = '<div class="setup-grid">' +
      '<section class="card setup-card">' +
      setupGroup("题型", "只背某一种题型", '<div class="pill-group">' + typePills(cfg, "memorize") + '</div>') +
      setupGroup("章节", "按章节集中过重点", chapterSelect(cfg, "memorize")) +
      setupGroup("难度", "时间紧就先过易题和中等题", '<div class="pill-group">' + diffPills(cfg, "memorize") + '</div>') +
      setupGroup("范围", "先过到期题，再背未背过的", '<div class="scope-row">' + scopeTiles(cfg, "memorize", "memorize") + '</div>') +
      '<div class="setup-group dual-group">' +
      '<div class="dual-col"><div class="group-head"><span class="group-title">顺序</span><span class="group-hint">随机更适合自测</span></div><div class="pill-group">' + orderPills(cfg, "memorize") + '</div></div>' +
      '<div class="dual-col"><div class="group-head"><span class="group-title">数量</span><span class="group-hint">建议 20–30 题一组</span></div><div class="pill-group">' + sizePills(cfg, "memorize") + '</div></div>' +
      '</div>' +
      '</section>' +
      selectedCard(cfg, "memorize") +
      '</div>';
    return '<div class="page page-memorize">' +
      pageHead("MEMORIZE", "背题模式", "先在心里回想，再显示答案对照。用「认识 / 不熟」自评，系统会安排下一次复习。") +
      notice + body + '</div>';
  }

  function validMemSession() {
    return !!(UI.mem && UI.mem.list && UI.mem.list.length);
  }

  function memOptionsHTML(q, shown) {
    if (q.type === "judge") {
      return '<div class="judge-options static">' + ["正确", "错误"].map(function (label, i) {
        var v = i === 0 ? "是" : "否";
        var correct = shown && (q.answer === v || (i === 0 ? q.answer === "正确" : q.answer === "错误"));
        return '<div class="option judge-option static' + (correct ? " correct" : "") + '"><span class="judge-label">' + label + '</span>' +
          (correct ? '<span class="option-flag">' + ico("check") + '答案</span>' : "") + '</div>';
      }).join("") + '</div>';
    }
    return '<div class="options static">' + (q.options || []).map(function (opt) {
      var correct = shown && String(q.answer || "").split("").indexOf(opt.key) >= 0;
      return '<div class="option static' + (correct ? " correct" : "") + '"><span class="option-key">' + esc(opt.key) + '</span><span class="option-text">' + esc(opt.text) + '</span>' +
        (correct ? '<span class="option-flag">' + ico("check") + '答案</span>' : "") + '</div>';
    }).join("") + '</div>';
  }

  function memTopBar(m, q) {
    var progress = Math.round(((m.idx + 1) / m.list.length) * 100);
    var rated = Object.keys(m.ratings).length;
    var fav = Store.isFav(q.id);
    return '<div class="quiz-top mem-top">' +
      '<a class="btn btn-ghost btn-sm quiz-back" href="#/memorize">' + ico("arrowLeft") + '返回</a>' +
      '<div class="quiz-meta"><span class="quiz-meta-label">背题模式 · ' + esc(q.ch) + ' · ' + typeLabel(q.type) + '</span>' +
      '<div class="quiz-progress"><span class="bar"><i style="width:' + progress + '%"></i></span><span class="quiz-count">' + (m.idx + 1) + " / " + m.list.length + '</span></div></div>' +
      '<div class="quiz-tools"><span class="mem-rated-count">已评 ' + rated + '</span>' +
      '<button type="button" class="fav-btn' + (fav ? " on" : "") + '" data-action="quiz-fav" aria-pressed="' + (fav ? "true" : "false") + '" title="收藏快捷键 F">' + ico("star") + '<span>' + (fav ? "已收藏" : "收藏") + '</span></button>' +
      '</div></div>';
  }

  function renderMemRun() {
    var m = UI.mem;
    if (m.endedAt) return renderMemSummary();
    var q = m.list[m.idx];
    if (!q) return "";
    var rated = m.ratings[q.id];
    var shown = m.shown || typeof rated !== "undefined";
    var diff = diffOf(q);
    var ex = q.explain || (q.point ? "本题考查：" + q.point : "");
    var rating = "";
    if (shown) {
      if (typeof rated !== "undefined") {
        rating = '<div class="mem-rated-note">已自评：<b>' + (rated ? "认识" : "不熟") + '</b></div>';
      } else {
        rating = '<div class="mem-rate-btns">' +
          '<button type="button" class="btn btn-primary" data-action="mem-rate" data-known="1">' + ico("check") + '认识 <span class="key-hint">1</span></button>' +
          '<button type="button" class="btn btn-secondary" data-action="mem-rate" data-known="0">' + ico("x") + '不熟 <span class="key-hint">2</span></button>' +
          '</div>';
      }
    }
    return '<div class="page page-quiz page-mem">' +
      memTopBar(m, q) +
      '<section class="card quiz-card glow mem-card">' +
      '<div class="q-head"><span class="chip chip-type">' + typeLabel(q.type) + '</span><span class="chip chip-' + diff.cls + '">' + diff.label + '</span><span class="q-no">题号 ' + qno(q.id) + '</span></div>' +
      '<h2 class="q-stem">' + esc(q.stem) + '</h2>' +
      memOptionsHTML(q, shown) +
      (shown
        ? '<section class="answer-panel mem-answer ' + (typeof rated !== "undefined" ? (rated ? "is-ok" : "is-bad") : "is-ok") + '"><div class="answer-head"><span class="answer-dot"></span><span class="answer-title">正确答案</span><span class="answer-key">' + esc(answerText(q)) + '</span></div>' + (ex ? '<p class="answer-body">' + esc(ex) + '</p>' : "") + '</section>' + rating
        : '<div class="mem-reveal"><p>先在心里回想，再显示答案对照。</p><button type="button" class="btn btn-secondary" data-action="mem-show">' + ico("eye") + '显示答案 <span class="key-hint">Space</span></button></div>') +
      '</section>' +
      '<div class="quiz-bottom mem-bottom">' +
      '<div class="quiz-bottom-side"><button type="button" class="btn btn-secondary btn-sm" data-action="mem-prev"' + (m.idx === 0 ? " disabled" : "") + '>' + ico("chevronLeft") + '上一题</button></div>' +
      '<div class="quiz-hint-inline">' + kbd("Space") + ' 显示答案 · ' + kbd("1") + ' 认识 · ' + kbd("2") + ' 不熟</div>' +
      '<div class="quiz-bottom-side right"><button type="button" class="btn btn-secondary btn-sm" data-action="mem-next">' + (m.idx === m.list.length - 1 ? "完成" : "下一题") + ico("chevronRight") + '</button></div>' +
      '</div></div>';
  }

  function renderMemSummary() {
    var m = UI.mem;
    var known = 0, unknown = 0;
    Object.keys(m.ratings).forEach(function (id) { if (m.ratings[id]) known++; else unknown++; });
    var unrated = m.list.length - known - unknown;
    var ratedAll = known + unknown;
    var rate = ratedAll ? Math.round((known / ratedAll) * 100) : 0;
    var desc = m.descriptor || {};
    return '<div class="page page-quiz">' +
      '<div class="quiz-summary-wrap"><section class="card summary-card glow-amber">' +
      '<span class="summary-icon amber">' + ico("memorize") + '</span>' +
      '<div class="eyebrow">MEMORIZE COMPLETE</div>' +
      '<h1 class="summary-title">本组背题完成</h1>' +
      '<p class="summary-desc">共 ' + m.list.length + ' 题 · 用时 ' + fmtDuration((m.endedAt || Date.now()) - m.startedAt) + '</p>' +
      '<div class="summary-score"><b>' + rate + '<span>%</span></b><em>本轮认识率</em></div>' +
      '<div class="summary-grid">' +
      '<div class="summary-cell"><b class="good">' + known + '</b><span>认识</span></div>' +
      '<div class="summary-cell"><b class="warn">' + unknown + '</b><span>不熟</span></div>' +
      '<div class="summary-cell"><b>' + unrated + '</b><span>未评</span></div>' +
      '</div>' +
      '<div class="summary-actions">' +
      (unrated > 0 ? '<button type="button" class="btn btn-secondary" data-action="mem-continue">继续未评 ' + unrated + ' 题</button>' : "") +
      '<a class="btn btn-primary" href="#/memorize">回背题设置</a>' +
      '</div>' +
      (desc.source === "wrong" ? '<div class="summary-foot"><a href="#/wrong">回到错题本</a></div>' : "") +
      '</section></div></div>';
  }

  /* ------------------------------------------------------------------ */
  /* 错题本                                                              */
  /* ------------------------------------------------------------------ */

  function wrongFiltered() {
    var all = wrongQuestions();
    var cfg = UI.wrongCfg;
    var needle = (cfg.q || "").trim().toLowerCase();
    var list = all.filter(function (q) {
      if (cfg.type !== "all" && q.type !== cfg.type) return false;
      if (cfg.chapter !== "all" && q.ch !== cfg.chapter) return false;
      if (cfg.diff !== "all" && Number(q.difficulty) !== Number(cfg.diff)) return false;
      if (needle) {
        var hay = (q.stem + " " + (q.options || []).map(function (o) { return o.text; }).join(" ") + " " + q.id + " " + q.ch + " " + chapterMeta(q.ch).title).toLowerCase();
        if (hay.indexOf(needle) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      var ra = Store.rec(a.id) || {}, rb = Store.rec(b.id) || {};
      if (cfg.sort === "recent") return num(rb.ts) - num(ra.ts);
      if (cfg.sort === "chapter") {
        var ca = CHAPTER_INDEX[a.ch] == null ? 99 : CHAPTER_INDEX[a.ch];
        var cb = CHAPTER_INDEX[b.ch] == null ? 99 : CHAPTER_INDEX[b.ch];
        return ca - cb || a.id - b.id;
      }
      if (cfg.sort === "difficulty") return num(b.difficulty) - num(a.difficulty) || num(rb.wrong) - num(ra.wrong);
      return num(rb.wrong) - num(ra.wrong) || num(rb.ts) - num(ra.ts);
    });
    return list;
  }

  function wrongItemHTML(q) {
    var r = Store.rec(q.id) || {};
    var diff = diffOf(q);
    var timePrefix = r.last === 1 ? "最近作答" : "最近出错";
    var streakText;
    if (num(r.streak) > 0) {
      streakText = "已连续答对 " + r.streak + " 次，再对 " + (2 - num(r.streak)) + " 次移出";
    } else {
      streakText = "连续答对 2 次后自动移出";
    }
    return '<article class="card wrong-item">' +
      '<div class="wrong-head">' +
      '<span class="chip chip-type">' + typeLabel(q.type) + '</span>' +
      '<span class="chip">' + esc(q.ch) + '</span>' +
      '<span class="chip chip-' + diff.cls + '">' + diff.label + '</span>' +
      '<span class="wrong-qid">题号 ' + q.id + '</span>' +
      '<span class="wrong-times">错 ' + num(r.wrong) + ' 次</span>' +
      '</div>' +
      '<h3 class="wrong-stem">' + esc(q.stem) + '</h3>' +
      '<div class="wrong-bottom"><p class="wrong-meta">' + esc(timePrefix) + ' ' + esc(relTime(r.ts)) + ' · ' + esc(streakText) + '</p>' +
      '<div class="wrong-actions">' +
      '<button type="button" class="btn btn-sm btn-secondary" data-action="wrong-explain" data-id="' + q.id + '">' + ico("eye") + '看答案</button>' +
      '<button type="button" class="btn btn-sm btn-soft" data-action="wrong-retry" data-id="' + q.id + '">' + ico("refresh") + '重练</button>' +
      '<button type="button" class="btn btn-sm btn-secondary" data-action="wrong-master" data-id="' + q.id + '">' + ico("check") + '已掌握</button>' +
      '</div></div>' +
      '</article>';
  }

  function wrongListHTML(list, allCount) {
    if (!allCount) {
      return emptyState("bookmark", "错题本为空", "答错的题会自动收录到这里。先完成一组练习，错题会自动出现。",
        '<a class="btn btn-primary" href="#/practice">去刷题</a>');
    }
    if (!list.length) {
      return emptyState("search", "没有符合条件的错题", "调整搜索词或筛选条件后再试。",
        '<button type="button" class="btn btn-secondary" data-action="wrong-clear">清除筛选</button>');
    }
    return list.map(wrongItemHTML).join("");
  }

  function refreshWrongList() {
    var all = wrongQuestions();
    var list = wrongFiltered();
    var box = document.getElementById("wrong-list");
    if (box) box.innerHTML = wrongListHTML(list, all.length);
    var cnt = document.getElementById("wrong-count");
    if (cnt) cnt.textContent = "当前显示 " + list.length + " / " + all.length + " 题";
    var headerCount = document.getElementById("wrong-retry-count");
    if (headerCount) headerCount.textContent = String(all.length);
  }

  function renderWrong() {
    var all = wrongQuestions();
    var due = all.filter(function (q) { var r = Store.rec(q.id); return r && SRS.isDue(r); }).length;
    var byType = { single: 0, multiple: 0, judge: 0 };
    all.forEach(function (q) { if (byType[q.type] !== undefined) byType[q.type]++; });
    var list = wrongFiltered();
    var cfg = UI.wrongCfg;
    var typeOptions = '<option value="all">全部题型</option>' +
      ["single", "multiple", "judge"].map(function (t) {
        return '<option value="' + t + '"' + (cfg.type === t ? " selected" : "") + '>' + typeLabel(t) + '</option>';
      }).join("");
    var chOptions = '<option value="all">全部章节</option>' + CHAPTERS.map(function (c) {
      return '<option value="' + esc(c.key) + '"' + (cfg.chapter === c.key ? " selected" : "") + '>' + esc(c.key) + " · " + esc(c.title) + '</option>';
    }).join("");
    var diffOptions = '<option value="all">全部难度</option>' + [1, 2, 3].map(function (d) {
      return '<option value="' + d + '"' + (String(cfg.diff) === String(d) ? " selected" : "") + '>' + DIFFICULTY[d].label + '</option>';
    }).join("");
    var sortOptions = [["wrong", "错得最多"], ["recent", "最近出错"], ["chapter", "章节顺序"], ["difficulty", "难度优先"]].map(function (s) {
      return '<option value="' + s[0] + '"' + (cfg.sort === s[0] ? " selected" : "") + '>' + s[1] + '</option>';
    }).join("");

    return '<div class="page page-wrong">' +
      pageHead("WRONG BOOK", "错题本", "答错的题会自动收录。连续答对 2 次，或手动点「已掌握」，就会移出错题本。",
        '<button type="button" class="btn btn-primary" data-action="wrong-retry-all"' + (all.length ? "" : " disabled") + '>' + ico("refresh") + '重练全部 (<span id="wrong-retry-count">' + all.length + '</span>)</button>') +
      '<div class="wrong-stats">' +
      '<section class="card stat-card compact glow-rose"><div class="stat-top"><span class="icon-tile rose">' + ico("bookmark") + '</span><div class="stat-num">' + all.length + '</div></div><div class="stat-label">错题总数</div><div class="stat-foot">答错自动收录</div></section>' +
      '<section class="card stat-card compact glow-amber"><div class="stat-top"><span class="icon-tile amber">' + ico("timer") + '</span><div class="stat-num">' + due + '</div></div><div class="stat-label">其中到期</div><div class="stat-foot">按遗忘曲线到期</div></section>' +
      '<section class="card stat-card compact glow-green"><div class="stat-top"><span class="icon-tile green">' + ico("list") + '</span><div class="stat-num">' + all.length + '</div></div><div class="stat-label">单选 ' + byType.single + ' · 多选 ' + byType.multiple + ' · 判断 ' + byType.judge + '</div><div class="stat-foot">按题型分布</div></section>' +
      '</div>' +
      '<section class="card filter-card">' +
      '<div class="search-wrap">' + ico("search", "search-icon") +
      '<input type="search" id="wrong-search" class="search-input" placeholder="搜索题干、选项或题号…" autocomplete="off" value="' + esc(cfg.q) + '" aria-label="搜索错题">' +
      '</div>' +
      '<div class="filter-row">' +
      '<div class="select-wrap"><select class="select" data-wrong-filter="type" aria-label="按题型筛选">' + typeOptions + '</select>' + ico("chevronDown", "select-arrow") + '</div>' +
      '<div class="select-wrap"><select class="select" data-wrong-filter="chapter" aria-label="按章节筛选">' + chOptions + '</select>' + ico("chevronDown", "select-arrow") + '</div>' +
      '<div class="select-wrap"><select class="select" data-wrong-filter="diff" aria-label="按难度筛选">' + diffOptions + '</select>' + ico("chevronDown", "select-arrow") + '</div>' +
      '<div class="select-wrap"><select class="select" data-wrong-filter="sort" aria-label="排序方式">' + sortOptions + '</select>' + ico("chevronDown", "select-arrow") + '</div>' +
      '</div>' +
      '<p class="filter-count" id="wrong-count">当前显示 ' + list.length + ' / ' + all.length + ' 题</p>' +
      '</section>' +
      '<div class="wrong-list" id="wrong-list">' + wrongListHTML(list, all.length) + '</div>' +
      '</div>';
  }

  function openAnswerModal(id) {
    var q = QMAP[id];
    if (!q) return;
    var r = Store.rec(q.id) || {};
    var diff = diffOf(q);
    var opts = "";
    if (q.type === "judge") {
      opts = '<div class="judge-answer-line">判断：<b>' + esc(answerText(q)) + '</b></div>';
    } else {
      opts = '<div class="options static modal-options">' + (q.options || []).map(function (o) {
        var correct = String(q.answer || "").split("").indexOf(o.key) >= 0;
        return '<div class="option static' + (correct ? " correct" : "") + '"><span class="option-key">' + esc(o.key) + '</span><span class="option-text">' + esc(o.text) + '</span>' +
          (correct ? '<span class="option-flag">' + ico("check") + '答案</span>' : "") + '</div>';
      }).join("") + '</div>';
    }
    var ex = q.explain || (q.point ? "本题考查：" + q.point : "");
    var body = '<div class="answer-modal-meta">' +
      '<span class="chip chip-type">' + typeLabel(q.type) + '</span>' +
      '<span class="chip">' + esc(q.ch) + '</span>' +
      '<span class="chip chip-' + diff.cls + '">' + diff.label + '</span>' +
      '<span class="wrong-qid">题号 ' + q.id + ' · 错 ' + num(r.wrong) + ' 次</span>' +
      '</div>' +
      '<h4 class="modal-stem">' + esc(q.stem) + '</h4>' + opts +
      '<div class="modal-answer-line">正确答案 <b>' + esc(answerText(q)) + '</b></div>' +
      (ex ? '<div class="modal-explain"><span>解析</span><p>' + esc(ex) + '</p></div>' : "");
    openModal("答案与解析", body,
      '<button type="button" class="btn btn-secondary" data-action="close-overlay">关闭</button>', { wide: true });
  }

  /* ------------------------------------------------------------------ */
  /* 统计                                                                */
  /* ------------------------------------------------------------------ */

  function chapterExtras() {
    var map = {};
    CHAPTERS.forEach(function (c) { map[c.key] = { wrong: 0, due: 0 }; });
    var recs = stateRecords();
    QUESTIONS.forEach(function (q) {
      var r = recs[q.id];
      if (!r || !map[q.ch]) return;
      if (isWrongRec(r)) map[q.ch].wrong++;
      if (SRS.isDue(r)) map[q.ch].due++;
    });
    return map;
  }

  function suggestionsFor(chRows, wrongList, due, unseen) {
    var out = [];
    var weak = weakestChapter(chRows);
    if (weak) {
      out.push({
        title: "补一补 " + weak.short,
        desc: weak.title + "，当前正确率 " + weak.accuracy + "%。",
        kind: "weak", ch: weak.ch, action: "去练"
      });
    } else if (unseen > 0) {
      out.push({
        title: "先把未刷题补齐",
        desc: "还有 " + unseen + " 道题从未作答。先完成一组 20 题。",
        kind: "practice", scope: "unseen", action: "去刷题"
      });
    }
    var wrongByCh = {};
    wrongList.forEach(function (q) { wrongByCh[q.ch] = (wrongByCh[q.ch] || 0) + 1; });
    var topCh = null;
    Object.keys(wrongByCh).forEach(function (ch) {
      if (!topCh || wrongByCh[ch] > wrongByCh[topCh]) topCh = ch;
    });
    if (topCh) {
      out.push({
        title: "错题最多：" + chapterShort(topCh),
        desc: "这里有 " + wrongByCh[topCh] + " 道错题，建议单独重练一遍。",
        kind: "wrong", ch: topCh, action: "看错题"
      });
    }
    if (due > 0) {
      out.push({
        title: "今天有 " + due + " 道题到期",
        desc: "按遗忘曲线安排，建议优先完成复习。",
        kind: "due", action: "开始复习"
      });
    }
    if (out.length < 2) {
      out.push({
        title: "继续积累数据",
        desc: "完成更多练习后，这里会给出更准确的章节建议。",
        kind: "practice", action: "去刷题"
      });
    }
    return out.slice(0, 3);
  }

  function renderStats() {
    var o = overallSafe();
    var wrongAll = wrongQuestions();
    var due = dueCountSafe();
    var mastered = o.mastered;
    var memCount = memorizedCount();
    var today = todayCountSafe();
    var streak = streakSafe();
    var unseen = Math.max(0, o.total - o.done);
    var chRows = chapterRowsSafe();
    var extras = chapterExtras();
    var last14 = last14Safe();
    var sum14 = last14.reduce(function (s, x) { return s + x.count; }, 0);
    var suggestions = suggestionsFor(chRows, wrongAll, due, unseen);

    var statCards = '<div class="stats-grid">' +
      statCard({ icon: "practice", value: o.done + '/' + o.total, small: true, label: "已刷题", foot: "未刷 " + unseen + " 题", tone: "rose" }) +
      statCard({ icon: "memorize", value: memCount, label: "已背", foot: "背题自评「认识」", tone: "amber" }) +
      statCard({ icon: "target", value: o.accuracy + '<span class="unit">%</span>', label: "累计正确率", foot: o.done + " 次作答", tone: "green" }) +
      statCard({ icon: "bookmark", value: wrongAll.length, label: "错题本", foot: "待消化", tone: "rose" }) +
      statCard({ icon: "check", value: mastered, label: "已掌握", foot: "连续两次答对或手动移出", tone: "amber" }) +
      statCard({ icon: "flame", value: streak + ' <span class="unit">天</span>', label: "连续学习", foot: "今天已练 " + today + " 题", tone: "rose" }) +
      '</div>';

    var suggestHTML = suggestions.map(function (s, i) {
      return '<div class="suggest">' +
        '<span class="suggest-num">' + pad2(i + 1) + '</span>' +
        '<div class="suggest-text"><b>' + esc(s.title) + '</b><span>' + esc(s.desc) + '</span></div>' +
        '<button type="button" class="btn btn-soft btn-xs" data-action="suggest" data-kind="' + s.kind + '" data-ch="' + esc(s.ch || "") + '" data-scope="' + esc(s.scope || "") + '">' + s.action + '</button>' +
        '</div>';
    }).join("");

    var suggestionPanel = '<section class="card panel glow-rose suggest-panel">' +
      '<div class="panel-head"><div><div class="eyebrow">NEXT STEP</div><h2 class="panel-title">学习建议</h2></div><span class="panel-icon">' + ico("sparkles") + '</span></div>' +
      '<div class="suggest-list">' + suggestHTML + '</div>' +
      '</section>';

    var chartPanel = '<section class="card panel chart-panel stats-chart-panel">' +
      '<div class="section-head"><div><div class="eyebrow">LAST 14 DAYS</div><h2 class="section-title">练习节奏</h2></div>' + streakPill(streak) + '</div>' +
      chartHTML(last14) +
      '<div class="chart-foot"><span>刷题 + 背题总量</span><span>累计 <b>' + sum14 + '</b> 次练习</span></div>' +
      '</section>';

    var tableRows = chRows.map(function (c) {
      var extra = extras[c.ch] || { wrong: 0, due: 0 };
      var accCls = c.done === 0 ? " muted" : (c.accuracy >= 80 ? " good" : c.accuracy < 50 ? " bad" : "");
      return '<tr>' +
        '<td data-label="章节"><button type="button" class="chapter-cell" data-action="chapter-go" data-ch="' + esc(c.ch) + '"><span class="ch-key">' + esc(c.short) + '</span><span class="ch-name">' + esc(c.title) + '</span></button></td>' +
        '<td data-label="学习进度"><div class="table-bar"><i style="width:' + pct(c.done, c.total) + '%"></i></div><span class="table-sub">' + c.done + "/" + c.total + ' 已学</span></td>' +
        '<td data-label="正确率" class="num-cell ' + accCls + '">' + (c.done ? c.accuracy + "%" : "—") + '</td>' +
        '<td data-label="错题" class="num-cell">' + extra.wrong + '</td>' +
        '<td data-label="到期" class="num-cell">' + extra.due + '</td>' +
        '<td class="cell-arrow"><button type="button" class="row-go" data-action="chapter-go" data-ch="' + esc(c.ch) + '" aria-label="练习' + esc(c.short) + '">' + ico("chevronRight") + '</button></td>' +
        '</tr>';
    }).join("");

    var tablePanel = '<section class="card table-card">' +
      '<div class="section-head"><div><div class="eyebrow">CHAPTERS</div><h2 class="section-title">章节明细</h2></div>' + chaptersPill() + '</div>' +
      '<div class="table-scroll"><table class="chapter-table"><thead><tr><th>章节</th><th>学习进度</th><th>正确率</th><th>错题</th><th>到期</th><th></th></tr></thead><tbody>' + tableRows + '</tbody></table></div>' +
      '</section>';

    return '<div class="page page-stats">' +
      pageHead("STATISTICS", "学习统计", "看进度、正确率和薄弱章节，把时间放在最需要的地方。",
        '<button type="button" class="btn btn-secondary" data-action="export">' + ico("download") + '导出 / 备份</button>') +
      statCards +
      '<div class="two-panel">' + suggestionPanel + chartPanel + '</div>' +
      tablePanel + '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* 设置                                                                */
  /* ------------------------------------------------------------------ */

  function settingRow(title, desc, control, extraClass) {
    return '<div class="setting-row' + (extraClass ? " " + extraClass : "") + '"><div class="setting-info"><b>' + title + '</b><span>' + desc + '</span></div><div class="setting-control">' + control + '</div></div>';
  }

  function segButton(action, value, active, label) {
    return '<button type="button" class="seg-btn' + (active ? " active" : "") + '" data-action="' + action + '" data-value="' + value + '" aria-pressed="' + (active ? "true" : "false") + '">' + label + '</button>';
  }

  function renderSettings() {
    var s = settings();
    var themeChoice = s.theme || "dark";
    var fs = Number(s.fontScale) || 1;
    var examDate = s.examDate || "";
    var days = daysUntil(examDate);
    var examHint = examDate
      ? (days === 0 ? "今天考试。" : days > 0 ? "距离考试还有 " + days + " 天。" : "该日期已过去 " + Math.abs(days) + " 天。")
      : "设置后，首页会显示倒计时与每日建议题量。";
    var resolved = resolvedTheme();

    return '<div class="page page-settings">' +
      pageHead("SETTINGS", "设置与数据", "调整界面与学习节奏。所有进度只保存在本机浏览器。") +
      '<div class="settings-stack">' +
      '<section class="card settings-card">' +
      '<div class="settings-head"><span class="icon-tile rose">' + ico("sun") + '</span><div><h2>外观</h2><p>深色为默认主题；浅色模式适合白天长时间阅读。</p></div></div>' +
      settingRow("主题", "当前显示：" + (resolved === "light" ? "浅色" : "深色") + (themeChoice === "system" ? "（跟随系统）" : ""),
        '<div class="segmented">' + segButton("settings-theme", "dark", themeChoice === "dark", "深色") + segButton("settings-theme", "light", themeChoice === "light", "浅色") + segButton("settings-theme", "system", themeChoice === "system", "跟随系统") + '</div>') +
      settingRow("字号", "调整正文与标题的显示大小。",
        '<div class="segmented">' + segButton("settings-font", "0.92", fs < 0.98, "小") + segButton("settings-font", "1", fs >= 0.98 && fs <= 1.02, "标准") + segButton("settings-font", "1.08", fs > 1.02, "大") + '</div>') +
      '</section>' +
      '<section class="card settings-card">' +
      '<div class="settings-head"><span class="icon-tile amber">' + ico("calendar") + '</span><div><h2>考试日期</h2><p>用于首页倒计时和每日题量建议，可随时清空。</p></div></div>' +
      settingRow("考试日期", examHint,
        '<div class="date-control"><input type="date" id="exam-date" class="date-input" value="' + esc(examDate) + '" aria-label="考试日期"><button type="button" class="btn btn-secondary btn-sm" data-action="exam-clear"' + (examDate ? "" : " disabled") + '>清除</button></div>') +
      '</section>' +
      '<section class="card settings-card">' +
      '<div class="settings-head"><span class="icon-tile green">' + ico("folder") + '</span><div><h2>数据</h2><p>备份只包含学习进度与设置，不包含题库。导入会覆盖当前进度。</p></div></div>' +
      settingRow("导出备份", "下载 JSON 文件，保存当前进度。",
        '<button type="button" class="btn btn-secondary btn-sm" data-action="export">' + ico("download") + '导出 JSON</button>') +
      settingRow("导入备份", "从 JSON 文件恢复；导入前会再次确认。",
        '<button type="button" class="btn btn-secondary btn-sm" data-action="import">' + ico("upload") + '选择文件</button>') +
      settingRow("清空学习记录", "删除全部答题记录、错题、收藏与设置，此操作无法撤销。",
        '<button type="button" class="btn btn-danger btn-sm" data-action="clear-data">' + ico("trash") + '清空记录</button>') +
      '</section>' +
      '<section class="card settings-card about-card">' +
      '<div class="settings-head"><span class="icon-tile rose">' + ico("info") + '</span><div><h2>关于</h2><p>本站为纯静态复习工具，双击即可使用。</p></div></div>' +
      '<div class="about-grid">' +
      '<div><span>题库</span><b>' + QUESTIONS.length + ' 题</b></div>' +
      '<div><span>覆盖</span><b>' + CHAPTERS.length + ' 章</b></div>' +
      '<div><span>构建</span><b>' + esc(META.buildAt || "2026-11-22") + '</b></div>' +
      '</div>' +
      '<p class="about-foot">版本 1.0 · 进度只存在本机浏览器 · 无账号、无上传。</p>' +
      '</section>' +
      '</div></div>';
  }

  /* ------------------------------------------------------------------ */
  /* 侧边栏                                                              */
  /* ------------------------------------------------------------------ */

  function renderSidebar(route) {
    var side = document.getElementById("sidebar");
    if (!side) return;
    var navActive = route === "quiz" ? "practice" : route === "memorize/run" ? "memorize" : route;
    var wrongN = wrongQuestions().length;
    var theme = resolvedTheme();
    var themeLabel = theme === "light" ? "深色模式" : "浅色模式";
    var themeIcon = theme === "light" ? "moon" : "sun";

    function item(href, key, label, iconName, badge) {
      var active = navActive === key;
      return '<a class="nav-item' + (active ? " active" : "") + '" href="' + href + '"' + (active ? ' aria-current="page"' : "") + ' title="' + label + '" aria-label="' + label + '">' +
        '<span class="nav-ico">' + ico(iconName) + '</span><span class="nav-label">' + label + '</span>' +
        (badge ? '<span class="nav-badge">' + badge + '</span>' : "") +
        '</a>';
    }

    side.innerHTML = '<div class="brand">' +
      '<span class="brand-mark">马</span>' +
      '<div class="brand-text"><b>' + esc(META.title || "马克思主义基本原理") + '</b><span>' + esc(META.subtitle || "2026 题库复习") + '</span></div>' +
      '</div>' +
      '<nav class="side-nav" aria-label="页面导航">' +
      item("#/home", "home", "首页", "home") +
      item("#/practice", "practice", "刷题", "practice") +
      item("#/wrong", "wrong", "错题本", "wrong", wrongN ? wrongN : "") +
      item("#/memorize", "memorize", "背题", "memorize") +
      item("#/stats", "stats", "统计", "stats") +
      '</nav>' +
      '<div class="side-foot">' +
      '<div class="side-note"><span class="status-dot"></span>进度自动保存在本机</div>' +
      '<div class="side-links">' +
      '<button type="button" class="side-link" data-action="toggle-theme" title="切换到' + themeLabel + '" aria-label="切换到' + themeLabel + '">' + ico(themeIcon) + '<span>' + themeLabel + '</span></button>' +
      '<a class="side-link' + (route === "settings" ? " active" : "") + '" href="#/settings"' + (route === "settings" ? ' aria-current="page"' : "") + ' title="设置与数据" aria-label="设置与数据">' + ico("settings") + '<span>设置与数据</span></a>' +
      '</div></div>';
  }

  /* ------------------------------------------------------------------ */
  /* 弹层、Toast                                                         */
  /* ------------------------------------------------------------------ */

  function openOverlay(html, type) {
    var root = document.getElementById("overlay-root");
    if (!root) return;
    root.innerHTML = '<div class="overlay" role="presentation"><div class="overlay-backdrop" data-action="close-overlay"></div>' + html + '</div>';
    UI.overlay = type || "modal";
    document.body.classList.add("overlay-open");
    var auto = root.querySelector("[data-autofocus]");
    if (auto) {
      setTimeout(function () { try { auto.focus({ preventScroll: true }); } catch (e) { auto.focus(); } }, 20);
    }
  }

  function closeOverlay() {
    var root = document.getElementById("overlay-root");
    if (!root) return;
    root.innerHTML = "";
    document.body.classList.remove("overlay-open");
    UI.overlay = null;
    UI.confirmHandler = null;
  }

  function openModal(title, body, actions, opts) {
    opts = opts || {};
    var html = '<div class="modal' + (opts.wide ? " modal-lg" : "") + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal-head"><div><div class="eyebrow">' + (opts.kicker || "DETAIL") + '</div><h3 id="modal-title">' + title + '</h3></div>' +
      '<button type="button" class="icon-btn" data-action="close-overlay" data-autofocus aria-label="关闭">' + ico("x") + '</button></div>' +
      '<div class="modal-body">' + body + '</div>' +
      (actions ? '<div class="modal-actions">' + actions + '</div>' : "") +
      '</div>';
    openOverlay(html, "modal");
  }

  function openConfirm(opts) {
    UI.confirmHandler = opts.onConfirm || null;
    var actions = '<button type="button" class="btn btn-secondary" data-action="close-overlay">取消</button>' +
      '<button type="button" class="btn ' + (opts.danger ? "btn-danger-solid" : "btn-primary") + '" data-action="confirm-action">' + esc(opts.confirmLabel || "确认") + '</button>';
    openModal(opts.title || "请确认",
      '<p class="confirm-desc">' + (opts.desc || "") + '</p>',
      actions, { kicker: opts.danger ? "WARNING" : "CONFIRM" });
  }

  function toast(message) {
    var root = document.getElementById("toast-root");
    if (!root) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 2200);
  }

  /* ------------------------------------------------------------------ */
  /* 组卷 / 启动                                                         */
  /* ------------------------------------------------------------------ */

  function go(hash, options) {
    if (location.hash === hash) {
      render({ top: true });
    } else {
      location.hash = hash;
    }
    if (options && options.toast) toast(options.toast);
  }

  function launchSession(descriptor) {
    var list = [];
    if (descriptor.kind === "ids") {
      list = (descriptor.ids || []).map(function (id) { return QMAP[id]; }).filter(Boolean);
    } else {
      list = sessionList(descriptor.cfg || defaultCfg("all"));
    }
    if (!list.length) {
      toast("当前条件下没有题目，请调整筛选条件");
      return;
    }
    UI.session = {
      list: list,
      idx: 0,
      pending: {},
      results: {},
      startedAt: Date.now(),
      endedAt: null,
      descriptor: copyObj(descriptor),
      mode: descriptor.mode || "quiz"
    };
    UI.mem = null;
    closeOverlay();
    if (getRoute() === "quiz") render({ top: true });
    else location.hash = "#/quiz";
  }

  function launchMemorize(descriptor) {
    var list = [];
    if (descriptor.kind === "ids") {
      list = (descriptor.ids || []).map(function (id) { return QMAP[id]; }).filter(Boolean);
    } else {
      list = sessionList(descriptor.cfg || defaultCfg("all"));
    }
    if (!list.length) {
      toast("当前条件下没有题目，请调整筛选条件");
      return;
    }
    UI.mem = {
      list: list,
      idx: 0,
      shown: false,
      ratings: {},
      startedAt: Date.now(),
      endedAt: null,
      descriptor: copyObj(descriptor)
    };
    UI.session = null;
    closeOverlay();
    if (getRoute() === "memorize/run") render({ top: true });
    else location.hash = "#/memorize/run";
  }

  function quickStart(kind) {
    if (kind === "memorize") { go("#/memorize"); return; }
    if (kind === "wrong") {
      var wrong = wrongQuestions();
      if (!wrong.length) { toast("错题本为空"); go("#/wrong"); return; }
      launchSession({ kind: "ids", ids: wrong.map(function (q) { return q.id; }), source: "wrong", mode: "review" });
      return;
    }
    var cfg = defaultCfg("all");
    if (kind === "unseen") { cfg.scope = "unseen"; cfg.order = "seq"; cfg.size = 20; }
    else if (kind === "random") { cfg.scope = "all"; cfg.order = "random"; cfg.size = 20; }
    else if (kind === "due") { cfg.scope = "due"; cfg.order = "seq"; cfg.size = 0; }
    launchSession({ kind: "pool", cfg: cfg, mode: "quiz" });
  }

  function startDueReview() {
    var cfg = defaultCfg("due");
    cfg.size = 0;
    launchSession({ kind: "pool", cfg: cfg, mode: "quiz" });
  }

  /* ------------------------------------------------------------------ */
  /* 练习操作                                                            */
  /* ------------------------------------------------------------------ */

  function gradeQuestion(q, picked) {
    var s = UI.session;
    if (!s || s.results[q.id]) return;
    picked = (picked || []).slice().sort();
    var checked;
    try {
      checked = Engine.check(q, picked);
    } catch (e) {
      var correct = String(q.answer || "").split("").sort().join("");
      checked = { ok: correct === picked.join(""), correct: String(q.answer || "").split("") };
    }
    s.results[q.id] = { picked: picked, checked: true, ok: !!checked.ok, correct: checked.correct || [] };
    delete s.pending[q.id];
    var rec = null;
    try {
      rec = Store.record(q.id, !!checked.ok, s.mode || "quiz");
      saveSafe();
      if (checked.ok && rec && num(rec.wrong) > 0 && num(rec.streak) >= 2) {
        Store.markMastered(q.id);
        saveSafe();
        toast("已连续答对 2 次，移出错题本");
      }
    } catch (e2) {
      toast("记录保存失败，请检查浏览器存储");
    }
    render();
  }

  function pickOption(key) {
    var s = UI.session;
    var q = currentQuestion();
    if (!s || !q || s.results[q.id]) return;
    if (q.type === "multiple") {
      var arr = (s.pending[q.id] || []).slice();
      var i = arr.indexOf(key);
      if (i >= 0) arr.splice(i, 1); else arr.push(key);
      arr.sort();
      s.pending[q.id] = arr;
      render();
    } else {
      gradeQuestion(q, [key]);
    }
  }

  function submitMultiple() {
    var s = UI.session;
    var q = currentQuestion();
    if (!s || !q) return;
    if (s.results[q.id]) return;
    var pending = s.pending[q.id] || [];
    if (!pending.length) { toast("请先选择至少一个选项"); return; }
    gradeQuestion(q, pending);
  }

  function nextQuestion() {
    var s = UI.session;
    if (!s) return;
    if (s.idx < s.list.length - 1) {
      s.idx++;
      render({ top: true });
    } else {
      s.endedAt = Date.now();
      render({ top: true });
    }
  }

  function prevQuestion() {
    var s = UI.session;
    if (!s) return;
    if (s.idx > 0) {
      s.idx--;
      render({ top: true });
    }
  }

  function toggleFavCurrent() {
    var q = null;
    if (getRoute() === "quiz" && UI.session && !UI.session.endedAt) q = currentQuestion();
    if (getRoute() === "memorize/run" && UI.mem && !UI.mem.endedAt) q = UI.mem.list[UI.mem.idx];
    if (!q) return;
    var added = false;
    try { added = Store.toggleFav(q.id); saveSafe(); } catch (e) { toast("收藏失败"); return; }
    toast(added ? "已收藏当前题目" : "已取消收藏");
    render();
  }

  function rateMem(known) {
    var m = UI.mem;
    if (!m || m.endedAt) return;
    var q = m.list[m.idx];
    if (!q) return;
    if (typeof m.ratings[q.id] !== "undefined") return;
    m.ratings[q.id] = known ? 1 : 0;
    try {
      Store.selfRate(q.id, !!known);
      saveSafe();
    } catch (e) {
      toast("记录保存失败，请检查浏览器存储");
    }
    if (m.idx < m.list.length - 1) {
      m.idx++;
      m.shown = false;
      render({ top: true });
    } else {
      m.endedAt = Date.now();
      render({ top: true });
    }
  }

  function memNext() {
    var m = UI.mem;
    if (!m) return;
    if (m.idx < m.list.length - 1) {
      m.idx++;
      m.shown = false;
      render({ top: true });
    } else {
      m.endedAt = Date.now();
      render({ top: true });
    }
  }

  function memPrev() {
    var m = UI.mem;
    if (!m) return;
    if (m.idx > 0) {
      m.idx--;
      m.shown = false;
      render({ top: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 数据导入导出                                                        */
  /* ------------------------------------------------------------------ */

  function exportBackup() {
    try {
      var text = Store.exportJSON();
      var blob = new Blob([text], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "mks-backup-" + todayISO().replace(/-/g, "") + ".json";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 300);
      toast("备份文件已导出");
    } catch (e) {
      toast("导出失败：" + (e && e.message ? e.message : "未知错误"));
    }
  }

  function beginImport() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.style.display = "none";
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (input.parentNode) input.parentNode.removeChild(input);
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || "");
        openConfirm({
          title: "导入备份",
          desc: "导入会用备份内容覆盖当前学习进度与设置。是否继续？",
          confirmLabel: "确认导入",
          onConfirm: function () {
            try {
              var res = Store.importJSON(text);
              saveSafe();
              ensureState();
              UI.session = null;
              UI.mem = null;
              applyShell();
              closeOverlay();
              render({ top: true });
              var imported = res && (res.imported || res.records);
              toast("导入成功" + (imported ? "，共 " + imported + " 条记录" : ""));
            } catch (err) {
              closeOverlay();
              toast("导入失败：" + (err && err.message ? err.message : "文件格式不正确"));
            }
          }
        });
      };
      reader.onerror = function () { toast("读取文件失败"); };
      reader.readAsText(file, "utf-8");
    });
    document.body.appendChild(input);
    input.click();
  }

  function clearData() {
    openConfirm({
      title: "清空学习记录",
      desc: "答题进度、错题本、收藏与设置都会被删除，题库不会受影响。此操作无法撤销。",
      confirmLabel: "确认清空",
      danger: true,
      onConfirm: function () {
        try {
          Store.resetAll();
          saveSafe();
          ensureState();
          UI.session = null;
          UI.mem = null;
          applyShell();
          closeOverlay();
          render({ top: true });
          toast("学习记录已清空");
        } catch (e) {
          toast("清空失败，请重试");
        }
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 路由渲染                                                            */
  /* ------------------------------------------------------------------ */

  function getRoute() {
    var raw = (location.hash || "").replace(/^#\/?/, "").trim();
    if (!raw) return "home";
    raw = raw.split("?")[0].replace(/\/+$/, "");
    return raw || "home";
  }

  var RENDERERS = {
    home: renderHome,
    practice: renderPractice,
    quiz: renderQuiz,
    wrong: renderWrong,
    memorize: renderMemorize,
    "memorize/run": renderMemRun,
    stats: renderStats,
    settings: renderSettings
  };

  function render(options) {
    options = options || {};
    var route = getRoute();
    if (route === "quiz" && !validSession()) {
      UI.session = null;
      UI.mem = UI.mem || null;
      if (location.hash !== "#/practice") location.hash = "#/practice";
      return;
    }
    if (route === "memorize/run" && !validMemSession()) {
      UI.mem = null;
      if (location.hash !== "#/memorize") location.hash = "#/memorize";
      return;
    }
    if (!RENDERERS[route]) route = "home";
    var prev = UI.lastRoute;
    if (prev && prev !== route) closeOverlay();
    UI.lastRoute = route;
    UI.route = route;
    var main = document.getElementById("main");
    if (!main) return;
    main.innerHTML = RENDERERS[route]();
    renderSidebar(route);
    if (options.top || prev !== route) {
      try { window.scrollTo({ top: 0, behavior: "auto" }); } catch (e) { window.scrollTo(0, 0); }
    }
  }

  /* ------------------------------------------------------------------ */
  /* 事件                                                                */
  /* ------------------------------------------------------------------ */

  function handleClick(e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");

    if (action === "close-overlay") { e.preventDefault(); closeOverlay(); return; }
    if (action === "confirm-action") {
      e.preventDefault();
      var fn = UI.confirmHandler;
      if (typeof fn === "function") { fn(); }
      return;
    }

    switch (action) {
      case "toggle-theme": {
        var next = resolvedTheme() === "light" ? "dark" : "light";
        settings().theme = next;
        saveSafe();
        applyShell();
        render();
        toast(next === "light" ? "已切换到浅色模式" : "已切换到深色模式");
        break;
      }
      case "quick":
        quickStart(el.getAttribute("data-kind"));
        break;
      case "start-due":
        startDueReview();
        break;
      case "refresh-home":
        render();
        toast("已刷新");
        break;
      case "chapter-go": {
        var ch = el.getAttribute("data-ch");
        UI.practiceCfg = defaultCfg("all");
        UI.practiceCfg.chapter = ch || "all";
        go("#/practice");
        break;
      }
      case "cfg-pill": {
        var target = el.getAttribute("data-target");
        var group = el.getAttribute("data-group");
        var value = el.getAttribute("data-value");
        var cfg = target === "memorize" ? UI.memCfg : UI.practiceCfg;
        if (group === "diff") cfg.diff = value === "all" ? "all" : Number(value);
        else if (group === "size") cfg.size = value === "all" ? 0 : Number(value);
        else if (group === "type" || group === "scope" || group === "order") cfg[group] = value;
        render();
        break;
      }
      case "practice-start":
        launchSession({ kind: "pool", cfg: copyObj(UI.practiceCfg), mode: "quiz" });
        break;
      case "memorize-start":
        launchMemorize({ kind: "pool", cfg: copyObj(UI.memCfg), mode: "memorize" });
        break;
      case "wrong-retry-all": {
        var allWrong = wrongQuestions();
        if (!allWrong.length) { toast("错题本为空"); break; }
        launchSession({ kind: "ids", ids: allWrong.map(function (q) { return q.id; }), source: "wrong", mode: "review" });
        break;
      }
      case "wrong-retry": {
        var rid = Number(el.getAttribute("data-id"));
        launchSession({ kind: "ids", ids: [rid], source: "wrong", mode: "review" });
        break;
      }
      case "wrong-master": {
        var mid = Number(el.getAttribute("data-id"));
        try { Store.markMastered(mid); saveSafe(); } catch (err) { toast("操作失败"); break; }
        toast("已移出错题本");
        render();
        break;
      }
      case "wrong-explain":
        openAnswerModal(Number(el.getAttribute("data-id")));
        break;
      case "wrong-clear":
        UI.wrongCfg = { q: "", type: "all", chapter: "all", diff: "all", sort: "wrong" };
        render();
        break;
      case "quiz-pick":
        pickOption(el.getAttribute("data-key"));
        break;
      case "quiz-submit":
        submitMultiple();
        break;
      case "quiz-next": {
        var cq = currentQuestion();
        if (!cq) break;
        if (UI.session && !UI.session.results[cq.id] && cq.type === "multiple") submitMultiple();
        else nextQuestion();
        break;
      }
      case "quiz-prev":
        prevQuestion();
        break;
      case "quiz-open-card":
        renderDrawer();
        break;
      case "quiz-jump": {
        var jump = Number(el.getAttribute("data-idx"));
        if (UI.session && jump >= 0 && jump < UI.session.list.length) {
          UI.session.idx = jump;
          closeOverlay();
          render({ top: true });
        }
        break;
      }
      case "quiz-fav":
        toggleFavCurrent();
        break;
      case "summary-retry-wrong": {
        var sessR = UI.session;
        if (!sessR) break;
        var wrongIds = [];
        sessR.list.forEach(function (q) {
          var r = sessR.results[q.id];
          if (r && !r.ok) wrongIds.push(q.id);
        });
        if (!wrongIds.length) break;
        for (var iw = wrongIds.length - 1; iw > 0; iw--) {
          var jw = Math.floor(Math.random() * (iw + 1));
          var tw = wrongIds[iw]; wrongIds[iw] = wrongIds[jw]; wrongIds[jw] = tw;
        }
        launchSession({ kind: "ids", ids: wrongIds, source: "wrong", mode: "review" });
        break;
      }
      case "summary-home":
        UI.session = null;
        go("#/home");
        break;
      case "summary-continue": {
        var sess = UI.session;
        if (!sess) break;
        var first = -1;
        for (var i = 0; i < sess.list.length; i++) {
          if (!sess.results[sess.list[i].id]) { first = i; break; }
        }
        if (first >= 0) { sess.idx = first; sess.endedAt = null; render({ top: true }); }
        break;
      }
      case "mem-show":
        if (UI.mem && !UI.mem.endedAt) { UI.mem.shown = true; render(); }
        break;
      case "mem-rate":
        rateMem(el.getAttribute("data-known") === "1");
        break;
      case "mem-prev":
        memPrev();
        break;
      case "mem-next":
        memNext();
        break;
      case "mem-continue": {
        var ms = UI.mem;
        if (!ms) break;
        var firstUnrated = -1;
        for (var j = 0; j < ms.list.length; j++) {
          if (typeof ms.ratings[ms.list[j].id] === "undefined") { firstUnrated = j; break; }
        }
        if (firstUnrated >= 0) { ms.idx = firstUnrated; ms.shown = false; ms.endedAt = null; render({ top: true }); }
        break;
      }
      case "settings-theme": {
        var tv = el.getAttribute("data-value");
        settings().theme = tv;
        saveSafe();
        applyShell();
        render();
        toast(tv === "system" ? "已跟随系统外观" : tv === "light" ? "已切换到浅色模式" : "已切换到深色模式");
        break;
      }
      case "settings-font": {
        var fv = Number(el.getAttribute("data-value")) || 1;
        settings().fontScale = fv;
        saveSafe();
        applyShell();
        render();
        toast("字号已调整");
        break;
      }
      case "exam-clear": {
        settings().examDate = null;
        saveSafe();
        render();
        toast("考试日期已清空");
        break;
      }
      case "export":
        exportBackup();
        break;
      case "import":
        beginImport();
        break;
      case "clear-data":
        clearData();
        break;
      case "suggest": {
        var kind = el.getAttribute("data-kind");
        var sch = el.getAttribute("data-ch");
        var sscope = el.getAttribute("data-scope");
        if (kind === "wrong") {
          UI.wrongCfg = { q: "", type: "all", chapter: sch || "all", diff: "all", sort: "wrong" };
          go("#/wrong");
        } else if (kind === "due") {
          startDueReview();
        } else {
          UI.practiceCfg = defaultCfg(sscope || "all");
          if (sch) UI.practiceCfg.chapter = sch;
          go("#/practice");
        }
        break;
      }
      default:
        break;
    }
  }

  function handleChange(e) {
    var t = e.target;
    if (!t) return;
    if (t.id === "practice-chapter") {
      UI.practiceCfg.chapter = t.value || "all";
      render();
      return;
    }
    if (t.id === "memorize-chapter") {
      UI.memCfg.chapter = t.value || "all";
      render();
      return;
    }
    if (t.id === "exam-date") {
      settings().examDate = t.value || null;
      saveSafe();
      render();
      toast(t.value ? "考试日期已保存" : "考试日期已清空");
      return;
    }
    var wf = t.getAttribute && t.getAttribute("data-wrong-filter");
    if (wf) {
      if (wf === "diff") UI.wrongCfg.diff = t.value;
      else UI.wrongCfg[wf] = t.value;
      refreshWrongList();
    }
  }

  function handleInput(e) {
    if (e.target && e.target.id === "wrong-search") {
      UI.wrongCfg.q = e.target.value;
      refreshWrongList();
    }
  }

  function tickTimers() {
    var els = document.querySelectorAll("[data-timer]");
    if (!els.length) return;
    var s = UI.session;
    var ms = s ? ((s.endedAt || Date.now()) - s.startedAt) : 0;
    for (var i = 0; i < els.length; i++) els[i].textContent = fmtDuration(ms);
  }

  function keyToOption(q, key) {
    var index = -1;
    if (/^[1-9]$/.test(key)) index = Number(key) - 1;
    else if (/^[a-zA-Z]$/.test(key)) index = key.toUpperCase().charCodeAt(0) - 65;
    if (q.type === "judge") {
      if (index < 0 || index > 1) return null;
      return index === 0 ? "是" : "否";
    }
    if (index < 0 || !q.options || index >= q.options.length) return null;
    return q.options[index].key;
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      if (UI.overlay) { e.preventDefault(); closeOverlay(); }
      return;
    }
    if (UI.overlay) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
    if ((e.key === "Enter" || e.key === " " || e.code === "Space") && (tag === "BUTTON" || tag === "A")) return;

    var route = UI.route;
    if (route === "quiz") {
      var s = UI.session;
      if (!s || s.endedAt) return;
      var q = currentQuestion();
      if (!q) return;
      var key = e.key;
      if (key === "Enter") {
        if (e.repeat) return;
        if (s.results[q.id]) { e.preventDefault(); nextQuestion(); }
        else if (q.type === "multiple") { e.preventDefault(); submitMultiple(); }
        else { e.preventDefault(); nextQuestion(); }
        return;
      }
      if (key === "ArrowLeft") { e.preventDefault(); prevQuestion(); return; }
      if (key === "ArrowRight") { e.preventDefault(); nextQuestion(); return; }
      if (key === "f" || key === "F") { e.preventDefault(); toggleFavCurrent(); return; }
      var picked = keyToOption(q, key);
      if (picked) {
        e.preventDefault();
        pickOption(picked);
      }
      return;
    }

    if (route === "memorize/run") {
      var m = UI.mem;
      if (!m || m.endedAt) return;
      var mq = m.list[m.idx];
      if (!mq) return;
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        if (!m.shown) { m.shown = true; render(); }
        return;
      }
      if (e.key === "1" || e.key === "2") {
        e.preventDefault();
        if (!m.shown) { toast("先按空格显示答案，再进行自评"); return; }
        if (typeof m.ratings[mq.id] === "undefined") rateMem(e.key === "1");
        return;
      }
      if (e.key === "ArrowLeft") { e.preventDefault(); memPrev(); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); memNext(); return; }
      if (e.key === "f" || e.key === "F") { e.preventDefault(); toggleFavCurrent(); }
    }
  }

  /* ------------------------------------------------------------------ */
  /* UI 对象与启动                                                       */
  /* ------------------------------------------------------------------ */

  var UI = window.UI = {
    session: null,
    mem: null,
    route: "",
    lastRoute: "",
    overlay: null,
    confirmHandler: null,
    practiceCfg: defaultCfg("all"),
    memCfg: defaultCfg("all"),
    wrongCfg: { q: "", type: "all", chapter: "all", diff: "all", sort: "wrong" }
  };

  function boot() {
    try {
      if (window.Store && typeof Store.load === "function") Store.load();
      ensureState();
    } catch (e) { /* 保持界面可渲染 */ }
    applyShell();
    window.addEventListener("hashchange", function () { render({ top: true }); });
    document.addEventListener("click", handleClick);
    document.addEventListener("change", handleChange);
    document.addEventListener("input", handleInput);
    document.addEventListener("keydown", handleKeyDown);
    setInterval(tickTimers, 1000);
    try {
      var mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)");
      if (mq) {
        var onChange = function () {
          if ((settings().theme || "dark") === "system") {
            applyShell();
            render();
          }
        };
        if (mq.addEventListener) mq.addEventListener("change", onChange);
        else if (mq.addListener) mq.addListener(onChange);
      }
    } catch (e) { /* 旧浏览器忽略 */ }
    if (!location.hash) {
      location.hash = "#/home";
    } else {
      render({ top: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
