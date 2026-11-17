import { mountClassTeacher } from './react/class-teacher.js';
const workspace = mountClassTeacher(document.querySelector('#classroom'));
workspace.start();
window.addEventListener('hashchange', () => workspace.store.hashChanged());
window.addEventListener('pagehide', () => workspace.stop());
window.addEventListener('pageshow', () => workspace.start());
