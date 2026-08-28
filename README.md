# abhishek.routes

Personal site for **Abhishek Kushwaha** — routing engineer & self-hosted **Valhalla / OSRM** consultant.

Static site (HTML/CSS/JS, no build step). Designed to be hosted for free on **Cloudflare Pages**.

## Structure

```
index.html          Home — hero, services, work, currently, blog teaser, CTA
about.html          About me + timeline
work-with-me.html   Consulting packages, process, contact form
blog.html           Blog index (list of posts)
posts/              Individual blog posts (one HTML file each)
  _template.html    Copy this to start a new post
style.css           All styling (dark terminal/map theme)
script.js           Nav, scroll reveals, mailto form, routing background
assets/favicon.svg  Route-path favicon
assets/abhishek.jpg Portrait
_headers            Cloudflare Pages caching + security headers
```

## Adding a blog post

1. Copy `posts/_template.html` to `posts/your-slug.html`.
2. Edit the `<title>`, `<meta description>`, the `post-meta` date/read-time, the `<h1>`,
   and write your content inside `.post-body` (use `<h2>`, `<p>`, `<ul>`, `<pre>`, `<blockquote>`).
3. Add a card for it at the top of the list in `blog.html` (newest first) — copy an existing
   `<a class="post-card">` block and update the link, title, date and tags.
4. (Optional) Feature it on the home page by editing the "From the blog" section in `index.html`.

No build step — just commit the new file and the edited `blog.html`.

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
