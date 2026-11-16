import { firstReadingFor, newFirstReading, firstReadingView, mountFirstReading } from './first-reading.js';
import { ensembleReadings } from './ensemble-readings.js';
import { getEpisode } from './episode-registry.js';
const roles = {
 'palace-draft-v4':['rabbit','turtle'], 'honggildong-v3':['gildong','father'],
 'happy-prince-v1':['prince-statue','prince-swallow'], 'everlasting-shirt-v1':['shirt-changnam','shirt-teacher'],
 'emperor-clothes-v1':['emperor-minister','emperor-king'],
};
export function connectedReadingConfig(episode, seat) {
 const role=roles[episode]?.[seat];
 if(!role)return null;
 const existing=firstReadingFor(episode,role);
 if(existing)return existing;
 const p=ensembleReadings(episode)[0];
 return {key:`${episode}/${role}`,source:getEpisode(episode).source,question:'왕자가 제비에게 부탁한 까닭은 무엇인가요?',pages:[{title:p.title,label:p.label,location:p.source,blocks:[{kind:'narration',text:p.text}]}]};
}
export function prepareConnectedReading(solo, episode, seat) {
 const config=connectedReadingConfig(episode,seat);
 if(!solo.firstReading)solo.firstReading=newFirstReading(config);
 return config;
}
export { firstReadingView, mountFirstReading };
