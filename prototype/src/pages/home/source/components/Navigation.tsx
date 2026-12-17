import React from 'react';

export default function Navigation() {
  return (
    <nav className={"nav"} aria-label={"Primary"}>
    {"\n    "}
    <a className={"nav__item nav__item--l"} data-scroll={"#top"} role={"link"} tabIndex={0}>
      <span className={"rv"}>
        <span>
          {"Melanie Baratto"}
        </span>
      </span>
    </a>
    {"\n    "}
    <a className={"nav__item nav__item--c"} data-scroll={"#work"} role={"link"} tabIndex={0}>
      <span className={"rv"}>
        <span>
          {"Selected Work"}
        </span>
      </span>
    </a>
    {"\n    "}
    <span className={"nav__item nav__item--r"}>
      {"\n      "}
      <a className={"nav__top"} data-scroll={"#top"} role={"link"} tabIndex={0}>
        <span className={"rv"}>
          <span>
            {"Top ↑"}
          </span>
        </span>
      </a>
      {"\n      "}
      <a data-scroll={"#about"} role={"link"} tabIndex={0}>
        <span className={"rv"}>
          <span>
            {"About"}
          </span>
        </span>
      </a>
      {"\n      "}
      <a data-scroll={"#contact"} role={"link"} tabIndex={0}>
        <span className={"rv"}>
          <span>
            {"Contact"}
          </span>
        </span>
      </a>
      {"\n    "}
    </span>
    {"\n  "}
  </nav>
  );
}
