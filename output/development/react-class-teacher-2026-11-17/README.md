# 같은 인물 수업 교사 화면 · React / TypeScript

제품 `2f153e7`을 푸시하고 학생·교사 운영 Ready/alias를 CLI로 확인했다. 기존 classroom.html 교사 UI를 JSX와 strict TypeScript로 옮겼다. 같은 인물 맡기와 서로 다른 인물 맡기를 프로그램 안의 같은 교사 모달에서 선택한다. 수업 방식 선택 뒤 수업 전·중·후, 개설·모둠 진행·학생 글·복구를 단계별로 연다. 별도 classroom.html 주소도 같은 컴포넌트를 쓴다. [검증](verification.json), [배포](deployment.json), [소스](source-hashes.json).

수업 세션 두 종류의 키와 저장 형식을 합치지 않는다. 기존 판본·원고·API·프로토콜·역할·학생 기록은 유지한다. 이전에 수락된 생성/복구/피드백 요청의 응답만 유실되어도 원래 요청 ID와 본문으로 재시도한다. 자동 조회는 모달을 닫거나 해당 화면에서 나가면 멈추며, 늦게 온 조회가 새 명령이나 다른 수업의 정보를 덮지 않는다. 삭제가 수락된 뒤 화면을 닫아도 이전 학생 글을 캐시에 남기지 않는다.

교사 진행 카드에는 이름·단계·인원만 표시한다. 학생 글은 명시 조회, 개인 피드백은 명시 제출하며 JSON 원본 메타데이터·TXT·근거/생각 변화/토의 까닭·재제출 이력을 유지한다. 입력 DOM·작성 중 글·커서는 조회/회전 중 유지한다. 실제 CDP 조합 검사에서 조합 종료 이벤트 없이 입력칸을 떠나는 경우 전송이 막히던 문제를 확인하여 초점이 떠날 때 조합 상태를 해제했다. 조합 Enter 자체는 전송하지 않는다.

TeacherFeedback의 HTML form/capture/root 위임 리스너와 미사용 studentFeedback 문자열 함수를 제거했다. sync/changed 메서드 텍스트는 동일하며 send/review는 JSX 초점 콜백으로 바꿨다. 같은 요청·제출 회차·revision 충돌 규칙은 실제 서버와 기존 회귀 검사로 확인했다. 옛 classroom.css는 소비자가 없어 삭제했다. 작품별 4차시 안내 UI를 제거하고 연구·설계 기록은 보존했다. [보존 대조](business-preservation.json).

| 실제 확인 | 증거 |
|---|---|
| 전체 검사와 빌드 | 운영 빌드에서998검사 통과(그중 교사 폼80배치의 실제 브라우저 검사 포함), 신규 store27개, strict TS·학생/교사65파일 패키지·USB·왕자 산출물 해시. [로그](logs/units.log) |
| 내부 모달 | 5작품 각 실제 교사+독립 학생 브라우저4개. 생성 응답 유실 동일 재시도, 시작/멈춤, 닫기 조회 중단과 초점 복귀, 세션 유지, 새 탭/iframe 없음. 40배치/100·200%, 실제 CDP 교사 복구 조합. [운영](in-app/evidence.json), [개발 StrictMode](strict-in-app/evidence.json) |
| 글·피드백 | 5작품의 실제4인 전체 흐름, 학생 글 수집/내려받기/삭제, 개인 피드백·다른 학생 비공개·재제출 충돌·응답 유실 동일 재시도·한글 조합/입력 유지. 교사 CDP 입력 이벤트 원본5개도 보관. [증거](feedback-final/evidence.json) |
| 인원·복구 | 실제 교사 화면에서 명시적3명 시작, 전체 시작은3명 모둠을 열지 않음, 연결 끊긴 학생 복구코드·제외·같은 단계 재참여·대기실 자리 제거. 동료8석은 HTTP 클라이언트이며 학생 브라우저로 표시하지 않는다. [증거](roster/evidence.json) |
| 심화 읽기 | 과거 v3 교사 세션 복구+독립 학생4개. 선택/제출 응답 유실, 교사 전이·명시 수집/TXT/삭제, 개인 메모 비공개15검사/160배치. [개발 StrictMode](strict-deep/evidence.json) |
| 기존 서로 다른 인물 교사 | 지연 로드/닫기/재개, 복구 응답 유실, 4인 글 수집·JSON/TXT·늦은 조회 방어·삭제. [개발 StrictMode](strict-ensemble/results.json), [기존 모달26검사](panel/results.json) |
| USB |20역할, embedded 심화 읽기, 서버 기능 차단5개. 외부 요청/실행 오류0. [증거](usb/evidence.json) |

교사 생성 폼은 글자를 줄이거나 안내를 자르는 대신 정상 세로 스크롤로 모든 조작에 접근한다. 태블릿·노트북·휴대폰 호환 크기에서 가로 넘침·가려짐·조작 크기·읽기 크기를80번 측정했다. 이를 예전 고정 화면 높이/DOM 배열 검사와 구분한다. 내부 모달은 자체 스크롤을 쓴다.

메인 자체 검증·격리한 로컬 서버·시스템 Chrome의 화면/터치/CDP 에뮬레이션이다. 실기기·실제 학생·학습 효과·성능 개선·Claude 검수 결과가 아니다. 심화 v3 복구 검증을 현재 교사 UI의 옛 판본 새 개설 지원으로 주장하지 않는다. 첫 실패와 반복 캡처는 로컬 보존하며 최종 통과와 섞지 않는다. 새 이미지·영상·음원은 없다.

메인 작업 폴더의 다른 이미지/문구 수정28파일은 해시를 대조해 보존했다. 이번 제품은 `bd9e3ee`에서 분리한 작업 폴더에서 빌드·검증하고 그 변경을 포함하지 않았다. [통합](integration.json), [선택 보관/로컬 원본 목록](artifact-manifest.json). 실제 배포에는 이 제품의 소스/빌드를 사용한다.

`npm --prefix web run build`, 저장소 루트의 `node --test web/tests/*.test.js`로 재검사한다. `IYAGI_QA_OUTPUT=/tmp/teacher-qa node web/tests/react-class-teacher-browser.mjs`와 `react-class-teacher-roster-browser.mjs`는 자체 로컬 서버를 쓴다. 개발 StrictMode는 `IYAGI_UI_DEV=1 npm --prefix web run build:ui`이며 배포 전 운영 빌드를 복원한다. 피드백 검사는 `IYAGI_TEACHER_FEEDBACK=1 IYAGI_TEACHER_REAL_IME=1`로 representative-classroom-browser.mjs를 실행했다. [참고한 forms/dialog 전문639행](web-guides.md). 새 논문 열람은 없다.

다음 전환은 왕자 세 밤 본편/기록과 전역 #story DOM 소유권·마지막 소비자 및 기존 HTML/위임 제거다. 전체 React·TypeScript 전환은 아직 끝나지 않았다.
