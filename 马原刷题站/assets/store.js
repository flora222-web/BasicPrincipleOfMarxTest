/* store.js — localStorage 持久化
 * 结构：{ v:1, records:{ [qid]:{right,wrong,streak,last,box,due,ts,mem} }, fav:[], daily:{ "YYYY-MM-DD":n }, settings:{} }
 */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;
  var KEY = "mks.v1";

  function ls() {
    try {
      return typeof localStorage !== "undefined" && localStorage ? localStorage : null;
    } catch (e) { return null; }
  }

  function blank() {
    return { v: 1, records: {}, fav: [], daily: {}, settings: { examDate: null, theme: "dark", fontScale: 1 } };
  }

  function dayKey(ts) {
    var d = new Date(ts || Date.now());
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (dd < 10 ? "0" + dd : dd);
  }

  function normalize(obj) {
    var s = blank();
    if (!obj || typeof obj !== "object") return s;
    if (obj.records && typeof obj.records === "object") {
      for (var k in obj.records) {
        var r = obj.records[k];
        if (!r || typeof r !== "object") continue;
        s.records[k] = {
          right: r.right | 0, wrong: r.wrong | 0, streak: r.streak | 0,
          last: r.last | 0, box: Math.max(0, Math.min(5, r.box | 0)),
          due: +r.due || 0, ts: +r.ts || 0, mem: r.mem | 0
        };
      }
    }
    if (Array.isArray(obj.fav)) s.fav = obj.fav.filter(function (x) { return typeof x === "number"; });
    if (obj.daily && typeof obj.daily === "object") s.daily = obj.daily;
    if (obj.settings && typeof obj.settings === "object") {
      for (var j in s.settings) if (j in obj.settings) s.settings[j] = obj.settings[j];
    }
    return s;
  }

  var state = blank();

  function bump(now, mode) {
    var k = dayKey(now);
    var d = state.daily[k] || { n: 0, mem: 0 };
    if (mode === "memorize") d.mem++; else d.n++;
    state.daily[k] = d;
  }

  var Store = {
    key: KEY,
    get state() { return state; },
    dayKey: dayKey,

    load: function () {
      var raw = null;
      try { var L = ls(); if (L) raw = L.getItem(KEY); } catch (e) { raw = null; }
      if (raw) {
        try { state = normalize(JSON.parse(raw)); }
        catch (e) { state = blank(); Store.save(); }
      } else {
        state = blank();
      }
      return state;
    },

    save: function () {
      try { var L = ls(); if (L) L.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 隐私模式等 */ }
    },

    rec: function (qid) { return state.records[qid] || null; },

    /* 正常答题：ok=true/false */
    record: function (qid, ok, mode, now) {
      var r = state.records[qid] || { right: 0, wrong: 0, streak: 0, last: 0, box: 0, due: 0, ts: 0, mem: 0 };
      r.right += ok ? 1 : 0;
      r.wrong += ok ? 0 : 1;
      r.streak = ok ? r.streak + 1 : 0;
      var nx = root.SRS.next(r.box, !!ok, now);
      r.box = nx.box;
      r.due = nx.due;
      r.last = ok ? 1 : 0;
      r.ts = now || Date.now();
      state.records[qid] = r;
      bump(r.ts, "quiz");
      Store.save();
      return r;
    },

    /* 背题自评：只影响复习节奏，不计正确率、不进错题本 */
    selfRate: function (qid, known, now) {
      var r = state.records[qid] || { right: 0, wrong: 0, streak: 0, last: 0, box: 0, due: 0, ts: 0, mem: 0 };
      var nx = root.SRS.next(r.box, !!known, now);
      r.box = nx.box;
      r.due = nx.due;
      r.mem = known ? 1 : 0;
      r.ts = now || Date.now();
      state.records[qid] = r;
      bump(r.ts, "memorize");
      Store.save();
      return r;
    },

    toggleFav: function (qid) {
      var i = state.fav.indexOf(qid);
      if (i >= 0) state.fav.splice(i, 1); else state.fav.push(qid);
      Store.save();
      return state.fav.indexOf(qid) >= 0;
    },

    isFav: function (qid) { return state.fav.indexOf(qid) >= 0; },

    /* 标记已掌握：streak 拉满，移出错题本 */
    markMastered: function (qid) {
      var r = state.records[qid];
      if (!r) {
        r = { right: 0, wrong: 0, streak: 0, last: 1, box: 0, due: 0, ts: Date.now(), mem: 0 };
      }
      r.last = 1;
      r.streak = Math.max(2, r.streak || 0);
      state.records[qid] = r;
      Store.save();
      return r;
    },

    setSetting: function (k, v) {
      state.settings[k] = v;
      Store.save();
      return v;
    },

    resetAll: function () {
      state = blank();
      Store.save();
      return state;
    },

    exportJSON: function () { return JSON.stringify(state, null, 2); },

    importJSON: function (text) {
      var obj;
      try { obj = JSON.parse(text); } catch (e) { throw new Error("备份文件不是合法 JSON"); }
      if (!obj || typeof obj !== "object" || !obj.records || typeof obj.records !== "object") {
        throw new Error("备份文件格式不正确（缺少 records）");
      }
      state = normalize(obj);
      Store.save();
      return { ok: true, imported: Object.keys(state.records).length };
    }
  };

  root.Store = Store;
})();
