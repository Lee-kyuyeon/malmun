/* 선택적 C1 대화 확장. 고정된 새 질문에 자유롭게 응답하고 스스로
   확인하는 연습이다. 사용자의 답과 음성은 이 모듈이 저장하지 않는다. */
'use strict';
const TASK_CHALLENGES = Object.freeze({
  'C1·직장·면접': {
    context:'첫 출시의 범위를 줄이자는 이야기를 나눴다고 가정해요.',
    en:'What would you prioritize for the first release, and why?',
    ko:'첫 출시에 무엇을 우선하고 싶고, 그 이유는 무엇인가요?',
    conditions:['첫 출시에 포함할 항목을 하나 제안해요.','그 항목을 우선하는 이유를 설명해요.']
  },
  'C1·카페·식당': {
    context:'글루텐을 피한다고 말하고 생선 요리를 주문했다고 가정해요.',
    en:'What would you like me to check before we prepare it?',
    ko:'준비하기 전에 무엇을 확인해 드릴까요?',
    conditions:['레몬 드레싱에 글루텐이 들어 있는지 확인을 요청해요.','공유 조리 공간이나 기구를 사용하는지 물어봐요.']
  },
  'C1·스몰토크': {
    context:'토요일 오후에 만날 수 있다고 말했다고 가정해요.',
    en:'Great! Where shall we meet, and what time works for you?',
    ko:'좋아! 어디서 만나고, 몇 시가 괜찮아?',
    conditions:['만날 장소를 하나 제안해요.','토요일 오후의 구체적인 시간을 하나 제안해요.']
  },
  'C1·온라인·SNS': {
    context:'확인되지 않은 주장을 사실처럼 전하지 않기로 했다고 가정해요.',
    en:"A friend asks why we shouldn't share it yet. What would you say?",
    ko:'친구가 왜 아직 공유하면 안 되는지 물으면 뭐라고 할까?',
    conditions:['아직 원본 연구를 확인하지 못했다는 이유를 말해요.','확인을 위해 할 행동을 하나 제안해요.']
  },
  'C1·취미·여가': {
    context:'작품을 공유하는 것이 아직 익숙하지 않다고 말했다고 가정해요.',
    en:'What would make sharing your work feel easier?',
    ko:'작품을 공유하는 게 더 편해지려면 뭐가 도움이 될까?',
    conditions:['받고 싶은 피드백의 종류를 하나 말해요.','편하게 공유할 수 있는 대상이나 범위를 하나 제안해요.']
  },
  'C1·학교·공부': {
    context:'연구 주제의 범위를 조정하고 관련 자료를 요청했다고 가정해요.',
    en:'What would make a source useful for your project?',
    ko:'어떤 자료가 연구에 도움이 될까요?',
    conditions:['조사할 학습자 집단을 정해요.','자료를 고를 기준을 하나 설명해요.']
  },
  'C1·집·생활': {
    context:'공과금을 균등하게 나누기로 했고, 한 사람이 한 달 동안 집을 비운다고 가정해요.',
    en:'How should we handle a month when one of us is away?',
    ko:'한 사람이 집을 비우는 달에는 어떻게 하면 좋을까?',
    conditions:['그 달의 분담 방안을 하나 제안해요.','상대가 동의하는지 확인해요.']
  },
  'C1·여행': {
    context:'여행 일정에 맞는 장소를 추천받기로 했다고 가정해요.',
    en:'What would make a suggested route work well for you?',
    ko:'추천 코스가 잘 맞으려면 어떤 점이 중요할까요?',
    conditions:['걷기처럼 선호하는 이동 방식을 말해요.','그 방식을 고른 이유나 시간 조건을 하나 설명해요.']
  },
  'C1·감정·의견': {
    context:'비용과 일정 정보를 모아서 내일 다시 논의하기로 했다고 가정해요.',
    en:'When we meet tomorrow, what should we decide first?',
    ko:'내일 다시 이야기할 때 무엇부터 결정하면 좋을까?',
    conditions:['비용이나 일정처럼 먼저 논의할 항목을 골라요.','그 선택의 이유나 판단 기준을 하나 설명해요.']
  },
  'C1·쇼핑': {
    context:'추가 배송비 없이 교환받기로 했다고 가정해요.',
    en:'What else would you like us to confirm about the replacement?',
    ko:'교환에 관해 더 확인하고 싶은 점이 있으신가요?',
    conditions:['손상된 물건을 반송하는 방법을 확인해요.','교환품 배송을 추적하는 방법을 확인해요.']
  },
  'C1·전화·약속': {
    context:'세 시 반으로 예약을 변경하고 확인 메시지를 요청했다고 가정해요.',
    en:'Would you prefer a confirmation by email or text?',
    ko:'예약 확인은 이메일과 문자 중 어느 쪽으로 보내드릴까요?',
    conditions:['확인을 받을 방식을 하나 선택해요.','메시지에 예약 시간을 포함해 달라고 요청해요.']
  },
  'C1·병원·약국': {
    context:'증상 변화를 설명하고 추후 확인에 관해 듣기로 했다고 가정해요.',
    en:'What would you like me to clarify about follow-up?',
    ko:'추후 확인에 관해 어떤 점을 더 설명해 드릴까요?',
    conditions:['주의해 볼 증상이나 변화에 관해 질문해요.','언제 다시 연락해야 하는지 질문해요.']
  }
});

function taskChallengeFor(unitId){
  return typeof unitId==='string' && Object.prototype.hasOwnProperty.call(TASK_CHALLENGES,unitId)
    ? TASK_CHALLENGES[unitId] : null;
}

