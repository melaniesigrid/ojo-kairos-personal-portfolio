import type { CSSProperties } from 'react';
import catBlue from '../assets/objects/cat-blue.webp';
import chromeShell from '../assets/objects/chrome-shell.webp';
import cursor from '../assets/objects/cursor.webp';
import disco from '../assets/objects/disco.webp';
import dogStamp from '../assets/objects/dog-stamp.webp';
import heartChrome from '../assets/objects/heart-chrome.webp';
import heartCompact from '../assets/objects/heart-compact.webp';
import jumpingFriends from '../assets/objects/jumping-friends.webp';
import origamiCrane from '../assets/objects/origami-crane.webp';
import pin from '../assets/objects/pin.webp';
import silverKey from '../assets/objects/silver-key.webp';
import star from '../assets/objects/star.webp';

type DialObject = {
  /** Shown in the "it's ( … ) o'clock" line when the hour hand points at it. */
  name: string;
  src: string;
  alt: string;
  /** Width as a fraction of the dial radius. */
  width: string;
  /** Depth: how far the object travels when the dial is flung. */
  depth: string;
  /** Three of the hours double as section links. */
  link?: { to: string; tag: string; tagTop: string };
};

// One object per hour, starting at twelve and going clockwise.
const OBJECTS: DialObject[] = [
  { name: 'a chrome heart', src: heartChrome, alt: 'Chrome heart', width: '.33', depth: '.5' },
  {
    name: 'a curious cat',
    src: catBlue,
    alt: 'Blue cat silhouette',
    width: '.42',
    depth: '1',
    link: { to: '#work', tag: '[WORK]', tagTop: '.33' },
  },
  {
    name: 'a silver crane',
    src: origamiCrane,
    alt: 'Chrome origami crane',
    width: '.42',
    depth: '.7',
  },
  {
    name: 'two jumping friends',
    src: jumpingFriends,
    alt: 'Two figures holding hands and jumping',
    width: '.42',
    depth: '.4',
    link: { to: '#contact', tag: '[CONTACT]', tagTop: '.28' },
  },
  { name: 'a push pin', src: pin, alt: 'Silver push pin', width: '.22', depth: '1.1' },
  {
    name: 'a chrome shell',
    src: chromeShell,
    alt: 'Chrome scallop shell',
    width: '.42',
    depth: '.6',
  },
  { name: 'a disco ball', src: disco, alt: 'Disco ball', width: '.33', depth: '.9' },
  {
    name: 'a heart mirror',
    src: heartCompact,
    alt: 'Chrome heart compact mirror',
    width: '.42',
    depth: '.5',
  },
  { name: 'a chrome star', src: star, alt: 'Chrome star', width: '.35', depth: '1' },
  {
    name: 'a dog stamp',
    src: dogStamp,
    alt: 'Dachshund postage stamp',
    width: '.42',
    depth: '.7',
    link: { to: '#about', tag: '[ABOUT]', tagTop: '.26' },
  },
  { name: 'a silver key', src: silverKey, alt: 'Ornate silver key', width: '.42', depth: '1.1' },
  { name: 'a silver cursor', src: cursor, alt: 'Silver cursor arrow', width: '.33', depth: '.8' },
];

// Trailing copies of each hand, fading out behind it.
const GHOSTS = [
  { id: 'ghosts-h', shape: '#shape-h', opacities: ['.32', '.18', '.09'] },
  { id: 'ghosts-m', shape: '#shape-m', opacities: ['.30', '.17', '.08'] },
  { id: 'ghosts-s', shape: '#shape-s-ray', opacities: ['.44', '.34', '.25', '.17', '.11', '.06'] },
];

const EDITOR_ACTIONS = [
  { id: 'hero-editor-arrange', label: 'Arrange words' },
  { id: 'hero-editor-save', label: 'Save' },
  { id: 'hero-editor-export', label: 'Export JSON' },
  { id: 'hero-editor-copy', label: 'Copy JSON' },
  { id: 'hero-editor-reset', label: 'Reset' },
];

function DialItem({ object, hour }: { object: DialObject; hour: number }) {
  const style = { '--h': String(hour), '--w': object.width, '--d': object.depth } as CSSProperties;
  const picture = (
    <span className="obj__in">
      <img src={object.src} alt={object.alt} />
    </span>
  );

  if (!object.link) {
    return (
      <div className="obj" style={style} data-name={object.name}>
        {picture}
      </div>
    );
  }

  return (
    <a
      className="obj"
      data-scroll={object.link.to}
      role="link"
      tabIndex={0}
      style={style}
      data-name={object.name}
    >
      {picture}
      <span className="obj__tag" style={{ top: `calc(var(--size) * ${object.link.tagTop})` }}>
        {object.link.tag}
      </span>
    </a>
  );
}

