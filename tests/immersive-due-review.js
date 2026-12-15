const {chromium,devices}=require('playwright');
const assert=require('assert');
const path=require('path');
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+process.argv[2]);
  if(!await p.evaluate(()=>typeof immersiveDueReview==='function'))await p.addScriptTag({path:path.resolve(__dirname,'../js/immersive-due-review.js')});
  await p.evaluate(()=>{
   S.words={};S.cards={};S.wordCache={};
   S.wordCache['ran out of']={w:'ran out of',ko:'다 떨어지다',forms:[],band:3};
   S.wordCache['almond']={w:'almond',ko:'아몬드',forms:[],band:3};
   S.wordCache['unrelated']={w:'unrelated',ko:'관계없는',forms:[],band:3};
   S.wordCache['opaquezz']={w:'opaquezz',ko:'',forms:[],band:3};
   for(const w of ['ran out of','almond','unrelated','opaquezz']){S.words[w]={added:Date.now(),stage:1,misses:0};S.cards['w:'+w]={s:1.5,d:5,due:Date.now()-1000,reps:1,lapses:0,last:Date.now()-86400000};}
   S.cards['w:ran out of'].due=Date.now()-3000;S.cards['w:unrelated'].due=Date.now()-9000;
   session={i:0,done:false,resumable:true,steps:[{type:'conversation',id:'scene',turn:0}],integrated:{words:[]}};
   S.pendingSession={i:0,steps:[{type:'conversation',id:'scene',turn:0}],integrated:{words:[]}};
   document.querySelector('#app').replaceChildren(immersiveDueReview(session,'We ran out of almond milk.','아몬드 우유가 다 떨어졌어요.'));
  });
  const detail=p.locator('.immersive-due-review');assert.equal(await detail.count(),1);
  await detail.locator('summary').click();assert((await detail.innerText()).includes('We _____ almond milk.'));
  const input=detail.getByRole('textbox'),check=detail.getByRole('button',{name:'내 답 확인'});
  await input.fill('a private wrong guess');await check.click();assert((await detail.getByRole('status').innerText()).includes('다른 자연스러운'));
  assert.equal(await p.evaluate(()=>S.cards['w:ran out of'].reps),1,'incorrect guesses are not penalized');
  await input.fill('ran out of');await check.click();
  assert.equal(await p.evaluate(()=>S.cards['w:ran out of'].reps),2,'independent exact retrieval schedules the existing card');
  assert.equal(await p.evaluate(()=>S.words['ran out of'].stage),1,'recall does not advance the learning ladder');
  assert.equal(await p.evaluate(()=>S.pendingSession.immersiveDueDone[0]),'ran out of');
  assert(!await p.evaluate(()=>JSON.stringify(S).includes('a private wrong guess')),'draft answers are never persisted');
  await p.evaluate(()=>document.querySelector('#app').replaceChildren(immersiveDueReview(session,'We ran out of almond milk.','아몬드 우유가 다 떨어졌어요.')));
  await detail.locator('summary').click();assert((await detail.innerText()).includes('We ran out of _____ milk.'));
  await detail.getByRole('button',{name:'표현 보기'}).click();
  assert.equal(await p.evaluate(()=>S.cards['w:almond'].reps),1,'revealed answers do not move the schedule');
  assert.equal(await p.evaluate(()=>S.words.almond.stage),1,'revealed answers do not advance the ladder');
  assert.equal(await p.evaluate(()=>immersiveDueReview(session,'We ran out of almond milk.','')===null),true,'finished items never repeat within one session');
  await p.evaluate(()=>{session.immersiveDueDone=[];S.cards['w:almond'].due=Date.now()+100000;S.cards['w:ran out of'].due=Date.now()+100000;});
  assert.equal(await p.evaluate(()=>immersiveDueReview(session,'We ran out of almond milk.','')===null),true,'future items are not presented prematurely');
  // A related item takes priority even when an unrelated item's saved scene
  // has been due longer; after it is handled, reuse only real saved context.
  await p.evaluate(()=>{
   session.immersiveDueDone=[];S.cards['w:ran out of'].due=Date.now()-1000;
   S.cards['w:almond'].due=Date.now()-9000;
   S.words.almond.src={en:'I prefer almond milk.',ko:'아몬드 우유를 선호해요.'};
   S.words.unrelated.src={en:'This sentence has no matching term.',ko:'표현이 없는 문장'};
   S.cards['w:opaquezz'].due=Date.now()-12000;S.words.opaquezz.src={en:'The opaquezz item.',ko:'모르는 항목'};
   document.querySelector('#app').replaceChildren(immersiveDueReview(session,'We ran out of milk.','우유가 다 떨어졌어요.'));
  });
  await detail.locator('summary').click();assert((await detail.innerText()).includes('We _____ milk.'),'current scene outranks older unrelated context');
  await detail.getByRole('button',{name:'표현 보기'}).click();
  const oldReps=await p.evaluate(()=>S.cards['w:almond'].reps);
  await p.evaluate(()=>document.querySelector('#app').replaceChildren(immersiveDueReview(session,'Nothing relevant here.','여기에는 없어요.')));
  assert((await detail.locator('summary').innerText()).includes('이전 장면에서 저장한 표현'));
  await detail.locator('summary').click();assert((await detail.innerText()).includes('I prefer _____ milk.'));
  assert((await detail.innerText()).includes('아몬드 우유를 선호해요.'),'fallback retains the real original translation');
  await detail.getByRole('button',{name:'표현 보기'}).click();
  assert.equal(await p.evaluate(()=>S.cards['w:almond'].reps),oldReps,'showing earlier context leaves the schedule alone');
  assert.equal(await p.evaluate(()=>immersiveDueReview(session,'Nothing relevant here.','')===null),true,'unknown meaning and a source missing the expression are excluded');
  await p.evaluate(()=>{
    session.immersiveDueDone=[];S.words={};S.cards={};S.wordCache={};
    S.wordCache.stomach={w:'stomach',ko:'위',forms:[],band:3};
    S.words.stomach={added:Date.now()-10000,stage:1,misses:0};
    S.cards['w:stomach']={s:1.5,d:5,due:Date.now()-1000,reps:1,lapses:0,last:Date.now()-86400000};
    document.querySelector('#app').replaceChildren(immersiveDueReview(session,'An empty stomach can hurt your stomach.','빈속이면 위가 아플 수 있어요.'));
  });
  await detail.locator('summary').click();
  assert.equal((await detail.locator('.prompt-en').innerText()).toLowerCase().includes('stomach'),false,'every occurrence must be masked');
  assert.equal((await detail.locator('.prompt-en').innerText()).match(/_____/g).length,2);
  await p.evaluate(()=>{
    S.words={walkxyz:{added:Date.now()-10000,stage:1,misses:0}};
    S.wordCache.walkxyz={w:'walkxyz',ko:'걷다',forms:['walksxyz'],band:3};
    S.cards={'w:walkxyz':{s:1.5,d:5,due:Date.now()-1000,reps:1,lapses:0,last:Date.now()-86400000}};
  });
  assert.equal(await p.evaluate(()=>immersiveDueReview(session,'I walkxyz and she walksxyz.','')===null),true,'mixed inflections are skipped instead of leaking an answer or requiring an ambiguous single form');
  // Exercise the real conversation renderer, not only the helper.
  await p.evaluate(()=>{
   S.pendingSession=null;S.words={question:{added:Date.now(),stage:1,misses:0,src:{en:'Do you have a question?',ko:'질문 있나요?'}}};
   S.cards={'w:question':{s:1.5,d:5,due:Date.now()-1000,reps:1,lapses:0,last:Date.now()-86400000}};
   S.focusUnit='A1·학교·공부';session=buildConversationSession();session.resumable=true;rememberSession(0);renderStep();
  });
  await p.getByRole('textbox',{name:'직접 답하기'}).fill('Yes, please.');
  await p.getByRole('button',{name:'내 답 확인하기'}).click();
  let integrated=p.locator('.conversation-review .immersive-due-review');
  assert.equal(await integrated.count(),1,'due exercise is part of actual answer review');
  await integrated.locator('summary').click();assert((await integrated.innerText()).includes('Do you have a _____?'));
  await integrated.getByRole('button',{name:'표현 보기'}).click();
  for(let i=0;i<3;i++){
    await p.locator('.actionbar .primary').click();
    if(i<2){await p.getByRole('textbox',{name:'직접 답하기'}).fill('Thank you.');await p.getByRole('button',{name:'내 답 확인하기'}).click();}
  }
  assert((await p.locator('#app').innerText()).includes('이번 학습을 마쳤어요'));
  await p.evaluate(()=>{S.pendingSession=null;S.focusUnit='A1·카페·식당';session=buildConversationSession();session.resumable=true;rememberSession(0);renderStep();});
  await p.getByRole('textbox',{name:'직접 답하기'}).fill('A coffee, please.');await p.getByRole('button',{name:'내 답 확인하기'}).click();
  integrated=p.locator('.conversation-review .immersive-due-review');
  assert((await integrated.locator('summary').innerText()).includes('이전 장면에서 저장한 표현'),'uncompleted due item returns in a later real session');
  // A newly saved item has no schedule until a later session independently
  // retrieves it; viewing or saying it felt familiar must not create a card.
  await p.evaluate(()=>{
    S.words={};S.cards={};S.wordCache=S.wordCache||{};
    S.wordCache.zestxyz={w:'zestxyz',ko:'직접 저장한 뜻',forms:[],band:3};
    S.wordNew={day:dayKey(),n:0};S.settings.wordsPerDay=5;S.goal=null;
    const now=Date.now();S.words.zestxyz={added:now,stage:0,misses:0,src:{en:'I said zestxyz today.',ko:'오늘 그 표현을 말했어요.'}};
    session={i:0,done:false,resumable:true,started:now-100,immersiveWords:['zestxyz'],steps:[{type:'conversation',id:'scene',turn:0}],integrated:{words:[]}};
    S.pendingSession={i:0,steps:[{type:'conversation',id:'scene',turn:0}],integrated:{words:[]}};
  });
  assert.equal(await p.evaluate(()=>immersiveDueReview(session,'I said zestxyz today.','')===null),true,'a just-saved item is not asked again in the same session');
  await p.evaluate(()=>{session.started=Date.now()+1000;session.immersiveWords=[];document.querySelector('#app').replaceChildren(immersiveDueReview(session,'A different scene.','다른 장면'));});
  await detail.locator('summary').click();assert((await detail.innerText()).includes('I said _____ today.'));
  await detail.getByRole('button',{name:'표현 보기'}).click();
  assert.equal(await p.evaluate(()=>!!S.cards['w:zestxyz']),false,'revealing a fresh expression does not create a card');
  assert.equal(await p.evaluate(()=>S.wordNew.n),0,'revealing uses no daily allowance');
  await p.evaluate(()=>{session.immersiveDueDone=[];document.querySelector('#app').replaceChildren(immersiveDueReview(session,'A different scene.','다른 장면'));});
  await detail.locator('summary').click();await detail.getByRole('textbox').fill('zestxyz');await detail.getByRole('button',{name:'내 답 확인'}).click();
  assert.equal(await p.evaluate(()=>S.cards['w:zestxyz'].reps),1,'independent recall creates one new card');
  assert.equal(await p.evaluate(()=>S.wordNew.n),1,'independent recall uses exactly one daily slot');
  assert.equal(await p.evaluate(()=>S.words.zestxyz.stage),0,'independent recall does not falsely advance the ladder');
  await p.evaluate(()=>{delete S.cards['w:zestxyz'];session.immersiveDueDone=[];S.wordNew.n=wordsPerDay();});
  await p.evaluate(()=>document.querySelector('#app').replaceChildren(immersiveDueReview(session,'A different scene.','')));
  await detail.locator('summary').click();await detail.getByRole('textbox').fill('zestxyz');await detail.getByRole('button',{name:'내 답 확인'}).click();
  assert((await detail.getByRole('status').innerText()).includes('복습 일정은 아직 만들지 않았어요'),'at the daily limit, actual practice remains available and explains scheduling');
  assert.equal(await p.evaluate(()=>!!S.cards['w:zestxyz']),false,'daily limit prevents scheduling but not practice');
  await p.evaluate(()=>{
    S.pendingSession=null;S.wordNew={day:dayKey(),n:0};S.cards={};
    S.words={question:{added:Date.now()-60000,stage:0,misses:0,src:{en:'Do you have a question?',ko:'질문 있나요?'}}};
    S.focusUnit='A1·학교·공부';session=buildConversationSession();session.resumable=true;rememberSession(0);renderStep();
  });
  await p.getByRole('textbox',{name:'직접 답하기'}).fill('Yes, please.');await p.getByRole('button',{name:'내 답 확인하기'}).click();
  integrated=p.locator('.conversation-review .immersive-due-review');
  await integrated.locator('summary').click();await integrated.getByRole('textbox').fill('question');await integrated.getByRole('button',{name:'내 답 확인'}).click();
  assert.equal(await p.evaluate(()=>S.cards['w:question'].reps),1,'previously saved new words can be scheduled through the real conversation flow');
  assert.equal(await p.evaluate(()=>S.wordNew.n),1);
  for(const viewport of [{width:320,height:700},{width:390,height:844}]){
    await p.setViewportSize(viewport);
    await p.evaluate(()=>{
      S.words={zestxyz:{added:Date.now()-60000,stage:0,misses:0,src:{en:'I said zestxyz today.',ko:'오늘 그 표현을 말했어요.'}}};S.cards={};session.immersiveDueDone=[];S.wordNew.n=0;
      const app=document.querySelector('#app'),spacer=document.createElement('div');spacer.style.height='1200px';
      app.replaceChildren(spacer,immersiveDueReview(session,'A different scene.','다른 장면'));
      actionBar(h('button',{},'다음 대화'));
    });
    await detail.locator('summary').click();await p.waitForTimeout(100);
    const rects=await p.evaluate(()=>{
      const r=e=>e.getBoundingClientRect().toJSON();
      return {input:r(document.querySelector('.immersive-due-review input')),button:r(document.querySelector('.immersive-due-review button')),bar:r(document.querySelector('.actionbar'))};
    });
    assert(rects.input.height>=44,'input has a usable touch target');
    assert(rects.input.top>=0 && rects.button.bottom<=rects.bar.top,'input and controls stay visible above fixed action bar');
  }
  assert.deepStrictEqual(errors,[]);await context.close();console.log('due contextual recall: PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
