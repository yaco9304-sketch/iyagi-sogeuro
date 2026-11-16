# 문학 소통 조사 열람 및 증빙 기록 (2026-11-16)

- **실제 수행 에이전트 / 모델 확인**: `launch.json` 확인 결과 `agent: "antigravity"`, `model: "gemini-4-hydrogen-high"`, `effort: "high"` (표시명: Gemini 4 Hydrogen (High)).
- **수행 범위**: `output/development/literary-communication-hydrogen-2026-11-16/` 내부 조사·증빙·보고서 작성만 수행. `web/`, `docs/`, `output/references/`, 타 작업자 파일 및 `4173` 서버 미수정.
- **기록 원칙**: 직접 HTTP 응답·파일 내려받기·텍스트 추출(`pdftotext`)을 통해 실제로 확인한 범위만 열람 범위로 기록한다. 검색 요약(`search_web`)만 본 항목을 본문 열람으로 기재하지 않는다. 로그인·403·시간초과·500 오류를 숨기지 않는다.

## 1. 신규 직접 열람·수집 성공 목록 (2026-11-16)

| ID | 대상 자료 | 접근 URL | HTTP 상태 | 저장 증빙 파일 | 실제 확인 범위 |
|---|---|---|---|---|---|
| `HC-NCTE-2019` | NCTE (2019-12-05). *The Act of Reading: Instructional Foundations and Policy Guidelines* | https://ncte.org/statement/the-act-of-reading/ | 200 | 터미널 직접 파싱 (steps/37) | 공식 HTML 본문(Overview, Foundations, Recommendations, Guidelines, Cited Research) 전체 |
| `HC-ROSENBLATT-1988` | Rosenblatt, L. M. (1988). *Writing and Reading: The Transactional Theory* (`ED292062`) | https://files.eric.ed.gov/fulltext/ED292062.pdf | 200 | `evidence/ED292062_Rosenblatt1988.pdf`, `evidence/ED292062_Rosenblatt1988.txt` | ERIC 공식 PDF 20쪽 전편(본문 1–17쪽·Figure 1 포함) |
| `HC-LANGER-1991` | Langer, J. A. (1991). *A New Look at Literature Instruction* (`ED334595`) | https://files.eric.ed.gov/fulltext/ED334595.pdf | 200 | `evidence/ED334595_Langer1991.pdf` | ERIC 공식 PDF 5쪽 전편(메인 사전 확인 시 시간초과였으나 본 조사에서 직접 확보) |
| `HC-AUKERMAN-2016` | Aukerman et al. (2016). *A Randomized Control Trial of Shared Evaluation Pedagogy* (`10.17239/L1ESLL-2016.16.02.02`) | https://l1research.org/article/download/79/77 | 200 | `evidence/Aukerman2016_L1ESLL.pdf`, `evidence/Aukerman2016_L1ESLL.txt` | 오픈액세스 PDF 26쪽 중 서론(SHEP 3원리)·방법·Table 3 결과·논의·한계(1–19쪽) 및 참고문헌 |
| `HC-MAGIRIUS-2023` | Magirius, Scherf, & Steinmetz (2023). *Instructive Dialogues on Literary Texts* (`10.21248/l1esll.2023.23.2.584`) | https://l1research.org/article/view/584/441 | 200 | `evidence/Magirius2023_L1ESLL.pdf`, `evidence/Magirius2023_L1ESLL.txt` | 오픈액세스 PDF 27쪽 중 서론·이론 틀·질문 3기준·교사 지원·논의(1–21쪽) 및 참고문헌 |
| `HC-CHISHOLM-2016` | Chisholm & Loretto (2016). *Tensioning Interpretive Authority During Dialogic Discussions of Literature* (`10.17239/L1ESLL-2016.16.02.04`) | https://l1research.org/article/view/81/79 | 200 | `evidence/Chisholm2016_L1ESLL.pdf`, `evidence/Chisholm2016_L1ESLL.txt` | 오픈액세스 PDF 중 서론·바흐친 구심/원심력 틀·방법·담화 발췌·논의(1–30쪽) |
| `HC-SOIFERMAN-2016` | Soiferman & Straw (2016). *Reader Response to Literature in Early, Middle, and Senior High Classrooms* (`ED569175`) | https://files.eric.ed.gov/fulltext/ED569175.pdf | 200 | `evidence/ED569175.pdf`, `evidence/ED569175.txt` | ERIC 공식 PDF 중 서론·방법(K-12 교사 42명)·결과·결론·한계(1–43쪽) |
| `HC-COOPER-2012` | Cooper & White (2012). *The Recursive Process In and Of Critical Literacy* (`EJ975275`) | https://files.eric.ed.gov/fulltext/EJ975275.pdf | 200 | `evidence/EJ975275.pdf`, `evidence/EJ975275.txt` | ERIC 공식 PDF 41–57쪽(초등 K-5 실행연구, 3학년 사례 포함) |
| `HC-PUGH-1988` | Pugh (1988). *Teaching Children To Appreciate Literature* (`ED292108`) | https://files.eric.ed.gov/fulltext/ED292108.pdf | 200 | `evidence/ED292108.pdf`, `evidence/ED292108.txt` | ERIC 공식 PDF 6쪽 전편 |
| `HC-KIM-2023` | 김금내 (2023). 「집단 지성 형성 주체로서의 독자 역할과 문학교육적 함의」 (`10.20880/kler.2023.58.2.5`) | https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART002973253 | 200 | `evidence/KCI_ART002973253_Kim2023.pdf`, `evidence/KCI_ART002973253_Kim2023.txt` | KOAJ/KCI 오픈액세스 PDF 전편(5–41쪽) |
| `HC-LEE-CHOI-2025` | 이현아·최인자 (2025). 「인문 고전 리터러시 함양을 위한 상호교류적 자세히 읽기 수업 모형 개발」 (`10.46392/kjge.2025.19.1.37`) | https://j-kagedu.or.kr/upload/pdf/kjge-2025-19-1-37.pdf | 200 | `evidence/KJGE_2025_TransactionalCloseReading.pdf`, `evidence/KJGE_2025_TransactionalCloseReading.txt` | 오픈액세스 PDF 전편(37–56쪽) |
| `HC-KANG-2020` | 강옥경 (2020). 「교양교육으로서 고전독서토론 방법 연구－일반성인을 중심으로」 (`10.46392/kjge.2020.14.3.175`) | https://j-kagedu.or.kr/upload/pdf/kjge-14-3-175.pdf | 200 | `evidence/KJGE_2020_ClassicDiscussion.pdf`, `evidence/KJGE_2020_ClassicDiscussion.txt` | 초록·서론·2–3절(Shared Inquiry 검토, 175–179쪽) |
| `HC-PARK-2025` | 박주형 (2025). 「문학 소통 관점에서 비판적 읽기 교육의 방향에 대한 고찰」 (`10.29401/KLE.190.10`) | https://kiss.kstudy.com/Detail/Ar?key=4192422 | 200 | 터미널 출력 확인 | KISS 공개 상세페이지의 서지·국영문 초록·목차만 열람(본문 PDF는 유료/로그인 장벽으로 미열람) |
| `HC-LEWIS-2000` | Lewis, C. (2000). *Limits of Identification* (`EJ648615`) | https://eric.ed.gov/?id=EJ648615 | 200 | `evidence/ERIC_EJ648615_Lewis2000.html` | ERIC 공식 서지·초록만 열람(SAGE 원문은 403 차단) |
| `HC-SIPE-2000` | Sipe, L. R. (2000). *The Construction of Literary Understanding...* (`EJ607874`) | https://eric.ed.gov/?id=EJ607874 | 200 | `evidence/ERIC_EJ607874_Sipe2000.html` | ERIC 공식 서지·초록만 열람(PDF 비제공) |
| `HC-CHINN-2001` | Chinn, Anderson, & Waggoner (2001). *Patterns of Discourse in Two Kinds of Literature Discussion* (`EJ634593`) | https://eric.ed.gov/?id=EJ634593 | 200 | `evidence/ERIC_EJ634593_Chinn2001.html` | ERIC 공식 서지·초록만 열람(OpenAlex 비공개, 전문 미열람) |
| `HC-CHOI-2003` | 최지현 (2003). 「감상의 정서적 거리: 교육과정변인이 문학감상에 미치는 영향」 (`ART000900130`) | https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART000900130 | 200 | `evidence/KCI_ART000900130_Choi2003.html` | KCI 서지 메타데이터만 확인(해당 페이지에 초록·원문 파일 없음) |

