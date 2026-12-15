const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await ctx.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const input=process.argv[2];await page.goto(/^https?:\/\//.test(input)?input:'file://'+input);
  await page.evaluate(()=>{
   say=async()=>true;
   S.custom=[...(S.custom||[]),{id:'review-coexistence-card',tag:'카페·식당',lvl:'A1',en:'Could I get a glass of water?',ko:'물 한 잔 주시겠어요?',alts:[],note:''}];
   S.correctionReviews=[{cardId:'review-coexistence-card',lvl:'A1',sourceTag:'카페·식당',due:Date.now()-1000}];
   S.taskTransferReviews=[{id:'a1-nice-to-meet-you',sourceUnit:'A1·스몰토크',stage:0,due:Date.now()-1000}];
   S.focusUnit='A1·직장·면접';session=buildConversationSession();renderStep();
  });
  const grouping=page.locator('.conversation-task details').filter({has:page.getByText('지난 표현 다시 보기 · 선택',{exact:true})}).first();
  await grouping.locator(':scope > summary').click();
  const transfer=grouping.locator('.task-transfer-review');
  const correction=grouping.locator('.correction-review:not(.task-transfer-review)');
  assert.equal(await transfer.count(),1,'a due cross-context review is reachable');
  assert.equal(await correction.count(),1,'a due AI suggestion review is reachable at the same time');
  await transfer.locator('summary').click();
  const privateAttempt='coexistence private response 9713';
  await transfer.locator('textarea').fill(privateAttempt);
  await transfer.getByRole('button',{name:'표현 확인하기'}).click();
  assert((await transfer.innerText()).includes('Nice to meet you'));
  await correction.locator('summary').click();
  await correction.locator('textarea').fill(privateAttempt);
  await correction.getByRole('button',{name:'저장한 표현 확인'}).click();
  assert((await correction.innerText()).includes('Could I get a glass of water?'));
  const state=await page.evaluate(()=>{flushSave();return {transfer:S.taskTransferReviews,correction:S.correctionReviews,saved:localStorage.getItem('malmun.v1')};});
  assert.equal(state.transfer.length,1);assert.equal(state.correction.length,1);
  assert.equal(state.transfer[0].lastReview.typed,true);assert.equal(state.correction[0].lastPractice.attempted,true);
  assert(!state.saved.includes(privateAttempt),'the two review answers must not be persisted');
  assert.deepStrictEqual(errors,[]);
  await ctx.close();console.log('coexisting due reviews: PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
