# 세 밤 엔진 실행 검증

2026-11-12. 화면은 없다. 브라우저를 열지 않았고 스크린샷 검증을 하지 않았다. `web/experiments/prince-three-nights.js`와 `web/tests/prince-three-nights.test.js`는 읽기만 했다. 실행 뒤 두 파일의 SHA-256은 `implementation/files.json`과 같다.

기준은 `transition-r3/model.json`, `paths.json`, `design.md`, `implementation/README.md`다. 별도 드라이버는 `verify-prince-three-nights.mjs`다. 결과는 `results.json`, 로그는 `run.log`와 `existing-test.log`다.

기존 테스트 8개는 다시 실행해 모두 통과했다. 그 파일은 `closureReason`을 비교하지 않는다. 드라이버는 통과 74, 실패 15, 기록 3이다. 실패 15건은 모두 끝 이유 문자열이다.

## 맞았다

10개 사건 경로의 이력, 루비, 눈, 수락 횟수, 행선지, 끝 단계, 끝 행동 목록이 `paths.json`과 같다. 각 경로의 끝 행동 둘을 모두 실행해 20개 조합이 `reading`에 도달하고, 고르지 않은 끝 행동은 이벤트에 남지 않는다. 16단계가 모두 나왔고, 단계마다 빈 저장소와 기존 저장 문자열로 재개한 뒤 합법 행동 한 번이 한 revision만 진행한다.

잘못된 행동, 없는 명령, 오래된 revision, 앞선 revision은 같은 객체를 돌려주며 수치를 바꾸지 않는다. 전달 직전에는 보석이 줄지 않고, 이어 보기 한 번에 행선지, 보석 감소, 직접 쓴 말, 귀환 단계가 함께 바뀐다. 루비, 둘째 밤의 눈, 마지막 눈이 같다. 마지막 눈 직후 `canSeeCity`가 거짓이 되고, 그다음 이어 보기에서만 눈 0의 끝 행동이 열린다. 2000자 초안은 저장되고 2001자와 문자열이 아닌 값은 거절된다. 대상 고치기와 말 고치기는 밤과 눈을 소모하지 않으며, 버린 말은 확정 이력에 남지 않는다.

둘째 밤 재시도는 첫 전달만 남기고 원본 기록을 바꾸지 않는다. 첫날 마침, 같은 id, 빈 id, 101자 id는 거절된다. 저장이 예외를 던지거나, 쓰지 않거나, 읽기에서 예외가 나거나, 저장 문자열이 변형되면 세션은 이전 단계와 초안을 유지한다. 다른 세션이 먼저 쓰면 덮어쓰지 않고 `storage_changed`를 반환한다. `iyagi-experience-records-v1`과 다른 프로토타입 키는 그대로다.

## 끝 이유만 어긋난다

단계 이름과 끝 행동은 맞다. `state.closureReason`만 문서와 다르다. 기존 8개 테스트는 이 필드를 보지 않는다.

| 경로 | 엔진 | paths.json | model.json 배정 |
| --- | --- | --- | --- |
| p1 p2 p3 p6, 마침 | `student_ends_request` | `student_ends_request` | `student_stop_request` |
| p5 p7 p8 p9 p10, 눈이 남은 셋째 밤 | `swallow_leaves_after_night` | `after_third_night` | `swallow_initiated_departure` |
| p4, 눈 0 | `cannot_see` | `after_third_night` | 필드 값 없음. 단계는 `closure_blind`, 배정은 `blind_stays` |

마침 네 경로는 `paths.json`과만 같다. 눈이 남은 셋째 밤 다섯 경로는 두 문서와 모두 다르다. 눈 0은 단계가 `closure_blind`라 배정 `blind_stays`를 단계 이름으로 고를 수 있다. 다만 엔진이 넣는 `cannot_see`는 `paths.json`의 `after_third_night`와도, 모델 배정 id와도 다르다. 화면이 없으므로 학생에게 어떤 문장이 보이는지는 확인하지 않았다.

재현은 드라이버의 `path-p1`부터 `path-p10`이다. 프로세스는 실패 15건 때문에 종료 코드 2다.

## 기존 테스트가 실행하지 않은 경계

깨진 JSON은 `Invalid stored prototype`이 아니라 `SyntaxError`다. 재개되지는 않는다. 저장본이 인자로 넘긴 기록보다 뒤처지면 오류 없이 저장본을 따른다. 읽기 확인이 실패하도록 저장 문자열을 바꾸면 세션은 실패로 남고, 다시 열면 저장된 다음 단계가 열린다. 이는 README에 적힌 동작이며 기존 테스트는 예외와 무기록만 본다.

검사와 쓰기 사이에 다른 값이 들어가면 성공으로 보고하면서 그 값을 덮어쓴다. README가 원자적 비교 교환이 아니라고 이미 적었다. 같은 `turnId`를 이력에 억지로 넣으면 `advancePrincePrototype`이 예외를 던진다. 합법 재입력은 revision 검사에서 걸리고, 그 훼손 상태는 `restorePrincePrototype`로 만들어지지 않는다.

빈 초안으로 확정해도 전달은 된다. 이력의 `authored`만 빠진다. 기존 테스트는 문장이 있는 초안만 본다.
