const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try {
  for(const closeMethod of ['button','escape']){
   const page=await browser.newPage({...devices['Pixel 7'],viewport:{width:320,height:700}});
   await page.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('file://'+process.argv[2]);
   await page.evaluate(()=>{history.replaceState(null,'','#learn');S.badges.first=dayKey();S.pending=[];S.focusUnit='A1·카페·식당';session=buildConversationSession();for(session.i=0;session.i<session.steps.length;session.i++)recordUnifiedStoryTurn(session,session.steps[session.i],{mode:'text'});renderRecap();});
   const chest=page.locator('.chest.ready');assert(await chest.isVisible());
   const before=await page.evaluate(()=>({cherries:S.cherries,sessions:S.sessions}));
   await chest.click();await page.locator('.sheet').waitFor();
   const earned=await page.evaluate(()=>({cherries:S.cherries,sessions:S.sessions,chest:S.daily.chest}));
   assert(earned.cherries-before.cherries>=10 && earned.cherries-before.cherries<=20);
   assert.equal(earned.sessions,before.sessions);assert.equal(earned.chest,true);
   if(closeMethod==='button')await page.locator('.sheet').getByRole('button',{name:'좋아!'}).click();
   else await page.keyboard.press('Escape');
   await page.locator('.sheet').waitFor({state:'detached'});
   assert(await page.locator('#integrated-result').isVisible(),'closing reward should keep the learning result visible');
   assert.equal(await page.evaluate(()=>S.sessions),before.sessions,'closing reward must not start or complete another lesson');
   assert(await page.getByRole('button',{name:'체리 보상을 받았어요.'}).isDisabled(),'a claimed reward cannot be claimed twice');
   assert.deepStrictEqual(errors,[]);await page.close();
  }
  console.log('reward continuity: PASS');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
