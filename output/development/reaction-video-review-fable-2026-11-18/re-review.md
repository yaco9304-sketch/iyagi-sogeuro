# 반응 영상 수정분 재검수 — 2026-11-18

## 실행 모델과 범위

- **실행 모델: Claude Opus 5.5 (`claude-opus-5-5`).** Fable이 아니다. 첫 검수(`report.md`)와 같은 기준(AGENTS.md 2026-11-11 'Claude 검수 통과 기준 강화')을 적용했다.
- 작업: `task_beedfe224ab5`, 디스패치 `ctx_032ff8dad422`. 하위 에이전트는 쓰지 않았다.
- 대상: `/tmp/iyagi-reaction-videos-20261117`, HEAD `98c50fb` 대비 작업 트리. 출발점은 조정자의 `after-fixes.md`와 `after-fixes-browser.json`이다.
- 코드·영상·제품 파일은 수정하지 않았다. 이 파일만 새로 썼다.
- 6차시는 범위에서 뺐다. 전체 반응 영상화는 미완료이며 판정하지 않는다.

### 직접 확인한 근거

| 근거 | 내용 |
|---|---|
| 코드 | `ReactionFilm.tsx` 전체, `dist/reaction-videos.js` 전체, 갱신된 `tests/reaction-videos.test.js`, `tests/reaction-film-browser.mjs` 전체. 빌드 산출물 `dist/react/ensemble-workspace.js`(10:39:59)가 수정된 소스(10:38:40)를 담고 있는지 확인했다(`target instanceof HTMLDialogElement … !t.current?.open`). |
| 영상 | `swallow-question-ruby-v2.mp4`(1280×720, 6.000초, 144프레임)를 직접 분석했다. 4fps 24프레임 타일을 만들었다. 오른쪽 110px 띠를 v1과 v2에서 24프레임씩 나란히 비교했다. 5개 시점의 오른쪽 160px를 원해상도로 크롭했다. 오른쪽 아래 Veo 표시 영역은 원해상도에서 4배 확대했다. |
| 실행 | `node --test tests/reaction-videos.test.js` 4/4 통과. `tests/reaction-film-browser.mjs` 12/12 통과(Chromium·WebKit, 포트 0, 메모리 `RoomStore`). 4173 서버와 실제 방 데이터는 건드리지 않았다. |
| 문서·기록 | `production.json`, `sapphire-approach-regeneration.txt`, `held/`, `evidence/media/*.json` 차이, 구현 README |
| 확인하지 못한 것 | 실제 패드, 실제 학급 동시 접속, 실제 학생 이해, 사파이어 재생성 결과(아직 생성 전) |

## 종합 판정: 요청한 다섯 항목은 충족. 통합 전 수정 필요 2건.

요청한 다섯 항목은 직접 증거로 충족됐다. 첫 검수의 지적은 모두 해소됐다. 다만 같은 작업 트리에 새 문제가 있다. `evidence/media/downloads.json`이 다시 생성되면서 145건 중 128건이 빠졌다. 구현 README도 수정 전 상태를 설명한다. 이 둘은 메인 작업본에 합치기 전에 고쳐야 한다. 영상 전체로 보면 앱에 연결된 영상은 질문 1종뿐이다. 사파이어 영상은 재생성 대기, 수락·거절은 보류 상태다.

## 항목별 판정

### 1. 사파이어 매핑 제외와 보고 전 정보 보호 — 충족

