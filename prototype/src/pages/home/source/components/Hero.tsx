import React from 'react';
import catBlue from '@/components/media/cat-blue';
import chromeShell from '@/components/media/chrome-shell';
import cursor from '@/components/media/cursor';
import disco from '@/components/media/disco';
import dogStamp from '@/components/media/dog-stamp';
import heartChrome from '@/components/media/heart-chrome';
import heartCompact from '@/components/media/heart-compact';
import jumpingFriends from '@/components/media/jumping-friends';
import origamiCrane from '@/components/media/origami-crane';
import pin from '@/components/media/pin';
import silverKey from '@/components/media/silver-key';
import star from '@/components/media/star';

export default function Hero() {
  return (
    <header className={"hero"} id={"top"}>
    {"\n\n  \n\n\n\n\n\n\n\n  "}
    <h1 className={"words"} aria-label={"Melanie’s Portfolio"}>
      {"\n    "}
      <span className={"word word--l"} data-split={""}>
        {"MELANIE'S"}
      </span>
      {"\n    "}
      <span className={"word word--r"} data-split={""}>
        {"Portfolio"}
      </span>
      {"\n  "}
    </h1>
    {"\n\n  "}
    <div className={"dial"} id={"dial"}>
      {"\n    "}
      <div className={"trail"} id={"trail"} aria-hidden={"true"}></div>
      {"\n\n    "}
      <div className={"obj"} style={{"--h": "0", "--w": ".33", "--d": ".5"}} data-name={"a chrome heart"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={heartChrome} alt={"Chrome heart"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <a className={"obj"} data-scroll={"#work"} role={"link"} tabIndex={0} style={{"--h": "1", "--w": ".42", "--d": "1"}} data-name={"a curious cat"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={catBlue} alt={"Blue cat silhouette"} />
        </span>
        {"\n      "}
        <span className={"obj__tag"} style={{"top": "calc(var(--size) * .33)"}}>
          {"[WORK]"}
        </span>
        {"\n    "}
      </a>
      {"\n    "}
      <div className={"obj"} style={{"--h": "2", "--w": ".42", "--d": ".7"}} data-name={"a silver crane"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={origamiCrane} alt={"Chrome origami crane"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <a className={"obj"} data-scroll={"#contact"} role={"link"} tabIndex={0} style={{"--h": "3", "--w": ".42", "--d": ".4"}} data-name={"two jumping friends"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={jumpingFriends} alt={"Two figures holding hands and jumping"} />
        </span>
        {"\n      "}
        <span className={"obj__tag"} style={{"top": "calc(var(--size) * .28)"}}>
          {"[CONTACT]"}
        </span>
        {"\n    "}
      </a>
      {"\n    "}
      <div className={"obj"} style={{"--h": "4", "--w": ".22", "--d": "1.1"}} data-name={"a push pin"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={pin} alt={"Silver push pin"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <div className={"obj"} style={{"--h": "5", "--w": ".42", "--d": ".6"}} data-name={"a chrome shell"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={chromeShell} alt={"Chrome scallop shell"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <div className={"obj"} style={{"--h": "6", "--w": ".33", "--d": ".9"}} data-name={"a disco ball"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={disco} alt={"Disco ball"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <div className={"obj"} style={{"--h": "7", "--w": ".42", "--d": ".5"}} data-name={"a heart mirror"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={heartCompact} alt={"Chrome heart compact mirror"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <div className={"obj"} style={{"--h": "8", "--w": ".35", "--d": "1"}} data-name={"a chrome star"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={star} alt={"Chrome star"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <a className={"obj"} data-scroll={"#about"} role={"link"} tabIndex={0} style={{"--h": "9", "--w": ".42", "--d": ".7"}} data-name={"a dog stamp"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={dogStamp} alt={"Dachshund postage stamp"} />
        </span>
        {"\n      "}
        <span className={"obj__tag"} style={{"top": "calc(var(--size) * .26)"}}>
          {"[ABOUT]"}
        </span>
        {"\n    "}
      </a>
      {"\n    "}
      <div className={"obj"} style={{"--h": "10", "--w": ".42", "--d": "1.1"}} data-name={"a silver key"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={silverKey} alt={"Ornate silver key"} />
        </span>
        {"\n    "}
      </div>
      {"\n    "}
      <div className={"obj"} style={{"--h": "11", "--w": ".33", "--d": ".8"}} data-name={"a silver cursor"}>
        {"\n      "}
        <span className={"obj__in"}>
          <img src={cursor} alt={"Silver cursor arrow"} />
        </span>
        {"\n    "}
      </div>
      {"\n\n    "}
      <svg className={"hands"} viewBox={"-100 -100 200 200"} aria-hidden={"true"}>
        {"\n      "}
        <defs>
          {"\n        "}
          <g id={"shape-h"}>
            {"\n          "}
            <path fillRule={"evenodd"} d={"M-1.5 0 L-1.9 -13 C-2.4 -17 -6.2 -19.5 -5.6 -24 C-5 -28.5 -1.8 -29.5 -1 -34 L0 -42 L1 -34 C1.8 -29.5 5 -28.5 5.6 -24 C6.2 -19.5 2.4 -17 1.9 -13 L1.5 0 Z M0 -25.5 A1.5 1.5 0 1 0 0 -22.5 A1.5 1.5 0 1 0 0 -25.5 Z"}></path>
            {"\n          "}
            <rect x={"-1.4"} y={"0"} width={"2.8"} height={"9"}></rect>
            {"\n          "}
            <circle cy={"11.5"} r={"3.8"}></circle>
            {"\n        "}
          </g>
          {"\n        "}
          <g id={"shape-m"}>
            {"\n          "}
            <path fillRule={"evenodd"} d={"M-1.2 0 L-1.6 -36 C-2 -41 -5.6 -44 -5 -49 C-4.4 -54 -1.5 -55.5 -.8 -61 L0 -76 L.8 -61 C1.5 -55.5 4.4 -54 5 -49 C5.6 -44 2 -41 1.6 -36 L1.2 0 Z M0 -50.4 A1.4 1.4 0 1 0 0 -47.6 A1.4 1.4 0 1 0 0 -50.4 Z"}></path>
            {"\n          "}
            <rect x={"-1.2"} y={"0"} width={"2.4"} height={"11"}></rect>
            {"\n          "}
            <circle cy={"13.5"} r={"3.6"}></circle>
            {"\n        "}
          </g>
          {"\n        "}
          <rect id={"shape-s-ray"} x={"-.45"} y={"-72"} width={".9"} height={"72"}></rect>
          {"\n      "}
        </defs>
        {"\n\n      "}
        <g className={"hands__ghosts"} id={"hands-ghosts"}>
          {"\n        "}
          <circle className={"dial__orbit"} r={"100"}></circle>
          {"\n        "}
          <g id={"ghosts-h"}>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-h"} style={{"opacity": ".32"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-h"} style={{"opacity": ".18"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-h"} style={{"opacity": ".09"}}></use>
            {"\n        "}
          </g>
          {"\n        "}
          <g id={"ghosts-m"}>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-m"} style={{"opacity": ".30"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-m"} style={{"opacity": ".17"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-m"} style={{"opacity": ".08"}}></use>
            {"\n        "}
          </g>
          {"\n        "}
          <g id={"ghosts-s"}>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-s-ray"} style={{"opacity": ".44"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-s-ray"} style={{"opacity": ".34"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-s-ray"} style={{"opacity": ".25"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-s-ray"} style={{"opacity": ".17"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-s-ray"} style={{"opacity": ".11"}}></use>
            {"\n          "}
            <use className={"hands__ghost"} href={"#shape-s-ray"} style={{"opacity": ".06"}}></use>
            {"\n        "}
          </g>
          {"\n      "}
        </g>
        {"\n\n      "}
        <g id={"hand-h"}>
          <use href={"#shape-h"}></use>
        </g>
        {"\n      "}
        <g id={"hand-m"}>
          <use href={"#shape-m"}></use>
        </g>
        {"\n      "}
        <g id={"hand-s"}>
          {"\n        "}
          <rect x={"-.45"} y={"-72"} width={".9"} height={"80"}></rect>
          {"\n        "}
          <rect x={"-1.5"} y={"6"} width={"3"} height={"24"} rx={"1.5"}></rect>
          {"\n      "}
        </g>
        {"\n      "}
        <circle r={"3.4"}></circle>
        {"\n      "}
        <circle className={"gem"} r={"1.2"}></circle>
        {"\n    "}
      </svg>
      {"\n\n    "}
      <p className={"dial__label"} aria-hidden={"true"}>
        {"Hands for"}
        <br />
        {"25 cm / 9,85 in"}
        <br />
        {"clock"}
      </p>
      {"\n  "}
    </div>
    {"\n\n  "}
    <p className={"says"}>
      {"\n    "}
      <span className={"rv"}>
        <span>
          {"it’s "}
          <span className={"paren paren--l"}>
            {"（"}
          </span>
          <span className={"slot"}>
            <span id={"slot"}>
              {"a chrome heart"}
            </span>
          </span>
          <span className={"paren paren--r"}>
            {"）"}
          </span>
          {" o’clock"}
        </span>
      </span>
      {"\n  "}
    </p>
    {"\n\n  "}
    <p className={"meta"}>
      {"\n    "}
      <span className={"rv"}>
        <span>
          {"Local time, "}
          <time id={"digital"}>
            {"00:00:00"}
          </time>
        </span>
      </span>
      {"\n    "}
      <span className={"rv meta__2"}>
        <span>
          {"scroll, or pick an hour ↓"}
        </span>
      </span>
      {"\n  "}
    </p>
    {"\n\n  "}
    <button className={"hero-edit-toggle"} id={"hero-edit-toggle"} type={"button"} aria-expanded={"false"} aria-controls={"hero-editor"}>
      {"Edit hero"}
    </button>
    {"\n  "}
    <aside className={"hero-editor"} id={"hero-editor"} aria-label={"Hero layout editor"} hidden={true}>
      {"\n    "}
      <div className={"hero-editor__head"}>
        {"\n      "}
        <h2>
          {"Hero layout"}
        </h2>
        {"\n      "}
        <button className={"hero-editor__close"} id={"hero-editor-close"} type={"button"} aria-label={"Close hero editor"}>
          {"×"}
        </button>
        {"\n    "}
      </div>
      {"\n    "}
      <p className={"hero-editor__hint"}>
        {"Text and letter spacing are locked. Adjust sizes here, or use Arrange words to drag without this panel."}
      </p>
      {"\n    "}
      <div className={"hero-editor__fields"} id={"hero-editor-fields"}></div>
      {"\n    "}
      <div className={"hero-editor__actions"}>
        {"\n      "}
        <button id={"hero-editor-arrange"} type={"button"}>
          {"Arrange words"}
        </button>
        {"\n      "}
        <button id={"hero-editor-save"} type={"button"}>
          {"Save"}
        </button>
        {"\n      "}
        <button id={"hero-editor-export"} type={"button"}>
          {"Export JSON"}
        </button>
        {"\n      "}
        <button id={"hero-editor-copy"} type={"button"}>
          {"Copy JSON"}
        </button>
        {"\n      "}
        <button id={"hero-editor-reset"} type={"button"}>
          {"Reset"}
        </button>
        {"\n    "}
      </div>
      {"\n    "}
      <p className={"hero-editor__status"} id={"hero-editor-status"} aria-live={"polite"}>
        {"Your changes stay in this tab until you save or export them."}
      </p>
      {"\n  "}
    </aside>
    {"\n"}
  </header>
  );
}
