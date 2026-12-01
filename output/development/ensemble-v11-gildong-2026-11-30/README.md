# ensemble-v11 홍길동전: 지켜 주는 방 뒤로 이어지는 이야기

- 작성: 2026-11-30, Claude Opus 5.5 (메인 세션)
- 근거 명세: [branch_design.md](../../../branch_design.md) §3.4 "모든 경로는 마지막 장면까지 간다", §4.3
- 분석: [조기 종료 분석](../early-ending-audit-2026-11-30/analysis.md)
- 상태: 로컬 구현과 자체 검증. 배포하지 않았다. 다른 네 작품은 v10 원고 그대로이며 다음 차례에 같은 판본에 더한다.

## 1. 무엇이 바뀌었나

v10에서는 길동이 아버지가 지켜 주는 방에 머물면(`shelter-choice.stay`) 셋째 장면에서 체험이 끝났다. 결말 `sheltered`의 평균 선택 수는 13.8개, 글자는 3,419자였다. 원작 결말은 19.9개, 5,315자다.

v11에서는 그 밤 뒤로 아침이 온다.

| 차례 | 인물 | 장면 | 선택 | 원작 근거 |
|---|---|---|---|---|
| `morning` | 아버지 | 3 위협 뒤의 작별 | 초난을 내보내기 / 그 밤 일을 덮으라 이르기 / 길동에게 다시 듣기 | 1246행: 좌랑이 초난의 실사를 고하고 공이 초난을 내치며 시체를 없애고 함구를 당부함 |
| `morning-gildong` | 길동 | 3 위협 뒤의 작별 | 대우가 그대로라 떠나기 / 두 죽음을 지고 떠나기 / 더 머물기 | 1254행: "가중 천대를 받지 아니려 하여", 1206행: 칼을 던지고 망명도생을 생각함 |
| `household` | 아버지 | 4 **집 안에서 맞은 날들** | 호칭 허락 / 곁에 두고 지켜보기 / 공부하는 까닭 묻기 | 1152행: "산정에 머물게 하고 일동일정을 엄숙히 살피니", 육도삼략과 천문지리 공부 |
| `household-gildong` | 길동 | 4 집 안에서 맞은 날들 | 어머니 곁에 남기 / 공부 잇기 / 끝내 집을 나서기 | 위와 같음 |
| `household-evening` | 아버지 | 4 집 안에서 맞은 날들 | 재주를 아낀다고 말하기 / 재주를 드러내지 말라 이르기 / 말없이 지켜보기 | 1154행: “만일 범람한 의사를 두면 상녀의 말과 같으리니” (2026-12-01 추가) |

- **떠나는 경로(상태 변화형)**: 아침 뒤에 떠나면 원작의 작별과 돌문으로 합류한다. 아버지의 허락 대사, 길동의 작별 대사, 돌문 첫 단락, 넷째 장면 아버지의 소식 대목이 "하룻밤 지켜 준 일"과 떠나는 까닭(대우/두 죽음)에 따라 달라진다.
- **남는 경로(사건 변화형, 독립 서사)**: 넷째 장면 칸에서 "집 안에서 맞은 날들"로 맺는다. 결말은 `home-mother`(어머니 곁에 남은 길동), `home-study`(산정에서 갈고 닦은 재주) 두 가지다. 두 결말 모두 서자라는 처지와 집안의 대우는 그대로 남는다. 끝내 집을 나서면 돌문으로 합류한다.
- **같은 결정으로 돌아오기**: 머물기를 두 번 고르면 아버지가 원작대로 산정에 두고 살핀다. 학생의 선택은 지우지 않고 상태로 남긴다.

결말 `sheltered`는 v11에서 쓰지 않는다. v10 저장 기록은 v10 원고로 재생되며 그대로 `sheltered`에 닿는다.

## 2. 코드 변경

| 파일 | 변경 |
|---|---|
| `web/dist/ensemble-content-v11.js` | 새 판본. v10 사본에 홍길동전 변경만 얹는다 |
| `web/dist/ensemble-content.js` | `ensemble-v11` 등록, 현재 판본 전환, `isRevisedEdition` 추가 |
| `web/dist/ensemble-engine.js` | 차례의 `title`이 장면 제목을 대신할 수 있게 함(`ensembleSceneTitle`) |
| `web/server/ensemble-flow.js`, `web/src/services/ensemble-store.ts` | 교사 진행표와 책갈피도 같은 제목 사용 |
| `web/dist/ensemble-art.js`, `web/dist/prince-scene-lines.js`, `web/src/experience/Student.tsx`, `Ending.tsx`, `prince-discussion.ts` | `=== 'ensemble-v10'` 비교를 `isRevisedEdition`으로 바꿔 v11에도 적용 |
| `web/src/experience/prince-discussion.ts` | v11에서 집에 남은 쌍과 떠난 쌍을 비교하는 모둠 질문 |
| `rust/story-engine/src/lib.rs` | `ensemble-v11` 재생 허용 |
| `web/dist/react/*`, `web/dist/prince-three-nights/*` | `npm run build:ui`, `build-three-nights.mjs` 재생성 |

