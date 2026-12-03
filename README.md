# Sourav · Portfolio

Plain HTML, CSS and vanilla JavaScript. No build step.

```
index.html
css/style.css
js/main.js
assets/
  resume.pdf   (built from resume/resume.tex)
  images/   (favicon, og-image, profile photo, project-*.jpg thumbnails)
resume/
  resume.tex   (LaTeX source of the resume)
```

## Run locally
1. Open the folder in VS Code and install the **Live Server** extension.
2. Right-click `index.html` → **Open with Live Server**.
(Or run `python3 -m http.server` in this folder and open http://localhost:8000.)

## Things you must replace
- **Photo:** your portrait is `assets/images/profile.jpg` (square, black & white, dark background). To change it, replace that file and keep the same name.
- **Project links:** Harbour and RogMitra.AI open their live demos, AdShield opens its demo video, and Lumen has both a Live Demo and a GitHub button.
- **Project images:** thumbnails are `assets/images/project-*.jpg` (1600×900). When you replace one, bump the `?v=` number on its `src` so browsers fetch the new file.
- **Resume:** edit `resume/resume.tex`, run `pdflatex resume.tex` in that folder, copy the PDF to `assets/resume.pdf` and bump `?v=` on the resume links.
- **Social preview:** after deploying, change `og:image` / `twitter:image` in `<head>` to an absolute URL, e.g. `https://USERNAME.github.io/REPO/assets/images/og-image.png`.

## Push to GitHub
```bash
git init
git add .
git commit -m "Add portfolio"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```

## Enable GitHub Pages
Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save.
Your site appears at `https://USERNAME.github.io/REPO/` after a minute. All paths are relative, so it works under a sub-path.
(Naming the repo `USERNAME.github.io` serves it at the root domain.)
