# 이미지·멀티미디어 증빙 이력

- `inventory.json`: 프로젝트 내 이미지·영상·오디오·폰트 전수 목록, SHA256, 크기, 현재 사용 범위. node_modules/.git/graft/.iyagi-data 제외. ZIP 내부 미디어도 별도 목록.
- `downloads.md` / `downloads.json`: 다운로드 출처·권리 표기. 미확인은 사용 허락을 뜻하지 않는다.
- `ai-history.md` / `ai-history.json`: AI 생성 도구·프롬프트·참조 입력·원본 경로. 실제 모델명이 남아 있지 않으면 추정하지 않는다.
- `inline-and-external.json`: 코드에 포함된 SVG/CSS와 프로젝트 밖 미채택 AI 초안 이력.
- `original-records/`: 기존 출처·생성 프롬프트·폰트 라이선스 원문 사본.
- `history.jsonl`: 파일별 콘텐츠 해시와 출처 메타데이터 변경의 추가 전용 이력. 생성 일자를 알 수 없으면 기록 일자와 구분.
- `unresolved.md`: 출처 미확인 파일 및 캡처로 추정되지만 개별 로그 대조가 필요한 항목.
- `overrides.json`: 사람이 조사한 출처 보완. 자동 목록을 직접 고치지 말고 여기에 입력한 뒤 `python3 tools/media_inventory.py` 실행.

새 파일을 추가할 때 원본 URL/출처 페이지/제작자/저작권 문구/라이선스 원문 또는 허락 증거/확인일/다운로드일/사용 위치를 기록한다. AI 제작이면 서비스·도구·실제 모델·프롬프트·참조 원본·생성 일자·수정 과정·약관 확인 증거를 함께 보관한다. 모르는 필드는 미확인으로 남긴다. 2026-10-31 Kling AI MCP의 kling-image-o1으로 토끼·길동 초안 각 1장을 생성했다. 원본과 전체 생성 이력은 `output/assets/kling-drafts/2026-10-31/`에 있으며 앱에는 아직 적용하지 않았다. Higgsfield는 현재 사용했다고 기록하지 않는다.

교체 시 원본과 해당 이력 및 허락 증거를 삭제하지 않는다. 파일 해시가 같으면 복사 관계를 기록하고, 다르면 별도 버전으로 보관한다. 메타데이터 정정은 overrides와 증거를 함께 보관한다. 이 목록은 자료 추적을 위한 기록이며 모든 자료의 공개 배포 권리가 확인됐다는 증명은 아니다.

`identical_to`는 파일 내용이 같다는 뜻이며 최초 창작 원본임을 증명하지 않는다. SVG 작성 도구의 일부 표기는 대화 작업을 근거로 소급 기록했으며, 독립적인 원본 실행 로그가 없는 항목은 증빙 보완이 필요하다.

## 2026-10-31 사용자 요청 정리

미사용 후보·중복·임시 산출물은 사용자의 삭제 요청에 따라 제거했다. 삭제 전 경로·SHA256·크기·사유는 `cleanup-2026-10-31.json`에 기록했다. 과거 생성 이력의 경로는 당시 위치이며 파일 존재를 뜻하지 않는다. 현재 Flow 참조본은 `output/assets/flow-selected/`의 10장이다. 채택된 영상·오디오의 가공 전 원본, 원전·라이선스·최종 검수 증빙은 유지한다.

## 2026-11-02 Phase32 생성 책장

사용자 요청에 따라 OpenAI 내장 `image_gen.imagegen`으로 기존 랜딩 poster를 참조한 수채 책장을 생성했다. 원본3장·프롬프트·참조 해시는 `output/assets/phase-32-bookshelf/provenance.json`에 보존했다. complete-v1과 alpha 보정 empty-v2의 WebP2장을 작품 선택에 사용하며 empty-v1은 흰 막 때문에 미채택했다. 실제 모델 ID는 도구 응답에 없어 미확인이다. `deployment.json`은 크기·알파를 유지한 cwebp 인코딩과 배포 해시를 기록한다. 다른 서비스에서 생성했다고 쓰지 않으며, 생성 이력은 권리 확인을 대신하지 않는다.

