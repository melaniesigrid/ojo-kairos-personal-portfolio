import type { CSSProperties } from 'react';
import portrait from '../assets/portrait.webp';
import catBlue from '../assets/objects/cat-blue.webp';
import disco from '../assets/objects/disco.webp';
import heartChrome from '../assets/objects/heart-chrome.webp';
import star from '../assets/objects/star.webp';

const FACTS = [
  { label: 'Based in', value: 'Toronto, Canada' },
  { label: 'Does', value: 'Full-stack, clinical tech' },
  { label: 'Now', value: 'Corvita Biomedical' },
  { label: 'Hours', value: '10:00 to 19:00, most days' },
];

// Each thing shows its note in the line below when picked.
const THINGS = [
  {
    name: 'a curious cat',
    note: 'reminds Melanie to stay curious and find a little wonder.',
    src: catBlue,
    alt: 'Blue cat silhouette',
  },
  {
    name: 'a chrome heart',
    note: 'came off a jacket and never went back on.',
    src: heartChrome,
    alt: 'Chrome heart',
  },
  {
    name: 'a chrome star',
    note: 'was a prize for something nobody remembers.',
    src: star,
    alt: 'Chrome star',
  },
  {
    name: 'a disco ball',
    note: 'hangs over the desk and catches the four o’clock sun.',
    src: disco,
    alt: 'Disco ball',
  },
];

// Callouts pinned to the portrait. x and y are fractions of the portrait box.
const MARKS = [
  { x: '.52', y: '.07', label: '(A) Focus', text: 'clinical software for the NICU' },
  { x: '.37', y: '.265', label: '(B) Context', text: 'former medical interpreter' },
  { x: '.12', y: '.55', label: '(C) Stack', text: 'React, TypeScript, Native' },
  { x: '.66', y: '.71', label: '(D) Rules', text: 'mapping standards & regulations' },
];

// Where the frame sits over the portrait before the ASCII pass starts.
const PORTRAIT_FRAME = {
  '--fx': '16%',
  '--fy': '1%',
  '--fw': '50%',
  '--fh': '38%',
} as CSSProperties;

export default function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <p className="about__head">（ 01 ） About</p>

      <div className="about__text">
        <h2 className="sr-only" id="about-title">
          About
        </h2>
        <p className="about__say" data-sweep="">
          {'Melanie keeps things. '}
          <em>Stamps, keys, a curious cat, a chrome heart or two</em>: small objects that happened
          to be there at the right hour. By day she builds clinical software that will revolutionize
          the NICU. This site is the drawer where the work and the things live together.
        </p>

        <dl className="about__facts">
          {FACTS.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="things">
          {THINGS.map((thing) => (
            <button
              className="thing"
              type="button"
              data-name={thing.name}
              data-note={thing.note}
              key={thing.name}
            >
              <canvas aria-hidden="true" />
              <img src={thing.src} alt={thing.alt} />
            </button>
          ))}
        </div>
        <p className="things__say" aria-live="polite">
          {'（ '}
          <span className="slot">
            <em id="thing-name">pick a thing</em>
          </span>
          {' ） '}
          <span id="thing-note">each one comes with a sentence.</span>
        </p>
      </div>

      <figure
        className="portrait"
        id="portrait"
        style={PORTRAIT_FRAME}
        data-lens=".378,.29,.05"
        tabIndex={0}
      >
        <canvas role="img" aria-label="Placeholder portrait, drawn in moving characters" />
        <img src={portrait} alt="" width="720" height="939" />
        <span className="portrait__frame" aria-hidden="true">
          <b>[MEL]</b>
        </span>
        <figcaption>
          <span id="portrait-status">ASCII 0% complete</span>
          <span>placeholder portrait</span>
        </figcaption>
      </figure>

      <ul className="marks" aria-label="Notes on the portrait">
        {MARKS.map((mark) => (
          <li className="mark" data-x={mark.x} data-y={mark.y} key={mark.label}>
            <span className="mark__txt">
              <b>{mark.label}</b>
              <span className="mark__say">{mark.text}</span>
            </span>
            <i className="mark__line" />
            <i className="mark__dot" />
          </li>
        ))}
      </ul>
    </section>
  );
}
