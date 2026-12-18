import Shutter from './Shutter';

type Project = {
  title: string;
  meta: string;
  blurb: string;
  /** Keys into WORK_IMAGES, shown on the wall and in the viewer. */
  images: string[];
};

const PROJECTS: Project[] = [
  {
    title: 'ARK Monitor',
    meta: 'Clinical, 2026',
    blurb: 'A cutting-edge medical monitor interface for the ARK baby incubator.',
    images: ['ark-monitor-1', 'ark-monitor-2'],
  },
  {
    title: 'HANNAH App',
    meta: 'AI / Mobile, 2026',
    blurb: 'A voice-recording app for NICU nurses with local transcription AI.',
    images: ['hannah-1', 'hannah-2'],
  },
  {
    title: 'Corvita Dashboard',
    meta: 'Web, 2026',
    blurb: 'Tracking nurse activity for clinical research studies.',
    images: ['corvita-dashboard-1'],
  },
  {
    title: 'Wealthscope',
    meta: 'Fintech, 2023',
    blurb: 'Financial technology and portfolio analytics.',
    images: ['wealthscope-1'],
  },
  {
    title: 'Falkon Technologies',
    meta: 'Full-stack, 2022',
    blurb: 'Software solutions for healthcare and insurance.',
    images: ['falkon-1', 'falkon-2'],
  },
  {
    title: 'Microverse',
    meta: 'Web, 2021',
    blurb: 'Global peer-to-peer learning platform.',
    images: ['microverse-1'],
  },
  {
    title: 'Medical Interpretation',
    meta: 'Healthcare, 2019',
    blurb: 'English–Spanish medical interpretation for US hospitals.',
    images: ['medical-interpretation-1', 'medical-interpretation-2'],
  },
  {
    title: 'Clinical Research',
    meta: 'Research, 2025',
    blurb: 'Careful, research-backed design for those who care.',
    images: ['clinical-research-1', 'clinical-research-2'],
  },
];

const number = (index: number) => String(index + 1).padStart(2, '0');

export default function SelectedWork() {
  const first = PROJECTS[0];

  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="work__stage">
        <Shutter name="work" />
        <h2 className="sr-only" id="work-title">
          Selected Work
        </h2>
        <p className="work__head">（ 02 ） Selected Work</p>

        <div className="wall" aria-hidden="true">
          <div className="wall__ring" id="wall-ring" data-text="SELECTED WORK " />
        </div>
        <canvas className="scene" id="scene" aria-hidden="true" />

        <p className="work__now" aria-live="polite">
          <span className="work__now-line">
            {'（ '}
            <span id="work-no">{number(0)}</span>
            {' ） '}
            <span className="slot">
              <em id="work-name">{first.title}</em>
            </span>
          </span>
          <span className="work__now-meta" id="work-meta">
            {first.meta}
          </span>
          <span className="work__hint" id="work-hint">
            Drag to turn · scroll to step inside · pick a picture
          </span>
        </p>
        <button className="work__enter" id="work-enter" type="button">
          Step inside ↓
        </button>

        <ol className="work__index" id="work-index">
          {PROJECTS.map((project, index) => (
            <li
              data-images={project.images.join(', ')}
              data-blurb={project.blurb}
              key={project.title}
            >
              <button type="button">
                <span className="n">{number(index)}</span>
                <span className="t">{project.title}</span>
                <span className="m">{project.meta}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