## 2026-11-04 역할 몰입 레퍼런스 열람

실제 Cursor가 공식 게임 정지 화면을 임시 폴더로 받아 열람했다. [파일별 출처·SHA256·권리 미확인·사용 범위](role-immersion-reference-viewing-20261104.json)를 보존한다. 앱 자산으로 가져오지 않았다. 게임 직접 실행·영상 시청·재사용 허락을 뜻하지 않는다.

## 2026-11-05 토끼전 육지 장면

OpenAI 내장 `image_gen.imagegen`으로 토끼와 자라의 육지 장면을 제작했다. [원본·참조 입력·프롬프트·변환 해시](../../output/assets/tokki-shore-2026-11-05/provenance.json)를 보존했다. 실제 모델 ID는 미확인이다. 기존 Kling S01·S03과 함께 새 토끼전 원작 읽기에 사용한다. [구현 및 검수 범위](../../output/development/scene-art-2026-11-05/completion.md).

### 2026-11-05 토끼전 상황 삽화

병풍 밖·용왕 앞·출발 직전 그림3장은 OpenAI 내장 image_gen으로 생성했다. [생성 입력·원본·배포본 해시](../../output/assets/tokki-situations-2026-11-05/provenance.json), [Flow 비교 프롬프트(미실행)](../../output/assets/tokki-situations-2026-11-05/Flow-prompts.md), [검수·적용](../../output/development/authored-speech-2026-11-05/completion.md). 실제 모델 ID와 배포 권리는 미확인으로 기록했다. 검수용 확대·비교판은 원본에서 파생했으며 새 생성으로 세지 않는다.

### 2026-11-05 토끼전 1인칭 대화 무대

GPT 내장 image_gen으로 배경2개·정면 인물2개를 생성했다. [프롬프트·참조·원본/배포 해시](../../output/assets/tokki-first-person-2026-11-05/provenance.json), [Flow 비교 프롬프트(미실행)](../../output/assets/tokki-first-person-2026-11-05/Flow-prompts.md), [실제 검수·적용 범위](../../output/development/first-person-2026-11-05/completion.md). 실제 모델 ID·약관 증빙은 미확인이다. Cursor의 외부 게임 캡처는 조사 증빙에만 보관하며 앱에는 반입하지 않았다.

### 2026-11-05 전체 화면 1인칭 이미지 시안

[용궁·병풍 밖 시안 생성 이력](../../output/assets/tokki-immersive-2026-11-05/generation.json), [선정·확인 범위](../../output/assets/tokki-immersive-2026-11-05/selection.json). GPT 내장 image_gen으로 원본3장(용궁 구도 보정 포함)을 만들고2장을 시안으로 선택했다. 모델 ID 미확인. 사용자 제공 역사전쟁 화면은 구도 참조로만 보존하고 앱에는 넣지 않았다. 현재 시안은 앱 미반영. Kling 복습영상은 별도 Claude 세션에 제작을 위임했으며 이 이미지들을 Kling 생성물로 표시하지 않는다.

### 2026-11-05 토끼전 출판 삽화 비교

보리·휴머니스트 도서의 YES24 공개 미리보기 일부9개를 연구 증빙으로 보관했다. [출처·해시·열람 범위](../../output/references/tokki-art-2026-11-05/sources.json). 재사용 허락 미확인, 앱 반입·이미지 생성 참조 입력 없음.

### 2026-11-05 토끼전 인물 연기 재생성

