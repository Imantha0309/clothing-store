# Design: "The Golden Hour"

## Colors
| Token | Hex | Use |
|---|---|---|
| obsidian | #14100B | text, dark sections |
| dune | #C9A46A | sand, accents |
| gold | #D9B45B | emblem, lines, hover |
| deep-gold | #8A6424 | gold text on light backgrounds |
| ivory | #F6EFE2 | page background |
| ember | #7A3E1D | shadows, sale |

Use gold sparingly. Check text contrast (4.5:1 minimum).

## Type
- Display: Cormorant Garamond or Italiana, wide letter spacing
- UI: Manrope or Inter
- Hero wordmark: CATSEREN, about 17vw
- Small labels: uppercase, spaced 0.3em

## Home page, top to bottom
1. Hero (100svh): sky, dunes, wordmark, model in front of the wordmark, blowing sand, "Shop the drop" button
2. Ticker: DROP 001 / FIRST LIGHT / WOVEN FOR THE HEAT /
3. Women and Men: two tall panels, sand wipe on hover
4. Drop 001: editorial images with numbered captions
5. Best sellers grid (calm, no particles)
6. Delivery, returns, quality, secure payment
7. Dark footer with a slow dune line

## Hero layers (back to front)
1. CSS gradient sky (instant)
2. Dune shader: layered noise, warm rim light
3. Wordmark as real HTML text
4. Model: transparent video or AVIF cut-out
5. Sand particles: GPU points, stretched along the wind
6. Heat haze (desktop only)
7. Text and button

## Motion
- Wind: one shared value (direction, strength) with slow noise gusts, used by particles, dunes and ticker
- Mouse changes wind slightly; scroll makes a gust that wipes to the next section
- Slow easing (0.8-1.2s). Luxury is calm.
- No scroll hijacking. No forced intro or autoplay sound.
- Animation only on hero and transitions, never on product or checkout pages.

## Performance budget
- Text and poster image visible first; load 3D lazily afterwards
- LCP under 2.5s on mid-range mobile; hero assets under 3 MB
- Particles: about 40k desktop, 8k mobile; cap pixel ratio at 1.5
- Pause when off screen or tab hidden
- No WebGL or reduced motion: still image
