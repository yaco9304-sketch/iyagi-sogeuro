# 이야기 속으로

초등학교 6학년을 위한 문학 인물 체험 프로그램입니다. 토끼전·홍길동전·행복한 왕자·만년 샤쓰·벌거벗은 임금님을 다룹니다. 인물이 되어 대화한 뒤 원작의 표현과 자신의 해석을 견주어 읽습니다.

## 실행

Node.js 24에서 실행합니다.

```sh
cd web
npm ci
npm start
```

브라우저에서 `http://127.0.0.1:4173`을 엽니다. 수업 운영·저장·복구·USB 실행은 [실행 안내](web/README.md)를 참고하세요.

```sh
cd web
npm test
```

단위 테스트에는 구판 호환성 자료가 필요하므로 `web`만 따로 복사하지 말고 저장소 전체를 받습니다. 브라우저 검사는 별도 Chrome 설치와 실행 환경이 필요합니다.

## Rust 사건 엔진 전환

Rust 엔진은 역할 분담 사건에서 학생이 고른 행동을 순서대로 재생한다. 같은 원고와 행동 이력을 기존 엔진과 Rust에 보내 현재 장면, 사건 상태, 가능한 행동 목록과 자동 상대역의 응답을 비교한다. 비교에는 합성 이력을 쓰며 학생 대사, 감상, 수업 코드는 읽지 않는다. 학생 화면, USB판, 수업 API는 현재 JavaScript 엔진을 사용한다.

저장소 루트에서 Rust와 Cargo로 확인할 수 있다.

```sh
cargo test --locked --manifest-path rust/story-engine/Cargo.toml
npm --prefix web run test:rust-replay
```

## 폴더 안내

| 위치 | 내용 |
| --- | --- |
| `web/src/` | React와 TypeScript 화면, 입력 상태, 경계 자료 검사 |
| `web/dist/` | 기존 JavaScript 엔진과 진입 코드, 배포 미디어. 전체를 빌드 캐시로 취급하지 않습니다. |
| `web/dist/react/` | `npm run build`가 만드는 UI 번들 |
| `web/server/`, `web/api/` | 수업 서버와 배포 진입점 |
| `web/tests/` | 단위·브라우저 검사와 고정 호환성 자료 |
| `web/experiments/` | 왕자 본편에서 재사용하는 엔진과 내부 미리보기 |
| `docs/planning/` | 확정 요구와 UI/UX 기준 |
| `docs/development/` | 개발 현황과 운영 기록 |
| `evidence/literature/` | 원문·판본 및 대목 근거 |
| `evidence/media/` | 출처·라이선스·AI 생성·삭제 이력 |
| `output/references/` | 참고문헌과 활용 범위 |
| `output/development/` | 검수 기록·설계·호환성 자료. Git에는 선별한 파일만 포함 |
| `tools/` | 미디어 목록 및 문학 근거 점검 도구 |

## 저장소 범위

이 비공개 저장소는 실행 코드·배포 자산·개발 문서·테스트에 필요한 근거를 보관합니다. 전체 작업 폴더의 백업은 아닙니다. 대용량 검증 캡처, 연구대회 다운로드, 사용자 제공 지도서, 생성 원본 및 과거 작업 복사본은 로컬에 보존합니다. 이력 문서에 있는 해당 경로는 로컬 보관 위치이며, Git에 파일이 있다는 뜻이 아닙니다.

인증 파일, 브라우저 프로필, 서버 수업 기록(`.iyagi-data`), 개인 글, `node_modules`, 재생성 가능한 `web/build`는 올리지 않습니다. `output`의 새 파일은 자동 추가되지 않으므로 출처·민감정보·필요성을 확인한 뒤 선별하여 추적합니다.

`web/experiments/prince-three-nights.js`는 왕자 세 밤 본편과 내부 미리보기가 공유하는 엔진입니다. 본편의 직접 주소는 `prince-three-nights/index.html`이며 전체 기록에서도 이어갈 수 있습니다. 책장에서 새로 시작하는 기본 경로는 연결 사건입니다.

학생·교사 인터랙션 화면의 JSX/strict TypeScript 이관과 옛 HTML 생성기 정리를 마쳤습니다. 이야기·저장·서버 규칙은 기존 JavaScript를 사용합니다. [범위와 자체 검증](output/development/react-renderer-cleanup-2026-11-17/README.md)을 남겼습니다.

UI 전환 범위는 [전환 계획](docs/planning/React-TypeScript-전환실행-2026-11-17.md)을 따릅니다. `cd web` 뒤 `npm run check:ownership`을 실행하면 실제 HTML 진입점의 모듈 연결과 남은 HTML 갱신 코드를 확인할 수 있습니다. 사용처 후보만으로 파일을 자동 삭제하지 않습니다.

미디어별 권리 조건은 [미디어 이력](evidence/media/README.md)을 따릅니다. 이 저장소에 포함되었다는 사실만으로 제3자 자료의 재배포 허락을 뜻하지 않습니다.

미디어 전수 목록·추가 전용 전체 이력은 로컬 보관 자료를 포함하므로 로컬에 유지합니다. Git에는 수동 출처 기록과 원기록, 출처 화면을 만드는 데 필요한 `downloads.json`을 보관합니다. `tools/media_inventory.py`는 전체 로컬 작업 자료용이며, 일부 자료만 받은 Git 사본에서 전수 목록을 재생성하지 않습니다.
