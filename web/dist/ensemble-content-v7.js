import { deepWorks } from './ensemble-content-v6.js';
import * as tokki from './ensemble-v7/tokki.js';
import * as honggildong from './ensemble-v7/honggildong.js';
import * as prince from './ensemble-v7/prince.js';
import * as shirt from './ensemble-v7/shirt.js';
import * as emperor from './ensemble-v7/emperor.js';

export const storyWorks = structuredClone(deepWorks);

const manuscripts = {
 'palace-draft-v4': tokki,
 'honggildong-v3': honggildong,
 'happy-prince-v1': prince,
 'everlasting-shirt-v1': shirt,
 'emperor-clothes-v1': emperor,
};

for (const [episode, manuscript] of Object.entries(manuscripts)) {
 const work = storyWorks[episode];
 for (const [id, text] of Object.entries(manuscript.turns)) work.nodes[id].text = text;
 for (const [id, texts] of Object.entries(manuscript.variants)) {
  work.nodes[id].variants.forEach((variant, index) => {
   variant.text = texts[index];
  });
 }
 for (const ending of work.endings) ending.text = manuscript.endings[ending.id];
}

// Either report lets the Prince thank the Swallow; only the detailed one tells him the girl laughed.
storyWorks['happy-prince-v1'].nodes['match-prince-reply'].choices
 .find(choice => choice.id === 'grateful').label = '보석을 건네고 돌아온 제비에게 고마움 전하기';
