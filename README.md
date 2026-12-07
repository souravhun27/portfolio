# Sourav · Portfolio

Plain HTML, CSS and vanilla JavaScript. No build step.

```
index.html
css/style.css
js/main.js
assets/
  resume.pdf   (built from resume/resume.tex)
  images/   (favicon, og-image.jpg link preview, profile-*.webp, project-*-800/1600.webp thumbnails)
resume/
  resume.tex   (LaTeX source of the resume)
sitemap.xml
```

## Run locally
1. Open the folder in VS Code and install the **Live Server** extension.
2. Right-click `index.html` → **Open with Live Server**.
(Or run `python3 -m http.server` in this folder and open http://localhost:8000.)

## Things you must replace
- **Photo:** your portrait is `assets/images/profile-portrait-450.webp` and `profile-portrait-600.webp` (3:4). To change it, replace both files.
- **Project links:** Harbour and RogMitra.AI open their live demos, AdShield opens its demo video, and Lumen has both a Live Demo and a GitHub button.
- **Project images:** each thumbnail is two WebP files, `project-NAME-800.webp` and `project-NAME-1600.webp` (16:9). Phones load the small one. When you replace one, save both sizes; if you keep the same names, add a `?v=` number to the `src`/`srcset` so browsers fetch the new files.
- **Resume:** edit `resume/resume.tex`, run `pdflatex resume.tex` in that folder, copy the PDF to `assets/resume.pdf` and bump `?v=` on the resume links.
- **Social preview:** `assets/images/og-image.jpg` (1200×630) is the picture shown when the link is shared. `og:image` / `twitter:image` must stay absolute URLs including `/portfolio/`.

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

## Search and visitor stats
- `sitemap.xml` lists the site. Submit `https://souravhun.pages.dev/sitemap.xml` in Google Search Console
  (a `robots.txt` would have no effect, because GitHub Pages serves this site under `/portfolio/`, not the domain root).
- Visitor stats: create a free account at goatcounter.com, then in `index.html` replace `YOURCODE` in the
  commented GoatCounter script near the end of `<head>` and remove the comment markers around it.

## Dark mode
The site follows the visitor's light or dark setting automatically. Colours are CSS variables at the top of
`css/style.css`; the dark values are in the "Dark mode" block near the end.

## Fonts and the 404 page
- Fonts are self-hosted in `assets/fonts/` (DM Sans 400/500/600 and DM Serif Display regular + italic, SIL Open Font
  License), so the site makes no requests to Google and the headline font loads straight away.
- `404.html` is shown for any address that does not exist. A small script at the top sets the base path
  (`/portfolio/` on GitHub Pages, `/` on Cloudflare Pages) so its links work on both hosts and at any depth.

## Hosting
The main address is **https://souravhun.pages.dev** (Cloudflare Pages, project `souravhun`). It publishes
automatically from the `main` branch, with no build step. The same files are also published by GitHub Pages at
https://souravhun27.github.io/portfolio/ as a backup; the canonical link in `index.html` points search engines to the
Cloudflare address.

