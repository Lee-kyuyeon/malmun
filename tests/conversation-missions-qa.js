const {chromium}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage();
  await page.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'B1'})));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+process.argv[2]);
  const values=await page.evaluate(async()=>{
    const today=dayKey(), now=Date.now(), yesterday=now-DAY;
    const hist=(t,turns)=>({t,unit:'B1·스몰토크',listen:[],words:[],speak:turns});
    const answer=turn=>({turn,mode:'text'}), ai={turn:'ai',mode:'voice'};
    const old=(done=[],counts={})=>({day:today,missions:[{id:'session',ev:'session_done',n:1,t:'통합 학습 1번 끝내기'},{id:'produce',ev:'produce',n:1,t:'영어로 직접 답하기 {n}번'},{id:'combo',ev:'combo_max',n:3,t:'콤보 {n} 달성',max:true}],counts:{...counts},done:[...done],chest:true});
    const reset=(input={})=>{session=null;S=hydrate({v:6,onboarded:true,level:'B1',cards:{},cherries:10,ledger:[],...input});};
    const snapshot=()=>JSON.parse(JSON.stringify({daily:S.daily,cherries:S.cherries,ledger:S.ledger}));
    reset(); const fresh=snapshot();ensureDaily();fresh.daily=S.daily;
    reset({daily:old(['produce'],{produce:1,combo_max:2}),integratedHistory:[hist(now,[answer(0),ai,answer(0)]),hist(now,[answer(0),ai,answer(0)]),hist(yesterday,[answer(0),answer(1),answer(2)])],pendingSession:{story:true,integrated:{speak:[answer(0),answer(1)]}}});
    ensureDaily();const migrated=snapshot();track('conversation_turn');const partial=snapshot();track('conversation_turn');const achieved=snapshot();track('conversation_turn');ensureDaily();const repeated=snapshot();
    await Promise.resolve();const restored=hydrate(JSON.parse(localStorage.getItem('malmun.v1')));S=restored;ensureDaily();const reloaded=snapshot();
    reset({daily:old(['combo'],{combo_max:3}),integratedHistory:[hist(now,[answer(0),answer(1),answer(2)])]});ensureDaily();const finishedCombo=snapshot();track('conversation_turn',3);const afterFinished=snapshot();
    reset({daily:old([],{combo_max:3}),ledger:[{t:now,r:'미션: 콤보 3 달성',n:5}],integratedHistory:[hist(now,[answer(0),answer(1),answer(2)])]});ensureDaily();const existingAward=snapshot();
    reset({daily:null,ledger:[{t:now,r:'미션: 콤보 2 달성',n:5}]});ensureDaily();track('conversation_turn',3);const restoredComboAward=snapshot();
    reset({daily:old([],{}),integratedHistory:[hist(now,[answer(0),answer(1),answer(2),ai])]});ensureDaily();ensureDaily();const completedHistory=snapshot();
    reset({daily:old([],{}),ledger:[{t:now,r:'미션: 대화에서 직접 답하기 3번',n:5}],integratedHistory:[hist(now,[answer(0),answer(1),answer(2)])]});ensureDaily();const existingNewAward=snapshot();
    reset({daily:old([],{conversation_turn:2}),integratedHistory:[hist(now,[answer(0)])]});ensureDaily();const preexistingCount=snapshot();track('conversation_turn');const afterOne=snapshot();
    reset({daily:{...old(['combo'],{combo_max:3}),day:dayKey(new Date(yesterday))},integratedHistory:[hist(yesterday,[answer(0),answer(1),answer(2)])]});ensureDaily();const newDay=snapshot();
    reset({daily:null,integratedHistory:[hist(now,[{turn:0,mode:'voice-edited'},answer(1),{turn:'ai',mode:'voice-edited'}])]});ensureDaily();const mixedInput=snapshot();
    return {fresh,migrated,partial,achieved,repeated,reloaded,finishedCombo,afterFinished,existingAward,restoredComboAward,completedHistory,existingNewAward,preexistingCount,afterOne,newDay,mixedInput};
  });
  const ids=x=>x.daily.missions.map(m=>m.id), count=x=>x.daily.counts.conversation_turn||0;
  assert.deepStrictEqual(ids(values.fresh),['session','produce','conversation']);
  assert.equal(values.fresh.daily.missions[2].n,3);
  assert.equal(count(values.mixedInput),2,'mixed voice and text answers count once; AI follow-up is excluded');
  assert.deepStrictEqual(ids(values.migrated),['session','produce','conversation']);
  assert.equal(count(values.migrated),1,'today’s completed unique turns are restored; AI, duplicates, pending and yesterday are excluded');
  assert.deepStrictEqual(values.migrated.daily.done,['produce']);assert.equal(values.migrated.daily.chest,true);assert.equal(values.migrated.cherries,10);
  assert.equal(count(values.partial),2);assert.equal(values.partial.cherries,10);
  assert.equal(count(values.achieved),3);assert(values.achieved.daily.done.includes('conversation'));assert.equal(values.achieved.cherries,15);
  assert.equal(values.repeated.cherries,15);assert.equal(values.reloaded.cherries,15);assert.equal(values.reloaded.ledger.filter(x=>x.r.startsWith('미션: 대화에서 직접 답하기')).length,1);
  assert.deepStrictEqual(ids(values.finishedCombo),['session','produce','combo']);assert.equal(values.finishedCombo.cherries,10);assert.equal(values.afterFinished.cherries,10);
  assert(values.existingAward.daily.done.includes('combo'));assert.equal(values.existingAward.cherries,10);assert(ids(values.existingAward).includes('combo'));
  assert(values.restoredComboAward.daily.done.includes('combo'));assert.equal(values.restoredComboAward.daily.missions[2].n,2);assert.equal(values.restoredComboAward.cherries,10);assert.equal(values.restoredComboAward.ledger.length,1);
  assert(values.completedHistory.daily.done.includes('conversation'));assert.equal(values.completedHistory.cherries,15);assert.equal(values.completedHistory.ledger.length,1);
  assert(values.existingNewAward.daily.done.includes('conversation'));assert.equal(values.existingNewAward.cherries,10);assert.equal(values.existingNewAward.ledger.length,1);
  assert.equal(count(values.preexistingCount),2);assert.equal(values.afterOne.cherries,15);
  assert.deepStrictEqual(ids(values.newDay),['session','produce','conversation']);assert.equal(count(values.newDay),0);assert.equal(values.newDay.cherries,10);
  const flow=await page.evaluate(()=>{S=hydrate({v:6,onboarded:true,level:'B1',cards:{}});S.focusUnit='B1·카페·식당';session=buildConversationSession();rememberSession(0);renderStep();return session.steps.map(s=>({id:s.id,turn:s.turn,episodeId:s.episodeId||null}));});
  assert.equal(flow.length,7,'all four cafe scenes precede the three original unit turns');
  assert.deepStrictEqual(flow.slice(0,4).map(s=>s.episodeId),['cafe','cafe','cafe','cafe']);
  assert.deepStrictEqual(flow.slice(4).map(s=>s.turn),[0,1,2]);
  for(let i=0;i<flow.length;i++){
    await page.locator('textarea[aria-label="직접 답하기"]').fill('That sounds good.');
    await page.getByRole('button',{name:'답 확인하기'}).click();
    if(await page.getByRole('button',{name:'다른 답으로 계속'}).count())await page.getByRole('button',{name:'다른 답으로 계속'}).click();
    await page.getByRole('button',{name:i===flow.length-1?'대화 마치기':'다음 대화'}).click();
    const progress=await page.evaluate(()=>({count:S.daily.counts.conversation_turn,awards:S.ledger.filter(x=>x.r.startsWith('미션: 대화에서 직접 답하기')).length}));
    assert.equal(progress.count,i+1,'each episode or unit response counts once');
    assert.equal(progress.awards,i>=2?1:0,'the three-response mission awards only once, even when a prelude adds another turn');
  }
  const actual=await page.evaluate(()=>({daily:S.daily,awards:S.ledger.filter(x=>x.r.startsWith('미션: 대화에서 직접 답하기'))}));
  assert.equal(actual.daily.counts.conversation_turn,flow.length,'the actual conversation flow counts every story and unit response');
  assert(actual.daily.done.includes('conversation'));assert.equal(actual.awards.length,1,'one completed conversation grants the mission reward exactly once');
  assert.deepStrictEqual(errors,[]);console.log('conversation missions migration PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