GPT 내장 image_gen 4회로 용왕 앞·자라 대화 장면을 재생성/수정하고 court-v4·foyer-v3을 선정했다. [검토와 수정 이력](../../output/assets/tokki-immersive-2026-11-05/refinement/review.md), [입력·참조·해시](../../output/assets/tokki-immersive-2026-11-05/refinement/runs.json). 기존 후보 보존. 앱 미반영.

### 2026-11-05 선정 1인칭 이미지 앱 적용

용왕 court-v4·자라 foyer-v3에서 WebP를 만들고 토끼전 독립 체험에 적용했다. [원본/배포 해시와 변환](../../output/development/immersive-art-2026-11-05/deployment.json), [검증](../../output/development/immersive-art-2026-11-05/completion.md). 원본과 이전 후보 보존.


### 2026-11-05 미채택 화풍 실험 삭제

사용자 지시로 A/B/C·C 주요장면·중간 톤 이미지와 비교페이지 등40개 파일을 삭제했다. 현재 수채화 앱 자산은 유지. [삭제 경로·해시](cleanup-tone-studies-20261105.json), [도구·프롬프트·참조 생성 증빙](original-records/discarded-tone-studies-20261105.json)만 남겼다.

### 2026-11-05 기존 수채화 보완 및 AGY 비교

GPT 내장 생성과 AGY gemini-4-argon-high가 진행한 내장 이미지 생성4장을 비교해 GPT3장·AGY1장을 선정했다. [시각 비교](../../output/development/watercolor-recap-2026-11-05/image-comparison.md), [원본·배포 해시](../../output/development/watercolor-recap-2026-11-05/image-deployment.json). AGY 추론 모델과 미확인 실제 이미지합성 모델을 구분했다.

### 2026-11-05 복습영상 v2 앱 적용 완료

Kling 신규4클립과 기존5클립을 합친84.375초16:9 영상과VTT20개를 앱에 연결했다. 신규228크레딧 사용·결제없음. [도구·모델·프롬프트·원본/변환 이력](../../output/development/watercolor-recap-2026-11-05/video/delivery.json), [앱 배포 해시](../../output/development/watercolor-recap-2026-11-05/video-deployment.json), [완료·검증 범위](../../output/development/watercolor-recap-2026-11-05/completion.md).

### 2026-11-06 Argon 1인칭 이미지·Claude 비교

사용자 요청으로 AGY `gemini-4-argon-high`의 내장 `generate_image`를 통해 용왕 앞·자라 대화2장을 생성했다. 실제 하위 이미지 합성 모델 ID는 미반환으로 구분했다. 동일 최종 수정 프롬프트·동일 참조의 기존 GPT 결과와 Claude Opus 5.5가 익명 비교했다. [생성·모델·프롬프트·원본 해시](../../output/development/argon-image-comparison-2026-11-06/argon/metadata.json), [직접 열람·판정](../../output/development/argon-image-comparison-2026-11-06/claude/report.md), [작가 해제 결과와 범위](../../output/development/argon-image-comparison-2026-11-06/completion.md). 앱에는 이번 후보를 적용하지 않았다.

2026-11-06 새3작품 일반 장면: [GPT/Argon 제작·Claude 비교·원본/배포 해시](../../output/development/missing-book-art-2026-11-06/completion.md). 11장 적용, 1장 Argon 한도 보류. 별도 [Cursor 게임 관찰 캡처4장](../../output/development/learning-design-cursor-2026-11-06/round2/media-registration.json)은 연구 증빙 전용이며 앱에 사용하지 않는다.

2026-11-06 대표 네 인물 체험: 기존 승인 자산 5개를 추가 화면에 재사용했다. [사용 위치와 동일 콘텐츠 해시](../../output/development/four-work-experiences-2026-11-06/media-reuse.json). 새 이미지 생성·다운로드·편집은 하지 않았으며 기존 생성/출처/권리 이력을 유지한다. UI 검증 캡처는 /tmp의 임시 파일이다.

