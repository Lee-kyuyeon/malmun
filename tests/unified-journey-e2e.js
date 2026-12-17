// Cross-feature review of the actual unit journeys. Run from the test runner's
// HTTP origin, so persistence exercises the same origin type as deployment.
const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>{
   class Recognition extends EventTarget{
    constructor(){super();window.__recognizers.push(this);}
    start(){}
    stop(){this.onend?.();this.dispatchEvent(new Event('end'));}
    abort(){this.aborted=true;}
   }
   window.__recognizers=[];window.SpeechRecognition=Recognition;window.webkitSpeechRecognition=Recognition;
   if(!localStorage.getItem('malmun.v1'))localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'B1'}));
  });
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  const target=process.argv[2];await p.goto(/^https?:\/\//.test(target)?target:'file://'+target);

  // Inventory is based on sessions the learner actually starts, rather than
  // merely asserting that the source definitions or a mapping file exist.
  const inventory=await p.evaluate(()=>{
   const units=Object.keys(CONVERSATIONS),episodes=EPISODES.flatMap(e=>e.scenes.map((_,i)=>({episode:e.id,turn:i,level:e.lvl})));
   const authored=IMMERSIVE_UNIT_INTROS.flatMap(e=>e.scenes.map((_,i)=>({episode:e.id,turn:i,level:e.lvl})));
   const sessions=units.map(id=>{
    S.focusUnit=id;const s=buildConversationSession(),plan=unifiedCurriculumPlan(id);
    return {id,unit:s.unit?.id,goal:s.integrated?.goal,storyGoal:plan.storyGoal||plan.goal,steps:s.steps.map(x=>({id:x.id,turn:x.turn,episodeId:x.episodeId||x.sourceEpisode||null,episodeTurn:x.episodeId?x.turn:x.sourceScene,source:!!x.sourceEpisode}))};
   });
   return {units,episodes,authored,sessions};
  });
  assert.equal(inventory.units.length,60,'all original units remain available');
  assert.equal(inventory.episodes.length,35,'all original abroad scenes remain available');
  const coverage=new Map();
  for(const s of inventory.sessions){
   assert.equal(s.unit,s.id,`${s.id}: the session belongs to the chosen unit`);
   assert(s.storyGoal,`${s.id}: the story has a learning goal`);
   assert.equal(s.goal,s.storyGoal,`${s.id}: the session displays the actual unified learning goal`);
   const turns=s.steps.filter(x=>x.id===s.id).map(x=>x.turn).sort((a,b)=>a-b);
   assert.deepStrictEqual(turns,[0,1,2],`${s.id}: all original unit turns remain`);
   for(const st of s.steps.filter(x=>x.episodeId)){
    const item=[...inventory.episodes,...inventory.authored].find(e=>e.episode===st.episodeId&&e.turn===st.episodeTurn);
    assert(item,`${s.id}: no inaccessible or invented story step`);
    assert.equal(item.level,s.id.split('·')[0],`${s.id}: no unrelated level is silently substituted`);
    const key=`${item.episode}:${item.turn}`;coverage.set(key,[...(coverage.get(key)||[]),s.id]);
   }
  }
  for(const scene of [...inventory.episodes,...inventory.authored]){
   const key=`${scene.episode}:${scene.turn}`;
   assert.equal(coverage.get(key)?.length,1,`${key}: original scene must belong to exactly one real unit, not a parallel course`);
  }
  console.log('60 units, 180 original unit turns and 35 assigned abroad scenes PASS');

  // Legacy episode links must open the same full canonical unit plan instead
  // of creating a second, incompatible episode session or marking it done.
  const legacyLinks=await p.evaluate(()=>EPISODES.map(ep=>{
    S.pendingSession=null;
    const id=unifiedUnitForEpisode(ep.id,0);if(!id)return {episode:ep.id,unit:null};
    S.level=id.split('·')[0];startUnifiedEpisode(ep);
    return {episode:ep.id,unit:session?.unit?.id,expected:id,storyUnit:session?.storyUnit,
      detached:!!session?.unifiedEpisode,steps:session?.steps?.length,planned:unifiedCurriculumPlan(id).steps.length};
  }));
  for(const link of legacyLinks){assert.equal(link.unit,link.expected,`${link.episode}: old link opens its canonical unit`);assert.equal(link.detached,false,`${link.episode}: no separate episode session`);assert.equal(link.storyUnit,true);assert.equal(link.steps,link.planned);}
  console.log('legacy episode entry opens its canonical full unit PASS');

  // The visible navigation itself must not ask the learner to choose between
  // two different learning products. Old deep links can still be redirected.
  await p.evaluate(()=>{const app=document.querySelector('#app');app.replaceChildren();viewExplore(app);});
  assert.equal(await p.locator('[data-explore="listen"]').count(),0,'the old parallel abroad entry must not remain in the main learning navigation');
  assert.equal(await p.locator('[data-explore="course"]').count(),1,'the single curriculum remains discoverable');
  await p.evaluate(()=>{session=null;S.pendingSession=null;location.hash='#abroad';});
  await p.waitForURL(/#course$/);await p.locator('.section-course').waitFor();
  assert.equal(await p.locator('.pass').count(),0,'an old abroad bookmark redirects to the shared curriculum');

  // A concrete low-stakes journey: original story audio failure, capture a
  // word, exercise speech retry, then submit a typed response and resume.
  const before=await p.evaluate(()=>{
   S.level='B1';S.pendingSession=null;S.ear={clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:5}},firstListens:[1,0],seen:{'arrive:0':true}};
   S.scenePractice={'A1·카페·식당':{at:111,modes:['직접 입력']}};
   S.unifiedEpisodeProgress={neighbor:{plays:1,t:55}};S.words={};S.cards={};
   window.__oldEar=JSON.stringify(S.ear);window.__oldUnit=JSON.stringify(S.scenePractice);window.__oldEpisode=JSON.stringify(S.unifiedEpisodeProgress);
   S.focusUnit='B1·카페·식당';session=buildConversationSession();session.resumable=true;say=async()=>false;rememberSession(0);renderStep();
   return {unit:session.unit.id,first:session.steps[0].episodeId,count:session.steps.length,ear:window.__oldEar,unitHistory:window.__oldUnit,episodeHistory:window.__oldEpisode};
  });
  assert.equal(before.unit,'B1·카페·식당');assert.equal(before.first,'cafe');assert(before.count>=7,'the actual cafe story and the existing unit both belong to one session');
  await p.getByRole('button',{name:'상대의 말 듣기'}).click();
  await p.waitForFunction(()=>{const t=document.querySelector('#conversation-transcript');return t&&!t.hidden;});
  assert((await p.locator('.conversation-task').innerText()).includes('재생하지 못했어요'),'failed playback exposes a usable transcript');
  await p.locator('.conversation-task .immersive-word-tokens button.tw').first().click();
  if(await p.locator('.sheet [data-word-choice]').count())await p.locator('.sheet [data-word-choice]').first().click();
  await p.evaluate(()=>closeSheet());
  const word=await p.evaluate(()=>session.immersiveWords?.[0]);assert(word,'selected word must be saved into this same session');
  const answer=p.getByRole('textbox',{name:'직접 답하기'});
  await p.locator('.conversation-task .mic').click();
  await p.evaluate(()=>{const r=window.__recognizers.at(-1),v=[{transcript:'Wrong recognition'}];v.isFinal=true;r.onresult({results:[v]});});
  await p.evaluate(()=>stopDict());
  assert.equal(await answer.inputValue(),'Wrong recognition');
  await p.getByRole('button',{name:'다시 말하기'}).click();
  assert.equal(await answer.inputValue(),'','re-recording clears the old recognition immediately');
  await answer.fill('Private typed response');
  await p.getByRole('button',{name:'내 답 확인하기'}).click();
  assert.equal(await p.locator('.immersive-word-review').count(),1,'word practice is available before leaving the story');
  await p.getByRole('button',{name:'다음 대화'}).click();
  assert.equal(await p.evaluate(()=>session.integrated.speak[0].mode),'text','typing cannot count as successful speaking');
  await p.getByRole('button',{name:'그만하기'}).click();await p.waitForURL(/#home$/);
  await p.evaluate(()=>flushSave());
  const checkpoint=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('malmun.v1'));return {i:s.pendingSession?.i,unit:s.pendingSession?.unit?.id,raw:JSON.stringify(s).includes('Private typed response')};});
  assert.equal(checkpoint.i,1);assert.equal(checkpoint.unit,'B1·카페·식당');assert.equal(checkpoint.raw,false,'neither typed answers nor drafts are persisted');
  await p.reload();await p.locator('.daily-plan').waitFor();
  assert.equal(await p.evaluate(()=>S.pendingSession?.unit?.id),'B1·카페·식당');assert.equal(await p.evaluate(()=>S.pendingSession?.i),1);
  assert.equal(await p.evaluate(word=>S.pendingSession?.immersiveWords?.includes(word),word),true,'captured word remains in the resumed session');
  const shared=await p.evaluate(()=>({unit:getUnifiedUnitProgress('B1·카페·식당'),episode:getUnifiedEpisodeProgress('cafe')}));
  assert.equal(shared.unit.completed,false,'one scene is not the full unit');assert.equal(shared.unit.completedSteps,1,'the unit and source story share the recorded turn');
  assert.equal(shared.episode.completedScenes,1,'the episode view reflects that same underlying completed scene');
  assert.equal(await p.evaluate(()=>JSON.stringify(S.ear)),before.ear,'previous listening history stays unchanged');
  assert.equal(await p.evaluate(()=>JSON.stringify(S.scenePractice)),before.unitHistory,'an unfinished story must not overwrite earlier unit completion');
  assert.equal(await p.evaluate(()=>JSON.stringify(S.unifiedEpisodeProgress)),before.episodeHistory,'legacy episode participation stays unchanged');
  await p.evaluate(()=>{flushCelebration=()=>{};say=async()=>false;});
  await p.locator('.home-lesson-card .cta').click();await p.waitForURL(/#learn$/);
  // A hash update is synchronous, but its hashchange handler restores the
  // session and renders the next step asynchronously. Wait for both rather
  // than treating a changed URL as proof that resume has completed.
  await p.waitForFunction(()=>session?.unit?.id==='B1·카페·식당' && session.i===1 && !!document.querySelector('.conversation-task textarea[aria-label="직접 답하기"]'));
  assert.equal(await p.evaluate(()=>session.i),1,'home resumes the exact next story step');
  for(let i=1;i<before.count;i++){
    await p.getByRole('textbox',{name:'직접 답하기'}).fill('Yes, please.');
    await p.getByRole('button',{name:'내 답 확인하기'}).click();
    const next=p.locator('.actionbar button').last();
    if(await next.isDisabled())await p.locator('[aria-label="대화 방향 선택"] button').last().click();
    await next.click();
  }
  await p.locator('.recap-title').waitFor();
  const completed=await p.evaluate(()=>({unit:getUnifiedUnitProgress('B1·카페·식당'),episode:getUnifiedEpisodeProgress('cafe'),oldEar:JSON.stringify(S.ear),oldUnit:JSON.stringify(S.scenePractice['A1·카페·식당']),oldEpisode:JSON.stringify(S.unifiedEpisodeProgress)}));
  assert.equal(completed.unit.completed,true,'finishing the unit story records one canonical completed unit');
  assert.equal(completed.unit.completedSteps,completed.unit.totalSteps);
  assert.equal(completed.episode.completedScenes,4,'the very same completed story turns cover the original cafe scenes');assert.equal(completed.episode.completed,true);
  assert.equal(completed.oldEar,before.ear);assert.equal(completed.oldUnit,JSON.stringify({'at':111,'modes':['직접 입력']}));assert.equal(completed.oldEpisode,before.episodeHistory);
  assert.equal(await p.evaluate(()=>JSON.stringify(S).includes('Private typed response')),false);
  console.log('audio failure, speech retry, word capture, resume and shared progress PASS');

  assert.deepStrictEqual(errors,[]);await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
