# 심화 읽기·수업 기록 React · TypeScript

행복한 왕자의 단독 읽기 미리보기와 심화 읽기 수업 v1/v2/v3, `#reading-records`를 지속 React/strict TypeScript 화면으로 전환했다. 제품 `1764f1f`, 산출물 해시 갱신 `c930b6f`를 푸시하고 학생·교사 운영 Ready/alias를 CLI로 확인했다. [배포](deployment.json), [검증](verification.json), [실제 배포 소스 해시](source-hashes.json).

원고·활동 판본·세 판본의 digest·서버·프로토콜·개인 메모/기록 키와 보관 형식은 유지한다. 원고 로드/해시·쪽 분할과 로컬 전이는 기존 모듈을 사용하고 수업 전이는 기존 ReadingRoom/RoomClient가 처리한다. HTML을 React에 주입하거나 서버 읽기 규칙을 새 엔진으로 복제하지 않았다. JSX가 첫 읽기·선택·반응·되읽기·표시한 대목·개인 메모·친구 결과·원작·질문/감상·제출 도구·기록을 맡는다.

개인 메모와 교사 제출 칸을 합치지 않는다. 복사/혼자 쓴 글 가져오기는 학생이 확인해야 하며 가져오기 자체는 제출하지 않는다. 가져온 뒤에도 기존 기록 원본의 바이트를 유지한다. 수업에 낸 글은 기존 정책대로 해당 교사만 읽는다. 제출하지 않고 마치면 실패한 pending은 held로 남아 새로고침 때 자동 전송되지 않는다. 명시적 재전송은 기존 요청 ID/본문을 유지한다.

입력 DOM은 조회·일시정지·회전/확대 중 유지한다. 되읽기 후 메모의 펼침·글·커서를 복구한다. native details는 브라우저가 열고 닫으며 마운트 시에만 저장한 펼침 상태를 복원한다. 매 갱신마다 open 속성을 다시 덮으면 비동기 toggle과 빠른 입력이 경합하여 칸이 닫히는 문제를 실제 개발 모드 검사에서 확인하고 고쳤다. 가져오기 창은 native dialog/showModal·method=dialog 닫기·기본 Escape/초점 복귀를 사용한다.

과거 판본 대기실은 현재 방의 activityVersion을 먼저 읽고 해당 원고의 해시를 비교한다. 원고가 없을 때의 로딩 실패/재시도와, 내려받은 원고의 필드 형식이 잘못됐을 때의 재시도를 구분해 확인했다. 자료 불일치를 정상 읽기로 넘기지 않는다. 친구의 첫 판단과 경로는 서버가 공개한 뒤에만 표시한다. 수업에서 빠진 사람의 안내도 서버가 기록한 단계와 상태를 사용한다.

LiteraryReader/ReadingRoom의 UI 또는 미사용 메서드14개와 마지막 소비자가 사라진 ClassReadingWriting의 tools/mount를 삭제했다. 제출 생략 때 pending을 보류하던 기존 클릭 규칙은 holdPending으로 옮겨 두 React 수업 화면이 호출한다. 세 클래스의 비즈니스 메서드31개는 본문 바이트가 동일하다. 변경한 생성자/DOM 잔여 정리/optional redraw/질문 초점과 새 메서드는 별도 기록했다. [메서드 대조](business-preservation.json).

## 실제 확인

