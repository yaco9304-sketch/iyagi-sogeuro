import { Readable } from 'node:stream';
import { requestHandler, writingBodyLimit } from '../server.js';
import { RoomError } from './room-store.js';
import { partitionedCloudStore } from './cloud-partitions.js';

async function bufferedRequest(request) {
  const url = new URL(request.url, `https://${request.headers.host}`);
  const path = request.query?.__iyagi_api_path ?? url.searchParams.get('__iyagi_api_path');
  if (url.pathname === '/api/index' && typeof path === 'string' && path.startsWith('/api/')) url.pathname = path;
  url.searchParams.delete('__iyagi_api_path');
  if (!url.pathname.startsWith('/api/')) throw new RoomError(404, '방 주소를 확인해 주세요.');
  let content = Buffer.alloc(0);
  if (!['GET', 'HEAD'].includes(request.method)) {
    if (Number(request.headers['content-length']) > writingBodyLimit) throw new RoomError(413, '입력한 내용이 너무 길어요.');
    let parsed;
    try { parsed = request.body; } catch { throw new RoomError(400, '요청 내용을 확인해 주세요.'); }
    if (parsed !== undefined) {
      content = Buffer.isBuffer(parsed) ? parsed : Buffer.from(typeof parsed === 'string' ? parsed : JSON.stringify(parsed));
    } else {
      const chunks = []; let size = 0;
      for await (const chunk of request) {
        size += Buffer.byteLength(chunk);
        if (size > writingBodyLimit) throw new RoomError(413, '입력한 내용이 너무 길어요.');
        chunks.push(Buffer.from(chunk));
      }
      content = Buffer.concat(chunks);
    }
    if (content.length > writingBodyLimit) throw new RoomError(413, '입력한 내용이 너무 길어요.');
  }
  return { url: url.pathname + url.search, method: request.method, headers: request.headers, content };
}

// What the storage layer needs to find the right partition: method, path and, for a create, its request id.
function routing(incoming) {
  let body = null;
  try { body = incoming.content.length ? JSON.parse(incoming.content.toString('utf8')) : null; } catch {}
  return { method: incoming.method, pathname: new URL(incoming.url, 'https://app.invalid').pathname, body };
}

export function cloudHandler(transaction = partitionedCloudStore) {
  return async (request, response) => {
    try {
      const incoming = await bufferedRequest(request);
      const maintenance = new URL(incoming.url, 'https://app.invalid').pathname === '/api/maintenance';
      if (maintenance && (!process.env.CRON_SECRET || incoming.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`)) {
        throw new RoomError(401, '접근 권한을 확인해 주세요.');
      }
      if (maintenance && incoming.method !== 'GET') throw new RoomError(405, '요청 방법을 확인해 주세요.');
      const result = await transaction(async store => {
        if (maintenance) return { status: 204, headers: { 'Cache-Control': 'no-store' } };
        let result;
        const buffered = {
          writeHead(status, headers) { result = { status, headers }; },
          end(body) { result.body = body; },
        };
        const attempt = Object.assign(Readable.from(incoming.content.length ? [incoming.content] : []), incoming);
        await requestHandler(store)(attempt, buffered);
        if (result.status >= 500) throw new Error('API failed; cloud transaction rolled back');
        return result;
      }, routing(incoming));
      response.writeHead(result.status, result.headers);
      response.end(result.body);
    } catch (error) {
      if (!(error instanceof RoomError)) console.error('Cloud request failed', error.code || error.name);
      response.writeHead(error instanceof RoomError ? error.status : 503,
        { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ message: error instanceof RoomError ? error.message : '서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.' }));
    }
  };
}
