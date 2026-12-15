const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{const browser=await chromium.launch();try {
  const page=await browser.newPage({...devices['iPhone 13']});
  await page.addInitScript(()=>{
    class FakeRecognition extends EventTarget {
      constructor(){super();window.__recognizers.push(this);}
      start(){this.started=true;}
      stop(){this.stopped=true;this.emitEnd();}
      abort(){this.aborted=true;}
      emitResult(parts){const results=parts.map(([text,final])=>Object.assign([{transcript:text}],{isFinal:final}));this.onresult?.({results});}
      emitEnd(){this.onend?.();this.dispatchEvent(new Event('end'));}
      emitError(error){this.onerror?.({error});}
    }
    window.__recognizers=[];window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
    localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));
  });
  await page.goto(process.argv[2]);
  await page.evaluate(()=>{const app=document.querySelector('#app');app.replaceChildren();const field=document.createElement('textarea');field.id='speech-test';field.value='previous text';app.append(field,micFor(field));});
  await page.locator('.mic').click();
  assert.equal(await page.evaluate(()=>document.querySelector('#speech-test').dataset.voiceEdited),'1','text already present before dictation must not count towards speech speed');
  assert.equal(await page.evaluate(()=>__recognizers[0].continuous),true);
  assert.equal(await page.locator('.mic').getAttribute('aria-label'),'말하기 마치기');
  await page.evaluate(()=>__recognizers[0].emitResult([['I would like',false]]));
  assert.equal(await page.locator('#speech-test').inputValue(),'previous text I would like');
  await page.evaluate(()=>__recognizers[0].emitResult([['I would like',true],['a coffee',false]]));
  assert.equal(await page.locator('#speech-test').inputValue(),'previous text I would like a coffee');
  await page.evaluate(()=>__recognizers[0].emitEnd());
  await page.waitForFunction(()=>__recognizers.length===2);
  await page.evaluate(()=>__recognizers[1].emitResult([['to go',true]]));
  assert.equal(await page.locator('#speech-test').inputValue(),'previous text I would like a coffee to go');
  await page.locator('.mic').click();
  assert.equal(await page.locator('.mic').getAttribute('aria-label'),'말해서 입력');
  assert.equal(await page.evaluate(()=>!!dictSession),false);
  await page.evaluate(()=>document.querySelector('.mic').recordAgain());
  assert.equal(await page.evaluate(()=>document.querySelector('#speech-test').dataset.voiceEdited),undefined,'retry clears the prior input classification immediately');
  assert.equal(await page.locator('#speech-test').inputValue(),'','retry clears the old answer immediately');
  await page.evaluate(()=>__recognizers[2].emitResult([['a new answer',false]]));
  assert.equal(await page.locator('#speech-test').inputValue(),'a new answer');
  assert.equal(await page.evaluate(()=>document.querySelector('#speech-test').dataset.voiceEdited),undefined,'a recognized replacement resets the mixed-input flag');
  await page.evaluate(()=>stopDict());
  assert.equal(await page.locator('#speech-test').inputValue(),'a new answer');
  assert.equal(await page.evaluate(()=>document.querySelector('#speech-test').dataset.voiceInput),'1');
  await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>__recognizers.length),3,'stopping must not restart listening');
  await page.locator('.mic').click();
  await page.evaluate(()=>{__recognizers[3].emitResult([['one more',true]]);__recognizers[3].emitEnd();stopDict();});
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>__recognizers.length),4,'stopping between browser restarts must cancel the queued restart');
  assert.equal(await page.evaluate(()=>!!dictSession),false);
  await page.locator('.mic').click();
  await page.evaluate(()=>__recognizers[4].emitResult([['finished',true]]));
  await page.waitForFunction(()=>!dictSession,null,{timeout:4500});
  assert.equal(await page.evaluate(()=>__recognizers.length),5,'ending after a pause must not restart');
  await page.locator('.mic').click();
  await page.evaluate(()=>{const field=document.querySelector('#speech-test');field._onSpoken=()=>{window.__stoppedCallback=true;};__recognizers[5].emitResult([['last words',false]]);__recognizers[5].stop=()=>{};});
  await page.evaluate(()=>stopDict());
  assert.equal(await page.evaluate(()=>!!dictSession),false,'a browser that never fires end must not leave the mic active');
  assert.equal(await page.evaluate(()=>window.__stoppedCallback),true,'a forced stop must still expose retry for recognized text');
  await page.evaluate(()=>{session=buildIntegratedSession();session.steps=[session.steps.find(s=>s.type==='integratedSpeak')];session.i=0;renderStep();});
  await page.locator('.task .mic').click();
  await page.evaluate(()=>{const r=__recognizers.at(-1);r.emitResult([['I want tea',true]]);r.emitEnd();stopDict();});
  await page.getByRole('button',{name:'다시 말하기'}).click();
  await page.evaluate(()=>{const r=__recognizers.at(-1);r.emitResult([['I would like tea',true]]);r.emitEnd();stopDict();});
  assert.equal(await page.locator('textarea[aria-label="직접 답하기"]').inputValue(),'I would like tea');
  await page.getByRole('button',{name:'답 확인하기'}).click();await page.locator('.actionbar button:has-text("다음")').click();
  assert.equal(await page.evaluate(()=>S.integratedHistory[0].speak[0].mode),'voice','integrated practice records verified voice input after retry');
  await page.evaluate(()=>{session=buildConversationSession();session.steps=[session.steps[0]];session.i=0;renderStep();});
  await page.locator('.task .mic').click();
  await page.evaluate(()=>{const r=__recognizers.at(-1);r.emitResult([['Hello there',true]]);r.emitEnd();stopDict();});
  await page.getByRole('button',{name:'다시 말하기'}).click();
  await page.evaluate(()=>{const r=__recognizers.at(-1);r.emitResult([['Sounds good',true]]);r.emitEnd();stopDict();});
  assert.equal(await page.locator('textarea[aria-label="직접 답하기"]').inputValue(),'Sounds good');
  await page.getByRole('button',{name:'답 확인하기'}).click();if(await page.getByRole('button',{name:'갈 수 있어요'}).count())await page.getByRole('button',{name:'갈 수 있어요'}).click();await page.getByRole('button',{name:'대화 마치기'}).click();
  assert.equal(await page.evaluate(()=>S.integratedHistory[0].speak[0].mode),'voice','conversation retry records actual speech input');
  console.log('speech interim, pause recovery and explicit stop: PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
