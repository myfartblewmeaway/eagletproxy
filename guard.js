"use strict";
(() => {
  // Deterrent only: browser menus still open the developer tools.
  addEventListener("contextmenu", e => { if (!e.target.closest("input")) e.preventDefault(); }, true);
  addEventListener("keydown", e => {
    const key = e.code.replace("Key", "");
    const tools = (e.ctrlKey && e.shiftKey || e.metaKey && e.altKey) && ["I", "J", "C"].includes(key);
    const source = (e.ctrlKey || e.metaKey) && ["U", "S"].includes(key);
    if (e.code === "F12" || tools || source) { e.preventDefault(); e.stopPropagation(); }
  }, true);
})();
