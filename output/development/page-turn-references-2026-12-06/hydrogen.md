# 전자책 페이지 넘김 모션 레퍼런스 조사 (iPad 가로 양면 펼침 기준)

- 대상 화면: iPad 가로 기준 **왼쪽 삽화 · 오른쪽 본문** 양면 펼침(6학년 이야기 앱)
- 조사 일시: 2026-12-06
- 원칙: 1차 자료(공식 문서 · 공식 인터랙티브 웹 데모)만 사용, 브라우저 직접 확인 여부 구분

---

## 1. Apple Books (iPadOS) & UIKit `UIPageViewController`

- **URL (1차 자료)**
  - Apple 지원(KR): https://support.apple.com/ko-kr/guide/ipad/ipadc8494b6b/27/ipados/27
  - Apple Developer(`pageCurl`): https://developer.apple.com/documentation/uikit/uipageviewcontroller/transitionstyle-swift.enum/pagecurl
  - Apple Developer(`SpineLocation.mid`): https://developer.apple.com/documentation/uikit/uipageviewcontroller/spinelocation-swift.enum/mid
- **직접 확인 범위**
  - 위 공식 문서 3건을 브라우저로 직접 열람. (Apple Books iPad 앱 실기기 화면 조작은 직접 수행하지 않고 공식 안내와 UIKit 명세 기준으로 정리.)
- **드래그 진행 / 놓기·취소 / 버튼**
  - **드래그 진행**: `UIPageViewController.TransitionStyle.pageCurl`은 제스처 중 넘김 애니메이션이 손가락 위치를 실시간으로 추적한다. `SpineLocation.mid` 설정 시 화면 중앙 책등을 기준으로 두 개의 뷰 컨트롤러(양면)를 나란히 표시한다.
  - **놓기·취소**: 공식 문서에 스와이프 취소 거리/속도 임계값 수치는 공개되어 있지 않으며, Apple Books의 쓸어넘기기/페이지 컬 동작이 UIKit 제스처 처리에 기반한다.
  - **버튼·탭 및 대안**: 오른쪽·왼쪽 **여백 탭**(및 설정 > 앱 > 도서의 ‘양쪽 여백 이동’), 좌우 **쓸어넘기기**, **테마 및 설정**의 **페이지 전환 스타일 변경**과 **수직 스크롤**, 하단 슬라이더·이전 위치 복귀(둥근 화살표)를 함께 제공한다.
- **우리 앱에 도움이 되는 요소**
  - 중앙 책등(`mid`)을 두고 좌·우 면을 분리하는 구조가 **왼쪽 삽화 · 오른쪽 본문** 배치와 일치한다.
  - 드래그와 함께 **여백 탭/명확한 이전·다음 버튼**을 같이 두면 6학년 학생의 오조작을 줄일 수 있다.
  - 페이지 컬 외에 **전환 스타일 변경(슬라이드·모션 축소/즉시 전환)**을 두는 방식은 읽기 피로나 동작 민감 학생 대응에 유용하다.

---

## 2. StPageFlip (`page-flip` 공식 웹 데모)

- **URL (1차 자료)**
  - 공식 데모: https://nodlik.github.io/StPageFlip/demo.html
  - 공식 API 문서(`FlipSetting`): https://nodlik.github.io/StPageFlip/docs/interfaces/flipsetting.html
- **직접 확인 범위**
  - Chromium 브라우저에서 `demo.html`을 직접 열어 가로 양면 펼침(`orientation: landscape`, `[2 of 18]`) 상태에서 모서리 호버, 짧은 드래그 후 놓기(취소), 책등 너머 긴 드래그 후 놓기(넘김), `Previous page`/`Next page` 버튼 클릭과 상태 표시(`State`) 변화를 직접 조작해 확인함. `FlipSetting` 문서도 직접 열람함.
- **드래그 진행 / 놓기·취소 / 버튼**
  - **드래그 진행**: 바깥쪽 모서리에 포인터를 올리면 상태가 `fold_corner`로 바뀌어 살짝 말리는 예고를 보이고, 드래그를 시작하면 `user_fold` 상태로 포인터 좌표를 따라 접힘 각도와 곡면 그림자(`Shadow`)가 실시간 반영된다.
  - **놓기·취소**: 책등에 못 미친 짧은 드래그(`120px` 이동) 후 놓으면 `[2 of 18]`(`read`) 상태로 되돌아가며 취소된다. 중앙 책등을 지나 반대편까지 끌고 놓으면 `[4 of 18]`(`read`)로 넘김이 확정된다.
  - **버튼**: 상단 `Previous page` / `Next page` 버튼 클릭 시에도 같은 넘김 애니메이션(`flippingTime`)으로 `[1 of 18]` ↔ `[2 of 18]` ↔ `[4 of 18]` 전환이 동작한다.
