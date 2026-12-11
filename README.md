# mateus.

![preview](public/og.png)

A quiet, one-column portfolio in English and Portuguese that is also a small instrument. Every word of the intro is a note: hover it on desktop or tap it on mobile. Reaching out (GitHub, LinkedIn or email) plays the whole melody while each word lights up as it is sung.

**→ [coutinho98.github.io](https://coutinho98.github.io)**

## Stack

- React 19 + Vite, one small hand-written stylesheet ([`src/index.css`](src/index.css)), Geist and Caveat from Google Fonts
- Web Audio API, with no samples: every sound is synthesized from oscillators in [`src/lib/pentatonic.js`](src/lib/pentatonic.js)
- Copy in [`src/content.js`](src/content.js): each intro is 30 words, one per note of the melody

## Run it

```bash
npm install
npm run dev
```

Pushing to `main` deploys to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
