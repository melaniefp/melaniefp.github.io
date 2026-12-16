# personal-webpage-v2

A static HTML/CSS/JS personal webpage whose design mimics the layout of
[jennwv.com](https://www.jennwv.com/index.html) (top nav, hero with portrait,
clean editorial typography), rewritten from scratch with an original
terracotta color palette.

## Editing your content

All the actual text on the site lives in plain Markdown files under
[`content/`](content/), so you can edit your bio, news, publications,
and patents without touching any HTML:

- `content/home-intro.md` — the "About me" paragraphs on the homepage hero
- `content/news.md` — the News list on the homepage
- `content/research.md` — research summary paragraph
- `content/research-talks.md` — Selected Talks (first 4 shown, the rest behind "Show more...")
- `content/research-publications.md` — Publications and Theses
- `content/patents.md` — Patents & Awards

Each HTML page has a `<div data-md="content/....md"></div>` placeholder;
`js/content-loader.js` fetches the Markdown file and renders it with
[marked.js](https://github.com/markedjs/marked) at page-load time. Standard
Markdown syntax works (headings `##`, bold `**text**`, links `[text](url)`,
lists `- item`), and raw HTML anchors like `<a id="thesis"></a>` are kept for
in-page jump links.

### Why there's also a `content-bundle.js`

Browsers flatly block `fetch()`/XHR of local files when a page is opened via
`file://` (e.g. double-clicking `index.html`) — this cannot be worked around
from JavaScript. To make the site work in that case too,
`content/content-bundle.js` is a generated file that embeds the text of every
`content/*.md` file as a plain `<script>`-loaded JS object (script tags *are*
allowed to load local files, unlike fetch/XHR). `js/content-loader.js` tries
`fetch()` first (so edits show up immediately when served over http/https)
and only falls back to this bundle if the fetch is blocked.

**You don't need to think about this if you always preview with
`start-site.bat`** — `serve.ps1` regenerates the bundle automatically every
time you start it. If you ever preview by double-clicking `index.html`
directly, run `.\build-content.ps1` first to refresh the bundle with your
latest edits.

## Running locally

Double-click **`start-site.bat`**. It launches a small built-in PowerShell
static server (no Python/Node install required), regenerates the content
bundle, and opens the site at http://localhost:8000 in your default browser.
Leave the console window open while previewing; close it (or Ctrl+C) to stop
the server.

Prefer the command line? Run:

```powershell
cd personal-webpage-v2
.\serve.ps1            # or: .\serve.ps1 -Port 8001
```

Once published to GitHub Pages (or any real web server), the site is served
over `http(s)://`, so the Markdown files load normally there via `fetch()`
without needing `serve.ps1` at all.

## Structure

```
index.html          Home page (hero + news + explore links)
research.html        Research page (loads content/research.md)
community.html        Community page (static HTML, same content as updated_web_1)
patents.html          Patents & Awards page (loads content/patents.md)
css/style.css         All styling
js/content-loader.js  Fetches + renders the Markdown files (with offline fallback)
content/*.md          Editable text content
content/content-bundle.js  Generated offline fallback (do not edit by hand)
images/portrait.jpg   Homepage portrait photo
serve.ps1             Local static server (rebuilds the bundle, used by start-site.bat)
build-content.ps1      Regenerates content/content-bundle.js from content/*.md
start-site.bat         Double-click to preview the site locally
```

Swap `images/portrait.jpg` for a different photo any time — just keep the
filename, or update the `src` in `index.html`.