2026-11-06 사용자 시나리오 검증: 프로젝트 임시 서버의 Chrome/Playwright 캡처8장을 연구 증빙으로 보관했다. 실제 학생 자료나 새 AI 이미지가 아니다. [도구·캡처시각·해시·사용 범위](../../output/development/user-scenarios-2026-11-06/media-registration.json). 앱에 신규 반입하지 않으며 포함된 기존 자산의 제작·권리 이력을 유지한다.

2026-11-06 기능별 사용자 시나리오 검증의 오류 화면2장은 실행 증빙이다. 새 이미지 생성이나 앱 자산 반입은 없다. [캡처 도구·시각 근거·SHA256](../../output/development/user-scenario-sweep-2026-11-06/media-registration.json), [검증 보고서](../../output/development/user-scenario-sweep-2026-11-06/report.md).

2026-11-06 N1 기록·복원 및 N1-s 작은 화면: 실제 UI 검사 캡처15장을 증빙으로 등록했다. 새 AI 생성·다운로드·앱 반입은 없다. [도구·SHA-256·합성 QA 입력 범위](original-records/n1-ui-verification-20261106.json), [실행 결과](../../output/development/n1-records-2026-11-06/completion.md).

2026-11-07 N2 홍길동전: 자체 앱의 실제 UI 검사·Claude 검토 캡처89장을 증빙으로 등록했다. 신규 이미지 생성·외부 다운로드·앱 미디어 반입은 없다. [도구·SHA-256·합성 QA 범위](original-records/n2-ui-verification-20261107.json), [완료·한계](../../output/development/n2-gildong-2026-11-07/completion.md).


### 2026-11-07 N4a 수업 UI 검증

[캡처별 경로·해시·도구·이력](original-records/n4a-ui-verification-20261107.json). 최종 화면과 보완 전/실패 진단 화면을 폴더로 구별했다. 새 삽화·영상·폰트 생성/다운로드와 구별하며 기존 배포 미디어69개는 불변이다. 검수 캡처는 앱 자산에 넣지 않았다. [반영·검증](../../output/development/n4a-gildong-classroom-2026-11-07/completion.md).


### 2026-11-07 N3 네 대표 인물 읽기 실행 캡처

[검증용 화면 캡처·도구·SHA256·권리 승계](../../output/development/n3-four-readings-2026-11-07/media-registration.json). 자체 프로그램을 Chrome/Playwright로 실행해 얻은 증빙이며 새 AI 이미지가 아니다. 실제 학생 데이터는 없고 앱 삽화로 반입하지 않는다. [기존 앱 미디어69개 해시 불변](../../output/development/n3-four-readings-2026-11-07/media-baseline-compare.json).

## 2026-11-07 N4b·N5·N6

기존 앱 자산을 재사용했다. [현재 자산 SHA256과 이전 등록부 대조](../../output/development/finish-2026-11-07/media-assets-proof.json)에서 69개 모두 일치하며 신규 생성·다운로드 자산은0개다. 실제 Playwright/시스템 Chrome으로 얻은 [검증 캡처 124개](../../output/development/finish-2026-11-07/media-captures.json)를 overrides에 등록했다. 실패 재현 캡처도 개발 증거이며 채택된 디자인 시안이 아니다. 생성 이미지로 표시하지 않는다. inventory 재실행 결과와 미확인5건은 [실행 로그](../../output/development/finish-2026-11-07/media-inventory.log)를 따른다. 검증 화면에 포함된 그림·폰트의 기존 권리를 확대하지 않는다.

## 2026-11-07 추가 역할 장면 후보

GPT 내장 image_gen으로 용왕·길동 아버지·길동 어머니·체조 선생님 시점 후보 4장을 생성했다. [동일 비교 지시와 참조 해시](../../output/development/missing-role-art-2026-11-07/cases.json), [생성 원본·출력·프롬프트 이력](../../output/development/missing-role-art-2026-11-07/gpt-generation.json). 실제 합성 모델 ID 미확인. AGY Argon 동일 조건 후보와 실제 Claude 비교 검수 전이며 앱 채택으로 표시하지 않는다.


