# 이미지·멀티미디어 증빙 이력

2026-12-15 다섯 작품의 선택 뒤에 새 삽화 35장과 영상 5편을 더했다. Google Flow에서 만든 후보 44장 중 5장은 Kling 영상의 첫 장면으로 사용했다. 재생이 어렵거나 끝나면 영상에서 추출한 마지막 그림을 보여 준다. 장면에 맞춘 효과음 11종은 외부 음원 없이 합성했다. [원본, 프롬프트와 편집 이력](choice-sound-20261215.json)과 [작품별 적용과 검증 결과](../../docs/development/선택의-몸짓과-소리-2026-12-15/검증결과.md)를 남겼다. 생성 서비스와 참조 자료의 출품 및 배포 권리는 미확인이다.

2026-12-15 다섯 작품의 선택 뒤에 나타나는 그림 39장과 무음 영상 7편을 갱신했다. [Flow와 Kling 원본, 참조와 프롬프트, 채택 사유, 편집 범위와 해시](reaction-refresh-20261215.json) 및 [장면별 동작과 검증 결과](../../docs/development/선택-반응-재생성-2026-12-15/검증결과.md)를 남겼다. 생성 서비스와 참조 자료의 출품 및 배포 권리는 미확인이다.

2026-12-06 랜딩 음악 시안 〈첫 장의 바람〉을 작곡했다. [악보, 악기 녹음 출처와 시안 검증](landing-first-page-wind-20261206.json)

2026-12-06 기존 랜딩의 가로 영상에서 책과 누각의 흔들림을 보정했다. 세로는 기존 영상의 첫 프레임을 정지 화면으로 사용한다. [입출력 해시와 검증 결과](landing-original-restored-20261206.json)

2026-12-06 이전 시안에서는 랜딩의 가로·세로 배경영상을 Google Flow Veo 3.1 Lite로 다시 생성했다. 책과 인물은 원래 삽화의 위치에 두고 물결만 반복 재생한다. [생성 프롬프트, 원본·배포본 해시와 반복 경계 검증](landing-flow-locked-20261206.json)

2026-12-02 미사용 가로 랜딩 시안 영상 두 형식을 로컬 보관 위치로 옮겼다. [이전·보관 경로와 해시](retired-web-media-2026-12-02.json).

2026-12-02 공통 랜딩의 세로 영상을 Google Flow Veo 3.1 Lite로 생성했다. [입력·원본과 웹 적용본 해시, 자른 범위와 반복 편집](landing-portrait-flow-20261202.json).

2026-12-02 결말 검수에 따라 토끼전 기존 후보 3컷과 행복한 왕자·홍길동전·벌거벗은 임금님의 신규 삽화 3컷을 연결했다. [장면별 입력·원본과 배포본 해시](ensemble-ending-illustrations-20261202.json).

2026-12-02 토끼전 주요 정지 삽화 11컷과 홍길동전 어머니 관련 3컷을 OpenAI 내장 imagegen으로 새로 제작했다. [선정 후보와 쓰일 화면](../../output/assets/tokki-gildong-mother-2026-12-02/README.md) · [프롬프트·참조·생성 원본 및 WebP 해시](../../output/assets/tokki-gildong-mother-2026-12-02/provenance.json).

- `inventory.json`: 프로젝트 내 이미지·영상·오디오·폰트 목록, SHA256, 크기, 현재 사용 범위. 의존성·실행 캐시와 `web/build`·`제출용`에 있는 배포 복사본은 제외한다. ZIP 내부 미디어도 별도 목록에 둔다.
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

2026-12-01 《행복한 왕자》 나일 강·겨울 도시 삽화 2장을 OpenAI 내장 imagegen으로 제작해 v12 체험에 적용했다. [프롬프트·참조·원본 및 WebP 해시](../../output/assets/prince-v12-2026-12-01/provenance.json)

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

2026-11-13 왕자 본편 B-1~3 수정: 기존 Growing Up 파일을 같은 음량 키/출처 표기와 함께 독립 페이지에서 재사용했다(신규 다운로드·변환 아님). [메인 실행 캡처·해시](../../output/development/completion-2026-11-13/carbon-final-fixes/media-registration.json), [반영·검증 범위](../../output/development/completion-2026-11-13/carbon-final-fixes/response.md). 실제 Cursor 앞선43장도 해당 worker 기록과 중앙 목록에 연결하며 메인 실행으로 표시하지 않는다.

2026-11-13 홍길동 줄거리 키프레임 후보2장: 실제 Terra가 Google Flow의 Nano Banana Pro 표시 모델로 순차 생성했다. [생성·프롬프트·참조·원본 해시](../../output/development/recap-keyframes-2026-11-13/terra/generation-recovery.json), [메인 직접 열람](../../output/development/recap-keyframes-2026-11-13/main-review.md). 원본1376×768·서비스 표시 보존. 미채택/본편 미반영/Claude 검수 대기이며 새 영상 제작을 뜻하지 않는다.

### 2026-11-13 Cursor B-1~B-3 독립 실행

실제 Cursor Grok 4.7의 Chrome headless 캡처 34장을 등록했다. [보고·범위](../../output/development/completion-2026-11-13/cursor-final-fixes/report.md), [파일 해시](../../output/development/completion-2026-11-13/cursor-final-fixes/media-registration.json). 관련 단위검사24개 및 지정 브라우저 검사2개와 추가 반례 실행. 실제 학생·실기기·Claude 판정이 아니다. 메인은 제품18파일/캡처34장 해시를 대조했다.

### 2026-11-13 Opus A-F1~A-F3 수정 증거

[메인 수정과 실행 범위](../../output/development/completion-2026-11-13/opus-fixes/response.md), [캡처 해시·수정 전 구분](../../output/development/completion-2026-11-13/opus-fixes/media-registration.json). 합성 QA Chrome headless 결과이며 실제 학생/실기기/Claude 재검수 통과가 아니다.

### 2026-11-13 H01 Flow 보정 후보

[최초 Terra 보정 실패·H02 미제출](../../output/development/recap-keyframes-2026-11-13/terra-retouch/report.md), [프롬프트·참조·출력 해시](../../output/development/recap-keyframes-2026-11-13/terra-retouch/generation.json), [메인 원본 비교·재검수 후보 유지 이유](../../output/development/recap-keyframes-2026-11-13/retouch-main-review.md). H01 v2는 미채택. 기존 원본/실패 판정 보존, 앱/영상 미반영.

### 2026-11-13 H02 Flow 후속 보정 후보

[후속 생성·범위](../../output/development/recap-keyframes-2026-11-13/terra-retouch/h02-followup-report.md), [프롬프트·참조·해시](../../output/development/recap-keyframes-2026-11-13/terra-retouch/h02-followup-generation.json). H02v1 원본에 H01v2 의상만 참조해 편집1회. [메인 직접 비교](../../output/development/recap-keyframes-2026-11-13/retouch-main-review.md). Opus 재검수 전 미채택/미배포.

### 2026-11-13 사용자 요청 Flow 표시 컷편집

사용자 요청으로 H01v2/H02v2 오른쪽 아래 별 표시가 프레임 밖이 되도록 가장자리를 잘랐다. 원본·생성 이력은 그대로 보존. [좌표·해시·직접 확인 범위](../../output/development/recap-keyframes-2026-11-13/crop-manifest.json). 1216×684 PNG, 업스케일/AI 재생성 없음. 재검수 후보, 앱 미반영.

### 2026-11-13 H03 구제 장면 후보

