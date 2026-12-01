// Persona cards turn over; the final screens turn like a wheel on their own. Without this script both stay plain.
(() => {
  document.querySelectorAll(".pcd-btn").forEach(b => b.addEventListener("click", () => {
    b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"));
  }));
  const g = document.querySelector(".ffs");
  if (!g) return;
  const li = [...g.children], n = li.length, rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pos = 0, tgt = null, hold = false, off = !rm, drag = null, vis = true, last = performance.now();
  g.classList.add("cg");
  const draw = () => {
    const sm = g.clientWidth < 640, step = sm ? g.clientWidth * .5 : Math.min(g.clientWidth * .3, 380), cut = sm ? 1.5 : 2.6;
    li.forEach((el, i) => {
      let d = ((i - pos) % n + n) % n; if (d > n / 2) d -= n;
      const a = Math.abs(d);
      el.style.transform = `translate3d(calc(-50% + ${d * step}px),0,${-a * (sm ? 90 : 150)}px) rotateY(${-d * (sm ? 16 : 24)}deg) scale(${1 - Math.min(a, 3) * .05})`;
      el.style.opacity = a > cut ? 0 : 1 - a * (sm ? .35 : .2);
      el.style.zIndex = 100 - Math.round(a * 10);
      el.style.pointerEvents = a > cut ? "none" : "auto";
      el.classList.toggle("on", a < .5);
    });
  };
  const tick = t => {
    const dt = Math.min((t - last) / 1000, .1); last = t;
    if (vis) {
      if (tgt !== null) { pos += (tgt - pos) * .14; if (Math.abs(tgt - pos) < .003) { pos = tgt; tgt = null; } }
      else if (off && !hold && !drag) pos += dt * .22;
      draw();
    }
    requestAnimationFrame(tick);
  };
  const nav = document.createElement("div"); nav.className = "cg-nav";
  nav.innerHTML = '<button type="button" aria-label="Previous screen">←</button><button type="button" aria-pressed="false">' + (rm ? "Play" : "Pause") + '</button><button type="button" aria-label="Next screen">→</button>';
  g.after(nav);
  const [pv, pl, nx] = nav.children, go = d => { tgt = Math.round(pos) + d; };
  pv.onclick = () => go(-1); nx.onclick = () => go(1);
  pl.onclick = () => { off = !off; pl.textContent = off ? "Pause" : "Play"; };
  g.addEventListener("mouseenter", () => { hold = true; }); g.addEventListener("mouseleave", () => { hold = false; });
  g.addEventListener("focusin", () => { hold = true; }); g.addEventListener("focusout", () => { hold = false; });
  g.addEventListener("keydown", e => { if (e.key === "ArrowRight") { go(1); e.preventDefault(); } else if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); } });
  g.addEventListener("pointerdown", e => { drag = { x: e.clientX, p: pos }; tgt = null; g.setPointerCapture(e.pointerId); });
  g.addEventListener("pointermove", e => { if (drag) pos = drag.p - (e.clientX - drag.x) / (g.clientWidth < 640 ? g.clientWidth * .5 : Math.min(g.clientWidth * .3, 380)); });
  const end = () => { if (drag) { drag = null; tgt = Math.round(pos); } };
  g.addEventListener("pointerup", end); g.addEventListener("pointercancel", end);
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(g);
  draw(); requestAnimationFrame(tick);
})();
