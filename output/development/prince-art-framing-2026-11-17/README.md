# 행복한 왕자 삽화 비율 조정

행복한 왕자 혼자 하기 시범에만 적용했다. 가로 화면은 정사각형을 기준으로 남은 높이에 맞춰 그림 영역을 키우고, 제비·칼자루·전신이 보이도록 장면별 표시 중심을 조정했다. 세로 화면과 전체 그림 확대는 원래 구도를 유지한다. 이미지 생성·교체 없이 원본과 매핑을 보존했다.

1024×578에서 그림 프레임은 약 429×264에서 429×394로, 1180×820에서는 약 505×505로 표시된다. before/after는 같은 원본·같은 둘째 밤 상태다. fixture 파일은 크롭 확인을 위한 로컬 DOM 삽화 교체이며 실제 사건의 자산 연결을 증명하는 화면이 아니다.

화면 에뮬레이션으로 확인했으며 실제 패드 검증으로 표시하지 않는다. 기존 Happy Prince 64개 읽기/선택·글 보존·전달 검사를 재실행했다. 결과는 browser-results.json에 보존한다.

왕자 얼굴은 표시 중심을 오른쪽으로 조정했다. 방 장면은 4:3으로 제비·아이·루비가 함께 보이게 했다. 두 원본과 반응형 fixture 캡처도 보존한다.

fixture-harness.patch는 기존 브라우저 검사에 임시 삽화 확인을 추가한 차이다. 재현하려면 기존 prince-pilot-browser.mjs를 prince-art-verify.tmp.mjs로 복사한 뒤, patch web/tests/prince-art-verify.tmp.mjs < output/development/prince-art-framing-2026-11-17/fixture-harness.patch를 적용하고 IYAGI_QA_OUTPUT을 지정해 실행한다. 검증 후 임시 검사 파일은 삭제했다.