- `reaction-videos.js`의 매핑은 `ruby-answer/question`과 `travel/ask` 두 키만 남았다. `eye-answer/deliver`와 `eye-final/deliver`는 빠졌다. 빌드 산출물에도 `writer-sapphire` 문자열이 없다.
- 단위 테스트 'withheld delivery and private observation both stay in text'가 확인한다. 실제 엔진으로 `eye-answer`까지 진행하고 `deliver` → `wait`를 실행해도 두 좌석 모두 영상이 없다. 전체 노드 × 두 좌석 매핑 테스트도 통과했다.
- 브라우저 테스트 `soloDeliveryStaysText`가 확인한다. solo에서 제비가 사파이어를 전하면 기록이 한 번 전진해 `writer-look`이 된다. 영상 모달은 열리지 않는다.
- 따라서 제비가 보고(간단히/자세히/먼저 돌아가기)를 고르기 전에 왕자 학생이 방 안의 배치 장면을 보는 경로는 없다. 첫 검수 4항이 해소됐다.
- 이전 파생본은 `output/assets/reaction-videos-2026-11-18/held/`에 보존됐다. 제외 이유는 `production.json`의 `withheld_previous_clip`에 기록됐다.
- 참고(판정 외): 재생성 지시 `sapphire-approach-regeneration.txt`는 방 밖에 머물고, 지붕 구멍에서 끊고, 작가·동물·불빛·발광·이중 노출을 금지한다. 첫 검수 지적과 맞는다. 다만 "First night after the ruby delivery"는 '루비를 보낸 그 첫날 밤'으로 읽힐 수 있다. 앱 본문은 "다음 밤"(scene 1)이다. 생성 전에 "the following night"로 고치기를 권한다. 생성 결과는 나오는 대로 4fps로 다시 검수해야 한다.

### 2. 제비 질문 v2의 4fps 프레임, 가장자리, Veo 표시 — 충족(경미한 관찰 1건)

- 파생 방식(`production.json`): 원본 1초부터 6초 구간에 `crop=1152:648:36:24,scale=1280:720`을 적용하고 무음 처리했다. 원본의 오른쪽 아래 Veo 표시 조각은 원래 좌표에 다시 붙였다.
- **오른쪽 가장자리.** v1은 4fps 24프레임 모두 오른쪽 띠에 살색 사람 윤곽이 있다. v2는 24프레임 모두에서 윤곽이 사라졌다. 같은 위치 띠를 위아래로 나란히 놓고 비교했다. 0.1, 1.5, 3, 4.5, 5.9초 원해상도 크롭에서도 하늘, 달무리, 지붕, 창 불빛만 보인다.
- **전체 프레임.** 24프레임 모두 제비 한 마리, 왼쪽 돌기둥, 돌 받침, 달, 지붕 도시만 있다. 보석, 비행, 추가 인물은 없다. 제비는 오른쪽(화면 밖 왕자 쪽)을 향해 머리를 든다. 약 3–6초에 부리를 여러 번 연다. 확대 때문에 제비가 조금 커졌을 뿐 꼬리와 발은 화면 안에 있다. "묻고 기다린다"는 자막·설명과 대응한다. 머리 기울임은 여전히 작지만 오해를 만들 정도는 아니다.
- **Veo 표시.** 5개 시점 모두 오른쪽 아래에 "Veo"가 읽히는 크기로 남아 있다.
- 경미한 관찰: Veo 표시 조각이 직사각형으로 붙어 있다. 4배 확대하면 그 둘레의 지붕선이 끊기고 색조가 조금 다른 상자가 보인다. 1:1 재생에서는 작고 화면 가장자리라 학생 이해에는 영향이 없다고 판단한다. 표시를 살리는 방식 자체는 권리 기록 원칙과 맞다. 수정은 선택이다.

### 3. 다른 모달이 닫힌 뒤 재생 상태 보존 — 충족

