// Final screens viewer. Without this script every screen is listed with its caption.
(() => {
  const root = document.querySelector(".viewer");
  if (!root) return;
  const tabs = [...root.querySelectorAll(".v-tabs button")], views = [...root.querySelectorAll("figure")];
  let at = 0;
  const show = i => {
    at = (i + views.length) % views.length;
    views.forEach((v, j) => { v.hidden = j !== at; });
    tabs.forEach((t, j) => t.setAttribute("aria-pressed", String(j === at)));
  };
  root.querySelectorAll("[hidden]").forEach(e => { e.hidden = false; });
  tabs.forEach((t, i) => t.addEventListener("click", () => show(i)));
  root.querySelectorAll("[data-step]").forEach(b => b.addEventListener("click", () => show(at + +b.dataset.step)));
  root.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") show(at + 1);
    else if (e.key === "ArrowLeft") show(at - 1);
  });
  show(0);
})();
