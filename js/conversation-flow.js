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
  const last=S.rotation && S.rotation[myLevel()];
  const candidate=conversationReviewCandidate(curriculum);
  if(candidate) return candidate.unit;
  return units[(units.findIndex(u=>u.id===last)+1)%units.length];
}
function buildConversationSession(){
  const curriculum=buildCurriculum(), chosen=S.focusUnit && curriculum.units.find(u=>u.id===S.focusUnit);
  if(chosen && !conversationFor(chosen.id)) return buildIntegratedSession();
  const unit=chosen || conversationNextUnit(curriculum);
  if(!unit) return buildIntegratedSession();
  S.focusUnit=null;
  const lesson=conversationFor(unit.id);
  return {steps:lesson.turns.map((_,turn)=>({type:'conversation',id:unit.id,turn})),i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false,
    rotationUnit:chosen?null:unit.id,unit:{id:unit.id,complete:unit.complete,lvl:unit.lvl},story:true,storyViewed:false,
    integrated:{unit:unit.id,goal:lesson.goal,listen:[],words:[],speak:[]}};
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
  const lesson=conversationFor(step.id), branch=lesson && lesson.branches && lesson.branches[session.storyIntent], turn=lesson && ((step.turn>0 && branch && branch.turns && branch.turns[step.turn-1]) || lesson.turns[step.turn]);
  if(!turn){session.i++;rememberSession(session.i);return renderStep();}
  const [en,ko,answer,answerKo]=turn;
  const hasExpression=!!(lesson.expression && (answer.toLowerCase().includes(lesson.expression.text.toLowerCase()) || en.toLowerCase().includes(lesson.expression.text.toLowerCase())));
  box.append(h('div',{class:'step-purpose'},h('span',{},lesson.goal),h('b',{},`대화 ${step.turn+1}/${lesson.turns.length}`),h('small',{},'상대의 말을 듣고 나답게 답해요.')));
  if(step.turn===0){const review=correctionReviewPrompt(session.unit);if(review)box.append(review);}
  if(step.turn===0)box.append(h('p',{class:'ctx'},'준비된 연습 대화예요. 답변의 뜻은 자동으로 판정하지 않아요.'));
  const previousTurns=conversationTranscript.get(session)||[];
  if(previousTurns.length)box.append(h('details',{class:'card-s'},h('summary',{},'앞의 대화 보기'),...previousTurns.map(t=>h('div',{},h('p',{class:'ctx'},'상대'),h('p',{},t.question),h('p',{class:'ctx'},'나'),h('p',{},t.answer)))));
  header(box,'상대의 말을 들어요','think');
  let heard=false,shown=false,hinted=false,busy=false,inputScrollRevision=0;
  const status=h('p',{class:'ctx',role:'status'},'상대의 말을 들어 보세요.'), transcript=h('div',{id:'conversation-transcript',hidden:true});
  transcript.append(tapText(en,{en,ko}));
  const translation=h('p',{id:'conversation-translation',class:'ctx',hidden:true},ko);
  const play=h('button',{class:'speak',type:'button'},'상대의 말 듣기');
  const slow=h('button',{class:'ghost sm',type:'button'},'천천히 듣기');
  const run=async rate=>{if(busy)return;busy=true;play.disabled=slow.disabled=true;
    let ok=false;try{ok=await say(en,rate,play);}catch(e){}
    if(!box.isConnected)return;busy=false;play.disabled=slow.disabled=false;heard=heard||!!ok;
    if(!ok){shown=true;transcript.hidden=false;reveal.textContent='영어 접기';reveal.setAttribute('aria-expanded','true');
      if(document.activeElement===ta&&hint.hidden){const revision=inputScrollRevision;requestAnimationFrame(()=>{if(revision===inputScrollRevision&&box.isConnected&&hint.hidden&&document.activeElement===ta)ta.scrollIntoView({block:'center',behavior:'auto'});});}}
    status.textContent=ok?'들은 내용에 답해 보세요.':'소리를 재생하지 못했어요. 아래 영어 대본을 보고 이어갈 수 있어요.';
  };
  play.onclick=()=>run(1);slow.onclick=()=>{hinted=true;run(.75);};
  const reveal=h('button',{class:'ghost sm',type:'button','aria-controls':'conversation-transcript','aria-expanded':'false',onclick:()=>{shown=true;transcript.hidden=!transcript.hidden;reveal.setAttribute('aria-expanded',String(!transcript.hidden));reveal.textContent=transcript.hidden?'영어 보기':'영어 접기';}},'영어 보기');
  const translate=h('button',{class:'ghost sm',type:'button','aria-controls':'conversation-translation','aria-expanded':'false',onclick:()=>{hinted=true;translation.hidden=!translation.hidden;translate.setAttribute('aria-expanded',String(!translation.hidden));translate.textContent=translation.hidden?'뜻 보기':'뜻 접기';}},'뜻 보기');
  const hint=h('div',{id:'conversation-example',class:'card-s',hidden:true},h('p',{class:'ctx'},'이렇게 말할 수 있어요. 그대로 연습하거나 내 상황에 맞게 바꿔 보세요.'),tapText(answer,{en:answer,ko:answerKo}),h('p',{class:'ctx'},answerKo),speakBtn(answer,'예시 듣기'));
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
  hint.append(h('button',{class:'ghost sm',type:'button',onclick:()=>{if(document.activeElement===ta)prepareInputScroll();else ta.focus();ta.scrollIntoView({block:'center',behavior:'auto'});}},'답변하러 돌아가기'));
  again.hidden=true;again.onclick=()=>{if(caps.dict&&!rec)mic.recordAgain();};ta._onSpoken=()=>{again.hidden=!caps.dict;};
  const send=h('button',{class:'primary',type:'button',disabled:true},'내 답 확인하기'),review=h('div',{class:'card-s conversation-review',hidden:true,tabindex:'-1',role:'region','aria-label':'내 답 확인 결과'}); let followupMode=null;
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
  const inputMode=field=>field.dataset.voiceInput==='1'?(field.dataset.voiceEdited==='1'?'voice-edited':'voice'):'text';
  const trackInput=(field,button)=>field.addEventListener('input',e=>{
    if(e.isTrusted && field.dataset.voiceInput==='1')field.dataset.voiceEdited='1';
    button.disabled=!field.value.trim();
    if(!field.value.trim()){delete field.dataset.voiceInput;delete field.dataset.voiceEdited;}
  });
  trackInput(ta,send);
  send.onclick=async()=>{send.disabled=true;await stopDict();if(!box.isConnected)return;const response=ta.value.trim();if(!response){send.disabled=false;return;}
    if(lesson.expression && response.toLowerCase().includes(lesson.expression.text.toLowerCase()))session.storyViewed=true;
    followupMode=null;review.hidden=false;review.replaceChildren(h('p',{class:'ctx'},'내 답'),h('p',{},response),h('p',{class:'ctx'},'다른 답도 괜찮아요. 이 대화는 답변의 뜻이나 정확도를 자동 판정하지 않아요.'));
    if(llm.engine){const more=h('button',{class:'ghost sm',type:'button'},'AI와 한마디 더'),result=h('div',{hidden:true});
      more.onclick=async()=>{more.disabled=true;result.hidden=false;result.textContent='다음 질문을 준비하고 있어요.';
        try{const r=await llmJSON(`Ask one brief, natural follow-up question for a CEFR ${session.unit.lvl} English learner. Return JSON {"reply":"...","reply_ko":"..."}.`,`Topic: ${lesson.goal}\nQuestion: ${en}\nLearner: ${response}`,120);
          if(!box.isConnected||review.hidden)return;if(!r||typeof r.reply!=='string'||!r.reply.trim())throw new Error('empty reply');
          const next=h('textarea',{rows:'2','aria-label':'AI 후속 질문에 답하기',placeholder:'한마디 더 답해요'}),nextMic=micFor(next),done=h('button',{class:'ghost',type:'button',disabled:true},'추가 답변 확인');
          trackInput(next,done);
          done.onclick=async()=>{await stopDict();if(!box.isConnected||!next.value.trim())return;followupMode=inputMode(next);next.disabled=true;nextMic.disabled=true;done.disabled=true;done.textContent='추가 답변 확인했어요';};
          result.replaceChildren(h('p',{class:'prompt-en'},r.reply),h('p',{class:'ctx'},typeof r.reply_ko==='string'?r.reply_ko:''),speakBtn(r.reply,'질문 듣기'),h('div',{class:'answer'},nextMic,next),done);
        }catch(e){if(box.isConnected&&!review.hidden){result.textContent='질문을 준비하지 못했어요. 그대로 계속할 수 있어요.';more.disabled=false;}}};
      review.append(more,result);
    }
    const needsIntent=step.turn===0 && lesson.branches;
    const nextButton=h('button',{class:'primary',type:'button',disabled:!!needsIntent && !session.storyIntent,onclick:()=>{
        conversationTranscript.set(session,[...(conversationTranscript.get(session)||[]),{question:en,answer:response}]);
        if(lesson.expression && (heard||shown) && en.toLowerCase().includes(lesson.expression.text.toLowerCase()))session.storyViewed=true;
        session.integrated.listen.push({turn:step.turn,heard,shown,hinted,correct:false});
        session.integrated.speak.push({turn:step.turn,mode:inputMode(ta)});if(followupMode)session.integrated.speak.push({turn:'ai',mode:followupMode});
        if(heard)track('listen');track('produce');track('conversation_turn');session.xp+=addXP(4);
        if(step.turn===lesson.turns.length-1){S.scenePractice=S.scenePractice||{};S.scenePractice[step.id]={at:Date.now(),modes:session.integrated.speak.map(x=>x.mode==='voice'?'음성 입력':x.mode==='voice-edited'?'음성·입력 함께 사용':'직접 입력')};
          if(lesson.expression){const list=Array.isArray(S.conversationReviews)?S.conversationReviews.filter(x=>x && typeof x.text==='string'):[];const previous=list.find(x=>x.text===lesson.expression.text && x.unit!==step.id && x.due<=Date.now());
            if(session.storyViewed)S.conversationReviews=[{text:lesson.expression.text,unit:step.id,due:Date.now()+DAY},...list.filter(x=>x.text!==lesson.expression.text)].slice(0,30);
            else if(previous)previous.due=Date.now()+DAY;}}
        hush();session.i++;rememberSession(session.i);save();renderStep();}},step.turn===lesson.turns.length-1?'대화 마치기':'다음 대화');
    if(needsIntent){const choices=h('div',{class:'row',role:'group','aria-label':'대화 방향 선택'});
      Object.entries(lesson.branches).forEach(([key,b])=>{const choice=h('button',{class:'ghost sm',type:'button','aria-pressed':String(session.storyIntent===key),onclick:()=>{session.storyIntent=key;choices.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));choice.setAttribute('aria-pressed','true');nextButton.disabled=false;}},b.label);choices.append(choice);});
      review.append(h('p',{class:'ctx'},'어떤 뜻으로 답했나요? 선택한 방향으로 대화가 이어져요.'),choices);}
    send.hidden=true;actionBar(h('button',{class:'ghost',type:'button',onclick:()=>{if(needsIntent)session.storyIntent=null;review.hidden=true;send.hidden=false;send.disabled=false;$('#app').querySelectorAll('.actionbar').forEach(x=>x.remove());ta.focus();}},'다시 답하기'),nextButton);
    review.focus({preventScroll:true});
    review.scrollIntoView({block:'start',behavior:'auto'});
  };
  const compose=h('div',{class:'conversation-compose'},h('div',{class:'answer'},mic,ta,again),send);
  const help=h('details',{class:'conversation-help'},h('summary',{},'도움 받기 · 선택'),
    h('div',{class:'row conversation-support'},slow,reveal,translate,showHint),hint);
  box.append(h('div',{class:'conversation-controls'},play),status,transcript,translation,help,compose,inputHelp,review);
  setTimeout(()=>{if(box.isConnected)run(1);},300);
}
