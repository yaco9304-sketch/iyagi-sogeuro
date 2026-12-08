import assert from 'node:assert/strict';

export async function openReplyFromNewBrowser(browser, writing, origin, roomCode, question) {
  await writing.getByRole('button', {name:'답장을 다시 열 복구코드 받기'}).click();
  const result = writing.getByRole('status').filter({hasText:'방 코드'}).filter({hasText:'복구코드'});
  await result.waitFor();
  const codes = /방 코드\s*(\d{6})\s*\/\s*복구코드\s*(\d{6})/u.exec(await result.innerText());
  assert.equal(codes?.[1],roomCode);
  const context = await browser.newContext({viewport:{width:1024,height:768}});
  try {
    const page = await context.newPage();
    await page.goto(origin + '/#class-recover');
    await page.locator('#class-recovery-room').fill(roomCode);
    await page.locator('#class-recovery-code').fill(codes[2]);
    await page.locator('#class-recover button[type=submit]').click();
    await page.waitForURL('**/#records');
    await page.getByRole('button',{name:'선생님 답장 보기'}).click();
    await page.getByRole('dialog',{name:/수업에서 받은 답장/}).getByText(question,{exact:true}).waitFor();
  } finally { await context.close(); }
}
