# 체험 본문 확장판 결과

다섯 작품의 체험 상황 56곳과 조건별 문장 1곳을 확장했다. 상황 설명 원고 총합은 2,464자에서 10,439자로 약 4.2배다. 노드 전체의 합이며 한 학생이 모두 읽는 양이 아니다. [집계](length-audit.json), [범위·원작 경계·판본 보존](../../../docs/planning/체험본문-확장판-2026-11-16.md), [노드별 근거](../../../evidence/literature/ensemble-v2/grounding.json).

이번에는 실제 선택 전 상황을 보강했다. 새 사건·선택지 추가와 원작 읽기 전문 확장은 하지 않았다. 가상 1인칭 서술이며 원작 직접 인용이나 확정 심리로 표시하지 않는다.

## 검증

- 전체 자동 테스트 703개 통과. [로그](unit-tests.log).
- 다섯 작품 교사+학생4명 모둠, 혼자 체험10역할 끝까지 진행. 작성 대사 새로고침 복원, 개인 해석 비공개, 교사 글 열람·삭제 확인. [브라우저 결과](browser/browser.json).
- 구판 다섯 작품 해시 일치, 구판 수업 진행·서버 재시작 복원, 기본 새 판본·알 수 없는 판본 거부 확인. [고정 해시](../../../web/tests/fixtures/ensemble-v1-digests.json).
- 구판 혼자 체험5개 유지 후 전환: 기존 시도 그대로 보관 → 새 ID의 확장판 → 새로고침 확인. [판본 전환 결과](edition-browser/edition-browser.json).
- 긴 본문 대표 노드5개 × 화면4종(1024×768/768×1024/1366×768/390×844) × 읽기 글자 배율1·2 =40조건: 가로 넘침·본문 잘림 없음, 스크롤 후 행동 버튼 접근 가능. 브라우저 페이지 확대나 실기기 검사가 아닌 Chrome 화면·글자 배율 에뮬레이션이다.
- 메인 자체 검증. Claude·외부 검수나 실제 학생 학습 효과 검증으로 표시하지 않는다. [종합 결과와 검사 보정 내역](verification.json).

Modern Web Guidance의 typography·content-first-noise-reduction 가이드 전체를 확인했다. 현재 읽기 화면의 rem 기반 글자 배율·자연 높이·줄바꿈을 유지했고 새 CSS/API를 적용할 필요는 없었다. 본문을 줄이거나 잘라 화면에 맞추지 않았다.

## 실행

```sh
node web/tools/audit-ensemble-length.mjs
npm --prefix web test
IYAGI_QA_OUTPUT=output/development/story-prose-expansion-2026-11-16/browser node web/tests/ensemble-browser.mjs
IYAGI_QA_OUTPUT=output/development/story-prose-expansion-2026-11-16/edition-browser node web/tests/ensemble-edition-browser.mjs
```

[프로덕션 배포와 Ready 확인](deployment.json): 메인 `https://iyagi-sogeuro.vercel.app` 및 기존 교사 주소를 갱신했다. 구현 `f87cdb8`·근거/검증 `77559fb`를 나누어 커밋하고 main에 푸시했다. 새 혼자 체험·교사 수업의 기본값은 ensemble-v2, 기존 방과 저장 시도는 ensemble-v1을 유지한다. 기존 혼자 체험에는 “확장판으로 새로 시작”이 있으며 기존 시도를 보관한 뒤 시작한다.
