# Kairos (Melanie Baratto) theme guide

- White paper `#FFFFFF`, ink `#0B0B0C`, electric blue `#0270E5`.
- Bodoni Moda display, Newsreader text, IBM Plex Mono labels (Google Fonts `@import` in `src/fonts.css`).
- Page styles live in `pages/home/source/css/*.css`; section markup in `pages/home/source/components/*.tsx`; motion and WebGL in `pages/home/source/animation/*.js`.
- Images are WebP data-URI modules in `src/components/media/*.ts`. Selected-work photos are keyed in `pages/home/source/workImages.ts` and referenced by key in `SelectedWork`'s `data-images`.
- In-page links use `data-scroll="#section"` (handled in `animation/motion.js`); there are no internal `href`s.

## Page visual structure

### Navigation
- **Recognizable form:** Three-part fixed header (`Melanie Baratto`, `Selected Work`, links).
- **Behavior:** Smooth scroll anchors via `data-scroll`.

### Hero
- **Recognizable form:** Display-scale typography ("MELANIE'S Portfolio") centered within a clock dial of 12 chrome WebGL objects.
- **Focal hierarchy:** The orbiting objects frame the oversized display h1.
- **Key states:** Scroll/hover activates the clock objects, revealing JS-driven labels (e.g. "a chrome heart") and navigation tags `[WORK]`, `[ABOUT]`, `[CONTACT]`. Editor panel retains full visual form.

### About
- **Recognizable form:** Two-column editorial layout (facts definition list vs. descriptive prose) accented by interactive "things" buttons.
- **Focal hierarchy:** Large section numbering (`（ 01 ） About`) starts the section, leading into descriptive text and a structured facts list.
- **Content relationships:** "Things" buttons update `data-name` and `data-note` text without altering original canvas/img markup. Portrait placeholder retains ASCII style and `[MEL]` label. Coordinates for portrait marks `(A)` through `(D)` remain exact, mapping to updated clinical dev descriptions.

### Selected Work
- **Recognizable form:** Dense list index of projects triggering a WebGL gallery wall.
- **Key states:** Hovering list items shifts the WebGL shutter/scene.
- **Content relationships:** Titles, meta information, and blurbs reflect clinical and full-stack software work (e.g., HANNAH, ARK Monitor). The `work__index` structure and `data-images` keys remain strictly identical to preserve the intricate WebGL hooks.

### Contact
- **Recognizable form:** WebGL page-turn scene capping the experience.
- **Content relationships:** Display typography phrasing updated ("Every line / is a small / act of care"). 
- **Focal hierarchy:** Mailto link `hello@melaniebaratto.com` dominates, supported by social links (GitHub, LinkedIn, Read.cv) and a localized time indicator ("It's [time] where Melanie is."). Back-to-top action anchors the footer.