function ClockHands() {
  return (
    <svg className="hands" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>
        <g id="shape-h">
          <path
            fillRule="evenodd"
            d="M-1.5 0 L-1.9 -13 C-2.4 -17 -6.2 -19.5 -5.6 -24 C-5 -28.5 -1.8 -29.5 -1 -34 L0 -42 L1 -34 C1.8 -29.5 5 -28.5 5.6 -24 C6.2 -19.5 2.4 -17 1.9 -13 L1.5 0 Z M0 -25.5 A1.5 1.5 0 1 0 0 -22.5 A1.5 1.5 0 1 0 0 -25.5 Z"
          />
          <rect x="-1.4" y="0" width="2.8" height="9" />
          <circle cy="11.5" r="3.8" />
        </g>
        <g id="shape-m">
          <path
            fillRule="evenodd"
            d="M-1.2 0 L-1.6 -36 C-2 -41 -5.6 -44 -5 -49 C-4.4 -54 -1.5 -55.5 -.8 -61 L0 -76 L.8 -61 C1.5 -55.5 4.4 -54 5 -49 C5.6 -44 2 -41 1.6 -36 L1.2 0 Z M0 -50.4 A1.4 1.4 0 1 0 0 -47.6 A1.4 1.4 0 1 0 0 -50.4 Z"
          />
          <rect x="-1.2" y="0" width="2.4" height="11" />
          <circle cy="13.5" r="3.6" />
        </g>
        <rect id="shape-s-ray" x="-.45" y="-72" width=".9" height="72" />
      </defs>

      <g className="hands__ghosts" id="hands-ghosts">
        <circle className="dial__orbit" r="100" />
        {GHOSTS.map((hand) => (
          <g id={hand.id} key={hand.id}>
            {hand.opacities.map((opacity) => (
              <use className="hands__ghost" href={hand.shape} style={{ opacity }} key={opacity} />
            ))}
          </g>
        ))}
      </g>

      <g id="hand-h">
        <use href="#shape-h" />
      </g>
      <g id="hand-m">
        <use href="#shape-m" />
      </g>
      <g id="hand-s">
        <rect x="-.45" y="-72" width=".9" height="80" />
        <rect x="-1.5" y="6" width="3" height="24" rx="1.5" />
      </g>
      <circle r="3.4" />
      <circle className="gem" r="1.2" />
    </svg>
  );
}

// Layout panel for nudging the two hero words. The behaviour lives in animation/editor.js.
function HeroEditor() {
  return (
    <>
      <button
        className="hero-edit-toggle"
        id="hero-edit-toggle"
        type="button"
        aria-expanded="false"
        aria-controls="hero-editor"
      >
        Edit hero
      </button>
      <aside className="hero-editor" id="hero-editor" aria-label="Hero layout editor" hidden>
        <div className="hero-editor__head">
          <h2>Hero layout</h2>
          <button
            className="hero-editor__close"
            id="hero-editor-close"
            type="button"
            aria-label="Close hero editor"
          >
            ×
          </button>
        </div>
        <p className="hero-editor__hint">
          Text and letter spacing are locked. Adjust sizes here, or use Arrange words to drag
          without this panel.
        </p>
        <div className="hero-editor__fields" id="hero-editor-fields" />
        <div className="hero-editor__actions">
          {EDITOR_ACTIONS.map((action) => (
            <button id={action.id} type="button" key={action.id}>
              {action.label}
            </button>
          ))}
        </div>
        <p className="hero-editor__status" id="hero-editor-status" aria-live="polite">
          Your changes stay in this tab until you save or export them.
        </p>
      </aside>
    </>
  );
}

export default function Hero() {
  return (
    <header className="hero" id="top">
      <h1 className="words" aria-label="Melanie’s Portfolio">
        <span className="word word--l" data-split="">
          MELANIE'S
        </span>
        <span className="word word--r" data-split="">
          Portfolio
        </span>
      </h1>

      <div className="dial" id="dial">
        <div className="trail" id="trail" aria-hidden="true" />
        {OBJECTS.map((object, hour) => (
          <DialItem object={object} hour={hour} key={object.name} />
        ))}
        <ClockHands />
        <p className="dial__label" aria-hidden="true">
          Hands for
          <br />
          25 cm / 9,85 in
          <br />
          clock
        </p>
      </div>

      <p className="says">
        <span className="rv">
          <span>
            {'it’s '}
            <span className="paren paren--l">（</span>
            <span className="slot">
              <span id="slot">a chrome heart</span>
            </span>
            <span className="paren paren--r">）</span>
            {' o’clock'}
          </span>
        </span>
      </p>

      <p className="meta">
        <span className="rv">
          <span>
            {'Local time, '}
            <time id="digital">00:00:00</time>
          </span>
        </span>
        <span className="rv meta__2">
          <span>scroll, or pick an hour ↓</span>
        </span>
      </p>

      <HeroEditor />
    </header>
  );
}
