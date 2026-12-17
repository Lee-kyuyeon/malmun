const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+process.argv[2]);
  const coverage=await p.evaluate(()=>({units:Object.keys(CONVERSATIONS),scenes:EPISODES.flatMap(e=>e.scenes.map((_,i)=>({id:e.id,i}))),levels:[...new Set(Object.keys(CONVERSATIONS).map(id=>id.split('·')[0]))]}));
  assert.equal(coverage.units.length,60);assert.equal(coverage.scenes.length,35);
  await p.evaluate(()=>{window.__sayCalls=[];say=async (en)=>{window.__sayCalls.push(en);return true;};});
  const CONVERSATION_TURNS=[0,1,2];
  for(const item of [...coverage.units.flatMap(id=>CONVERSATION_TURNS.map(i=>({type:'unit',id,i}))),...coverage.scenes.map(s=>({type:'scene',...s}))]){
   const result=await p.evaluate(async item=>{
    const fail=message=>{throw Error(`${item.type} ${item.id} ${item.i??''}: ${message}`)};
    S.pendingSession=null;S.words={};S.cards={};S.wordCache={};window.__sayCalls=[];
    let expected;
    if(item.type==='scene'){
      const ep=EPISODES.find(e=>e.id===item.id),owner=unifiedUnitForEpisode(item.id,item.i);
      if(!owner)fail('original scene has no unit');S.level=ep.lvl;S.focusUnit=owner;session=buildConversationSession();session.resumable=true;
      const index=session.steps.findIndex(x=>(x.episodeId===item.id && x.turn===item.i)||(x.sourceEpisode===item.id && x.sourceScene===item.i));
      if(index<0)fail('original scene missing from its unit');session.i=index;rememberSession(index);renderStep();expected=ep.scenes[item.i].lines.map(x=>x.en);
    }else{
      S.level=item.id.split('·')[0];S.focusUnit=item.id;session=buildConversationSession();session.resumable=true;const unitIndex=session.steps.findIndex(x=>x.type==='conversation' && x.id===item.id && x.turn===item.i && !x.episodeId);
      if(unitIndex<0)fail('unit turn missing');session.i=unitIndex;rememberSession(unitIndex);renderStep();
      const linked=unifiedUnitAudio(session.steps[unitIndex]);expected=linked?linked.lines.map(x=>x.en):[conversationFor(item.id).turns[item.i][0]];
    }
    const box=document.querySelector('.conversation-task');if(!box)fail('conversation renderer missing');
    const btn=(text,root=box)=>[...root.querySelectorAll('button')].find(x=>x.textContent.trim()===text);
    btn('상대의 말 듣기').click();await new Promise(r=>setTimeout(r,0));
    if(JSON.stringify(window.__sayCalls.slice(0,expected.length))!==JSON.stringify(expected))fail('audio did not play original scene lines in order');
    const help=box.querySelector('details.conversation-help');help.open=true;
    btn('영어 보기').click();const transcript=box.querySelector('#conversation-transcript');if(transcript.hidden)fail('transcript did not open');
    const token=transcript.querySelector('.immersive-word-tokens button.tw');if(!token)fail('no word target');token.click();
    if(!document.querySelector('.sheet'))fail('word did not open');
    if(document.querySelector('.sheet [data-word-choice]'))document.querySelector('.sheet [data-word-choice]').click();
    if(!Object.keys(S.words||{}).length)fail('word was not saved');closeSheet();
    btn('단어 조각으로 도움 받기').click();
    const tileRoot=box.querySelector('.immersive-tiles'),bank=tileRoot.querySelector('[aria-label="고를 수 있는 단어 조각"]');
    if(!bank)fail('tile bank missing');
    const count=bank.querySelectorAll('[data-tile-index]').length;
    for(let i=0;i<count;i++){const t=bank.querySelector(`[data-tile-index="${i}"]`);if(!t)fail('missing tile '+i);t.click();}
    btn('예문 순서 확인',tileRoot).click();const use=btn('내 답에 넣기',tileRoot);if(!use||use.hidden)fail('matching tiles cannot be used');use.click();
    const input=box.querySelector('textarea[aria-label="직접 답하기"]');if(!input.value.trim())fail('answer was not inserted');
    btn('내 답 확인하기').click();await new Promise(r=>setTimeout(r,0));
    const review=box.querySelector('[aria-label="내 답 확인 결과"]');if(!review||review.hidden)fail('review did not open');
    const next=[...document.querySelectorAll('.actionbar button')].find(b=>b.textContent.trim()==='다음 대화'||b.textContent.trim()==='대화 마치기');
    // Some branching lessons require the learner to explicitly choose their intent.
    if(next && next.disabled){const intent=review.querySelector('[aria-label="대화 방향 선택"] button');if(intent)intent.click();}
    if(!next||next.disabled)fail('cannot continue after answer');next.click();
    const speak=session.integrated.speak.at(-1);if(!speak||speak.mode!=='tiles')fail('tiles misclassified as speech');
    if(JSON.stringify(S.pendingSession).includes(input.value.trim()))fail('answer persisted');
    return true;
   },item);
   assert.equal(result,true);
  }
  console.log('180 unit turns and 35 scene entries: audio, word selection, tile scaffold and answer PASS');
  // Exercise a full exit/resume and failed-audio journey at every level.
  for(const level of coverage.levels){
    const id=coverage.units.find(x=>x.startsWith(level+'·'));
    await p.evaluate(id=>{
      S.pendingSession=null;S.words={};S.cards={};S.wordCache={};S.level=id.split('·')[0];S.focusUnit=id;history.replaceState(null,'','#learn');
      session=buildConversationSession();session.resumable=true;rememberSession(0);renderStep();
      say=async()=>false;
    },id);
    await p.getByRole('button',{name:'상대의 말 듣기'}).click();
    await p.waitForFunction(()=>{const x=document.querySelector('#conversation-transcript');return x && !x.hidden;});
    assert((await p.locator('.conversation-task').innerText()).includes('재생하지 못했어요'),level+' audio failure has a usable transcript');
    await p.locator('.conversation-task .immersive-word-tokens button.tw').first().click();
    if(await p.locator('.sheet [data-word-choice]').count())await p.locator('.sheet [data-word-choice]').first().click();
    await p.evaluate(()=>closeSheet());
    const selected=await p.evaluate(()=>session.immersiveWords[0]);
    await p.locator('textarea[aria-label="직접 답하기"]').fill('Private learner response');
    await p.evaluate(()=>flushSave());
    assert.equal(await p.evaluate(()=>JSON.stringify(S).includes('Private learner response')),false,level+' draft is private');
    await p.getByRole('button',{name:'그만하기'}).click();
    await p.waitForURL(/#home$/);
    assert.equal(await p.evaluate(()=>S.pendingSession.immersiveWords[0]),selected,level+' selected word survives exit');
    // Home may show an earned badge after its delayed celebration timer.
    await p.waitForTimeout(550);
    if(await p.locator('.sheet').count())await p.locator('.sheet').getByRole('button',{name:'닫기'}).click();
    await p.locator('.home-lesson-card .cta').click();
    await p.waitForURL(/#learn$/);
    assert.equal(await p.locator('textarea[aria-label="직접 답하기"]').inputValue(),'',level+' draft does not survive exit');
    assert.equal(await p.evaluate(()=>session.immersiveWords.includes(Object.keys(S.words)[0])),true,level+' selected word survives resume');
    await p.locator('textarea[aria-label="직접 답하기"]').fill('Private answer again');
    await p.getByRole('button',{name:'내 답 확인하기'}).click();
    const next=p.locator('.actionbar button').last();
    if(await next.isDisabled())await p.locator('[aria-label="대화 방향 선택"] button').first().click();
    await next.click();
    assert.equal(await p.evaluate(()=>session.integrated.speak[0].mode),'text',level+' typed input is not spoken completion');
    assert.equal(await p.evaluate(()=>JSON.stringify(S).includes('Private answer again')),false,level+' submitted answer is private');
  }
  console.log('A1–C1: failure fallback, private answers, text participation and exit/resume PASS');
  // Every connected unit plays its assigned story scenes in sequence before the unit turns.
  const preludeUnits=await p.evaluate(()=>Object.keys(UNIFIED_STORY_ASSIGNMENTS));
  assert(preludeUnits.length>0,'curated unit connections exist');
  for(const id of preludeUnits){
    const state=await p.evaluate(async id=>{
      S.pendingSession=null;S.unifiedEpisodeProgress={};S.storyProgress=null;S.level=id.split('·')[0];S.focusUnit=id;
      session=buildConversationSession();session.resumable=true;rememberSession(0);renderStep();
      let count=0;
      while(session.steps[session.i].episodeId){
        const step=session.steps[session.i],source=unifiedEpisodeLesson(step.episodeId)?.episode;
        if(!source || source.lvl!==S.level || !source.scenes[step.turn])throw Error(id+' invalid story source');
        window.__preludeCalls=[];say=async text=>{window.__preludeCalls.push(text);return true;};
        document.querySelector('.conversation-task .conversation-controls .speak').click();await new Promise(r=>setTimeout(r,0));
        if(JSON.stringify(window.__preludeCalls)!==JSON.stringify(source.scenes[step.turn].lines.map(line=>line.en)))throw Error(id+' story audio does not match source');
        const box=document.querySelector('.conversation-task'),field=box.querySelector('textarea[aria-label="직접 답하기"]');
        field.value='Yes, please.';field.dispatchEvent(new Event('input',{bubbles:true}));
        [...box.querySelectorAll('button')].find(b=>b.textContent.trim()==='내 답 확인하기').click();await new Promise(r=>setTimeout(r,0));
        const next=[...document.querySelectorAll('.actionbar button')].at(-1);
        if(next?.disabled){const intent=box.querySelector('[aria-label="대화 방향 선택"] button');if(intent)intent.click();}
        if(!next || next.disabled || next.textContent.trim()!=='다음 대화')throw Error(id+' cannot continue story');
        next.click();count++;
      }
      return {unit:session.steps[session.i].id,turn:session.steps[session.i].turn,count,
        text:document.querySelector('.conversation-task').innerText,legacy:Object.keys(S.unifiedEpisodeProgress).length,
        progress:getUnifiedUnitProgress(id)};
    },id);
    assert.equal(state.unit,id,id+' transitions to requested unit');assert.equal(state.turn,0,id+' starts first unit turn');
    assert(state.count>0,id+' includes story');assert.equal(state.legacy,0,id+' does not overwrite legacy episode progress');
    assert(state.text.includes('다른 대화'),id+' marks distinct transition');
    assert.equal(state.progress.completed,false,id+' story prefix alone is not unit completion');
    assert.equal(state.progress.completedSteps,state.count,id+' records each completed story scene');
  }
  console.log('same-level story-to-unit continuity and partial progress integrity PASS');
  // An existing in-progress lesson must remain intact when entering an episode.
  await p.evaluate(()=>{
    S.pendingSession=null;S.focusUnit='A1·카페·식당';session=buildConversationSession();session.resumable=true;rememberSession(0);
    S.ear={clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:5}},firstListens:[1,0,1],seen:{'arrive:0':true}};
    window.__oldEar=JSON.stringify(S.ear);window.__oldPending=JSON.stringify(S.pendingSession);
    startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe'));
  });
  assert((await p.locator('#app').innerText()).includes('이어 할 학습이 있어요'));
  assert.equal(await p.evaluate(()=>JSON.stringify(S.pendingSession)===window.__oldPending),true,'pending lesson remains until an explicit choice');
  assert.equal(await p.evaluate(()=>JSON.stringify(S.ear)===window.__oldEar),true,'legacy listening progress is untouched');
  await p.getByRole('button',{name:'이어서 학습하기'}).click();
  assert.equal(await p.evaluate(()=>session.unit.id),'A1·카페·식당');
  assert.equal(await p.evaluate(()=>JSON.stringify(S.ear)===window.__oldEar),true);
  console.log('pending lesson conflict and legacy episode history PASS');
  // Complete connected unit journeys, preserving old listening records and avoiding episode-only completion.
  const connectedUnits=await p.evaluate(()=>[...new Set([...Object.keys(UNIFIED_STORY_ASSIGNMENTS),...Object.keys(UNIFIED_STORY_EMBEDDED)])]);
  await p.evaluate(()=>{S.storyProgress=null;S.unifiedEpisodeProgress={};S.scenePractice={'A1·카페·식당':{at:5,modes:['기존 기록']}};window.__sceneBefore=JSON.stringify(S.scenePractice);});
  for(const unitId of connectedUnits){
    const done=await p.evaluate(async id=>{
      S.pendingSession=null;window.__earBefore=JSON.stringify(S.ear);say=async()=>true;
      S.level=id.split('·')[0];S.focusUnit=id;session=buildConversationSession();session.resumable=true;rememberSession(0);renderStep();
      const total=session.steps.length;
      for(let i=0;i<total;i++){
        const box=document.querySelector('.conversation-task'),field=box.querySelector('textarea[aria-label="직접 답하기"]');
        field.value='Yes, please.';field.dispatchEvent(new Event('input',{bubbles:true}));
        [...box.querySelectorAll('button')].find(b=>b.textContent.trim()==='내 답 확인하기').click();
        await new Promise(r=>setTimeout(r,0));
        const next=[...document.querySelectorAll('.actionbar button')].at(-1);
        if(next?.disabled){const intent=box.querySelector('[aria-label="대화 방향 선택"] button');if(intent)intent.click();}
        if(!next || next.disabled)throw Error(id+' cannot continue step '+i);next.click();
      }
      return {progress:getUnifiedUnitProgress(id),total,ear:JSON.stringify(S.ear)===window.__earBefore,
        legacy:Object.keys(S.unifiedEpisodeProgress).length,oldUnits:JSON.stringify(S.scenePractice)===window.__sceneBefore,recap:!!document.querySelector('#integrated-result'),saved:S.pendingSession===null};
    },unitId);
    assert.equal(done.progress.completed,true,unitId+' completed unit');
    assert.equal(done.progress.completedSteps,done.total,unitId+' records all steps');
    assert.equal(done.ear,true,unitId+' preserves legacy listening history');
    assert.equal(done.legacy,0,unitId+' does not rewrite old completion records');
    assert.equal(done.oldUnits,true,unitId+' preserves legacy unit records');
    assert.equal(done.recap,true,unitId+' shows recap');assert.equal(done.saved,true,unitId+' clears pending session');
  }
  const episodes=await p.evaluate(()=>EPISODES.map(e=>({id:e.id,...getUnifiedEpisodeProgress(e.id)})));
  for(const e of episodes)assert.equal(e.completed,true,e.id+' scenes are recorded when all owning units are completed');
  console.log('connected unit journeys preserve legacy histories and complete all original episodes PASS');
  assert.deepStrictEqual(errors,[]);await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
