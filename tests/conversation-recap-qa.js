// Only claim cross-context review when the scheduler has an eligible same-level scene.
const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({...devices['Pixel 7']});
  await ctx.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({onboarded:true,level:'B2'})));
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+process.argv[2]);
  async function recap(id,activeLevel){
   return page.evaluate(({id,activeLevel})=>{S.level=activeLevel||id.split('·')[0];S.focusUnit=id;session=buildConversationSession();session.storyViewed=true;session.i=session.steps.length;renderRecap();return document.querySelector('#app').innerText;},{id,activeLevel});
  }
  const singleton=await recap('B2·스몰토크');
  assert(singleton.includes("I'm up for it"));
  assert(singleton.includes('표현을 다시 들어 볼 수 있어요.'));
  assert(!singleton.includes('관련 대화에서 다시 만날 수 있어요.'));
  assert(singleton.includes('AI 상황극 둘러보기'));
  assert(!singleton.includes('배운 표현으로 AI와 대화'));
  const related=await recap('B1·스몰토크');
  assert(related.includes('관련 대화에서 다시 만날 수 있어요.'));
  assert(related.includes('AI 상황극 둘러보기'));
  const crossLevelOnly=await recap('B1·쇼핑');
  assert(crossLevelOnly.includes('표현을 다시 들어 볼 수 있어요.'));
  assert(!crossLevelOnly.includes('관련 대화에서 다시 만날 수 있어요.'));
  const manuallyChosen=await recap('B1·스몰토크','A2');
  assert(manuallyChosen.includes('표현을 다시 들어 볼 수 있어요.'));
  assert(!manuallyChosen.includes('관련 대화에서 다시 만날 수 있어요.'));
  const beginner=await recap('A1·카페·식당');
  assert(beginner.includes('thank you'));
  assert(beginner.includes('관련 대화에서 다시 만날 수 있어요.'));
  assert.deepStrictEqual(errors,[]);
  await ctx.close();console.log('conversation recap QA: PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
