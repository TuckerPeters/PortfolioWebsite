# Tucker Peters Portfolio Website

Static personal site for [tuckerpeters.com](https://tuckerpeters.com). Netlify publishes the repository root with no build step.

## Local preview

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Files

- `index.html`, `styles.css`, `main.js` — site pages and behavior
- `assets/` — images and the Inter font
- `robots.txt`, `sitemap.xml`, `llms.txt` — crawler and citation files
- `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png` — icons
- `netlify.toml` — Netlify publish settings

The contact form uses Netlify Forms (`name="contact"`).
