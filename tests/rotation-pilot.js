const {chromium,devices}=require('playwright'); const assert=require('assert');
(async()=>{const browser=await chromium.launch(); try {
  const page=await browser.newPage({...devices['Pixel 7']}); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{if(!localStorage.getItem('malmun.v1')) localStorage.setItem('malmun.v1',JSON.stringify({v:3,onboarded:true,level:'A1'}));});
  await page.goto(process.argv[2]);
  const first=await page.evaluate(()=>nextRotationUnit(buildCurriculum()).id);
  assert.equal(first,'A1·카페·식당');
  const coverage=await page.evaluate(()=>({units:buildCurriculum().units.length,reviewed:buildCurriculum().units.filter(u=>u.hasTask).map(u=>u.id)}));
  assert.equal(coverage.units,60);assert.deepStrictEqual(coverage.reviewed,['A1','A2','B1','B2','C1'].flatMap(level=>['카페·식당','스몰토크','여행','직장·면접','감정·의견','쇼핑','전화·약속','병원·약국','집·생활','학교·공부','취미·여가','온라인·SNS'].map(tag=>level+'·'+tag)));
  const catalog=await page.evaluate(()=>Object.values(SCENE_LESSONS).map(lesson=>{const unit=buildCurriculum().units.find(u=>u.id===lesson.id);return {unit:!!unit,unique:new Set(lesson.cards).size===lesson.cards.length,cards:lesson.cards.every(id=>unit && unit.cards.includes(id)),turns:lesson.turns.every(t=>t.en&&t.ko&&t.answer&&t.wrong.length===2&&new Set([t.answer,...t.wrong]).size===3&&lesson.cards.some(id=>cardById(id).en===t.answer))};}));
  assert(catalog.every(x=>x.unit&&x.unique&&x.cards&&x.turns),'curated tasks must reference matching unit expressions and distinct answers');
  const groups=await page.evaluate(()=>Object.entries(EXPRESSION_GROUPS).map(([id,items])=>{const unit=buildCurriculum().units.find(u=>u.id===id), ids=items.flatMap(x=>x[1]);return {id,groups:items.every(([goal,cs])=>!!goal&&cs.length>=2&&cs.length<=4),distinct:new Set(ids).size===ids.length,complete:!!unit&&ids.length===unit.cards.length&&unit.cards.every(key=>ids.includes(key)),scene:sceneForUnit(id).cards.every(key=>items[0][1].includes(key))};}));
  assert.equal(groups.length,60);assert(groups.every(x=>x.groups&&x.distinct&&x.complete&&x.scene),'each grouped expression must belong to exactly one small group');
  const levels=await page.evaluate(()=>{const original=S;try{return LEVELS.map(level=>{S=hydrate({v:6,level,words:{},cards:{}});const linked=new Set(DECK.filter(c=>c.lvl===level).flatMap(c=>toks(c.en)).map(lookupTok).filter(Boolean).map(e=>e.w));return {level,words:vocabNext(4).every(w=>linked.has(w)),episode:EPISODES.some(e=>e.lvl===level),prompt:PROMPTS.some(p=>p.lvl===level),scenario:SCENARIOS.some(s=>s.lvl===level)};});}finally{S=original;}});
  assert(levels.every(x=>x.words&&x.episode&&x.prompt&&x.scenario),'each common level has linked words, listening and speaking material');
  const rotation=await page.evaluate(()=>{const before=JSON.stringify(S);const a=nextRotationUnit(buildCurriculum()).id;const b=nextRotationUnit(buildCurriculum()).id; return {a,b,unchanged:before===JSON.stringify(S)};});
  assert.equal(rotation.a,rotation.b);assert(rotation.unchanged,'preview must not change saved state');
  const remaining=await page.evaluate(()=>{const original=S;try{const ids=unitCards('A1','카페·식당'),cards={};ids.slice(0,20).forEach(id=>cards[id]={s:2,reps:1,due:Date.now()+86400000});S=hydrate({v:6,level:'A1',cards,scenePractice:{'A1·카페·식당':{at:Date.now(),modes:['선택']}}});return {complete:buildCurriculum().units.find(u=>u.id==='A1·카페·식당').complete,next:nextRotationUnit(buildCurriculum()).id};}finally{S=original;}});
  assert.deepStrictEqual(remaining,{complete:true,next:'A1·카페·식당'},'completed units with unseen expressions remain in rotation');
  const finishedLevel=await page.evaluate(()=>{const original=S;try{const cards={};DECK.filter(c=>c.lvl==='A1').forEach(c=>cards[c.id]={s:5,reps:2,due:Date.now()+86400000});S=hydrate({v:6,level:'A1',cards,legacyCompletedUnits:Object.fromEntries(buildCurriculum().units.filter(u=>u.lvl==='A1').map(u=>[u.id,true]))});return nextRotationUnit(buildCurriculum()).lvl;}finally{S=original;}});
  assert.equal(finishedLevel,'A1','finishing a level must not silently advance the learner to another level');
  const mixed=await page.evaluate(()=>{const original=S;try{const ids=unitCards('A1','카페·식당'),cards={};ids.slice(0,2).forEach(id=>cards[id]={s:2,reps:1,due:0});S=hydrate({v:6,level:'A1',cards,settings:{goal:10},focusUnit:'A1·여행'});const s=buildSession();return {new:s.steps.filter(x=>x.type==='listen').map(x=>x.id),scenes:s.steps.filter(x=>x.type==='scene').length};}finally{S=original;}});
  assert.equal(mixed.new.length,1);assert(await page.evaluate(id=>unitCards('A1','여행').includes(id),mixed.new[0]));assert.equal(mixed.scenes,0,'task waits until its expressions have been introduced');
  const migrated=await page.evaluate(()=>{ const ids=unitCards('A1','카페·식당');const cards={};ids.slice(0,Math.ceil(ids.length*.8)).forEach(id=>cards[id]={s:2});return hydrate({v:2,cards}); });
  assert(migrated.legacyCompletedUnits['A1·카페·식당'],'legacy completion must be preserved');
  const staged=await page.evaluate(()=>{const cards={};for(const tag of ['여행','카페·식당']){const ids=unitCards('A1',tag);ids.slice(0,Math.ceil(ids.length*.8)).forEach(id=>cards[id]={s:2});}const prior=hydrate({v:3,cards});return {travel:!!prior.legacyCompletedUnits['A1·여행'],cafe:!!prior.legacyCompletedUnits['A1·카페·식당']};});
  assert.deepStrictEqual(staged,{travel:true,cafe:false},'newly introduced tasks preserve old completions without promoting an unfinished earlier task');
  const stagedV4=await page.evaluate(()=>{const cards={};for(const tag of ['전화·약속','카페·식당']){const ids=unitCards('A1',tag);ids.slice(0,Math.ceil(ids.length*.8)).forEach(id=>cards[id]={s:2});}const prior=hydrate({v:4,cards});return {phone:!!prior.legacyCompletedUnits['A1·전화·약속'],cafe:!!prior.legacyCompletedUnits['A1·카페·식당']};});
  assert.deepStrictEqual(stagedV4,{phone:true,cafe:false},'later rollout preserves newly gated completions without promoting unfinished earlier tasks');
  const stagedV5=await page.evaluate(()=>{const cards={};for(const tag of ['집·생활','카페·식당']){const ids=unitCards('A1',tag);ids.slice(0,Math.ceil(ids.length*.8)).forEach(id=>cards[id]={s:2});}const prior=hydrate({v:5,cards});return {home:!!prior.legacyCompletedUnits['A1·집·생활'],cafe:!!prior.legacyCompletedUnits['A1·카페·식당']};});
  assert.deepStrictEqual(stagedV5,{home:true,cafe:false},'newly gated units retain existing completion without promoting unfinished earlier tasks');
  const gating=await page.evaluate(()=>{const original=S;try {const ids=unitCards('A1','카페·식당'), cards={}; ids.slice(0,Math.ceil(ids.length*.8)).forEach(id=>cards[id]={s:2});S=hydrate({v:3,cards,level:'A1'});const unit=()=>buildCurriculum().units.find(u=>u.id==='A1·카페·식당');const before=unit().complete;S.scenePractice['A1·카페·식당']={at:Date.now(),modes:['선택']};const after=unit().complete;S=hydrate({v:2,cards,level:'A1'});return {before,after,legacy:unit().complete};}finally{S=original;}});
  assert.deepStrictEqual(gating,{before:false,after:true,legacy:true});
  const pendingTask=await page.evaluate(()=>{const original=S;try {const ids=unitCards('A1','카페·식당'), cards={};ids.forEach(id=>cards[id]={s:2,d:5,due:Date.now()+86400000,reps:1,lapses:0,last:Date.now()});S=hydrate({v:3,cards,level:'A1'});const s=buildSession();return {unit:s.unit.id,fresh:s.steps.filter(x=>x.type==='listen').length,scene:s.steps.filter(x=>x.type==='scene').length};}finally{S=original;}});
  assert.deepStrictEqual(pendingTask,{unit:'A1·카페·식당',fresh:0,scene:3},'a task remains reachable after all unit expressions have been seen');
  const nextGroup=await page.evaluate(()=>{const original=S;try {const cards={};CAFE_PILOT.cards.forEach(id=>cards[id]={s:2,d:5,due:Date.now()+86400000,reps:1,lapses:0,last:Date.now()});S=hydrate({v:3,cards,level:'A1',scenePractice:{'A1·카페·식당':{at:Date.now(),modes:['선택']}}});const s=buildSession();return {group:nextExpressionGroup(buildCurriculum().units.find(u=>u.id==='A1·카페·식당')).goal,fresh:s.steps.filter(x=>x.type==='listen').map(x=>x.id)};}finally{S=original;}});
  assert.equal(nextGroup.group,'음료와 수량을 고르기');assert(nextGroup.fresh.every(id=>['xt7stxb','x106kgsa','x1yqxbdw','x1wjlou5'].includes(id)));
  const sessionData=await page.evaluate(()=>{const s=buildSession();return {fresh:s.steps.filter(x=>x.type==='listen').map(x=>x.id),scenes:s.steps.filter(x=>x.type==='scene').length};});
  assert(sessionData.fresh.length<=4 && sessionData.fresh.length>0);assert(sessionData.fresh.every(id=>CAFE_TEST_IDS.includes(id)));assert.equal(sessionData.scenes,3);
  const manual=await page.evaluate(()=>{S.focusUnit='A1·여행';const s=buildSession();return {id:s.unit.id,rotates:s.rotationUnit};});
  assert.equal(manual.id,'A1·여행');assert.equal(manual.rotates,null,'choosing a unit must not advance automatic rotation');
  await page.evaluate(()=>{session={steps:[0,1,2].map(turn=>({type:'scene',id:'A1·카페·식당',turn})),i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false,unit:{id:'A1·카페·식당',lvl:'A1',complete:false},rotationUnit:'A1·카페·식당'};renderStep();});
  const answers=['A coffee, please.','Iced, please.','To go, please.'];
  for(let i=0;i<answers.length;i++){
    if(i===0){await page.getByRole('button',{name:'Where is the station?'}).click();assert((await page.locator('[role="status"]').innerText()).includes('다시 골라'));}
    await page.getByRole('button',{name:answers[i],exact:true}).click();
    if(i===1) await page.getByLabel('직접 답하기').fill('Iced, please.');
    await page.locator('.actionbar .primary').click();
    if(i<2) assert.equal(await page.evaluate(()=>S.pendingSession.i),i+1);
    if(i===0){await page.waitForFunction(()=>JSON.parse(localStorage.getItem('malmun.v1')).pendingSession?.i===1);await page.reload();await page.locator('.daily-plan .cta').click();await page.waitForFunction(()=>session && session.i===1);}
  }
  assert((await page.locator('.recap-learning').allInnerTexts()).some(x=>x.includes('선택') && x.includes('직접 입력')));
  const end=await page.evaluate(()=>({practice:S.scenePractice['A1·카페·식당'],next:nextRotationUnit(buildCurriculum()).tag,rotation:S.rotation.A1, overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.deepStrictEqual(end.practice.modes,['선택','직접 입력','선택']);assert.equal(end.rotation,first);assert.notEqual(end.next,'카페·식당');assert(!end.overflow);
  const repeat=await page.evaluate(()=>{S.focusUnit='A1·카페·식당';return buildSession().steps.filter(x=>x.type==='scene').length;});assert.equal(repeat,3,'completed scenarios remain available when the unit is chosen explicitly');
  for (const size of [{width:320,height:568},{width:390,height:844}]) {
    await page.setViewportSize(size);
    await page.evaluate(()=>{caps.dict=false;session={steps:[{type:'recall',id:'c01'}],i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false};renderStep();});
    await page.locator('#answer').fill('a completely different answer');
    await page.locator('.actionbar button').click();
    await page.getByRole('button',{name:'예문 다시 익히기'}).waitFor();
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
    const geometry=await page.evaluate(()=>{const example=[...document.querySelectorAll('.task .diff')].at(-1).getBoundingClientRect(),bar=document.querySelector('.actionbar').getBoundingClientRect();return {top:example.top,bottom:example.bottom,barTop:bar.top};});
    assert(geometry.top>=0 && geometry.bottom<=geometry.barTop+1,`example must remain fully visible above actions at ${size.width}x${size.height}: ${JSON.stringify(geometry)}`);
  }
  assert.deepStrictEqual(errors,[]);console.log('rotation, legacy completion and cafe pilot: PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
const CAFE_TEST_IDS=['x181ld2c','x1nxc51e','c03','c01'];
