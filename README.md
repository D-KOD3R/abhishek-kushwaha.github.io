# abhishek.routes

Personal site for **Abhishek Kushwaha** — routing engineer & self-hosted **Valhalla / OSRM** consultant.

Static site (HTML/CSS/JS, no build step). Designed to be hosted for free on **Cloudflare Pages**.

## Structure

```
index.html          Home — hero, services, stack, about preview, CTA
about.html          About me + timeline
work-with-me.html   Consulting packages, process, contact form
style.css           All styling (dark terminal/map theme)
script.js           Nav, scroll reveals, mailto contact form
assets/favicon.svg  Route-path favicon
_headers            Cloudflare Pages caching + security headers
```

## Deploy on Cloudflare Pages (free)

1. Push this repo to GitHub (already named `abhishek-kushwaha.github.io`).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Pick this repo. Build settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/`
4. Deploy. Cloudflare serves the static files from the edge and gives you a
   `*.pages.dev` URL; add your custom domain under **Custom domains** if you have one.

No build tooling, no dependencies — just static files.

## Local preview

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Editing

- Update copy directly in the `.html` files.
- Colors/fonts live in the `:root` block at the top of `style.css`.
- The contact form opens a pre-filled `mailto:` (works on static hosting). To use a
  real form backend later, point `#contactForm` at Cloudflare Pages Functions,
  Formspree, or similar.
