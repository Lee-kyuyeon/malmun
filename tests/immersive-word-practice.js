const {chromium,devices}=require('playwright');
const assert=require('assert');
const path=require('path');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const input=process.argv[2];await page.goto(/^https?:\/\//.test(input)?input:'file://'+input);
  if(!await page.evaluate(()=>typeof immersiveWordPractice==='function'))await page.addScriptTag({path:path.resolve(__dirname,'../js/immersive-word-practice.js')});
  const words=await page.evaluate(()=>Object.values(WORDS).filter(e=>e && e.w && e.ko && !FUNC_WORDS.has(e.w)).slice(0,7).map(e=>e.w));
  assert.equal(words.length,7,'the example dictionary supplies distinct words');
  await page.evaluate(()=>{
    window.__emptySession={immersiveWords:[],integrated:{words:[]}};
    const root=immersiveWordPractice(window.__emptySession,'the and or','');
    document.querySelector('#app').replaceChildren(root);
  });
  assert.equal(await page.locator('.immersive-word-review').isHidden(),true,'a sentence without a known word stays hidden rather than inventing a fallback');
  await page.evaluate(w=>{addWord(w,{en:w,ko:'문맥'},false,{countMiss:false});window.__emptySession.immersiveWords=[w];document.querySelector('.immersive-word-review').refresh();},words[0]);
  assert.equal(await page.locator('.immersive-word-review').isVisible(),true,'newly selected words can refresh an initially empty area');
  // Curated keys must have a real meaning and occur in the utterance.
  await page.evaluate(words=>document.querySelector('#app').replaceChildren(immersiveWordPractice({immersiveWords:[]},`${words[0]} ${words[1]}`,'',[words[1]])),words);
  assert.deepStrictEqual(await page.locator('[data-practice-word]').evaluateAll(nodes=>nodes.map(e=>e.dataset.practiceWord)),[words[1]],'a matching authored key is preferred');
  await page.evaluate(words=>document.querySelector('#app').replaceChildren(immersiveWordPractice({immersiveWords:[]},words[0],'',[words[1]])),words);
  assert.deepStrictEqual(await page.locator('[data-practice-word]').evaluateAll(nodes=>nodes.map(e=>e.dataset.practiceWord)),[words[0]],'a key not in this utterance is never invented as heard content');
  await page.evaluate(()=>{
    S.wordCache={'ran out of':{w:'ran out of',ko:'다 떨어지다',pos:'표현',band:3,forms:[],parts:[]}};
    document.querySelector('#app').replaceChildren(immersiveWordPractice({immersiveWords:[]},'We ran out of oat milk.','오트 우유가 떨어졌어요.',['ran out of']));
  });
  assert.equal(await page.locator('[data-practice-word="ran out of"]').count(),1,'a documented multiword key is preserved in context');
  await page.evaluate(words=>{
    S.settings.wordsPerDay=2;S.goal=null;S.words={};S.cards={};S.wordNew=null;
    session={i:0,done:false,resumable:true,steps:[{type:'conversation',id:'A1·카페·식당',turn:0}],immersiveWords:[],integrated:{words:[]}};
    S.pendingSession={i:0,steps:[{type:'conversation',id:'A1·카페·식당',turn:0}],integrated:{words:[]}};
    window.__practice=session;
    const app=document.querySelector('#app');app.replaceChildren(immersiveWordPractice(session,words[0],'문맥 번역'));
  },words);
  let area=page.locator('.immersive-word-review');
  assert.equal(await area.count(),1);assert((await area.innerText()).includes('핵심 표현'));
  let first=area.locator(`[data-practice-word="${words[0]}"]`),field=first.getByRole('textbox');
  await field.fill('비밀로 적은 뜻');
  assert.equal(await first.getByRole('button',{name:'기억났어요'}).isVisible(),false,'self-report follows meaning reveal');
  await first.getByRole('button',{name:'뜻 확인'}).focus();await page.keyboard.press('Enter');
  assert((await first.innerText()).includes('정오를 자동으로 판정하지 않아요'));
  assert((await first.innerText()).includes('문맥에 따라 달라질 수 있어요'),'a dictionary gloss is not represented as a verified contextual meaning');
  assert.equal(await page.evaluate(()=>__practice.integrated.words.length),0,'showing a meaning does not count as recall');
  await first.getByRole('button',{name:'기억났어요'}).click();
  assert.equal(await page.evaluate(()=>Object.keys(S.cards).length),0,'an unsaved fallback cannot modify spaced repetition');
  assert.equal(await page.evaluate(()=>__practice.integrated.words[0].selfReport),'remembered');
  assert.equal(await page.evaluate(()=>__practice.integrated.words[0].recalled),false,'self-report is not presented as independently verified recall');
  await page.evaluate(()=>flushSave());
  assert(!await page.evaluate(()=>JSON.stringify(S).includes('비밀로 적은 뜻')),'typed meaning must not be persisted');
  assert.equal(await page.evaluate(()=>S.pendingSession.immersivePracticed.length),1,'the matching checkpoint keeps only the practiced ID');
  assert(!await page.evaluate(()=>localStorage.getItem('malmun.v1').includes('비밀로 적은 뜻')),'typed meaning must not enter local storage');

  await page.evaluate(words=>{
    S.words={};S.cards={};S.wordNew=null;session.immersiveWords=[];session.immersivePracticed=[];session.integrated.words=[];
    for(const w of words.slice(0,5)){addWord(w,{en:`This is ${w}.`,ko:'이 문맥의 번역'},false,{countMiss:false});session.immersiveWords.push(w);}
    const app=document.querySelector('#app');app.replaceChildren(immersiveWordPractice(session,`This is ${words[4]}.`,'이 문맥의 번역'));
  },words);
  area=page.locator('.immersive-word-review');
  let ids=await area.locator('[data-practice-word]').evaluateAll(nodes=>nodes.map(e=>e.dataset.practiceWord));
  assert.deepStrictEqual(ids,[words[4],words[3],words[2]],'recent selections appear first and the visible batch is bounded');
  const next=area.locator(`[data-practice-word="${words[3]}"]`);
  await next.getByRole('textbox').fill('두 번째 입력을 유지해요');
  first=area.locator(`[data-practice-word="${words[4]}"]`);
  await first.getByRole('button',{name:'뜻 확인'}).click();await first.getByRole('button',{name:'어려웠어요'}).click();
  assert.equal(await page.evaluate(w=>!!S.cards['w:'+w],words[4]),false,'self-report after reveal does not schedule a new word');
  await first.getByRole('button',{name:'어려웠어요'}).evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
  assert.equal(await page.evaluate(w=>!!S.cards['w:'+w],words[4]),false,'repeated events cannot create a schedule');
  assert.equal(await page.evaluate(()=>S.wordNew && S.wordNew.n || 0),0,'self-report does not consume a daily slot');
  assert.equal(await page.evaluate(w=>S.words[w].stage,words[4]),0);
  await area.evaluate(el=>el.refresh());
  ids=await area.locator('[data-practice-word]').evaluateAll(nodes=>nodes.map(e=>e.dataset.practiceWord));
  assert.deepStrictEqual(ids,[words[3],words[2],words[1]],'processed words are filtered before choosing three, so older selections are not starved');
  assert.equal(await next.getByRole('textbox').inputValue(),'두 번째 입력을 유지해요','refresh preserves unfinished input in retained cards');
  await next.getByRole('button',{name:'뜻 확인'}).click();await next.getByRole('button',{name:'기억났어요'}).click();
  assert.equal(await page.evaluate(()=>S.wordNew && S.wordNew.n || 0),0,'a remembered self-report also leaves the daily budget unchanged');
  await area.evaluate(el=>el.refresh());
  const limited=area.locator(`[data-practice-word="${words[2]}"]`);
  await limited.getByRole('button',{name:'뜻 확인'}).click();await limited.getByRole('button',{name:'어려웠어요'}).click();
  assert((await limited.getByRole('status').innerText()).includes('일정과 학습 단계는 변경하지'));
  assert.equal(await page.evaluate(w=>!!S.cards['w:'+w],words[2]),false,'self-report leaves saved words unscheduled, not lost');
  assert.equal(await page.evaluate(w=>!!S.words[w],words[2]),true);
  assert.equal(await page.evaluate(()=>S.wordNew && S.wordNew.n || 0),0);
  assert.equal(await page.evaluate(()=>JSON.stringify(S).includes('두 번째 입력을 유지해요')),false,'only IDs and self-reports enter state');

  // Existing schedules must not be changed by a post-reveal self-report.
  await page.evaluate(w=>{S.cards['w:'+w]={s:1.5,d:5,due:Date.now(),reps:1,lapses:0,last:Date.now()-86400000};window.__beforeCard=JSON.stringify(S.cards['w:'+w]);},words[1]);
  await area.evaluate(el=>el.refresh());const existing=area.locator(`[data-practice-word="${words[1]}"]`);
  await existing.getByRole('button',{name:'뜻 확인'}).click();await existing.getByRole('button',{name:'기억났어요'}).click();
  assert.equal(await page.evaluate(w=>S.cards['w:'+w].reps,words[1]),1);
  assert.equal(await page.evaluate(w=>JSON.stringify(S.cards['w:'+w])===window.__beforeCard,words[1]),true,'self-report does not postpone or advance an existing due date');
  assert.equal(await page.evaluate(()=>S.wordNew && S.wordNew.n || 0),0,'self-report leaves the daily budget unchanged');
  // A selected but unknown meaning is not silently treated as learned.
  await page.evaluate(()=>{
    const id='opaquephrasezz';S.words[id]={added:Date.now(),stage:0,misses:0};S.wordCache=S.wordCache||{};
    S.wordCache[id]={w:id,ko:'',pos:'직접 기록',band:3,forms:[],parts:[]};
    document.querySelector('#app').replaceChildren(immersiveWordPractice({immersiveWords:[id],integrated:{words:[]}},'and the',''));
  });
  assert.equal(await page.locator('.immersive-word-review').isHidden(),true,'an undefined meaning cannot be treated as a completed learning item');
  for(const term of ['do','does']){
    await page.evaluate(w=>{
      addWord(w,{en:'Do you have a question?',ko:'질문 있나요?'},false,{countMiss:false});
      document.querySelector('#app').replaceChildren(immersiveWordPractice({immersiveWords:[w]},'Do you have a question?','질문 있나요?'));
    },term);
    const card=page.locator('.immersive-word-card').first();
    await card.getByRole('button',{name:'뜻 확인'}).click();
    assert((await card.innerText()).includes('문법 역할을 할 수 있어 사전 뜻을 그대로 대입할 수 없어요'),'function words need a contextual grammar caution');
    assert((await card.innerText()).includes('정오를 자동으로 판정하지 않아요'));
  }
  // The result grows after revealing a meaning. On small screens its controls
  // need to move above the sticky navigation without requiring another swipe.
  for(const viewport of [{width:320,height:700},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    await page.evaluate(w=>{
      document.body.classList.add('focus');
      const app=document.querySelector('#app');
      const spacer=document.createElement('div');spacer.style.height='1200px';
      app.replaceChildren(spacer,immersiveWordPractice({immersiveWords:[]},w,'문맥 번역'));
      actionBar(h('button',{},'다음 대화'));
    },words[0]);
    const card=page.locator('.immersive-word-card').first();
    await card.getByRole('button',{name:'뜻 확인'}).click();
    await page.waitForTimeout(100);
    const layout=await page.evaluate(()=>{
      const rect=el=>el.getBoundingClientRect();
      const button=[...document.querySelectorAll('.immersive-word-card button')].find(el=>el.textContent==='기억났어요');
      return {button:rect(button).toJSON(),bar:rect(document.querySelector('.actionbar')).toJSON()};
    });
    assert(layout.button.bottom<=layout.bar.top,'self-report must be visible above the sticky action bar');
    assert(layout.button.top>=0,'self-report must remain within the viewport');
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'320px screen must not overflow');
  assert.deepStrictEqual(errors,[]);await context.close();console.log('contextual word recall, self-report and scheduler: PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