/* The caller may append this optional panel to a completed conversation recap. */
function taskChallengePanel(unitId){
  const challenge=taskChallengeFor(unitId);
  if(!challenge)return null;
  const prompt=h('p',{class:'prompt-en',id:'task-challenge-question',hidden:true},challenge.en);
  const translated=h('p',{class:'ctx',id:'task-challenge-meaning',hidden:true},challenge.ko);
  const status=h('p',{class:'ctx',role:'status'},'상대의 질문을 들어 보세요. 필요하면 글이나 뜻을 확인할 수 있어요.');
  const english=h('button',{class:'ghost sm',type:'button','aria-controls':'task-challenge-question','aria-expanded':'false'},'영어 질문 보기');
  english.onclick=()=>{prompt.hidden=!prompt.hidden;english.setAttribute('aria-expanded',String(!prompt.hidden));english.textContent=prompt.hidden?'영어 질문 보기':'영어 질문 접기';};
  const meaning=h('button',{class:'ghost sm',type:'button','aria-controls':'task-challenge-meaning','aria-expanded':'false'},'질문 뜻 보기');
  meaning.onclick=()=>{translated.hidden=!translated.hidden;meaning.setAttribute('aria-expanded',String(!translated.hidden));meaning.textContent=translated.hidden?'질문 뜻 보기':'질문 뜻 접기';};
  const answer=h('textarea',{rows:'3','aria-label':'이어서 답하기',placeholder:'말하거나 영어로 입력해요','data-ph':'말하거나 영어로 입력해요'});
  const mic=micFor(answer);
  const again=h('button',{class:'ghost sm',type:'button',hidden:true},'다시 말하기');
  again.onclick=()=>{if(caps.dict && !answer.disabled)mic.recordAgain();};
  answer._onSpoken=()=>{again.hidden=!caps.dict;};
  const result=h('div',{class:'card-s task-challenge-result',role:'region','aria-label':'내 답 스스로 확인',tabindex:'-1',hidden:true});
  const review=h('button',{class:'primary',type:'button',disabled:true},'내 답 확인하기');
  const retry=h('button',{class:'ghost sm',type:'button',hidden:true},'답변 다시 고치기');
  let revision=0;
  answer.addEventListener('input',()=>{
    if(!result.hidden){result.hidden=true;retry.hidden=true;review.hidden=false;}
    review.disabled=!answer.value.trim();
  });
  retry.onclick=()=>{result.hidden=true;retry.hidden=true;review.hidden=false;review.disabled=!answer.value.trim();answer.focus();answer.scrollIntoView({block:'center',behavior:'auto'});};
  review.onclick=async()=>{
    const current=revision;
    review.disabled=true;
    try{await stopDict();}catch(e){}
    if(current!==revision || !panel.isConnected || !panel.open)return;
    const text=answer.value.trim();
    if(!text){review.disabled=true;return;}
    result.hidden=false;
    result.replaceChildren(h('p',{class:'ctx'},'내 답'),h('p',{},text),
      h('p',{class:'ctx'},'두 조건과 상황에 맞는지 스스로 확인해요. 답의 뜻이나 정확도는 자동으로 판정하지 않아요.'));
    review.hidden=true;retry.hidden=false;
    result.focus({preventScroll:true});result.scrollIntoView({block:'nearest',behavior:'auto'});
  };
  const listen=speakBtn(challenge.en,'상대의 질문 듣기');
  const play=listen.onclick;
  listen.onclick=async()=>{
    const current=revision;let ok=false;
    try{ok=await play();}catch(e){}
    if(current!==revision || !panel.isConnected || !panel.open)return;
    if(ok)status.textContent='질문을 들은 뒤 내 말로 답해 보세요.';
    else{prompt.hidden=false;english.setAttribute('aria-expanded','true');english.textContent='영어 질문 접기';status.textContent='소리를 재생하지 못했어요. 영어 질문이나 뜻을 보고 이어갈 수 있어요.';}
  };
  const conditions=h('ul',{class:'task-challenge-conditions'},...challenge.conditions.map(text=>h('li',{},text)));
  const panel=h('details',{class:'card-s task-challenge'},
    h('summary',{},'대화 이어서 연습하기 · 선택'),
    h('p',{class:'ctx'},challenge.context),
    h('p',{class:'ctx'},'이어지는 질문에 두 가지 내용을 담아 답해 보세요. 직접 답하기 어렵다면 영어 질문이나 뜻을 확인해도 좋아요.'),
    conditions,listen,status,h('div',{class:'row'},english,meaning),prompt,translated,
    h('div',{class:'answer'},mic,answer),again,
    h('p',{class:'ctx'},'음성은 브라우저의 인식 서비스를 거쳐 제공자에 따라 외부로 전송될 수 있어요. 인식한 내용이 다르면 고치거나 다시 말해요. 입력한 답은 말하기 완료로 기록하지 않아요.'),
    h('p',{class:'ctx'},'답변은 저장되지 않으며 닫거나 화면을 나가면 사라져요.'),review,result,retry);
  panel.addEventListener('toggle',()=>{
    if(panel.open)return;
    revision++;
    if(dictSession && dictSession.field===answer)killDict();
    if(listen.getAttribute('aria-pressed')==='true')hush();
    answer.value='';delete answer.dataset.voiceInput;delete answer.dataset.voiceEdited;delete answer.dataset.speechMs;
    review.disabled=true;review.hidden=false;retry.hidden=true;again.hidden=true;result.hidden=true;result.replaceChildren();
    prompt.hidden=true;translated.hidden=true;english.setAttribute('aria-expanded','false');meaning.setAttribute('aria-expanded','false');english.textContent='영어 질문 보기';meaning.textContent='질문 뜻 보기';
    status.textContent='상대의 질문을 들어 보세요. 필요하면 글이나 뜻을 확인할 수 있어요.';
  });
  return panel;
}
