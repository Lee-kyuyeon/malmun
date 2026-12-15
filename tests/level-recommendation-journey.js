const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>{
   class FakeRecognition extends EventTarget{
    constructor(){super();window.__recognizers.push(this);}
    start(){} stop(){this.onend?.();this.dispatchEvent(new Event('end'));} abort(){}
   }
   window.__recognizers=[];window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
   if(!localStorage.getItem('malmun.v1'))localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  await page.evaluate(()=>{say=async()=>false;flushCelebration=()=>{};});
  const privateAnswer='A private answer xyz123';
  async function completeConversation(failMic=false){
   await page.evaluate(()=>{S.focusUnit='A1·카페·식당';location.hash='#learn';});
   await page.waitForFunction(()=>session && session.story && session.i===0 && document.querySelector('.conversation-task textarea'));
   if(failMic){
    await page.locator('.conversation-task .mic').click();
    await page.evaluate(()=>{const r=window.__recognizers.at(-1);r.onerror?.({error:'not-allowed'});r.stop();});
    await page.waitForFunction(()=>document.querySelector('#conversation-input-help').textContent.includes('마이크 권한과 음성 입력 지원 여부'));
    assert.equal(await page.evaluate(()=>S.level),'A1','recognition failure cannot change level');
    assert.equal(await page.evaluate(()=>getLevelSuggestion()),null,'recognition failure is not difficulty evidence');
   }
   for(let turn=0;turn<3;turn++){
    await page.waitForFunction(i=>session && session.i===i && !!document.querySelector('.conversation-task textarea'),turn);
    await page.locator('.conversation-task textarea').first().fill(privateAnswer);
    await page.getByRole('button',{name:'내 답 확인하기'}).click();
    await page.getByRole('button',{name:turn===2?'대화 마치기':'다음 대화',exact:true}).click();
   }
   await page.locator('#level-difficulty-feedback').waitFor();
   assert((await page.locator('#integrated-result').innerText()).includes('직접 입력 · 3회'),'typed responses stay distinct from speech');
   assert(!await page.evaluate(x=>JSON.stringify(S).includes(x),privateAnswer),'answer text must remain outside persisted state');
   assert.equal(await page.evaluate(()=>S.level),'A1','session completion is not a level change');
  }
  async function home(){
   await page.getByRole('button',{name:/홈으로/}).click();
   await page.locator('.daily-plan').waitFor();
  }

  await completeConversation(true);
  await home();
  assert.equal(await page.evaluate(()=>Array.isArray(S.levelDifficulty?.responses)?S.levelDifficulty.responses.length:0),0,'skipping the optional question and microphone failure record no feedback');
  assert.equal(await page.locator('.level-suggestion').count(),0);
  for(const [i,choice] of ['쉬웠어요','쉬웠어요','적당했어요'].entries()){
   await completeConversation();
   await page.getByRole('button',{name:choice,exact:true}).click();
   assert.equal(await page.evaluate(()=>S.level),'A1','a self-report alone never changes level');
   assert.equal(await page.evaluate(()=>S.levelDifficulty.responses.length),i+1);
   assert.equal(await page.locator('.level-suggestion').count(),i===2?1:0,'suggestion needs three reports');
   if(i<2)await home();
  }
  assert((await page.locator('.level-suggestion').innerText()).includes('실력 판정이 아니며'));
  await page.getByRole('button',{name:'지금 수준 유지'}).click();
  assert.equal(await page.evaluate(()=>S.level),'A1','deferring keeps the current level');
  assert.equal(await page.locator('.level-suggestion').count(),0);
  assert(await page.evaluate(()=>S.levelDifficulty.deferredUntil>Date.now()+6*86400000),'deferral persists for approximately seven days');
  await home();
  assert.equal(await page.locator('.level-suggestion').count(),0,'deferred suggestion stays hidden on home');
  // Advance the persisted deadline without altering the collected responses.
  await page.evaluate(()=>{S.levelDifficulty.deferredUntil=Date.now()-1;save();const app=document.querySelector('#app');app.replaceChildren();viewHome(app);});
  await page.getByRole('button',{name:'A2로 바꾸기'}).click();
  assert.equal(await page.evaluate(()=>S.level),'A2','the common level changes only after explicit acceptance');
  assert.equal(await page.evaluate(()=>S.levelDifficulty.responses.length),0,'accepted reports are not reused');
  await page.evaluate(()=>flushSave());
  assert(!await page.evaluate(x=>localStorage.getItem('malmun.v1').includes(x),privateAnswer),'answer text must not be written to localStorage');
  assert.deepStrictEqual(errors,[]);
  await context.close();console.log('level recommendation journey PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
