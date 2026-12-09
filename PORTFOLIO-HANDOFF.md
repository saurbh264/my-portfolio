# Saurabh Kumar Sonkar · Portfolio handoff

This handoff is for the next coding session. The active repository is `my-3d-resume`, with GitHub remote `saurbh264/my-portfolio`. The sibling `sen-3d-resume` directory is the upstream reference checkout. Apply changes to the active repository.

## Creative direction

The next major piece is an original, procedural Three.js world. The Fuji ride sets the visual vocabulary through hand-painted Japanese animation, autumn color, warm light, and quiet environmental motion. Carry that atmosphere into the site while developing a concept specific to Saurabh and his work. Studio Ghibli is an inspiration for the intro artwork only. The site uses a small footer acknowledgment and original artwork derived from Saurabh’s photo.

The current dusk lake shader establishes a working handoff and a clean static build. Treat it as a starting point. The next chat should decide what the main scene does, what the visitor discovers, and how its visual state follows the story. A physically modelled character and the old Blender export are out of scope for this direction. Keep the public site free of upstream personal assets. Retain `LICENSE` and `NOTICE` for inherited code.

Aim for a coherent authored experience. Give each effect a reason to exist. Favor a few memorable scene changes, a readable silhouette, and a clean composition over decorative controls, repetitive reveals, or a global theme rewrite. Preserve the functioning sections while developing the new 3D layer.

## Current experience

| Chapter | Current behavior |
| --- | --- |
| Fuji intro | “A ride by Fuji.” opens with portrait or landscape art, selected by aspect ratio. Saurabh rides right to left with rotating wheel highlights, a swaying maple bough, birds, drifting leaves, and lake reflections. The native dialog has Skip and Escape, restores focus after explicit dismissal, supports reduced motion, and has a timeout. |
| About and résumé | Saurabh’s bio and five experience entries remain HTML. The entries expose `data-chapter` markers such as `iit-mandi`, `isro`, and `tonichi`. The final entry has one Contact jump. |
| Selected work | Desktop vertical scroll drives a horizontal exhibition using a sticky viewport. Phone and reduced-motion layouts use a vertical stack. Diffusion has a reveal slider, MATFix a multi-step retrieval trace, and SAARTHI a bilingual sample transcript. Case studies open in a keyboard-accessible native dialog. |
| Technical skills | The vertical skills cards show techniques in context, and the chapter index follows the visible area. |
| Competition results | An animated rank-76 feature leads the results. Existing résumé-supplied competition claims should stay as written unless Saurabh supplies a correction. |
| Contact | Email, GitHub, and LinkedIn live in the footer. “One last bug” is a replayable beetle interaction. Back to top returns to the hero. |

The portfolio centers on software engineering and applied AI in Tokyo, with experience at Tonichi Insatsu, an internship at RACS-ISRO, and a Data Science and Engineering degree from IIT Mandi. Preserve existing dates, metrics, email, and project links. The supplied personal SAARTHI repository was previously inaccessible to the GitHub connector. The public team link remains available in the case study.

## Implementation map

All frontend paths below are relative to `web/`.

- `src/App.tsx` owns the composition and canvas lifecycle. Canvas uses demand rendering under the intro and for reduced motion, and continuous rendering for the visible animated backdrop. There is a CSS fallback for blocked WebGL.
- `src/scene/Scene.tsx` builds the original dusk atmosphere with a full-screen shader, layered ridges, a lake reflection, vignette, and grain. It has no model, HDR, texture, or post-processing requirement. It currently uses elapsed time only. Section-driven scene choreography is the next feature.
- `src/ui/LoadingScreen.tsx` preserves the intro’s actual readiness signal, 3.3-second normal pass, timeout, Skip, Escape, and focus restoration. The four `public/loader/fuji-cel-*.webp` assets are tracked. Preload only the selected backdrop through `index.html`.
- `src/ui/Resume.tsx` and `src/data/profile.ts` supply stable résumé cue IDs and content. A future scene can observe semantic sections or chapter markers directly, without coupling the 3D path to exact frame counts or a fixed number of entries.
- `src/data/works.ts` and `src/content/works/` hold project metadata and case studies. `src/ui/Works.tsx` owns gallery pinning, navigation, and the case-study dialog. Preserve `#projects` and the gallery behavior if adding scene cues.
- `src/ui/Credentials.tsx` and `src/data/credentials.ts` hold Skills and Achievements. Stable anchors are `#skills` and `#achievements`.
- `src/ui/Footer.tsx` owns `#contact`, the credit, and the closing gag. `#top` is the hero and the target of Skip and Back to top.

## Suggested next sequence

1. Inspect the running page at desktop and phone sizes. Choose one scene concept and define the intended handoff from the painted Fuji intro. Give each scene beat a visual purpose before implementing it.
2. Build the main hero scene procedurally in `src/scene/` using Three.js through React Three Fiber. Prototype it with existing packages. A generated terrain, water surface, or light study can be built from simple geometry and shaders, depending on the chosen direction.
3. Map semantic chapter progress to a limited set of camera, lighting, or material changes. Preserve the existing page scroll and the gallery's natural transition to vertical flow. Keep HTML as the source of truth and the canvas out of the tab order.
4. Test reduced motion, WebGL fallback, keyboard interaction, short landscape phones, tablet, and ultrawide. Check the first frame after the loader, the readability of résumé text, and the seam into Selected Work.
5. Run build and lint from `web/`; confirm the production output has no references to a model or HDR file. If performance work is needed, profile before adding post-processing, more draw calls, or more particle systems.

## Hosting and ownership

- Preserve the existing Node and npm setup. Start from the checked-in lockfile. Three.js, React Three Fiber, and Framer Motion already cover the required features.
- GitHub Pages was discussed. At the time of this handoff, this checkout has no Pages workflow to build or deploy. Publish only when asked. A future workflow can build in `web/` and publish `web/dist/` using Vite’s relative base.
- The retired assets live locally under the ignored `blender/` directory. The published build needs neither Blender nor a model or HDR export. Preserve the inherited license notices.
- The local preview may have ignored font files. A clean checkout can use CSS font fallbacks. If matching typography on Pages becomes a priority, decide how to ship the fonts with their license files.
- Keep the source photo local unless Saurabh asks to share it. The generated Fuji plates and cyclist already used by the site are in `web/public/loader/`.

## Verification checklist

- `npm run build`, `npm run lint`, and a visual pass in Brave or another browser.
- Fuji artwork loads at the right aspect ratio. Rider crosses right to left. Skip and Escape reveal the hero and return focus correctly.
- The page is usable if WebGL is unavailable. Reduced motion avoids a continuous 3D loop.
- The horizontal gallery stays usable on desktop, and phones keep normal vertical scrolling.
- Project exhibits and dialogs, Skills, Competition Results, the Contact jump, and the footer interaction still work.
- The build contains no legacy model or HDR export and makes no request for either.
