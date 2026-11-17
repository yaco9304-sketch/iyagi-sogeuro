import { mountPrinceWorkspace } from '../dist/react/prince-workspace.js';
import { mountPrinceReadingSettings } from './prince-reading-settings.js';
const application = mountPrinceWorkspace(document.querySelector('#prince-root'));
application.start();
mountPrinceReadingSettings();
