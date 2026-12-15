const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const mode of ['no-speech','not-allowed','edit','old-edited','success']){
   const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
   await context.addInitScript(()=>{
    class FakeRecognition extends EventTarget{constructor(){super();window.__r.push(this);}start(){}stop(){this.onend?.();this.dispatchEvent(new Event('end'));}abort(){window.__aborts++;}}
    window.__r=[];window.__aborts=0;window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
    localStorage.setItem('malmun.v1',JSON.stringify({onboarded:true,level:'A1'}));
   });
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+process.argv[2]);
   await page.evaluate(()=>{say=async()=>true;S.focusUnit='A1·카페·식당';session=buildConversationSession();renderStep();});
   const input=page.locator('textarea[aria-label="직접 답하기"]');await page.locator('.conversation-task .mic').click();
   await page.evaluate(()=>{const r=__r.at(-1),item=[{transcript:'Old voice'}];item.isFinal=true;r.onresult({results:[item]});});
   await page.evaluate(()=>stopDict());
   if(['old-edited','success'].includes(mode))await input.fill('Old voice edited');
   await page.evaluate(()=>{document.querySelector('textarea[aria-label="직접 답하기"]').dataset.speechMs='4200';});
   await page.getByRole('button',{name:'다시 말하기'}).click();
   assert.equal(await input.inputValue(),'','starting a retry immediately clears the previous text');
   assert.equal(await input.getAttribute('data-voice-input'),null,'starting a retry clears voice provenance');
   assert.equal(await input.getAttribute('data-voice-edited'),null,'starting a retry clears edited provenance');
   assert.equal(await input.getAttribute('data-speech-ms'),null,'starting a retry clears the previous timing');
   assert.equal(await page.getByRole('button',{name:'내 답 확인하기'}).isDisabled(),true,'cleared text cannot be submitted');
   if(mode==='edit'){
    await input.fill('Manual correction');
    await page.evaluate(()=>{const r=__r.at(-1),item=[{transcript:'Stale late result'}];item.isFinal=true;r.onresult({results:[item]});});
    assert.equal(await input.inputValue(),'Manual correction','a late recognition event cannot overwrite the correction');
    assert.equal(await input.getAttribute('data-voice-edited'),null,'typing after retry is a fresh text answer');
    assert((await page.evaluate(()=>__aborts))>=1);
   }else if(mode==='success'){
    await page.evaluate(()=>{const r=__r.at(-1),item=[{transcript:'New voice'}];item.isFinal=true;r.onresult({results:[item]});});
    assert.equal(await input.inputValue(),'New voice');
    assert.equal(await input.getAttribute('data-voice-input'),'1');
    assert.equal(await input.getAttribute('data-voice-edited'),null,'a successfully replaced answer starts with fresh provenance');
    assert.equal(await input.getAttribute('data-speech-ms'),null,'a new voice cannot reuse the old timing');
    await page.evaluate(()=>stopDict());
   }else{
    await page.evaluate(code=>{const r=__r.at(-1);r.onerror({error:code});r.onend();},mode==='not-allowed'?'not-allowed':'no-speech');
    assert.equal(await input.inputValue(),'','failed retry leaves the answer empty');
    assert.equal(await input.getAttribute('data-voice-input'),null,'failed retry cannot retain old voice provenance');
    assert.equal(await input.getAttribute('data-speech-ms'),null,'failed retry cannot retain the previous timing');
    await input.fill('Typed fallback');
   }
   await page.getByRole('button',{name:'내 답 확인하기'}).click();await page.getByRole('button',{name:'다음 대화'}).click();
   const recorded=await page.evaluate(()=>session.integrated.speak[0].mode);
   assert.equal(recorded,mode==='success'?'voice':'text',`${mode} must use the fresh input classification`);
   assert.deepStrictEqual(errors,[]);await context.close();
  }
  console.log('speech retry clears the previous answer and preserves fresh input provenance: PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