## 3. 검증

| 검사 | 결과 |
|---|---|
| `npm run typecheck` | 통과 |
| `npm test` | 1,245개 중 1,245개 통과 (새 `ensemble-v11.test.js` 6개 포함) |
| 상태 전수 탐색 | 도달 상태 14,834개. 마지막 장면 전 종료 0개, 막다른 차례 0개, 도달하지 못한 차례 0개 |
| v10 보존 | `tests/fixtures/ensemble-v10-digests.json`의 다섯 작품 원고 해시 일치, v10 세계는 여전히 `sheltered`에 닿음 |
| Rust 재생 | 세 경로(집에 남음, 아침 뒤 떠남, 늦게 떠남)의 끝 상태가 JS와 같음. `cargo test` 3개 통과 |
| 혼자 하기 브라우저 | `tests/ensemble-v11-browser.mjs`. Chrome 1024×768과 WebKit 390×844에서 길동·아버지 4경로 통과. [캡처](solo/) |
| 4인 수업 브라우저 | `tests/ensemble-browser.mjs`. 아래 §4 |
| `npm run check:ownership` | 통과 |

## 4. 4인 수업 브라우저

`IYAGI_QA_OUTPUT=… node tests/ensemble-browser.mjs` 통과(`passed: true`, 페이지 오류 0). 결과: [classroom/browser.json](classroom/browser.json), 캡처 [classroom/](classroom/).

- 다섯 작품의 4인 수업과 행복한 왕자 추가 토의 경로, 혼자 하기 10역을 끝까지 진행했다.
- 홍길동전 수업에서 한 쌍은 지켜 주는 방 → 아침 → 더 머물기 → 어머니 곁에 남기로 `home-mother`에 닿고, 다른 쌍은 돌문으로 떠났다. 모둠 질문에 "한 쌍에서는 길동이 집에 남았고"가 나왔다.
- 이 검사의 학생 행동은 스크립트로 고른 것이다. 실제 학생 수업이 아니다.

## 5. 결말별 분량 (v10 → v11, 홍길동전)

상태별 경로를 모두 센 값이다([endings-balance-gildong-v11.json](endings-balance-gildong-v11.json)). 선택 수는 두 역할의 차례를 합쳤고, 글자는 거친 차례 지문의 합이다.

| 결말 | v10 평균 선택 / 글자 / 도달 장면 | v11 평균 선택 / 글자 / 도달 장면 |
|---|---|---|
| `hwalbin` (원작) | 19.9 / 5,315 / 4 | 21.4 / 5,524 / 4 |
| `quiet-help` | 19.7 / 5,245 / 4 | 21.2 / 5,449 / 4 |
| `wanted` | 20.0 / 5,337 / 4 | 21.5 / 5,546 / 4 |
| `hidden` | 19.4 / 5,160 / 4 | 20.8 / 5,366 / 4 |
| `sheltered` → 없앰 | 13.8 / 3,419 / **3** | — |
| `home-mother` (새) | — | 18.8 / 4,478 / 4 |
| `home-study` (새) | — | 18.8 / 4,457 / 4 |

첫 구현에서 집에 남는 결말은 원작 결말 글자의 75%(4,136자)였다. 2026-11-30 사용자가 80% 기준을 확정해, 아버지의 저녁 차례(`household-evening`)를 더하고 집 안 지문 두 곳에 집안의 대우와 벼슬길 문장을 넣었다. 지금은 81%다. 기준은 `web/tests/ensemble-v11.test.js`가 검사한다.

## 6. 한계와 남은 일

- 새 지문은 메인이 쓴 가상 서사다. 국어교육 전문가 검토와 학생 관찰은 하지 않았다.
- 길동이 집에 남는 경로에서 넷째 장면의 원작 요약과 원작 읽기 버튼은 원작의 "집을 나간 뒤" 대목을 연다. 원작과 견주는 용도로 그대로 두었다.
- 토끼전, 행복한 왕자, 벌거벗은 임금님의 조기 종료 34개는 아직 v10과 같다.
- 실행 중 `build-three-nights.mjs`를 환경 변수 없이 한 번 실행해 `output/development/literary-refinement-2026-11-12/production-candidate/prince-three-nights/`의 빌드 산출물을 현재 소스로 덮어썼다. 이 폴더는 git에서 제외된 빌드 결과물이라 이전 파일을 복구하지 못했다.
