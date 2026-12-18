# Melanie's Portfolio

Personal portfolio of Melanie Baratto, a full-stack developer in Toronto.

The page is built around a clock. Twelve objects sit on the dial, the hands keep local
time, and the hour hand decides which object the headline names. Below it are an About
section with an ASCII portrait, a Selected Work wall you can turn and step into, and a
contact section.

## Stack

- React 18 and TypeScript, built with Vite
- Tailwind CSS for the base layer, plain CSS for the page itself
- WebGL and canvas for the work wall, the portrait and the contact scene
- No animation libraries: the motion code lives in `src/animation`

## Run it

```bash
npm install
npm run dev
```

`npm run build` type checks and writes the site to `dist`. `npm run deploy` builds and
publishes `dist` to the `gh-pages` branch.

## Structure

```
src/
  App.tsx            page shell, mounts the animation code
  components/        one component per section
  animation/         motion loop, clock, WebGL wall, portrait, hero editor
  styles/            global base plus one stylesheet per concern
  assets/            dial objects, work pictures, portrait, cursors
  config/            default hero layout
  workImages.ts      maps work picture names to files
```

## Hero layout

The "Edit hero" button opens a small panel for resizing and dragging the two hero words.
Changes stay in the browser until you export them. To make a layout the default, export
the JSON and save it over `src/config/hero-layout.json`.
