const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('file://'+process.argv[2]);
  const data=await page.evaluate(()=>{
   S.ear={clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:5}},firstListens:[1,0,1],seen:{'arrive:0':true}};
   S.unifiedEpisodeProgress={};
   const original=JSON.stringify(S.ear);
   window.__episodeCalls=[];window.startUnifiedEpisode=(e,quick)=>{window.__episodeCalls.push({id:e.id,quick});return 'delegated';};
   const delegated=startEpisode(EPISODES.find(e=>e.id==='cafe'),true);
   return {delegated,calls:window.__episodeCalls,unchanged:JSON.stringify(S.ear)===original};
  });
  assert.equal(data.delegated,'delegated');assert.deepStrictEqual(data.calls,[{id:'cafe',quick:true}]);assert.equal(data.unchanged,true,'dispatch must not rewrite historical listening records');

  await page.evaluate(()=>{S.ear={clean:0,scenes:0,eps:{},firstListens:[]};S.unifiedEpisodeProgress={};});
  assert.equal(await page.evaluate(()=>epUnlocked(1)),false,'higher-level next episode starts locked');
  await page.evaluate(()=>{S.unifiedEpisodeProgress.arrive={plays:1,t:42};});
  assert.equal(await page.evaluate(()=>epUnlocked(1)),true,'unified participation unlocks the next episode');
  assert.equal(await page.evaluate(()=>Object.keys(S.ear.eps).length),0,'participation must not invent a quiz score');
  await page.evaluate(()=>{location.hash='#abroad';});
  await page.waitForSelector('[data-ep="arrive"]');
  assert((await page.locator('[data-ep="arrive"]').innerText()).includes('장면 학습 완료'));
  assert(!(await page.locator('[data-ep="arrive"]').innerText()).includes('귀로 해결'));
  assert((await page.locator('#app').innerText()).includes('미리 생성한 합성 음성'));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);

  await page.evaluate(()=>{S.unifiedEpisodeProgress={};S.ear={clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:5}},firstListens:[1,0,1]};route();});
  assert((await page.locator('[data-ep="arrive"]').innerText()).includes('이전 듣기 문제 2/5'),'old quiz result remains visible as history');
  assert((await page.locator('[data-ep="arrive"]').innerText()).includes('새 장면 학습 전'),'old listening completion does not pretend the new experience was completed');
  assert.equal(await page.evaluate(()=>epUnlocked(1)),true,'historical listening still unlocks the next episode');
  assert((await page.locator('.trip-lead').innerText()).includes('실력 판정은 아니에요'));

  const historyBefore=await page.evaluate(()=>{
   S.level='A1';S.ear={clean:2,scenes:3,eps:{'beginner-a1':{best:2,plays:1,t:5}},firstListens:[1,0,1]};S.unifiedEpisodeProgress={};route();return JSON.stringify(S.ear);
  });
  const recommendation=page.locator('#app > .cta.alt').first();
  assert((await recommendation.innerText()).includes('A1 기준 추천 · A1'),'a historical result remains recommended at the learner’s level');
  assert((await recommendation.innerText()).includes('이전에는 듣기 문제로 만난 장면'),'the recommendation explains the difference');
  assert((await page.locator('[data-ep="beginner-a1"]').innerText()).includes('새 장면 학습 전'));
  await page.evaluate(()=>{window.__episodeCalls=[];});await recommendation.click();
  assert.deepStrictEqual(await page.evaluate(()=>window.__episodeCalls.at(-1)),{id:'beginner-a1',quick:false},'the prior listening episode starts the new unified experience');
  await page.evaluate(()=>{S.unifiedEpisodeProgress['beginner-a1']={plays:1,t:42};route();});
  assert.equal(await page.evaluate(()=>JSON.stringify(S.ear)),historyBefore,'new participation never modifies old listening results');
  const both=page.locator('[data-ep="beginner-a1"]');
  assert((await both.innerText()).includes('장면 학습 완료') && (await both.innerText()).includes('이전 듣기 문제 2/3'),'both independent records remain visible');
  assert((await both.getAttribute('aria-label')).includes('장면 학습 완료') && (await both.getAttribute('aria-label')).includes('이전 듣기 문제 2/3'),'both records are available to screen readers');
  assert.equal(await page.locator('#app > .cta.alt').count(),0,'a completed integrated episode is not recommended again when all eligible episodes are done');
  await page.evaluate(()=>{S.level='B1';route();});
  assert((await page.locator('#app > .cta.alt').first().innerText()).includes('B1 기준 추천 · B1'),'recommendations still prefer the learner’s current level');

  await page.evaluate(()=>{window.__episodeCalls=[];location.hash='#abroad-cafe';});
  await page.waitForFunction(()=>window.__episodeCalls.length>0);
  assert.deepStrictEqual(await page.evaluate(()=>window.__episodeCalls.at(-1)),{id:'cafe',quick:true},'the old quick link must use the same unified entry');

  await page.evaluate(()=>{S.practiceMode='talk';location.hash='#practice';});
  await page.waitForFunction(()=>location.hash==='#abroad');
  assert.equal(await page.locator('.practice-seg [data-mode="listen"]').getAttribute('aria-pressed'),'true','the shared practice entry opens integrated scene learning');
  assert((await page.locator('.practice-seg [data-mode="talk"]').innerText()).includes('선택'),'AI remains optional');

  await page.evaluate(()=>{window.startUnifiedEpisode=undefined;say=async()=>true;startEpisode(EPISODES.find(e=>e.id==='cafe'),true);});
  assert.equal(await page.evaluate(()=>abroad && abroad.e.id==='cafe' && abroad.quick),true,'the old renderer remains usable when the new engine is unavailable');
  assert.equal(await page.locator('.scene').count(),1);
  assert.deepStrictEqual(errors,[]);await context.close();console.log('abroad unified adapter and historical progress PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