[실제 Flow 생성 입력·원본 해시](../../output/development/recap-keyframes-2026-11-13/terra-h03/generation.json), [메인 직접 검토](../../output/development/recap-keyframes-2026-11-13/h03-main-review.md). 성인2명 머리 잘림으로 미채택. 원전122의 구제 행위와 삽화 재구성 세부를 구분하며 기존 자막의 인과 수정 후보도 별도로 기록. 앱/영상 미반영.

### 2026-11-13 H03 새 원경 후보

기존 구도편집 실패 뒤 H02v2만 참조한 새 Flow 생성으로 원경v3를 제작. [프롬프트/입력/원본](../../output/development/recap-keyframes-2026-11-13/terra-h03-wide/generation.json), [직접확인](../../output/development/recap-keyframes-2026-11-13/h03-main-review.md), [크롭해시](../../output/development/recap-keyframes-2026-11-13/crop-manifest.json). 미채택/미배포/Opus대기.

- 2026-11-13 H04 궁궐 사례 후보: Terra Flow Nano Banana Pro 새 생성 1회, H02v2 참조. 원본·입력·설정 이력 등록. 메인 전체 열람 후 관모/깃/손 자세 검토 필요로 미채택. 동일 크롭 미적용, 실제 Opus 검수 대기. `output/development/recap-keyframes-2026-11-13/h04-main-review.md` 참조.

2026-11-13 H04v2 편집 후보: [입력·프롬프트·모델 표시·해시](../../output/development/recap-keyframes-2026-11-13/terra-h04-retouch/generation.json), [메인 직접검토](../../output/development/recap-keyframes-2026-11-13/h04-retouch-main-review.md). 실제 Opus 재검수 전, 크롭/앱 반영 없음. 원본·표시 보존.

2026-11-13 H03b v1·H04 원경 v3: [Flow 입력·모델 표시·원본 해시](../../output/development/recap-keyframes-2026-11-13/terra-next-images/generation.json), [메인 직접 검토 및 미채택 이유](../../output/development/recap-keyframes-2026-11-13/next-images-main-review.md). 반출 방향 오류와 중복 인물/구도 실패로 앱·영상에 적용하지 않음. 원본·서비스 표시·실패 이력 보존, 내부 합성 모델 ID·권리 세부·실제 청구 미확인.

2026-11-13 단순화 장면 후보: [Flow 입력/원본](../../output/development/recap-keyframes-2026-11-13/terra-simplified-scenes/generation.json), [메인 직접 열람과 크롭 한계](../../output/development/recap-keyframes-2026-11-13/simplified-scenes-main-review.md). H03b v2의 명확한 반출 장면 크롭 후보와 H04v4 표시 보존 원본을 실제 Opus 재검수 후보로 보존, 아직 앱 미반영.

2026-11-13 LD1 잔여검증: [실제 Cursor Chrome headless 캡처19장과 해시 대조](../../output/development/overall-review-2026-11-13/learning-residual-check/main-intake.json). 합성 입력, 실제 학생/실기기/메인 브라우저 검증 아님.

2026-11-13 수업범위/마침링크: [실제 Cursor 캡처21장·원자료와 해시](../../output/development/overall-review-2026-11-13/scope-and-finish-check/main-intake.json). 메모리서버 합성 입력, 강제색 검사 FAIL 및 기준 재검토 별도 보존. 실제 학생/실기기/메인 실행 아님.

2026-11-13 실제 Opus 묶음후속 [정지 후보 판정](../../output/development/overall-review-2026-11-13/opus-bundled-followup/media-verdicts.json): H03b 원본/크롭 조건부, H04v4 표시보존 조건부후보. [메인 반영과 한계](../../output/development/overall-review-2026-11-13/opus-followup-fixes/response.md). 새생성/크롭 변경/앱채택 없음. H03v4 자막·구간경로만 갱신, 이전 판정과 원본 보존.

- 2026-11-13 [Opus 후속 실제Cursor 캡처8장](../../output/development/overall-review-2026-11-13/opus-followup-check/main-intake.json): 길동 수업 범위·강제색/앱고대비. 합성자료/Chrome headless, 실제 학생/실기기 아님. 이전FAIL보존.

- 2026-11-13 [LD3 실제Cursor 비교 화면 원검증](../../output/development/overall-review-2026-11-13/record-perspectives-check/main-intake.json): 제목 오류 수정 전 증거/합성 기록/Chrome headless, 원FAIL 및 키보드 미검증 보존.

- 2026-11-13 H05a·H05b·H06: [Flow 생성 이력](../../output/development/recap-keyframes-2026-11-13/terra-next-story-scenes/generation.json), [메인 원본 검토](../../output/development/recap-keyframes-2026-11-13/next-story-scenes-main-review.md). 원본 해시 일치. H05a 검수 후보, H05b/H06 구도 보정 필요. 미채택·앱/영상 미반영.

- 2026-11-13 [H05b/H06 후속 원본 검토](../../output/development/recap-keyframes-2026-11-13/story-scenes-correction-main-review.md): H05b 구도 보정 실패, H06 전신 개선·장면 의미 미검증. 실제 Opus 미검수, 앱 미반영.

2026-11-14 H05b 새 원경 1회: [Flow 입력·표시 모델·원본 해시와 결과](../../output/development/recap-keyframes-2026-11-13/terra-mother-wide/generation.json), [직접 확인](../../output/development/recap-keyframes-2026-11-13/terra-mother-wide/report.md). 인물 크기·발 위치 수치 조건 미충족, 검수 대기 및 앱 미반영. 내부 모델 ID·권리·실제 청구 미확인.

- 2026-11-14 [H05b 새 원경과 H05a/H05b 크롭 검토](../../output/development/recap-keyframes-2026-11-13/h05-h06-final-candidates-main-review.md), [원본/프롬프트/참조](../../output/development/recap-keyframes-2026-11-13/terra-mother-wide/generation.json). 원본 보존·확대 없음, 전신 보존 확인, Opus 검수 전 미채택.

- 2026-11-14 [실제 Opus H05/H06 판정](../../output/development/recap-keyframes-2026-11-13/opus-h05-h06-review/media-verdicts.json): H05b 정지채택가능, H05a 국소보정 조건부, H06 수정필요. [메인 반영·v5 스테이징](../../output/development/recap-keyframes-2026-11-13/opus-h05-h06-response.md). 영상/앱 채택 아님.

- 2026-11-14 Opus 후속 H05a·H06a·H06b: [실제 Terra Flow 입력·원본·해시](../../output/development/recap-keyframes-2026-11-13/terra-opus-media-fixes/generation.json), [직접 관찰과 한계](../../output/development/recap-keyframes-2026-11-13/terra-opus-media-fixes/report.md). H05a 국소 외 변화로 조건 미달, H06a 지휘관 크기 지시 미달. 세 원본 보존·앱/영상 미적용; 내부 모델 ID·권리·실제 청구 미확인.

2026-11-14 LD3 재검증: 실제 Cursor Grok4.7 캡처21장, 40 PASS/0 FAIL와 네이티브 select 키 입력 미검증을 [접수 기록](../../output/development/overall-review-2026-11-13/ld3-opus-fixes-check/main-intake.json)에 구분했다. 첫 화면 학생 글 도달성은 개선 여지가 남는다. Flow 후보3장과 컷편집2장은 [메인 확인](../../output/development/recap-keyframes-2026-11-13/opus-media-fixes-main-review.md) 및 생성 원본·프롬프트·참조·crop-manifest에 연결했다. H05a는 국소 보정 성공이 아니라 재생성 후보, 세 장 모두 Opus 판정 전·미배포다.

