# 배경 마우스 효과 제거와 BGM 시작 재생

2026-11-15 · 사용자 요청으로 로컬 반영. 배포/외부 모델 검수 없음.

## 변경

- 랜딩 배경을 마우스 좌표에 따라 이동·회전시키던 pointermove/RAF와 CSS 변형을 제거했다. 원래 이미지 배치·배경 영상·책 애니메이션 및 접근성 움직임 줄이기는 유지했다. 마우스 추적만 켜는 별도 설정은 없었으므로 전체 움직임 접근성 선택을 삭제하지 않았다.
- 메인 앱의 음악 설정 초기화 때 선택된 곡을 즉시 재생 시도한다. 기존 음량을 사용한다(처음30%). 곡 파일/라이선스/원고/기록은 바꾸지 않았다.
- 브라우저 NotAllowedError이면 실제 클릭·터치·키 입력에서 재시도한다. 가짜 이벤트로 브라우저 정책을 우회하지 않는다. 다른 재생 오류는 자동 반복하지 않고 상태 메시지를 남긴다.
- 음악 끄기·설정 초기화·수업/모둠 진입·토의 전환·소리 있는 영상·화면 숨김 이후에는 첫 입력 재시도도 취소한다. 교사 수업에 바로 접속할 때 각 기기에서 음악을 켜지 않는다.
- 공유 모듈의 행복한 왕자 세 밤 번들을 재생성했다. 세 밤의 별도 설정 호출은 autoplay 기본false로 기존 수동 시작을 유지했다.

## 근거

Chrome 공식 Autoplay policy와 WebKit Auto-Play Policy Changes for macOS 검색 결과 본문 설명을 확인했다. 소리 있는 미디어의 자동재생은 사이트 사용 이력·사용자 설정·브라우저 정책에 따라 제한되므로 play Promise의 성공/실패를 실제로 확인한다. 모든 환경에서 클릭 없이 소리가 난다고 보장하지 않는다.

- https://developer.chrome.com/blog/autoplay
- https://webkit.org/blog/7734/auto-play-policy-changes-for-macos/

Modern Web Guidance audio autoplay 및 media playback permission 검색 후 accessibility 587행 전문 열람. “Announce dynamic errors via live regions”에 따라 차단과 파일 오류를 기존 role=status에서 구별해 안내한다. 원문은 accessibility-guide.md에 보존했다. 새 논문이나 음악 자산을 추가하지 않았다.

## 검증

- 전체 단위 테스트622개 통과(unit-tests.log). 실제 NotAllowedError와 취소 후 늦게 도착한 거절을 다룬2검사 추가.
- music-autoplay.mjs: 실제 시스템 Chrome에서 자동재생 허용/사용자 동작 필수 정책을 각각 지정해 검사했다. 무클릭 시작 시 Solstice의 currentTime 증가, 30% 기본음량, 마우스 이동 후 배경 transform:none, 재로드47% 음량 유지, 수동 끄기/모둠/영상/초기화 시 정지를 확인했다. 차단 환경에서 최초 자동시도 실패→합성 클릭 무시→실제 마우스/키보드/터치 재생, 오디오1개 유지 및 수업 직접 진입 무음을 확인했다(evidence.json).
- landing-autoplay.mjs: 기존 배경 영상 자동재생/지연 실패/접근성 관련 회귀 검사 통과. 새 BGM 시작 정책과 모순되던 ‘audio.play는0회’ 단정은 제거했고 영상 검사는 유지했다. 증거: ../../verify/bgm-autostart-20261115/landing-autoplay/evidence.json.

첫 새 브라우저 검사는 닫힌 설정창 안의 버튼이 visible 되기를 기다리다가 실패했다. attached 상태로 고쳤다. 다음 실행은 Document에 합성 click을 보낸 검사 때문에 기존 이야기 클릭 처리의 Element 전제가 깨졌다. 실제 화면 요소인 body에서 합성 이벤트를 보내도록 고쳤다. 최종 실행 pageerror 없음. 단위검사의 첫 실패는 공유 음악 모듈을 사용하는 세 밤 배포 번들 해시 불일치였으며 정상 빌드 후622개 통과했다. 해당 로그를 보존했다.

Chrome viewport/touch와 정책 강제 설정을 사용한 검사다. 실제 Safari/iPad·물리 스피커 청취나 개인 브라우저 자동재생 허용 상태를 확인한 것은 아니다. 사용자가 볼 로컬 서버는4173으로 유지했다.

최종 기존 음악 회귀 검사도 통과했다: 다섯 작품별 곡 전환, 음량0/100, 재로드 음량 유지, 실제 모둠/방 진입 정지와 재개, 숨김/페이지 나가기 정지, 설정 초기화, 파일404/자동재생 차단/저장 차단의 회복, 출처 링크, 작은 화면8조건을 확인했다. 과거 검사 경로에 남아 있던 줄거리 소개 건너뛰기와 첫 화면 바로가기 선택자는 현재 UI에 맞췄다. 증거: `output/verify/bgm-autostart-20261115/music/evidence.json`. 배경 영상 검사18조건 통과. discussion-bgm.mjs의 초기 음악0요청 전제는 시작 재생과 모둠 진입 이후를 구분하도록 갱신했으나 해당 전체4인 토의 스크립트는 이번에 실행하지 않았다.
