# React · TypeScript 전환 실행

사용자 승인: 2026-11-17 “지금 하는거 끝내고 이 작업도 이어서 진행해.” 문학 수용 연결 기능의 구현·검증·배포 뒤 착수한다. 메인이 구현·검증하며 자체 검증을 Claude 검수로 표시하지 않는다.

## 범위와 순서

1. 교사 공간 전체: 수업 전·중·후 탐색, 개설·복구, 모둠 관리, 제출 글 열람·내려받기·삭제.
2. 연결 사건 체험: 다섯 작품의 혼자 하기·모둠 화면을 함께 전환한다.
3. 기존 진입·인물 체험·설정·도구: 미디어·USB 경로와 구판 저장 자료를 보존한다.

교사 전환만으로 전체 전환을 완료했다고 기록하지 않는다. 각 단계에서 교체한 HTML 문자열 렌더러와 이벤트를 제거한다. 기존 원고·엔진·서버는 UI 전환과 구별하여 유지한다.

## 첫 단계 계약

| 책임 | 구현 위치와 계약 |
|---|---|
| 외부 자료 검사 | `web/src/contracts/teacher.ts`: 응답·기존 세션 JSON을 `unknown`에서 검사한다. 화면이 읽을 값만 형식을 확인하고 원본 학생 글 다운로드 자료는 보존한다. |
| 통신·재시도·보관 | `web/src/services/teacher-store.ts`: `subscribe/getSnapshot`, 사용자 명령, `start/stop`. 스냅샷은 변경 때만 새 참조를 만든다. POST는 사용자 명령에서만 실행한다. |
| 화면·입력·포커스 | `web/src/teacher/`: React JSX. 한 DOM 하위 트리는 React만 갱신한다. 입력 값은 화면 이동·조회·모달 닫기에도 유지한다. |
| 진입 | `mountTeacherWorkspace(root, options)`의 `start/stop` 계약을 유지한다. 내부 모달은 열 때만 번들을 불러오며, 불러오는 동안 닫으면 조회를 시작하지 않는다. |
| 출력 | `web/dist/react/`만 생성한다. 기존 `dist` 소스·미디어는 지우지 않는다. `web/build/teacher-dashboard`는 기존 별도 배포 산출물이다. |

## 학생 공통 화면 계약

두 번째 단계는 `ensemble.html`의 다섯 작품 전체와 ensemble-v1/v2/v3 기록을 함께 옮긴다. `src/contracts/ensemble.ts`에서 저장 세계·서버가 걸러 준 현재 시점·원작·첫 읽기 자료를 검사한다. `src/services/ensemble-store.ts`가 기존 엔진/RoomClient 호출과 초안 키·보관·복구를 맡고 React는 JSX·입력·native dialog 본문을 맡는다. 서버가 보낸 정보 밖의 상대 관찰을 UI가 추측하지 않는다.

입력 변경은 제출과 구별한다. 조회 때 React 입력 요소·열린 details를 유지하며, 장면 변경 때는 기존 키의 초안을 불러온다. 첫 읽기→인물 전환→행동/상대 반응→원작 읽기·근거 표시→감상·내려받기와 이미지 확대/기록 모달을 모두 전환한다. HTML 문자열을 React에 주입하는 임시 래퍼는 사용하지 않는다. 첫 읽기 설정·원고·판본·digest·API는 기존 모듈을 재사용하고 기존 첫 읽기 HTML 렌더러는 다른 구판 화면의 소비자가 있으므로 그 소비자 전환 전까지 유지한다.

기존 `ensemble-ui.js`의 학생 렌더/이벤트와 전용 `ensemble-learning-view.js`는 소비자를 옮긴 뒤 제거한다. 새 출력은 `dist/react/ensemble-workspace.js`, 기존 `ensemble-ui.js`는 학생/교사 진입과 수명 관리만 남긴다. 검사 범위는 5작품×2역할, 4인 수업, 구판 두 판본, 근거 표시·감상·소실 응답·한글 조합 입력·모달 초점·회전·글자 확대·USB다. 학습 내용·새 활동 추가와 UI 프레임워크 전환을 섞지 않는다.

