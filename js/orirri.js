// Click-to-load ad and scroll expand. Without this script the page reads the same and the YouTube link works.
(() => {
  document.querySelectorAll("[data-yt]").forEach(b => b.addEventListener("click", () => {
    const f = document.createElement("iframe");
    Object.assign(f, { className: "x-yt", title: "Nomad concept ad", allow: "autoplay; encrypted-media; picture-in-picture", allowFullscreen: true,
      src: `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0` });
    b.replaceWith(f);
    f.focus();
  }));
  // Scroll expand, after React Bits' Scroll Expand: the poster opens out as it scrolls into view.
  const xp = document.querySelector("[data-expand]");
  if (xp && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let queued = false;
    const draw = () => {
      queued = false;
      const top = xp.getBoundingClientRect().top;
      xp.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * .8))).toFixed(3));
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
    draw();
  }
  // Other products: one category at a time. Without this script every category is listed.
  const ex = document.querySelector("[data-explorer]");
  if (ex) {
    const cats = [...ex.querySelectorAll(".pcat")], tabs = document.createElement("div");
    tabs.className = "pt-tabs"; tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Choose a category");
    cats.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c.dataset.cat; b.addEventListener("click", () => show(i)); tabs.append(b); });
    ex.before(tabs); ex.classList.add("on");
    const show = i => { cats.forEach((c, k) => c.classList.toggle("on", k === i)); [...tabs.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); };
    show(0);
    // Bubble map (wide screens): hover a branch to see what could be made and a short note in the middle.
    const W = 1000, H = 640, CX = 500, CY = 320, RX = 330, RY = 235, hint = "Hover a branch to see what ORRIRI could make";
    const orb = document.createElement("div"); orb.className = "orb";
    orb.innerHTML = '<svg class="orb-lines" viewBox="0 0 1000 640" aria-hidden="true"></svg><div class="orb-core"><img src="img/orirri/logo.webp" width="192" height="80" alt="ORRIRI"><p></p></div><div class="orb-prods"></div>';
    const lines = orb.querySelector("svg"), core = orb.querySelector(".orb-core"), prods = orb.querySelector(".orb-prods"), note = core.querySelector("p");
    note.textContent = hint;
    const nodes = cats.map((c, i) => {
      // Loose, uneven spots (x, y, size) so it reads as a hand-drawn bubble map, not a ring.
      const P = [[230,120,1.2],[770,95,.95],[850,345,1.1],[720,555,1.25],[300,545,1],[135,335,1.15]][i % 6];
      const x = P[0], y = P[1], a = Math.atan2(y - CY, x - CX);
      const ln = document.createElementNS("http://www.w3.org/2000/svg", "path"); ln.setAttribute("d", `M${CX} ${CY} Q${(CX + x) / 2 + (y - CY) * .18} ${(CY + y) / 2 - (x - CX) * .18} ${x} ${y}`); lines.append(ln);
      const b = document.createElement("button"); b.type = "button"; b.className = "orb-node"; b.style.setProperty("--s", P[2]); b.innerHTML = `<img src="${c.querySelector("img").src}" alt=""><span>${c.dataset.cat}</span>`; b.setAttribute("aria-label", c.dataset.cat); b.setAttribute("aria-pressed", "false");
      b.style.left = x / W * 100 + "%"; b.style.top = y / H * 100 + "%";
      const open = () => {
        nodes.forEach((n, k) => { n.b.setAttribute("aria-pressed", String(k === i)); n.ln.classList.toggle("on", k === i); });
        const caps = [...c.querySelectorAll("figcaption")].map(f => f.textContent);
        core.innerHTML = `<b>${c.dataset.cat}</b><span>${caps.join(", ")}</span><span>AI-generated concepts</span>`;
        prods.innerHTML = "";
        [...c.querySelectorAll("img")].forEach((im, k, all) => {
          const spread = 50, th = a + (k - (all.length - 1) / 2) * spread * Math.PI / 180, f = document.createElement("figure"); f.className = "orb-p";
          f.style.left = `calc(${x / W * 100}% + ${Math.cos(th) * 150}px)`; f.style.top = `calc(${y / H * 100}% + ${Math.sin(th) * 150}px)`;
          const m = document.createElement("img"); m.src = im.currentSrc || im.src; m.alt = im.alt; f.append(m); prods.append(f);
        });
      };
      const idle = () => { nodes.forEach(n => { n.b.setAttribute("aria-pressed", "false"); n.ln.classList.remove("on"); }); prods.innerHTML = ""; core.innerHTML = '<img src="img/orirri/logo.webp" width="192" height="80" alt="ORRIRI"><p></p>'; core.querySelector("p").textContent = hint; };
      b.addEventListener("mouseenter", open); b.addEventListener("focus", open); b.addEventListener("click", open);
      b.addEventListener("mouseleave", idle); b.addEventListener("blur", idle);
      orb.append(b); return {b, ln};
    });
    ex.before(orb);
  }
})();
