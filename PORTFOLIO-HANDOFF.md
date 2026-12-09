# Saurabh Kumar Sonkar · Portfolio handoff

The active repository is `my-3d-resume`, with GitHub remote `saurbh264/my-portfolio`. The sibling `sen-3d-resume` checkout is the upstream reference. Retain `LICENSE` and `NOTICE` for inherited code.

## THE SETUP

One procedural workstation carries the story. Graphite panels, blackened walnut, cool screen light, and an amber lamp establish the room. The camera moves between the three displays and settles while the visitor reads. The screen graphics share the portfolio data, while semantic HTML carries the full text and controls.

The frozen Fuji intro keeps its original artwork, animation, Skip, Escape, timeout, and focus behavior. The receiving scene previews the center monitor glass and uses the existing exit callback to reveal the workstation. Early Skip reaches the CSS composition and the late scene joins at its resting pose. Reduced motion opens on that pose directly. The Fuji credit belongs in the footer. The source photo stays local.

| Chapter | Workstation and HTML |
| --- | --- |
| About | The center display introduces Saurabh. A fabric gaming chair and a framed computer science quote are part of the workstation. The quote changes on each page load and is presented beside the workstation still on compact layouts. The name, role, biography, and résumé link sit in HTML. |
| Résumé | The left display highlights the active stop. The five dated entries form a native vertical timeline. |
| Selected Work | Diffusion, MATFix, and SAARTHI play across the left, center, and right displays. The range slider, retrieval step, and transcript language update the corresponding monitor. The exhibits scroll vertically and native dialogs show their case studies. |
| Skills | A lower camera pose includes the PC and keyboard. The left display follows the skill-area index and shows the applicable tools. |
| Competition Results | The center display features All India Rank 76 as the room turns amber. The results list is readable in HTML. |
| Contact | The camera returns to a wide view. The center display holds the mountain group photo and the right display holds the invitation. Compact and WebGL fallback layouts show the photo in the footer. Pull up a chair opens a note and turns the chair on desktop. |
| Desk controls | Lighting can follow the chapter or use a warm or cool setting. Pause motion and the reversible custom cursor are accessible from the header and footer. System reduced motion takes precedence. |

Phones, touch tablets, and compact viewports use a still captured from the workstation in the hero. The three interactive exhibits are styled as monitor panels and remain in the reading flow. These layouts keep native scrolling and skip the WebGL download. The Desk lighting setting changes the hero lighting, and the cursor trail appears on fine-pointer devices when motion is enabled.

## Implementation

Frontend paths are relative to `web/`.

- `src/App.tsx` owns the page, scene readiness, desk preferences, and shared demo readouts. `src/ui/useWorkstationEntry.ts` coordinates the receiving handoff and initial fragment navigation.
- `src/ui/usePortfolioStory.ts` measures the semantic chapter anchors. A single scroll observer publishes the active chapter, the adjoining camera poses, and the transition progress. `src/scene/story.ts` holds the shared types and chapter labels.
- `src/scene/Scene.tsx` owns the camera poses, room lighting, and R3F demand rendering. Ambient frames run at up to 24 Hz on cinematic layouts. The schedule pauses in a hidden tab and under reduced motion or visitor pause.
- `src/ui/NeonCursor.tsx` paints the pointer trail in a transparent 2D canvas. The canvas stops redrawing once the trail fades, and the native cursor remains responsible for hit targeting and text selection.
- `src/scene/Workstation.tsx` builds the desk, monitors' surroundings, PC, and accessories. `src/scene/GamingChair.tsx` builds the chair and responds to the footer disclosure. `src/scene/CoffeeMotion.tsx` draws the steam and coffee surface ripples procedurally. `src/scene/Monitors.tsx` updates screen textures when the chapter or demo readout changes and loads the mountain photo as Contact approaches.
- `src/data/deskQuote.ts` selects one quote per page load for `src/scene/QuotePoster.tsx` and the HTML caption in the hero.
- `src/ui/ProjectArtifact.tsx` owns the interactive exhibits. Their shared readouts live in `src/data/demoReadout.ts`. `src/ui/Works.tsx` opens the native dialog immediately and loads the Markdown renderer on demand.
- `src/data/profile.ts`, `src/data/credentials.ts`, `src/data/works.ts`, and `src/content/works/` contain the portfolio facts and case studies. The public SAARTHI team repository remains available alongside the résumé repository link.
- `src/ui/LoadingScreen.tsx`, the Fuji asset directory, the intro CSS block, and the two responsive preload links provide the frozen introduction.
- `vite.config.ts` uses a relative base. Join public asset paths with `import.meta.env.BASE_URL`.

## Build and verification

Run commands from `web/`.

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run build
npm run lint
```

Verify normal intro completion, Skip, Escape, and timeout. Check the responsive layouts, keyboard focus, case-study dialogs, deep links, Back to top, and matching DOM and monitor states for all three demos. Verify the desk controls with mouse, keyboard, and touch, plus reduced motion and a disabled WebGL context. Follow the canvas while resizing and jumping among chapters. Check that the output includes no retired GLB or HDR assets.

The site remains a static Vite build. GitHub Pages, Vercel, or Netlify can serve `web/dist/` when hosting is authorized. The retired Blender material lives in the ignored `blender/` directory. Local ignored fonts can affect the preview. Keep the existing Fuji typography and its CSS fallbacks, and obtain approval for any new web fonts.
