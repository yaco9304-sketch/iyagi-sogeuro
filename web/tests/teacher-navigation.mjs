const stages={create:'before',recover:'before',prepare:'before',key:'before',monitor:'during',writing:'after',storage:'after'};
export async function openTeacherTask(page,task){
 await page.locator('#teacher-management, [data-teacher-screen]').first().waitFor();
 const management=page.locator('#teacher-management');
 if(await management.isVisible())await management.click();
 await page.locator('[data-teacher-screen]').waitFor();
 for(let i=0;i<8 && await page.locator('[data-teacher-back]').count();i++)await page.locator('[data-teacher-back]').click();
 if(task==='home')return;
 await page.locator(`[data-teacher-view="${stages[task]||task}"]`).click();
 if (task === 'create' && await page.locator('#create').isVisible()) return;
 if(stages[task])await page.locator(`[data-teacher-view="${task}"]`).click();
}
