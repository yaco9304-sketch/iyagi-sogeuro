import type { WorkId } from '../contracts/common.ts';

export const readingQuestions: Record<WorkId, string> = {
  'palace-draft-v4': '토끼와 자라는 서로의 말을 어디까지 믿을 수 있을까요?',
  'honggildong-v3': '길동은 왜 아버지를 아버지라고 부르고 싶었을까요?',
  'happy-prince-v1': '왕자와 제비는 무엇을 내주고, 무엇을 지키고 싶었을까요?',
  'everlasting-shirt-v1': '창남이는 자기 이야기를 언제, 누구에게 들려주고 싶었을까요?',
  'emperor-clothes-v1': '내가 본 것과 남들이 하는 말이 다르면 어떻게 말할까요?',
};

// The source passage nearest each playable scene, including scenes that depart from the book.
export const sourceStops: Record<WorkId, number[]> = {
  'palace-draft-v4': [3,4,5], 'honggildong-v3': [0,1,1,2],
  'happy-prince-v1': [1,2,3,4], 'everlasting-shirt-v1': [1,2,4], 'emperor-clothes-v1': [1,2,5],
};
