import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = '/Users/yaco/orca/projects/이야기속으로(가칭)/';
const base = root + 'output/assets/branch-flow-2026-11-16/';
const file = base + 'production.json';
const tileImage = "css=img[alt='사용자 이미지를 표시하는 타일'] >> nth=0";

export async function collect(page, id) {
  const record = JSON.parse(await readFile(file, 'utf8')).items.find(item => item.id === id);
  if (record.status !== 'submitted') throw Error('This item is not awaiting a result; no duplicate download.');
  await page.waitForFunction(() => !/\b\d{1,3}%/.test(document.body.innerText), undefined, { timeout: 45000 });
  const text = await page.evaluate(() => document.body.innerText);
  if (/생성 실패|문제가 발생|너무 많은 요청|할당량|사용량 (?:제한|한도)|사람인지 확인/.test(text)) throw Error('Flow reported a limit or failure; inspect the page before continuing.');
  const first = await page.evaluate(() => { const image = document.querySelector('flow-image-tile img'); return image ? new URL(image.src).pathname : null; });
  if (!first || first === record.previous_first_tile_asset) throw Error('A new result is not visible; inspect the page instead of downloading an earlier result.');
  await page.hover(tileImage, { label: '생성한 장면 원본 회수' });
  await page.click("css=flow-image-tile button[aria-label='옵션 더보기'] >> nth=0", { label: '장면 다운로드 메뉴' });
  await page.hover("loc=role:menuitem[name*='다운로드']", { label: '원본 해상도 선택' });
  await page.waitForSelector("loc=role:menuitem[name*='원본 크기']", { state: 'visible' });
  const pending = page.waitForEvent('download', { timeout: 30000 });
  await page.click("loc=role:menuitem[name*='원본 크기']", { label: '생성 원본 저장' });
  const download = await pending, path = `output/assets/branch-flow-2026-11-16/originals/${id}-v1.jpg`;
  await download.saveAs(root + path);
  const bytes = await readFile(root + path), data = JSON.parse(await readFile(file, 'utf8'));
  Object.assign(data.items.find(item => item.id === id), {
    status: 'downloaded', original_path: path, downloaded_at: new Date().toISOString(),
    sha256: createHash('sha256').update(bytes).digest('hex'), download_suggested_filename: download.suggestedFilename(),
  });
  await writeFile(file, JSON.stringify(data, null, 2) + '\n');
  console.log({ downloaded: id, bytes: bytes.length });
}

export async function submit(page, id, { reuse = false, existing = false } = {}) {
  const data = JSON.parse(await readFile(file, 'utf8')), item = data.items.find(item => item.id === id);
  if (item.status !== 'prepared') throw Error(`${id} is not a prepared item; no duplicate submission.`);
  if (reuse) {
    await page.hover(tileImage, { label: '같은 장면의 다음 반응 준비' });
    await page.click("css=flow-image-tile button[aria-label='프롬프트 재사용'] >> nth=0", { label: '기존 참조와 설정 재사용' });
  } else {
    if (await page.evaluate(() => Boolean(document.querySelector('flow-base-prompt-box img.chip-image')))) await page.click("button[aria-label='프롬프트 지우기']", { label: '이전 첨부 참조 초기화' });
    await page.click("button[aria-label='프롬프트 상자에 소재 추가']", { label: '다음 작품 장면 참조' });
    if (!existing) {
    const pending = page.waitForFileChooser({ timeout: 10000 });
    await page.click("loc=role:button[name*='미디어 업로드']", { label: '기존 삽화 참조 업로드' });
    const chooser = await pending; await chooser.setFiles(root + item.references[0].path);
    }
    const name = item.references[0].path.split('/').at(-1);
    await page.fill("input[placeholder='애셋 검색']", name);
    await page.waitForFunction(name => [...document.querySelectorAll('[role=option]')].some(e => e.textContent.includes(name) && e.querySelector('img')?.naturalWidth > 0), name, { timeout: 20000 });
    await page.click(`loc=role:option[name*="${name}"]`, { label: '업로드 파일을 명시적으로 선택' });
  }
  await page.waitForFunction(() => document.querySelectorAll('flow-base-prompt-box img.chip-image').length === 1 && document.querySelector('flow-base-prompt-box img.chip-image').naturalWidth > 0, undefined, { timeout: 10000 });
  const attached = await page.evaluate(() => [...document.querySelectorAll('flow-base-prompt-box img.chip-image')].map(i => ({ path: new URL(i.src).pathname, width: i.naturalWidth })));
  if (attached.length !== 1) throw Error('Expected exactly one reference attachment; submission stopped.');
  item.actual_reference_ui_asset = attached[0].path;
  item.reference_confirmation = reuse ? 'Reused the previous generation prompt and its single reference' : 'Explicitly selected the intended filename in the picker; exactly one attached chip';
  await page.fill("[contenteditable='true'][role='textbox']", item.prompt);
  item.previous_first_tile_asset = await page.evaluate(() => { const image = document.querySelector('flow-image-tile img'); return image ? new URL(image.src).pathname : null; });
  await page.click("button[aria-label='생성 시작']", { label: '선택 결과 장면 한 장 생성' });
  item.status = 'submitted'; item.submitted_at = new Date().toISOString();
  await writeFile(file, JSON.stringify(data, null, 2) + '\n');
  console.log({ submitted: id });
}
