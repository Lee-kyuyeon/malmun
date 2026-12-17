/* A conversation session records participation and assistance, not linguistic accuracy. */
const conversationTranscript=new WeakMap();
function conversationReviewCandidate(curriculum){
  const units=curriculum.units.filter(u=>u.lvl===myLevel() && conversationFor(u.id));
  const last=S.rotation && S.rotation[myLevel()];
  // Only connect an existing reviewed expression to another curated use at the
  // same level. Unknown or stale records remain stored, but cannot pick a task.
  const due=Array.isArray(S.conversationReviews)?S.conversationReviews.filter(x=>{
    const source=x && typeof x.unit==='string' && conversationFor(x.unit);
    const sourceUnit=x && curriculum.units.find(u=>u.id===x.unit);
    return source && sourceUnit && sourceUnit.lvl===myLevel() && source.expression && typeof x.text==='string' && source.expression.text===x.text && Number.isFinite(x.due) && x.due<=Date.now();
  }):[];
  const revisit=due.find(x=>units.some(u=>u.id!==last && u.id!==x.unit && conversationFor(u.id).expression?.text===x.text));
  return revisit ? {review:revisit,unit:units.find(u=>u.id!==last && u.id!==revisit.unit && conversationFor(u.id).expression?.text===revisit.text)} : null;
}
function conversationNextUnit(curriculum){
  const units=curriculum.units.filter(u=>u.lvl===myLevel() && conversationFor(u.id));
  if (!units.length) return null;
  const remaining=typeof getUnifiedUnitProgress==='function' ? units.filter(u=>!getUnifiedUnitProgress(u.id).completed) : units;
  const available=remaining.length ? remaining : units;
  const last=S.rotation && S.rotation[myLevel()];
  const transfer=taskTransferNextCandidate(S.taskTransferReviews,available,myLevel(),last,Date.now());
  if(transfer) return transfer.unit;
  const candidate=conversationReviewCandidate(curriculum);
  if(candidate && available.some(u=>u.id===candidate.unit.id)) return candidate.unit;
  // Preserve the original ordering even when the last unit has just completed.
  const index=units.findIndex(u=>u.id===last);
  for(let n=1;n<=units.length;n++){const unit=units[(index+n)%units.length];if(available.some(u=>u.id===unit.id))return unit;}
  return available[0];
}
/* Manually reviewed links only: same level and a related real-life purpose.
   These are an additional scene, not proof that an episode was completed. */
const UNIFIED_UNIT_PRELUDES={
 'A2·취미·여가':['beginner-a2',0], 'A2·여행':['beginner-a2',1],
 'B1·여행':['arrive',4], 'B1·카페·식당':['cafe',0],
 'B2·집·생활':['unit-b2-home-leak',0], 'B2·스몰토크':['neighbor',1],
 'B2·병원·약국':['pharmacy',0], 'B2·여행':['unit-b2-travel-connection',0],
 'B2·직장·면접':['firstday',4], 'C1·직장·면접':['advanced-c1',1]
};
function buildConversationSession(){
  const curriculum=buildCurriculum(), chosen=S.focusUnit && curriculum.units.find(u=>u.id===S.focusUnit);
  if(chosen && !conversationFor(chosen.id)) return buildIntegratedSession();
  const unit=chosen || conversationNextUnit(curriculum);
  if(!unit) return buildIntegratedSession();
  S.focusUnit=null;
  const lesson=conversationFor(unit.id);
  const plan=typeof unifiedCurriculumPlan==='function' && unifiedCurriculumPlan(unit.id);
  // All entry points use the same unit plan. Its story scenes and the unit's
  // existing conversation are a single resumable session.
  const steps=plan && Array.isArray(plan.steps) ? plan.steps.map(step=>({...step})) : lesson.turns.map((_,turn)=>({type:'conversation',id:unit.id,turn}));
  return {steps,i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false,unitPrelude:!!steps[0]?.episodeId,storyUnit:!!plan,
    rotationUnit:chosen?null:unit.id,unit:{id:unit.id,complete:unit.complete,lvl:unit.lvl},story:true,storyViewed:false,
    integrated:{unit:unit.id,goal:plan?.storyGoal || lesson.goal,listen:[],words:[],speak:[]}};
}
/* Episodes and unit lessons share the same response renderer. Existing episode
   audio and ids stay intact; the additional reply is authored per scene. */
function unifiedEpisodeLesson(id){
  const extra=typeof IMMERSIVE_UNIT_INTROS!=='undefined' && IMMERSIVE_UNIT_INTROS.find(e=>e.id===id);
  const episode=(typeof EPISODES!=='undefined' && EPISODES.find(e=>e.id===id)) || extra;
  const replies=extra ? extra.replies : typeof IMMERSIVE_ABROAD_REPLIES!=='undefined' && IMMERSIVE_ABROAD_REPLIES[id];
  if(!episode || !Array.isArray(replies) || replies.length!==episode.scenes.length)return null;
  return {episode,replies,goal:episode.t,turns:episode.scenes.map((sc,i)=>[
    sc.lines.map(l=>l.en).join(' '),sc.lines.map(l=>l.ko).join(' '),replies[i].answer,replies[i].answerKo
  ])};
}
/* Only identical, same-level questions are linked. The unit's answer and
   original goal remain unchanged; no topic is inferred from a keyword. */
