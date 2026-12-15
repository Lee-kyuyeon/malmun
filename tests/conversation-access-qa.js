const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>{
   class FakeRecognition extends EventTarget {
    constructor(){super();window.__recognizers.push(this);}
    start(){} stop(){this.onend?.();this.dispatchEvent(new Event('end'));} abort(){}
   }
   window.__recognizers=[];window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
   localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  await page.evaluate(()=>{say=async()=>false;S.focusUnit='A1·카페·식당';session=buildConversationSession();rememberSession(0);renderStep();});
  await page.waitForFunction(()=>document.querySelector('#conversation-transcript') && !document.querySelector('#conversation-transcript').hidden);
  assert((await page.locator('#conversation-transcript').innerText()).includes('What would you like?'));
  const helpPanel=page.locator('details.conversation-help'),helpSummary=helpPanel.locator(':scope > summary');
  assert.equal(await helpPanel.getAttribute('open'),null,'optional help starts collapsed');
  assert.equal(await page.getByRole('button',{name:'상대의 말 듣기'}).isVisible(),true,'listening remains directly available');
  assert.equal(await page.locator('textarea[aria-label="직접 답하기"]').isVisible(),true,'answer input remains directly available');
  assert((await page.locator('#conversation-input-help').innerText()).includes('브라우저의 인식 서비스'),'privacy guidance remains visible');
  await helpSummary.focus();await page.keyboard.press('Enter');
  assert.notEqual(await helpPanel.getAttribute('open'),null,'keyboard can expand the optional help');
  await helpSummary.focus();await page.keyboard.press('Space');
  assert.equal(await helpPanel.getAttribute('open'),null,'keyboard can collapse the optional help');
  assert.equal(await page.locator('#conversation-transcript').isVisible(),true,'audio failure transcript remains available when help is collapsed');
  await helpSummary.focus();await page.keyboard.press('Enter');
  const scenePanel=helpPanel.locator('details.task-context'),sceneSummary=scenePanel.locator(':scope > summary');
  await sceneSummary.focus();await page.keyboard.press('Enter');
  assert.notEqual(await scenePanel.getAttribute('open'),null,'keyboard can expand the optional scene context');
  await sceneSummary.focus();await page.keyboard.press('Space');
  assert.equal(await scenePanel.getAttribute('open'),null,'keyboard can collapse the optional scene context');
  assert.equal(await page.getByRole('button',{name:'영어 접기'}).getAttribute('aria-expanded'),'true');
  assert.equal(await page.getByRole('button',{name:'영어 접기'}).getAttribute('aria-controls'),'conversation-transcript');
  assert((await page.locator('.task [role=status]').first().innerText()).includes('재생하지 못했어요'));
  await page.getByRole('button',{name:'영어 접기'}).click();
  assert.equal(await page.getByRole('button',{name:'영어 보기'}).getAttribute('aria-expanded'),'false');
  await page.evaluate(()=>{say=()=>new Promise(resolve=>{window.__finishAudio=resolve;});});
  await page.getByRole('button',{name:'상대의 말 듣기'}).click();
  await page.locator('textarea[aria-label="직접 답하기"]').fill('A coffee, please.');
  await page.evaluate(()=>window.__finishAudio(false));
  await page.waitForFunction(()=>!document.querySelector('#conversation-transcript').hidden);
  assert.equal(await page.locator('textarea[aria-label="직접 답하기"]').inputValue(),'A coffee, please.','late failure must preserve typed input');
  assert.equal(await page.getByRole('button',{name:'영어 접기'}).getAttribute('aria-expanded'),'true');
  await page.getByRole('button',{name:'뜻 보기'}).click();
  assert.equal(await page.getByRole('button',{name:'뜻 접기'}).getAttribute('aria-expanded'),'true');
  assert.equal(await page.getByRole('button',{name:'뜻 접기'}).getAttribute('aria-controls'),'conversation-translation');
  await page.getByRole('button',{name:'답변 예시 보기'}).click();
  assert.equal(await page.getByRole('button',{name:'답변 예시 접기'}).getAttribute('aria-expanded'),'true');
  assert.equal(await page.getByRole('button',{name:'답변 예시 접기'}).getAttribute('aria-controls'),'conversation-example');
  await page.waitForFunction(()=>{
   const hint=document.querySelector('#conversation-example');
   if(!hint || hint.hidden)return false;
   const bounds=hint.getBoundingClientRect(),intro=hint.querySelector('p').getBoundingClientRect();
   return bounds.top>=-1 && intro.bottom<=innerHeight;
  });
  await page.getByRole('button',{name:'답변 예시 접기'}).click();
  assert.equal(await page.getByRole('button',{name:'답변 예시 보기'}).getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('#conversation-example').isVisible(),false);
  const input=page.locator('textarea[aria-label="직접 답하기"]');
  // Mobile Safari can keep the textarea focused when a button is tapped. Hold
  // the pending focus-scroll callback so the race is tested deterministically.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{
   window.__nativeSetTimeout=window.setTimeout;window.__inputScrollCallback=null;
   window.setTimeout=(fn,delay,...args)=>{if(delay===350){window.__inputScrollCallback=()=>fn(...args);return -1;}return window.__nativeSetTimeout(fn,delay,...args);};
  });
  await input.focus();
  await page.evaluate(()=>{window.setTimeout=window.__nativeSetTimeout;});
  assert.equal(await page.evaluate(()=>typeof window.__inputScrollCallback),'function','focus must schedule the input scroll');
  await page.getByRole('button',{name:'답변 예시 보기'}).evaluate(button=>button.click());
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.evaluate(()=>window.__inputScrollCallback());
  const hintPosition=await page.locator('#conversation-example').evaluate(e=>{const r=e.getBoundingClientRect(),intro=e.querySelector('p').getBoundingClientRect(),bar=document.querySelector('.actionbar')?.getBoundingClientRect();return {top:r.top,introBottom:intro.bottom,visibleBottom:bar?Math.min(innerHeight,bar.top):innerHeight};});
  assert(hintPosition.top>=0 && hintPosition.introBottom<=hintPosition.visibleBottom,'expanded answer example must stay visible after a pending input scroll');
  assert.equal(await input.evaluate(e=>document.activeElement===e),true,'opening the example need not discard input focus');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.getByRole('button',{name:'답변하러 돌아가기'}).evaluate(button=>button.click());
  assert.equal(await input.evaluate(e=>document.activeElement===e),true,'return button should focus the answer');
  const returnedInput=await input.evaluate(e=>({top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,height:innerHeight}));
  assert(returnedInput.top>=0 && returnedInput.bottom<=returnedInput.height,'return button must reveal the answer even when it was already focused');
  await page.setViewportSize({width:320,height:420}); await page.waitForTimeout(550);
  const bounds=await page.evaluate(()=>({input:document.querySelector('textarea[aria-label="직접 답하기"]').getBoundingClientRect().toJSON(),send:[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='내 답 확인하기').getBoundingClientRect().toJSON(),height:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
  assert(bounds.input.bottom<=bounds.height && bounds.input.top>=0,'focused input must remain visible in reduced viewport');
  assert(bounds.send.bottom<=bounds.height && bounds.send.top>=0,'answer confirmation must remain accessible near input');
  assert.equal(bounds.scrollWidth,bounds.width,'no horizontal overflow on a narrow viewport');
  await page.screenshot({path:'/tmp/malmun-qa-mobile-keyboard-after.png'});
  await page.locator('.conversation-task .mic').click();
  await page.evaluate(()=>{const r=__recognizers.at(-1);r.onerror?.({error:'not-allowed'});r.stop();});
  await page.waitForFunction(()=>document.querySelector('#conversation-input-help').textContent.includes('마이크 권한과 음성 입력 지원 여부'));
  const help=await page.locator('#conversation-input-help').innerText();
  assert(help.includes('입력으로 계속') && help.includes('저장되지 않아요'));
  assert.equal(await page.locator('.conversation-task .mic').isVisible(),false);
  assert.equal(await input.inputValue(),'A coffee, please.');
  await page.getByRole('button',{name:'답 확인하기'}).click();
  const result=page.getByRole('region',{name:'내 답 확인 결과'});
  assert.equal(await result.evaluate(e=>document.activeElement===e),true,'focus should move to the answer review after submitting');
  const reviewBounds=await page.evaluate(()=>({answer:document.querySelector('.conversation-review p:nth-of-type(2)').getBoundingClientRect().toJSON(),bar:document.querySelector('.actionbar').getBoundingClientRect().toJSON()}));
  assert(reviewBounds.answer.top>=0 && reviewBounds.answer.bottom<=reviewBounds.bar.top,'the answer must be visible above the fixed actions');
  await page.getByRole('button',{name:'다시 답하기'}).focus();
  await page.keyboard.press('Enter');
  assert.equal(await input.evaluate(e=>document.activeElement===e),true,'retry must return keyboard focus to the answer');
  assert.equal(await input.inputValue(),'A coffee, please.','retry must preserve the answer');
  await page.getByRole('button',{name:'답 확인하기'}).click();
  await page.getByRole('button',{name:'다음 대화'}).click();
  const recorded=await page.evaluate(()=>session.integrated.listen[0]);
  assert.deepStrictEqual({heard:recorded.heard,shown:recorded.shown},{heard:false,shown:true},'failed audio must not be recorded as heard');
  // A late audio failure may reveal a transcript while the input remains
  // focused. It must not pull the user away from an already-open example.
  for(const height of [700,420]){
   await page.setViewportSize({width:320,height});
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>{say=async()=>true;S.focusUnit='A1·카페·식당';session=buildConversationSession();rememberSession(0);renderStep();});
   await page.waitForFunction(()=>document.querySelector('.conversation-task [role=status]')?.textContent.includes('들은 내용에 답해 보세요.'));
   await page.evaluate(()=>{say=()=>new Promise(resolve=>{window.__finishLateAudio=resolve;});});
   await page.getByRole('button',{name:'상대의 말 듣기'}).click();
   const pendingInput=page.locator('textarea[aria-label="직접 답하기"]');
   await pendingInput.fill('A coffee, please.');
   await page.locator('details.conversation-help > summary').evaluate(summary=>summary.click());
   await page.getByRole('button',{name:'답변 예시 보기'}).evaluate(button=>button.click());
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await page.evaluate(()=>window.__finishLateAudio(false));
   await page.waitForFunction(()=>!document.querySelector('#conversation-transcript').hidden);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const position=await page.locator('#conversation-example').evaluate(e=>{const r=e.getBoundingClientRect(),intro=e.querySelector('p').getBoundingClientRect(),bar=document.querySelector('.actionbar')?.getBoundingClientRect();return {top:r.top,introBottom:intro.bottom,visibleBottom:bar?Math.min(innerHeight,bar.top):innerHeight};});
   assert(position.top>=0 && position.introBottom<=position.visibleBottom,`late audio failure must not hide the example at ${height}px`);
   assert.equal(await pendingInput.inputValue(),'A coffee, please.','late audio failure must preserve the answer');
   assert.equal(await pendingInput.evaluate(e=>document.activeElement===e),true,'opening an example must not discard input focus');
  }
  assert.deepStrictEqual(errors,[]);await context.close();console.log('conversation access QA PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
