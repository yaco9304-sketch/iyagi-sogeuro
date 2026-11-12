import { episode as tokki } from './story-data-v3.js';
import { episode as hong } from './honggildong-data-v2.js';
import { source, passages } from './tokki-source.js';

export const support = {
  flow: 'own-first',
  thoughtLabel: '내 생각을 말하거나 짧게 적어 보세요.',
  reasonQuestion: '어떤 말 때문에 그렇게 생각했나요?',
  help: {
    expression: '나는 이 인물이 …라고 느꼈어요. 말로 먼저 해도 좋아요.',
    reason: '마음에 남은 말을 다시 읽어 보세요. 그 말과 내 생각이 어떻게 이어지나요?',
  },
  discussion: {
    reason: '어떤 말이나 상황을 보고 그렇게 골랐나요?',
    uptake: '친구 한 명의 말을 듣고, 어떤 뜻인지 물어보세요.',
    same: '같은 행동을 골라도 까닭은 다를 수 있어요.',
    final: '그대로 골라도, 바꿔도 좋아요.',
  },
};
const withoutQuestion = ({ question, ...passage }) => passage;
export const tokkiEpisode = {
  ...tokki, id: 'palace-draft-v4', source: structuredClone(source), readingSupport: structuredClone(support),
  passages: passages.map(passage => ({
    ...withoutQuestion(passage), interpretations: [], examples: [],
    ...(passage.id === 'tokki-claim' ? {
      readingOnly: true, context: '토끼가 용왕에게 한 말이에요. 실제 동물의 몸에 관한 설명은 아니에요.',
    } : passage.id === 'tokki-task' ? {
      readingOnly: true, context: '용왕이 토끼에게 한 말이에요.',
    } : {
      question: '용왕은 토끼의 말을 어떻게 여기고 있나요?', context: '용왕이 토끼에게 한 말이에요.',
      wordHelp: '교활하다: 남을 속이려고 꾀를 부린다는 뜻이에요.',
      examples: ["'교활하구나'라는 말에서 용왕이 토끼의 말을 믿지 않는다고 읽었어요."],
    }),
  })),
};
export const hongEpisode = {
  ...hong, id: 'honggildong-v3', source: structuredClone(hong.source), readingSupport: structuredClone(support),
  passages: hong.passages.map(passage => ({
    ...passage, interpretations: [],
    ...(passage.id === 'honggildong-name' ? {
      question: '이 말에서 길동의 어떤 마음이 느껴지나요?',
      examples: ["'아버지를 아버지라' 부르지 못한다는 말에서 길동의 서러운 마음을 읽었어요."],
    } : passage.id === 'honggildong-father' ? {
      question: '아버지는 길동을 어떻게 대하고 있나요?', context: '앞 대목의 말을 들은 뒤의 반응이에요.',
      precedingPassageId: 'honggildong-name',
      examples: ["'크게 꾸짖었어요'라는 말에서 아버지가 길동에게 엄하게 대한다고 읽었어요."],
    } : {
      question: "'크게 놀랐어요'라는 말에서 어머니의 어떤 마음이 느껴지나요?",
      context: '길동이 떠나겠다고 말한 뒤의 반응이에요.',
      examples: ["'크게 놀랐어요'라는 말에서 어머니의 놀란 마음을 읽었어요."],
    }),
  })),
};
