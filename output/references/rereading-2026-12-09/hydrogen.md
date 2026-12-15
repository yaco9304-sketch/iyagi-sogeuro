# 초등 6학년 문학 재독 설계 참고 공식 사례 조사

- 조사 일시: 2026-12-09
- 조사 범위: 공식 웹페이지·프레스킷·공식 FAQ 직접 열람(저장소 편집 없음, 학생 효과 추정 없음)

---

## 1. 갈림길 지도에서 발견한 경로만 공개 — Beacon Pines

- **자료 이름**: Beacon Pines (공식 프레스킷 및 배급사 소개 페이지)
- **운영자**: Hiding Spot Games(개발) · Fellow Traveller(배급)
- **공식 URL**:
  - [Beacon Pines Press Kit](https://www.fellowtravellerpresskit.com/beacon-pines)
  - [Fellow Traveller — Beacon Pines](https://www.fellowtraveller.games/games/beacon-pines/)
- **실제 열람한 범위**:
  - 프레스킷의 `Fact sheet`, `Description`, `Key Features`(`Uncover The Truth`, `Rewrite Past Events By Using Charms`, `Discover Different Story Paths`), `About the Developer` 및 배급사 페이지의 `Key info / Introducing Beacon Pines` 본문.
  - 실제 게임 실행 및 인게임 스크린샷 내부 UI 세부 조작은 확인하지 않았음.
- **확인한 핵심 구조**:
  - 플레이어가 책의 독자(`reader`)이자 주인공(`Luka`) 역할을 겸하며, 이야기 전환점(`turning points`)의 빈칸에 단어가 새겨진 부적(`charms`)을 끼워 넣어 전개를 바꾼다.
  - **The Chronicle**이라는 상호작용 이야기 나무가 **플레이어의 선택에 따라 가지가 뻗고 자라나며(`branches and grows along with your choices`)**, 한 분기에서 얻은 단서(부적)를 가지고 다른 분기의 전환점으로 되돌아가 새로운 경로를 탐색하게 한다.
- **어디에 적용할지**:
  - 우리 프로그램의 **재독·다시 해 보기 화면**(`web/src/experience/EndingBook.tsx`의 이전 시도 비교 `previous`·경로 회고 흐름 및 `docs/planning/문학체험-게임요소-설계안.md` 4절 ‘중요한 지점으로 돌아가 다른 방법을 시도’ 설계).
  - 작품 전체 분기도를 미리 보여 주어 정답 찾기나 스포일러를 만들지 않고, **학생이 실제로 밟은 장면과 선택만 책 속 갈림길 지도로 자라나게(발견한 경로만 공개)** 표시한다. 앞선 시도에서 들은 말이나 그림 속 단서를 바탕으로 이전 전환점으로 돌아가 다른 행동을 시험하고 원작 대목과 비교하는 재독 입구에 적용한다.
- **한계**:
  - 공식 텍스트에는 “선택에 따라 자라는 이야기 나무” 구조만 명시되어 있어, 미발견 분기가 완전히 숨겨지는지 혹은 물음표·자물쇠 등으로 예고되는지 같은 세부 UI 표현은 실행 확인 없이는 단정할 수 없다.
  - 상업 게임처럼 모든 가지를 다 채우는 수집 완료 목표로 흐르기 쉬우므로, 우리 수업에서는 수집률·보상 대신 “다른 선택을 통해 인물의 처지와 원작 차이를 짚는 재독”으로 범위를 제한해야 한다.
  - 열람한 공식 페이지에는 연령 등급이나 한국어 지원 여부가 명시되어 있지 않았다.

---

## 2. 관점 재플레이 — 428: Shibuya Scramble

- **자료 이름**: 428: Shibuya Scramble (공식 제품 웹페이지 및 Steam 공식 상점 페이지)
- **운영자**: Spike Chunsoft Co., Ltd. / Spike Chunsoft, Inc.
- **공식 URL**:
  - [428: Shibuya Scramble 공식 페이지](https://www.spike-chunsoft.com/428/)
  - [428: Shibuya Scramble on Steam](https://store.steampowered.com/app/648580/428_Shibuya_Scramble/)
- **실제 열람한 범위**:
  - 공식 페이지의 `Story`, `Cast & Characters`(인물 카드 6건; 중 `Jack` 항목은 템플릿 더미 텍스트 상태), `System`(`Time Chart`, `Time Block`, `Decisions`), `Info`(`PLATFORMS`, `RATINGS: Teen`, `GENRE`, `PLAYER(S): 1`) 및 Steam 공식 상점 페이지의 `About This Game`(`Real Actors and Locations`, `Tangled Fates`, `Easter Egg Hunt`)과 `Mature Content Description`.
  - 공식 페이지 `Tips`와 `???` 항목은 로렘 입숨 더미 텍스트로 비어 있음을 확인했고, 실제 게임 실행은 하지 않았음.
- **확인한 핵심 구조**:
  - 1시간 단위 구간(`Time Block`) 동안 5명의 서로 다른 주인공 이야기가 병렬로 진행되며, **`Time Chart`(`JUMP` 시스템)**를 써서 인물 시점 사이를 자유롭게 오간다.
  - 한 인물의 사소한 선택이 다른 인물의 시간선과 상황에 예기치 않은 결과를 일으키므로, 막힌 시점에서 다른 인물의 이전 시점으로 이동해 선택을 바꾸며 사건의 연결을 푼다.
- **어디에 적용할지**:
  - 우리 프로그램의 **공동 주인공·다중 역할 관점 재플레이 및 쌍/모둠 비교 화면**(`web/src/experience/SharedFork.tsx`, `web/src/experience/Ending.tsx`, `docs/planning/문학체험-게임요소-설계안.md` 10–11절의 인물 간 전언·자리 선택 장면 — 토끼전의 토끼/자라, 홍길동전의 길동/아버지, 행복한 왕자의 왕자/제비 등).
  - 한 인물로 먼저 읽고 체험한 뒤 **같은 장면 시간축 위에서 다른 인물의 시점으로 재플레이**하여, 앞서 A가 한 말·행동이 B의 화면에서 어떤 정보 범위와 반응 차이로 나타났는지 확인하고 원작 시점과 대조하는 활동에 적용한다.
- **한계**:
  - 공식 `Info`에는 `Teen`으로 표기되어 있으나 Steam 공식 `Mature Content Description`에 `Frequent Violence or Gore, General Mature Content` 경고가 명시되어 있어 원작 게임 자체는 초등 6학년 수업 자료로 직접 제시할 수 없다.
  - 5인의 시간 블록을 맞춰 다음 시간을 여는 **퍼즐형 정답 맞추기** 구조이며 50개 이상 엔딩과 오답 배드엔딩 탐색을 장려한다. 우리 원칙(“원작을 정답으로 다루지 않음”, “조기 종료 없이 마지막 장면까지 이어짐”)에 맞게, 퍼즐 해금이 아니라 **같은 사건을 다른 인물의 제한된 정보와 처지에서 다시 겪는 관점 전환 구조**만 선별 차용해야 한다.

---

## 3. 구절 메모 수첩 및 협동 발견 — NowComment

- **자료 이름**: NowComment 공식 FAQ 및 Help
- **운영자**: Paul Allison (NowComment)
- **공식 URL**:
  - [NowComment FAQ](https://nowcomment.com/faq)
  - [NowComment Help](https://nowcomment.com/help)
- **실제 열람한 범위**:
  - `https://nowcomment.com/` 첫 화면(개요·`Key Features`), `https://nowcomment.com/help` 도움말 목록(`Four Views of a Document`, `Highlighting Documents`, `Creating Groups`, `Managed Users` 등), `https://nowcomment.com/faq` 전문(`The Basics`, `Reading and Adding Comments`, `NowComment Compared to Other Tools`, `Common "How-to Questions"`, `Quickstart: Commenting and Sharing`).
  - 로그인 및 실제 문서 업로드·댓글 작성 화면은 실행하지 않았음.
- **확인한 핵심 구조**:
  - **구절 단위 메모와 한 줄 요약**: 문단 끝 네모 말풍선(`paragraph balloons`)과 문장 끝 말풍선(`sentence balloons`)으로 본문 구절에 메모·대화를 매달고 말풍선 안 숫자로 메모 개수를 보여 준다. 말풍선을 누르면 해당 구절과 대화 카드가 함께 강조·스크롤된다. 모든 메모에 **한 줄 요약(`Summary of Comment`)**을 필수 입력하게 해 긴 글을 훑어볼 때 정보 과부하를 줄이고, 핵심 구절을 따옴표로 앞에 달아 구절 메모로 쓰는 방법을 안내한다.
  - **읽기 단계별 보기 전환과 공개 제어**: 방해 없이 본문만 보는 `Document Only`, 본문과 메모를 나란히 두는 `2-Pane`, 한 흐름에 섞어 보는 `Combined`, 이름·날짜·태그(`tags`)로 정리하는 `Sorted` 보기를 전환한다. 또한 문서 소유자(교사)가 초대 그룹 범위와 **기존 댓글 열람·작성 시작 시점**을 제어할 수 있고, 태블릿/폰에서는 한 번 탭한 뒤 `Start One`으로 메모를 시작한다.
- **어디에 적용할지**:
  - 우리 프로그램의 **원작 대목 되읽기·구절 짚기·생각 작성 및 모둠 공유 단계**(`web/src/experience/Ending.tsx`, `web/src/experience/EndingBook.tsx`, `web/src/experience/PrincePassage.tsx`, `web/src/experience/SharedFork.tsx`).
  - 첫 읽기·체험 화면은 `Document Only`처럼 방해 요소 없이 유지하고, **재독 단계에서만** 인물의 말·행동 근거 구절을 짚어 한 줄 요약과 짧은 생각을 적는 **구절 메모 수첩**을 연다. 함께하기(4인/짝 모둠)에서는 교사가 토의·공개 단계로 전환한 시점 이후에 모둠원이 각자 짚은 문장 말풍선(또는 태그별 모아 보기)으로 서로의 발견을 겹쳐 보고, 누르면 원작 본문 문장으로 바로 이동하는 협동 발견에 활용할 수 있다.
- **한계**:
  - 서비스와 도움말이 영어 중심이며 일부 도움말 갱신 표기가 2017년(`last updated`)에 머물러 있다(저작권 표기는 2026년).
  - 원문 위에 다수 말풍선과 다중 스레드가 동시에 드러나면 초등 6학년의 읽기 집중을 해칠 수 있으므로, 첫 읽기에서는 완전히 숨기고 소규모 모둠(4인) 기준 표시량을 제한하며, 본문 편집 제안이나 AI 도우미(`GPT Dialogue Notebook`) 기능은 제외해야 한다.
  - 현재 우리 수업 규칙상 학생 작성 글은 교사에게 제출하고 친구에게는 비공개하는 판본이 있으므로, 친구 간 구절 메모 공개는 구두 토의 뒤 교사 제어 아래 선택적·단계적으로만 열어야 한다.
