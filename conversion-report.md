# Kairos v2 (Momo’s Profile)

## Why the earlier upload broke on edit

Source: `03 「Kairos」Personal Portfolio.zip` (prod Work `e781f2ea-bb71-4f53-a649-8e89c9d1db27`). The page was already React, but:

- 41 images were referenced as string paths (`"assets/objects/…"`, `data-images="assets/work/…"`, CSS `url('../assets/…')`) and only existed because a custom `rspack.config.ts` copied them into `dist/assets`. Page-scoped rebuilds move the frame to `pages/<id>/` and the editor resets the config to the template, so every image 404'd after an edit (see the QA asset-route evidence).
- In-page links were `<a href="#work">` handled by `history.replaceState`, which can navigate the canvas `srcdoc` frame.
- The hero editor fetched `config/momo-hero-layout.json` at runtime, which is not part of the built frame.
- Fonts were loaded from `template.html`, which the editor also resets.

## What v2 changes

- Standard OJO scaffold (prototype 0.1.31, Rspack 2.0.3); single page `home`. Section components are `pages/home/source/components/*.tsx`; the original motion/WebGL modules stay as `pages/home/source/animation/*.js` (inside the page write boundary). Markup and behaviour are otherwise unchanged.
- Images: 39 photos/objects re-encoded to WebP (Pillow, q80–82, alpha kept) as `src/components/media/*.ts` data-URI modules (≈0.9 MB raw), imported by the components. Selected-work photos are keyed in `pages/home/source/workImages.ts`; `SelectedWork` carries keys in `data-images` and `animation/work.js` resolves them. The two tiny cursor PNGs are inlined as data URIs in `css/style.css`.
- In-page links use `data-scroll="#section"` with `role="link"`; `animation/motion.js` scrolls (Enter key too) and no longer touches `history`.
- The default hero layout JSON is imported at build time instead of fetched.
- Fonts (Bodoni Moda, Newsreader, IBM Plex Mono) via Google Fonts `@import` in `src/fonts.css`.
- Desktop project (`PREVIEW_DEVICE_WEB`, 1440×1024), set before publishing.

## Local verification

- `validate_compact_plan`, navigation analyzer and shared API compiler: 0 errors.
- `tsc --noEmit`, `ojo prototype validate --prebuild`, `ojo prototype build`, `build-local-snapshots.mjs`, `IRISE_BUILD_SHARED=1` and `IRISE_BUILD_PAGE=home` passed.
- Chromium: every `data-source` maps to `src/**.tsx:L:C`; no failed requests while scrolling the whole page; nav links scroll to Work/About/Contact/Top without changing the URL. The three viewer `<img>`s have no `src` until a project opens, as in the original. The WebGL work wall does not draw in headless Chromium, for the original build as well.
- Source ZIP (src + dist) ≈ 1.9 MB (limit 4 MiB).

## dev publish

Project `Kairos v2`, `1cfea148-dfde-4236-95a6-734a30d4832b` ([open](https://ojo.dev/p/1cfea148-dfde-4236-95a6-734a30d4832b)). Desktop (1440×1024) set before publishing and read back after. Bound to 原型设计团队 with skills synced. Version 1; `ojo screen` returns `ready` and the cover shows the hero clock with all objects.