참고: 본 조사 중 검증 목적으로 내려받았으나 보고서 직접 인용에는 사용하지 않은 추가 ERIC 파일(`evidence/EJ1075418.pdf`/`txt`, `evidence/ED392026.pdf`/`txt`)은 `evidence/` 폴더에 그대로 보존되어 있다.

## 2. 차단·실패·시간초과 기록 (우회 없음)

| 시도 대상 | URL | 실패/차단 결과 | 조치 및 처리 |
|---|---|---|---|
| Cynthia Lewis (2000) SAGE 원문 | https://journals.sagepub.com/doi/10.1080/10862960009548076 | HTTP 403 Forbidden | 우회하지 않고 중단. ERIC(`EJ648615`) 공식 초록 범위로만 제한 사용. |
| Olivia Fialho (2019) 원문 | https://doi.org/10.1080/23311983.2019.1692532 | HTTP 403 Forbidden | 우회하지 않고 중단. 보고서 본문 인용에서 제외. |
| Maren Aukerman (2013) DPJ 원문 | https://dpj.pitt.edu/ojs/index.php/dpj/article/download/9/9 | OJS `user/register` 로그인·가입 유도 페이지 반환(6,239B HTML) | 가입·우회하지 않고 중단. 대신 오픈액세스 `L1-ESLL` 2016 RCT 원문을 직접 열람. |
| 박주형 (2025) KISS 본문 PDF | https://kiss.kstudy.com/Detail/Ar?key=4192422 | 공개 초록·목차만 열람 가능, PDF 전문은 회원/유료 장벽 | 초록 범위로만 기록하고 전문을 읽은 것처럼 쓰지 않음. |
| Aidan Chambers (1993) ERIC 재조회 | https://eric.ed.gov/?id=ED369064 | 첫 조회 HTTP 200(서지·초록 스니펫), 후속 상세 조회 시 Read operation timed out | PDF 미확보로 보고서 핵심 논거에서는 제외하고 실패 사실만 기록. |
| Judith Langer (1989) ERIC | https://eric.ed.gov/?id=ED315755 | `[Errno 54] Connection reset by peer` | 미열람으로 기록. 대신 Langer (1991) `ED334595` 5쪽 PDF 전편을 확보해 사용. |
| SNU 디지털 매체 소설 교육 자료 | https://hdl.handle.net/10371/127823 | HTTP 500 Internal Server Error | 미열람으로 기록하고 보고서 인용 제외. |
| OpenAlex API 연속 검색 | https://api.openalex.org/works?... | 4번째 연속 호출에서 HTTP 429 Too Many Requests | 연속 자동 재시도를 멈추고 이미 확보한 오픈액세스 문헌과 ERIC API로 전환. |

## 3. 기존 프로젝트 자료 참조 (신규 열람 아님)

- `output/references/library.json` 기존 기록: `LIT-SELECTION-ROSENBLATT-1982-20261109`, `LIT-SELECTION-LANGER-1990-20261109`, `LIT-SELECTION-MIALL-KUIKEN-1994-20261109`, `CURSOR-SEL-VIPOND-HUNT-1984`, `CURSOR-SEL-KOOPMAN-HAKEMULDER-2015`, `BRANCH-NCTE-2020-20261111` (각 기존 기록의 원 열람일·원 열람 범위를 그대로 유지하며 본 조사자의 신규 열람으로 표시하지 않음).
- 프로젝트 내부 기존 문서(읽기 전용 확인): `output/development/curriculum-literary-reception-2026-11-15/report.md`, `output/references/독립형-문학학습-설계근거.md`, `docs/planning/작품별-4차시-디지털학습-설계-2026-11-15.md`, `docs/planning/학생의견-사건확장-역할분담-개편안-2026-11-16.md`, `output/development/all-work-learning-2026-11-15/source-selection.md`, `web/dist/` 내 5작품 데이터 파일(원전 판본·역할·대목 확인용).
