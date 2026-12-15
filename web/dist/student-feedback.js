export async function roomReadingSupport(room,round,body) {
 const session=room.session;
 if (!session || room.snapshot?.round!==round) throw new Error('수업에 다시 들어와 주세요.');
 const value=await room.request('/api/rooms/'+session.code+'/reading-support',{
  token:session.token, method:body?'POST':'GET', ...(body ? {body:{...body,round}} : {})
 });
 if (session!==room.session || room.snapshot?.round!==round) throw new Error('수업 연결을 확인해 주세요.');
 if (body) void room.poll();
 return value;
}
export async function readFeedbackNote(room, round) {
 const session = room.session;
 if (!session || room.snapshot?.round !== round) throw new Error('이 수업의 답장을 다시 열어 주세요.');
 return room.request('/api/rooms/' + session.code + '/feedback', {token: session.token});
}
export async function sendFeedbackReply(room, reply) {
 const session = room.session;
 if (!session || room.snapshot?.round !== reply.round) throw new Error('이 수업의 답장을 다시 열어 주세요.');
 try {
  await room.request('/api/rooms/' + session.code + '/feedback', {method: 'POST', token: session.token, body: reply});
 } catch (error) {
  if (error.status === 409) await room.poll();
  throw error;
 }
 if (room.session === session) await room.poll();
}
