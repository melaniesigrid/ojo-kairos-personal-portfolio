import React from 'react';

export default function ProjectViewer() {
  return (
    <dialog className={"viewer"} id={"viewer"} aria-labelledby={"viewer-title"}>
    {"\n    "}
    <p className={"viewer__head"}>
      {"（ 02 ） Selected Work"}
    </p>
    {"\n    "}
    <button className={"viewer__close"} type={"button"} data-close={""}>
      {"Back to the flower ✕"}
    </button>
    {"\n    "}
    <button className={"viewer__side viewer__side--prev"} type={"button"} data-step={"-1"} aria-label={"Previous picture"}>
      <img alt={""} />
    </button>
    {"\n    "}
    <button className={"viewer__main"} type={"button"} data-close={""} aria-label={"Back to the flower"}>
      <img id={"viewer-img"} alt={""} />
    </button>
    {"\n    "}
    <button className={"viewer__side viewer__side--next"} type={"button"} data-step={"1"} aria-label={"Next picture"}>
      <img alt={""} />
    </button>
    {"\n    "}
    <div className={"viewer__text"}>
      {"\n      "}
      <p className={"viewer__no"}></p>
      {"\n      "}
      <h3 id={"viewer-title"}></h3>
      {"\n    "}
    </div>
    {"\n    "}
    <div className={"viewer__info"}>
      {"\n      "}
      <p className={"viewer__meta"}></p>
      {"\n      "}
      <p className={"viewer__blurb"}></p>
      {"\n      "}
      <p className={"viewer__ph"}>
        {"Placeholder project, stock photograph."}
      </p>
      {"\n    "}
    </div>
    {"\n  "}
  </dialog>
  );
}