- **우리 앱에 도움이 되는 요소**
  - **HTML 블록 모드(`HTMLRender`)**를 지원해 오른쪽 본문을 이미지가 아닌 실제 텍스트/DOM으로 유지한 채 넘김 모션을 적용하는 참고 모델로 적합하다.
  - 모서리 접힘 예고(`fold_corner`)와 “충분히 넘기지 않으면 원복”되는 가역성이 학생에게 조작 결과를 직관적으로 알려 준다.
  - `swipeDistance`, `flippingTime`, `drawShadow`, `maxShadowOpacity`, `mobileScrollSupport`(모바일 터치 시 페이지 스크롤 간섭 억제) 같은 설정 축을 그대로 설계 기준으로 삼을 수 있다.

---

## 3. DearFlip 3D Flipbook (공식 WebGL 임베디드 데모)

- **URL (1차 자료)**
  - 공식 임베디드 데모: https://dearflip.com/pdf-embed-flipbook-example/
- **직접 확인 범위**
  - Chromium 브라우저에서 위 데모의 3D 캔버스(`.df-3dcanvas`, 총 20쪽)를 직접 조작해 첫 화면(`1/20`)에서 다음 버튼(`.df-ui-next`), 이전 버튼(`.df-ui-prev`), 짧은 드래그 후 놓기(취소), 책등 너머 긴 드래그 후 놓기(넘김) 동작을 확인함.
- **드래그 진행 / 놓기·취소 / 버튼**
  - **드래그 진행**: 우측 모서리·가장자리를 잡고 왼쪽으로 끌면 3D 캔버스 위 페이지가 입체 곡면으로 휘어지며 포인터를 따라간다.
  - **놓기·취소**: `3/20` 상태에서 짧게(`100px`) 끌다 놓으면 페이지가 되돌아와 `3`이 유지된다. 책등을 넘어 좌측까지 끌어 놓으면 `5`로 넘어간다.
  - **버튼**: 좌·우 이동 버튼(`.df-ui-prev` / `.df-ui-next`)으로 양면 단위(`1` → `3` → `1`) 전환이 가능하며, 첫 페이지(`1`)에서는 이전 버튼 영역이 숨겨진다(`0×0`). 하단 툴바에 `Single Page Mode` 전환 버튼도 있다.
- **우리 앱에 도움이 되는 요소**
  - 첫 페이지에서 이전 버튼을 숨겨 **더 돌아갈 수 없는 경계 상태**를 깔끔하게 드러내는 점, 좁은 화면 대응용 **단면/양면 전환** UI 패턴이 참고가 된다.
  - 반면 WebGL 3D 캔버스 방식은 오른쪽 본문의 글자 크기·줄바꿈·스크린리더 접근성·DOM 버튼 상호작용을 직접 다루는 웹 이야기 앱에는 무거우므로, 모션은 3D 감각(중앙 책등 음영, 부드러운 원복)만 차용하고 구현은 DOM 친화적 방식(CSS/클립패스 또는 경량 HTML 플립)으로 제한하는 편이 알맞다.

---

## 요약 비교 (6학년 iPad 가로 앱 적용 포인트)

| 레퍼런스 | 모션/렌더링 성격 | 드래그·취소 피드백 | 버튼·접근성 보조 | 핵심 시사점 |
| --- | --- | --- | --- | --- |
| **Apple Books / UIKit** | 네이티브 `pageCurl` · `SpineLocation.mid` | 손가락 실시간 추적(임계값 비공개) | 여백 탭, 전환 스타일 변경, 수직 스크롤 | 드래그+여백 탭/버튼 병행, **모션 축소 대안** 필수 |
| **StPageFlip** | HTML/Canvas 2D 기하 접힘 + 그림자 | 모서리 호버 예고(`fold_corner`), 절반 미만 원복 | `Previous`/`Next` 버튼, `mobileScrollSupport` | **HTML 본문 유지** 가능, 가역성·터치 설정 수치화 용이 |
| **DearFlip** | WebGL 3D 메쉬 굴곡 | 짧은 드래그 시 원복, 책등 통과 시 넘김 | 좌·우 버튼(경계 숨김), `Single Page Mode` | 경계 버튼 처리·양면/단면 전환 참고, WebGL은 본문 앱에 과함 |
