import { useLayoutEffect, useRef } from 'react';
import { mountAnimations } from './animation/index.js';
import About from './components/About';
import Contact from './components/Contact';
import Hero from './components/Hero';
import Navigation from './components/Navigation';
import ProjectViewer from './components/ProjectViewer';
import SelectedWork from './components/SelectedWork';
import './styles/style.css';
import './styles/work.css';
import './styles/about.css';
import './styles/flow.css';
import './styles/turns.css';
import './styles/editor.css';

export default function App() {
  const page = useRef<HTMLElement>(null);

  // The motion, WebGL and clock code works on the rendered DOM, so it mounts once the
  // markup is in place and cleans itself up on unmount.
  useLayoutEffect(() => mountAnimations(page.current), []);

  return (
    <main ref={page}>
      <Navigation />
      <div className="intro">
        <Hero />
        <About />
      </div>
      <SelectedWork />
      <ProjectViewer />
      <Contact />
    </main>
  );
}
