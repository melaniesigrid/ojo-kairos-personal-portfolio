import React, { useLayoutEffect, useRef } from 'react';
import { mountAnimations } from './animation/index.js';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import About from './components/About';
import SelectedWork from './components/SelectedWork';
import ProjectViewer from './components/ProjectViewer';
import Contact from './components/Contact';
import './css/style.css';
import './css/work.css';
import './css/about.css';
import './css/flow.css';
import './css/turns.css';
import './css/editor.css';

export default function App() {
  const pageRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => mountAnimations(pageRef.current), []);
  return (
    <main ref={pageRef}>
    {"\n  "}
    <Navigation />
    {"\n\n\n\n\n"}
    <div className={"intro"}>
      {"\n"}
      <Hero />
      {"\n\n  \n\n\n\n\n\n  "}
      <About />
      {"\n  "}
    </div>
    {"\n  "}
    <SelectedWork />
    {"\n\n   \n  "}
    <ProjectViewer />
    {"\n  \n\n\n  "}
    <Contact />
    {"\n"}
  </main>
  );
}