const UNIFIED_UNIT_AUDIO={
  'A1·카페·식당':{1:['beginner-a1',0],2:['beginner-a1',1]},
  'A1·스몰토크':{1:['beginner-a1',2]}
};
function unifiedUnitAudio(step){
  const link=step.sourceEpisode && Number.isInteger(step.sourceScene) ? [step.sourceEpisode,step.sourceScene] : UNIFIED_UNIT_AUDIO[step.id] && UNIFIED_UNIT_AUDIO[step.id][step.turn];
  const episode=link && typeof EPISODES!=='undefined' && EPISODES.find(e=>e.id===link[0]);
  return episode && episode.scenes[link[1]] || null;
}
function startUnifiedEpisode(episode,quick=false){
  const levelUnit=quick && episode?.id==='cafe' ? `${myLevel()}·카페·식당` : null;
  const unitId=(levelUnit && conversationFor(levelUnit) && levelUnit) || (episode && typeof unifiedUnitForEpisode==='function' && unifiedUnitForEpisode(episode.id,0));
  if(!unitId || !conversationFor(unitId)){toast('이 장면에 연결된 단원을 찾지 못했어요.');return;}
  const begin=()=>{
    // Old episode URLs and the course both enter the same unit and checkpoint.
    S.focusUnit=unitId;session=buildConversationSession();session.resumable=true;
    if(quick){session.steps=session.steps.slice(0,1);session.unifiedQuick=true;}
    S.focusUnit=null;history.replaceState(null,'','#learn');rememberSession(0);renderStep();
  };
  if(S.pendingSession){
    const app=$('#app');app.replaceChildren();setFocusMode(true);
    app.append(h('section',{class:'celebrate'},mascot(100,'think'),h('h1',{class:'title'},'이어 할 학습이 있어요'),h('p',{class:'muted'},'이전 학습을 이어 하거나, 이전 진행을 끝내고 이 장면을 시작할 수 있어요.')));
    actionBar(h('button',{class:'ghost',type:'button',onclick:()=>{S.pendingSession=null;save();begin();}},'이전 학습을 그만두고 새로 시작'),h('button',{class:'primary',type:'button',onclick:()=>{resumeSessionNext=true;history.replaceState(null,'','#learn');viewLearnStart(app);}},'이어서 학습하기'));
  }else begin();
}
function correctionReviewPrompt(unit){
  if(!unit || !Array.isArray(S.correctionReviews))return null;
  const current=unitById(unit.id);
  if(!current)return null;
  const entry=S.correctionReviews.find(x=>x && x.lvl===unit.lvl && x.sourceTag && x.sourceTag!==current.tag && Number.isFinite(x.due) && x.due<=Date.now() && cardById(x.cardId));
  if(!entry)return null;
  const card=cardById(entry.cardId), field=h('textarea',{rows:'2','aria-label':'지난 표현 떠올리기',placeholder:'기억나는 표현을 입력해요'}), result=h('div',{hidden:true,role:'status'});
  const confirm=h('button',{class:'ghost sm',type:'button',onclick:()=>{entry.lastPractice={at:Date.now(),attempted:!!field.value.trim(),shown:true};entry.due=Date.now()+3*DAY;save();result.hidden=false;result.replaceChildren(h('p',{class:'ctx'},'저장한 표현 · 뜻과 상황에 맞는지 직접 확인해요.'),h('b',{},card.en),h('p',{class:'ctx'},'자동으로 정답이나 숙달을 판정하지 않아요.'));confirm.disabled=true;later.disabled=true;}},'저장한 표현 확인');
  const later=h('button',{class:'ghost sm',type:'button',onclick:()=>{entry.due=Date.now()+DAY;save();details.remove();const task=document.querySelector('.conversation-task');if(task)task.focus({preventScroll:true});toast('이 표현은 다음에 다시 만나요.');}},'다음에 하기');
  const details=h('details',{class:'card-s correction-review'},h('summary',{},'지난 AI 제안 떠올리기 · 선택'),h('p',{class:'ctx'},'이전에 저장한 표현이에요. 지금 장면과 어울릴 때만 써 보세요.'),h('p',{},card.ko),field,h('div',{class:'row'},confirm,later),result);
  return details;
}
function taskConversation(box,step){
  box.classList.add('conversation-task');
  const episodeLesson=step.episodeId && unifiedEpisodeLesson(step.episodeId);
  const lesson=episodeLesson || conversationFor(step.id), branch=lesson && lesson.branches && lesson.branches[session.storyIntent];
  const episodeBranches=episodeLesson && typeof IMMERSIVE_ABROAD_BRANCHES!=='undefined' && IMMERSIVE_ABROAD_BRANCHES[step.episodeId];
  const episodeChoice=episodeBranches && session.immersiveEpisodeChoices && session.immersiveEpisodeChoices[step.episodeId];
  const replacement=episodeChoice && episodeBranches.replacements?.[episodeChoice]?.[step.turn];
  const turn=replacement ? [replacement.scene.lines.map(l=>l.en).join(' '),replacement.scene.lines.map(l=>l.ko).join(' '),replacement.reply.answer,replacement.reply.answerKo] : lesson && ((step.turn>0 && branch && branch.turns && branch.turns[step.turn-1]) || lesson.turns[step.turn]);
  if(!turn){session.i++;rememberSession(session.i);return renderStep();}
  const [originalEn,originalKo,answer,answerKo]=turn;
  const scene=episodeLesson && (replacement ? replacement.scene : episodeLesson.episode.scenes[step.turn]);
  const linkedScene=!scene && unifiedUnitAudio(step);
  const inputLines=(scene || linkedScene) ? (scene || linkedScene).lines : [{en:originalEn,ko:originalKo}];
  const en=inputLines.map(l=>l.en).join(' '),ko=inputLines.map(l=>l.ko).join(' ');
  const reply=scene && (replacement ? replacement.reply : episodeLesson.replies[step.turn]);
  const hasExpression=!!(lesson.expression && (answer.toLowerCase().includes(lesson.expression.text.toLowerCase()) || en.toLowerCase().includes(lesson.expression.text.toLowerCase())));
  const taskInfo=typeof taskFrameworkFor==='function' ? taskFrameworkFor(step.id) : null;
  const unitStoryContext=step.unitStory && !episodeLesson && step.turn===0 ? ((taskInfo && taskInfo.context) || lesson.goal) : null;
  box.append(h('div',{class:'step-purpose'},h('span',{},reply?reply.goal:lesson.goal),h('b',{},`대화 ${session.i+1}/${session.steps.length}`),h('small',{},'상대의 말을 듣고 나답게 답해요.')));
  if(scene){
    box.append(h('p',{class:'ctx'},`${step.unitStory ? (session.i?'이어서 준비된 이야기예요 · ':'해외살이 이야기 · ') : session.unitPrelude?'해외살이의 관련 장면을 먼저 들어요 · ':session.i?'이어서 준비된 이야기예요. 다음 상황은 이렇게 가정해요 · ':''}${scene.place} · ${scene.ctx}`));
    if(typeof IMMERSIVE_UNIT_INTROS!=='undefined' && IMMERSIVE_UNIT_INTROS.some(e=>e.id===step.episodeId))box.append(h('p',{class:'ctx'},'새로 준비한 장면은 기기 음성으로 들을 수 있어요.'));
  }
  else if(session.unitPrelude && step.turn===0)box.append(h('p',{class:'ctx'},'이제 같은 주제의 다른 대화로 이어져요. 앞선 답을 자동으로 해석하지 않아요.'));
  else if(linkedScene)box.append(h('p',{class:'ctx'},'해외살이의 같은 상황을 듣고 이어서 답해요.'));
  if(unitStoryContext)box.append(h('p',{class:'ctx'},`이번 대화 · ${unitStoryContext}`));
  if(step.turn===0 && !episodeLesson){
    const transfer=taskTransferReviewPrompt(step.id), review=correctionReviewPrompt(session.unit);
    // Returning to the conversation only closes the optional review; it must
    // not postpone or complete an unanswered review.
    [transfer,review].filter(Boolean).forEach(panel=>panel.append(h('button',{class:'ghost sm',type:'button',onclick:()=>{
      panel.open=false;
      const group=panel.parentElement;if(group && group.classList.contains('conversation-review-group'))group.open=false;
      (play.disabled?box:play).focus({preventScroll:true});play.scrollIntoView({block:'center',behavior:'auto'});
    }},'대화로 돌아가기')));
    if(transfer && review){
      transfer.classList.remove('card-s');review.classList.remove('card-s');
      box.append(h('details',{class:'card-s conversation-review-group'},h('summary',{},'지난 표현 다시 보기 · 선택'),transfer,review));
    }else if(transfer || review)box.append(transfer || review);
  }
  if(step.turn===0)box.append(h('p',{class:'ctx'},'준비된 연습 대화예요. 답변의 뜻은 자동으로 판정하지 않아요.'));
  const previousTurns=conversationTranscript.get(session)||[];
  if(previousTurns.length)box.append(h('details',{class:'card-s'},h('summary',{},session.unitPrelude?'앞 장면과 대화 보기':'앞의 대화 보기'),...previousTurns.map(t=>h('div',{},h('p',{class:'ctx'},'상대'),h('p',{},t.question),h('p',{class:'ctx'},'나'),h('p',{},t.answer)))));
  header(box,'상대의 말을 들어요','think');
  let heard=false,partialHeard=false,summaryHeard=false,shown=false,hinted=false,busy=false,inputScrollRevision=0,sceneChoice=null,tilesUsed=false,activeWordPractice=null;
  // The simplified bridge is an optional summary, not the original recording.
  const bridge=episodeLesson && !replacement && typeof IMMERSIVE_LISTENING_BRIDGES!=='undefined' && IMMERSIVE_LISTENING_BRIDGES[step.episodeId]?.[step.turn];
  const status=h('p',{class:'ctx',role:'status'},bridge?'짧은 요약부터 듣거나 원래 대사를 들어 보세요.':'상대의 말을 들어 보세요.'), transcript=h('div',{id:'conversation-transcript',hidden:true});
  inputLines.forEach(line=>{
    const who=scene && episodeLesson.episode.cast[line.who];
    transcript.append(h('p',{class:'prompt-en'},who?h('b',{class:'spk-name'},who.name+' '):'',typeof immersiveWordTap==='function'?immersiveWordTap(line.en,{en:line.en,ko:line.ko}):tapText(line.en,{en:line.en,ko:line.ko})));
  });
  const translation=h('div',{id:'conversation-translation',class:'ctx',hidden:true},...inputLines.map(line=>h('p',{class:'ctx'},line.ko)));
  const play=h('button',{class:'speak',type:'button'},'상대의 말 듣기');
  const slow=h('button',{class:'ghost sm',type:'button'},'천천히 듣기');
  const lockPlayback=locked=>{play.disabled=slow.disabled=locked;box.querySelectorAll('.immersive-listening button,.listening-bridge').forEach(button=>button.disabled=locked);};
  const run=async rate=>{if(busy)return;busy=true;lockPlayback(true);
    let ok=true;try{for(const line of inputLines){if(!box.isConnected){ok=false;break;}if(!(await say(line.en,rate,play))){ok=false;break;}}}catch(e){ok=false;}
    if(!box.isConnected)return;busy=false;lockPlayback(false);heard=heard||!!ok;
    if(!ok){shown=true;transcript.hidden=false;reveal.textContent='영어 접기';reveal.setAttribute('aria-expanded','true');
      if(document.activeElement===ta&&hint.hidden){const revision=inputScrollRevision;requestAnimationFrame(()=>{if(revision===inputScrollRevision&&box.isConnected&&hint.hidden&&document.activeElement===ta)ta.scrollIntoView({block:'center',behavior:'auto'});});}}
    status.textContent=ok?'들은 내용에 답해 보세요.':'소리를 재생하지 못했어요. 아래 영어 대본을 보고 이어갈 수 있어요.';
  };
  play.onclick=()=>run(1);slow.onclick=()=>{hinted=true;run(.75);};
  const listeningParts=typeof immersiveListeningControls==='function'?immersiveListeningControls(inputLines,async(text,button)=>{
    if(busy)return false;busy=true;hinted=true;lockPlayback(true);
    let ok=false;try{ok=await say(text,1,button);partialHeard=partialHeard||!!ok;}catch(_){}
    if(box.isConnected){busy=false;lockPlayback(false);}return ok;
  }):null;
  const shortListen=bridge?h('button',{class:'ghost sm listening-bridge',type:'button',onclick:async e=>{
    if(busy)return;busy=true;hinted=true;lockPlayback(true);
    let ok=false;try{ok=await say(bridge.en,1,e.currentTarget);summaryHeard=summaryHeard||!!ok;}catch(_){}
    if(!box.isConnected)return;busy=false;lockPlayback(false);
    status.textContent=ok?'짧은 요약을 들었어요. 원래 대사에서 자세한 내용을 들어 보세요.':'요약 음성을 재생하지 못했어요. 원래 대사나 영어 보기를 이용해 주세요.';
  }},'짧은 요약 먼저 듣기 · 선택'):null;
  const reveal=h('button',{class:'ghost sm',type:'button','aria-controls':'conversation-transcript','aria-expanded':'false',onclick:()=>{shown=true;transcript.hidden=!transcript.hidden;reveal.setAttribute('aria-expanded',String(!transcript.hidden));reveal.textContent=transcript.hidden?'영어 보기':'영어 접기';}},'영어 보기');
  const translate=h('button',{class:'ghost sm',type:'button','aria-controls':'conversation-translation','aria-expanded':'false',onclick:()=>{hinted=true;translation.hidden=!translation.hidden;translate.setAttribute('aria-expanded',String(!translation.hidden));translate.textContent=translation.hidden?'뜻 보기':'뜻 접기';}},'뜻 보기');
  const hint=h('div',{id:'conversation-example',class:'card-s',hidden:true},h('p',{class:'ctx'},'이렇게 말할 수 있어요. 그대로 연습하거나 내 상황에 맞게 바꿔 보세요.'),typeof immersiveWordTap==='function'?immersiveWordTap(answer,{en:answer,ko:answerKo}):tapText(answer,{en:answer,ko:answerKo}),h('p',{class:'ctx'},answerKo),speakBtn(answer,'예시 듣기'));
  const transferSave=taskTransferSaveButtons(step.id,answer);if(transferSave)hint.append(transferSave);
  if(step.turn===0 && lesson.branches)Object.values(lesson.branches).filter(b=>b.sample!==answer).forEach(b=>hint.append(h('p',{class:'ctx'},b.label),h('p',{},b.sample),h('p',{class:'ctx'},b.sampleKo),speakBtn(b.sample,'다른 답변 듣기')));
  const notes=[lesson.expression,...(Array.isArray(lesson.notes)?lesson.notes:[])].filter(ex=>ex && (answer.toLowerCase().includes(ex.text.toLowerCase())||en.toLowerCase().includes(ex.text.toLowerCase())));
  for(const ex of notes){
    const saveExpression=h('button',{class:'ghost sm',type:'button',onclick:()=>{const n=addCustom([{en:ex.text,ko:ex.meaning}],unitById(step.id)?.tag||'일상',session.unit.lvl,ex.usage);toast(n?'표현함에 저장했어요.':'이미 표현함에 있어요.');}},'표현함에 저장');
    hint.append(h('p',{class:'ctx'},`${ex.text} · ${ex.meaning}`),h('p',{class:'ctx'},ex.usage),h('a',{href:ex.source,target:'_blank',rel:'noopener noreferrer'},'표현 사전 보기'),saveExpression);
  }
  if(hasExpression && Array.isArray(S.conversationReviews) && S.conversationReviews.some(x=>{
    const source=x && typeof x.unit==='string' && conversationFor(x.unit);
    const sourceUnit=x && unitById(x.unit), targetUnit=unitById(step.id);
    return source && sourceUnit && targetUnit && sourceUnit.lvl===targetUnit.lvl && source.expression && source.expression.text===x.text && x.text===lesson.expression.text && x.unit!==step.id && Number.isFinite(x.due) && x.due<=Date.now();
  })) box.append(h('p',{class:'review-invitation'},'지난 대화의 표현이 떠오르면 이 상황에서도 써 보세요. 다른 답도 괜찮고, 필요하면 답변 예시를 볼 수 있어요.'));
  const showHint=h('button',{class:'ghost sm',type:'button','aria-controls':'conversation-example','aria-expanded':'false',onclick:()=>{hinted=true;hint.hidden=!hint.hidden;showHint.setAttribute('aria-expanded',String(!hint.hidden));if(!hint.hidden && hasExpression) session.storyViewed=true;showHint.textContent=hint.hidden?'답변 예시 보기':'답변 예시 접기';if(!hint.hidden){inputScrollRevision++;requestAnimationFrame(()=>{if(hint.isConnected&&!hint.hidden)hint.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'});});}}},'답변 예시 보기');
  const ta=h('textarea',{rows:'2',placeholder:'말하거나 영어로 입력해요','data-ph':'말하거나 영어로 입력해요','aria-label':'직접 답하기','aria-describedby':'conversation-input-help'}),mic=micFor(ta),again=h('button',{class:'ghost sm',type:'button'},'다시 말하기');
  const insertExample=session.unit.lvl==='A1'?h('button',{class:'ghost sm',type:'button',onclick:()=>{
    if(ta.disabled)return;
    if(ta.dataset.voiceInput==='1')ta.dataset.voiceEdited='1';
    ta.setRangeText(answer,ta.selectionStart,ta.selectionEnd,'end');
    ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus();ta.scrollIntoView({block:'center',behavior:'auto'});
  }},'예문을 내 답에 넣기'):null;
  if(insertExample)hint.append(insertExample);
  const tileHelp=typeof immersiveTiles==='function'?immersiveTiles(answer,built=>{
    if(ta.disabled)return;
    if(dictSession && dictSession.field===ta)killDict();
    const before=ta.value,start=ta.selectionStart,end=ta.selectionEnd;
    const replacedAll=!before.trim() || (start===0 && end===before.length);
    if(replacedAll){delete ta.dataset.voiceInput;delete ta.dataset.voiceEdited;delete ta.dataset.speechMs;ta.dataset.tileInput='1';}
    else if(ta.dataset.voiceInput==='1'){ta.dataset.voiceEdited='1';delete ta.dataset.tileInput;again.hidden=!caps.dict;}
    else if(ta.dataset.tileInput!=='1')delete ta.dataset.tileInput;
    ta.setRangeText(built,start,end,'end');ta.dispatchEvent(new Event('input',{bubbles:true}));
    ta.focus();ta.scrollIntoView({block:'center',behavior:'auto'});
  }):null;
  if(tileHelp)tileHelp.addEventListener('click',e=>{if(e.target.closest('button')){tilesUsed=true;hinted=true;}});
  const checkScene=scene || linkedScene;
  let sceneCheck=null;
  if(checkScene && Array.isArray(checkScene.opts)){
    const result=h('p',{class:'ctx',role:'status'});
    const opts=h('div',{class:'opts'});
    checkScene.opts.forEach(([text,out])=>opts.append(h('button',{class:'ghost sm',type:'button',onclick:()=>{
      sceneChoice=out===true;result.textContent=out===true?'이 상황을 확인했어요. 듣기 능력 점수는 아니에요.':String(out);
    }},text)));
    sceneCheck=h('details',{class:'scene-understanding'},h('summary',{},'들은 상황 확인하기 · 선택'),h('p',{},checkScene.q),opts,result);
    sceneCheck.addEventListener('toggle',()=>{if(sceneCheck.open)hinted=true;});
  }
  const backToAnswer=h('button',{class:'ghost sm',type:'button',onclick:()=>{if(document.activeElement===ta)prepareInputScroll();else ta.focus();ta.scrollIntoView({block:'center',behavior:'auto'});}},'답변하러 돌아가기');
  hint.append(backToAnswer);
  again.hidden=true;again.onclick=()=>{if(caps.dict&&!ta.disabled)mic.recordAgain();};ta._onSpoken=()=>{again.hidden=!caps.dict;};
  const sendLabel=h('span',{'aria-live':'polite','aria-atomic':'true'},'내 답 확인하기');
  const send=h('button',{class:'primary',type:'button',disabled:true},sendLabel),review=h('div',{class:'card-s conversation-review',hidden:true,tabindex:'-1',role:'region','aria-label':'내 답 확인 결과'}); let followupMode=null,submitting=false;
  const lockAnswer=locked=>{ta.disabled=locked;mic.disabled=locked;again.disabled=locked;backToAnswer.disabled=locked;if(insertExample)insertExample.disabled=locked;};
  const inputHelp=h('p',{id:'conversation-input-help',class:'ctx',role:'status'});
  const updateInputHelp=()=>{inputHelp.textContent=(mic.hidden?'음성 입력을 사용할 수 없어 입력으로 계속해요. 다시 쓰려면 브라우저의 마이크 권한과 음성 입력 지원 여부를 확인한 뒤 앱을 다시 열어 주세요. ':'음성은 브라우저의 인식 서비스를 거치며 제공자에 따라 외부로 전송될 수 있어요. 인식한 내용이 다르면 고치거나 다시 말해요. ')+'직접 입력한 답은 말하기 완료로 기록하지 않아요. 작성 중인 답은 나가거나 새로고침하면 저장되지 않아요.';};
  updateInputHelp();new MutationObserver(updateInputHelp).observe(mic,{attributes:true,attributeFilter:['hidden']});
  function prepareInputScroll(){
    const revision=++inputScrollRevision;
    const revealInput=()=>{if(revision===inputScrollRevision&&box.isConnected&&document.activeElement===ta)ta.scrollIntoView({block:'center',behavior:'auto'});};
    const viewport=window.visualViewport;
    if(viewport){const onResize=()=>setTimeout(revealInput,80);viewport.addEventListener('resize',onResize,{once:true});ta.addEventListener('blur',()=>viewport.removeEventListener('resize',onResize),{once:true});}
    setTimeout(revealInput,350);
  }
  ta.addEventListener('focus',prepareInputScroll);
  const inputMode=field=>field.dataset.voiceInput==='1'?(field.dataset.voiceEdited==='1'?'voice-edited':'voice'):field.dataset.tileInput==='1'?'tiles':'text';
  const trackInput=(field,button)=>field.addEventListener('input',e=>{
    if(e.isTrusted && field.dataset.tileInput==='1')delete field.dataset.tileInput;
    if(e.isTrusted && field.dataset.voiceInput==='1')field.dataset.voiceEdited='1';
    button.disabled=(field===ta && submitting)||!field.value.trim();
    if(!field.value.trim()){delete field.dataset.voiceInput;delete field.dataset.voiceEdited;}
  });
  trackInput(ta,send);
  send.onclick=async()=>{
    if(submitting)return;
    submitting=true;send.disabled=true;send.style.opacity='1';sendLabel.textContent='답 확인 중…';lockAnswer(true);
    // Lock the controls before awaiting microphone shutdown. Recognition can
    // still deliver its final result to the field during that shutdown.
    try{await stopDict();}catch(e){if(box.isConnected){submitting=false;lockAnswer(false);send.style.opacity='';sendLabel.textContent='내 답 확인하기';send.disabled=!ta.value.trim();toast('음성 입력을 멈추지 못했어요. 다시 확인해 주세요.');}return;}
    if(!box.isConnected)return;
    const response=ta.value.trim();if(!response){submitting=false;lockAnswer(false);send.style.opacity='';sendLabel.textContent='내 답 확인하기';send.disabled=true;ta.focus();return;}
    if(lesson.expression && response.toLowerCase().includes(lesson.expression.text.toLowerCase()))session.storyViewed=true;
    followupMode=null;review.hidden=false;review.replaceChildren(h('p',{class:'ctx'},'내 답'),h('p',{},response),h('p',{class:'ctx'},'다른 답도 괜찮아요. 이 대화는 답변의 뜻이나 정확도를 자동 판정하지 않아요.'));
    const wordPractice=typeof immersiveWordPractice==='function'?immersiveWordPractice(session,en,ko,(scene || linkedScene)?.keys):null;
    activeWordPractice=wordPractice;if(wordPractice)review.append(wordPractice);
    const dueReview=typeof immersiveDueReview==='function'?immersiveDueReview(session,en,ko):null;
    if(dueReview)review.append(dueReview);
    if(llm.engine){const more=h('button',{class:'ghost sm',type:'button'},'AI와 한마디 더'),result=h('div',{hidden:true});
      more.onclick=async()=>{more.disabled=true;result.hidden=false;result.textContent='다음 질문을 준비하고 있어요.';
        try{const r=await llmJSON(`Ask one brief, natural follow-up question for a CEFR ${session.unit.lvl} English learner. Return JSON {"reply":"...","reply_ko":"..."}.`,`Topic: ${lesson.goal}\nQuestion: ${en}\nLearner: ${response}`,120);
          if(!box.isConnected||review.hidden)return;if(!r||typeof r.reply!=='string'||!r.reply.trim())throw new Error('empty reply');
          const next=h('textarea',{rows:'2','aria-label':'AI 후속 질문에 답하기',placeholder:'한마디 더 답해요'}),nextMic=micFor(next),done=h('button',{class:'ghost',type:'button',disabled:true},'추가 답변 확인');
          trackInput(next,done);
          done.onclick=async()=>{await stopDict();if(!box.isConnected||!next.isConnected||review.hidden||!next.value.trim())return;followupMode=inputMode(next);next.disabled=true;nextMic.disabled=true;done.disabled=true;done.textContent='추가 답변 확인했어요';};
          result.replaceChildren(h('p',{class:'prompt-en'},r.reply),h('p',{class:'ctx'},typeof r.reply_ko==='string'?r.reply_ko:''),speakBtn(r.reply,'질문 듣기'),h('div',{class:'answer'},nextMic,next),done);
        }catch(e){if(box.isConnected&&!review.hidden){result.textContent='질문을 준비하지 못했어요. 그대로 계속할 수 있어요.';more.disabled=false;}}};
      review.append(more,result);
    }
    const offersIntent=step.turn===0 && lesson.branches;
    const needsIntent=offersIntent && !lesson.branchOptional;
    const nextButton=h('button',{class:'primary',type:'button',disabled:!!needsIntent && !session.storyIntent,onclick:()=>{
        if(dictSession && dictSession.field && review.contains(dictSession.field))killDict();
        conversationTranscript.set(session,[...(conversationTranscript.get(session)||[]),{question:en,answer:response}]);
        if(lesson.expression && (heard||shown) && en.toLowerCase().includes(lesson.expression.text.toLowerCase()))session.storyViewed=true;
        const listening={turn:step.turn,heard,shown,hinted,correct:false};if(partialHeard)listening.partialHeard=true;if(summaryHeard)listening.summaryHeard=true;if(sceneChoice!==null)listening.sceneChoice=sceneChoice;session.integrated.listen.push(listening);
        const spoken={turn:step.turn,mode:inputMode(ta)};if(session.storyUnit)spoken.stepIndex=session.i;if(tilesUsed)spoken.tilesUsed=true;session.integrated.speak.push(spoken);if(followupMode)session.integrated.speak.push({turn:'ai',mode:followupMode});
        if(session.storyUnit && !session.unifiedQuick && typeof recordUnifiedStoryTurn==='function')recordUnifiedStoryTurn(session,step,{heard,mode:spoken.mode,sourceVariant:replacement ? episodeChoice : 'original'});
        if(heard)track('listen');if(episodeLesson)track('abroad_scene');track('produce');track('conversation_turn');session.xp+=addXP(4);
        if(step.turn===lesson.turns.length-1 && !episodeLesson && !session.unifiedQuick){
          // Keep the historic ledger unchanged for new unified lessons. The
          // unified progress store is the source of truth for those sessions.
          if(!session.storyUnit){S.scenePractice=S.scenePractice||{};S.scenePractice[step.id]={at:Date.now(),modes:session.integrated.speak.map(x=>x.mode==='voice'?'음성 입력':x.mode==='voice-edited'?'음성·입력 함께 사용':x.mode==='tiles'?'조각으로 문장 구성':'직접 입력')};}
          if(lesson.expression){const list=Array.isArray(S.conversationReviews)?S.conversationReviews.filter(x=>x && typeof x.text==='string'):[];const previous=list.find(x=>x.text===lesson.expression.text && x.unit!==step.id && x.due<=Date.now());
            if(session.storyViewed)S.conversationReviews=[{text:lesson.expression.text,unit:step.id,due:Date.now()+DAY},...list.filter(x=>x.text!==lesson.expression.text)].slice(0,30);
            else if(previous)previous.due=Date.now()+DAY;}}
        hush();session.i++;rememberSession(session.i);save();renderStep();}},session.i===session.steps.length-1?'대화 마치기':'다음 대화');
    if(offersIntent){const choices=h('div',{class:'row',role:'group','aria-label':'대화 방향 선택'});
      const addChoice=(key,label)=>{const choice=h('button',{class:'ghost sm',type:'button','aria-pressed':String(session.storyIntent===key),onclick:()=>{session.storyIntent=key;choices.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));choice.setAttribute('aria-pressed','true');nextButton.disabled=false;}},label);choices.append(choice);};
      Object.entries(lesson.branches).forEach(([key,b])=>addChoice(key,b.label));
      addChoice('__other','다른 답으로 계속');
      review.append(h('p',{class:'ctx'},lesson.branchOptional?'원하면 이어질 대화의 방향을 골라요. 선택하지 않거나 다른 답을 고르면 답변을 해석하지 않은 기본 대본으로 이어져요.':'어떤 뜻으로 답했나요? 다른 답을 고르면 답변을 해석하지 않은 기본 대본으로 이어져요.'),choices);}
    let episodeChoices=null;
    if(episodeBranches && step.turn===0 && !session.unifiedQuick && session.steps.some(s=>s.episodeId===step.episodeId && s.turn>0)){
      const choices=h('div',{class:'row episode-branch-choices',role:'group','aria-label':'이어서 볼 주문 상황'});episodeChoices=choices;
      const selected=session.immersiveEpisodeChoices?.[step.episodeId] || 'original';
      episodeBranches.choices.forEach(option=>choices.append(h('button',{class:'ghost sm',type:'button','aria-pressed':String(selected===option.id),onclick:e=>{
        session.immersiveEpisodeChoices=session.immersiveEpisodeChoices||{};session.immersiveEpisodeChoices[step.episodeId]=option.id;
        choices.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button===e.currentTarget)));
      }},option.label)));
      review.append(h('p',{class:'ctx'},'이어서 볼 주문 상황을 선택할 수 있어요. 선택하지 않으면 아이스 아몬드 주문으로 이어져요. 답변을 자동으로 해석하지 않아요.'),choices);
    }
    send.hidden=true;actionBar(h('button',{class:'ghost',type:'button',onclick:()=>{
      // A follow-up microphone belongs to the review being hidden, not to the
      // main answer. Stop it before returning, but leave unrelated fields alone.
      if(dictSession && dictSession.field && review.contains(dictSession.field))killDict();
      if(offersIntent)session.storyIntent=null;review.hidden=true;submitting=false;lockAnswer(false);send.style.opacity='';sendLabel.textContent='내 답 확인하기';send.hidden=false;send.disabled=!ta.value.trim();$('#app').querySelectorAll('.actionbar').forEach(x=>x.remove());ta.focus();
    }},'다시 답하기'),nextButton);
    review.focus({preventScroll:true});
    review.scrollIntoView({block:'start',behavior:'auto'});
    if(episodeChoices)requestAnimationFrame(()=>{if(episodeChoices.isConnected&&!review.hidden)episodeChoices.scrollIntoView({block:'end',behavior:'auto'});});
  };
  const compose=h('div',{class:'conversation-compose'},h('div',{class:'answer'},mic,ta,again),send);
  const sceneContext=taskInfo && step.turn===0 && !unitStoryContext ? h('details',{class:'task-context'},h('summary',{},'장면을 더 알아보기 · 선택'),h('p',{class:'ctx'},taskInfo.context),h('p',{class:'ctx'},'장면 설명은 도움으로 기록하며 답의 정확도를 판정하지 않아요.')) : null;
  if(sceneContext)sceneContext.addEventListener('toggle',()=>{if(sceneContext.open)hinted=true;});
  const help=h('details',{class:'conversation-help'},h('summary',{},'도움 받기 · 선택'),
    sceneContext,sceneCheck,listeningParts,h('div',{class:'row conversation-support'},slow,reveal,translate,showHint),tileHelp,hint);
  box.append(h('div',{class:'conversation-controls'},shortListen,play),status);
  if(bridge)box.append(h('p',{class:'ctx'},'요약은 원래 대사의 일부만 쉬운 말로 들려줘요. 기기 음성을 사용할 수 있어요.'));
  box.append(transcript,translation,help,compose,inputHelp,review);
  const refreshWords=()=>{if(!review.hidden && activeWordPractice && activeWordPractice.isConnected && typeof activeWordPractice.refresh==='function')activeWordPractice.refresh();};
  document.addEventListener('immersivewordchanged',refreshWords);
  const cleanupWords=new MutationObserver(()=>{if(!box.isConnected){document.removeEventListener('immersivewordchanged',refreshWords);cleanupWords.disconnect();}});
  cleanupWords.observe(document.querySelector('#app'),{childList:true});
  if(!bridge)setTimeout(()=>{if(box.isConnected)run(1);},300);
}
