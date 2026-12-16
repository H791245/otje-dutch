# Otje: learn Dutch (A1 + A2)

An installable web app for iPhone. No build step, no accounts; progress stays on the phone.

## Try it on your iPhone (same Wi-Fi as this PC)
1. On the PC, in this folder: `python -m http.server 8317`
2. Find the PC's IPv4 address with `ipconfig`.
3. On the iPhone, open `http://<that address>:8317` in Safari.
4. Share button → **Add to Home Screen**.

Over plain `http` the app only works while the PC is serving it.

## Use it anywhere, offline
Put this folder on any HTTPS static host (GitHub Pages, Netlify, Cloudflare Pages),
open that address in Safari and Add to Home Screen. After the first load it works offline.
Progress is tied to the address, so it does not carry over from the Wi-Fi version.

## Progress
Saved on the phone, separately from the app files, so updates keep it. Deleting the home-screen icon or
clearing Safari website data can erase it: use ⚙️ → Back up progress and keep the text in Notes.

## Adding words
Edit `data-a1.js` / `data-a2.js`, then bump `CACHE` in `sw.js` and `VERSION` in `app.js`.

## Audio
Uses the iPhone's Dutch voice. If there is none: Settings → Accessibility → Spoken Content → Voices → Dutch.
