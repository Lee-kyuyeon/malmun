const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'B1'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  await page.evaluate(()=>{flushCelebration=()=>{};window.spoken=[];say=async text=>{window.spoken.push(text);return true;};S.pendingSession=null;startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'));});
  assert.equal(await page.evaluate(()=>[...document.querySelector('.conversation-task').childNodes].some(n=>n.nodeType===Node.TEXT_NODE && n.textContent.trim()==='null')),false,'optional scene annotations must not render null text');
  await page.waitForTimeout(400);assert.deepStrictEqual(await page.evaluate(()=>window.spoken),[],'the learner chooses between the summary and the original');
  await page.getByRole('button',{name:'짧은 요약 먼저 듣기 · 선택'}).click();
  assert.deepStrictEqual(await page.evaluate(()=>window.spoken),[await page.evaluate(()=>IMMERSIVE_LISTENING_BRIDGES.cafe[0].en)]);
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('Iced, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  const first=await page.evaluate(()=>session.integrated.listen[0]);assert.equal(first.heard,false,'hearing only a summary is not counted as the full recording');assert.equal(first.summaryHeard,true,'the summary is reported separately');assert.equal(first.hinted,true);
  await page.evaluate(()=>{S.pendingSession=null;window.spoken=[];startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'));});
  await page.locator('details.conversation-help > summary').click();await page.locator('details.immersive-listening > summary').click();
  await page.getByRole('button',{name:'1번째 부분 듣기'}).click();
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('Iced, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  assert.equal(await page.evaluate(()=>session.integrated.listen[0].heard),false);assert.equal(await page.evaluate(()=>session.integrated.listen[0].partialHeard),true,'partial playback is reported separately');
  await page.evaluate(()=>{S.pendingSession=null;window.spoken=[];startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'));});
  await page.getByRole('button',{name:'상대의 말 듣기'}).click();
  assert.equal(await page.evaluate(()=>window.spoken[0]),await page.evaluate(()=>EPISODES.find(e=>e.id==='cafe').scenes[0].lines[0].en));
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('Iced, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  assert.equal(await page.evaluate(()=>session.integrated.listen[0].heard),true,'the complete original is recorded as played');
  await page.evaluate(()=>{S.pendingSession=null;S.level='B2';S.focusUnit='B2·집·생활';session=buildConversationSession();renderStep();});
  assert.equal(await page.evaluate(()=>[...document.querySelector('.conversation-task').childNodes].some(n=>n.nodeType===Node.TEXT_NODE && n.textContent.trim()==='null')),false,'an optional bridge must not render null text');
  assert.deepStrictEqual(errors,[]);await context.close();console.log('optional listening bridge and original playback PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