2026-11-08 패드 우선 비교 화면: [메인·실제 Claude 실행 캡처별 해시·제작 도구](../../output/development/revision-2026-11-07/phase-i-compare-flow/media-registration.json). 신규 그림 생성·다운로드·앱 자산 반입 없이 자체 UI를 실행한 검증 캡처이며, 실패/중간 시도와 최종 검수 결과를 폴더로 구분한다. Claude 하위 경로는 Claude 실행 캡처로, 메인의 독립 키보드·고대비 캡처는 메인 실행으로 등록했다. 실제 학생 자료가 아니다. [검수 후 반영과 한계](../../output/development/revision-2026-11-07/phase-i-compare-flow/post-review.md).


2026-11-08 분기 근거 K-A: [검증 캡처46장·실제 실행 주체·SHA256](../../output/development/revision-2026-11-07/phase-k-branch-grounding/implementation/media-registration.json). 실제 Claude 실행과 메인 독립 실행을 구분했다. 새 삽화·영상·폰트 생성/교체는 없으며 자체 UI 캡처만 기록했다. 실제 학생 자료가 아니다. [반영과 검증 범위](../../output/development/revision-2026-11-07/phase-k-branch-grounding/implementation/main/post-review.md).


2026-11-08 시장 겨울광장 후보: [동일프롬프트·참조](../../output/development/revision-2026-11-07/phase-k-branch-grounding/mayor-art/case.json), [GPT 내장 image_gen 원본/실제 도구/미반환 합성모델/해시](../../output/development/revision-2026-11-07/phase-k-branch-grounding/mayor-art/gpt/metadata.json). GPT후보1장만 생성했고앱에는미채택이다. [AGY Argon의 실제 quota 오류](../../output/development/revision-2026-11-07/phase-k-branch-grounding/mayor-art/argon-quota-observed.json)로두후보익명비교는보류했다. 다른모델대체·비교완료표시·기존원본덮어쓰기는없다.


2026-11-08 K-B 도구 맥락·토생전 판독 증거: [캡처와 PDF 렌더별 도구·SHA256](../../output/development/revision-2026-11-07/phase-k-branch-grounding/implementation-b/main-tool-proof/media-registration.json). 앱 실행 캡처와 PD 원전 렌더를 구별했고 실제 열람 범위는 판독 기록을 따른다. 새 앱 그림 채택·다운로드·실제 학생 관찰은 없다.

2026-11-08 시장 겨울 광장 v2: 메인이 GPT 내장 image_gen 편집으로 만든 보정 후보를 실제 Claude Opus 5.5가 단독 재검수(죽은 제비·닫힌 공책 조건 통과)한 뒤 `web/dist/assets/scenes/mayor-square-winter-pov-v2.webp`로 변환해 새 판본 `mayor-grounded-conversation-v2`/`mayor-grounded-dialogue-v2`에만 적용했다. v1 판본과 기존 `prince-city-pov-v1.webp`는 그대로다. 실제 합성 모델 ID 미반환. Argon 비교는 사용자 면제로 하지 않았다. [원본/배포 해시](../../output/development/revision-2026-11-07/phase-k-branch-grounding/remaining-claude/deployment.json), [재검수](../../output/development/revision-2026-11-07/phase-k-branch-grounding/remaining-claude/mayor-art-v2-review.md), [생성 입력](../../output/development/revision-2026-11-07/phase-k-branch-grounding/mayor-art/gpt/edit-v2-metadata.json).


2026-11-08 글꼴·BGM 비교 화면: [신규원본·URL·해시](../../output/development/bgm-font-research-2026-11-08/preview-downloads.json),[글꼴/음원/캡처이력](../../output/development/bgm-font-research-2026-11-08/preview-media-registration.json). Pretendard와Childhood는공식무료조건을확인해비교용으로만보관했다. 기존세글꼴·GrowingUp은그대로참조했고본편미반영. 무음디코더재생과청음을구분한다.

