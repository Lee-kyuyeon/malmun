const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>{
   class FakeRecognition extends EventTarget {constructor(){super();window.__recognizers.push(this);}start(){} stop(){window.__stopped++;this.onend?.();this.dispatchEvent(new Event('end'));}abort(){}}
   window.__recognizers=[];window.__stopped=0;window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
   localStorage.setItem('malmun.v1',JSON.stringify({onboarded:true,level:'A1'}));
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  await page.evaluate(()=>{say=async()=>false;S.focusUnit='A1·카페·식당';session=buildConversationSession();renderStep();});
  const input=page.locator('textarea[aria-label="직접 답하기"]'),mic=page.locator('.conversation-task .mic');
  await mic.click();
  await page.evaluate(()=>{const r=window.__recognizers.at(-1),item=[{transcript:'Private coffee'}];item.isFinal=true;r.onresult({results:[item]});});
  await page.getByRole('button',{name:'내 답 확인하기'}).click();
  assert.equal(await page.evaluate(()=>window.__stopped>0 && dictSession===null),true,'confirmation stops active recognition');
  assert.equal(await input.isDisabled(),true,'confirmed answer cannot be changed behind the review');
  assert.equal(await mic.isDisabled(),true,'microphone cannot alter a confirmed answer');
  await page.locator('details.conversation-help > summary').evaluate(el=>el.click());
  await page.getByRole('button',{name:'답변 예시 보기'}).evaluate(el=>el.click());
  const insert=page.getByRole('button',{name:'예문을 내 답에 넣기'});
  assert.equal(await insert.isDisabled(),true,'the example insertion button cannot alter a confirmed answer');
  await insert.evaluate(el=>el.click());
  assert.equal(await input.inputValue(),'Private coffee','confirmed answer remains unchanged');
  assert.equal(await page.getByRole('region',{name:'내 답 확인 결과'}).evaluate(el=>document.activeElement===el),true,'focus moves to the review');
  assert((await page.getByRole('region',{name:'내 답 확인 결과'}).innerText()).includes('Private coffee'));
  await page.getByRole('button',{name:'다시 답하기'}).click();
  assert.equal(await input.isEnabled(),true);assert.equal(await mic.isEnabled(),true);
  assert.equal(await insert.isEnabled(),true,'retry restores the example insertion action');
  assert.equal(await input.inputValue(),'Private coffee');
  assert.equal(await input.evaluate(el=>document.activeElement===el),true,'retry restores focus');
  assert.equal(await input.getAttribute('data-voice-input'),'1','retry preserves voice classification');
  await input.fill('Private tea');
  await page.getByRole('button',{name:'내 답 확인하기'}).click();
  assert((await page.getByRole('region',{name:'내 답 확인 결과'}).innerText()).includes('Private tea'));
  await page.getByRole('button',{name:'다음 대화'}).click();
  assert.equal(await page.evaluate(()=>conversationTranscript.get(session)[0].answer),'Private tea');
  assert.equal(await page.evaluate(()=>session.integrated.speak[0].mode),'voice-edited');
  await page.evaluate(()=>flushSave());
  assert.equal(await page.evaluate(()=>JSON.stringify(S).includes('Private tea')||localStorage.getItem('malmun.v1').includes('Private tea')),false,'answer is not persisted');
  assert.deepStrictEqual(errors,[]);await context.close();console.log('conversation confirmation locks input: PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
