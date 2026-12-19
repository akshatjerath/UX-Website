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
    // Branch map: six discs around ORRIRI. Hover, focus or tap a branch to float its products in the centre.
    const W = 1000, H = 640, CX = 500, CY = 320, hint = "Hover a branch to see what ORRIRI could make";
    const CUT = n => `img/orirri/cut/${n}.webp`;
    // [file, name, photo?]. Photos are shown as rounded rectangles, cutouts as floating objects.
    const SETS = {
      "Furniture": ["fur-armchair", [["fur-armchair", "Armchair"], ["fur-lounger", "Lounger"], ["fur-sideboard", "Sideboard"], ["fur-bookcase", "Bookcase"], ["fur-stool", "Stool"]]],
      "Pet": ["pet-cave-purple", [["pet-cave-purple", "Pet cave"], ["pet-cat-tower", "Cat tower"], ["pet-cat-bed", "Cat bed"], ["pet-feeder", "Feeder"], ["pet-cave-red", "Pet cave, red"]]],
      "Accessories": ["acc-fan", [["acc-fan", "Fan"], ["acc-neck-pillow", "Neck pillow"], ["acc-luggage-tag", "Luggage tag"], ["acc-belt", "Belt"], ["acc-earrings", "Earrings"]]],
      "Tech": ["tec-speaker", [["tec-speaker", "Speaker"], ["tec-phone-case", "Phone case"], ["tec-wrist-rest", "Wrist rest"]]],
      "Storage and wellness": ["sto-trolley", [["sto-trolley", "Trolley"], ["sto-candle", "Candle"], ["sto-diffuser", "Diffuser"], ["sto-seat-cushion", "Seat cushion"], ["sto-massager-photo", "Massager", 1]]],
      "Spaces": ["spc-panels-photo", [["spc-panels-photo", "Wall panels", 1], ["spc-park-photo", "Park", 1]], 1]
    };
    // Loose spots inside the centre circle (x%, y%, size%), by item count.
    const SPOTS = {
      5: [[50, 22, 27], [24, 44, 27], [76, 44, 27], [36, 68, 27], [64, 68, 27]],
      3: [[50, 28, 32], [30, 62, 32], [70, 62, 32]],
      2: [[50, 28, 44], [50, 66, 44]]
    };
    const POS = [[230, 120, 1.15], [770, 95, 1], [850, 345, 1.1], [720, 555, 1.2], [300, 545, 1], [135, 335, 1.1]];
    const orb = document.createElement("div"); orb.className = "orb";
    orb.innerHTML = '<svg class="orb-lines" viewBox="0 0 1000 640" aria-hidden="true"></svg><div class="orb-core"><div class="orb-def"><img src="img/orirri/logo.webp" width="192" height="80" alt="ORRIRI"><p></p></div><div class="orb-gal"></div></div><p class="orb-cap" aria-live="polite"></p><div class="orb-nodes"></div>';
    const lines = orb.querySelector("svg"), core = orb.querySelector(".orb-core"), gal = orb.querySelector(".orb-gal"), cap = orb.querySelector(".orb-cap"), holder = orb.querySelector(".orb-nodes");
    core.querySelector("p").textContent = hint;
    let cur = -1;
    const nodes = cats.map((c, i) => {
      const name = c.dataset.cat, set = SETS[name], P = POS[i % 6];
      const ln = document.createElementNS("http://www.w3.org/2000/svg", "path");
      ln.setAttribute("d", `M${CX} ${CY} Q${(CX + P[0]) / 2 + (P[1] - CY) * .18} ${(CY + P[1]) / 2 - (P[0] - CX) * .18} ${P[0]} ${P[1]}`); lines.append(ln);
      const b = document.createElement("button"); b.type = "button"; b.className = "orb-node" + (set[2] ? " photo" : ""); b.style.setProperty("--s", P[2]);
      b.style.setProperty("--l", P[0] / W * 100 + "%"); b.style.setProperty("--t", P[1] / H * 100 + "%");
      b.innerHTML = `<i><img src="${CUT(set[0])}" alt="" decoding="async"></i><span>${name}</span>`;
      b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", "false"); holder.append(b);
      return {b, ln, name, set};
    });
    const idle = () => {
      cur = -1;
      nodes.forEach(n => { n.b.setAttribute("aria-pressed", "false"); n.ln.classList.remove("on"); });
      orb.classList.remove("has"); gal.innerHTML = ""; cap.textContent = "";
    };
    const open = i => {
      if (i === cur) return; cur = i;
      nodes.forEach((n, k) => { n.b.setAttribute("aria-pressed", String(k === i)); n.ln.classList.toggle("on", k === i); });
      const {name, set} = nodes[i], items = set[1], spots = SPOTS[items.length];
      gal.innerHTML = "";
      items.forEach((it, k) => {
        const f = document.createElement("img"); f.src = CUT(it[0]); f.alt = it[1]; f.decoding = "async";
        f.className = "orb-p" + (it[2] ? " ph" : "");
        f.style.cssText = `--x:${spots[k][0]}%;--y:${spots[k][1]}%;--w:${spots[k][2]}%;--d:${k * 60}ms`;
        gal.append(f);
      });
      cap.innerHTML = `<b>${name}</b> ${items.map(it => it[1]).join(" · ")}`;
      orb.classList.add("has");
    };
    nodes.forEach((n, i) => {
      let touch = false;
      n.b.addEventListener("pointerdown", e => { touch = e.pointerType !== "mouse"; });
      n.b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") open(i); });
      n.b.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") idle(); });
      n.b.addEventListener("focus", () => { if (!touch) open(i); });
      n.b.addEventListener("blur", idle);
      n.b.addEventListener("click", () => { if (touch && cur === i) idle(); else open(i); touch = false; });
      n.b.addEventListener("keydown", e => { if (e.key === "Escape") idle(); });
    });
    core.addEventListener("click", idle);
    addEventListener("keydown", e => { if (e.key === "Escape") idle(); });
    ex.before(orb);
  }
})();
