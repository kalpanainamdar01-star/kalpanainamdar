/* Runs synchronously in <head> BEFORE the first paint. If the visitor has a non-English
   language saved, it hides the page until main.js finishes translating — so they never
   see a flash of English first. A fail-safe reveals the page even if translation stalls. */
(function () {
  try {
    var l = localStorage.getItem('vmpb_lang');
    if (l && l !== 'en') {
      var d = document.documentElement;
      d.className += (d.className ? ' ' : '') + 'gt-pre';
      window.setTimeout(function () { if (d.classList) d.classList.remove('gt-pre'); }, 3000);
    }
  } catch (e) { /* ignore */ }
})();
