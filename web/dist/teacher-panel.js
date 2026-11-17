import {mountTeacherPanel} from './react/auxiliary-workspace.js';
const dialog=document.createElement('dialog');dialog.id='teacher-dialog';dialog.className='teacher-dashboard';dialog.setAttribute('aria-labelledby','teacher-panel-title');document.body.append(dialog);
const panel=mountTeacherPanel(dialog);
document.addEventListener('click',event=>{const trigger=event.target.closest('[data-open-teacher]');if(trigger){event.preventDefault();trigger.focus({preventScroll:true});panel.open();}});
