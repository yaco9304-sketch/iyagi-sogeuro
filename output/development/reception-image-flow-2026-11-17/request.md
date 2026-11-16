# 사용자 승인 추가 이미지: P06 금박을 받은 아이들

메인은 문학 수용 연결과 행동·반응·후속 사건 확장을 구현 중이다. 사용자가 “추가로 필요한 이미지는 에고라이트 활용해서 구글 플로우에서 제작해.”라고 지시했다. 앞선 이미지 제작의 GPT-6.1 Terra, medium 지시를 적용한다. 실제 실행 모델을 확인해 기록하고 다른 모델의 작업을 Terra라고 쓰지 말라.

이번 일은 이미지 제작만이다. 코드·전역 목록·다른 작업자의 원본이나 production.json·git·배포는 수정하지 않는다. 허용 쓰기 경로는 output/assets/reception-flow-2026-11-17/와 output/development/reception-image-flow-2026-11-17/뿐이다. 메인은 이 폴더의 request.md와 launch.json을 관리한다. 제품 적용·컷편집·전역 미디어 등록은 메인이 한다.

## 실제로 필요한 장면과 시점

행복한 왕자 새 v3의 gold-answer.give에서 제비가 실제로 금박을 전달한 다음, 제비만 gold-observe 노드에서 보는 아이들의 얼굴과 거리. 왕자에게 아직 보고하지 않은 사적 관찰이다. 왕자 쪽 화면에는 적용하지 않는다. 왕자 회색 동상 그림 P04는 이미 있고, 이 제작은 이를 대체하지 않는다.

원작 근거: evidence/literature/phase37/happy-prince.txt 882~892행, 금박을 받은 아이들의 얼굴에 생기가 돌고 거리에서 웃으며 빵이 생겼다고 말함. 학생의 거절 뒤 불행을 보여 주는 신규 인과는 만들지 않는다. 낭만화된 구호 사진이나 비참함·공포·공개 망신을 연출하지 않는다.

## 제작 지시

ego-browser 스킬을 읽고 실제 ego-browser skill 가이드에 따라 **Google Flow UI**로만 생성한다. 직접 image_gen이나 다른 사이트·API로 대체하지 않는다. 기존 이미지 작업 TaskSpace9가 존재하면 현재 상태·소유권을 확인하고 같은 공간에 새 탭을 열어 이어 간다(기존 사용자 탭 보존). 다른 작업자가 제어 중이면 임의 탈취하지 말고 Orca ask로 알린다. 기존 공간이 닫혀 없으면 이번 작업 공간 하나를 만들고 p1을 사용한다. 로그인·CAPTCHA는 사용자에게 handOff하고 기다린다. 프로필·계정·결제·영구 권한 설정을 바꾸지 않는다.

참조는 먼저 직접 열어 시각 확인한다. 스타일과 도시 참고: web/dist/assets/scenes/prince-writer-observation-v1.png 및 output/assets/branch-flow-2026-11-16/originals/P04-v1.jpg. 정확한 파일이 없다면 추정하지 말고 메인에게 알린다. 참조 입력은 UI에서 실제 파일을 첨부했는지 확인하고 파일명·SHA256을 기록한다.

영어 프롬프트의 초안(참조 확인 후 구체화 가능):

Create one 16:9 storybook illustration in the same restrained watercolor washes and fine ink linework as the reference images. A quiet late-19th-century European city street at dusk, viewed from the returning swallow's low hovering viewpoint. Two children in simple worn period wool clothing have just received small thin leaves of gold from the Happy Prince. One child holds a small gold leaf carefully in cupped hands; the other looks up with a modest, relieved smile. Their faces have a little warmth and life, while the blue-gray stone street and muted ochre window light remain consistent with the established city. Natural anatomy, grounded feet, clear hands, readable expressions, calm dignity. No modern zippers, sneakers, plastic, electric signage, logos, captions, text, coins raining from the sky, palace interiors, extra statues, suffering spectacle, or grotesque imagery. Do not include the statue or imply that the blind prince can see this private observation. Preserve the reference's handmade watercolor-and-ink texture, not anime, glossy 3D, or photorealism. Keep important faces and hands clear of the outer edges; leave a little expendable paving near the lower right for safe edge trimming if needed.

실제 Flow 화면에서 품질이 높은 이미지용 모델을 확인한다. UI의 이미지 모델명과 세션의 추론 모델명은 구별한다.

## 속도·수량·완료 기준

한 번에1장. 완료·실패를 확인한 뒤 필요한 보정만 순차 진행한다. 사용량 제한·권한 경고·크레딧 차단이 나오면 중단하고 원문·화면을 보존해 보고한다. 새 계정·새 공간으로 제한을 우회하거나 무한 재시도하지 않는다. 우선 후보1장을 만들고 직접 시각 확인한다. 손·복식·시점·참조 화풍이 뚜렷하게 잘못되면 이유를 기록하고 한 차례 보완할 수 있다.

원본 다운로드, 영어 프롬프트 전문, 참조 파일·해시, 실제 UI 모델, 계정 권리 확인 범위(미확인 추정 금지), 생성 성공/실패·선택 이유, 스크린샷·snapshot, 산출물 해시를 production.json/status.md에 기록한다. 원본의 Flow 표시는 보존한다. 메인은 별도 파생본에서 가장자리 컷편집을 검토한다.

완료 시 Orca worker_done으로 파일·확인 결과·한계를 보고한다. 실제 사용자/교실 효과·외부 검수 통과를 주장하지 않는다.
