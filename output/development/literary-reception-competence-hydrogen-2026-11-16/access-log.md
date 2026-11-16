# Access Log — 문학 수용 능력 및 자연스러운 연결 설계 조사

- **작업 일시**: 2026-11-16 (초안 작성 후 `task_2d7f9a9f1215` 원문 대조·경계 보완)
- **담당 에이전트 / 모델 확인 경위**: Antigravity — `gemini-4-hydrogen-high`. [dispatch.json](file:///Users/yaco/orca/projects/이야기속으로(가칭)/output/development/literary-reception-competence-hydrogen-2026-11-16/dispatch.json)에 기록된 `requestedModel: "gemini-4-hydrogen-high"` 및 원세션(Task `task_1aac44343122` → `task_2d7f9a9f1215`) 실행 환경의 모델 구성을 확인했으며, 별도 UI 스크린샷 캡처로 확인한 것은 아님을 구분해 기록한다.
- **조사 지시서**: [request.md](file:///Users/yaco/orca/projects/이야기속으로(가칭)/output/development/literary-reception-competence-hydrogen-2026-11-16/request.md) 및 조정자 보완 지시(`msg_55888424d348`)
- **원본 보존 및 정정 이력**:
  - 초안 검토 시 발견된 서지·인용 묶음·적용 경계 오류를 고치기 전 원본 4개 파일(`report.md`, `references.json`, `references.bib`, `access-log.md`)을 [evidence/initial-report-review/](file:///Users/yaco/orca/projects/이야기속으로(가칭)/output/development/literary-reception-competence-hydrogen-2026-11-16/evidence/initial-report-review/)에 그대로 보존했다.
  - 주요 정정 사항: ① `Dodou2026_L1ESLL.txt`·`Dera2024_L1ESLL.txt` 첫쪽 원문과 대조해 저자·제목·쪽수(`1-29`, `1-25`) 정정 및 전체 인용 항목 1쪽/공식 메타데이터 재검증, ② 다중 문헌 묶음 4건(`Lewis 2010/2014`, `김상욱 2009/2011`, `유진현 2014/염은열 2009`, `최지현·김정우·염창권 2009`, `Holland 1994/Hodgson 2017`)을 각각 개별 ID와 BibTeX 항목으로 분리(총 21개 독립 항목), ③ `2~3턴·1~2장면 제한` 권고 및 `전체 줄거리 숨김/스포일러 일괄 금지` 안을 미채택으로 내리고 기존 `character-experience.js` 중심 대조 범위와 `ensemble-content-v3.js`/`ensemble-ui.js` 미전수 대조 경계를 명시함.
- **분리 원칙**:
  - 선행 문학 소통 조사 폴더(`output/development/literary-communication-hydrogen-2026-11-16/`)는 수정하지 않고 보존함.
  - 교육과정 원문 묶음(`output/development/curriculum-literary-reception-2026-11-15/`), 중앙 참고문헌(`output/references/library.json`), 제품 코드(`web/`), 문서(`docs/`)는 읽기 전용 확인만 수행하고 수정하지 않음.

---

## 1. 로컬 자료 직접 확인 내역

| 구분 | 파일 경로 | 확인 범위 | 비고 |
|---|---|---|---|
| 2022 개정 국어과 교육과정 | `output/development/curriculum-literary-reception-2026-11-15/source.txt` & `source-manifest.json` | PDF p.10–12, 17(인쇄 p.11), 33–34(인쇄 p.27–28, 3~4학년군), 44–46(인쇄 p.38–40, 5~6학년군), 69(인쇄 p.63), 73(인쇄 p.67) | 인쇄쪽 = PDF쪽 - 6 |
| 중앙 참고문헌 목록 | `output/references/library.json` | 기존 등록 ID 확인 (`CURSOR-SEON-2014-VERISIMILITUDE`, `CURSOR-SEON-2023-INDIRECT`) | 읽기 전용 대조 |
| 선행 문학 소통 조사 | `output/development/literary-communication-hydrogen-2026-11-16/report.md` (8절 보류 경계) | 보류/미채택 3건 및 도덕 점수 라벨 금지 원칙 확인 | 수정 없음 |
| 제품 구현 파일 (기존 단독·역할체험 판본 중심) | `web/dist/lesson-sequence.js`, `work-reading-route.js`, `branch-basis.js`, `reflection-stage.js`, `experience-comparison.js`, `shared-role-grounded-data.js`, `tokki-experience-data-v5.js`, `tokki-experience-data-v5r2.js`, `gildong-branch-basis-data.js`, `shirt-conversation-depth.js`, `tokki-source.js`, `honggildong-data.js`, `happy-prince-data.js`, `everlasting-shirt-data.js`, `emperor-clothes-data.js` | 원작 전사 대목, 가상 대화 분기, 4차시 운영안, 기록/비교 UI 확인 | 읽기 전용 확인 |
| 제품 구현 파일 (연결 사건 `ensemble` 계열 부분 확인) | `web/dist/ensemble-ui.js` (1–80행), `web/dist/ensemble-engine.js` (1–48행), `web/dist/ensemble-entry-reading.js` (1–17행) | 진입 첫 읽기(`firstReadingFor`), 2인 짝 연결 사건 진행, 원작 이어 읽기 및 근거 대목 선택 UI 구조 확인. **`ensemble-content-v3.js` 5작품 전체 대사는 본 조사에서 전수 대조하지 않음** | 읽기 전용 확인 |

---

## 2. 온라인 원문·서지·초록 수집 및 재대조 기록

### A. L1-Educational Studies in Language and Literature (L1-ESLL, Open Access PDF — 첫쪽·pdfinfo 재검증 완료)

| 대상 | 요청 URL / DOI | HTTP·쪽수 검증 (`pdfinfo`) | 저장 경로 (`evidence/`) | 실제 열람 범위 |
|---|---|---|---|---|
| Frederking 외 (2012) | `https://doi.org/10.17239/L1ESLL-2012.01.02` | 200 OK · `%PDF` · 24쪽 (pp.1–24, 1008행 추출) | `Frederking2012_L1ESLL.pdf` / `.txt` | 첫쪽 서지, 초록, 이론(pp.2–9), 결과·SEM·논의(pp.14–22) 정독 |
| Witte 외 (2012) | `https://doi.org/10.17239/L1ESLL-2012.01.01` | 200 OK · `%PDF` · 33쪽 (pp.1–33, 1821행 추출) | `Witte2012_L1ESLL.pdf` / `.txt` | 첫쪽 서지, 서론·Coenen 정의·Table 4·Table 6·수준 1–3·결론 및 논의 정독 |
| Dodou, Brevik, & Blikstad-Balas (2026) | `https://doi.org/10.21248/l1esll.2026.26.1.951` | 200 OK · `%PDF` · 29쪽 (pp.1–29, 1303행 추출) | `Dodou2026_L1ESLL.pdf` / `.txt` | 첫쪽 서지(`Dodou, K., Brevik, L. M., Blikstad-Balas, M., 26, 1–29` 재확인), 이론틀(pp.2–8)·결과·논의(pp.18–24) 정독 |
| Dera (2024) | `https://doi.org/10.21248/l1esll.2024.24.1.611` | 200 OK · `%PDF` · 25쪽 (pp.1–25, 1069행 추출) | `Dera2024_L1ESLL.pdf` / `.txt` | 첫쪽 서지(“She doesn’t consider it to be real literature”..., `24, 1–25` 재확인), 모델 비교·Table 4·결론 정독 |

### B. Springer Open Access & 박사학위논문 & ERIC (첫쪽·API 재검증 완료)

| 대상 | 요청 URL | HTTP·검증 | 저장 경로 (`evidence/`) | 실제 열람 범위 |
|---|---|---|---|---|
| van der Pol (2012) | `https://link.springer.com/content/pdf/10.1007/s10583-011-9149-9.pdf` | 200 OK · `%PDF` · 14쪽 (`43:93–106`, 630행) | `vanDerPol2012.pdf` / `.txt` | 첫쪽, 이론틀(Sipe·Culler)·문학적 대화 안내·등장인물·결론 정독 |
| Iordanaki (2021) | `https://link.springer.com/content/pdf/10.1007/s10583-020-09424-7.pdf` | 200 OK · `%PDF` · 18쪽 (`52:493–510`, 855행) | `Iordanaki2020.pdf` / `.txt` | 첫쪽, 초록·서론·이론·11세 소집단 발췌·결론 정독 |
| Lewis (2010) 박사논문 | `https://scholar.colorado.edu/downloads/3b591885p` | 200 OK · `%PDF` · 168쪽 (5505행) | `Lewis2010_diss.pdf` / `.txt` | 표지·인준·초록, co-characters/co-authors, 결론·한계(pp.148–150) 발췌 정독 |
| Lewis (2014) 저널 논문 | `https://api.ies.ed.gov/eric/?search=id:EJ1144791...` | 200 OK · JSON | `eric_ids.json` | ERIC 공식 서지(`Middle Grades Research Journal`, `ISSN-1937-0814`, `EJ1144791`) 및 초록 확인(전문 미열람) |
| Holland, Bloome, & Solsken (Eds.) (1994) | `https://api.ies.ed.gov/eric/?search=id:ED386707...` / `fulltext/ED386707.pdf` | API 200 OK / PDF **404** | `eric_ids.json` | ERIC 초록 및 편저 목차 확인(전문 PDF 404) |
| California State Dept. of Education (1987) | `https://files.eric.ed.gov/fulltext/ED288194.pdf` | 200 OK · `%PDF` · 73쪽 (4042행) | `eric_ED288194.pdf` / `.txt` | 서지·서문·체계 확인 |
| Hodgson (2017) | `https://api.ies.ed.gov/eric/?search=id:EJ1210273...` | 200 OK · JSON | `eric_ids.json` | ERIC 공식 서지(`ISSN-0425-0494`, `EJ1210273`) 및 초록 확인(전문 미열람) |

### C. 한국 국어교육·문학교육 연구 (OpenAlex API & KCI 공개 페이지 — 개별 항목 재검증)

| 대상 | 요청 URL / ID | HTTP·검증 | 저장 경로 (`evidence/`) | 실제 열람 범위 |
|---|---|---|---|---|
| 우한용 (2009) | OpenAlex `W2254513861` (`문학교육학` 28, pp.9–40) | 200 OK · JSON | `oa_munhak_neungryeok.json` | 공식 서지·영문 초록 전문 확인 (전문 PDF 미열람) |
| 염은열 (2009) | OpenAlex `W2530386418` (`문학교육학` 28, pp.193–222) | 200 OK · JSON | `oa_munhak_neungryeok.json` | 공식 서지·영문 초록 전문 확인 (전문 PDF 미열람) |
| 유진현 (2014) | OpenAlex `W2807844650` (`문학교육학` 45, pp.303–336) | 200 OK · JSON | `oa_munhak_neungryeok.json` | 공식 서지·국문 초록 전문 확인 (전문 PDF 미열람) |
| 김상욱 (2009) | KCI `ART001399101` / DOI `10.22818/jeke.2009..41.5` (`한국초등국어교육` 41, pp.5–34) | 200 OK · HTML/JSON | `dspace_kim_2009.html`, `oa_kimsw_2009_exact.json` | KCI 메타데이터·국/영문 초록 전문 확인 (전문 PDF 미확보) |
| 김상욱 (2011) | KCI `ART001582542` / DOI `10.22818/jeke.2011..46.41` (`한국초등국어교육` 46, pp.41–69) | 200 OK · HTML/JSON | `dspace_kim_2011.html`, `oa_munhak_neungryeok.json` | KCI 메타데이터·국/영문 초록 전문 확인 (전문 PDF 직접 내려받기 차단) |
| 신헌재·구경옥 (2009) | KCI `ART001337451` / DOI `10.22818/jeke.2009..39.321` (`한국초등국어교육` 39, pp.321–355) | 200 OK · HTML/JSON | `dspace_shin_2009.html`, `oa_munhak_suyong.json` | KCI 메타데이터(저자 `신헌재, 구경옥`, DOI 확인)·국/영문 초록 전문 확인 (전문 PDF 직접 내려받기 차단) |
| 김남희 (2009) | OpenAlex `W1905661661` (`독서연구` 22, pp.159–186) | 200 OK · JSON | `oa_munhak_suyong.json` | 공식 서지·국문 초록 전문 확인 (전문 PDF 미열람) |
| 선주원 (2020) | OpenAlex `W3125502865` (`새국어교육` 123, pp.41–69) | 200 OK · JSON | `oa_munhak_neungryeok.json` | 공식 서지·국문 초록 전문 확인 (전문 PDF 미열람) |
| 최지현 (2009) | KCI `ART001535294` / OpenAlex `W2967250494` (`문학교육학` 28, pp.41–93) | 200 OK · HTML/JSON | `kci_ART001535294_choi.html`, `oa_choi_exact.json` | 서지 메타데이터만 확인 (초록·전문 미열람) |
| 김정우 (2009) | KCI `ART001535302` / OpenAlex `W2898086282` (`문학교육학` 28, pp.259–288) | 200 OK · HTML/JSON | `kci_ART001535302_kimjw.html`, `oa_kimjw_exact.json` | 서지 메타데이터만 확인 (초록·전문 미열람) |
| 염창권 (2009) | KCI `ART001535297` / OpenAlex `W2993668065` (`문학교육학` 28, pp.157–191) | 200 OK · HTML/JSON | `kci_ART001535297_yeom.html`, `oa_yeom_exact.json` | 서지 메타데이터만 확인 (초록·전문 미열람) |

### D. 실패·차단·범위 제외 기록

1. **KCI 원문 PDF 직접 다운로드 실패**: `ciSereArtiOrteServHistIFrame.kci` 호출 시 `alert("원문 직접 열람이 불가능합니다.\n KCI 홈페이지에서 열람하세요.");` HTML(396~444 bytes) 반환 (`kci_choi_2009_dl.html`, `kci_kimsw_2011_dl.html`, `kci_shin_2009_dl.html`). 우회하지 않고 중단함.
2. **AccessON 직접 검색 HTML**: `https://accesson.kr/search?q=%EB%AC%B8%ED%95%99%EB%8A%A5%EB%A0%A5` — HTTP 200, 0 bytes.
3. **ERIC ED386707 전문 PDF**: HTTP 404 Not Found.
4. **EJCE `jce-14-3-285` 오탐 배제**: `ejce_14_3_285.pdf` (`홍희정·조미혜 2011`)는 추출 확인 결과 중등학교 체육과 표현활동 논문으로 주제 불일치해 제외함.
