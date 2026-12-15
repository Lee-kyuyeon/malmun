const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A2'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  // The lesson is chosen for a due legacy review at A2·취미·여가 or a due
  // transfer review at A2·전화·약속. Both are independently legitimate.
  const seed=async({legacy,transfer,focus=false,pending=false})=>page.evaluate(({legacy,transfer,focus,pending})=>{
   S.level='A2';S.pendingSession=null;S.focusUnit=null;S.rotation={A2:'A2·스몰토크'};
   S.conversationReviews=legacy?[{text:'Sounds good',unit:'A2·스몰토크',due:Date.now()-10000}]:[];
   S.taskTransferReviews=transfer?[{id:'a2-see-you-there',sourceUnit:'A2·직장·면접',due:Date.now()-10000,stage:0}]:[];
   if(focus)S.focusUnit='A2·쇼핑';
   if(pending){S.focusUnit='A2·쇼핑';session=buildConversationSession();rememberSession(0);}
   const app=document.querySelector('#app');app.replaceChildren();viewHome(app);
   return {legacyDue:S.conversationReviews[0]?.due,transferDue:S.taskTransferReviews[0]?.due};
  },{legacy,transfer,focus,pending});

  const both=await seed({legacy:true,transfer:true});
  assert((await page.locator('.learning-focus').innerText()).includes('전화·약속'));
  assert.equal(await page.locator('.review-offer').count(),1);
  await page.getByRole('button',{name:'다음에 다시 만나기'}).click();
  const afterTransfer=await page.evaluate(()=>({legacyDue:S.conversationReviews[0].due,transferDue:S.taskTransferReviews[0].due,
   legacyCount:S.conversationReviews.length,transferCount:S.taskTransferReviews.length,next:conversationNextUnit(buildCurriculum()).id}));
  assert.equal(afterTransfer.legacyDue,both.legacyDue,'deferring the selected transfer must not defer the unrelated legacy review');
  assert(afterTransfer.transferDue>Date.now(),'the selected transfer review must be deferred');
  assert.equal(afterTransfer.legacyCount,1);assert.equal(afterTransfer.transferCount,1);
  assert.equal(afterTransfer.next,'A2·취미·여가','a different due review becomes the next lesson');
  assert((await page.locator('.learning-focus').innerText()).includes('취미·여가'));
  assert.equal(await page.locator('.review-offer').count(),1,'the remaining legacy review is offered for its own lesson');
  await page.getByRole('button',{name:'다음에 다시 만나기'}).click();
  const afterLegacy=await page.evaluate(()=>({legacyDue:S.conversationReviews[0].due,transferDue:S.taskTransferReviews[0].due}));
  assert(afterLegacy.legacyDue>Date.now());assert.equal(afterLegacy.transferDue,afterTransfer.transferDue);
  assert.equal(await page.locator('.review-offer').count(),0);

  const onlyTransfer=await seed({legacy:false,transfer:true});
  assert((await page.locator('.learning-focus').innerText()).includes('전화·약속'));
  assert.equal(await page.locator('.review-offer').count(),1,'a transfer-only selection must be deferable from home');
  await page.getByRole('button',{name:'다음에 다시 만나기'}).click();
  assert(await page.evaluate(due=>S.taskTransferReviews[0].due>due,onlyTransfer.transferDue));
  assert.equal(await page.locator('.review-offer').count(),0);

  const onlyLegacy=await seed({legacy:true,transfer:false});
  assert((await page.locator('.learning-focus').innerText()).includes('취미·여가'));
  assert.equal(await page.locator('.review-offer').count(),1,'the original legacy review offer remains available');
  await page.getByRole('button',{name:'다음에 다시 만나기'}).click();
  assert(await page.evaluate(due=>S.conversationReviews[0].due>due,onlyLegacy.legacyDue));
  assert.equal(await page.locator('.review-offer').count(),0);

  for(const values of [{legacy:false,transfer:false},{legacy:true,transfer:true,focus:true},{legacy:true,transfer:true,pending:true}]){
   const before=await seed(values);
   assert.equal(await page.locator('.review-offer').count(),0,'no offer should be shown without a selected review or during explicit selection/resumption');
   const after=await page.evaluate(()=>({legacyDue:S.conversationReviews[0]?.due,transferDue:S.taskTransferReviews[0]?.due}));
   assert.deepStrictEqual(after,before,'drawing home must not alter saved review schedules');
  }
  assert.deepStrictEqual(errors,[]);await context.close();console.log('home review selection and deferral PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
