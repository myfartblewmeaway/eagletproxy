"use strict";
(() => {
  const el = id => document.getElementById(id);
  el("password").focus();

  el("login").onsubmit = async e => {
    e.preventDefault();
    el("wrong").textContent = "Checking...";
    try {
      const reply = await fetch("/login", { method: "POST",
        headers: { "content-type": "application/json" }, body: JSON.stringify({ password: el("password").value }) });
      if (!reply.ok) {
        el("wrong").textContent = "Wrong password. Try again.";
        el("password").select();
        return;
      }
    } catch {
      el("wrong").textContent = "Couldn't reach the server.";
      return;
    }
    el("login").hidden = true;
    el("title").hidden = el("start").hidden = false;
    el("start").focus();
  };
  el("start").onclick = start;

  function start() {
    el("title").hidden = el("start").hidden = true;
    el("loader").hidden = false;

    // Warp speed: rush the background lines while loading, then put them back.
    const rushed = [...streaks];
    rushed.forEach(s => { s.v *= 7; });

    const length = 2600, began = performance.now();
    function step(now) {
      const t = Math.min(1, (now - began) / length);
      const eased = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      el("fill").style.transform = `scaleX(${eased})`;
      el("percent").textContent = Math.round(eased * 100) + "%";
      if (t < 1) return requestAnimationFrame(step);
      rushed.forEach(s => { s.v /= 7; });
      document.body.classList.remove("intro");
      el("intro").classList.add("done");
      el("url").focus();
      setTimeout(() => el("intro").remove(), 500);
    }
    requestAnimationFrame(step);
  }
})();
