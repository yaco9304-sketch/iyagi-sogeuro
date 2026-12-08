import {writeFile} from 'node:fs/promises';
import {workReadingRoutes,lessonBudgets} from '../dist/work-reading-route.js';
const titles=['줄거리와 인물 살피기','인물이 되어 선택하기','친구가 고른 말과 견주기','작품 속 말을 짚어 내 생각 설명하기'];
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readingRoute(id) {
  const work=workReadingRoutes[id];if(!work)return '';
  return `<details class="work-reading-route"><summary>책으로 이어 읽기</summary><p>앱에서는 처음부터 끝까지의 줄거리와 원작에서 고른 대목을 읽어요. 작품 전체는 책으로 이어 읽을 수 있어요.</p><p>${escape(work.next)}</p><p>학교나 도서관에서 <strong>${escape(work.book)}</strong> 작품을 찾아보세요. ${escape(work.bookNote)}</p><details><summary>앱에서 참고한 원문</summary><p>${escape(work.sourceNote)}</p><a href="${escape(work.url)}" target="_blank" rel="noopener noreferrer">${escape(work.sourceLabel)} 보기 (새 탭)</a><p>인터넷에 연결하면 자료를 볼 수 있어요. 앱의 읽기 기록은 이 링크를 열어도 바뀌지 않아요.</p></details></details>`;
}
function lessonFlow(work, index, text) {
  const budget = work.lessonBudgets?.[index] ?? lessonBudgets[index];
  const minutes = parts => parts.map(([name, time]) => escape(name) + ' ' + time + '분').join(', ') + ' (총 40분)';
  if (index !== 2) return '<p>' + escape(text) + '</p><p class="budget">' + minutes(budget) + '</p>';
  return '<p>수업 관리에서 이번 시간에 진행할 방식 하나를 고릅니다.</p>'
    + '<h4>같은 인물 맡기</h4><p>' + escape(text) + '</p><p class="budget">' + minutes(budget) + '</p>'
    + '<h4>서로 다른 인물 맡기</h4><p>네 명이 두 쌍으로 나뉩니다. 각 쌍에서 내 차례에 말이나 행동을 고르고, 짝이 보낸 말을 읽고 답합니다. 기다리는 학생은 ‘지금까지 오간 말’에서 자기 인물이 들은 말을 되짚습니다.</p>'
    + '<p>' + escape(work.pairLesson) + '</p><p>먼저 끝난 쌍은 원작을 읽습니다. 네 명 모두 원작을 열어 읽으면 두 쌍의 결말을 비교합니다. 시간이 모자라면 지금 오간 말 하나를 나누고 다음 시간에 이어갑니다.</p>'
    + '<p class="budget">수업 참가 5분, 두 쌍의 장면 대화 20분, 결말과 원작 읽기 10분, 두 쌍의 토의 5분 (총 40분)</p>';
}
const content=`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>작품별 4차시 수업안 (이야기 속으로)</title><style>
body{margin:0;background:#fffdf7;color:#24352f;font:1.1rem/1.8 system-ui,sans-serif}main{max-width:52rem;margin:auto;padding:clamp(16px,4vw,40px)}h1{font-size:1.8rem}h2{font-size:1.5rem}h3{font-size:1.2rem}section{scroll-margin-top:24px}main>section{border-top:1px solid #8a9388;margin-top:3rem;padding-top:1rem}a{color:#743d27}a:focus-visible,summary:focus-visible{outline:3px solid currentColor;outline-offset:4px}nav{display:flex;flex-wrap:wrap;gap:8px 24px}nav a,summary{min-height:48px;align-content:center}p,li{overflow-wrap:anywhere}summary{cursor:pointer}.budget{font-size:1rem;color:#46544d}details{margin-block:1rem}li{margin-bottom:.5rem}@media print{nav{display:none}main{max-width:none;padding:0}h2,h3{break-after:avoid}details{display:block}}
</style><link rel="stylesheet" href="interface-theme.css"></head><body class="story-guide"><main><nav aria-label="프로그램으로"><a href="teacher-guide.html">교사용 안내</a><a href="classroom.html">교사 수업</a><a href="./index.html#solo">책장</a></nav><h1>작품별 4차시 수업안</h1>
<p>초등학교 6학년이 한 작품을 혼자 체험하고 모둠에서 이야기하는 4차시 수업안입니다. 차시마다 수업 안내부터 읽기, 토의와 정리까지 40분을 배정했습니다. 실제 학생이 걸린 시간은 아직 확인하지 않았습니다.</p>
<p>앱에는 처음부터 결말까지의 줄거리와 원작에서 골라 옮긴 대목이 있습니다. 학생이 체험에서 고른 말과 그에 대한 반응은 원작을 바탕으로 새로 쓴 이야기입니다. 작품 전체를 읽거나 다른 역할로 체험하는 일은 수업 뒤에 이어서 할 수 있습니다.</p>
<nav id="work-index" tabindex="-1" aria-label="작품별 운영안">${Object.entries(workReadingRoutes).map(([id,w])=>`<a href="#${id}">${escape(w.title)}</a>`).join('')}</nav>
${Object.entries(workReadingRoutes).map(([id,w])=>`<section id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${escape(w.title)}</h2><p>${escape(w.load)}</p>${w.lessons.map((text,i)=>`<section><h3>${i+1}차시. ${titles[i]}</h3>${lessonFlow(w,i,text)}<a href="#work-index">작품 목록으로</a></section>`).join('')}<h3>분량 조절과 이어 읽기</h3><p>${escape(w.adjust)}</p>${readingRoute(id)}<a href="#work-index">작품 목록으로</a></section>`).join('')}
<section><h2>수업 전에 확인할 것</h2><ul><li>교사는 수업에서 쓸 인물과 모둠 장면을 한 번 직접 진행해 봅니다. 접속에 걸리는 시간과 학생의 읽는 속도에 맞춰 시간을 조절합니다. 먼저 끝난 학생은 읽던 작품을 더 읽을 수 있습니다.</li><li>토의와 원작 읽기 시간을 먼저 확보합니다. 시간이 부족하면 다른 경로를 체험하는 시간을 줄여 학생이 글을 쓰고 읽던 곳에서 이어 갈 시간을 남깁니다.</li><li>우리말로 작품 전체를 읽을 때는 학교나 도서관에 있는 책을 씁니다. 학생이 읽기 쉬운 번역본을 골라 주세요. 수업은 특정 교과서나 유료 도서를 따로 사지 않아도 진행할 수 있습니다.</li><li>읽은 책의 제목과 옮긴이를 적고, 어느 판본의 어디까지 읽었는지 확인합니다. 일부를 줄이거나 각색한 책도 있으니 같은 제목이어도 내용을 확인합니다. 앱과 결말이나 표현이 다르면 판본에 따라 어떻게 달라졌는지 살펴봅니다.</li><li>의견을 나누는 7분 안에 학생 모두에게 개별 의견을 주기 어렵다면, 수업에서는 몇 편을 함께 읽고 나머지 학생에게는 수업 뒤 의견을 전합니다.</li></ul><p>외부 자료를 열려면 인터넷에 연결해야 합니다. 외부 자료 링크를 누르거나 앱 화면을 끝까지 봐도 독서 완료 기록이나 이해 점수가 생기지 않습니다.</p></section></main></body></html>\n`;
await writeFile(new URL('../dist/reading-guide.html',import.meta.url),content);
console.log('Built reading-guide.html');
