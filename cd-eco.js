/* Critical Design page (v4). Vanilla JS, no libraries. Every part has a no-JS fallback in the HTML/CSS.
   - How we worked: a stepper and one reader panel.
   - 2039 to 2043 grid: a vanilla port of React Bits' Pixel Transition (blocks cover the card, the image swaps, blocks clear). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rm = matchMedia("(prefers-reduced-motion: reduce)");

  // Our stance at 2039. One place, used everywhere the direction appears.
  const CD_DIRECTION = {
    label: "Year of intervention: 2039 \u00b7 Raise awareness",
    sentence: "We step in at 2039 to make people aware, before 2043 becomes normal."
  };
  $$("[data-dir]").forEach(el => { el.textContent = CD_DIRECTION[el.dataset.dir]; });

  // Missing image: hide it. Never fetch a substitute.
  const miss = i => { i.hidden = true; const c = i.closest(".px-card"); if (c && i.classList.contains("px-b")) c.classList.add("miss"); };
  $$(".eco img").forEach(i => { if (i.complete && i.naturalWidth === 0 && i.currentSrc) miss(i); else i.addEventListener("error", () => miss(i)); });

  // Problem: the truck drives and drops crates once, when the picture scrolls into view.
  const road = $(".cd-road");
  if (road && !rm.matches && "IntersectionObserver" in window){
    road.classList.add("armed");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      road.classList.add("play"); io.disconnect();
    }), {threshold: .5});
    io.observe(road);
  }

  // How we worked: stepper (tablist) + one reader panel. Phones show every card in a swipe row instead (CSS).
  const hw = $("[data-hw]");
  if (hw){
    const tabs = $$('[role="tab"]', hw), panels = $$('[role="tabpanel"]', hw);
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => p.toggleAttribute("data-on", k === i));
      $$("img[loading=lazy]", panels[i]).forEach(m => { m.loading = "eager"; });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => pick(i));
      t.addEventListener("keydown", e => {
        const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key];
        if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
        else if (e.key === "Home") { e.preventDefault(); pick(0, true); }
        else if (e.key === "End") { e.preventDefault(); pick(tabs.length - 1, true); }
      });
    });
  }

  // 2039 to 2043 grid: Pixel Transition. Blocks fill the card in random order, the image swaps, blocks clear.
  const COLS = 24, MS = 450;
  const cards = $$(".px-card"), eraBtns = $$("[data-era]");
  let era = "a";
  const state = c => c._s || (c._s = {hover: false, focus: false, pin: false, touch: false, shown: "a", raf: 0});
  const want = c => { const s = state(c); return era === "b" || s.hover || s.focus || s.pin ? "b" : "a"; };
  const apply = (c, yr) => {
    state(c).shown = yr; c.dataset.yr = yr;
    $(".px-a", c).setAttribute("aria-hidden", String(yr === "b")); $(".px-b", c).setAttribute("aria-hidden", String(yr !== "b"));
    $(".ca", c).setAttribute("aria-hidden", String(yr === "b")); $(".cb", c).setAttribute("aria-hidden", String(yr !== "b"));
    const a = $(".px-a", c), b = $(".px-b", c); // only the visible image carries alt text
    if (yr === "b"){ a.dataset.alt = a.alt || a.dataset.alt; a.alt = ""; b.alt = b.dataset.alt || ""; }
    else { b.dataset.alt = b.alt || b.dataset.alt; b.alt = ""; a.alt = a.dataset.alt || ""; }
  };
  const run = (c, to) => {
    const s = state(c);
    cancelAnimationFrame(s.raf); clearTimeout(s.fin); const cv = $(".px-cv", c); cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
    if (s.shown === to) return;
    if (rm.matches || !cv.getContext){ c.classList.add("fade"); apply(c, to); return; }
    const box = $(".px-media", c).getBoundingClientRect(), w = cv.width = Math.round(box.width), h = cv.height = Math.round(box.height);
    const bw = w / COLS, rows = Math.max(1, Math.round(h / bw)), bh = h / rows, half = MS / 2, ctx = cv.getContext("2d");
    const delay = Array.from({length: COLS * rows}, () => Math.random() * half);
    ctx.fillStyle = getComputedStyle(c).getPropertyValue("--leaf").trim() || "#9FC47A";
    let t0 = 0, swapped = false;
    const frame = now => {
      t0 = t0 || now; const t = now - t0;
      ctx.clearRect(0, 0, w, h);
      if (t >= half && !swapped){ swapped = true; apply(c, to); }
      for (let i = 0; i < delay.length; i++){
        const on = t < half ? delay[i] <= t : t < half + delay[i];
        if (on) ctx.fillRect(Math.floor((i % COLS) * bw), Math.floor(Math.floor(i / COLS) * bh), Math.ceil(bw) + 1, Math.ceil(bh) + 1);
      }
      if (t < MS) s.raf = requestAnimationFrame(frame); else { ctx.clearRect(0, 0, w, h); if (!swapped) apply(c, to); }
    };
    s.raf = requestAnimationFrame(frame);
    // Safety net: if frames stall (hidden tab), still land on the target year.
    s.fin = setTimeout(() => { cancelAnimationFrame(s.raf); ctx.clearRect(0, 0, w, h); if (s.shown !== to) apply(c, to); }, MS + 150);
  };
  const update = c => run(c, want(c));
  cards.forEach(c => {
    const s = state(c);
    c.addEventListener("pointerdown", e => { s.touch = e.pointerType === "touch"; });
    c.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; s.hover = true; update(c); });
    c.addEventListener("pointerleave", e => { if (e.pointerType === "touch") return; s.hover = false; update(c); });
    c.addEventListener("focus", () => { if (s.touch) return; s.focus = true; update(c); });
    c.addEventListener("blur", () => { s.focus = false; update(c); });
    c.addEventListener("keydown", () => { s.touch = false; });
    c.addEventListener("click", () => { if (!s.touch) return; s.pin = !s.pin; update(c); });
  });
  eraBtns.forEach(b => b.addEventListener("click", () => {
    era = b.dataset.era;
    eraBtns.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    cards.forEach((c, i) => { state(c).pin = false; setTimeout(() => update(c), rm.matches ? 0 : i * 40); });
  }));
})();
