// One coherent session: linked content, honest fallbacks and recovery after interruption.
const {chromium,devices}=require('playwright');
const file='file://'+process.argv[2], errs=[];
(async()=>{
  const b=await chromium.launch(), ctx=await b.newContext({...devices['Pixel 7']});
  await ctx.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({onboarded:true,level:'A1'})));
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto(file);
  const data=await p.evaluate(()=>{
    const problems=Object.values(SCENE_LESSONS).filter(l=>{
      const words=new Set(l.turns.flatMap(t=>toks(t.en)).map(t=>({t,e:lookupTok(t)})).filter(x=>x.e && (!FORM_OWNERS.get(x.t)||FORM_OWNERS.get(x.t).size===1)).map(x=>x.e.w));
      return words.size<2 || l.turns.length<2 || l.turns.slice(1).some(t=>!Array.isArray(t.wrong) || !t.wrong.length || new Set([t.answer,...t.wrong]).size!==t.wrong.length+1);
    }).map(l=>l.id);
    const s=buildIntegratedSession(), types=s.steps.map(x=>x.type), lesson=sceneForUnit(s.unit.id);
    return {problems,types,unit:s.unit.id,correct:lesson.turns[0].ko,answer:lesson.turns[0].answer};
  });
  if(data.problems.length || data.types.filter(x=>x==='integratedListen').length<2 || data.types.filter(x=>x==='integratedWord').length<2 || data.types.filter(x=>x==='integratedRecall').length<2 || data.types.filter(x=>x==='integratedSpeak').length<2) throw Error('incomplete integrated content: '+JSON.stringify(data));
  const connected=await p.evaluate(()=>{const steps=buildIntegratedSession().steps; return [0,1,2].every(turn=>{const a=steps.findIndex(s=>s.type==='integratedListen'&&s.turn===turn),b=steps.findIndex(s=>s.type==='integratedSpeak'&&s.turn===turn),next=steps.findIndex(s=>s.type==='integratedListen'&&s.turn===turn+1);return a>=0&&b>a&&(next<0||b<next);});});
  if(!connected) throw Error('each conversation turn should be heard and answered together');
  await p.evaluate(()=>{
    session=buildIntegratedSession();
    session.steps=[session.steps.find(s=>s.type==='integratedListen'),session.steps.find(s=>s.type==='integratedWord'),session.steps.find(s=>s.type==='integratedRecall'),...session.steps.filter(s=>s.type==='integratedSpeak').slice(0,2)];
    session.i=0; say=async()=>false; rememberSession(0); renderStep();
  });
  await p.waitForTimeout(450); await p.getByRole('button',{name:'글로 보기'}).click();
  await p.getByRole('button',{name:data.correct,exact:true}).click();
  await p.locator('.actionbar button:has-text("다음")').click();
  await p.getByRole('button',{name:'뜻 떠올리기'}).click();
  const meaning=await p.evaluate(()=>wordCard(session.steps[session.i].id).ko);
  await p.getByRole('button',{name:meaning,exact:true}).click();
  const wordCheckpoint=await p.evaluate(()=>({index:S.pendingSession.i,xp:S.xp}));
  if(wordCheckpoint.index!==2) throw Error('answered word was not checkpointed');
  await p.evaluate(()=>{session=null;resumeSessionNext=true;const app=document.querySelector('#app');app.replaceChildren();viewLearnStart(app);});
  if(await p.evaluate(()=>S.xp)!==wordCheckpoint.xp) throw Error('resuming duplicated a reward');
  const recall=await p.evaluate(()=>wordCard(session.steps[session.i].id).en);
  await p.locator('#answer').fill(recall); await p.locator('.actionbar button:has-text("확인")').click(); await p.locator('.actionbar button:has-text("다음")').click();
  const saved=await p.evaluate(()=>({index:S.pendingSession.i,heard:S.pendingSession.integrated.listen[0],words:S.pendingSession.integrated.words.length}));
  if(saved.index!==3 || saved.heard.heard || !saved.heard.shown || saved.words!==1) throw Error('fallback or save is incorrect: '+JSON.stringify(saved));
  await p.evaluate(()=>{session=null; resumeSessionNext=true; const app=document.querySelector('#app');app.replaceChildren();viewLearnStart(app);});
  if(!await p.locator('textarea[aria-label="직접 답하기"]').count()) throw Error('resume did not return to the speaking step');
  await p.getByRole('button',{name:'답변 예시 보기'}).click();
  if(!await p.getByRole('button',{name:'답변 예시 듣기'}).isVisible()) throw Error('speaking example should be available before answering');
  for(let i=0;i<2;i++){
    if(i===0) await p.evaluate(()=>{const ta=document.querySelector('textarea[aria-label="직접 답하기"]');ta.value='I would like coffee';ta.dataset.voiceInput='1';ta.dispatchEvent(new Event('input'));});
    await p.locator('textarea[aria-label="직접 답하기"]').fill('I would like some tea.');
    await p.getByRole('button',{name:'답 확인하기'}).click();
    await p.locator('.actionbar button:has-text("다음")').click();
  }
  const result=await p.locator('#integrated-result').innerText();
  if(!result.includes('듣기 문제 · 0/1') || !result.includes('음성 0/2회') || !result.includes('음성·입력 함께 사용 · 1회') || !result.includes('직접 입력 · 1회 · 말하기 미완료')) throw Error('incorrect summary: '+result);
  await p.evaluate(()=>{const app=document.querySelector('#app');app.replaceChildren();viewMe(app);});
  await p.locator('.profile-group').filter({has:p.locator('#integrated-history')}).locator('summary').click();
  const history=await p.locator('#integrated-history').innerText();
  if(!history.includes('재생한 발화 0개') || !history.includes('음성 답변 0회')) throw Error('history treated text fallback as listening or speech: '+history);
  for(const help of ['none','slow','hint']){
    const prompt=await p.evaluate(()=>{session=buildIntegratedSession();session.steps=[session.steps.find(s=>s.type==='integratedListen')];session.i=0;say=async()=>true;renderStep();return sceneForUnit(session.steps[0].id).turns[0].ko;});
    await p.waitForTimeout(800);
    if(help==='slow') await p.getByRole('button',{name:'천천히 듣기'}).click();
    if(help==='hint') await p.getByRole('button',{name:'핵심 단어 보기'}).click();
    await p.getByRole('button',{name:prompt,exact:true}).click();
    const state=await p.evaluate(()=>session.integrated.listen[0]);
    if(!state.heard || state.shown || state.slowed!==(help==='slow') || state.hinted!==(help==='hint')) throw Error('audio or help state incorrect: '+JSON.stringify(state));
    await p.locator('.actionbar button:has-text("다음")').click();
    if(!(await p.locator('#integrated-result').innerText()).includes('듣기 문제 · '+(help==='none'?'1':'0')+'/1')) throw Error('help-aware listening result incorrect');
  }
  await p.evaluate(()=>{session=buildIntegratedSession();session.steps=[session.steps.find(s=>s.type==='integratedSpeak')];session.i=0;llm.engine={};llmJSON=async()=>({reply:'What else would you like?',reply_ko:'또 무엇을 원하세요?'});renderStep();});
  await p.locator('textarea[aria-label="직접 답하기"]').fill('I would like tea.');
  await p.evaluate(()=>document.querySelector('textarea[aria-label="직접 답하기"]').dataset.voiceInput='1');
  await p.getByRole('button',{name:'답 확인하기'}).click(); await p.getByRole('button',{name:'AI와 한마디 더'}).click();
  await p.locator('textarea[aria-label="AI 후속 질문에 답하기"]').fill('Some water, please.');
  await p.getByRole('button',{name:'추가 답변 확인',exact:true}).click();
  await p.locator('.actionbar button:has-text("다음")').click();
  const modes=await p.evaluate(()=>S.integratedHistory[0].speak.map(x=>x.mode));
  if(modes.join(',')!=='voice,text') throw Error('AI follow-up or speaking mode incorrect: '+modes);
  if(await p.evaluate(()=>JSON.stringify(S.integratedHistory[0]).includes('Some water'))) throw Error('answer transcript persisted in integrated history');
  const unit=await p.evaluate(()=>{session=buildIntegratedSession();session.steps=session.steps.filter(s=>s.type==='integratedSpeak');session.i=0;llm.engine=null;renderStep();return session.unit.id;});
  for(let i=0;i<3;i++){
    await p.locator('textarea[aria-label="직접 답하기"]').fill('I would like some tea.');
    await p.getByRole('button',{name:'답 확인하기'}).click();
    await p.locator('.actionbar button:has-text("다음")').click();
  }
  const scene=await p.evaluate(id=>S.scenePractice[id],unit);
  if(!scene || scene.modes.length!==3) throw Error('three-turn scene progress was not retained: '+JSON.stringify(scene));
  if(errs.length) throw Error(errs.join('\n'));
  await b.close(); console.log('integrated journey PASS');
})().catch(e=>{console.error(e);process.exit(1);});
