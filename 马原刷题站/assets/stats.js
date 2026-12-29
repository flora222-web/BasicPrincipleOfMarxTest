/* stats.js — 统计聚合
 * 时间一律按本地自然日；所有函数都接受可选 now，便于测试。
 */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;
  var DAY = 86400000;

  function dayKey(ts) {
    var d = new Date(ts || Date.now());
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (dd < 10 ? "0" + dd : dd);
  }

  function shortDate(ts) {
    var d = new Date(ts);
    var m = d.getMonth() + 1, dd = d.getDate();
    return (m < 10 ? "0" + m : m) + "/" + (dd < 10 ? "0" + dd : dd);
  }

  /* 支持传入 records 对象或整个 Store.state */
  function daily(recordsOrState) {
    if (recordsOrState && recordsOrState.daily) return recordsOrState.daily;
    return null;
  }

  function recordsOf(x) {
    if (!x) return {};
    if (x.records && typeof x.records === "object") return x.records;
    return x;
  }

  function overall(records, questions) {
    var r = recordsOf(records), done = 0, right = 0, wrong = 0, mastered = 0;
    for (var k in r) {
      var x = r[k];
      if (!x) continue;
      if ((x.right | 0) + (x.wrong | 0) > 0) {   // 只统计真正作答过的题（背题不算「已刷」）
        done++;
        if (x.last === 1) right++; else wrong++;
      }
      if ((x.streak | 0) >= 2) mastered++;
    }
    var total = questions ? questions.length : 0;
    return {
      done: done, total: total, right: right, wrong: wrong, mastered: mastered,
      accuracy: done ? Math.round((right / done) * 100) : 0
    };
  }

  function byChapter(questions, records) {
    var r = recordsOf(records);
    var qb = root.QB || {};
    var chapters = (qb.meta && qb.meta.chapters) || [];
    var map = {}, order = [];
    chapters.forEach(function (c) {
      map[c.key] = { ch: c.key, short: c.short, title: c.title, total: 0, done: 0, right: 0, wrong: 0, accuracy: 0 };
      order.push(c.key);
    });
    (questions || []).forEach(function (q) {
      var m = map[q.ch];
      if (!m) {
        m = map[q.ch] = { ch: q.ch, short: q.ch, title: q.ch, total: 0, done: 0, right: 0, wrong: 0, accuracy: 0 };
        order.push(q.ch);
      }
      m.total++;
      var x = r[q.id];
      if (x && (x.right | 0) + (x.wrong | 0) > 0) {
        m.done++;
        if (x.last === 1) m.right++; else m.wrong++;
      }
    });
    return order.map(function (k) {
      var m = map[k];
      m.accuracy = m.done ? Math.round((m.right / m.done) * 100) : 0;
      return m;
    });
  }

  function byType(questions, records) {
    var r = recordsOf(records);
    var out = {
      single: { total: 0, done: 0, right: 0, accuracy: 0 },
      multiple: { total: 0, done: 0, right: 0, accuracy: 0 },
      judge: { total: 0, done: 0, right: 0, accuracy: 0 }
    };
    (questions || []).forEach(function (q) {
      var b = out[q.type];
      if (!b) return;
      b.total++;
      var x = r[q.id];
      if (x && (x.right | 0) + (x.wrong | 0) > 0) { b.done++; if (x.last === 1) b.right++; }
    });
    for (var k in out) out[k].accuracy = out[k].done ? Math.round((out[k].right / out[k].done) * 100) : 0;
    return out;
  }

  function last14(recordsOrState, now) {
    now = now || Date.now();
    var d = daily(recordsOrState);
    var out = [];
    var base = new Date(now);
    base.setHours(0, 0, 0, 0);
    for (var i = 13; i >= 0; i--) {
      var ts = base.getTime() - i * DAY;
      var k = dayKey(ts);
      var v = 0;
      if (d && d[k]) v = (d[k].n | 0) + (d[k].mem | 0);
      out.push({ date: shortDate(ts), count: v, ts: ts });
    }
    return out;
  }

  function todayCount(recordsOrState, now) {
    now = now || Date.now();
    var d = daily(recordsOrState) || {};
    var v = d[dayKey(now)];
    return v ? (v.n | 0) + (v.mem | 0) : 0;
  }

  function streakDays(recordsOrState, now) {
    now = now || Date.now();
    var d = daily(recordsOrState) || {};
    var base = new Date(now);
    base.setHours(0, 0, 0, 0);
    var start = base.getTime();
    if (!d[dayKey(start)]) return 0;
    var n = 0;
    for (var i = 0; i < 3650; i++) {
      var ts = start - i * DAY;
      var v = d[dayKey(ts)];
      var c = v ? ((v.n | 0) + (v.mem | 0)) : 0;
      if (c > 0) n++; else break;
    }
    return n;
  }

  function weakest(list) {
    var cand = (list || []).filter(function (m) { return m.done >= 3; });
    if (!cand.length) return null;
    return cand.reduce(function (a, b) {
      if (b.accuracy !== a.accuracy) return b.accuracy < a.accuracy ? b : a;
      return b.done > a.done ? b : a;
    });
  }

  root.Stats = {
    overall: overall, byChapter: byChapter, byType: byType,
    last14: last14, todayCount: todayCount, streakDays: streakDays, weakest: weakest
  };
})();
