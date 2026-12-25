# Assets and generation prompts

## Workflow
1. Generate stills (Midjourney, Flux, Firefly or similar). Pick one style and keep it.
2. Make one adult "house woman" and "house man"; reuse them as reference images so faces stay consistent.
3. Cut out the background (Photoshop, or a background removal tool).
4. Animate the chosen still (Runway, Kling, Veo or similar).
5. 3D props: image to 3D (Tripo, Meshy, Hunyuan3D), clean in Blender, export GLB.
6. Compress: images to AVIF/WebP, video to WebM/MP4, GLB with `npx @gltf-transform/cli optimize in.glb out.glb`.

Check each tool's license before commercial use. Free tiers may forbid it.

## Style suffix (add to every image prompt)
> luxury fashion editorial, golden hour desert, warm gold and ivory palette, soft low side light, fine sand in the air, 85mm lens, natural skin texture, no text, no logo

## Images
**Hero woman** (3:4)
> Full-body adult woman, age 28, confident calm expression, flowing ivory silk dress with a long scarf lifted by wind, walking across a dune ridge, feet visible, plain clear sky behind for easy cut-out + style suffix

**Hero man** (3:4)
> Full-body adult man, age 30, relaxed tailored sand-colored linen overshirt and wide trousers, mid-stride, coat hem moving in wind, feet visible, clear sky behind + style suffix

**Couple banner** (21:9)
> Adult woman and man in ivory and black, standing on a huge dune, small in frame, large empty sky on the left for text + style suffix

**Category panels** (4:5)
> Waist-up portrait of the house [woman/man], minimal gold jewelry, neutral draped outfit, soft dune blur + style suffix

**Sand texture** (1:1)
> Seamless tileable top-down texture of fine golden sand with gentle wind ripples, even light, no objects

**Dune backdrop** (16:9)
> Layered golden sand dunes at sunset, smooth ridges, hazy horizon, no people, no footprints + style suffix

## Video (5-8s, loopable)
> Locked camera. The model stays in place, walking slowly. Fabric and hair move in a steady wind from the right. Thin sand streams pass at ankle height. No camera shake, no face change, no extra limbs.

For a transparent background, generate on a flat contrasting color and key it out.

## 3D prop reference images (then image-to-3D)
**Emblem**
> Single polished gold emblem, abstract letter C shaped by wind, front three-quarter view, centered, plain grey background, studio light, no shadow on floor

**Desert rock**
> Single smooth wind-eroded sandstone form, centered, plain grey background, even light

**Gold ring stand / display arch**
> Single minimal brushed-gold arch, centered, plain grey background, even light

Targets: under 30k triangles, 1-2K textures, under 1 MB per GLB.

## Product photos
Photograph the real garments: front, back, side, fabric close-up, on a model with height and size worn.
AI may replace the background, but must not change cut, color, texture or fit.

## Honesty
- State on the site that campaign imagery is AI-generated, if it is.
- Never copy a real person's face or another brand's designs or photos.
- AI models must clearly be adults.

## File names
`hero-woman-01.avif`, `hero-woman-loop.webm`, `emblem.glb` in `web/public/media/`.
