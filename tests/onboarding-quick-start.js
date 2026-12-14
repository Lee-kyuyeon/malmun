const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const existingLevel of [null,'B2']){
   const ctx=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
   if(existingLevel)await ctx.addInitScript(level=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:false,level,settings:{goal:30,interests:['여행']}})),existingLevel);
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('file://'+process.argv[2]);
   assert(await page.getByRole('button',{name:'바로 대화 시작하기'}).isVisible());
   assert.equal(await page.getByRole('radiogroup',{name:'하루 목표'}).count(),0,'settings are not required before the first conversation');
   assert((await page.locator('#app').innerText()).includes('외부로 전송될 수 있어요'));
   await page.getByRole('button',{name:'바로 대화 시작하기'}).click();
   await page.waitForFunction(()=>location.hash==='#learn' && session && !!document.querySelector('.conversation-task'));
   assert.equal(await page.evaluate(()=>S.level),existingLevel||'A1');
   assert.equal(await page.evaluate(()=>S.settings.goal),existingLevel?30:50,'quick start preserves an existing goal and the default');
   if(existingLevel)assert.deepStrictEqual(await page.evaluate(()=>S.settings.interests),['여행'],'quick start preserves existing interests');
   assert.equal(await page.evaluate(()=>session.unit.lvl),existingLevel||'A1');
   assert((await page.locator('#app').innerText()).includes('직접 입력'));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.deepStrictEqual(errors,[]);await ctx.close();
  }
  console.log('onboarding quick start: PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
