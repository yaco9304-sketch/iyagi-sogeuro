# 같은 인물 수업 React · TypeScript 전환

제품 코드 `ecfac5b`를 푸시하고 학생·교사 운영에 배포했다. 두 Vercel 배포의 Ready와 기존 alias를 CLI로 확인했다. [배포](deployment.json), [검증 요약](verification.json), [보존한 경계 해시](source-hashes.json).

다섯 작품 같은 인물 수업의 대기·첫 선택·토의·재선택·반응·원작/내 경험/친구 비교·감상·제출·완료를 지속 React root와 strict TypeScript store로 전환했다. 단독 화면의 대화·삽화·원작·말/반응 부품을 공유한다. 화면을 HTML 문자열로 감싸는 방식은 사용하지 않았다. 기존 클래스의 HTML 전용 메서드19개를 제거하고 저장·재현·요청·제출 비즈니스 메서드29개의 본문을 바이트 단위로 보존했다. [대조](business-preservation.json).

기존 RoomClient·서버·활동 원고·판본·저장 키와 대기 요청 ID/본문을 유지한다. 새 감상은 명시적으로 제출할 때만 서버로 보내며 기존 pending만 정확히 재전송한다. 과거 learningSupport가 꺼진 판본에는 새 근거/생각 변화 기능을 끼워 넣지 않는다. 다른 기기에서 이전 대사를 알 수 없을 때 뜻·반응과 미확인 안내를 보여 주며 체험하지 않았다고 표시하지 않는다.

원작과 경험 비교는 넓은 화면에서 두 열, 작은 화면에서 읽는 칸 선택을 제공한다. 읽던 쪽·칸별 스크롤·선택한 근거를 유지한다. 입력 DOM을 교사 일시정지·조회·회전 때 교체하지 않아 한글 조합과 커서를 유지한다. 원작을 다시 읽고 돌아오면 작성 중 글과 선택 영역을 복구한다. native dialog의 늦은 close 이벤트가 새 모달을 닫지 않도록 했고, 빈 대사 오류를 입력 옆에 표시한다.

## 실제 확인 범위

| 검사 | 결과와 증거 |
|---|---|
| 전체 단위·strict TS·빌드 | 960통과/실패0, 신규 store40·교사 busy1. 기존 문자열 검사를 실제 JSX 렌더로 이관한 묶음130통과. [로그](logs/final-units.log) |
| 현재 전체 역할 | 5작품18역할, 교사 UI 개설·독립 학생 브라우저4개. 첫/재선택·개인 반응·실제 결과·원작·감상·교사 의견/수정·내려받기/삭제. 배치78·실제 CDP 한글 조합18. [증거](production-final/evidence.json) |
| 과거 판본 | 5작품5정의. API 생성과 기존 교사 세션 복구로 진입하고 실제 학생 브라우저4개 사용. 배치20. 현재 교사 개설 지원으로 주장하지 않음. [증거](archive-five-works/evidence.json) |
| 개발 StrictMode | 대표5작품·배치86·한글 조합5, 늦은 close5·원작 복귀 커서5. 터치·회전·100/125/200%·낮은 노트북 높이 확인. [증거](strict-five-works/evidence.json) |
| 확대·장시간 복구 | 토끼/왕자 배치38·한글 조합2. 아버지는 시계25시간 경과를 시뮬레이션하고 실제 로컬 서버 재시작 후 원작 쪽·개인 글·진행 보존. 실제25시간 대기 아님. [배치](responsive-final/evidence.json), [복구](overnight/evidence.json) |
| 마지막 보완 검증 | 전체18역할 뒤 커서·늦은 close를 위 StrictMode5작품과 운영 focused 흐름으로 재검증. 마지막 빈 입력 오류/버튼 색은 최신 production 홍길동4인 전체 흐름·한글 조합·교사 글 수집/피드백·원작 복귀와 최종960단위로 확인. [최종](final-validation/evidence.json) |
| 주변 기능 회귀 | 단독5작품/40배치+과거기록/복습2, 참가21경로/32배치, 기록10조건/40배치. [단독](solo-regression/results.json), [참가](entry-regression/results.json), [기록](records-regression/results.json) |
| USB | 20역할: 연결 사건10·구형 체험1·관점 읽기9, embedded reader와 서버 기능 차단. 외부 요청·오류 없음. [증거](usb-final/evidence.json) |

초기 검사에서 구형 지정자·역할 fixture 누락·표시 근거의 화자 접두어·낮은 높이의 비교 버튼·교사 피드백 조회 중 초점 문제가 드러났다. 지정자를 실제 JSX에 맞추고 원고/기능 assertions를 유지했으며 표시 근거는 기존 canonical readingMark와 맞췄다. 비교 공간을 재배치하고 기존 교사 busy 버튼은 반복 전송 guard를 유지한 채 aria-disabled로 초점을 보존했다. 이는 기존 교사 전체의 React 전환이 아니다. 실패 캡처를 최종 통과로 세지 않는다.

모든 검증은 메인 자체 검사·시스템 Chrome 자동화/에뮬레이션·격리한 로컬 서버다. 실제 패드·학생 관찰·학습 효과·성능 향상·외부 Claude 검수를 수행했다고 주장하지 않는다. 새 제품 이미지/영상/음악·저장 판본·API 변환은 없다. 사용자 Flow 작업2파일은 커밋에서 제외했다.

## 재실행과 보관

`web`에서 `npm test`, `npm run typecheck`, `npm run build`를 실행한다. 같은 인물 통합 검사는 `IYAGI_QA_OUTPUT=/tmp/iyagi-dialogue-recheck IYAGI_REAL_IME=1 node tests/representative-classroom-browser.mjs`다. 과거 정의는 `IYAGI_ARCHIVED_DIALOGUE=1`, 확대/커서/모달은 테스트에 명시된 `IYAGI_RESPONSIVE`, `IYAGI_WRAP_200`, `IYAGI_RETURN_CURSOR`, `IYAGI_DELAYED_CLOSE`, `IYAGI_EMPTY_SPEECH` 옵션으로 구분한다. 통합 검사는 자체 로컬 서버와 Chrome을 열며 외부 운영 수업에 요청하지 않는다.

반복 실행 캡처까지 모두 커밋하지 않는다. 최종 JSON·로그·가이드·대표 PNG만 보관소에 넣고, 수정 전 실패·반복 원본은 삭제 없이 로컬에 남겼다. [전체 경로·해시와 committed/local-only 구분](artifact-manifest.json). [native dialog 참고 전문](dialog-guide.md). 별도 논문을 새로 읽은 단계가 아니다.

남은 전환은 LiteraryReader/ReadingRoom와 심화 읽기 기록, 실제 `classroom.html`의 기존 교사 UI, 왕자 세 밤 본편/기록, 전역 DOM 소유권과 마지막 소비자 이관 뒤 기존 생성기 삭제다. 프로젝트 전체 전환 완료로 표시하지 않는다.
