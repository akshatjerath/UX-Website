/* Critical Design page: ecosystem block. Vanilla JS, no libraries. Every part has a no-JS fallback in the HTML/CSS.
   Inspired by React Bits: Scroll Stack (sticky stack, in CSS), Flip Card (3D flip, in CSS + a class toggle),
   Compare / image slider (native range input over two clipped images). Re-implemented in CSS/vanilla JS. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  // Missing image: hide it so the dashed box with the expected filename shows. Never fetch a substitute.
  const gone = i => { i.hidden = true; };
  $$(".eco img").forEach(i => { if (i.complete && i.naturalWidth === 0) gone(i); else i.addEventListener("error", () => gone(i)); });
  $$(".eco video").forEach(v => v.addEventListener("error", () => { v.hidden = true; }, true));

  // Show what's real: highlights data-kind="real", dims data-kind="madeup".
  const real = $("#eco-real");
  if (real){
    real.hidden = false;
    real.addEventListener("click", () => {
      const on = real.getAttribute("aria-pressed") !== "true";
      real.setAttribute("aria-pressed", String(on)); root.classList.toggle("eco-real", on);
    });
  }

  // Decision pins: one-line note in a popover. The notes also stay listed under the images.
  $$(".eco-pin").forEach(pin => {
    const note = $("#eco-note-" + pin.dataset.pin); if (!note) return;
    const pop = document.createElement("span"); pop.className = "eco-pop"; pop.setAttribute("role", "note"); pop.hidden = true;
    pop.textContent = note.textContent.trim(); pin.after(pop);
    const set = on => { pop.hidden = !on; pin.setAttribute("aria-expanded", String(on)); };
    pin.addEventListener("click", e => { e.stopPropagation(); set(pop.hidden); });
    pin.addEventListener("keydown", e => { if (e.key === "Escape") { set(false); } });
    document.addEventListener("click", e => { if (!pop.contains(e.target)) set(false); });
  });

  // D: futures wheel. The panel copies its text from the stacked cards (one source of truth).
  const panel = $("#eco-panel"), nodes = $$(".eco-node");
  if (panel && nodes.length){
    let cur = null;
    const close = back => {
      panel.hidden = true; panel.innerHTML = "";
      nodes.forEach(n => n.setAttribute("aria-expanded", "false"));
      if (back && cur) cur.focus(); cur = null;
    };
    const open = n => {
      if (cur === n) return close(true);
      const card = $("#eco-w-" + n.dataset.node); if (!card) return;
      nodes.forEach(x => x.setAttribute("aria-expanded", String(x === n))); cur = n;
      panel.innerHTML = card.innerHTML + '<button type="button">Close</button>';
      panel.hidden = false; $("button", panel).addEventListener("click", () => close(true));
    };
    nodes.forEach(n => {
      n.addEventListener("click", () => open(n));
      n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(n); } });
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) close(true); });
  }

  // E: drag sliders. Native range input sits over the images, so mouse, touch and arrow keys all work.
  const mq = matchMedia("(max-width: 639px)");
  $$("[data-cmp]").forEach(c => {
    const inp = $("input", c); inp.hidden = false;
    const set = () => c.style.setProperty("--pos", inp.value + "%");
    inp.addEventListener("input", set); set();
    const stack = () => c.toggleAttribute("data-stack", mq.matches);
    mq.addEventListener("change", stack); stack();
  });

  // F: flip cards. The hidden face is inert so it cannot be tabbed to or read twice.
  $$(".eco-card").forEach(card => {
    const btn = $("[data-flip]", card); if (!btn) return;
    const faces = $$(".eco-face", card); faces[0].classList.add("eco-front"); faces[1].classList.add("eco-back");
    const front = faces[0], back = faces[1];
    const sync = () => {
      const on = card.classList.contains("flipped");
      btn.setAttribute("aria-pressed", String(on)); btn.textContent = on ? "Show 2039" : "Show 2043";
      back.inert = !on; front.inert = on; back.setAttribute("aria-hidden", String(!on)); front.setAttribute("aria-hidden", String(on));
    };
    btn.addEventListener("click", () => { card.classList.toggle("flipped"); sync(); });
    sync();
  });

  // G: tabs with arrow keys
  $$("[data-tabs]").forEach(t => {
    const tabs = $$("[role=tab]", t), panels = $$("[role=tabpanel]", t);
    const pick = (i, focus) => {
      tabs.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((b, i) => {
      b.addEventListener("click", () => pick(i));
      b.addEventListener("keydown", e => {
        const k = {ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1}[e.key];
        if (k === undefined) return; e.preventDefault(); pick((k + tabs.length) % tabs.length, true);
      });
    });
    pick(0);
  });

  // H1: floor plan toggle
  const seg = $(".eco-dive .eco-seg");
  if (seg){
    const dive = seg.closest(".eco-dive"), views = $$("[data-planview]", dive), btns = $$("[data-plan]", seg);
    dive.classList.add("js-plan");
    const show = k => { views.forEach(v => { v.hidden = v.dataset.planview !== k; }); btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.plan === k))); };
    btns.forEach(b => b.addEventListener("click", () => show(b.dataset.plan))); show("today");
  }

  // H2: denial flow. One click per step; without JS every step and the receipt show.
  $$("[data-flow]").forEach(f => {
    const btn = $("[data-flow-next]", f), steps = $$("[data-fs]", f); if (!btn) return;
    f.classList.add("js-flow"); btn.hidden = false; let n = 0;
    const draw = () => {
      steps.forEach(s => s.classList.toggle("on", +s.dataset.fs <= n && n > 0));
      btn.textContent = n === 0 ? "Scan a pack" : n < 3 ? "Next step" : "Start again";
    };
    btn.addEventListener("click", () => { n = n >= 3 ? 0 : n + 1; draw(); });
    draw();
  });
})();