- 코드: 다른 dialog의 `close`는 영상 모달이 닫혀 있을 때만 `wake`를 올린다(`!dialog.current?.open`). 시작 effect는 `startedClip.current===clip.key`이면 바로 돌아온다. 그래서 열린 영상의 `ended`·`failed` 초기화와 `play()`는 클립마다 한 번만 실행된다. `onClose`가 `startedClip`을 비우고 큐를 정리한다. 큐의 다음 클립은 key가 달라서 정상적으로 한 번 초기화된다.
- 첫 검수의 반례 A(실패 안내 소실)와 B(끝난 영상 재시작)는 브라우저 테스트에서 반대로 확인된다. 끝난 영상 위에 dialog를 열고 닫아도 `ended && paused`이고 "장면 계속 읽기"가 유지된다. mp4 차단 뒤에도 실패 안내가 유지된다. 두 브라우저 모두 직접 재실행해 통과했다.
- 대기 조건은 실제 앱 dialog로 확인됐다. 왕자 학생이 읽기 dialog(`[data-do=reading]`)를 연 상태에서 제비가 행동하면 영상이 열리지 않는다. Esc로 읽기 dialog를 닫은 뒤에야 영상이 열린다. 영상 위에 겹치는 dialog는 여전히 테스트가 만든 합성 dialog다. 다만 영상이 모달이라 학생 조작으로 다른 dialog를 그 위에 여는 경로는 코드상 보이지 않는다.

### 4. 실제 메모리 클래스에서 두 좌석과 다른 쌍 분리 — 충족(범위 한정)

- 테스트는 서버 코드 `createClassroom`/`joinClassroom`/`classroomCommand`로 메모리 학급을 만든다(1모둠 4명, ensemble-v3, 전원 준비 후 시작). 세 학생은 각자 브라우저 컨텍스트와 세션으로 접속한다.
- 확인한 사실:
  - 제비가 `travel/ask`를 하면 영상은 같은 쌍의 왕자에게만 열린다.
  - 행동한 제비 본인 화면에는 열리지 않는다.
  - 다른 쌍의 왕자 화면에도 열리지 않고, 그 쌍의 서버 기록은 `revision 0`으로 그대로다.
  - 이어서 왕자 `request` → 제비 `question`으로 두 번째 매핑 키도 실제 학급에서 재생 경로를 탔다(mp4 차단 상태의 실패 안내 포함). 첫 검수의 "질문 영상은 앱에서 한 번도 재생되지 않았다"는 검증 보류가 해소됐다.
  - 영상 종료·Esc 뒤 서버 기록은 `revision 2`로 한 번만 전진했다. 두 번째 이벤트 뒤에는 `revision 4`, `ruby-explain`이다.
  - 닫은 뒤 새로고침해도 다시 재생되지 않는다.
  - 왕자 컨텍스트는 움직임 줄이기 상태로 시작했고 영상이 자동 재생되지 않았다(`paused`).
  - 모달을 연 채로 다섯 화면 크기로 바꿔도 화면 안에 맞았다.
- 한계:
  - 다른 쌍은 "아무 이벤트도 없는" 상태에서 영상이 없음을 확인했다. 두 쌍이 동시에 같은 행동을 하는 경합은 확인하지 않았다.
  - 4명 중 3명만 브라우저로 열었다. 넷째 학생은 서버 쪽 준비만 했다.
  - 실제 네트워크 지연, 실제 패드, 실제 교실 접속이 아니다. 실제 학급 검증으로 쓰지 않는다.

### 5. 학생 흐름(내 행동 → 상대의 확정 행동 → 원래 읽기) — 충족(질문 영상 범위)

- 질문 영상은 학생이 부탁하거나 물은 뒤 제비가 "왜 불렀는지/사정을 더" 묻는 장면이다. 영상이 끝나거나 건너뛰면 왕자 차례 본문(`ruby-explain` 등)으로 돌아온다. 영상은 대답·수락을 보여 주지 않는다. 다음 행동을 학생이 스스로 고른다.
- 원작 되읽기 dialog가 열려 있으면 영상이 기다린다. 되읽기를 끊지 않는다는 점이 이번에 실제 앱 dialog로 확인됐다.

## 통합 전 수정 필요

### A. 미디어 등록부 대량 누락 — 수정 필요(통합 차단)

