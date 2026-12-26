// Helpers for motion.css.
const Motion = (() => {
  const TICK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const last = {}, boxes = new Map();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const say = (btn, text, tick) => { const s = document.createElement("span"); s.className = "lab"; s.textContent = text; if (tick) s.insertAdjacentHTML("afterbegin", TICK); btn.replaceChildren(s); };

  // Call after the tabs' "on" class changes. key remembers where the pill was, even if the tabs were redrawn.
  function glide(box, on, key, radius = "99px", still = false){
    if (!box || !box.offsetWidth) return;
    box.querySelector(":scope>.gl")?.remove(); box.classList.remove("gz");
    const bs = [...box.querySelectorAll(":scope>button")], cur = bs.find(b => b.classList.contains(on)); if (!cur) return;
    bs.forEach(b => b.style.transition = "none"); // read the finished "on" look, not one halfway through a fade
    const c = getComputedStyle(cur), look = { background: c.background, color: c.color, boxShadow: c.boxShadow };
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
    const g = document.createElement("div"), W = box.scrollWidth, H = box.clientHeight; g.className = "gl still"; g.setAttribute("aria-hidden", "true");
    g.style.width = W + "px"; g.style.height = H + "px";
    bs.forEach(b => { const x = document.createElement("span"), s = getComputedStyle(b); x.textContent = b.textContent;
      Object.assign(x.style, { position: "absolute", left: b.offsetLeft + "px", top: b.offsetTop + "px", width: b.offsetWidth + "px", height: b.offsetHeight + "px", display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", borderRadius: s.borderRadius, font: s.font, letterSpacing: s.letterSpacing, ...look }); g.append(x); });
    const l = cur.offsetLeft, r = W - l - cur.offsetWidth, t = cur.offsetTop, b = H - t - cur.offsetHeight, from = still ? [l, r] : last[key] || [l, r];
    g.style.clipPath = `inset(${t}px var(--r) ${b}px var(--l) round ${radius})`;
    const set = (a, z) => { g.style.setProperty("--l", a + "px"); g.style.setProperty("--r", z + "px"); };
    set(...from); box.append(g); box.classList.add("gz"); g.offsetWidth; g.classList.remove("still"); g.classList.toggle("back", l < from[0]); set(l, r); last[key] = [l, r]; bs.forEach(b => b.style.transition = "");
    boxes.set(key, [box, on, key, radius]);
  }
  const redraw = () => boxes.forEach(a => a[0].isConnected ? glide(...a, true) : boxes.delete(a[2]));
  addEventListener("resize", redraw); document.fonts?.ready.then(redraw);

  return { glide, wait, calm,
    busy(btn, text){ btn.disabled = true; btn.classList.add("busy"); say(btn, text); },
    reset(btn, text){ btn.disabled = false; btn.classList.remove("busy", "okd"); btn.textContent = text; },
    async done(btn, text, ms = 700){ btn.classList.remove("busy"); btn.classList.add("okd"); say(btn, text, true); await wait(ms); },
    count(el, to, dp){ if (calm || document.hidden) { el.textContent = to.toFixed(dp); return; } const t0 = performance.now(), from = parseFloat(el.textContent) || 0;
      const id = el._n = (el._n || 0) + 1;
      (function f(n){ if (id !== el._n) return; const x = Math.min(1, Math.max(0, (n - t0) / 900)); el.textContent = (from + (to - from) * (1 - (1 - x) ** 4)).toFixed(dp); if (x < 1) requestAnimationFrame(f); })(t0); },
    // Hold for 0.8s to act; a short tap still clicks as normal.
    hold(btn, act){ let t, fired = false; btn.classList.add("hold");
      const stop = () => { clearTimeout(t); btn.classList.remove("on"); };
      btn.addEventListener("pointerdown", e => { if (e.button) return; fired = false; btn.classList.add("on"); t = setTimeout(() => { fired = true; stop(); act(); }, 800); });
      ["pointerup", "pointercancel", "pointerleave"].forEach(k => btn.addEventListener(k, stop));
      btn.addEventListener("contextmenu", e => e.preventDefault());
      btn.addEventListener("click", e => { if (fired) { fired = false; e.stopImmediatePropagation(); } }); } };
})();
