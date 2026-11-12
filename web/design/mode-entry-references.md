# 싱글·멀티 진입 방식 참고

확인일: 2026-10-29. 이야기 속으로의 랜딩 메뉴를 줄이면서 참고한 자료다.

| 게임 | 자료에서 확인한 진입 방식·공통 구조 | 이번 설계에서 참고한 점 |
|---|---|---|
| Stardew Valley | 타이틀에서 `New`와 `Co-op`으로 진입을 나누며, 멀티 새 게임은 `Co-op → Host → Host New Farm`으로 진행한다. | 첫 화면에서는 참여 방식을 고르고, 방을 만들고 참가하는 절차는 다음 화면에서 다룬다. |
| Baldur's Gate 3 | 메인 메뉴의 `Multiplayer`에서 멀티 메뉴를 열고, 크로스플레이 탭에서 방 생성 또는 참가를 진행한다. | 첫 화면의 모드 진입과 이후의 방 설정을 분리한다. |
| Wildermyth | 개발사의 2021년 멀티플레이 공지는 싱글과 멀티의 기본 구조를 공유하며, 여러 플레이어가 영웅을 제어한다는 차이를 설명한다. | 우리 프로그램에서도 공통 사건과 학습과정을 유지하고, 인물을 맡는 주체를 다르게 한다. |

## 이번 변경

- 랜딩의 싱글·멀티는 같은 강조 수준의 작은 메뉴 두 개로 유지한다.
- 큰 장식 그림을 작은 인물 아이콘으로 바꾸고, 제목·짧은 설명·진입 화살표를 남긴다.
- 데스크톱 기준 메뉴 묶음의 최대 폭은 840px, 카드의 기본 최소 높이는 104px로 정했다. 작은 화면에서는 위아래로 배치한다.
- 이 크기는 참고 게임에서 측정한 값이 아니다. 이야기 속으로의 제목·삽화·조작 영역 사이 비중을 조정한 설계값이다.
- 실제 방 만들기·참가는 이후 멀티 구현에서 다룬다. 이번 변경은 기존 모드별 준비 안내를 유지한다.

## 출처

- [Stardew Valley Wiki: Multiplayer](https://stardewvalleywiki.com/Multiplayer), Start a new multiplayer world.
- [Larian Studios: Cross-play, Hosting or Joining a Game](https://larian.com/support/faqs/cross-play-hosting-or-joining-a-game_117), Creating a Cross-Play Lobby 및 Joining a Cross-Play Lobby.
- [Worldwalker Games: Wildermyth Multiplayer Update](https://store.steampowered.com/news/app/763890/view/2993179431520173627), 2021-04-02 개발사 공지. 싱글·멀티의 공통 구조에 대한 근거이며 현재 메뉴의 시각 배치를 확인한 자료는 아니다.
