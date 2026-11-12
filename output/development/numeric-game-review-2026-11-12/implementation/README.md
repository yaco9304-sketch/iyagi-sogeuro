# 세 밤 내부 골격 1차 구현

2026-11-12 메인 구현. Claude worker ctx_b5b43bb72ecf는 사용량 제한으로 중단됐다. 저장된 transition-r3/review.md에는 내부 골격 승인 문구가 있으나 review-metadata.json과 worker_done은 아직 없으므로 실제 검수 완료/Phase 완료로 표시하지 않는다. 학생 원고·화면·공개 적용은 미승인이다.

## 변경

- web/experiments/prince-three-nights.js: 별도 실험 판본의 16단계 전이, 수락/전달 시점, 10개 사건 경로, 네 끝 행동, 전달 행선지, 직접 쓴 말 초안, 이력 기반 재개, 둘째 밤부터 새 시도, 저장 실패 시 상태 유지.
- web/tests/prince-three-nights.test.js: 8개 테스트. 모든 확정 경로와 끝 행동, 단계별 직렬화/재개, 수치·행선지 일치, stale 입력, 눈0 시점, 입력 수정, 기존 결과 보존, 저장 실패 및 다른 세션 변경 감지.
- transition-r3/model.json: 검수의 B1–B5 대사 배정만 보완. 검수 당시 model-at-review.json 보존. 단계 추가/삭제 없음. 대사 배정30개. 아직 문장 원고가 아님.

프로그램의 import·라우트·작품 기본 판본에는 연결하지 않았다. 실험 파일은 web/dist 바깥이다. 학생은 현재 화면에서 이 시안을 열 수 없다. 그림/영상/음악/학습 원고 변경과 배포는 없다.

## 기존 저장 정책 대조

character-experience-engine.js는 선택 한 번에 발화/반응을 함께 확정한다. character-script.js는 판본 내용 지문과 이벤트 재생으로 구판 재개 여부를 판정한다. experience-records.js는 기존 kind와 snapshot을 검사하고 iyagi-experience-records-v1 키를 쓴다. CharacterExperience.persist는 기존 전이 후 이 저장소에 기록한다.

새 시안은 수락·눈 제안·거절·전달 준비·귀환 사이의 상태가 필요하므로 기존 record kind/엔진에 억지로 넣지 않았다. 판본은 prince-three-nights-prototype-v1이며 저장 키는 iyagi-internal-prince-three-nights-v1:<id>다. 주입한 Storage 인터페이스만 사용하고 서버 전송/기존 키 마이그레이션은 없다. 단위 검사는 메모리 Storage를 사용했다. 실제 사용자 localStorage는 건드리지 않았다.

createPrincePrototypeSession은 후보 상태를 먼저 만든 뒤 쓰기/읽기 확인이 성공할 때만 세션 상태를 교체한다. 다른 세션이 저장한 것이 달라졌으면 덮어쓰지 않고 storage_changed를 반환한다. 이는 동시 탭에 대한 원자적 CAS 보장이 아니다. 같은 순간의 교차 탭 쓰기, 실제 브라우저 저장 차단, 기기 재접속은 화면 연동 시 검증해야 한다. 쓰기는 성공했으나 읽기 확인이 실패하면 세션은 이전 상태를 유지하며, 재접속 때 실제 저장된 이력을 재검증한다. 저장 성공으로 오인하지 않는다.

## 검증

node --test web/tests/*.test.js → 526/526 통과, 실패0. unit.log 보존. 새 테스트8개 포함. 기존 게시/보관 판본 내용 지문 검사가 통과했다. 실험 모듈을 web/dist·server.js·web/tools에서 참조하지 않음을 검색으로 확인했다.

10개 경로/20개 끝 조합은 검수 모델과 대조한 **코드 실행** 결과다. 실제 브라우저 장면20개 완주나 실제 학생 관찰은 아니다. 16개 phase 모두 도달하고 중간 이력을 JSON으로 저장/재생해 일치함을 검사했다. 실제 그림 표시 대신 canSeeCity와 행동 목록의 동시 변경을 검사했다. 원작 읽기는 모든 경로에서 동일 reading 단계로 열리며 본문/쪽/감상 저장 UI는 아직 없다.

## 남은 일

1. Claude 사용량 재개 후 기존 검수 완료 보고/metadata 보완 및 B1–B5 확인. 새 구현 자체는 검수 전이다.
2. 승인 범위대로 학생 원고·현대어 옮김·분기별 아홉 항목 근거 작성과 검수.
3. 내부 화면 연결, 기존 글·읽기 위치 저장 정책과의 실제 통합. 현재 엔진은 초안과 단계의 보존만 구현했다.
4. Cursor가 패드 가로/노트북/휴대폰 및 경로별 실행·캡처. Claude는 그 결과와 코드를 검수하고 메인이 수정.
5. 원고/실행 검수 전에 학생 기본 경로에 연결하지 않는다.

## Cursor 독립 검사 이후 종료 사유 수정

독립 검사에서 종료 사유가 모델의 대사 배정 id 및 paths.json과 다른 실패15건을 발견했다. 사건·수치·행선지·학생 행동은 같았지만 원고 연결에 쓰려는 식별자가 일치하지 않았다. 메인이 종료 사유를 student_stop_request / swallow_initiated_departure / blind_stays로 통일하고 20개 끝 조합에서 경로표 및 실제 대사 배정 존재까지 검사하도록 보강했다. paths.json에도 눈0과 시야 있는 마무리를 구별했다. 원고 문장·문학 근거·단계는 바꾸지 않았다.

새 내부 판본은 prince-three-nights-prototype-v2, 저장 키는 iyagi-internal-prince-three-nights-v2:<id>다. 이전 실험 키와 본편 기록은 읽거나 덮어쓰지 않는다. v1→v2 자동 변환은 하지 않는다. 위 1차 구현 기록의 v1은 당시 상태다. Cursor 초기 실패 원본은 cursor/에 보존하며 보완 결과는 closure-fix/에 따로 기록한다.
