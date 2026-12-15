const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
  await context.addInitScript(()=>{
   class FakeRecognition extends EventTarget{
    constructor(){super();this.aborted=false;window.__speechInstances.push(this);}
    start(){}
    stop(){this.onend?.();this.dispatchEvent(new Event('end'));}
    abort(){this.aborted=true;}
    emit(text,final=false){const result=[{transcript:text}];result.isFinal=final;this.onresult?.({results:[result]});}
   }
   window.__speechInstances=[];window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
   localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));
  });
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+process.argv[2]);
  const start=async()=>p.evaluate(()=>{
   killDict();S.level='A1';S.focusUnit='A1·카페·식당';S.pendingSession=null;
   say=async()=>true;flushCelebration=()=>{};session=buildConversationSession();renderStep();
  });
  const field=p.locator('textarea[aria-label="직접 답하기"]');
  const mic=p.locator('.conversation-task .mic');
  const emit=async(index,text,final=false)=>p.evaluate(({index,text,final})=>window.__speechInstances[index].emit(text,final),{index,text,final});
  const instanceCount=()=>p.evaluate(()=>window.__speechInstances.length);
  const mode=()=>p.evaluate(()=>({listening:!!dictSession,voice:document.querySelector('textarea[aria-label="직접 답하기"]').dataset.voiceInput||null,edited:document.querySelector('textarea[aria-label="직접 답하기"]').dataset.voiceEdited||null}));
  const submit=async()=>{await p.getByRole('button',{name:'내 답 확인하기'}).click();await p.getByRole('button',{name:'다음 대화'}).click();return p.evaluate(()=>session.integrated.speak[0].mode);};

  // Recognition-generated input and harmless synthetic redraw events stay active.
  await start();let idx=await instanceCount();await mic.click();await emit(idx,'A coffee please');
  assert.equal(await field.inputValue(),'A coffee please');assert.equal((await mode()).listening,true);
  await field.evaluate(e=>e.dispatchEvent(new Event('input',{bubbles:true})));
  assert.equal((await mode()).listening,true,'unchanged synthetic redraw must not stop recognition');
  await emit(idx,'A coffee please',true);assert.equal((await mode()).listening,true,'recognizer-generated input remains active');
  await field.fill('A tea please');
  assert.deepStrictEqual(await mode(),{listening:false,voice:'1',edited:'1'},'a trusted manual edit cancels recognition and records mixed input');
  assert.equal(await p.evaluate(i=>window.__speechInstances[i].aborted,idx),true);
  await emit(idx,'A coffee please',true);assert.equal(await field.inputValue(),'A tea please','a late old result cannot overwrite the correction');
  assert.equal(await p.getByRole('button',{name:'다시 말하기'}).isVisible(),true,'recording again remains discoverable');
  assert.equal(await submit(),'voice-edited');
  assert.equal(await p.evaluate(()=>JSON.stringify(S).includes('A tea please')),false,'the answer is not persisted');

  // Typing before any speech remains text, not a voice attempt.
  await start();idx=await instanceCount();await mic.click();await field.fill('A glass of water please');
  assert.deepStrictEqual(await mode(),{listening:false,voice:null,edited:null});
  await emit(idx,'unexpected late result',true);assert.equal(await field.inputValue(),'A glass of water please');
  assert.equal(await submit(),'text');

  // An explicit rerecord creates a new recognition instance and resets flags.
  await start();idx=await instanceCount();await mic.click();await emit(idx,'A coffee please');await field.fill('A tea please');
  const fresh=await instanceCount();await p.getByRole('button',{name:'다시 말하기'}).click();
  assert.equal((await mode()).listening,true);await emit(idx,'late old words',true);
  assert.equal(await field.inputValue(),'','retry clears the old answer immediately and an old instance cannot affect it');
  await emit(fresh,'Tea please',true);assert.equal(await field.inputValue(),'Tea please');
  assert.deepStrictEqual(await mode(),{listening:true,voice:'1',edited:null});
  assert.equal(await submit(),'voice');

  // The learner can explicitly start over while a later dictation is active.
  await start();idx=await instanceCount();await mic.click();await emit(idx,'First answer',true);
  await p.evaluate(()=>stopDict());
  const ongoing=await instanceCount();await mic.click();await emit(ongoing,'extra words',false);
  assert.equal(await field.inputValue(),'First answer extra words');
  const restarted=await instanceCount();await p.getByRole('button',{name:'다시 말하기'}).click();
  assert.equal(await field.inputValue(),'','retry clears immediately even while recognition is active');
  assert.equal((await mode()).listening,true,'retry starts a fresh recognition');
  await emit(ongoing,'stale late words',true);assert.equal(await field.inputValue(),'','old active recognizer cannot overwrite the cleared field');
  await emit(restarted,'Fresh answer',true);assert.equal(await field.inputValue(),'Fresh answer');
  assert.equal(await submit(),'voice');

  // A learner-selected sample uses a synthetic input event but is a real change;
  // it must receive the same overwrite protection as keyboard input.
  await start();idx=await instanceCount();await mic.click();await emit(idx,'I want coffee');
  await p.locator('details.conversation-help > summary').click();await p.getByRole('button',{name:'답변 예시 보기'}).click();
  await p.getByRole('button',{name:'예문을 내 답에 넣기'}).click();
  const sampleAnswer=await field.inputValue();assert(sampleAnswer.includes('A coffee, please.'));
  assert.deepStrictEqual(await mode(),{listening:false,voice:'1',edited:'1'});
  await emit(idx,'overwriting result',true);assert.equal(await field.inputValue(),sampleAnswer);

  // Existing text followed by speech is classified as a mixed response.
  await start();await field.fill('Hello');idx=await instanceCount();await mic.click();await emit(idx,'A coffee please',true);
  assert.equal(await field.inputValue(),'Hello A coffee please');assert.equal((await mode()).edited,'1');
  assert.equal(await submit(),'voice-edited');
  assert.deepStrictEqual(errors,[]);await context.close();console.log('manual speech edits, re-recording and late results PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
