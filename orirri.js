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
  // Background picture drifts down as the page scrolls (static for reduced motion)
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let q = false;
    const bg = () => { q = false; const m = document.documentElement.scrollHeight - innerHeight; document.body.style.setProperty("--bgy", (m > 0 ? scrollY / m * 100 : 0).toFixed(1) + "%"); };
    addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(bg); } }, { passive: true });
    bg();
  }
})();