| 범위 | 증거 |
|---|---|
| 단위·TS·산출물 | 분리한 배포 소스에서 전체971개 통과, 신규 store11개. 실제 JSX 제출 도구 검사로 기존 문자열 검사를 이관. strict TS·학생/교사/USB 빌드·왕자 산출물 해시 통과. [단위](logs/release-units.log) |
| 세 판본 실제4인 | v1/v2는 기존 canonical fixture로 복원하고 v3도 실제 저장 세션으로 진입. 서로 다른 첫/최종 행동, 공개 전 비공개, 비교·원작·질문·마무리. 16배치·실제 CDP 한글 조합2회, 100/200%·회전·낮은 노트북·전화 호환. 원작 복귀 글/커서·단일 nav/spread. [분리 배포본](release-editions/evidence.json) |
| 가져오기·제출 생략 | 확인 전 가져오기 불가, Escape 초점, 원본 바이트 보존, 가져오기/수정 때 전송0. 실제 수락 후 응답만 유실시킨 글을 제출하지 않고 마친 뒤 새로고침해도 재전송하지 않음. 의도한 네트워크 실패1개를 일반 오류와 구분. [같은 증거](release-editions/evidence.json) |
| 수업 전체·교사 수집 | 실제 교사 UI의 과거 세션 복구+학생 브라우저4개. 로드 실패·선택/제출 응답 유실/정확한 재전송·복구·토의/결과 비교·개인 메모·감상 복사·교사 다운로드/삭제·원고 불일치. 15검사·160배치. [분리 배포본](release-class-v3/evidence.json) |
| 단독·공용 기기 | 단독 표시 대목/출처·개인 메모·독립 탭·책장 이탈/뒤로·삭제/취소·200%를 4검사/5배치로 확인. 같은 브라우저를 두 학생이 쓰는 기록/메모 소유권3검사도 통과. [단독](release-solo/evidence.json), [공용 기기](shared-device/evidence.json) |
| 개발 StrictMode | 마지막 UI 구조의 세 판본 실제4인·잘못된 원고 재시도·가져오기·held pending·한글 조합·커서/회전. 일반 콘솔/실행 오류0. 실제 교사 수집15검사/160배치도 개발 모드에서 재검증. 제출 도구 정리 전 단독4검사도 별도 보관. [세 판본](strict-latest/evidence.json), [수집](class-v3-latest/evidence.json), [단독](strict-solo-final/evidence.json) |
| 공통 화면 회귀 | 참가21조건/32배치, 기록10조건/40배치. 공통 짧은 수업2역할의 실제 교사·학생1과 HTTP 동료3으로 글 수집·제출 생략을 확인. [참가](entry-regression/results.json), [기록](records-regression/results.json), [공통 수업](common-writing-regression/evidence.json) |
| USB | 분리 배포본의 최신 USB에서20역할, embedded 심화 읽기와 서버 기능 차단5개, 외부 요청/오류0. [증거](release-usb/evidence.json) |

메인의 자체 검사·시스템 Chrome 자동화/에뮬레이션과 격리 로컬 서버다. 실기기·학생 관찰·학습 효과·성능 측정·Claude 검수로 표시하지 않는다. v1/v2 복원을 현재 교사 UI의 새 개설 지원으로 주장하지 않는다. 첫 실패는 구판 대기실의 해시 선택, 검사 fixture의 프로토콜, 생성 산출물의 경로/해시 및 details toggle 경합으로 구분하며 최종 통과와 섞지 않는다.

작업 중 다른 작업의 초상·문구·출처 파일이 수정되어, 최종 제품은 git 커밋을 별도 작업 폴더에 체크아웃해 빌드했다. 그 변경을 이번 커밋/배포에 포함하지 않았고 원래 파일도 되돌리지 않았다. 의존성 폴더만 기존 설치본을 링크했다. 최종 통과/배포 주장은 release-* 증거와 커밋 트리를 기준으로 한다. 다른 회귀/Strict 검사는 당시 작업 폴더 상태의 검사로 구분한다. 새 제품 미디어 추가는 없다.

## 재실행·보관

`web`에서 `npm run build`, `node --test tests/*.test.js`를 실행한다. 왕자 산출물 해시는 저장소 루트에서 `IYAGI_THREE_NIGHTS_OUTPUT='../dist/prince-three-nights/' node web/tools/build-three-nights.mjs`로 갱신한다. 심화 검사는 `IYAGI_SCHEMA_CHECK=1 IYAGI_QA_OUTPUT=/tmp/iyagi-deep-recheck node tests/react-deep-reading-browser.mjs`, 교사 수집은 `class-reading-writing-deep-browser.mjs`, 단독은 `reading-refinement-browser.mjs`다. 각 검사는 자체 로컬 서버를 사용한다. 개발 빌드는 `IYAGI_UI_DEV=1 npm run build:ui`로 구분하며 배포 전 production 빌드를 복원한다.

최종 JSON·로그·참고 가이드·대표 화면만 커밋한다. 반복/실패 원본은 로컬에 보존한다. [전체 경로·크기·해시·committed/local-only 구분](artifact-manifest.json). [native dialog 가이드 전문](dialog-guide.md). 새 논문 열람은 없다.

남은 전환은 실제 classroom.html의 기존 교사 화면, 왕자 세 밤 본편/기록, 전역 #story DOM 소유권과 마지막 소비자 이관 뒤 기존 HTML 생성기/위임 정리다. 전체 React·TypeScript 전환 완료가 아니다.