2026-11-08 세 세계 랜딩: [GPT 내장 생성 프롬프트·참조 해시·원본](../../output/development/landing-three-worlds-2026-11-08/generation.json), [WebP/12초 FFmpeg 파생 영상·배포 해시·Solstice 원본 출처](../../output/development/landing-three-worlds-2026-11-08/deployment.json). GPT 단독 가로/세로 시안이며 Argon 비교 미실행. 영상은 카메라 이동 렌더로 생성형 영상이 아니다. Solstice는 랜딩 전용 CC BY 4.0 원본 무편집이며 설정·하단 출처에 지정 표기를 제공한다. 기존 자산/생성 이력 보존.

2026-11-08 랜딩 재시안: [연속 풍경 기준](../../output/development/landing-atmosphere-2026-11-08/brief.md), [GPT 내장 생성·프롬프트·참조/출력 해시](../../output/development/landing-atmosphere-2026-11-08/generation.json). 특정 작품 장면/세 갈래 구분을 뺀 단독 후보1장, 본편 미반영. 실제 합성 모델 ID 미반환, Claude/Argon 비교 미실행.

2026-11-08 연속 풍경 세로 시안·배치: [생성 입력·해시](../../output/development/landing-atmosphere-2026-11-08/portrait-generation.json), [미리보기 실행 범위](../../output/development/landing-atmosphere-2026-11-08/preview-report.md). PNG2개에서 무크롭 WebP를 만들고 실제 앱의 HTML 응답만 개발 검사 안에서 교체한 캡처를 등록했다. 본편 그림 미교체. 메인 실제 열람, Claude/Argon 비교와 사용자 채택은 미완료.


2026-11-09 랜딩 원복: 사용자 거절로 새 두 시안의 앱 연결을 해제하고 기존 배경 그림/영상을 복구했다. Solstice는 유지한다. 생성·검수 이력과 원본은 삭제하지 않았다. [복구 및 보존 해시](../../output/development/landing-rollback-2026-11-09/rollback.json).


2026-11-09 인물 선택 초상12개: GPT 내장image_gen 14원본에서12장을 실제Claude Opus5.5가 단독 적합성 검수 후 연결했다. Argon은실제quota실패/중단확인, 사용자예외로두모델비교미실행. [프롬프트·참조·원본/변환](../../output/development/role-selection-portraits-2026-11-09/gpt/preview-selection.json), [배포해시](../../output/development/role-selection-portraits-2026-11-09/deployment.json), [실제검수](../../output/development/role-selection-portraits-2026-11-09/claude-preliminary/report.md), [독립검증](../../output/development/role-selection-portraits-2026-11-09/main-verification.md). 합성모델ID/공개배포권리미확인. 전체화면영상과책진입은기존영상/삽화의표시재사용이며새AI영상이아니다. 새캡처는도구·범위·해시이력을갱신했다.


2026-11-09 책 지면 표시·뒤로가기 수정: 새 이미지나 영상 생성 없이 기존 삽화를 작은 지면 그림으로 표시했다. [후보/본편 실행 캡처 도구·해시·범위](../../output/development/book-page-reveal-2026-11-09/media-registration.json), [사용자 정정 및 수정 범위](../../output/development/book-page-reveal-2026-11-09/brief.md). 실패 재현 캡처와 실제 기기 검증을 구별한다.


2026-11-09 책 두 쪽 영상 진입·인물 모달: 기존 영상 요소/삽화를 두 쪽 지면에 재배치하고 새 미디어는 생성하지 않았다. [실행 캡처별 도구·해시](../../output/development/book-spread-video-2026-11-09/media-registration.json), [사용자 요청·참조·검사 범위](../../output/development/book-spread-video-2026-11-09/brief.md). 후보 실패, 본편 Chrome 검사와 실제 로컬 Orca 화면 확인을 구별하며 실제 Pad 검증으로 쓰지 않는다.


