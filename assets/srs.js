/* srs.js — 间隔复习调度
 * 盒子模型：box = 已连续答对次数（0–5），对应间隔 1/2/4/7/15/30 天。
 */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;
  var DAY = 86400000;
  var INTERVALS = [1, 2, 4, 7, 15, 30];
  var MAX_BOX = INTERVALS.length - 1;

  function next(box, ok, now) {
    now = now || Date.now();
    var b = Math.max(0, Math.min(MAX_BOX, box | 0));
    if (!ok) return { box: 0, due: now + INTERVALS[0] * DAY };
    return { box: Math.min(MAX_BOX, b + 1), due: now + INTERVALS[b] * DAY };
  }

  function isDue(rec, now) {
    if (!rec) return false;
    now = now || Date.now();
    return (rec.due || 0) <= now;
  }

  function dueCount(records, now) {
    var n = 0;
    if (!records) return 0;
    for (var k in records) if (isDue(records[k], now)) n++;
    return n;
  }

  root.SRS = { INTERVALS: INTERVALS, DAY: DAY, next: next, isDue: isDue, dueCount: dueCount };
})();
