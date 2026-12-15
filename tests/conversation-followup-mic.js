const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
  await ctx.addInitScript(()=>{
   class FakeRecognition extends EventTarget{
    constructor(){super();this.aborted=false;window.__followupRecognizers.push(this);}
    start(){}
    stop(){if(!window.__holdFollowupStop){this.onend?.();this.dispatchEvent(new Event('end'));}}
    abort(){this.aborted=true;}
    emit(text){const x=[{transcript:text}];x.isFinal=true;this.onresult?.({results:[x]});}
   }
   window.__holdFollowupStop=false;window.__followupRecognizers=[];
   window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
   localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));
  });
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  async function openFollowup(turn=0){
   await page.evaluate(turn=>{killDict();window.__holdFollowupStop=false;S.focusUnit='A1·카페·식당';S.pendingSession=null;say=async()=>true;flushCelebration=()=>{};llm.engine={};llmJSON=async()=>({reply:'Would you like anything else?',reply_ko:'다른 것도 필요하세요?'});session=buildConversationSession();session.i=turn;renderStep();},turn);
   await page.getByRole('textbox',{name:'직접 답하기'}).fill('A tea please');
   await page.getByRole('button',{name:'내 답 확인하기'}).click();
   await page.getByRole('button',{name:'AI와 한마디 더'}).click();
   await page.getByRole('textbox',{name:'AI 후속 질문에 답하기'}).waitFor();
  }

  await openFollowup();
  await page.locator('.conversation-review .mic').click();
  const old=await page.evaluate(()=>window.__followupRecognizers.length-1);
  assert(await page.evaluate(()=>!!dictSession && dictSession.field.getAttribute('aria-label')==='AI 후속 질문에 답하기'));
  await page.getByRole('button',{name:'다시 답하기'}).click();
  assert.equal(await page.evaluate(()=>!!dictSession),false,'retry aborts the hidden follow-up mic');
  assert.equal(await page.evaluate(i=>window.__followupRecognizers[i].aborted,old),true);
  await page.evaluate(i=>window.__followupRecognizers[i].emit('late hidden words'),old);
  assert.equal(await page.getByRole('textbox',{name:'직접 답하기'}).inputValue(),'A tea please','late hidden speech cannot alter main input');
  await page.locator('.conversation-task .answer > .mic').first().click();
  assert.equal(await page.evaluate(i=>window.__followupRecognizers.length),old+2,'the first main mic tap starts a fresh recording');
  assert(await page.evaluate(()=>!!dictSession && dictSession.field.getAttribute('aria-label')==='직접 답하기'));
  await page.evaluate(()=>killDict());

  // A microphone for an unrelated, still-connected field must not be stopped.
  await openFollowup();
  await page.evaluate(()=>{const field=document.createElement('textarea');field.id='other-mic-field';document.body.append(field,micFor(field));document.body.lastElementChild.click();});
  assert(await page.evaluate(()=>dictSession?.field.id==='other-mic-field'));
  await page.getByRole('button',{name:'다시 답하기'}).click();
  assert(await page.evaluate(()=>dictSession?.field.id==='other-mic-field'),'retry must not stop recognition on a different field');
  await page.evaluate(()=>{killDict();document.getElementById('other-mic-field').nextElementSibling.remove();document.getElementById('other-mic-field').remove();});

  for(const turn of [0,2]){
   await openFollowup(turn);await page.locator('.conversation-review .mic').click();
   const previous=await page.evaluate(()=>window.__followupRecognizers.length-1);
   await page.getByRole('button',{name:turn===2?'대화 마치기':'다음 대화'}).click();
   assert.equal(await page.evaluate(()=>!!dictSession),false,'advancing ends the hidden follow-up recognition immediately');
   assert.equal(await page.evaluate(i=>window.__followupRecognizers[i].aborted,previous),true);
   if(turn===0){
    await page.locator('.conversation-task .answer > .mic').first().click();
    assert.equal(await page.evaluate(()=>window.__followupRecognizers.length),previous+2,'the first mic tap in the next turn starts recording');
    await page.evaluate(()=>killDict());
   }else assert(await page.locator('.recap-title').isVisible(),'finishing a conversation still reaches its result');
  }

  // Completion waiting on a slow recognition stop must not write a stale
  // follow-up mode after the review was retried and rebuilt.
  await openFollowup();await page.locator('.conversation-review .mic').click();
  await page.evaluate(()=>{window.__followupRecognizers.at(-1).emit('Old extra answer');window.__holdFollowupStop=true;});
  await page.getByRole('button',{name:'추가 답변 확인'}).click();
  await page.getByRole('button',{name:'다시 답하기'}).click();
  await page.getByRole('textbox',{name:'직접 답하기'}).fill('A water please');
  await page.getByRole('button',{name:'내 답 확인하기'}).click();
  await page.waitForTimeout(1700);
  await page.getByRole('button',{name:'다음 대화'}).click();
  const modes=await page.evaluate(()=>session.integrated.speak.map(x=>({turn:x.turn,mode:x.mode})));
  assert.deepStrictEqual(modes,[{turn:0,mode:'text'}],'a stale follow-up must not be recorded in a new review');
  assert.deepStrictEqual(errors,[]);await ctx.close();console.log('follow-up microphone cleanup and retry PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
