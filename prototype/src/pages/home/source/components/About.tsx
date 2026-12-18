import React from 'react';
import aboutPortrait from '@/components/media/about-portrait';
import catBlue from '@/components/media/cat-blue';
import disco from '@/components/media/disco';
import heartChrome from '@/components/media/heart-chrome';
import star from '@/components/media/star';

export default function About() {
  return (
    <section className={"about"} id={"about"} aria-labelledby={"about-title"}>
    {"\n    "}
    <p className={"about__head"}>
      {"（ 01 ） About"}
    </p>
    {"\n\n    "}
    <div className={"about__text"}>
      {"\n      "}
      <h2 className={"sr-only"} id={"about-title"}>
        {"About"}
      </h2>
      {"\n      "}
      <p className={"about__say"} data-sweep={""}>
        {"Melanie keeps things. "}
        <em>
          {"Stamps, keys, a curious cat, a chrome heart or two"}
        </em>
        {": small objects that happened to be there at the right hour. By day she builds clinical software that will revolutionize the NICU. This site is the drawer where the work and the things live together."}
      </p>
      {"\n\n      "}
      <dl className={"about__facts"}>
        {"\n        "}
        <div>
          <dt>
            {"Based in"}
          </dt>
          <dd>
            {"Toronto, Canada"}
          </dd>
        </div>
        {"\n        "}
        <div>
          <dt>
            {"Does"}
          </dt>
          <dd>
            {"Full-stack, clinical tech"}
          </dd>
        </div>
        {"\n        "}
        <div>
          <dt>
            {"Now"}
          </dt>
          <dd>
            {"Corvita Biomedical"}
          </dd>
        </div>
        {"\n        "}
        <div>
          <dt>
            {"Hours"}
          </dt>
          <dd>
            {"10:00 to 19:00, most days"}
          </dd>
        </div>
      </dl>
      {"\n\n       \n      "}
      <div className={"things"}>
        {"\n        "}
        <button className={"thing"} type={"button"} data-name={"a curious cat"} data-note={"reminds Melanie to stay curious and find a little wonder."}>
          <canvas aria-hidden={"true"}></canvas>
          <img src={catBlue} alt={"Blue cat silhouette"} />
        </button>
        {"\n        "}
        <button className={"thing"} type={"button"} data-name={"a chrome heart"} data-note={"came off a jacket and never went back on."}>
          <canvas aria-hidden={"true"}></canvas>
          <img src={heartChrome} alt={"Chrome heart"} />
        </button>
        {"\n        "}
        <button className={"thing"} type={"button"} data-name={"a chrome star"} data-note={"was a prize for something nobody remembers."}>
          <canvas aria-hidden={"true"}></canvas>
          <img src={star} alt={"Chrome star"} />
        </button>
        {"\n        "}
        <button className={"thing"} type={"button"} data-name={"a disco ball"} data-note={"hangs over the desk and catches the four o’clock sun."}>
          <canvas aria-hidden={"true"}></canvas>
          <img src={disco} alt={"Disco ball"} />
        </button>
        {"\n      "}
      </div>
      {"\n      "}
      <p className={"things__say"} aria-live={"polite"}>
        {"（ "}
        <span className={"slot"}>
          <em id={"thing-name"}>
            {"pick a thing"}
          </em>
        </span>
        {" ） "}
        <span id={"thing-note"}>
          {"each one comes with a sentence."}
        </span>
      </p>
      {"\n    "}
    </div>
    {"\n\n    \n\n    "}
    <figure className={"portrait"} id={"portrait"} style={{"--fx": "16%", "--fy": "1%", "--fw": "50%", "--fh": "38%"}} data-lens={".378,.29,.05"} tabIndex={0}>
      {"\n      "}
      <canvas role={"img"} aria-label={"Placeholder portrait, drawn in moving characters"}></canvas>
      {"\n      "}
      <img src={aboutPortrait} alt={""} width={"720"} height={"939"} />
      {"\n      "}
      <span className={"portrait__frame"} aria-hidden={"true"}>
        <b>
          {"[MEL]"}
        </b>
      </span>
      {"\n      "}
      <figcaption>
        <span id={"portrait-status"}>
          {"ASCII 0% complete"}
        </span>
        <span>
          {"placeholder portrait"}
        </span>
      </figcaption>
      {"\n    "}
    </figure>
    {"\n\n    \n\n    "}
    <ul className={"marks"} aria-label={"Notes on the portrait"}>
      {"\n      "}
      <li className={"mark"} data-x={".52"} data-y={".07"}>
        <span className={"mark__txt"}>
          <b>
            {"(A) Focus"}
          </b>
          <span className={"mark__say"}>
            {"clinical software for the NICU"}
          </span>
        </span>
        <i className={"mark__line"}></i>
        <i className={"mark__dot"}></i>
      </li>
      {"\n      "}
      <li className={"mark"} data-x={".37"} data-y={".265"}>
        <span className={"mark__txt"}>
          <b>
            {"(B) Context"}
          </b>
          <span className={"mark__say"}>
            {"former medical interpreter"}
          </span>
        </span>
        <i className={"mark__line"}></i>
        <i className={"mark__dot"}></i>
      </li>
      {"\n      "}
      <li className={"mark"} data-x={".12"} data-y={".55"}>
        <span className={"mark__txt"}>
          <b>
            {"(C) Stack"}
          </b>
          <span className={"mark__say"}>
            {"React, TypeScript, Native"}
          </span>
        </span>
        <i className={"mark__line"}></i>
        <i className={"mark__dot"}></i>
      </li>
      {"\n      "}
      <li className={"mark"} data-x={".66"} data-y={".71"}>
        <span className={"mark__txt"}>
          <b>
            {"(D) Rules"}
          </b>
          <span className={"mark__say"}>
            {"mapping standards & regulations"}
          </span>
        </span>
        <i className={"mark__line"}></i>
        <i className={"mark__dot"}></i>
      </li>
      {"\n    "}
    </ul>
    {"\n  "}
  </section>
  );
}
