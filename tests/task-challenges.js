const {chromium,devices} = require('playwright');
const path = require('path');
const assert = require('assert');
(async()=>{
  const browser=await chromium.launch();
  try{
    const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
    await context.addInitScript(()=>{
      class FakeRecognition extends EventTarget {
        constructor(){super();window.__challengeRecognizers.push(this);}
        start(){}
        stop(){this.onend?.();this.dispatchEvent(new Event('end'));}
        abort(){window.__challengeAborts++;}
      }
      window.__challengeRecognizers=[];window.__challengeAborts=0;
      window.SpeechRecognition=FakeRecognition;window.webkitSpeechRecognition=FakeRecognition;
      localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'C1'}));
    });
    const page=await context.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const index=process.argv[2];
    await page.goto(index.startsWith('http')?index:'file://'+index);
    if(!await page.evaluate(()=>typeof taskChallengeFor==='function'))
      await page.addScriptTag({path:path.join(path.dirname(index),'js/task-challenges.js')});
    const data=await page.evaluate(()=>({
      c1:Object.keys(CONVERSATIONS).filter(id=>id.startsWith('C1·')).sort(),
      challenges:Object.keys(TASK_CHALLENGES).sort(),
      invalid:[null,'A1·카페·식당','constructor','C1·unknown'].every(id=>taskChallengeFor(id)===null),
      rows:Object.entries(TASK_CHALLENGES).map(([id,x])=>({id,en:x.en,ko:x.ko,context:x.context,conditions:x.conditions}))
    }));
    assert.equal(data.invalid,true,'unsupported unit IDs must not expose a task');
    assert.deepStrictEqual(data.challenges,data.c1,'each existing C1 conversation has exactly one extension');
    assert.equal(data.c1.length,12);
    data.rows.forEach(row=>{
      assert(row.en && row.ko && row.context,`missing prompt or context for ${row.id}`);
      assert(row.context.includes('가정해요'),`the scripted premise must be explicit for ${row.id}`);
      assert.equal(row.conditions.length,2,`each challenge needs exactly two conditions: ${row.id}`);
      assert(row.conditions.every(x=>typeof x==='string' && x.trim()));
    });
    await page.evaluate(()=>{
      S.settings.sound=false; caps.dict=false; say=async()=>false;
      const app=document.querySelector('#app');app.replaceChildren(taskChallengePanel('C1·카페·식당'));
    });
    const panel=page.locator('.task-challenge');
    await panel.locator('summary').click();
    assert.equal(await panel.locator('.mic').isVisible(),false,'typing must work when microphone support is unavailable');
    assert.equal(await panel.locator('#task-challenge-question').isVisible(),false,'the new question starts hidden until requested or playback fails');
    await panel.getByRole('button',{name:'상대의 질문 듣기'}).click();
    assert.equal(await panel.locator('#task-challenge-question').isVisible(),true,'audio failure must show the English question');
    assert((await panel.locator('[role=status]').innerText()).includes('재생하지 못했어요'));
    await panel.getByRole('button',{name:'질문 뜻 보기'}).click();
    assert((await panel.locator('#task-challenge-meaning').innerText()).includes('준비하기 전에'));
    const field=panel.getByRole('textbox',{name:'이어서 답하기'});
    await field.fill('Private answer about shared equipment.');
    const beforeUrl=page.url();
    await panel.getByRole('button',{name:'내 답 확인하기'}).click();
    const result=panel.getByRole('region',{name:'내 답 스스로 확인'});
    assert((await result.innerText()).includes('Private answer about shared equipment.'));
    assert((await result.innerText()).includes('자동으로 판정하지 않아요'));
    assert.equal(page.url(),beforeUrl,'reviewing the answer must not advance the learner');
    assert.equal(await page.evaluate(()=>JSON.stringify(S).includes('Private answer')),false,'answers must not be copied into the learner state');
    assert.equal(await page.evaluate(()=>String(localStorage.getItem('malmun.v1')).includes('Private answer')),false,'answers must not be persisted');
    await field.fill('A changed answer.');
    assert.equal(await result.isVisible(),false,'editing must hide the old review');
    assert.equal(await panel.getByRole('button',{name:'내 답 확인하기'}).isVisible(),true,'editing must restore review');
    await panel.getByRole('button',{name:'내 답 확인하기'}).click();
    assert((await result.innerText()).includes('A changed answer.'),'review must use the updated answer');
    await panel.getByRole('button',{name:'답변 다시 고치기'}).click();
    assert.equal(await field.inputValue(),'A changed answer.','retry should preserve the current answer for editing');
    await panel.locator('summary').click();
    await page.waitForFunction(()=>!document.querySelector('.task-challenge').open && !document.querySelector('.task-challenge textarea').value);
    await panel.locator('summary').click();
    assert.equal(await field.inputValue(),'','closing must clear the temporary answer');
    assert.equal(await result.isVisible(),false,'closing must clear the temporary review');
    await page.evaluate(()=>{
      caps.dict=true; say=async()=>true;
      const app=document.querySelector('#app');app.replaceChildren(taskChallengePanel('C1·쇼핑'));
    });
    await panel.locator('summary').click();
    await panel.getByRole('button',{name:'상대의 질문 듣기'}).click();
    assert((await panel.locator('[role=status]').innerText()).includes('질문을 들은 뒤'));
    const mic=panel.locator('.mic');
    const voiceField=panel.getByRole('textbox',{name:'이어서 답하기'});
    await mic.click();
    await page.evaluate(()=>{
      const r=window.__challengeRecognizers.at(-1), item=[{transcript:'Private voice attempt'}];item.isFinal=true;r.onresult({results:[item]});
    });
    await panel.getByRole('button',{name:'내 답 확인하기'}).click();
    assert((await panel.getByRole('region',{name:'내 답 스스로 확인'}).innerText()).includes('Private voice attempt'));
    assert.equal(await page.evaluate(()=>JSON.stringify(S).includes('Private voice')),false);
    await panel.getByRole('button',{name:'답변 다시 고치기'}).click();
    await panel.getByRole('button',{name:'다시 말하기'}).click();
    await page.evaluate(()=>{
      const r=window.__challengeRecognizers.at(-1), item=[{transcript:'A revised private answer'}];item.isFinal=true;r.onresult({results:[item]});
    });
    assert.equal(await voiceField.inputValue(),'A revised private answer','re-recording replaces the prior transcription only when requested');
    await panel.locator('summary').click();
    await page.waitForFunction(()=>!document.querySelector('.task-challenge').open && !document.querySelector('.task-challenge textarea').value);
    assert.equal(await page.evaluate(()=>dictSession===null),true,'closing must abort the active dictation session');
    assert((await page.evaluate(()=>window.__challengeAborts))>=1);
    await panel.locator('summary').click();
    await page.setViewportSize({width:320,height:420});
    const narrow=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
    assert.equal(narrow.scrollWidth,narrow.width,'the panel must not overflow a narrow viewport');
    await voiceField.fill('Temporary typed answer');
    // Hash assignment changes location synchronously, but the app's router
    // runs on the later hashchange event. Wait for that handler before the
    // test installs another panel, otherwise it can replace the new DOM.
    await page.evaluate(()=>new Promise(resolve=>{
      window.addEventListener('hashchange',resolve,{once:true});location.hash='#explore';
    }));
    assert.equal(await page.evaluate(()=>String(localStorage.getItem('malmun.v1')).includes('Temporary typed answer')),false,'navigation must not persist the answer');
    await page.evaluate(()=>{
      window.__challengeHushCount=0;hush=()=>{window.__challengeHushCount++;};
      document.querySelector('#app').replaceChildren(taskChallengePanel('C1·쇼핑'));
    });
    const togglePanel=()=>panel.evaluate(el=>new Promise(resolve=>{
      el.addEventListener('toggle',resolve,{once:true});el.querySelector('summary').click();
    }));
    await togglePanel();await togglePanel();
    assert.equal(await page.evaluate(()=>window.__challengeHushCount),0,'closing an idle panel must not stop unrelated audio');
    await togglePanel();
    await panel.getByRole('button',{name:'상대의 질문 듣기'}).evaluate(e=>e.setAttribute('aria-pressed','true'));
    await togglePanel();
    assert.equal(await page.evaluate(()=>window.__challengeHushCount),1,'closing during question playback must stop that playback');

    // Complete real three-turn conversations: the extra practice belongs to
    // C1 recaps only and must not interfere with returning home.
    async function completeConversation(unitId){
      await page.evaluate(id=>{
        caps.dict=false;S.level=id.split('·')[0];S.focusUnit=id;S.pendingSession=null;
        say=async()=>true;flushCelebration=()=>{};session=buildConversationSession();rememberSession(0);renderStep();
      },unitId);
      for(let turn=0;turn<3;turn++){
        await page.locator('textarea[aria-label="직접 답하기"]').fill('A private practice response.');
        await page.getByRole('button',{name:'내 답 확인하기'}).click();
        await page.getByRole('button',{name:turn===2?'대화 마치기':'다음 대화'}).click();
      }
      await page.locator('.recap-title').waitFor();
    }
    await completeConversation('C1·카페·식당');
    assert.equal(await page.locator('.task-challenge').count(),1,'a C1 recap must offer the optional extension');
    assert.equal(await page.locator('.task-challenge').getAttribute('open'),null,'the extension must remain optional');
    assert((await page.locator('#integrated-result').innerText()).includes('직접 입력 · 3회'),'typed turns must remain distinct from speaking');
    async function returnHome(){
      // The app has already registered its hashchange handler, so this flag
      // becomes true only after its synchronous home route has completed.
      await page.evaluate(()=>{window.__challengeHomeRouted=false;window.addEventListener('hashchange',()=>{window.__challengeHomeRouted=true;},{once:true});});
      await page.getByRole('button',{name:/홈으로/}).click();
      await page.waitForFunction(()=>location.hash==='#home' && window.__challengeHomeRouted && !!document.querySelector('.daily-plan'));
    }
    await page.evaluate(()=>closeSheet());
    await returnHome();
    await completeConversation('A1·카페·식당');
    assert.equal(await page.locator('.task-challenge').count(),0,'A1 recaps must not show C1-only extension tasks');
    await page.evaluate(()=>closeSheet());
    // The synthetic second session remains at #home already; its completion
    // cannot fire hashchange, so assert the rendered home directly.
    await page.getByRole('button',{name:/홈으로/}).click();
    await page.waitForFunction(()=>location.hash==='#home' && !!document.querySelector('.daily-plan'));
    assert.equal(await page.evaluate(()=>String(localStorage.getItem('malmun.v1')).includes('A private practice response.')),false);
    assert.deepStrictEqual(errors,[]);
    console.log('task challenges PASS');
    await context.close();
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
