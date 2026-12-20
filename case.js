/* Case-study pages: reveal on scroll, people-icon charts, hero tilt, play/pause clips, image viewer.
   Motion timings live in case.css (--t1 150ms, --t2 250ms, --t3 400ms). Everything still works with motion off. */
(() => {
  const root = document.documentElement;
  root.classList.remove("no-js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Draft notes show only off the live site, or with ?draft in the URL (same rule as content.js).
  const draft = !/github\.io$|akshatjerath\.com$/.test(location.hostname) || /[?&]draft\b/.test(location.search);
  if (!draft) document.querySelectorAll("[data-draft]").forEach(e => e.remove());
  else document.documentElement.classList.add("draft");

  // People-icon charts: <div class="dots" data-on="8"> draws 13 people, 8 lit.
  document.querySelectorAll(".dots").forEach(el => {
    const on = +el.dataset.on, total = +(el.dataset.of || 13);
    el.innerHTML = Array.from({length: total}, (_, i) =>
      `<svg viewBox="0 0 24 24" class="${i < on ? "on" : ""}" style="transition-delay:${i * 40}ms"><use href="#i-person"/></svg>`).join("");
  });

  // Staggered blocks: tag the children that rise in order (rules in MOTION.md).
  document.querySelectorAll("[data-stagger]").forEach(el =>
    el.querySelectorAll(el.dataset.stagger || ":scope > *").forEach((c, i) => { c.classList.add("s"); c.style.setProperty("--i", i); }));

  // Reveal once, as each block enters the screen.
  const items = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) items.forEach(e => e.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }),
      {rootMargin: "0px 0px -10% 0px"});
    items.forEach(e => io.observe(e));
  }

  // Ankur loop: steps 1 to 6 by themselves, every 3 s while on screen, and the text beside the ring follows. The six steps are buttons: pick one and the loop carries on from there. Reduced motion: no auto-advance.
  document.querySelectorAll("[data-lp]").forEach(lp => {
    const ring = lp.querySelector(".lp-ring"), arcs = lp.querySelectorAll(".arc"), btns = [...lp.querySelectorAll("[data-step]")];
    const n = lp.querySelector(".lp-c .n"), who = lp.querySelector(".lp-c .who"), title = lp.querySelector(".lp-side h3"), desc = lp.querySelector(".lp-side .desc");
    const pick = i => {
      const b = btns[i];
      ring.classList.add("focus");
      arcs.forEach((a, k) => a.classList.toggle("on", k === i));
      btns.forEach((x, k) => x.classList.toggle("on", k === i));
      n.textContent = i + 1; title.textContent = b.dataset.t; desc.textContent = b.dataset.d;
      who.textContent = b.dataset.who; who.classList.toggle("a", b.dataset.who.startsWith("Ankur"));
    };
    pick(0); ring.classList.remove("focus");
    let cur = 0, timer = 0, seen = false;
    const tick = () => { clearTimeout(timer); if (seen && !reduce) timer = setTimeout(() => { cur = (cur + 1) % btns.length; pick(cur); tick(); }, 3000); };
    // the six steps are buttons: click or Enter picks a step, and the loop carries on from there
    btns.forEach((b, i) => b.addEventListener("click", () => { cur = i; pick(i); tick(); }));
    if (!reduce) new IntersectionObserver(es => { seen = es[0].isIntersecting; tick(); }, {threshold: .4}).observe(lp);
  });


  // Critical Design · expiry clock (rules in MOTION.md). The clock sticks beside the timeline: its ring fills through each era,
  // the year flips like a split-flap board and the line under it names who holds the timer. Scroll back and it runs backwards.
  const flap = (el, text) => {
    const old = el.textContent; if (old === text) return;
    if (el.children.length !== text.length) el.innerHTML = [...text].map(ch => `<i>${ch}</i>`).join("");
    [...text].forEach((ch, k) => { const c = el.children[k]; if (c.textContent !== ch || old === ""){ c.textContent = ch; if (!reduce){ c.classList.remove("f"); void c.offsetWidth; c.classList.add("f"); } } });
  };
  document.querySelectorAll("[data-flap]").forEach(el => { const t = el.textContent; el.textContent = ""; flap(el, t); });
  const xc = document.querySelector("[data-xclock]");
  if (xc){
    // Scroll through a short pinned stage: the dial runs 1920 to 2031 across three eras, one era shown at a time.
    const pin = document.querySelector("[data-xpin]"), spine = pin.querySelector(".xt-spine"), eras = [...spine.querySelectorAll(".xt-era")];
    const yr = xc.querySelector("[data-flap]"), unit = xc.querySelector("[data-unit]"), holder = xc.querySelector("[data-holder]");
    const WHO = {past: "Physics", present: "Distance", near: "The lab"};
    const ticks = xc.querySelector(".xt-ticks"); // one tick per near-future signal, 15 in all
    ticks.innerHTML = Array.from({length: 15}, (_, i) => { const a = i / 15 * 2 * Math.PI - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      return `<line x1="${100 + c * 91}" y1="${100 + s * 91}" x2="${100 + c * 98}" y2="${100 + s * 98}" style="transition-delay:${Math.min(i, 5) * 80}ms"/>`; }).join("");
    const pinned = () => !reduce && innerWidth > 900;
    const sync = () => pin.classList.toggle("on", pinned());
    let queued = false;
    const draw = () => {
      queued = false; let cur = eras[0], t = 0;
      if (pin.classList.contains("on")){
        const r = pin.getBoundingClientRect(), p = Math.max(0, Math.min(.999, -r.top / Math.max(1, r.height - innerHeight)));
        const i = Math.min(eras.length - 1, Math.floor(p * eras.length)); cur = eras[i]; t = p * eras.length - i;
        eras.forEach(e => e.classList.toggle("on", e === cur));
      } else {
        const mid = innerHeight * .45; // stacked: follow the era in view
        eras.forEach(e => { const b = e.getBoundingClientRect(); if (b.top <= mid){ cur = e; t = Math.max(0, Math.min(1, (mid - b.top) / b.height)); } });
      }
      const k = cur.dataset.era, from = +cur.dataset.from, to = +cur.dataset.to;
      if (xc.dataset.era !== k){ xc.dataset.era = k; holder.textContent = WHO[k]; }
      flap(yr, String(Math.round(from + (to - from) * t))); unit.textContent = "year"; xc.style.setProperty("--fillp", t);
    };
    addEventListener("scroll", () => { if (!queued){ queued = true; requestAnimationFrame(draw); } }, {passive: true});
    addEventListener("resize", () => { sync(); draw(); }); sync(); draw();
  }
  // Scenario dial: once in view, the crate counts down from 30 days while its ring drains (CSS).
  const xd = document.querySelector("[data-xs-days]");
  if (xd){
    const run = () => { if (reduce) return flap(xd, "D-01"); let d = 30; const iv = setInterval(() => { d--; flap(xd, "D-" + String(d).padStart(2, "0")); if (d <= 1) clearInterval(iv); }, 80); };
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting){ o.disconnect(); run(); } }, {threshold: .4}).observe(xd);
  }

  // Smooth scrolling (Lenis). Off for anyone who asks for less motion.
  let lenis = null;
  if (!reduce && window.Lenis) window.lenis = lenis = new Lenis({autoRaf: true, anchors: {offset: -90}});
  const goTo = el => {
    const h = (el.closest("section") || el).querySelector("h2.words"); // a section reached by link shows its heading whole
    if (h) h.classList.add("in", "jump");
    return lenis ? lenis.scrollTo(el, {offset: -90}) : el.scrollIntoView({behavior: reduce ? "auto" : "smooth", block: "start"});
  };

  // Side nav: React Bits' Branched Menu (sections open into a trunk with a curved branch per item)
  // plus Line Sidebar's proximity effect (items near the cursor slide and brighten). Built from <section data-nav="Group|Label">.
  const secs = [...document.querySelectorAll("section[data-nav]")];
  if (secs.length){
    const groups = [];
    secs.forEach(s => {
      const [g, label] = s.dataset.nav.split("|"), target = s.querySelector("[id]") || s;
      let grp = groups.find(x => x.g === g); if (!grp) groups.push(grp = {g, items: []});
      grp.items.push({label, target, sec: s});
    });
    const T = 6, R = 9, EX = 26, ROW = 36, PAD = 4, y = k => PAD + k * ROW + ROW / 2;
    const nav = document.createElement("nav");
    nav.className = "bm"; nav.setAttribute("aria-label", "On this page");
    nav.innerHTML = '<span class="bm-mark" aria-hidden="true"></span>' + groups.map((grp, gi) => {
      const n = grp.items.length, h = PAD * 2 + n * ROW;
      const base = `M${T} 0 V${y(n - 1) - R}` + grp.items.map((_, k) => ` M${T} ${y(k) - R} A${R} ${R} 0 0 0 ${T + R} ${y(k)} H${EX}`).join("");
      const reach = grp.items.map((_, k) => `<path class="bm-reach" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M${T} 0 V${y(k) - R} A${R} ${R} 0 0 0 ${T + R} ${y(k)} H${EX}"/>`).join("");
      return `<div class="bm-sec"><button type="button" class="bm-head" aria-expanded="false">${grp.g}</button><div class="bm-body"><div class="bm-fold"><div class="bm-tree">
        <svg width="${EX}" height="${h}" aria-hidden="true"><path class="bm-base" d="${base}"/>${reach}</svg>
        ${grp.items.map((it, k) => `<a class="bm-item" href="#${it.target.id || ""}" data-g="${gi}" data-k="${k}"><span>${it.label}</span></a>`).join("")}</div></div></div></div>`;
    }).join("");
    document.body.appendChild(nav);
    // Below 1200px the side nav is hidden, so long pages (<main data-toc>) get the same sections as a short list after the intro.
    const mainEl = document.querySelector("main[data-toc]"), intro = mainEl && mainEl.querySelector("section");
    if (intro){
      const toc = document.createElement("nav");
      toc.className = "toc wrap"; toc.setAttribute("aria-label", "On this page");
      toc.innerHTML = '<p class="toc-t">On this page</p>' + groups.map(grp => `<p class="toc-g"><b>${grp.g}</b>${grp.items.filter(it => it.target.id).map(it => `<a href="#${it.target.id}">${it.label}</a>`).join("")}</p>`).join("");
      toc.addEventListener("click", e => { const a = e.target.closest("a"); const t = a && document.getElementById(a.hash.slice(1)); if (t){ e.preventDefault(); goTo(t); } });
      intro.after(toc);
    }
    const mark = nav.querySelector(".bm-mark"), secEls = [...nav.querySelectorAll(".bm-sec")], links = [...nav.querySelectorAll(".bm-item")];
    const open = gi => secEls.forEach((s, i) => { s.classList.toggle("open", i === gi); s.querySelector(".bm-head").setAttribute("aria-expanded", String(i === gi)); });
    const setActive = (gi, k) => {
      open(gi);
      links.forEach(a => { const on = +a.dataset.g === gi && +a.dataset.k === k; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
      secEls.forEach((s, i) => s.querySelectorAll(".bm-reach").forEach((p, pk) => p.setAttribute("stroke-dashoffset", i === gi && pk === k ? "0" : "1")));
      const head = secEls[gi].querySelector(".bm-head");
      const place = () => { mark.style.top = head.offsetTop + (head.offsetHeight - 16) / 2 + "px"; mark.classList.add("on"); };
      place(); setTimeout(place, 320);  // again once the other groups have folded (300 ms)
    };
    secEls.forEach((s, gi) => s.querySelector(".bm-head").addEventListener("click", () => goTo(groups[gi].items[0].target)));
    links.forEach(a => a.addEventListener("click", e => { e.preventDefault(); goTo(groups[+a.dataset.g].items[+a.dataset.k].target); }));
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      groups.forEach((grp, gi) => grp.items.forEach((it, k) => { if (it.sec === e.target) setActive(gi, k); }));
    }), {rootMargin: "-40% 0px -55% 0px"});
    secs.forEach(s => spy.observe(s));
    setActive(0, 0);
    // proximity: one rAF loop eases each item's --fx toward how close the pointer is
    if (!reduce){
      const tgt = links.map(() => 0), cur = links.map(() => 0); let raf = 0;
      const tick = () => {
        let moving = false;
        links.forEach((a, i) => { cur[i] += (tgt[i] - cur[i]) * .2; if (Math.abs(tgt[i] - cur[i]) > .002) moving = true; else cur[i] = tgt[i]; a.style.setProperty("--fx", cur[i].toFixed(3)); });
        raf = moving ? requestAnimationFrame(tick) : 0;
      };
      nav.addEventListener("pointermove", e => {
        links.forEach((a, i) => { const r = a.getBoundingClientRect(), d = Math.abs(e.clientY - (r.top + r.height / 2)); const p = Math.max(0, 1 - d / 70); tgt[i] = p * p * (3 - 2 * p); });
        if (!raf) raf = requestAnimationFrame(tick);
      });
      nav.addEventListener("pointerleave", () => { tgt.fill(0); if (!raf) raf = requestAnimationFrame(tick); });
    }
  }

  // Journey (iterations, builds, order flow): plays through the steps by itself, click a step to jump, or pause it. Without this script every step is listed.
  document.querySelectorAll("[data-journey]").forEach(jr => {
    const steps = [...jr.querySelectorAll(".jr-step")], dots = [...jr.querySelectorAll(".jr-dot")], play = jr.querySelector("[data-jr=play]");
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0, playing = !rm, t = 0;
    const tick = () => { clearTimeout(t); if (playing) t = setTimeout(() => show(at + 1), 5500); };
    const show = i => {
      at = (i + steps.length) % steps.length;
      steps.forEach((s, k) => { s.hidden = k !== at; });
      dots.forEach((d, k) => { d.setAttribute("aria-current", k === at ? "step" : "false"); d.classList.toggle("done", k < at); });
      jr.style.setProperty("--at", at); tick();
    };
    const sync = () => { play.textContent = playing ? "Pause" : "Play"; play.setAttribute("aria-pressed", String(playing)); };
    jr.classList.add("on");
    dots.forEach((d, k) => d.addEventListener("click", () => { playing = false; sync(); show(k); }));
    jr.querySelector("[data-jr=prev]").addEventListener("click", () => { playing = false; sync(); show(at - 1); });
    jr.querySelector("[data-jr=next]").addEventListener("click", () => { playing = false; sync(); show(at + 1); });
    play.addEventListener("click", () => { playing = !playing; sync(); tick(); });
    new IntersectionObserver(es => { if (es[0].isIntersecting) tick(); else clearTimeout(t); }, {threshold: .3}).observe(jr);
    sync(); show(0);
  });

  // Journey frames: several screens per step rotate inside one fixed frame, each with a sticker caption.
  document.querySelectorAll(".jr-fig.multi").forEach(fig => {
    const fr = [...fig.querySelectorAll(".fr")]; if (fr.length < 2) return;
    fig.classList.add("sl"); let i = 0, hold = false;
    const dots = document.createElement("div"); dots.className = "sl-dots";
    fr.forEach((f, k) => { const d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", "Show screen " + (k + 1)); d.addEventListener("click", () => show(k)); dots.append(d); });
    fig.append(dots);
    const show = k => { i = k; fr.forEach((f, n) => f.classList.toggle("on", n === k)); [...dots.children].forEach((d, n) => d.setAttribute("aria-current", String(n === k))); };
    show(0);
    fig.addEventListener("mouseenter", () => hold = true); fig.addEventListener("mouseleave", () => hold = false);
    if (!reduce) setInterval(() => { if (!hold && !fig.closest(".jr-step")?.hidden && !document.hidden) show((i + 1) % fr.length); }, 2800);
  });
  // Scroll Expand: the film grows as you scroll into it, then its words arrive. Skipped for reduced motion, where the film and text sit side by side.
  document.querySelectorAll("[data-scroll-expand]").forEach(sec => {
    if (reduce) return;
    sec.classList.add("se-on");
    sec.querySelector(".film").insertAdjacentHTML("beforeend", '<p class="film-hint" aria-hidden="true">Keep scrolling</p>');
    let q = 0;
    const draw = () => {
      q = 0;
      const r = sec.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (sec.offsetHeight - innerHeight)));
      sec.style.setProperty("--e", Math.min(1, p / .55).toFixed(3));
      sec.style.setProperty("--sh", Math.min(1, Math.max(0, (p - .5) / .35)).toFixed(3));
      sec.toggleAttribute("data-open", p > .8);
    };
    addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(draw); }, {passive: true}); addEventListener("resize", draw); draw();
  });

  // Heavy video: nothing downloads until it scrolls into view, and it only autoplays on larger screens without data saver or reduced motion.
  // Otherwise the poster stays and the play control still works.
  const light = reduce || matchMedia("(max-width: 699px)").matches || !!(navigator.connection && navigator.connection.saveData);
  document.querySelectorAll("video[autoplay]").forEach(v => { if (reduce){ v.removeAttribute("autoplay"); v.pause(); } });
  if (!light) document.querySelectorAll("video[data-lazy]").forEach(v => {
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting){ o.disconnect(); v.play().catch(() => {}); } }, {rootMargin: "150px"}).observe(v);
  });

  // Stroke Text (after React Bits' Stroke Text): each letter's outline draws in, one after another, then the fill wipes across.
  // Point at it to play it again.
  document.querySelectorAll("[data-stroke-text]").forEach(svg => {
    const NS = "http://www.w3.org/2000/svg", word = svg.dataset.strokeText, FS = 200, id = "st-" + Math.random().toString(36).slice(2, 7);
    const probe = document.createElementNS(NS, "text");
    probe.setAttribute("font-size", FS); probe.setAttribute("letter-spacing", -0.01 * FS); probe.setAttribute("y", FS); probe.textContent = word;
    svg.appendChild(probe);
    const build = () => {
      const b = probe.getBBox(); if (!b.width) return;
      const xs = [...word].map((_, i) => probe.getStartPositionOfChar(i).x);
      svg.setAttribute("viewBox", `${b.x - 8} ${b.y + FS * .12} ${b.width + 16} ${b.height * .82}`);
      svg.innerHTML = `<defs><clipPath id="${id}"><rect class="st-wipe" x="${b.x - 8}" y="${b.y}" width="${b.width + 16}" height="${b.height + 20}"/></clipPath></defs>
        <g class="st-fill" clip-path="url(#${id})">${[...word].map((ch, i) => `<text x="${xs[i]}" y="${FS}" font-size="${FS}">${ch}</text>`).join("")}</g>
        <g class="st-stroke">${[...word].map((ch, i) => `<text x="${xs[i]}" y="${FS}" font-size="${FS}" style="--i:${i}">${ch}</text>`).join("")}</g>`;
      if (reduce) return svg.classList.add("st-done");
      const play = () => { svg.classList.remove("st-go"); void svg.getBoundingClientRect(); svg.classList.add("st-go"); };
      play(); svg.addEventListener("pointerenter", play);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(build);
  });

  // Hero: the three phones lean a little toward the pointer. Desktop pointers only.
  const stage = document.querySelector("[data-tilt]");
  if (stage && !reduce && matchMedia("(hover: hover) and (pointer: fine)").matches){
    const hero = stage.closest("section"), ph = stage.querySelectorAll(".phone");
    const base = [...ph].map(p => getComputedStyle(p).transform === "none" ? "" : getComputedStyle(p).transform);
    let raf = 0;
    hero.addEventListener("pointermove", e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        ph.forEach((p, i) => p.style.transform = `${base[i]} translate3d(${x * (12 + i * 6)}px, ${y * 10}px, 0) rotateY(${x * 6}deg) rotateX(${-y * 4}deg)`);
      });
    });
    hero.addEventListener("pointerleave", () => ph.forEach(p => p.style.transform = ""));
  }

  // ID badges and platform cards lean toward the pointer; small buttons get pulled a little. Desktop pointers only.
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches){
    document.querySelectorAll(".idc, .pcard").forEach(c => {
      const k = c.classList.contains("idc") ? 12 : 6;
      c.addEventListener("pointermove", e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
        c.style.setProperty("--ry", (x - .5) * k + "deg"); c.style.setProperty("--rx", (.5 - y) * k * .7 + "deg");
      });
      c.addEventListener("pointerleave", () => ["--rx", "--ry"].forEach(p => c.style.removeProperty(p)));
    });
    document.querySelectorAll("[data-magnet]").forEach(m => {
      const area = m.closest(".pcard") || m;
      area.addEventListener("pointermove", e => { const r = m.getBoundingClientRect(); const c = v => Math.max(-14, Math.min(14, v * .2)); m.style.translate = `${c(e.clientX - r.left - r.width / 2)}px ${c(e.clientY - r.top - r.height / 2)}px`; });
      area.addEventListener("pointerleave", () => m.style.translate = "");
    });
  }

  // Clips: muted loops that play only while on screen. The button pauses them (WCAG 2.2.2).
  document.querySelectorAll("[data-play]").forEach(btn => {
    const v = btn.closest("figure").querySelector("video");
    let userPaused = light; // light: reduced motion, a phone or data saver, so the poster stays until Play is pressed
    const paint = () => { btn.textContent = v.paused ? "▶ Play" : "❚❚ Pause"; btn.setAttribute("aria-pressed", String(!v.paused)); };
    btn.addEventListener("click", () => { if (v.paused){ userPaused = false; v.play(); } else { userPaused = true; v.pause(); } });
    v.addEventListener("play", paint); v.addEventListener("pause", paint); paint();
    new IntersectionObserver(es => { if (es[0].isIntersecting && !userPaused) v.play().catch(() => {}); else if (!es[0].isIntersecting) v.pause(); }, {threshold: .3}).observe(v);
  });

  // Numbers count up once they're on screen: <b data-count="13">13</b>. The final value is already in the HTML.
  document.querySelectorAll("[data-count]").forEach(el => {
    if (reduce) return;
    const to = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "", dec = +(el.dataset.dec || 0), loc = el.closest(".grg") ? "en-GB" : "en-IN";
    const fmt = n => pre + n.toLocaleString(loc, {minimumFractionDigits: dec, maximumFractionDigits: dec}) + suf;
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return; o.disconnect();
      const t0 = performance.now(), D = 900;
      // The rAF timestamp can be earlier than t0, so clamp p to 0..1. The last frame writes the exact final value.
      const step = now => { const p = Math.max(0, Math.min(1, (now - t0) / D)), e = 1 - Math.pow(1 - p, 3); el.textContent = p < 1 ? fmt(to * e) : fmt(to); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, {threshold: .6}).observe(el);
  });

  // Section headings rise word by word as they enter. It is a short timed animation that starts the moment the heading is on screen,
  // not tied to scroll, so a heading is fully readable almost at once. The words stay real text with real spaces, also across a line break.
  document.querySelectorAll(".csp h2").forEach(h => {
    if (h.closest("[data-research]") || h.classList.contains("sr")) return;
    h.querySelectorAll("br").forEach(br => br.after(" ")); // a line break must not glue two words together for screen readers
    if (reduce) return;
    let n = 0;
    const wrap = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--w", n++); s.textContent = w; frag.append(s); } });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== "BR") wrap(c);
    });
    wrap(h); h.classList.add("words");
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting){ o.disconnect(); h.classList.add("in"); } }).observe(h);
  });

  // Corners: previous and next project, always one click away.
  const ORDER = [["ankur.html", "Ankur"], ["savvy.html", "SAVVY"], ["angry-toast.html", "Angry Toast"], ["critical-design.html", "Critical Design"], ["greggs.html", "Greggs 2050"], ["orirri.html", "ORRIRI 2030"]];
  const page = location.pathname.split("/").pop().replace(/^savvy-(ios|android)\.html$/, "savvy.html");
  const here = ORDER.findIndex(([f]) => page === f);
  if (here >= 0){
    const HOME = ["index.html", "Home"], prev = ORDER[here - 1] || HOME, next = ORDER[here + 1] || ["index.html#about", "About"]; // the ends lead home, no wrap-around
    document.body.insertAdjacentHTML("beforeend", `<nav class="pn" aria-label="Other projects">
      <a class="pn-a prev" href="${prev[0]}"><span aria-hidden="true">←</span><span><small>Previous</small>${prev[1]}</span></a>
      <span class="pn-count">Project ${here + 1} of ${ORDER.length}</span>
      <a class="pn-a next" href="${next[0]}"><span><small>Next</small>${next[1]}</span><span aria-hidden="true">→</span></a></nav>`);
  }

  // Enlarge a diagram: the inline SVG is copied into a scrollable dialog so small labels can be read.
  document.querySelectorAll("[data-enlarge]").forEach(b => b.addEventListener("click", () => {
    const src = document.querySelector(b.dataset.enlarge); if (!src) return;
    const d = document.createElement("dialog"); d.className = "lb"; d.setAttribute("aria-label", "Enlarged diagram");
    d.innerHTML = '<div class="lb-in"><div class="lb-scroll"></div><div class="lb-bar"><span>Scroll to pan</span><button type="button">Close</button></div></div>';
    const c = src.cloneNode(true); c.removeAttribute("class"); c.style.cssText = "display:block;width:1100px;max-width:none;height:auto;background:var(--w-bg)";
    d.querySelector(".lb-scroll").appendChild(c);
    d.querySelector("button").addEventListener("click", () => d.close());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { b.focus(); d.remove(); });
    document.body.appendChild(d); d.showModal();
  }));

  // Image viewer for the iteration strip.
  const lb = document.getElementById("lb");
  if (lb){
    const img = document.getElementById("lbImg"), cap = document.getElementById("lbCap");
    document.querySelectorAll("[data-lb]").forEach(b => b.addEventListener("click", () => {
      img.src = b.dataset.lb; img.alt = b.querySelector("img")?.alt || ""; cap.textContent = b.dataset.cap || "";
      lb.showModal();
    }));
    document.getElementById("lbClose").addEventListener("click", () => lb.close());
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  }
})();
