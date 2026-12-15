/* Reviewed reuse opportunities for the existing conversation lessons.
   A lesson is only eligible when the expression appears in its learner example;
   this is a retrieval invitation, never an automatic judgement of ability. */
'use strict';
const TASK_TRANSFER_DAY = 24 * 60 * 60 * 1000;
const TASK_TRANSFER_EXPRESSIONS = Object.freeze([
  {id:'a1-nice-to-meet-you',lvl:'A1',en:'Nice to meet you',ko:'만나서 반가워요',usage:'처음 만난 사람에게 인사할 때 써요.',units:['A1·스몰토크','A1·직장·면접'],cues:{'A1·스몰토크':'처음 만난 사람에게 반가움을 전해 보세요.','A1·직장·면접':'팀에 온 것을 환영하는 새 동료에게 반갑다고 답해 보세요.'}},
  {id:'a1-i-like-it',lvl:'A1',en:'I like it',ko:'마음에 들어요',usage:'상황이나 사물에 대한 좋은 느낌을 말할 때 써요.',units:['A1·스몰토크','A1·온라인·SNS'],cues:{'A1·스몰토크':'상대가 이곳이 마음에 드는지 묻습니다. 좋다고 답해 보세요.','A1·온라인·SNS':'친구가 보여 준 사진이 마음에 든다고 답해 보세요.'}},
  {id:'a2-see-you-there',lvl:'A2',en:'see you there',ko:'거기서 만나요',usage:'약속한 장소에서 만나기로 하고 헤어질 때 써요.',units:['A2·직장·면접','A2·전화·약속'],cues:{'A2·직장·면접':'동료와 회의 준비물을 확인한 뒤, 회의에서 보자고 말해 보세요.','A2·전화·약속':'친구와 만날 시간과 장소를 정한 뒤, 거기서 보자고 말해 보세요.'}},
  {id:'b1-id-like-to',lvl:'B1',en:"I'd like to",ko:'~하고 싶어요',usage:'원하는 일을 정중하게 말할 때 뒤에 동사를 이어 써요.',frame:true,units:['B1·여행','B1·쇼핑','B1·전화·약속'],cues:{'B1·여행':'호텔 직원에게 체크인하고 싶다고 말해 보세요.','B1·쇼핑':'직원에게 셔츠를 다른 크기로 교환하고 싶다고 말해 보세요.','B1·전화·약속':'안내 데스크에 예약을 변경하고 싶다고 말해 보세요.'}},
  {id:'b2-could-you-explain',lvl:'B2',en:'Could you explain',ko:'설명해 주시겠어요?',usage:'설명이 필요한 내용을 정중하게 물을 때 뒤에 이어 말해요.',frame:true,units:['B2·여행','B2·병원·약국'],cues:{'B2·여행':'연결편을 놓치면 어떻게 재예약할 수 있는지 설명을 부탁해 보세요.','B2·병원·약국':'약사에게 약을 언제 복용해야 하는지 설명을 부탁해 보세요.'}},
  {id:'c1-id-like-to-discuss',lvl:'C1',en:"I'd like to discuss",ko:'~을 논의하고 싶어요',usage:'논의하고 싶은 내용이나 선택지를 정중하게 이어 말해요.',frame:true,units:['C1·직장·면접','C1·쇼핑'],cues:{'C1·직장·면접':'제안된 출시 일정의 위험 요소를 논의하고 싶다고 말해 보세요.','C1·쇼핑':'직원에게 교환이나 환불 방안을 논의하고 싶다고 말해 보세요.'}},
  {id:'c1-im-concerned',lvl:'C1',en:"I'm concerned",ko:'걱정돼요 / 우려돼요',usage:'상황에 대한 우려를 말하고 이유나 내용을 이어 설명해요.',frame:true,units:['C1·직장·면접','C1·감정·의견'],cues:{'C1·직장·면접':'테스트 시간이 충분하지 않을까 걱정된다고 설명해 보세요.','C1·감정·의견':'결정하기 전에 더 많은 정보가 필요하다는 우려를 전해 보세요.'}},
  {id:'c1-would-there-be',lvl:'C1',en:'Would there be',ko:'~이 있을까요?',usage:'가능한 시간이나 비용처럼 궁금한 내용을 정중하게 이어 물어요.',frame:true,units:['C1·쇼핑','C1·전화·약속'],cues:{'C1·쇼핑':'추가 배송비가 있는지 정중하게 물어보세요.','C1·전화·약속':'오후 세 시 이후에 빈 예약 시간이 있는지 정중하게 물어보세요.'}}
]);

/* All public helpers below read their arguments, return new values and never
   change conversationReviews, learner answers or the passed records array. */
