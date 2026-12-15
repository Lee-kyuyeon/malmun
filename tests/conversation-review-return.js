const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+process.argv[2]);
  for(const type of ['transfer','correction','both']){
   await page.evaluate(type=>{
    say=async()=>true;S.custom=[...(S.custom||[]).filter(c=>c.id!=='review-return-card'),{id:'review-return-card',tag:'카페·식당',lvl:'A1',en:'Could I get water?',ko:'물 주세요',alts:[],note:''}];
    S.correctionReviews=type==='transfer'?[]:[{cardId:'review-return-card',lvl:'A1',sourceTag:'카페·식당',due:Date.now()-1000}];
    S.taskTransferReviews=type==='correction'?[]:[{id:'a1-nice-to-meet-you',sourceUnit:'A1·스몰토크',stage:0,due:Date.now()-1000}];
    S.focusUnit='A1·직장·면접';session=buildConversationSession();renderStep();
   },type);
   const group=page.locator('.conversation-review-group');if(type==='both')await group.locator(':scope > summary').click();
   const panels=type==='both'?['.task-transfer-review','.correction-review:not(.task-transfer-review)']:[type==='transfer'?'.task-transfer-review':'.correction-review'];
   for(const selector of panels){
    if(type==='both' && await group.getAttribute('open')===null)await group.locator(':scope > summary').click();
    const panel=page.locator(selector);await panel.locator(':scope > summary').click();
    const before=await page.evaluate(()=>JSON.stringify({transfer:S.taskTransferReviews,correction:S.correctionReviews}));
    const back=panel.getByRole('button',{name:'대화로 돌아가기'});await back.focus();await page.keyboard.press('Enter');
    assert.equal(await panel.getAttribute('open'),null,'return closes the chosen review');
    if(type==='both')assert.equal(await group.getAttribute('open'),null,'return closes the review group');
    assert.equal(await page.getByRole('button',{name:'상대의 말 듣기'}).evaluate(el=>document.activeElement===el),true,'focus returns to listening');
    assert.equal(await page.evaluate(()=>JSON.stringify({transfer:S.taskTransferReviews,correction:S.correctionReviews})),before,'return must not change review schedule or status');
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await page.evaluate(()=>{
   say=()=>new Promise(resolve=>{window.__finishPlayback=resolve;});
   S.correctionReviews=[];S.taskTransferReviews=[{id:'a1-nice-to-meet-you',sourceUnit:'A1·스몰토크',stage:0,due:Date.now()-1000}];
   S.focusUnit='A1·직장·면접';session=buildConversationSession();renderStep();
  });
  await page.waitForFunction(()=>document.querySelector('.conversation-controls button')?.disabled===true);
  const pending=page.locator('.task-transfer-review');await pending.locator(':scope > summary').click();
  const before=await page.evaluate(()=>JSON.stringify(S.taskTransferReviews));
  await pending.getByRole('button',{name:'대화로 돌아가기'}).focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('.conversation-task').evaluate(el=>document.activeElement===el),true,'pending audio falls back to the focusable conversation section');
  const playBounds=await page.getByRole('button',{name:'상대의 말 듣기'}).boundingBox();
  assert(playBounds.y>=0 && playBounds.y+playBounds.height<=700,'disabled playback control is still scrolled into view');
  assert.equal(await page.evaluate(()=>JSON.stringify(S.taskTransferReviews)),before,'pending audio must not change the review');
  await page.evaluate(()=>window.__finishPlayback(true));
  assert.deepStrictEqual(errors,[]);await context.close();console.log('review return focus and schedule: PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