2026-11-14 H06b 왕 표지 보정: Flow Nano Banana Pro 1회, 원본/참조/프롬프트/화면2장과1216×684 컷편집을 [이력](../../output/development/recap-keyframes-2026-11-13/terra-king-markers/generation.json) 및 [메인 확인](../../output/development/recap-keyframes-2026-11-13/terra-king-markers/main-review.md)에 기록. 국소 픽셀 보존 보증 없음, 실제 Opus 재검수 전·앱/영상 미적용.

2026-11-14 LD3 긴제목 검증: 실제 Cursor 캡처21장을 등록. 48PASS/2FAIL 원본 보존, 실패를 통과로 표시하지 않음. [접수 기록](../../output/development/overall-review-2026-11-13/ld3-final-ux-check/main-intake.json). 후속CSS 재검증 대기.

2026-11-14 LD3 여백 후속: 실제 Cursor 동일50검사재실행50PASS, 캡처21장등록. 긴 제목 응답첫줄최소여유12px, 네이티브select방향키미검증유지. [접수](../../output/development/overall-review-2026-11-13/ld3-long-title-check/main-intake.json). Opus최종검수요청과왕표지후보를연결하며미배포.

2026-11-14 H06b markers-v2: [실제 Opus 정지 범위 통과](../../output/development/overall-review-2026-11-13/opus-ld3-king-final-review/media-verdicts.json), v7 제작안에 crop 연결. 금색 장식띠 추가도 기록하며 엄밀한 국소 픽셀 편집 보증 없음. 영상·권리·배포 승인이 아님.

2026-11-14 H06 영상2컷: [Flow Veo 3.1 Quality 원본·참조·프롬프트·비용 표시](../../output/development/recap-keyframes-2026-11-13/terra-h06-video-draft/generation.json), [접수·해시/영상 정보 대조](../../output/development/recap-keyframes-2026-11-13/terra-h06-video-draft/main-intake.json). 각7.93초/720p/AAC, 각1회·217초 간격·표시100크레딧. 실제 청구 미확인. H06b 관모 변형 보고로 보류, 연속 시청·청취/자막 안전 영역/최고 제공 모델 비교 미확인. 앱 미적용.

2026-11-14 H06b 영상 보정1회 실패: [동일 시작·종료 참조/프롬프트/모델/실패 안내](../../output/development/recap-keyframes-2026-11-13/terra-h06b-video-correction/generation.json). 결과 영상 없음. 서비스 환불 안내와 실제 반영 미확인을 구분. 반복 제출 없음, 기존 관모 변형 v1은 적용 제외 유지.

2026-11-14 사용자 직접 재생성 H06b: [Flow 표시·프롬프트·참조 확인 범위·원본 해시](../../output/development/recap-keyframes-2026-11-13/user-h06b-regeneration/generation.json), [정지 프레임 확인·한계](../../output/development/recap-keyframes-2026-11-13/user-h06b-regeneration/report.md). 원본 보존, 권리·실제 청구 미확인, 채택·앱 적용 아님.

2026-11-14 사용자 H06b 재생성본: [사용자 생성·Flow 표시·다운로드 이력](../../output/development/recap-keyframes-2026-11-13/user-h06b-regeneration/generation.json), [메인 표본 직접 확인](../../output/development/recap-keyframes-2026-11-13/user-h06b-regeneration/main-review.md). 원본 해시 일치. 중간에 새 기둥이 생기는 배경 변형으로 적용 보류, 관모 유지 판단은 3개 표본 한정. 연속 시청·청취·실제 청구·권리 미확인. 추가 생성 없음.

2026-11-14 왕자 관찰 그림 제작 차단: [설정·프롬프트·참조·경고 기록](../../output/development/prince-night-visuals-2026-11-14/generation.json). 청년1회 제출 후 비정상활동경고, 결과0. 아이 미제출, 자동 재시도 없음. UI 요금미청구 안내 확인, 독립 청구조회 아님.

2026-11-14 H06a 자막 검증: [Cursor 기존 배치 FAIL](../../output/development/recap-keyframes-2026-11-13/cursor-h06a-video-check/report.md), [독립 배치 시안](../../output/development/recap-caption-layout-2026-11-14/main-review.md), [6초 무음 편집/원본 동일 픽셀144프레임](../../output/development/recap-caption-layout-2026-11-14/media-edit.json). Flow표시/원본 프레이밍 유지, 제품 미적용.

2026-11-14 H06a 실제 Cursor 독립 검증 캡처62장 등록: [보고](../../output/development/recap-caption-layout-2026-11-14/cursor-check/report.md). VTT 안내 FAIL은 [메인 재현·수정](../../output/development/recap-caption-layout-2026-11-14/error-fix.md)과 구분. 제품 미적용.

2026-11-14 H06a 오류 안내 Cursor 재검증 캡처22장: [실제 검증](../../output/development/recap-caption-layout-2026-11-14/cursor-error-recheck/report.md), [해시 대조](../../output/development/recap-caption-layout-2026-11-14/error-recheck-intake.json). 52항PASS는 제한된5조건/2폭/배치·설명검사이며제품통과아님.

2026-11-14 H06a Opus 수정필요4건 메인반영: [시안 수정 및 제한검증](../../output/development/recap-caption-layout-2026-11-14/opus-fixes.md). 원Opus판정보존, 제품미적용/실기미검증.

2026-11-14 H06a Opus수정 후 실제Cursor 캡처17장: [보고](../../output/development/recap-caption-layout-2026-11-14/cursor-opus-fixes-check/report.md). End키FAIL보존, [메인최종한줄수정](../../output/development/recap-caption-layout-2026-11-14/end-key-fix.md)과구별.

2026-11-14 H06a 배포형식v3: [인코딩설정·해시·크기/키프레임](../../output/development/recap-caption-layout-2026-11-14/delivery-encode.json), [검토범위](../../output/development/recap-caption-layout-2026-11-14/delivery-review.md). 손실압축, 원본과픽셀동일아님. 원본보존/제품미적용/iPad미검증.

2026-11-14 토끼전 전체 영상 탐색 후보: [명령·원본/후보 해시·권리 이력](../../output/assets/tokki-delivery-2026-11-14/provenance.json), [측정·용량 비교](../../output/development/video-delivery-policy-2026-11-14/candidate-review.md). 기존 파일 재인코딩이며 새 AI/Flow 생성 아님. v3 용량 증가로 미채택, v4 독립 검증 대기. 원본/제품/VTT 유지.

2026-11-14 기존 Flow 청년 그림 회수: [원본·표시 정보·프롬프트·참조 불확실성](../../output/development/media-completion-2026-11-14/recovered-writer/generation.json), [직접 관찰](../../output/development/media-completion-2026-11-14/recovered-writer/report.md). 기존 결과 다운로드이며 새 생성·채택·제품 적용 아님. 생성자·시각·권리·실제 청구 미확인.

2026-11-14 토끼전 v4 로컬 연결: [실제 Opus 최종 판정](../../output/development/video-delivery-policy-2026-11-14/opus-final-candidate-review/verdict.json)의 세 조건 검증 후 새 파일명으로 연결. [해시·원본 보존·자막 동일·적용 상태](../../output/development/video-delivery-policy-2026-11-14/application.json). 새 생성 아님, 원본과 권리 미확인 상태 유지. 공개 배포 미실행.