2026-11-09 네 작품 복습 제작 준비: 기존 그림16장의 [검토용 비교판과 원본 해시](../../output/development/four-book-recaps-2026-11-09/media-registration.json)을 등록했다. Pillow 배열 이미지이며 새 AI 삽화가 아니다. 새 영상·이미지 생성과 배포는 하지 않았다. [책 두 쪽/모달 실제 Claude 검수 및 메인 후속 검사 캡처](../../output/development/book-spread-video-2026-11-09/post-review-media-registration.json)도 등록했다.


2026-11-09 대목 보완 독립 호환 검사: [구판 프론트엔드 UI→새 화면 이어 하기와 구판 수업 진행 캡처](../../output/development/passage-selection-rationale-2026-11-09/final-application/main-verification/media-registration.json). 실제 학생·네이티브 패드가 아닌 Chrome 실행 증거이며 기존 미디어의 권리·생성 이력을 유지한다. 새 AI 이미지 생성은 없다.


2026-11-09 대목 보완 최종 독립 검증: [최종Chrome검사 캡처와해시](../../output/development/passage-selection-rationale-2026-11-09/final-application/main-final/media-registration.json). 새/구판/중간판본·교사수업·터치문맥 증거이며 실제Pad·학생관찰이나 신규AI그림이 아니다. 기존출처와생성이력을 보존한다.


2026-11-09 체험1인칭 누락: [GPT 초기 후보·입력/원본](../../output/development/first-person-coverage-2026-11-09/generation.json)의7장을 실제Claude가 단독검수 후 적용했고, 창남어머니 촉각 후보는 불합격으로 그림 없는 감각안내를 쓴다. [최종 완료 입구](../../output/development/dialogue-layout-2026-11-09/completion.md). 기존 원본·미채택·배포 이력을 보존하고 actual 이미지모델ID/배포권리를 추정하지 않는다.


2026-11-09 장면·응답 배치: [사용자 캡처2장](../../output/development/dialogue-layout-2026-11-09/user-references.json), [최종 메인 실행 증거](../../output/development/dialogue-layout-2026-11-09/main-final/verification.json)를 등록했다. 재봉사v3두후보는 실제Claude불합격, v4/v5전체보정은 메인미채택이다. [v6생성 입력/원본](../../output/development/first-person-coverage-2026-11-09/seamstress-v6-generation.json)의도착/대화2장과빈창가v3를 실제Claude단독검수후배포했다. [실제판정·배포해시](../../output/development/first-person-coverage-2026-11-09/claude/seamstress-v3-final/report.md). Pillow는검사확대/변환용으로만썼고국소내용리터치제안은미채택이다. Argon비교미실행, 실제합성모델ID와공개배포권리미확인; 원본/실패/검수이력보존.


2026-11-11 L1–L4와 앞선 Claude 대화 UI 재개 검수의 [화면 캡처 이력](../../output/development/learning-depth-completion-2026-11-11/media-registration.json)을 등록했다. 메인/Claude 실행 주체와 실패 진단 캡처를 구별한다. 새 AI 미디어·영상 제작이 아니며 실제 학생 자료를 포함하지 않는다. 기존 포함 자산의 권리를 유지한다.

### 2026-11-11 아버지 근경 후보·읽기 UX

[GPT 생성 원본·프롬프트·참조 해시](../../output/assets/father-redesign-2026-11-11/generation.json), [Cursor 외부 조사 캡처](../../output/development/father-and-reading-ux-2026-11-11/cursor/media-records.json), [로컬 UI 검증](../../output/development/father-and-reading-ux-2026-11-11/implementation.md). 아버지 후보는 실제 Claude 검수 대기·앱 미반영. 외부 캡처는 조사 증빙만 사용하고 프로그램에 넣지 않음. 외부 박물관 도판 다운로드/생성 입력 없음.


