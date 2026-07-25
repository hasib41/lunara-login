import { defineConfig } from 'vite'

// Static single-page site — no framework, no runtime dependencies.
//   npm run dev      → hot-reloading dev server
//   npm run build    → optimized static build in dist/
//   npm run preview  → serve the built dist/
//
// base: './' emits relative asset URLs so the production build works when
// served from a sub-path (e.g. GitHub Pages at /<repo>/) as well as from a
// domain root.
export default defineConfig({
  base: './',
})
