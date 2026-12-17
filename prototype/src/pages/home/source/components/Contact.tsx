import React from 'react';

export default function Contact() {
  return (
    <section className={"contact"} id={"contact"} aria-labelledby={"contact-title"}>
    {"\n    "}
    <div className={"shutter"} data-shutter={"contact"} data-hit={"2"} aria-hidden={"true"}>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
    </div>
    {"\n     \n    "}
    <canvas className={"contact__scene"} id={"phones"} aria-hidden={"true"}></canvas>
    {"\n    "}
    <p className={"contact__head"}>
      {"（ 03 ） Contact"}
    </p>
    {"\n    "}
    <div className={"contact__reach"}>
      {"\n      "}
      <a className={"contact__mail"} href={"mailto:hello@melaniebaratto.com"}>
        {"hello@melaniebaratto.com"}
      </a>
      {"\n      "}
      <ul className={"contact__links"}>
        {"\n        "}
        <li>
          <span>
            {"GitHub"}
          </span>
        </li>
        {"\n        "}
        <li>
          <span>
            {"LinkedIn"}
          </span>
        </li>
        {"\n        "}
        <li>
          <span>
            {"Read.cv"}
          </span>
        </li>
        {"\n      "}
      </ul>
      {"\n    "}
    </div>
    {"\n    \n\n    "}
    <h2 className={"contact__title"} id={"contact-title"}>
      <span className={"l"}>
        {"Every line"}
      </span>
      {" "}
      <span className={"l"}>
        {"is a small"}
      </span>
      {" "}
      <span className={"l"}>
        <em>
          {"act of care."}
        </em>
      </span>
    </h2>
    {"\n    "}
    <p className={"contact__foot"}>
      {"\n      "}
      <span>
        {"It’s "}
        <time id={"contact-time"}>
          {"--:--"}
        </time>
        {" where Melanie is."}
      </span>
      {"\n      "}
      <a data-scroll={"#top"} role={"link"} tabIndex={0}>
        {"Back to twelve ↑"}
      </a>
      {"\n    "}
    </p>
    {"\n  "}
  </section>
  );
}