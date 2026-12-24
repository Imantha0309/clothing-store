---
description: Phase 3 - desert hero with sand and wind
---
Read docs/DESIGN.md and docs/ASSETS.md. List what is in web/public/media; use labelled placeholders for missing files.

Task: build the home hero with React Three Fiber, in these steps, stopping after each so I can look:
1. Static HTML/CSS layers: sky, wordmark, model, button (this is also the fallback)
2. Dune shader
3. GPU sand particles driven by a shared wind store (vertex shader motion, no per-particle JS loop)
4. Gusts, mouse influence, scroll sand wipe (GSAP ScrollTrigger, no scroll hijacking)
5. Quality tiers, lazy loading, pause off screen, reduced motion, WebGL failure fallback, pause button

Add a dev-only panel to tune wind, particle count and colors.
Done when: the performance budget in DESIGN.md is measured and reported.
$ARGUMENTS
