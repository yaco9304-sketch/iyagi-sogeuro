import {writeFile} from 'node:fs/promises';
import {workReadingRoutes,lessonBudgets} from '../dist/work-reading-route.js';
const titles=['이야기와 인물 만나기','인물로 판단하기','친구의 판단과 비교하기','작품의 말로 다시 설명하기'];
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readingRoute(id) {
  const work=workReadingRoutes[id];if(!work)return '';
  return `<details class="work-reading-route"><summary>책으로 더 읽고 싶다면</summary><p>이 앱에서는 전체 줄거리와 고른 대목을 읽어요. 작품 전문을 모두 싣지는 않았어요.</p><p>${escape(work.next)}</p><p>학교나 도서관에서 <strong>${escape(work.book)}</strong>을 찾아보세요. ${escape(work.bookNote)}</p><details><summary>앱이 참고한 원문 자료</summary><p>${escape(work.sourceNote)}</p><a href="${escape(work.url)}" target="_blank" rel="noopener noreferrer">${escape(work.sourceLabel)} 보기 · 새 탭</a><p>인터넷 연결이 필요해요. 자료를 열었다고 독서를 마친 것으로 기록하지 않아요.</p></details></details>`;
}
const content=`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>작품별 읽기와 4차시 운영 · 이야기 속으로</title><style>
body{margin:0;background:#fffdf7;color:#24352f;font:1.1rem/1.8 system-ui,sans-serif}main{max-width:52rem;margin:auto;padding:clamp(16px,4vw,40px)}h1{font-size:1.8rem}h2{font-size:1.5rem}h3{font-size:1.2rem}section{scroll-margin-top:24px}main>section{border-top:1px solid #8a9388;margin-top:3rem;padding-top:1rem}a{color:#743d27}a:focus-visible,summary:focus-visible{outline:3px solid currentColor;outline-offset:4px}nav{display:flex;flex-wrap:wrap;gap:8px 24px}nav a,summary{min-height:48px;align-content:center}p,li{overflow-wrap:anywhere}summary{cursor:pointer}.budget{font-size:1rem;color:#46544d}details{margin-block:1rem}li{margin-bottom:.5rem}@media print{nav{display:none}main{max-width:none;padding:0}h2,h3{break-after:avoid}details{display:block}}
</style><link rel="stylesheet" href="interface-theme.css"></head><body class="story-guide"><main><nav aria-label="프로그램으로"><a href="teacher-guide.html">교사용 안내</a><a href="classroom.html">교사 수업</a><a href="./index.html#solo">책장</a></nav><h1>작품별 읽기와 4차시 운영</h1>
<p>초등6학년, 한 작품에 혼자 하기와 모둠 활동을 합쳐 4차시로 운영하는 제안입니다. 각40분은 안내·읽기·토의·정리를 포함한 시간 예산이며 실제 학생에게 검증한 소요 시간이 아닙니다.</p>
<p>앱에는 시작부터 결말까지의 요약과 골라 옮긴 실제 대목이 있습니다. 요약은 전문이 아니고, 체험의 선택·대답은 원작에서 출발한 가상 전개입니다. 전문 완독이나 모든 역할 완주를 4차시의 필수 과제로 넣지 않습니다.</p>
<nav aria-label="작품별 운영안">${Object.entries(workReadingRoutes).map(([id,w])=>`<a href="#${id}">${escape(w.title)}</a>`).join('')}</nav>
${Object.entries(workReadingRoutes).map(([id,w])=>`<section id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${escape(w.title)}</h2><p>${escape(w.load)}</p>${w.lessons.map((text,i)=>`<section><h3>${i+1}차시 · ${titles[i]}</h3><p>${escape(text)}</p><p class="budget">${lessonBudgets[i].map(([label,minutes])=>`${label} ${minutes}분`).join(' → ')} · 합계40분</p></section>`).join('')}<h3>분량 조절과 이어 읽기</h3><p>${escape(w.adjust)}</p>${readingRoute(id)}<a href="#">작품 목록으로</a></section>`).join('')}
<section><h2>수업 전에 확인할 것</h2><ul><li>교사는 사용할 인물과 모둠 장면을 한 번 직접 진행하고, 연결·읽기 속도에 따라 위 배분을 조절합니다. 먼저 끝난 학생에게 역할 수집을 요구하지 않습니다.</li><li>토의와 원작 읽기 시간을 먼저 남기고, 시간이 부족하면 선택적인 재체험을 줄입니다. 쓰던 글과 읽던 위치를 강제로 넘기지 않습니다.</li><li>우리말 전문 읽기는 학교·도서관의 책을 함께 사용합니다. 특정 교과서나 유료 도서 구매를 전제로 하지 않습니다. 외국어 원문 링크는 초등학생용 번역본을 대신하지 않습니다.</li><li>책의 제목·옮긴이·판본·읽은 범위를 확인합니다. 같은 제목의 축약·각색본을 같은 전문으로 취급하지 않습니다. 앱과 다른 결말이나 표현은 오류로 단정하지 않고 판본 차이를 살펴봅니다.</li><li>교사 의견을 모든 학생에게 수업 중 즉시 쓰기 어렵다면 일부 글을 함께 읽고, 나머지 개별 의견은 수업 뒤에 전달합니다. 7분 안에 전원 피드백이 가능하다고 보장하지 않습니다.</li></ul><p>외부 자료는 인터넷 연결이 필요합니다. 자료 링크 클릭이나 화면 마침을 독서 완료·이해 점수로 기록하지 않습니다.</p></section></main></body></html>\n`;
await writeFile(new URL('../dist/reading-guide.html',import.meta.url),content);
console.log('Built reading-guide.html');
