import React from 'react';

export default function SelectedWork() {
  return (
    <section className={"work"} id={"work"} aria-labelledby={"work-title"}>
    {"\n    \n\n    "}
    <div className={"work__stage"}>
      {"\n       \n      "}
      <div className={"shutter"} data-shutter={"work"} data-hit={"2"} aria-hidden={"true"}>
        <i></i>
        <i></i>
        <i></i>
        <i></i>
      </div>
      {"\n      "}
      <h2 className={"sr-only"} id={"work-title"}>
        {"Selected Work"}
      </h2>
      {"\n      "}
      <p className={"work__head"}>
        {"（ 02 ） Selected Work"}
      </p>
      {"\n\n       \n      "}
      <div className={"wall"} aria-hidden={"true"}>
        <div className={"wall__ring"} id={"wall-ring"} data-text={"SELECTED WORK "}></div>
      </div>
      {"\n\n       \n      "}
      <canvas className={"scene"} id={"scene"} aria-hidden={"true"}></canvas>
      {"\n\n      "}
      <p className={"work__now"} aria-live={"polite"}>
        {"\n        "}
        <span className={"work__now-line"}>
          {"（ "}
          <span id={"work-no"}>
            {"01"}
          </span>
          {" ） "}
          <span className={"slot"}>
            <em id={"work-name"}>
              {"ARK Monitor"}
            </em>
          </span>
        </span>
        {"\n        "}
        <span className={"work__now-meta"} id={"work-meta"}>
          {"Clinical, 2026"}
        </span>
        {"\n        "}
        <span className={"work__hint"} id={"work-hint"}>
          {"Drag to turn · scroll to step inside · pick a picture"}
        </span>
        {"\n      "}
      </p>
      {"\n      "}
      <button className={"work__enter"} id={"work-enter"} type={"button"}>
        {"Step inside ↓"}
      </button>
      {"\n\n      \n\n\n\n\n      "}
      <ol className={"work__index"} id={"work-index"}>
        <li data-images={"soft-hours-1, soft-hours-2"} data-blurb={"A cutting-edge medical monitor interface for the ARK baby incubator."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"01"}
            </span>
            <span className={"t"}>
              {"ARK Monitor"}
            </span>
            <span className={"m"}>
              {"Clinical, 2026"}
            </span>
          </button>
        </li>
        {"\n        "}
        <li data-images={"pocket-museum-1, pocket-museum-2"} data-blurb={"A voice-recording app for NICU nurses with local transcription AI."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"02"}
            </span>
            <span className={"t"}>
              {"HANNAH App"}
            </span>
            <span className={"m"}>
              {"AI / Mobile, 2026"}
            </span>
          </button>
        </li>
        {"\n        "}
        <li data-images={"player-two-1"} data-blurb={"Tracking nurse activity for clinical research studies."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"03"}
            </span>
            <span className={"t"}>
              {"Corvita Dashboard"}
            </span>
            <span className={"m"}>
              {"Web, 2026"}
            </span>
          </button>
        </li>
        {"\n        "}
        <li data-images={"yellow-garage-1"} data-blurb={"Financial technology and portfolio analytics."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"04"}
            </span>
            <span className={"t"}>
              {"Wealthscope"}
            </span>
            <span className={"m"}>
              {"Fintech, 2023"}
            </span>
          </button>
        </li>
        {"\n        "}
        <li data-images={"violet-index-1, violet-index-2"} data-blurb={"Software solutions for healthcare and insurance."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"05"}
            </span>
            <span className={"t"}>
              {"Falkon Technologies"}
            </span>
            <span className={"m"}>
              {"Full-stack, 2022"}
            </span>
          </button>
        </li>
        {"\n        "}
        <li data-images={"grey-city-1"} data-blurb={"Global peer-to-peer learning platform."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"06"}
            </span>
            <span className={"t"}>
              {"Microverse"}
            </span>
            <span className={"m"}>
              {"Web, 2021"}
            </span>
          </button>
        </li>
        {"\n        "}
        <li data-images={"slow-shutter-1, slow-shutter-2"} data-blurb={"English–Spanish medical interpretation for US hospitals."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"07"}
            </span>
            <span className={"t"}>
              {"Medical Interpretation"}
            </span>
            <span className={"m"}>
              {"Healthcare, 2019"}
            </span>
          </button>
        </li>
        {"\n        "}
        <li data-images={"loud-room-1, loud-room-2"} data-blurb={"Careful, research-backed design for those who care."}>
          {"\n          "}
          <button type={"button"}>
            <span className={"n"}>
              {"08"}
            </span>
            <span className={"t"}>
              {"Clinical Research"}
            </span>
            <span className={"m"}>
              {"Research, 2025"}
            </span>
          </button>
        </li>
        {"\n      "}
      </ol>
      {"\n    "}
    </div>
    {"\n  "}
  </section>
  );
}
