const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'B1'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  await page.evaluate(()=>{flushCelebration=()=>{};say=async()=>true;S.pendingSession=null;startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'));});
  const answer=page.getByRole('textbox',{name:'직접 답하기'});
  await answer.fill('Hot milk, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();
  const other=page.getByRole('button',{name:'다른 주문 상황으로 계속'});assert(await other.isVisible());await other.click();
  await page.getByRole('button',{name:'다음 대화'}).click();
  assert.equal(await page.evaluate(()=>S.pendingSession.immersiveEpisodeChoices.cafe),'other','only the explicit branch choice is checkpointed');
  assert((await page.locator('.step-purpose').innerText()).includes('원하는 음료 크기'));
  await page.locator('details.conversation-help > summary').click();await page.getByRole('button',{name:'영어 보기'}).click();
  assert((await page.locator('#conversation-transcript').innerText()).includes('What size would you like?'));
  await answer.fill('A medium, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  await answer.fill('I do not have the app.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  await page.locator('details.conversation-help > summary').click();await page.getByRole('button',{name:'영어 보기'}).click();
  assert((await page.locator('#conversation-transcript').innerText()).includes('Your drink is ready.'));
  assert(!JSON.stringify(await page.evaluate(()=>S.pendingSession)).includes('Hot milk, please.'),'the answer itself is not persisted');
  const saved=await page.evaluate(()=>JSON.stringify(S.pendingSession));
  await page.evaluate(saved=>{S.pendingSession=JSON.parse(saved);resumeSessionNext=true;const app=document.querySelector('#app');app.replaceChildren();viewLearnStart(app);},saved);
  await page.locator('details.conversation-help > summary').click();await page.getByRole('button',{name:'영어 보기'}).click();
  assert((await page.locator('#conversation-transcript').innerText()).includes('Your drink is ready.'),'resuming preserves the chosen context');
  assert.deepStrictEqual(errors,[]);await context.close();console.log('explicit cafe branch and resume PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