2026-11-14 왕자 첫 부탁 시제품: [재사용 자산·해시·표시 변경·배제 사유](../../output/development/immersion-reassessment-2026-11-14/first-request/implementation-evidence.json). 기존 왕자 시점 그림 하나의 CSS 표시 영역을 조정했으며 새 AI 생성·파일 편집 없음. 먼 창문 그림은 생성 이력상 제비 시점이므로 이번 왕자 화면 적용에서 제외. 상태 도식과 실제 새 칼자루 삽화를 구별. 기존 권리 미확인 정보 유지. 메인 브라우저 캡처는 자동 검사 증거이며 실제 Cursor/Opus 검수 아님.

2026-11-14 첫 부탁 Opus 지적 수정: [메인 실행 캡처·해시](../../output/development/immersion-reassessment-2026-11-14/first-request/opus-fixes/media-registration.json)를 등록했다. 기존 제비/도시 그림의 런타임 크롭과 창문 표지이며 새 삽화 생성·원본 편집이 아니다. F-C2 새 삽화는 미해결이고 실제 Cursor/Opus 재검수 전이다. 수정 전 failure.png는 진단용으로 보존한다.

2026-11-14 왕자 몰입 자산: GPT 내장 image_gen으로 7개 파일 생성/편집, 메인 미채택1개와 검수 후보6개를 구분했다. [프롬프트·원본·참조·해시](../../output/assets/prince-first-request-2026-11-14/generation.json), [자체 관찰·영상 대기 범위](../../output/development/prince-first-request-media-2026-11-14/report.md). 실제 합성 모델 ID 미반환, Flow 생성 결과가 아니며 제품 미연결/Opus 검수 전이다.

### 2026-11-14 행복한 왕자 Opus R1 후 재생성

실제 Opus는 청년 1장만 삽화 적합 판정. 메인이 GPT 내장 도구로 7장 추가 제작(현재 재검수 후보5/중간 실패2). 구판·실패도 보존. `output/assets/prince-first-request-2026-11-14/generation.json`에 정확한 생성/참조/해시를 기록. `output/development/prince-first-request-media-2026-11-14/revision-2/report.md`에 수정과 미확인점 기록. 새 이미지 제품 미적용, 영상 미생성.

### 2026-11-14 왕자 관찰 삽화 R3
- 실제 Opus R2 승인 window-v3와 R1 승인 writer-observation-v1 원본 PNG를 제품 scenes에 그대로 복사했다. 해시·프롬프트·참조와 판정은 `output/assets/prince-first-request-2026-11-14/generation.json` 및 overrides에 연결했다. 영상 승인이나 Phase 완료가 아니다.
- 창문 확대는 같은 파일의 CSS 표시 영역만 바꾼다. 새 시점 그림이나 원본 수정이 아니다. 청년 도움 이후/시력 상실 후에는 해당 관찰 삽화를 쓰지 않는다.
- ruby-before-v4, matchgirl-observation-v4는 GPT 내장 생성 후보이며 실제 합성 모델 ID는 도구에서 반환되지 않았다. R3 검수 전 제품 미적용. 원본·이전 탈락 이력 유지.
- revision-3/browser-check.mjs 및 PNG는 메인의 Chrome 헤드리스 검증 자료이며 실제 기기·학생 관찰·AI 이미지 생성물이 아니다.