### 2026-11-12 폴더 정리

재생성 가능한 USB/서버 배포 묶음, OS·Python 캐시와 취소된 랜딩 시안의 미사용 배포용 복사본을 삭제했다. [삭제 전 경로·크기·SHA256·보존 사본](../../output/development/repository-cleanup-2026-11-12/deleted-files.json)을 기록했다. 실제 실행 자산·생성 원본·출처·검수 기록과 학생 저장 데이터는 유지한다. GitHub에는 실행 소스와 선별한 근거를 올리며, 전체 로컬 미디어 전수 목록·이력·검증 캡처는 로컬 보존이다.

2026-11-12 읽기·쓰기/세 밤 내부 체험: [메인 Chrome 실행 캡처·기존 삽화 재사용 해시](../../output/development/reading-and-three-nights-2026-11-12/media-registration.json). 새 이미지 생성 없음. 왕자가 제비를 바라보는 GPT 적용본의 기존 생성/검수 이력을 유지하며 실제 합성 모델 ID를 추정하지 않는다. 실제 학생/기기 검증 아님.

2026-11-12 적용 미디어 재점검: [64파일 크기·해시 및 비교판6개/로컬 시작 화면8개](../../output/development/media-refresh-2026-11-12/media-registration.json). Pillow 비교판과 Chrome 검증 캡처이며 새 AI 생성이 아니다. [교체 목록·Flow 제작 지시](../../output/development/media-refresh-2026-11-12/README.md). 생성 후보와 적용 완료를 구분하고 기존 원본/권리 이력을 유지한다.

2026-11-12 Flow 교체 후보4장: 실제 Terra가 Google Flow의 Nano Banana Pro 표시 모델로 순차 생성했다. [입력·참조·원본 해시](../../output/assets/flow-refresh-2026-11-12/generation.json), [메인 직접 시각 검토](../../output/development/media-refresh-2026-11-12/main-candidate-review.md). 네 후보 모두 수정 필요로 미채택이며 본편 교체 없음. 서비스 권리 세부 미확인, 추론 모델Terra와 합성 모델을 구별한다.

2026-11-12 아버지 확장 대안: Flow의 확인한 UI에서 영역 확장 기능을 발견하지 못한 뒤, GPT 내장 image_gen 편집1회로 후보를 생성했다. [프롬프트·참조/출력 해시·실제 도구](../../output/assets/flow-refresh-2026-11-12/generation-gpt-expand.json). Flow 결과와 구분, 실제 합성 모델ID 미반환, 앱 미반영.

### 2026-11-12 아버지·창남 교체 적용

실제 Claude Fable 5.2 검수 뒤 아버지 GPT 후보와 창남 Flow Nano Banana Pro 후보를 cwebp로 변환해 로컬 제품에 연결했다. [반영·검증 범위](../../output/development/media-refresh-2026-11-12/implementation.md), [원본/적용본 해시](../../output/development/media-refresh-2026-11-12/applied-media.json). 원본·이전 적용본 보존. 왕자 현행 유지·선생님 후보 보류. 외부 배포 없음.

### 2026-11-12 아버지 선택 초상 적용

Flow Nano Banana Pro 표시 모델로 실제 Terra가 생성한 M05를 실제 Claude Fable 5.2 후보 검수 후 로컬 적용했다. [입력·참조·원본](../../output/assets/flow-refresh-2026-11-12/generation-M05.json), [검수](../../output/development/media-refresh-2026-11-12/claude-fable-review/M05-review.md), [변환/해시](../../output/development/media-refresh-2026-11-12/applied-media.json). cwebp 품질90 변환만 수행. 원본·기존 초상 유지. 실제 내부 합성 모델ID와 권리 세부는 미확인이고 관모·복식은 삽화적 해석이다. 외부 재배포 없음.
