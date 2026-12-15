const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});
  await context.addInitScript(()=>{
   class FakeRecognition extends EventTarget{
    constructor(){super();window.__submitRecognizers.push(this);}
    start(){} stop(){} abort(){}
    emit(text,final=false){const result=[{transcript:text}];result.isFinal=final;this.onresult?.({results:[result]});}
    finish(){this.onend?.();this.dispatchEvent(new Event('end'));}
   }
   window.__submitRecognizers=[];window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
   localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));
  });
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+process.argv[2]);
  await p.evaluate(()=>{S.focusUnit='A1·카페·식당';say=async()=>true;flushCelebration=()=>{};session=buildConversationSession();renderStep();});
  const field=p.getByRole('textbox',{name:'직접 답하기'}), send=p.locator('.conversation-compose > button.primary'), mic=p.locator('.conversation-task .mic').first();
  await p.locator('details.conversation-help > summary').click();await p.getByRole('button',{name:'답변 예시 보기'}).click();
  const insert=p.getByRole('button',{name:'예문을 내 답에 넣기'}),back=p.getByRole('button',{name:'답변하러 돌아가기'});
  await mic.click();await p.evaluate(()=>window.__submitRecognizers.at(-1).emit('A coffee',false));
  await send.click();
  assert(await field.isDisabled());assert(await mic.isDisabled());assert(await insert.isDisabled());assert(await back.isDisabled());assert(await send.isDisabled());
  assert.equal(await send.innerText(),'답 확인 중…');assert.equal(await send.locator('[aria-live]').getAttribute('aria-live'),'polite');
  assert.equal(await send.evaluate(e=>getComputedStyle(e).opacity),'1','the pending status remains legible while the button is locked');
  // Synthetic click and a final recognition event cannot create a second
  // submission or unlock the controls while stopDict is awaiting the browser.
  await send.evaluate(e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true})));
  await p.evaluate(()=>window.__submitRecognizers.at(-1).emit('A coffee please',true));
  assert.equal(await field.inputValue(),'A coffee please');assert(await send.isDisabled());
  await p.evaluate(()=>window.__submitRecognizers.at(-1).finish());
  await p.getByRole('region',{name:'내 답 확인 결과'}).waitFor();
  assert((await p.getByRole('region',{name:'내 답 확인 결과'}).innerText()).includes('A coffee please'),'final recognition must be included before confirmation');
  assert.equal(await p.locator('.actionbar').count(),1,'only one action bar may be created');
  assert(await field.isDisabled());assert(await insert.isDisabled());assert(await back.isDisabled());
  await p.getByRole('button',{name:'다시 답하기'}).click();
  assert(await field.isEnabled());assert(await insert.isEnabled());assert(await back.isEnabled());
  assert.equal(await send.innerText(),'내 답 확인하기');
  assert.equal(await field.inputValue(),'A coffee please');await field.fill('A tea please');
  await send.click();await p.getByRole('button',{name:'다음 대화'}).click();
  assert.equal(await p.evaluate(()=>session.integrated.speak[0].mode),'voice-edited','manual correction retains the mixed input classification');

  // No correction means the final recognized answer is still voice.
  await p.evaluate(()=>{S.focusUnit='A1·카페·식당';session=buildConversationSession();renderStep();});
  await mic.click();await p.evaluate(()=>window.__submitRecognizers.at(-1).emit('A coffee',false));await send.click();
  await p.evaluate(()=>{window.__submitRecognizers.at(-1).emit('A coffee please',true);window.__submitRecognizers.at(-1).finish();});
  await p.getByRole('button',{name:'다음 대화'}).click();assert.equal(await p.evaluate(()=>session.integrated.speak[0].mode),'voice');

  // A failure or an unexpectedly empty value must not leave inputs locked.
  await p.evaluate(()=>{S.focusUnit='A1·카페·식당';session=buildConversationSession();renderStep();window.__originalStopDict=stopDict;stopDict=()=>Promise.reject(new Error('mock stop failure'));});
  await field.fill('A tea please');await send.click();
  await p.waitForFunction(()=>!document.querySelector('textarea[aria-label="직접 답하기"]').disabled);
  assert(await send.isEnabled());assert.equal(await send.innerText(),'내 답 확인하기');assert.equal(await p.locator('.actionbar').count(),0);assert.equal(await field.inputValue(),'A tea please');
  await p.evaluate(()=>{stopDict=()=>new Promise(resolve=>{window.__resolveMockStop=resolve;});});
  await send.click();assert(await field.isDisabled());
  await p.evaluate(()=>{document.querySelector('textarea[aria-label="직접 답하기"]').value='';window.__resolveMockStop();});
  await p.waitForFunction(()=>!document.querySelector('textarea[aria-label="직접 답하기"]').disabled);
  assert(await send.isDisabled());assert.equal(await send.innerText(),'내 답 확인하기');assert.equal(await p.locator('.actionbar').count(),0);
  await p.evaluate(()=>{stopDict=window.__originalStopDict;});
  assert.deepStrictEqual(errors,[]);await context.close();console.log('conversation submission lock and delayed speech PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