function taskTransferExpression(id){
  return TASK_TRANSFER_EXPRESSIONS.find(entry=>entry.id===id) || null;
}
function taskTransferTextMatches(text, phrase){
  if(typeof text!=='string' || typeof phrase!=='string' || !phrase.trim())return false;
  const normal = s=>s.toLocaleLowerCase('en-US').replace(/[\u2018\u2019]/g,"'");
  const needle=normal(phrase), haystack=normal(text);
  const word=c=>!!c && /[a-z0-9']/i.test(c);
  let at=haystack.indexOf(needle);
  while(at>=0){
    if(!word(haystack[at-1]) && !word(haystack[at+needle.length]))return true;
    at=haystack.indexOf(needle,at+1);
  }
  return false;
}
function taskTransferUnitEligible(entry, unitId){
  if(!entry || typeof unitId!=='string' || !entry.units.includes(unitId) || !unitId.startsWith(entry.lvl+'·') || !entry.cues || !entry.cues[unitId])return false;
  const lesson=typeof conversationFor==='function' && conversationFor(unitId);
  return !!lesson && Array.isArray(lesson.turns) && lesson.turns.some(turn=>Array.isArray(turn) && taskTransferTextMatches(turn[2],entry.en));
}
function taskTransferAvailable(unitId, visibleText){
  const sources=Array.isArray(visibleText)?visibleText:(typeof visibleText==='string'?[visibleText]:null);
  return TASK_TRANSFER_EXPRESSIONS.filter(entry=>taskTransferUnitEligible(entry,unitId)
    && entry.units.some(other=>other!==unitId && taskTransferUnitEligible(entry,other))
    && (!sources || sources.some(text=>taskTransferTextMatches(text,entry.en))));
}
function taskTransferSchedule(records, expressionId, sourceUnit, now){
  const list=Array.isArray(records)?records:[], entry=taskTransferExpression(expressionId);
  if(!Number.isFinite(now) || !entry || !taskTransferUnitEligible(entry,sourceUnit)
      || !entry.units.some(unit=>unit!==sourceUnit && taskTransferUnitEligible(entry,unit)))return {ok:false,reason:'unavailable',records:list};
  if(list.some(record=>record && record.id===expressionId && taskTransferUnitEligible(entry,record.sourceUnit)))return {ok:false,reason:'exists',records:list};
  return {ok:true,records:[...list,{id:entry.id,sourceUnit,due:now+TASK_TRANSFER_DAY,stage:0}]};
}
function taskTransferCandidates(records,targetUnit,now){
  if(!Array.isArray(records) || !Number.isFinite(now))return [];
  const result=[];
  records.forEach((record,index)=>{
    const entry=record && taskTransferExpression(record.id);
    if(!entry || !taskTransferUnitEligible(entry,record.sourceUnit) || !taskTransferUnitEligible(entry,targetUnit)
      || record.sourceUnit===targetUnit || !Number.isFinite(record.due) || record.due>now
      || !Number.isInteger(record.stage) || record.stage<0 || record.stage>2)return;
    result.push({index,record,expression:entry});
  });
  return result.sort((a,b)=>a.record.due-b.record.due || a.index-b.index);
}
function taskTransferNextCandidate(records,units,level,lastUnit,now){
  if(!Array.isArray(units) || typeof level!=='string')return null;
  for(const unit of units){
    if(!unit || unit.lvl!==level || unit.id===lastUnit)continue;
    const match=taskTransferCandidates(records,unit.id,now).find(item=>
      !Number.isFinite(item.record.lastOffered) || item.record.lastOffered>now || now-item.record.lastOffered>=TASK_TRANSFER_DAY);
    if(match)return {unit,match};
  }
  return null;
}
function taskTransferResolve(records,index,action,now,details){
  const list=Array.isArray(records)?records:[], record=list[index];
  if(!Number.isInteger(index)||index<0||!record||!Number.isFinite(now)||!['show','later'].includes(action))return {ok:false,records:list};
  const entry=taskTransferExpression(record.id);
  if(!entry||!taskTransferUnitEligible(entry,record.sourceUnit)||!Number.isInteger(record.stage)||record.stage<0||record.stage>2)return {ok:false,records:list};
  const next={...record};
  if(action==='later')next.due=now+TASK_TRANSFER_DAY;
  else {
    next.stage=Math.min(2,record.stage+1);
    next.due=now+(next.stage===1?3:7)*TASK_TRANSFER_DAY;
    next.lastReview={at:now,shown:true,typed:!!(details && details.typed),helpUsed:!!(details && details.helpUsed)};
  }
  const updated=list.slice();updated[index]=next;
  return {ok:true,records:updated};
}

/* UI adapters are deliberately separate from the data helpers. The input is
   temporary and its text is never copied into persistent state. */
function taskTransferSaveButtons(unitId,visibleText){
  const available=taskTransferAvailable(unitId,visibleText);
  if(!available.length)return null;
  const area=h('div',{class:'task-transfer-save'},h('p',{class:'ctx'},'이 표현을 다른 상황에서 다시 떠올려 볼 수 있어요.'));
  available.forEach(entry=>{
    const button=h('button',{class:'ghost sm',type:'button',onclick:()=>{
      const result=taskTransferSchedule(S.taskTransferReviews,entry.id,unitId,Date.now());
      if(result.ok){S.taskTransferReviews=result.records;save();button.disabled=true;button.textContent='다시 만나기로 했어요';toast('하루 뒤 다른 상황에서 다시 만날 수 있어요.');}
      else if(result.reason==='exists'){button.disabled=true;button.textContent='다시 만나기로 했어요';toast('이미 다시 만나기로 한 표현이에요.');}
      else toast('이 표현은 지금 다시 만날 수 없어요.');
    }},`다시 만나기 · ${entry.en}${entry.frame?'… (표현 틀)':''}`);
    area.append(button);
  });
  return area;
}
function taskTransferReviewPrompt(unitId){
  const now=Date.now(), match=taskTransferCandidates(S.taskTransferReviews,unitId,now)[0];
  if(!match)return null;
  /* An ignored, collapsed invitation should not repeatedly redirect every
     other session to the same topic. Explicitly chosen lessons remain open. */
  const records=S.taskTransferReviews.slice();
  records[match.index]={...match.record,lastOffered:now};
  S.taskTransferReviews=records;match.record=records[match.index];save();
  const entry=match.expression, answer=h('textarea',{rows:'2','aria-label':'지난 표현 떠올리기',placeholder:'기억나는 표현을 입력해요 · 선택'});
  const hintText=h('p',{class:'ctx',hidden:true},`뜻 · ${entry.ko} ${entry.usage}`), result=h('div',{role:'status',hidden:true});
  let helpUsed=false;
  const hint=h('button',{class:'ghost sm',type:'button',onclick:()=>{helpUsed=true;hintText.hidden=!hintText.hidden;hint.setAttribute('aria-expanded',String(!hintText.hidden));}},'언제 쓰는지 보기');
  hint.setAttribute('aria-expanded','false');
  const show=h('button',{class:'ghost sm',type:'button',onclick:()=>{
    /* Re-find the original record, because a separate choice may have changed
       the list since this panel was rendered. */
    const list=Array.isArray(S.taskTransferReviews)?S.taskTransferReviews:[];
    const index=list.indexOf(match.record);
    const done=taskTransferResolve(list,index,'show',Date.now(),{typed:!!answer.value.trim(),helpUsed});
    if(!done.ok){toast('다시 만날 표현을 찾지 못했어요.');return;}
    S.taskTransferReviews=done.records;save();result.hidden=false;
    const example=conversationFor(unitId).turns.find(turn=>taskTransferTextMatches(turn[2],entry.en))[2];
    result.replaceChildren(h('p',{class:'ctx'},entry.frame?'표현의 틀 · 뒤에 내용을 이어 말해요':'표현'),h('b',{},entry.en),
      h('p',{class:'ctx'},'이 상황에서 이렇게 말할 수 있어요.'),h('p',{class:'prompt-en'},example),
      h('p',{class:'ctx'},'뜻과 상황에 맞는지 직접 확인해요. 자동으로 정답이나 숙달을 판정하지 않아요.'));
    answer.value='';answer.disabled=true;show.disabled=true;later.disabled=true;
  }},'표현 확인하기');
  const later=h('button',{class:'ghost sm',type:'button',onclick:()=>{
    const list=Array.isArray(S.taskTransferReviews)?S.taskTransferReviews:[];
    const done=taskTransferResolve(list,list.indexOf(match.record),'later',Date.now());
    if(!done.ok){toast('다시 만날 표현을 찾지 못했어요.');return;}
    S.taskTransferReviews=done.records;save();panel.remove();
    const task=document.querySelector('.conversation-task');if(task)task.focus({preventScroll:true});
    toast('이 표현은 다음에 다시 만나요.');
  }},'다음에 하기');
  const panel=h('details',{class:'card-s correction-review task-transfer-review'},h('summary',{},'지난 표현 떠올리기 · 선택'),
    h('p',{class:'ctx'},'다른 상황에서 익힌 표현을 소리 내어 말하거나 적어 보고 스스로 확인해요. 입력은 선택이에요.'),
    h('p',{class:'ctx'},'이 화면에서는 음성을 녹음하지 않아요. 다른 자연스러운 표현도 괜찮아요.'),
    h('p',{},`이번 상황 · ${entry.cues[unitId]}`),answer,h('div',{class:'row'},hint,show,later),hintText,result);
  return panel;
}
