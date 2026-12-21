// Optional refresh of the episode counts in the "Hear it yourself" section.
// The page ships with static counts (computed 21 Dec 2026); this only replaces them when
// luongnv.com/podcast/episodes.json loads and parses. Any failure leaves the static numbers.
// Routing mirrors luongnv.com/podcast/site.js (showOf/showKeyOf): stories are excluded,
// category "marketing" -> Marketing in AI Era Show, "daily" -> AI Gazette Show, the rest ->
// Build Wiz AI Show.
(function () {
  "use strict";
  if (!window.fetch || !document.querySelector) return;
  var STORY_SHOW = "Once Upon a Time Show";
  var STORY_FORMATS = ["bedtime-story", "storytelling"];

  function keyOf(e) {
    if (STORY_FORMATS.indexOf(e.format) !== -1 || e.show === STORY_SHOW) return "stories";
    if (e.category === "marketing") return "marketing";
    if (e.category === "daily") return "gazette";
    return "ai";
  }

  var ctrl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);

  fetch("https://luongnv.com/podcast/episodes.json", ctrl ? { signal: ctrl.signal } : {})
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      clearTimeout(timer);
      var eps = d && Array.isArray(d.episodes) ? d.episodes : null;
      if (!eps || !eps.length) return;
      var n = { ai: 0, gazette: 0, marketing: 0 }, seconds = 0;
      eps.forEach(function (e) {
        if (!e || typeof e !== "object") return;
        var k = keyOf(e);
        if (k === "stories") return;
        n[k] += 1;
        seconds += Number(e.duration_s) || 0;
      });
      var total = n.ai + n.gazette + n.marketing;
      if (!total) return;
      var changed = false;
      function set(el, value) {
        if (el && el.textContent !== String(value)) { el.textContent = String(value); changed = true; }
      }
      Object.keys(n).forEach(function (k) { set(document.querySelector('[data-show="' + k + '"]'), n[k]); });
      set(document.querySelector("[data-total]"), total);
      set(document.querySelector("[data-hours]"), Math.round(seconds / 3600));
      if (changed) {
        var stamp = document.getElementById("proof-stamp");
        if (stamp) stamp.textContent = "Episode counts are live from luongnv.com; the edition count is as of 21 December 2026.";
      }
    })
    .catch(function () { clearTimeout(timer); });
})();