### 2026-11-14 R4 국소 편집 후보
제비 축소 ruby-before-v5, 성냥 축소 matchgirl-observation-v5를 GPT 내장 image_gen으로 생성. 실제 합성 모델 ID 미반환, 프롬프트는 requests/*-v5.json, 원본/해시는 generation.json. Opus R4 전 미적용. R3 탈락판정과 원본 유지. 영상계획의 기존 끝그림쌍은 revision-4/video-jobs-before-r4.json에 보존하고 실행 jobs를 단일시작+승인영상끝프레임 방식으로 교체했다. 영상 생성은 아직 없음.

### 2026-11-14 관찰 무대 레이아웃 수정 검증
`output/development/prince-first-request-media-2026-11-14/layout-fix/` PNG는 메인 Playwright/Chrome 에뮬레이션 캡처다. 원본 삽화 파일 변경 없이 전체 비율을 유지하고 안내/버튼을 그림 밖으로 옮겼다. 실제 기기·학생 관찰 자료가 아니다.

### 2026-11-14 세 밤 줄거리 연결 검증
`output/development/immersion-reassessment-2026-11-14/prince-synopsis/`의 PNG는 메인 Chrome/Playwright 에뮬레이션 캡처. 신규 합성이미지/실기기사진/학생관찰 자료가 아니다. 8개줄거리모달조건과 기존5작품×3크기15경로 회귀 검사 기록을 분리했다.

- 2026-11-14 설정 겹침 후속: `output/development/prince-first-request-media-2026-11-14/layout-fix/clipping-{top,bottom}.png`는 메인의 Chrome 헤드리스 390×844/앱 글자 125% 로컬 검증 캡처다. 새 생성 삽화/실기기/Claude 검수 아님. 기존 채택 그림은 변경하지 않았다. 판정과 실행 코드는 같은 폴더 `clipping-followup.md`, `clipping-check.mjs`에 기록.

### 2026-11-14 외부 검수 중단 후 R4 로컬 적용
루비 before-v5와 성냥팔이 아이 observation-v5를 원본 PNG 그대로 복사했다. 메인 시각/브라우저 확인이며 Opus R4 승인 아님. 프롬프트·참조·원본/해시는 `output/assets/prince-first-request-2026-11-14/generation.json`, 적용 범위·한계·캡처는 `output/development/prince-first-request-media-2026-11-14/revision-4/application.md` 및 `application.json`. 영상은 아직 미생성, 공개 배포 미실행. 기존 생성/탈락 이력 보존.

### 2026-11-14 제비 출발 영상 2후보와 종료 그림
Flow Veo 3.1 Quality 720p/24fps 영상 2개 원본은 `output/assets/prince-first-request-2026-11-14/flow/`에 보존. 설정/프롬프트/해시는 `flow-production/attempt-1`, `attempt-2`의 generation.json. 메인 프레임 관찰로 두 후보 미채택, 음성 확인은 미실시. `gpt/ruby-away-v5.png`는 GPT 내장 국소 편집으로 만든 새 종료 후보. 실제 합성 모델 ID 미반환, 프롬프트/참조/원본은 해당 자산 묶음 generation.json 및 requests/ruby-away-v5.json. 제품 미적용.

## 2026-11-14 첫 부탁의 정지 그림 상태 적용

루비를 보낸 뒤/제비 귀환 그림을 로컬 제품에 연결했다. GPT 내장 생성 원본·프롬프트·참조·해시는 `output/assets/prince-first-request-2026-11-14/generation.json`에 보존한다. 실제 합성 모델 ID 및 별도 약관 권리 확인은 미확인이다. 외부 검수 없이 메인 자체 확인이며 Flow 영상 3편은 미채택, 추가 자동 생성 중단이다. [구현·검증 기록](../../output/development/prince-first-request-media-2026-11-14/still-state-application/implementation.md).


### 2026-11-14 작품별 BGM 비교 녹음 확보
공유마당 공개 플레이어 파일5개(CC BY4.0), Commons 원본 사티1개(CC0)를 원형 그대로 내려받았다. 출처·권리 링크·다운로드시각·해시·코덱은 `output/development/bgm-research-2026-11-14/recording-candidates/manifest.json`. 설문 다운로드 원본과 공개 재생 파일을 구별했다. 직접 청음·최종 채택·제품 교체 없음. 원본 디코드/음량 계측은 technical-results.json이며 청음 판정이 아니다.

### 2026-11-15 홍길동전 H06 편집 구간 선택
사용자 생성 왕좌 영상 앞36프레임을4초로 늘려 대치6초와 연결했다. 전체 원본의 기둥 변형 판정은 유지하고 선택 구간만 사용. 새 생성 없음, 원본/음원 보존, 출력 무음. 크롭·편집 명령·해시·시각/디코드/브라우저 범위: [edit.json](../../output/development/honggildong-video-edit-2026-11-15/edit.json). 최종 조립용10초 컷이며 전체 복습영상/제품 연결/배포 아님.

### 2026-11-15 BGM 비교 녹음4개 추가
공유마당 구아리랑 피아노, Kevin MacLeod 사티/바흐2개, Marcelo Fernandez 미뉴에트1개를 공개 원출처 링크로 다운로드했다. 원본 편집 없음. [다운로드·권리·해시](../../output/development/bgm-research-2026-11-14/recording-expansion-2026-11-15/manifest.json), [직접 열람·실패·한계](../../output/development/bgm-research-2026-11-14/recording-expansion-2026-11-15/README.md), [디코드 계측](../../output/development/bgm-research-2026-11-14/recording-expansion-2026-11-15/technical-results.json). 청음·채택·제품 반영 아님.

### 2026-11-15 BGM 비교 음량 준비
확보 원본10개에서 첫60초만 발췌하여 일정 게인과 짧은 경계 페이드를 적용한 비교 MP3를 만들었다. 원본 보존, 새 녹음/AI 생성 아님. 원출처·라이선스·변경 내역·해시·전체 디코드 결과는 `output/development/bgm-research-2026-11-14/audition-2026-11-15/manifest.json`, 표시 크레딧은 `output/assets/bgm-audition-2026-11-15/credits.md`. 직접 청음·제품 반영·최종 선정 미실시.

### 2026-11-15 H07 노년 길동·계승 시작 그림
Google Flow Nano Banana Pro UI로 Terra가2장 생성·다운로드. 원본1376×768과 메인 컷편집1280×720 각2장 보존. 실제 내부 모델 ID·세부 권리·실청구 미확인. `output/development/recap-keyframes-2026-11-13/terra-h07-recovery-2026-11-15/continued/generation.json` 및 `main-selection.json`에 프롬프트·참조·해시·크롭·선정/가림 한계를 연결. 메인의 시작 그림 적합성 확인이며 외부 검수·영상 완성·제품 배포 아님.

### 2026-11-15 H07 최고 품질 영상 원본과 부분 편집
Flow Veo3.1 Quality로2원본 회수. 메인은 H07a 앞128프레임을 로고 가장자리 컷편집·무음 출력, H07b는 확대/자세변화로 미채택. 원본·AAC·실패증거 보존. 프롬프트/참조/표시비용/모델/해시는 h07-video-production-2026-11-15/generation.json, 편집과 판정은 h07-main-edit-2026-11-15/selection-and-edit.json. 실제 청음·외부 검수·제품 반영 없음.

2026-11-15 H07b v2/H01 Flow 영상2개 회수: [생성 설정·프롬프트·입출력 해시](../../output/development/recap-keyframes-2026-11-13/h01-h02-h07b-production-2026-11-15/generation.json), [메인2fps 검토](../../output/development/recap-keyframes-2026-11-13/h01-h07b-main-review-2026-11-15/review.json). H07b 기둥 이동 미채택, H01 상세 움직임 확인 보류. H02 크레딧 제한 뒤 결과 미확인. 충전·제한우회·제품적용 없음.

2026-11-15 H02 기존 제출 결과 원본 회수(추가 생성0), [선택 구간·편집·증거](../../output/development/recap-keyframes-2026-11-13/h01-h07b-main-review-2026-11-15/H02-edit.json). 초반 걸음 제외,118원본프레임을240출력프레임/10초로 편집. 원본AAC보존·편집본무음. 크롭/배속이력 보존,제품미적용.

## 2026-11-15 작품별 배경 음악

사용자 승인에 따라 기존 확보 녹음 5곡을 음량/페이드 조정해 적용했다. [원본·라이선스·가공 명령·배포본 해시](../../output/development/bgm-application-2026-11-15/manifest.json), [사용 범위·검증 한계](../../output/development/bgm-application-2026-11-15/README.md). 원본과 이전 다운로드/권리 기록 보존, 실제 청취/공개 배포 미실행.

### 2026-11-15 랜딩 Helios와 효과음 후보
Scott Buckley Helios(CC BY4.0) 원본을 랜딩에 무편집 적용. StarNinjas 책장 녹음10개(CC0)는 조사 후보로 확보했고 제품 미적용. Kenney는 페이지 권리만 확인, 다운로드403. [출처·해시·열람 한계](../../output/development/landing-sound-design-2026-11-15/manifest.json). 직접 청음 없음.

### 2026-11-15 효과음4개 로컬 적용
StarNinjas 책장 녹음3개와 Kenney Interface 클릭1개(CC0)를 게인 조절·MP3 변환. Kenney는 커밋 고정 공개 GitHub 재배포본·동봉 LICENSE 확보, 공식 서버 직접 다운로드 아님. [출처·원본·가공·해시](../../output/development/sound-effects-2026-11-15/manifest.json). browser/ PNG는 Chrome 에뮬레이션 검증 캡처이며 실기기·AI 생성·청음 자료 아님.

## 2026-11-15 제비 전달 행동의 기존 삽화 재사용

`prince-writer-observation-v1.png`를 새 제비 혼자 하기 판본의 다락방 삽화로 연결했다. 이미지 바이트·기존 생성 원본·권리 이력은 변경하지 않았다. [사용 위치·해시·시각 한계](../../output/development/role-learning-priorities-2026-11-15/p2-media-reuse.json)를 기록한다. 새 이미지 제작·검수 완료로 표시하지 않는다.

### 2026-11-16 책 펼침 효과음 보강
StarNinjas CC0 책장 녹음 3개를 겹쳐 `book-riffle.mp3`로 편집했다. 표지 펼침 580ms 뒤 첫 종이, 내부 지면 660~790ms에 후속 종이 소리를 맞췄다. 기존 원본과 소리 설정을 보존했다. [가공 명령·입출력 해시·권리](../../output/development/book-opening-crawl-2026-11-16/audio-manifest.json). 실물 기기 청음은 하지 않았다.

2026-11-16 마디아 지정 영상 연구: [출처·원본·프레임·로컬 전사·검증 캡처](../../output/development/madia-ui-research-2026-11-16/media-registration.json). 영상과 음성·프레임은 연구 참조 전용이며 본편 자산으로 배포하지 않았다. 공식 자막 요청429 실패와 로컬 자동 전사를 구분한다.

## 2026-11-16 선택 결과 Flow 이미지 후보

ego lite로 Google Flow Nano Banana Pro UI를 조작하여 원본 20장을 다운로드했다. 참조 선택 오류·흉상 구도로 5장을 제외하고 15개 장면 후보를 남겼다. 목표 20개 장면 중 5개는 사용량 한도로 미완료다. 원본·프롬프트·의도한 참조와 확인된 실제 참조·재생성·한도 메시지는 [제작 기록](../../output/assets/branch-flow-2026-11-16/README.md)과 production.json에 보존한다. 일부 원본의 모서리 표시는 편집하지 않았고 제품에는 적용하지 않았다. 내부 모델 ID·세부 배포 권리·실청구는 미확인이다. 교사 내부 화면 검증 PNG도 검증 자료로 구분해 기록했다.

2026-11-16 교사 공간 기능 정리: `output/development/teacher-tools-only-2026-11-16/`의 PNG는 로컬 Chrome 화면 크기 모의 검증 캡처다. 기존 자산을 표시한 검증 자료이며 새 이미지 생성·외부 제품 화면·학생 관찰이 아니다. [검증 범위](../../output/development/teacher-tools-only-2026-11-16/verification.json).

2026-11-16 교사 전·중·후 분류: `output/development/teacher-lifecycle-2026-11-16/` PNG는 로컬 Chrome 화면 크기 모의 검증과 기존 프로그램 자산 표시 캡처다. 새 생성 삽화·외부 서비스 실행·실기기·학생 관찰 자료가 아니다. [검증 범위](../../output/development/teacher-lifecycle-2026-11-16/verification.json).

2026-11-16 교사 중앙 모달: `output/development/teacher-modal-frame-2026-11-16/` PNG는 기존 프로그램의 로컬 Chrome 검증·실패 증거다. 생성 이미지·외부 제품 실행·학생 관찰이 아니다. [검증 범위](../../output/development/teacher-modal-frame-2026-11-16/verification.json).

2026-11-16 교사 모달 계층: `output/development/teacher-modal-hierarchy-2026-11-16/` reference PNG는 ego lite로 직접 확인한 역사전쟁 공개 UI의 참고 캡처이며 자산·코드를 복제하지 않았다. panel/entry/ensemble/ego PNG는 로컬 프로그램 검증이다. 별도 이미지 GPT 탭의 한도 실패 PNG도 새 생성물과 구분하여 등록했다. [범위](../../output/development/teacher-modal-hierarchy-2026-11-16/verification.json).

2026-11-16 체험 본문 확장판: [합성 QA 화면·도구·SHA256](../../output/development/story-prose-expansion-2026-11-16/media-registration.json). 원작 읽기·태블릿·판본 전환 검사 캡처이며 새 삽화·영상·음악 제작이나 앱 자산 교체가 아니다.

2026-11-16 본문 확장 후 장면 연결: [원본·프롬프트·참조·채택21장·재사용14장·안전한 컷편집10장과 해시](../../output/assets/branch-scene-adoption-2026-11-16/provenance.json). 별도 GPT 탭의 실제 Google Flow 생성이며 내부 합성 모델ID와 권리 미확인을 구분했다. 원본31장·실패/제외 보존. [합성 QA 캡처 이력](../../output/development/ensemble-scene-art-2026-11-16/media-registration.json). 메인 자체 확인이며 외부 검수·학생 효과 검증 아님.

## 2026-11-17 인물 초상 8종·자라 출발 장면 재생성

평가보고서(2026-11-17)가 지적한 저작권 증빙 문제에 대응했다. 개별 실행 기록이 없던 인물 초상 8종(rabbit·turtle·king·minister·gildong·father·mother·brother.jpg)과 Antigravity로 만든 `tokki-turtle-departs-v2.webp`를 다시 생성했다. Claude Code가 ego lite 브라우저로 사용자의 Google Flow 로그인 세션을 조작했다. 모델은 화면에 표시된 Nano Banana Pro이며, 내부 모델 ID는 확인하지 못했다. 기존 그림은 참조 이미지로 넣지 않고 글 프롬프트만 썼다. 각 그림마다 후보 2장 중 1장을 Claude Code가 직접 골랐다. 별도 Claude 검수와 두 모델 익명 비교는 하지 않았다. 배포 파일 이름은 그대로 두었다.

- [프롬프트·Flow 프로젝트·미디어 ID·선정 이유·해시](../../output/assets/flow-regen-2026-11-17/provenance.json)
- 후보 원본: `output/assets/flow-regen-2026-11-17/candidates/`
- 선정본: `output/assets/flow-regen-2026-11-17/selected/`
- 교체 전 배포본: `output/assets/flow-regen-2026-11-17/replaced/`
- 약관 확인: Google 서비스 약관(2026-07-30 발효)의 "Google은 해당 콘텐츠에 대해 소유권을 주장하지 않습니다." 조항. 확인일은 2026-11-17이다. 약관 PDF 사본은 아직 보관하지 않았다.


2026-11-17 행복한 왕자 행동 영상: Google Flow의 UI 모델 Veo 3.1 - Fast로 약 8초 사파이어 전달 시안 한 편을 생성했다. [실제 입력·참조 해시·원본·확인 한계](../../output/assets/prince-action-video-2026-11-17/production.json)를 보존한다. 프레임 검토만 했고 앱에는 연결하지 않았다. 원문과 다른 창 진입·램프 불빛 및 오디오 미청취를 기록했다. 두 모델 비교나 Claude 검수를 수행했다고 표시하지 않는다.

2026-11-19 출처 화면·미디어 채택: [초상 8장·삽화 1장·제비 질문 영상과 파생본 해시](../../output/development/media-credits-release-2026-11-19/media-release.json). 원본과 미채택 후보는 제작 기록에 보존했다. 제비 질문 영상의 Flow 화면 모델은 Veo 3.1 - Lite이고 합성 모델 API ID는 미확인이다.

2026-11-22 〈행복한 왕자〉 제비의 반응 영상 세 편을 Higgsfield Kling 4.0으로 생성했다. 루비 부탁 수락과 거절은 시선 방향이 달라 두 반응을 구분할 수 있다. 사파이어 편은 제비의 출발만 보이고 목적지가 드러나지 않아 전달 장면으로는 보류했다. 세 파일 모두 생성된 소리가 포함된 원본이다. [프롬프트·참조·원본 해시](../../output/assets/higgsfield-reactions-2026-11-22/production-round2.json) · [장면별 검토 기록](../../output/assets/higgsfield-reactions-2026-11-22/status-round2.md)

루비 부탁 수락·거절 두 편을 무음 영상으로 편집해 왕자가 제비의 응답을 듣는 장면에 연결했다. 각 영상의 첫 프레임을 표지로 쓰고 한국어 행동 자막을 붙였다. [원본·편집 방법·앱 파일 해시](prince-ruby-reactions-20261122.json)

2026-11-22 사파이어를 문 제비가 다락 지붕에 닿는 새 컷을 생성했다. 푸른 돌과 착지점을 확인해 첫 4초를 무음으로 편집했다. 이전 후보는 보존했다. [시작 프레임·영상 원본·편집 이력](prince-roof-reaction-20261122.json)

2026-11-22 제비가 루비를 입에 물고 떠나는 부분을 2초 무음 영상으로 편집했다. 루비를 맡겠다고 대답한 뒤 실제로 출발을 선택한 때 왕자 화면에 재생한다. [원본·편집 구간·앱 파일 해시](prince-ruby-departure-20261122.json)

2026-11-22 왕자가 처음 또는 다시 루비 전달을 부탁할 때 제비가 올려다본 동상과 칼자루의 붉은 보석을 담았다. 약 5초 무음이며 원본의 3:2 구도를 유지했다. [제작 입력·원본·앱 파일 해시](prince-ruby-request-20261122.json)

2026-11-22 왕자가 남은 한쪽 눈의 사파이어를 부탁하는 장면을 추가했다. 제비의 선택 전에 동상의 얼굴과 남은 보석을 보여주는 약 5초 무음 영상이다. [생성 입력·원본·편집본 해시](prince-last-sapphire-request-20261122.json)

2026-11-22 왕자의 금박 첫 영상은 얇은 금박을 구분하기 어렵고 후반에 금빛이 흐려져 채택을 보류했다. [두 생성 원본·프롬프트·판단 근거](prince-gold-leaf-review-20261122.json)

금박 부탁 두 번째 영상은 달밤의 왕자와 제비가 함께 보이는 구도에서 금빛 어깨로 다가간다. 제비 역할이 부탁을 받는 세 선택에 약 5초 무음 영상과 한국어 자막을 연결했다. [재제작·편집 이력](prince-gold-leaf-review-20261122.json)

2026-11-22 왕자가 루비를 부탁하지 않은 분기에서 제비가 돌턱을 떠나는 영상이 결말에 들어갈 때 왕자 화면에 재생된다. [제작 증거·편집본 해시](prince-unasked-departure-20261122.json)

2026-11-22 같은 분기에서 제비가 쉬기를 선택하면, 돌턱에서 몸을 낮추고 날개를 접은 모습이 왕자 화면에 재생된다. [제작 입력·편집본 해시](prince-unasked-rest-20261122.json)

2026-11-22 첫 사파이어 부탁과 설명 뒤의 재요청에서 두 눈에 푸른 보석이 박힌 왕자 동상을 보여 준다. [시작 프레임의 자른 범위·제작 기록·편집본 해시](prince-first-sapphire-request-20261122.json)

2026-11-23 나눔명조 Regular·Bold와 가변 함렛의 기존 글꼴을 WOFF2로 포장했다. 원본과 OFL 고지문을 함께 보존하고, 글자 범위와 가변 축을 유지했다. [변환 도구·표 대조·원본 및 편집본 해시](korean-reading-woff2-20261123.json)

2026-11-23 랜딩의 [세로 삽화](landing-portrait-webp-20261123.json)와 [가로 포스터](landing-landscape-webp-20261123.json), [행복한 왕자 삽화 여섯 장](prince-still-webp-20261123.json)의 원해상도 WebP를 연결했다. [토끼전 복습 영상](tokki-recap-compression-20261123.json)과 [왕자 반응 영상](reaction-compression-20261123.json)의 압축 기록에 원본·편집본 해시, 용량, 화질 비교를 남겼다.

### 2026-11-26 랜딩 BGM 재검토 후보
공유마당 국악 편곡 4곡(한국저작권위원회, CC BY)과 Scott Buckley 4곡(CC BY 4.0)을 공식 페이지에서 원본 그대로 내려받았다. 편집하지 않았고 제품에도 적용하지 않았다. [출처·권리·해시](../../output/development/bgm-landing-review-2026-11-26/manifest.json), [화면 확인·음량 측정·한계](../../output/development/bgm-landing-review-2026-11-26/README.md). 직접 듣지 않았다. screens/ PNG는 기존 앱 화면을 로컬 Chrome으로 찍은 캡처다.

2026-11-29 랜딩 가로 영상 반복 편집은 [프레임 연결·인코딩 설정·벤치마크·해시](landing-loop-20261129.json)에 기록했다. 가로 영상과 세로 움직임을 로컬 시안으로 연결했다.

2026-11-29 랜딩 v3는 기존 영상에서 물결과 안개 영역을 합성했다. [마스크 좌표, 인코딩과 파일 해시](landing-motion-stabilized-20261129.json)

2026-11-29 Kling 랜딩 가로 영상 후보: Kling AI MCP `image_to_video`의 `kling-video-v4_0`으로 원본 랜딩 그림을 시작과 끝 프레임에 넣어 10초 1편을 생성했다(생성 ID `Ad9FayjfTQRedJG1MXK8d3WyQd4ogae3jUePqM2jqffgiv3hTGNk-XB9UvbSXG864LdExFka`). 1080p는 크레딧 부족으로 거절됐고 720p로 생성했다(100크레딧 사용, 결제 없음). 반환본에 소리 있는 오디오 트랙이 있다. [모델·설정·프롬프트·해시](../../output/development/landing-kling-2026-11-29/generation.json), [꽃잎과 반복 경계 확인 범위](../../output/development/landing-kling-2026-11-29/review.md). 워터마크 없는 판과 있는 판을 원본 그대로 보존했다. 미채택 후보이며 앱과 랜딩에 연결하지 않았다.

2026-11-29 Kling 랜딩 후보를 비교하기 위해 영상 스트림을 그대로 복사하고 오디오만 제외한 사본을 만들었다. 두 영상 스트림의 SHA-256이 같다. [변환 명령과 파일별 해시](../../output/development/landing-kling-2026-11-29/silent-preview.json)

2026-11-29 Kling 랜딩 후보에서 배 위 인물의 모자와 상체에 작은 움직임을 추가했다. 기존 무음 영상의 로컬 파생본이다. [편집 범위와 해시](../../output/development/landing-kling-2026-11-29/boat-motion.json)

2026-11-29 기존 Kling 무음 후보를 가로 랜딩에 로컬 적용했다. 배 위 인물 움직임을 추가하기 전 파일을 사용했다. [배포용 인코딩·첫 프레임 포스터와 파일 해시](../../output/development/landing-kling-2026-11-29/landing-integration.json)


### 2026-11-29 랜딩·책장 BGM 교체 적용

사용자 청음 및 확정 지시("Amberlight — Scott Buckley 이걸 랜딩으로 가고 나머지는 네 추천대로")에 따라 랜딩 전용 BGM을 `web/dist/assets/music/amberlight.mp3`(Scott Buckley, CC BY 4.0, 원본 무편집 복사, SHA256 `3cce8ecd622a870c833b3688658b10f8ebab4f621e7953b57f6d69e6e4bcf023`)로, 책장·공통 BGM을 `web/dist/assets/music/bookshelf-flower-song.mp3`(74. Blumenlied (Flower Song)_ 꽃노래_국악, 한국저작권위원회, CC BY 4.0, `-12.1dB` 고정 게인·`-24.5 LUFS` 측정·시작 0.75초/끝 1.5초 페이드·MP3 128kbps 재인코딩, SHA256 `37fbe42f5d1a867f7771dfda706c0f74c5f241298b4da180201a062920ba1e50`)로 교체했다. 기존 원본(`output/development/bgm-landing-review-2026-11-26/candidates/`), 이전 배포 음원(`helios.mp3`, `solstice.mp3`, `growing-up.mp3`), 다섯 작품별 BGM 및 효과음 5종은 보존했다. 출처·라이선스·변경 내역은 `web/dist/music-registry.js` 및 저작권·출처 화면에 반영했다.

### 2026-11-29 전체 이야기 삽화

OpenAI 내장 이미지 생성에 앱에서 사용 중인 수채화와 먹선 그림을 입력해 새 삽화 6컷을 만들었다. 생성 원본 PNG는 `output/assets/full-story-illustrations-2026-11-29/`에 보존했다. 앱은 크롭 없이 1080×720으로 인코딩한 WebP를 쓴다. [프롬프트·참조·해시·약관 확인 범위](full-story-illustrations-20261129.json) [작품별 배치와 브라우저 확인](../../docs/development/다섯-작품-전체-이야기-2026-11-29.md)

Claude Opus 5.5 검수의 율도국 입성과 행복한 왕자 결말 지적을 반영해 두 컷을 보정했다. 첫 생성본과 앱용 WebP를 보관하고 새 WebP 두 장을 별도 `v2` 경로에 연결했다. [v2 프롬프트·원본·해시](full-story-illustrations-20261129.json) [검수 원문](../../output/development/full-story-illustrations-2026-11-29/review/claude/report.md)


2026-11-29 행복한 왕자 관찰 삽화. GPT 내장 이미지 생성으로 작가, 성냥을 팔던 소녀, 빵을 얻은 아이들의 컷을 만들었다. 기존 판본의 대목에 맞춰 제비만 관찰할 수 있는 세 지점에 연결하고, PNG 원본과 해상도별 WebP를 보관했다. [생성 및 변환 기록](../../output/assets/prince-observations-2026-11-29/generation.json) · [브라우저 확인](../../output/assets/prince-observations-2026-11-29/browser.json)

2026-11-29 성냥을 팔던 소녀 관찰 영상. 기존 삽화를 시작 프레임으로 Google Flow Veo 3.1 Lite의 720p 출력 한 편을 10크레딧으로 생성했다. 원본을 보존하고 무음 파생본을 제비 시점 삽화 확대 창에 선택 재생으로 연결했다. [Flow 프롬프트, 크레딧, 해시](../../output/assets/prince-observations-2026-11-29/flow-video.json) · [앱 재생 확인](../../output/assets/prince-observations-2026-11-29/flow-browser.json)

2026-11-30 다섯 작품 전체 이야기 삽화와 영상. GPT 내장 image_gen의 이미지 18장을 제작하고, Google Flow Veo 3.1 Lite의 720p 영상 5편을 선정했다. 생성 원본과 미채택 Flow 출력, 시작 프레임, 별도 무음 파생본의 해시를 보존했다. [제작·참조·크레딧 이력](../../output/assets/expanded-media-2026-11-29/production.json) · [작품별 적용과 브라우저 검증](../../docs/development/다섯-작품-삽화와-장면영상-2026-11-30.md)

### 2026-11-30 체험 전 펼침면 종이 질감

OpenAI 내장 `image_gen.imagegen`에서 빈 섬유 종이 이미지를 한 장 생성했다. 참조 이미지를 도구에 넣지 않았다. 생성 PNG 원본을 보관하고 WebP로 인코딩해 다섯 작품의 체험 전 원작 읽기에 적용했다. 정확한 모델 ID는 도구 응답에서 확인되지 않았다. [프롬프트·원본·배포본 해시](../../output/assets/opening-paper-2026-11-30/provenance.json).

## 2026-12-01 웹 배포 에셋 정리

이전 복습 영상·배경·음악과 WebP·WOFF2로 제공하는 원본 17개를 배포 폴더 밖에 보관했다. 현재 재생하는 영상과 음악, 이미지와 글꼴은 기존 배포 파일을 사용한다. [이동 경로와 SHA-256](retired-web-media-2026-12-01.json)

2026-12-06 홍길동전 감영 창고의 기존 Google Flow 복습 영상 원화를 가로 1216픽셀, 640픽셀의 WebP로 변환해 길동 시점에 연결했다. [원본과 배포본의 해시, 프롬프트, 참조 그림, 자른 범위](ensemble-storehouse-reuse-20261206.json) · [다섯 작품 적용 내역](../../docs/development/확장-장면-삽화-2026-12-06.md)

2026-12-06 다섯 작품의 선택 뒤 장면 삽화. Google Flow에서 기존 등장인물과 장소를 참조해 24장을 생성하고 22장을 채택했다. 원본과 미채택 후보를 보관했으며 책 지면용 WebP와 작은 화면용 WebP를 만들었다. [선정·프롬프트·크롭·해시](ensemble-turn-flow-20261206.json) · [작품별 그림과 실행 결과](../../docs/development/확장-장면-삽화-2026-12-06.md)

### 2026-12-10 현재 장면과 삽화 연결

만년 샤쓰 운동장의 선생님, 토끼전 용궁의 용왕, 벌거벗은 임금님의 빈 베틀을 기존 원화에서 다시 골랐다. 베틀 그림의 640픽셀 축소본을 추가했다. [사용 원화·축소 설정·해시·Flow 생성 시도](scene-continuity-20261210.json)

같은 날 Google Flow의 Nano Banana 2.1로 만년 샤쓰의 선생님 세 장과 벌거벗은 임금님의 직공 두 장을 새로 그렸다. 창남의 자리에서 선생님을 마주하는 그림과 신하가 빈 베틀을 살피는 그림을 채택했다. 생성 원본 다섯 장을 보관했고 웹에서는 가장자리를 다듬은 WebP와 가로 640픽셀 축소본을 쓴다. [입력 원화, 영어 프롬프트, 원본과 배포용 파일의 해시](scene-flow-20261210.json)

## 2026-12-14 다섯 작품에서 선택에 따라 달라지는 장면

[그림을 고른 이유와 보류된 작업](../../docs/development/선택과-반응-2026-12-14/삽화-검수.md)과 [선택 뒤에 이어지는 영상](../../docs/development/선택과-반응-2026-12-14/영상-연출.md)을 함께 기록했다. 웹의 새 판본에서 사용할 그림 16장과 무음 영상 20편이다.

- [Google Flow 작업 내역](choice-scenes-20261214.json)에 Nano Banana 3로 생성한 원본 20장, 채택한 10장, 작업별 참조 파일과 프롬프트, 잘라 낸 범위와 파생본 해시를 남겼다. 아버지가 집안 법도를 말하는 장면에서 한도 안내가 나왔다. 이 요청과 이후 네 후보는 생성 파일이 없다.
- [영상에서 고른 그림 3장](choice-frames-20261214.json)과 [기존 어머니 방과 결말의 원화 3장](choice-family-20261214.json)을 기록했다. 원화 및 구판의 사용본은 유지한다. 이번 작업에 사용한 정지 그림은 크기 두 가지씩 보관한다.
- [반응 영상 20편](choice-clips-20261214.json)은 프로젝트에 보관한 영상에서 선택한 구간과 원본 및 사용본 해시, FFmpeg 설정을 기록했다. 외부 유튜브 자료는 연출을 비교할 때만 열람했다.
- 재현 도구는 [영상](../../tools/prepare_choice_clips.mjs)과 [삽화와 출처 정보](../../tools/prepare_choice_art.mjs)로 나눴다. 원본 보관 환경에서 실행해야 한다. 확인되지 않은 권리 항목을 추정으로 채우지 않았다.

## 2026년 12월 14일 웹 v18의 선택 뒤 동작

- [반응 영상 여덟 편](choice-echoes-20261214.json)은 프로젝트에 보관한 원본에서 따로 편집한 무음 구간이다. 토끼전 세 편, 홍길동전 두 편, 행복한 왕자와 만년 샤쓰, 벌거벗은 임금님 각 한 편이며 사용본은 합계 2,530,930바이트다.
- 원본을 보관한 프로젝트에서 `node tools/prepare_choice_clips.mjs --v18`로 구간을 다시 만들 수 있다. 기존 원본과 구판 사용본을 그대로 두고 별도 파일명으로 저장한다. 원본 출처와 모델 정보는 기존 기록을 따른다.
- 영상 사용 조건과 화면 검사는 [선택의 여파 검증](../../docs/development/선택의-여파-2026-12-14/검증결과.md)에 남긴다. 이번에 새로 생성한 영상은 없다. 구글 Flow의 앞선 한도 안내 이후 생성을 재시도하지 않았다.
