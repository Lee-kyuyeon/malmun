const {chromium,devices}=require('playwright');
const assert=require('assert');
(async()=>{
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({...devices['Pixel 7']});
  await ctx.addInitScript(()=>{if(!localStorage.getItem('malmun.v1'))localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(/^https?:\/\//.test(process.argv[2])?process.argv[2]:'file://'+process.argv[2]);
  async function result(count,missing=false){
   await p.evaluate(async({count,missing})=>{
    S.custom=[];S.correctionReviews=[];
    const feedback=Array.from({length:count},(_,i)=>({said:'I require item '+i,corrected:'Could I get unique item number '+i+' please',note:'',type:'other',selfRepaired:false}));
    talk={sc:{t:'카페',tag:'카페·식당',lvl:'A1',persona:'friend',missions:['finish']},turns:[{role:'me',text:'hello'},{role:'me',text:'thanks'}],speech:[],feedback,missions:new Set(),pendingFix:null,active:true,started:Date.now()};
    llm.engine={};llmJSON=async()=>({corrections_ko:Array.from({length:Math.min(6,count)},(_,i)=>missing&&i===0?'':'번역 '+(i+Math.max(0,count-6)))});await endTalk();
   },{count,missing});
  }
  for(const n of [6,7,8]){
   await result(n);
   const cb=p.locator('input[id^="fix-"]');assert.equal(await cb.count(),6);
   assert.equal(await cb.first().isChecked(),false,'AI suggestions must be selected explicitly');
   await cb.nth(0).check();await cb.nth(5).check();await p.getByRole('button',{name:'체크한 문장 복습에 넣기'}).click();
   const state=await p.evaluate(()=>({custom:S.custom.map(x=>({en:x.en,ko:x.ko})),reviews:S.correctionReviews}));
   assert.deepStrictEqual(state.custom.map(x=>x.ko),['번역 '+(n-6),'번역 '+(n-1)]);
   assert(state.custom[0].en.includes('number '+(n-6)) && state.custom[1].en.includes('number '+(n-1)),'translation must stay with the displayed correction');
   assert.equal(state.reviews.length,2);
  }
  await result(7);
  await p.evaluate(()=>S.custom.push({id:'old-user-card',tag:'내 표현',lvl:'A1',en:'Existing personal phrase',ko:'기존 기록',alts:[],note:'기존'}));
  await p.locator('#fix-0').check();await p.getByRole('button',{name:'체크한 문장 복습에 넣기'}).click();
  assert.deepStrictEqual(await p.evaluate(()=>S.custom.find(c=>c.id==='old-user-card')),{id:'old-user-card',tag:'내 표현',lvl:'A1',en:'Existing personal phrase',ko:'기존 기록',alts:[],note:'기존'},'existing saved cards must remain untouched');
  await result(8,true);
  await p.locator('#fix-0').check();await p.locator('#fix-1').check();
  await p.getByRole('button',{name:'체크한 문장 복습에 넣기'}).click();
  assert(await p.getByText('선택한 문장의 뜻을 확인해 입력해 주세요.').isVisible());
  assert.equal(await p.evaluate(()=>S.custom.length),0,'a missing meaning must not save any selected card');
  await p.getByRole('textbox',{name:'제안 1의 한국어 뜻'}).fill('직접 확인한 뜻');
  await p.getByRole('button',{name:'체크한 문장 복습에 넣기'}).click();
  assert.deepStrictEqual(await p.evaluate(()=>S.custom.map(x=>x.ko)),['직접 확인한 뜻','번역 3']);
  await p.waitForFunction(()=>{const saved=JSON.parse(localStorage.getItem('malmun.v1'));return saved.correctionReviews?.length===2 && saved.custom?.some(c=>c.ko==='직접 확인한 뜻');});
  await p.reload();
  assert.equal(await p.evaluate(()=>S.correctionReviews.length),2,'chosen reviews should survive reload');
  await p.evaluate(()=>{S.correctionReviews[0].due=Date.now()-1000;S.focusUnit='A1·카페·식당';session=buildConversationSession();renderStep();say=async()=>true;});
  assert.equal(await p.getByText('지난 AI 제안 떠올리기 · 선택').count(),0,'do not offer the same situation as a new context');
  await p.evaluate(()=>{S.focusUnit='A1·여행';session=buildConversationSession();renderStep();});
  await p.getByText('지난 AI 제안 떠올리기 · 선택').click();
  await p.getByRole('textbox',{name:'지난 표현 떠올리기'}).fill('my private attempt');
  await p.getByRole('button',{name:'저장한 표현 확인'}).click();
  assert(await p.getByText('자동으로 정답이나 숙달을 판정하지 않아요.').isVisible());
  const review=await p.evaluate(()=>({entry:S.correctionReviews[0],data:JSON.stringify(S)}));
  assert.equal(review.entry.lastPractice.attempted,true);assert.equal(review.entry.lastPractice.shown,true);
  assert(!review.data.includes('my private attempt'),'recall attempts must not be stored');
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('malmun.v1')).correctionReviews[0]?.lastPractice?.shown);
  assert.equal(await p.evaluate(()=>localStorage.getItem('malmun.v1').includes('my private attempt')),false,'recall attempts must not reach durable storage');
  await p.evaluate(()=>{S.correctionReviews[0].due=Date.now()-1000;S.focusUnit='A1·여행';session=buildConversationSession();renderStep();});
  await p.getByText('지난 AI 제안 떠올리기 · 선택').click();
  await p.getByRole('button',{name:'다음에 하기'}).click();
  assert.equal(await p.evaluate(()=>S.correctionReviews.length),2,'deferring must preserve other review entries');
  assert(await p.evaluate(()=>S.correctionReviews[0].due>Date.now()));
  assert.equal(await p.evaluate(()=>document.activeElement.classList.contains('conversation-task')),true,'deferring should restore keyboard focus');
  await p.evaluate(()=>{llm.engine={};say=async()=>true;llmJSON=async()=>({reply:'Here you go.',corrected:'I need a ticket.',note_ko:'관사를 확인해요',error_type:'article',missions_done:[]});startTalk(SCENARIOS[0],{en:'How can I help?',ko:'무엇을 도와드릴까요?'});});
  const input=p.locator('#talk-input');await input.fill('I need a ticket');
  await p.evaluate(()=>{const x=document.querySelector('#talk-input');x.dataset.voiceInput='1';x.dataset.speechMs='3000';});
  await input.fill('I need ticket');
  assert.equal(await input.getAttribute('data-voice-edited'),'1');
  await p.getByRole('button',{name:'보내기',exact:true}).click();
  await p.getByRole('button',{name:'내 표현 유지하고 넘어가기'}).click();
  assert(await p.getByText('내 표현을 유지했어요').isVisible());
  assert.equal(await p.evaluate(()=>talk.speech.length),0,'edited voice text must not be used to calculate speech speed');
  assert.equal(await p.evaluate(()=>talk.turns.find(x=>x.role==='me').spoken),true,'editing a transcription does not erase its voice origin');
  assert.equal(await p.evaluate(()=>talk.turns.find(x=>x.role==='me').voiceEdited),true);
  await p.evaluate(()=>{S.talkHistory=[{t:Date.now(),topic:'이전 기록',durationMs:1000,turns:1,spokenTurns:1},{t:Date.now(),topic:'새 기록',durationMs:1000,turns:2,spokenTurns:2,editedSpokenTurns:1}];const node=conversationHistoryCard();node.id='history-test';document.body.append(node);});
  assert((await p.locator('#history-test').innerText()).includes('음성·입력 함께 사용 1회 · 이전 기록의 입력 혼합 여부는 알 수 없음'));
  assert.deepStrictEqual(errors,[]);await ctx.close();console.log('feedback safety PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
