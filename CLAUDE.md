# CLAUDE.md

This file provides guidance when working with code in this repository.

## Commands

- `python3 -m http.server 8000` — preview the static site locally

There is no Node/Vite build. Do not restore `npm run build`. Netlify copies the root static files into `dist` because this project's UI publish directory is still `dist`.

## Architecture

Static HTML/CSS/JS site deployed on Netlify from the repository root.

- `index.html` — single-page site, including the Netlify contact form
- `styles.css` / `main.js` — presentation and client behavior
- `assets/` — images and font files
- `robots.txt`, `sitemap.xml`, `llms.txt` — served as real files from the site root

## Deployment

`netlify.toml` copies the root static files into `dist` and publishes that folder. There is no SPA catch-all redirect, so `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and `/assets/*` are served directly.
