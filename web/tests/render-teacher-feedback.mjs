import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const built=await build({entryPoints:[fileURLToPath(new URL('../src/teacher/ClassTeacher.tsx',import.meta.url))],bundle:true,format:'esm',platform:'node',write:false,jsx:'automatic',loader:{'.vtt':'text'},plugins:[{name:'shared-react',setup(b){b.onResolve({filter:/^react(?:-dom)?(?:\/.*)?$/},a=>({path:import.meta.resolve(a.path),external:true}));}}]});
const dir=await mkdtemp(join(tmpdir(),'iyagi-feedback-')),file=join(dir,'Feedback.mjs');await writeFile(file,built.outputFiles[0].text);const {FeedbackForm}=await import(pathToFileURL(file).href);await rm(dir,{recursive:true,force:true});
export function renderTeacherFeedback(owner,record){const d=owner.entry(record),key=`${record.round}:${record.participant}`,state={session:{code:'123456'},revoked:false,unavailable:false,feedbacks:[{key,id:`feedback-${record.round}-${record.participant}`,text:d.text,message:d.message,busy:Boolean(d.busy),pending:Boolean(d.pending),writingRevision:d.writingRevision,changed:!d.pending&&!d.busy&&owner.changed(d,record)}]};return renderToStaticMarkup(createElement(FeedbackForm,{state,record:{document:record},store:{feedbackCursor(){return null;}}}));}
