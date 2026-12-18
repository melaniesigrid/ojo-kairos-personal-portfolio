// Full-screen viewer for one project. animation/work.js fills in the pictures and text
// when a picture on the wall is picked.
export default function ProjectViewer() {
  return (
    <dialog className="viewer" id="viewer" aria-labelledby="viewer-title">
      <p className="viewer__head">（ 02 ） Selected Work</p>
      <button className="viewer__close" type="button" data-close="">
        Back to the flower ✕
      </button>

      <button
        className="viewer__side viewer__side--prev"
        type="button"
        data-step="-1"
        aria-label="Previous picture"
      >
        <img alt="" />
      </button>
      <button className="viewer__main" type="button" data-close="" aria-label="Back to the flower">
        <img id="viewer-img" alt="" />
      </button>
      <button
        className="viewer__side viewer__side--next"
        type="button"
        data-step="1"
        aria-label="Next picture"
      >
        <img alt="" />
      </button>

      <div className="viewer__text">
        <p className="viewer__no" />
        <h3 id="viewer-title" />
      </div>
      <div className="viewer__info">
        <p className="viewer__meta" />
        <p className="viewer__blurb" />
        <p className="viewer__ph">Placeholder project, stock photograph.</p>
      </div>
    </dialog>
  );
}
