/* engine.js — 组卷过滤 + 判分 */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;

  function store() { return root.Store || null; }

  function pool() {
    var qb = root.QB;
    return qb && Array.isArray(qb.questions) ? qb.questions : [];
  }

  function matchScope(q, scope) {
    var S = store();
    var r = S ? S.rec(q.id) : null;
    switch (scope) {
      case "unseen": return !r || ((r.right | 0) + (r.wrong | 0)) === 0;
      case "wrong": return !!(r && r.last === 0 && (r.wrong | 0) > 0);
      case "fav": return !!(S && S.isFav(q.id));
      case "due": return !!(r && root.SRS.isDue(r));
      case "memorized": return !!(r && r.mem);
      case "all":
      default: return true;
    }
  }

  function buildSession(opt) {
    opt = opt || {};
    var f = opt.filter || {};
    var types = f.types && f.types.length ? f.types : null;
    var chapters = f.chapters && f.chapters.length ? f.chapters : null;
    var diff = f.difficulty && f.difficulty.length ? f.difficulty : null;
    var scope = f.scope || "all";

    var list = pool().filter(function (q) {
      if (types && types.indexOf(q.type) < 0) return false;
      if (chapters && chapters.indexOf(q.ch) < 0) return false;
      if (diff && diff.indexOf(q.difficulty) < 0) return false;
      return matchScope(q, scope);
    });

    if (opt.order === "random") {
      for (var i = list.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = list[i]; list[i] = list[j]; list[j] = t;
      }
    }

    var size = opt.size | 0;
    if (size > 0) list = list.slice(0, size);
    return { list: list, idx: 0 };
  }

  function norm(keys) {
    if (!keys) return "";
    if (typeof keys === "string") keys = keys.split("");
    return keys.slice().map(function (k) { return String(k).trim(); })
      .filter(Boolean).sort().join("");
  }

  function check(q, picked) {
    if (!q) return { ok: false, correct: [] };
    var answer = q.answer || "";
    var correct = q.type === "judge" ? [answer] : answer.split("");
    return { ok: norm(answer) === norm(picked), correct: correct };
  }

  root.Engine = { buildSession: buildSession, check: check };
})();
