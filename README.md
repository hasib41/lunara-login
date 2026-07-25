# Lunara — Sign In

An atmospheric, awwwards-leaning **glassmorphism sign-in page** set over a moonlit
desert. A frosted card floats above a full moon while a camel caravan crosses the
ridge, stardust drifts, and shooting stars streak the sky. Depth cues respond to
the pointer — layered **parallax**, subtle **card tilt**, and a light **sheen**
that tracks the cursor — and the *Sign In* button is a little door a stickman
walks through before it settles into a success check.

Built with **vanilla JavaScript and CSS** — no framework, **zero runtime
dependencies**. Vite is used only for the dev server and the production build.

![Lunara preview](./preview.jpg)

## Highlights

- **Layered parallax** — sky, caravan, dune and blowing sand shift on separate
  depth planes that follow the cursor and keep a slow ambient drift when it's
  still.
- **Canvas stardust** — hundreds of glowing particles on a single canvas (one
  pre-rendered glow sprite, additive blending). Move the pointer and the dust
  parts and brightens around it.
- **Shooting stars** — streaks fire across the upper sky on a randomized cadence,
  with the occasional double.
- **Card tilt + cursor sheen** — the glass card tilts toward the pointer with an
  eased follow while a specular highlight glides across it.
- **Door-walk submit** — on sign-in the button's door swings open, a stickman
  walks through the threshold, and it resolves to an aqua success check.
- **Form micro-interactions** — floating labels, show/hide password, remember-me
  toggle, and social sign-in buttons.
- **Accessible & considerate** — semantic form markup, `aria-*` state on the
  password toggle and status line, keyboard-friendly, and a full
  `prefers-reduced-motion` fallback (particles and pointer effects disabled).
- **Performance-minded** — animates only `transform` / `opacity`, one shared
  `requestAnimationFrame` loop drives parallax, tilt and the dust canvas.

## Tech

- [Vite](https://vitejs.dev/) — dev server & build (dev dependency only)
- Vanilla JS (ES modules) + modern CSS (custom properties, `backdrop-filter`, canvas)
- [Poppins](https://fonts.google.com/specimen/Poppins) via Google Fonts

## Getting started

```bash
npm install      # install Vite
npm run dev      # start the dev server (hot reload)
npm run build    # production build → dist/
npm run preview  # serve the built dist/ locally
```

Then open the URL Vite prints (default http://localhost:5173).

## Project structure

```
lunara-login/
├── index.html        # markup for the scene + login card
├── style.css         # design tokens, layout, glass card, animations
├── app.js            # parallax/tilt/sheen, stardust canvas, form interactions
├── bg.jpg            # moonlit desert background (deepest plane)
├── caravan.webp      # camel caravan crossing the ridge
├── dune.webp         # nearest foreground dune
├── sand.webp         # wind-blown sand wisps
├── vite.config.js
├── package.json
└── LICENSE
```

## Deploying

`npm run build` emits a fully static `dist/`. Host it anywhere (Netlify, Vercel,
GitHub Pages, any static server). `base: './'` in `vite.config.js` keeps asset
URLs relative, so the build also works when served from a sub-path such as
GitHub Pages (`https://<user>.github.io/<repo>/`).

This repo ships a GitHub Actions workflow (`.github/workflows/deploy.yml`) that
builds and deploys `dist/` to GitHub Pages on every push to `main`. Set the
repository's **Settings → Pages → Source** to **GitHub Actions** once and every
push publishes automatically.

## License

[MIT](./LICENSE) © Hasib. The bundled imagery is the author's own; reuse of the
code is covered by the MIT license.
