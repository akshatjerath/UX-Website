# Akshat Jerath, UX/UI portfolio
Static site for GitHub Pages. Plain HTML, CSS and JS. Pages live at the root (`index.html`, one page per case study).
- `css/`, `js/`: shared styles and scripts. `js/content.js` holds the details and diagram data.
- `fonts/`: self-hosted Barlow Semi Condensed (OFL).
- `img/`: images. `img/og/` and `img/og.jpg` are social images, linked by absolute URL, so keep their paths.
- `img/<project>/` and `img/cd/`: per-project images (`cd` is Critical Design).
- `docs/`: the CV and PDFs. `docs/notes/` holds editing notes (`editing-guide.md` is the old README).
- `_archive/`: unused files kept for safety. It is public on GitHub Pages (`.nojekyll`).
- Preview: `python -m http.server`, then open `http://localhost:8000/`.