학생 전환 중 확인한 별도 학습 맥락 후속: 제비의 기존 첫 읽기·역할 안내는 둘째 밤 자료를 사용하지만 연결 사건은 첫째 밤 루비에서 시작한다. 새 UI도 이 기존 자료를 그대로 재사용했다. 다음 진입·역할 안내 단계에서 현재 장면과 인물이 이미 아는 사실을 맞추며, 원작 전체 줄거리와 독자로서 읽은 정보는 숨기지 않는다. 이 문제를 이번 프레임워크 전환으로 해결했다고 기록하지 않는다.

기존 검토의 `web/build/app` 전체 복사보다 `dist/react`의 제한된 출력을 선택했다. 현재 정적 주소·Node 서버의 원고 import·USB 복사 구조를 유지하면서 생성물 소유권을 분리할 수 있기 때문이다. 새 TypeScript에는 strict 검사를 적용하고 기존 JS의 `allowJs`는 상호 호출에만 사용한다. 기존 JS 전체가 엄격 검사됐다고 주장하지 않는다.

## 보존·복귀

세션 키 `iyagi-ensemble-teacher-v1`, 개설·복구·명령의 경로와 JSON, 보관된 pending의 요청 ID·본문, 학생 기록, 활동 판본·digest는 그대로 둔다. 서버 API는 이 단계에서 바꾸지 않는다. 이미 열린 구버전 브라우저와 새 UI가 같은 API를 사용할 수 있다. 복귀는 UI 전환 커밋을 되돌린 뒤 이전 빌드·배포를 선택하며, 수업 자료를 역변환하거나 삭제하지 않는다.

## 검증과 종료 조건

`tsc --noEmit`과 esbuild를 별도로 실행한다. 기존 교사 브라우저 검사에서 실제 API를 이용한 개설·응답 유실 재시도·복구·닫기 후 조회 중단·재열기·화면 이동 포커스를 확인한다. 제출 글·진행 중 수업의 기존 서버 검사도 유지한다. React StrictMode에서 중복 POST/타이머를 만들지 않는지 확인한다. 온라인·교사 별도 산출물·USB 빌드의 진입 파일을 함께 점검한다.

태블릿 가로·세로와 노트북 크기의 Chrome 에뮬레이션을 실제 패드 검증으로 표시하지 않는다. 속도 향상이나 학습 효과를 측정했다고 주장하지 않는다.

참고한 공식 문서: [기존 프로젝트에 React 도입](https://react.dev/learn/add-react-to-an-existing-project), [외부 상태 구독](https://react.dev/reference/react/useSyncExternalStore), [StrictMode](https://react.dev/reference/react/StrictMode), [TypeScript strict](https://www.typescriptlang.org/tsconfig/strict.html), [esbuild TypeScript](https://esbuild.github.io/content-types/#typescript). 관련 절 열람이며 전체 정독은 아니다. 중앙 기록은 `TECH-REACT-TS-ADOPTION-20261116`에 연결한다.

진행 상태: 교사 공간 구현·자체 검증·학생/교사 운영 배포 Ready 확인. 생성물 없는 추적 소스 복원본의 의존성 설치·타입 검사·번들, Vercel에서의 타입 검사·운영 번들도 통과했다. 단위 743/743, 교사 26조건, 운영/개발 모드 복구·내려받기·명령 경합 검사, 다섯 작품 4인 진행과 혼자 하기 10역할 회귀, USB 20인물(체험 11·원작 읽기 9) 검사를 통과했다. [검증 기록](../../output/development/react-typescript-implementation-2026-11-17/README.md). 나머지 학생 화면·기존 체험의 React 전환은 대기 중이다. Flow 이미지 P06은 크레딧 부족, P07은 미착수로 별도 보류하며 코드 전환의 선행 조건으로 묶지 않는다.

2026-11-17 학생 공통 단계: 구현·자체 검증·운영 Ready. 단위 772, 5작품 4인/10역할, 원작/초안·표시·감상, 실제 한글 조합과 커서, 구판 5·40배치·그림24·교사26·USB20인물, 생성물 없는 소스 복원 빌드 통과. [증빙](../../output/development/react-student-2026-11-17/verification.json). 남은 책 선택·기존 체험·설정 전환과 맥락 보완을 계속한다.
