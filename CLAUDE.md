# Project conventions

Read [PORTFOLIO-HANDOFF.md](PORTFOLIO-HANDOFF.md) for context and the direction of the next scene. The frontend is in `web/`. Run npm commands there using the lockfile and existing tooling.

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run build
npm run lint
```

## Architecture

- React, Vite, TypeScript, React Three Fiber, and Framer Motion. The page is a static SPA with no backend or route library.
- `src/App.tsx` composes the Fuji intro, the decorative canvas, semantic page content, and footer.
- `src/scene/Scene.tsx` renders the current procedural atmosphere in one shader pass. `App.tsx` owns the canvas, reduced-motion scheduling, and CSS fallback. The intro waits for the scene or its fallback to be ready.
- `src/ui/LoadingScreen.tsx` owns the intro's artwork, ride, dismissal, and keyboard focus. Keep portrait and landscape art responsive and preserve Skip and reduced motion.
- `src/data/profile.ts` stores the résumé and contact details. Each timeline entry has a stable `data-chapter` identifier for future scene cues.
- `src/ui/Works.tsx` renders the gallery and native case-study dialog. Project data and artifacts live in `src/data/works.ts`, `src/ui/ProjectArtifact.tsx`, and the Markdown files under `src/content/works/`.
- `src/ui/Credentials.tsx` and `src/data/credentials.ts` define the vertical skills and competition chapters. `src/ui/Footer.tsx` renders Contact and the closing beetle interaction.
- `vite.config.ts` uses a relative base for subdirectory hosting. Join runtime public asset URLs with `import.meta.env.BASE_URL`.

Verify UI changes in a browser at desktop and narrow phone sizes. Keep the canvas decorative so the HTML and keyboard navigation remain usable if WebGL fails. Preserve existing license notices for retained upstream code.