- 근거: `git diff evidence/media/downloads.json`에서 2650줄이 지워졌다. HEAD의 145건 중 128건이 사라지고 17건(폰트·음악·효과음)만 남았다.
- 사라진 128건의 파일은 이 격리 작업본에 하나도 없다. 메인 작업본에는 128건 모두 있다. 예: `output/audio-background/originals/sb_growingup.mp3`, `output/development/bgm-font-research-2026-11-08/preview-assets/*`.
- 추정 원인: 부분 복사된 격리 작업본에서 등록부를 다시 생성해, 없는 파일의 출처·라이선스 기록이 지워졌다. 생성 도구는 찾지 못했다.
- 영향: 이 파일을 그대로 메인에 합치면 128개 자산의 출처·라이선스·증거 기록이 없어진다. 학생 화면에는 직접 영향이 없다. 다만 저작권 근거를 잃는다.
- 최소 수정: 통합할 때 `downloads.json`은 HEAD 버전을 유지한다. 반응 영상 항목은 `overrides.json`의 새 항목만 추가하거나, 메인 작업본에서 등록부를 다시 생성한다. `overrides.json`의 135줄 추가는 반응 영상 원본·파생본·contact 항목이며 내용상 문제는 없어 보인다.

### B. 구현 README가 수정 전 상태를 설명함 — 수정 필요(문서)

- `output/development/reaction-video-implementation-2026-11-18/README.md`는 여전히 "재생 등록은 보석 전달 1종과 제비의 질문 1종, 행동 키 4개", "사파이어 7.93초 시안도 무음 파생본으로 사용", "미디어 중앙 등록은 아직 하지 않았다", "브라우저 24건"이라고 쓴다.
- 현재는 질문 1종, 행동 키 2개다. 사파이어는 보류, 등록부는 변경됨, 브라우저 테스트는 12항목이다.
- 영향: 다음 작업자나 검수자가 사파이어 영상이 연결돼 있다고 잘못 읽을 수 있다.
- 최소 수정: README를 `after-fixes.md` 내용과 맞춘다.

## 판정 요약

| 항목 | 판정 |
|---|---|
| 1 사파이어 매핑 제외와 보고 전 정보 보호 | 충족 |
| 2 질문 v2 프레임, 가장자리, Veo 표시 | 충족(표시 조각 경계는 경미, 수정 선택) |
| 3 다른 모달 닫힘 후 상태 보존 | 충족 |
| 4 메모리 학급의 두 좌석과 다른 쌍 분리 | 충족(동시 경합·실제 학급은 미확인) |
| 5 질문 영상 범위의 학생 흐름 | 충족 |
| A 미디어 등록부 128건 누락 | 수정 필요(통합 차단) |
| B 구현 README 미갱신 | 수정 필요(문서) |
| 사파이어 재생성, 수락·거절, 나머지 반응 | 미완료, 판정 대상 아님 |

## 재현 자료(세션 임시 폴더, 보존 보장 없음)

- `/private/tmp/claude-501/-Users-yaco-orca-projects-----------/9770aede-d41b-4d08-8c9a-286d87d26ea9/scratchpad/v2/tiles.png`: v2 4fps 24프레임
- `/private/tmp/claude-501/-Users-yaco-orca-projects-----------/9770aede-d41b-4d08-8c9a-286d87d26ea9/scratchpad/v2/edge-compare.png`: 오른쪽 띠, 위 v1과 아래 v2
- `/private/tmp/claude-501/-Users-yaco-orca-projects-----------/9770aede-d41b-4d08-8c9a-286d87d26ea9/scratchpad/v2/right.png`, `mark.png`, `mark-zoom.png`: 가장자리와 Veo 표시
- `/private/tmp/claude-501/-Users-yaco-orca-projects-----------/9770aede-d41b-4d08-8c9a-286d87d26ea9/scratchpad/qa2/results.json`: 브라우저 테스트 재실행 결과

등록부 누락은 아래 명령으로 다시 확인할 수 있다.

```sh
cd /tmp/iyagi-reaction-videos-20261117
git show HEAD:evidence/media/downloads.json | python3 -c 'import json,sys;print(len(json.load(sys.stdin)))'
python3 -c 'import json;print(len(json.load(open("evidence/media/downloads.json"))))'
```
