import {readingSupport} from './server/class-writing-store.js';
import {getFeedbackNote,putFeedbackResponse,putTeacherFeedback,putWritingObservation, getStudentWriting,putStudentWriting,getTeacherWriting,deleteTeacherWriting,teacherWritingText} from './server/class-writing-store.js';
import http from 'node:http';
import { createHash } from 'node:crypto';
import { createClassroom, classroomInfo, getClassroom, joinClassroom, classroomCommand, recoverTeacher } from './server/classroom-store.js';
import { readFile } from 'node:fs/promises';
import { existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { RoomStore, RoomError } from './server/room-store.js';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.webp': 'image/webp', '.vtt': 'text/vtt; charset=utf-8' };
const send = (response, status, value) => { response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); response.end(JSON.stringify(value)); };
// Writing submissions carry up to three 1,000-character reflections and the spoken lines, so they get a
// larger, still bounded, limit than commands. The store checks every field length again.
export const writingBodyLimit = 65536;
async function body(request, limit = 16384) {
  if (!request.headers['content-type']?.startsWith('application/json')) throw new RoomError(400, '요청 형식을 확인해 주세요.');
  const chunks = []; let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) throw new RoomError(413, '입력한 내용이 너무 길어요.');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error();
    return value;
  } catch { throw new RoomError(400, '요청 내용을 확인해 주세요.'); }
}
export function requestHandler(store) {
  return async (request, response) => {
    try {
      const host = request.headers.host;
      const url = new URL(request.url, `http://${host}`);
      if (url.pathname.startsWith('/api/')) {
        if (request.headers.origin && ![`http://${host}`, `https://${host}`, 'https://iyagi-sogeuro-teacher.vercel.app'].includes(request.headers.origin)) throw new RoomError(403, '이 화면에서 다시 요청해 주세요.');
        const token = request.headers.authorization?.replace(/^Bearer /, '') || '';
        if (request.method === 'POST' && url.pathname === '/api/classes') return send(response, 201, createClassroom(store, await body(request)));
        const support = url.pathname.match(/^\/api\/(classes|rooms)\/(\d{6})\/reading-support$/);
        if (support) {
          const teacher = support[1] === 'classes';
          if (request.method !== 'POST' && (teacher || request.method !== 'GET')) throw new RoomError(405,'요청 방법을 확인해 주세요.');
          return send(response,200,readingSupport(store,support[2],token,teacher,request.method === 'POST' ? await body(request) : null));
        }
        const feedbackPath = url.pathname.match(/^\/api\/(classes|rooms)\/(\d{6})\/feedback$/);
        if (feedbackPath) {
          if (feedbackPath[1] === 'rooms' && request.method === 'GET') return send(response, 200, getFeedbackNote(store, feedbackPath[2], token));
          if (request.method !== 'POST') throw new RoomError(405, '요청 방법을 확인해 주세요.');
          return send(response, 200, (feedbackPath[1] === 'classes' ? putTeacherFeedback : putFeedbackResponse)(store, feedbackPath[2], token, await body(request)));
        }
        const observation = url.pathname.match(/^\/api\/classes\/(\d{6})\/writing\/observations$/);
        if (observation) {
          if (request.method !== 'POST') throw new RoomError(405, '요청 방법을 확인해 주세요.');
          return send(response, 200, putWritingObservation(store, observation[1], token, await body(request)));
        }
        const writingText = url.pathname.match(/^\/api\/classes\/(\d{6})\/writing\/text$/);
        if (writingText) { if (request.method !== 'GET') throw new RoomError(405, '요청 방법을 확인해 주세요.'); return send(response, 200, teacherWritingText(store, writingText[1], token)); }
        const writing=url.pathname.match(/^\/api\/(classes|rooms)\/(\d{6})\/writing(\/delete)?$/);
        if(writing){const cls=writing[1]==='classes',code=writing[2];if(request.method==='GET'&&!writing[3])return send(response,200,cls?getTeacherWriting(store,code,token):getStudentWriting(store,code,token));if(request.method==='POST')return send(response,200,cls&&writing[3]?deleteTeacherWriting(store,code,token,await body(request)):!cls&&!writing[3]?putStudentWriting(store,code,token,await body(request,writingBodyLimit)):(()=>{throw new RoomError(405,'요청 방법을 확인해 주세요.');})());throw new RoomError(405,'요청 방법을 확인해 주세요.');}
        const lesson = url.pathname.match(/^\/api\/classes\/(\d{6})(?:\/(info|join|commands|teacher))?$/);
        if (lesson) {
          if (request.method === 'GET' && lesson[2] === 'info') return send(response, 200, classroomInfo(store, lesson[1]));
          if (request.method === 'GET' && !lesson[2]) return send(response, 200, { snapshot: getClassroom(store, lesson[1], token) });
          if (request.method === 'POST' && lesson[2] === 'join') return send(response, 200, joinClassroom(store, lesson[1], await body(request)));
          if (request.method === 'POST' && lesson[2] === 'teacher') return send(response, 200, recoverTeacher(store, lesson[1], await body(request)));
          if (request.method === 'POST' && lesson[2] === 'commands') return send(response, 200, classroomCommand(store, lesson[1], token, await body(request)));
          throw new RoomError(405, '요청 방법을 확인해 주세요.');
        }
        if (request.method === 'POST' && url.pathname === '/api/rooms') return send(response, 201, store.create(await body(request)));
        const friendHost = url.pathname.match(/^\/api\/rooms\/(\d{6})\/host$/);
        if (friendHost) { if (request.method !== 'POST') throw new RoomError(405, '요청 방법을 확인해 주세요.'); return send(response, 200, store.recoverHost(friendHost[1], await body(request))); }
        const match = url.pathname.match(/^\/api\/rooms\/(\d{6})(?:\/(join|commands))?$/);
        if (!match) throw new RoomError(404, '방 주소를 확인해 주세요.');
        if (request.method === 'GET' && !match[2]) return send(response, 200, { snapshot: store.get(match[1], token, url.searchParams.get('protocol')) });
        if (request.method === 'POST' && match[2] === 'join') return send(response, 200, store.join(match[1], await body(request)));
        if (request.method === 'POST' && match[2] === 'commands') return send(response, 200, { snapshot: store.command(match[1], token, await body(request)) });
        throw new RoomError(405, '요청 방법을 확인해 주세요.');
      }
      if (!['GET', 'HEAD'].includes(request.method)) throw new RoomError(405, '요청 방법을 확인해 주세요.');
      const file = resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
      if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) throw new RoomError(404, '파일을 찾을 수 없어요.');
      const content = await readFile(file);
      const etag = '"' + createHash('sha256').update(content).digest('base64url') + '"';
      const cacheControl = /^\/react\/shared-[A-Z0-9]+\.js$/.test(url.pathname) ? 'public, max-age=31536000, immutable' : 'no-cache';
      const headers = { ETag: etag, 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': cacheControl, 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' };
      const matches = request.headers['if-none-match']?.split(',').some(tag => tag.trim() === '*' || tag.trim().replace(/^W\//, '') === etag);
      if (matches) { response.writeHead(304, headers); return response.end(); }
      // A stale or weak If-Range validator must return the complete representation.
      const allowRange = !request.headers['if-range'] || request.headers['if-range'] === etag;
      // Safari plays video only when byte ranges are honoured.
      const range = request.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
      if (allowRange && request.method === 'GET' && range && (range[1] || range[2])) {
        const start = range[1] ? Number(range[1]) : Math.max(0, content.length - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(Number(range[2]), content.length - 1) : content.length - 1;
        if (start > end || start >= content.length) {
          response.writeHead(416, { ...headers, 'Content-Range': `bytes */${content.length}` });
          return response.end();
        }
        response.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${content.length}`, 'Content-Length': end - start + 1 });
        return response.end(request.method === 'HEAD' ? undefined : content.subarray(start, end + 1));
      }
      response.writeHead(200, { ...headers, 'Content-Length': content.length });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
      if (error instanceof RoomError) send(response, error.status, { message: error.message });
      else if (error instanceof URIError || ['ENOENT', 'EISDIR'].includes(error.code)) send(response, 404, { message: '파일을 찾을 수 없어요.' });
      else { console.error(error); send(response, 500, { message: '저장하지 못했어요. 잠시 뒤 다시 전해 주세요.' }); }
    }
  };
}
export function createServer({ store = new RoomStore({ file: process.env.IYAGI_DATA_FILE || fileURLToPath(new URL('./.iyagi-data/rooms.json', import.meta.url)) }) } = {}) {
  const server = http.createServer(requestHandler(store));
  const timer = setInterval(() => { try { store.sweep(); } catch (error) { console.error(error); } }, 2000);
  timer.unref(); server.on('close', () => clearInterval(timer));
  return server;
}
const entryFile = process.argv[1] && resolve(process.argv[1]);
if (entryFile && existsSync(entryFile) && realpathSync(entryFile) === realpathSync(fileURLToPath(import.meta.url))) {
  const server = createServer();
  server.listen(Number(process.env.PORT || 4173), process.env.HOST || '127.0.0.1', () => console.log(`이야기 속으로: http://${process.env.HOST || '127.0.0.1'}:${server.address().port}`));
}
