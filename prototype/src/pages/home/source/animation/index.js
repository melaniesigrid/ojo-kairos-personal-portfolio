import { createRuntime } from './runtime.js';
import { initMotion } from './motion.js';
import { initHero } from './hero.js';
import { initEditor } from './editor.js';
import { initWork } from './work.js';
import { initAbout } from './about.js';
import { initType } from './type.js';
import { initFlow } from './flow.js';
import { initTurns } from './turns.js';
import { initContact } from './contact.js';

export function mountAnimations(root) {
  const runtime = createRuntime(root);
  try {
    initMotion(runtime);
    initHero(runtime);
    initEditor(runtime);
    initWork(runtime);
    initAbout(runtime);
    initType(runtime);
    initFlow(runtime);
    initContact(runtime);
    initTurns(runtime);
  } catch (error) {
    runtime.dispose();
    throw error;
  }
  return runtime.dispose;
}
