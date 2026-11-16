# 선택 결과 이미지 제작 기록

Google Flow의 Nano Banana Pro 표시 모델을 ego lite로 조작해 생성했다. 내부 모델 ID는 미확인이다. 출력은 16:9·요청당 1장, 원본 다운로드 1376×768 JPEG다. 실제 비용은 확인하지 않았고, 화면에는 요청당 0크레딧이 표시됐다.

**현재 원본 20장 확보, 제외 5장, 장면 후보 15장. 목표 20개 장면 중 5개 미완료.** 후보는 제품에 적용하지 않았다. 일부 원본의 Flow 모서리 표시는 아직 편집하지 않았다.

[Flow 프로젝트](https://flow.google.com/project/3f5f1bf9-c20a-47e7-861a-bee7bed60d03) · [프롬프트·참조·해시·판정](production.json)

## 장면 후보

| 작품 | 분기 | 원본 |
|---|---|---|
| 홍길동전 | `father.listen` | [H01](originals/H01-father-listens-v1.jpg) |
| 홍길동전 | `father.rule` | [H02](originals/H02-father-rule-v1.jpg) |
| 홍길동전 | `father.comfort` | [H03](originals/H03-father-comfort-v1.jpg) |
| 토끼전 | `plea.plead` | [T04](originals/T04-v1.jpg) |
| 행복한 왕자 | `ruby-answer.accept` | [P01](originals/P01-v1.jpg) |
| 행복한 왕자 | `ruby-answer.decline` | [P02](originals/P02-v1.jpg) |
| 행복한 왕자 | `gold-answer.give after eyesGiven=2` | [P04](originals/P04-v1.jpg) |
| 만년 샤쓰 | `teacher.allow` | [S01](originals/S01-v1.jpg) |
| 만년 샤쓰 | `teacher.listen` | [S02](originals/S02-v1.jpg) |
| 만년 샤쓰 | `teacher.question` | [S03](originals/S03-v1.jpg) |
| 만년 샤쓰 | `next-explain.limit` | [S04](originals/S04-v1.jpg) |
| 벌거벗은 임금님 | `report.truth` | [E01](originals/E01-v1.jpg) |
| 벌거벗은 임금님 | `king.question` | [E02](originals/E02-v1.jpg) |
| 토끼전 | `relay.check` | [T02b](originals/T02b-v1.jpg) |
| 토끼전 | `escort.delay` | [T03b](originals/T03b-v1.jpg) |

## 미완료 장면

| 작품 | 항목 | 상태 |
|---|---|---|
| 홍길동전 | `H04b` / `mother-reply.why` | 프롬프트 준비, 미제출 |
| 토끼전 | `T01b` / `refusal.relay` | 프롬프트 준비, 미제출 |
| 행복한 왕자 | `P03b` / `eye-answer.deliver after ruby delivery` | 프롬프트 준비, 미제출 |
| 벌거벗은 임금님 | `E03` / `king.delay` | 사용량 한도로 실패 |
| 벌거벗은 임금님 | `E04` / `last.pause` | 프롬프트 준비, 미제출 |

## 제외와 생성 중단

H04·T01·T02·T03은 업로드한 참조를 명시적으로 선택하지 않은 문제가 있었다. T03의 실제 첨부를 내려받아 H03임을 확인했다. 다른 세 요청의 실제 첨부는 미확인으로 정정했다. 원본·의도한 참조·실패 이력을 보존하고 T02b·T03b는 올바른 참조로 다시 생성했다. H04b·T01b는 아직 미생성이다.

P03은 전신 동상 대신 흉상이 되어 제외했다. P04의 전신 구도를 참조하는 보완 프롬프트 P03b를 준비했지만 한도 때문에 제출하지 않았다.

E03 요청은 "사용량 한도에 도달했습니다"라는 메시지와 함께 실패했다. 해당 요청에 요금이 청구되지 않았다는 표시를 확인했다. 재시도·모델 변경·추가 결제는 하지 않았다. [한도 메시지](flow-usage-limit-snapshot.txt)를 남겼고 브라우저 제어를 사용자에게 넘겼다.

이 기록은 생성 후보 확보와 메인 시각 확인이다. 외부 모델 검수, 새 문학 근거 검증, 제품 적용, 학습효과 검증을 완료했다는 뜻은 아니다.
