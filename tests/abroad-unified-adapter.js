const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  const target=process.argv[2];await page.goto(/^https?:\/\//.test(target)?target:'file://'+target);
  const historical=await page.evaluate(()=>{
   S.ear={clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:5}},firstListens:[1,0,1],seen:{'arrive:0':true}};
   S.unifiedEpisodeProgress={arrive:{plays:1,t:42}};S.storyProgress=null;
   return JSON.stringify({ear:S.ear,episodes:S.unifiedEpisodeProgress});
  });
  assert.equal(await page.evaluate(()=>episodeFinished('arrive')),true,'historical episode access remains available');
  assert.equal(await page.evaluate(()=>getUnifiedEpisodeProgress('arrive').completed),false,'old listening and participation records do not manufacture new story completion');
  await page.evaluate(()=>{location.hash='#abroad';});
  await page.waitForFunction(()=>location.hash==='#course' && !!document.querySelector('.section-course'));
  assert((await page.locator('h1').innerText()).includes('이야기 단원'),'old overseas URL opens the one course');
  assert.equal(await page.locator('[data-ep]').count(),0,'a second episode navigation is not shown');
  assert.equal(await page.evaluate(()=>JSON.stringify({ear:S.ear,episodes:S.unifiedEpisodeProgress})),historical,'old records survive the legacy route');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);

  await page.evaluate(()=>{S.practiceMode='talk';location.hash='#practice';});
  await page.waitForFunction(()=>location.hash==='#course' && !!document.querySelector('.section-course'));
  assert.equal(await page.locator('[data-ep]').count(),0,'old practice bookmark does not open a separate curriculum');

  for(const level of ['A1','A2','B1','B2','C1']){
   await page.evaluate(level=>{S.level=level;S.pendingSession=null;session=null;history.replaceState(null,'','#home');location.hash='#abroad-cafe';},level);
   await page.waitForFunction(level=>session?.unifiedQuick && session?.unit?.lvl===level,level);
   assert.equal(await page.evaluate(()=>session.unit.id),level+'·카페·식당',level+' quick link respects the learner level');
   assert.equal(await page.evaluate(()=>session.steps.length),1,'quick link remains one scene');
   assert.equal(await page.evaluate(()=>JSON.stringify({ear:S.ear,episodes:S.unifiedEpisodeProgress})),historical,'quick links preserve historical records');
  }

  await page.evaluate(()=>{
   S.level='A1';S.pendingSession=null;S.focusUnit='A1·카페·식당';session=buildConversationSession();session.resumable=true;rememberSession(0);
   window.__priorPending=JSON.stringify(S.pendingSession);
   startEpisode(EPISODES.find(e=>e.id==='arrive'));
  });
  assert((await page.locator('#app').innerText()).includes('이어 할 학습이 있어요'));
  assert.equal(await page.evaluate(()=>JSON.stringify(S.pendingSession)===window.__priorPending),true,'old entry cannot overwrite an unfinished session');
  await page.getByRole('button',{name:'이어서 학습하기'}).click();
  assert.equal(await page.evaluate(()=>session.unit.id),'A1·카페·식당');
  assert.equal(await page.evaluate(()=>JSON.stringify({ear:S.ear,episodes:S.unifiedEpisodeProgress})),historical);

  await page.evaluate(()=>{window.startUnifiedEpisode=undefined;say=async()=>true;startEpisode(EPISODES.find(e=>e.id==='cafe'),true);});
  assert.equal(await page.evaluate(()=>abroad && abroad.e.id==='cafe' && abroad.quick),true,'the old renderer still works when the shared engine is absent');
  assert.equal(await page.locator('.scene').count(),1);
  assert.deepStrictEqual(errors,[]);await context.close();console.log('overseas aliases use the single course and preserve historical progress PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
