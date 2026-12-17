const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>{
   class FakeRecognition extends EventTarget{constructor(){super();window.__recognizers.push(this);}start(){}stop(){this.onend?.();this.dispatchEvent(new Event('end'));}abort(){this.aborted=true;}}
   window.__recognizers=[];window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
   const existing=localStorage.getItem('malmun.v1');window.__seededAtBoot=!existing;
   if(!existing)localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1',ear:{clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:1}},firstListens:[1,0]}}));
   const initial=JSON.parse(localStorage.getItem('malmun.v1'));window.__bootCheckpoint=initial.pendingSession&&{i:initial.pendingSession.i,length:initial.pendingSession.steps?.length,episode:initial.pendingSession.unifiedEpisode};
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const target=process.argv[2];await page.goto(/^https?:\/\//.test(target)?target:'file://'+target);
  const coverage=await page.evaluate(()=>({units:Object.keys(CONVERSATIONS).length,episodes:EPISODES.length,
    scenes:EPISODES.reduce((n,e)=>n+e.scenes.length,0),missing:EPISODES.filter(e=>!unifiedEpisodeLesson(e.id)).map(e=>e.id),
    mapping:[unifiedUnitAudio({id:'A1·카페·식당',turn:1})?.lines[0].en,unifiedUnitAudio({id:'A1·카페·식당',turn:2})?.lines[0].en,unifiedUnitAudio({id:'A1·스몰토크',turn:1})?.lines[0].en]}));
  assert.equal(coverage.units,60);assert.equal(coverage.episodes,9);assert.equal(coverage.scenes,35);assert.deepStrictEqual(coverage.missing,[]);
  assert.deepStrictEqual(coverage.mapping,['Hot or iced?','For here or to go?','Where are you from?']);
  const preludes=await page.evaluate(()=>Object.entries(UNIFIED_UNIT_PRELUDES).map(([id,[episodeId,scene]])=>{
   S.level=id.split('·')[0];S.focusUnit=id;const s=buildConversationSession();const e=unifiedEpisodeLesson(episodeId)?.episode;
   return {id,episodeId,scene,level:e?.lvl,sourceExists:!!e?.scenes[scene],steps:s.steps.map(x=>({id:x.id,turn:x.turn,episodeId:x.episodeId||null})),unitPrelude:s.unitPrelude};
  }));
  assert.equal(preludes.length,10);for(const p of preludes){assert.equal(p.level,p.id.split('·')[0]);assert.equal(p.sourceExists,true,p.id+' has an accessible source scene');assert.equal(p.unitPrelude,true);assert(p.steps.some(step=>step.episodeId===p.episodeId && step.turn===p.scene),p.id+' preserves the earlier linked scene');assert.deepStrictEqual(p.steps.filter(step=>step.id===p.id).map(step=>step.turn),[0,1,2],'all original unit turns remain in order');}
  assert.equal(preludes.find(p=>p.id==='B2·집·생활').episodeId,'unit-b2-home-leak');
  assert.equal(preludes.find(p=>p.id==='B2·여행').episodeId,'unit-b2-travel-connection');
  await page.evaluate(()=>{S.level='A1';S.focusUnit=null;});
  await page.evaluate(()=>{flushCelebration=()=>{};window.__spoken=[];say=async text=>{window.__spoken.push(text);return true;};S.pendingSession=null;startEpisode(EPISODES.find(e=>e.id==='beginner-a1'));});
  assert.equal(await page.evaluate(()=>session?.unit?.id),'A1·카페·식당','old episode entry opens the actual unit');
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('A coffee, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  await page.waitForFunction(()=>window.__spoken.includes('Hot or iced?'));
  assert.equal(await page.locator('.scene-understanding').count(),1,'original scene comprehension is optional');
  await page.locator('details.conversation-help > summary').click();
  await page.locator('.scene-understanding > summary').click();assert((await page.locator('.scene-understanding').innerText()).includes('무엇을 묻고 있나요?'));
  const field=page.getByRole('textbox',{name:'직접 답하기'});await field.fill('Secret preference: ');
  await page.getByRole('button',{name:'단어 조각으로 도움 받기'}).click();
  const helper=page.locator('.immersive-tiles');await helper.locator('[data-tile-index="0"]').click();await helper.locator('[data-tile-index="1"]').click();
  await helper.getByRole('button',{name:'예문 순서 확인'}).click();await helper.getByRole('button',{name:'내 답에 넣기'}).click();
  assert.equal(await field.inputValue(),'Secret preference: Iced, please.','inserting tiles preserves the existing text');
  await page.getByRole('button',{name:'내 답 확인하기'}).click();
  assert.equal(await page.locator('.immersive-word-review').count(),1,'word practice appears in the same scene');
  await page.getByRole('button',{name:'다음 대화'}).click();
  let first=await page.evaluate(()=>session.integrated.speak[1]);assert.equal(first.mode,'text');assert.equal(first.tilesUsed,true);
  await page.waitForFunction(()=>window.__spoken.includes('For here or to go?'));
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('Unsubmitted private draft');
  await page.getByRole('button',{name:'그만하기'}).click();await page.locator('.daily-plan').waitFor();
  await page.evaluate(()=>flushSave());assert.equal(await page.evaluate(()=>S.pendingSession.i),2);
  const persisted=await page.evaluate(()=>localStorage.getItem('malmun.v1'));assert(!persisted.includes('Secret preference:'));assert(!persisted.includes('Unsubmitted private draft'));
  const beforeReload=JSON.parse(persisted).pendingSession;
  assert.deepStrictEqual(beforeReload&&{i:beforeReload.i,length:beforeReload.steps?.length,unit:beforeReload.unit?.id},{i:2,length:3,unit:'A1·카페·식당'},'the checkpoint must be persisted before reloading');
  await page.reload();await page.locator('.daily-plan').waitFor();
  const reloadState=await page.evaluate(()=>{const stored=JSON.parse(localStorage.getItem('malmun.v1')||'{}');return {hash:location.hash,onboarded:S.onboarded,seeded:window.__seededAtBoot,boot:window.__bootCheckpoint,pending:S.pendingSession&&{i:S.pendingSession.i,length:S.pendingSession.steps?.length,unit:S.pendingSession.unit?.id},stored:stored.pendingSession&&{i:stored.pendingSession.i,length:stored.pendingSession.steps?.length,unit:stored.pendingSession.unit?.id},button:document.querySelector('.daily-plan .cta')?.innerText,sheets:[...document.querySelectorAll('.sheet')].map(x=>x.getAttribute('role'))};});
  assert.deepStrictEqual(reloadState.pending,{i:2,length:3,unit:'A1·카페·식당'},'resumable session must survive reload: '+JSON.stringify(reloadState));
  assert.deepStrictEqual(reloadState.stored,reloadState.pending,'persistent and loaded checkpoints must agree: '+JSON.stringify(reloadState));
  assert(reloadState.button?.includes('3/3부터 이어하기'),'the home button must represent the loaded checkpoint: '+JSON.stringify(reloadState));
  // Home may have scheduled an earned-badge sheet before the reload finished.
  await page.waitForTimeout(700);if(await page.locator('.sheet').count())await page.locator('.sheet').getByRole('button',{name:'닫기'}).click();
  await page.evaluate(()=>{flushCelebration=()=>{};say=async()=>true;});
  try{await page.getByRole('button',{name:/3\/3부터 이어하기/}).click();}
  catch(error){
    const afterWait=await page.evaluate(()=>({hash:location.hash,pending:S.pendingSession&&{i:S.pendingSession.i,length:S.pendingSession.steps?.length,episode:S.pendingSession.unifiedEpisode},homeButton:document.querySelector('.daily-plan .cta')?.innerText,sheets:[...document.querySelectorAll('.sheet')].map(x=>x.innerText),dialogs:[...document.querySelectorAll('[role="dialog"]')].map(x=>x.innerText)}));
    console.error('resume control diagnostic:',JSON.stringify(afterWait));
    await page.screenshot({path:'/tmp/jaejal-resume-timeout.png'});throw error;
  }
  await page.waitForFunction(()=>session?.i===2 && session?.unit?.id==='A1·카페·식당');
  assert.equal(await page.getByRole('textbox',{name:'직접 답하기'}).inputValue(),'');
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('To go, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'대화 마치기'}).click();
  await page.locator('.recap-title').waitFor();assert.equal(await page.evaluate(()=>getUnifiedUnitProgress('A1·카페·식당').completed),true);
  assert.equal(await page.evaluate(()=>getUnifiedEpisodeProgress('beginner-a1').completedScenes),2,'both original cafe questions contribute to shared scene progress');
  assert.deepStrictEqual(await page.evaluate(()=>S.ear),{clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:1}},firstListens:[1,0]},'new participation must not overwrite historical listening scores');
  assert((await page.locator('#integrated-result').innerText()).includes('직접 입력 · 3회'));
  await page.evaluate(()=>{S.pendingSession=null;S.focusUnit='A1·카페·식당';session=buildConversationSession();window.__spoken=[];say=async text=>{window.__spoken.push(text);return true;};renderStep();});
  await page.locator('details.conversation-help > summary').click();await page.getByRole('button',{name:'단어 조각으로 도움 받기'}).click();
  const h=page.locator('.immersive-tiles');for(let i=0;i<3;i++)await h.locator(`[data-tile-index="${i}"]`).click();
  await h.getByRole('button',{name:'예문 순서 확인'}).click();await h.getByRole('button',{name:'내 답에 넣기'}).click();
  await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  assert.equal(await page.evaluate(()=>session.integrated.speak[0].mode),'tiles','tile-only input cannot count as speech or typed output');
  await page.waitForFunction(()=>window.__spoken.includes('Hot or iced?'));
  await page.evaluate(()=>{S.pendingSession=null;S.focusUnit='A1·카페·식당';session=buildConversationSession();renderStep();});
  await page.locator('details.conversation-help > summary').click();await page.getByRole('button',{name:'단어 조각으로 도움 받기'}).click();
  const mixedTiles=page.locator('.immersive-tiles');for(let i=0;i<3;i++)await mixedTiles.locator(`[data-tile-index="${i}"]`).click();
  await mixedTiles.getByRole('button',{name:'예문 순서 확인'}).click();
  await page.locator('.conversation-task .mic').click();await page.evaluate(()=>{const r=window.__recognizers.at(-1),x=[{transcript:'I would like'}];x.isFinal=false;r.onresult({results:[x]});});
  const mixed=page.getByRole('textbox',{name:'직접 답하기'});await mixed.evaluate(e=>e.setSelectionRange(e.value.length,e.value.length));
  assert.equal(await page.evaluate(()=>!!dictSession && !!rec && dictSession.field===document.querySelector('textarea[aria-label="직접 답하기"]')),true,'recognition must still be active before testing tile insertion');
  await mixedTiles.getByRole('button',{name:'내 답에 넣기'}).click();
  assert((await mixed.inputValue()).includes('I would like'),'using a tile must preserve existing recognized speech');
  assert.equal(await page.evaluate(()=>window.__recognizers.at(-1).aborted),true,'inserting tiles stops in-flight recognition');
  await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  const mixedRecord=await page.evaluate(()=>session.integrated.speak[0]);assert.equal(mixedRecord.mode,'voice-edited');assert.equal(mixedRecord.tilesUsed,true);
  await page.evaluate(()=>{S.pendingSession=null;S.level='A1';ensureDaily().done=ensureDaily().done.filter(x=>x!=='session');startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'),true);});
  assert.equal(await page.evaluate(()=>session.unit.id),'A1·카페·식당','quick cafe follows the learner\'s common level');
  assert.equal(await page.evaluate(()=>session.steps.length),1,'quick cafe keeps its single scene meaning');
  const previousScenePractice=await page.evaluate(()=>JSON.stringify(S.scenePractice||{}));
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('Coffee, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();
  const quickFinish=page.getByRole('button',{name:'대화 마치기'});assert(await quickFinish.isVisible());
  const other=page.getByRole('button',{name:'다른 답으로 계속'});if(await other.count())await other.click();
  await quickFinish.click();await page.locator('.recap-title').waitFor();
  assert.equal(await page.evaluate(()=>JSON.stringify(S.scenePractice||{})),previousScenePractice,'quick scene cannot mark an entire unit as completed');
  assert.equal(await page.evaluate(()=>ensureDaily().done.includes('session')),false,'a single quick scene is not the full daily learning session');
  assert.equal(await page.evaluate(()=>S.unifiedEpisodeProgress?.cafe||null),null);
  for(const level of ['A2','B2','C1']){await page.evaluate(level=>{S.pendingSession=null;S.level=level;startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'),true);},level);assert.equal(await page.evaluate(()=>session.steps.length),1,level+' quick cafe contains one scene');assert.equal(await page.evaluate(()=>session.unit.lvl),level);}
  assert.equal(await page.evaluate(()=>session.unifiedEpisode||null),null);
  await page.evaluate(()=>{S.pendingSession=null;S.level='B1';startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'),true);});
  assert.equal(await page.evaluate(()=>session.unit.id),'B1·카페·식당');assert.equal(await page.evaluate(()=>session.steps.length),1);
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('Iced, please.');await page.getByRole('button',{name:'내 답 확인하기'}).click();
  assert(await page.getByRole('button',{name:'대화 마치기'}).isVisible(),'one-scene quick practice has a truthful completion label');
  await page.getByRole('button',{name:'대화 마치기'}).click();assert.equal(await page.evaluate(()=>S.unifiedEpisodeProgress?.cafe||null),null,'a quick scene must not complete an entire episode');
  await page.evaluate(()=>{S.pendingSession=null;S.level='B1';S.focusUnit='B1·여행';history.replaceState(null,'','#home');const app=document.querySelector('#app');app.replaceChildren();viewHome(app);});
  assert((await page.locator('.learning-focus').innerText()).includes('여행'),'home previews the actual related unit');
  await page.getByRole('button',{name:/오늘 학습 시작하기|한 번 더 연습하기|첫 학습 시작하기/}).click();
  await page.waitForFunction(()=>session?.unit?.id==='B1·여행' && !!document.querySelector('.conversation-task'));
  assert((await page.locator('.step-purpose').innerText()).includes('1/8'));assert((await page.locator('.conversation-task').innerText()).includes('해외살이 이야기'));
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('Thanks for the instructions.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
  assert((await page.locator('.step-purpose').innerText()).includes('2/8'));assert((await page.locator('.conversation-task').innerText()).includes('이어서 준비된 이야기'));
  for(let i=1;i<5;i++){await page.getByRole('textbox',{name:'직접 답하기'}).fill('Thank you.');await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();}
  assert((await page.locator('.step-purpose').innerText()).includes('6/8'));assert((await page.locator('.conversation-task').innerText()).includes('같은 주제의 다른 대화'));
  assert.equal(await page.evaluate(()=>S.unifiedEpisodeProgress?.arrive||null),null,'one prelude does not claim the complete episode');
  await page.evaluate(()=>{S.pendingSession=null;S.level='B1';window.__spoken=[];say=async text=>{window.__spoken.push(text);return true;};startUnifiedEpisode(EPISODES.find(e=>e.id==='arrive'));session.i=3;renderStep();});
  const expectedLines=await page.evaluate(()=>EPISODES.find(e=>e.id==='arrive').scenes[3].lines.map(x=>x.en));
  await page.waitForTimeout(450);
  assert.deepStrictEqual(await page.evaluate(()=>window.__spoken),[],'a scene with a summary waits for the learner to choose what to hear');
  assert(await page.getByRole('button',{name:'짧은 요약 먼저 듣기 · 선택'}).isVisible());
  await page.getByRole('button',{name:'상대의 말 듣기',exact:true}).click();
  await page.waitForFunction(n=>window.__spoken.length>=n,expectedLines.length);
  assert.deepStrictEqual(await page.evaluate(()=>window.__spoken.slice()),expectedLines,'each original recorded line is played separately and in order');
  await page.locator('details.conversation-help > summary').click();await page.getByRole('button',{name:'영어 보기'}).click();
  assert.equal(await page.locator('#conversation-transcript .spk-name').count(),expectedLines.length,'the original speaker is identified on every line');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepStrictEqual(errors,[]);await context.close();console.log('unified unit and episode journey PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
