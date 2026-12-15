/* Optional retrieval of one due, saved expression that actually occurs in the
   current scene. A revealed answer is never treated as correct or mastered. */
"use strict";
function immersiveDueReview(current,en,ko){
  if(!current || typeof current!=="object" || typeof en!=="string" || !S.words || !S.cards)return null;
  const done=new Set(Array.isArray(current.immersiveDueDone)?current.immersiveDueDone:[]);
  const normalized=s=>String(s||"").toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();
  const now=Date.now();
  const match=(source,forms)=>{
    if(!source || typeof source.en!=="string" || !source.en.trim())return null;
    if(!forms.length)return null;
    const alternatives=forms.map(form=>form.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/ /g,"\\s+").replace(/'/g,"['’]")).join('|');
    const re=new RegExp("(^|[^A-Za-z0-9'])((?:"+alternatives+"))(?=$|[^A-Za-z0-9'])","gi"), seen=new Set();
    const masked=source.en.replace(re,(_,lead,found)=>{seen.add(normalized(found));return lead+"_____ ";}).replace(/\s+([.,!?])/g,"$1");
    // Different inflected forms cannot be inferred from one input. Skip that
    // context rather than leak another form or grade an ambiguous single blank.
    if(seen.size!==1 || masked===source.en)return null;
    const remaining=" "+normalized(masked)+" ";
    if(forms.some(form=>remaining.includes(" "+form+" ")))return null;
    return {form:[...seen][0],masked,ko:typeof source.ko==='string'?source.ko:''};
  };
  const candidates=Object.keys(S.words).map(w=>{
    const entry=wordEntry(w), card=S.cards["w:"+w];
    const word=S.words[w] || {};
    const alreadySelected=Array.isArray(current.immersiveWords) && current.immersiveWords.includes(w);
    const fresh=!card && Number.isFinite(word.added) && Number.isFinite(current.started) && word.added<current.started && !alreadySelected;
    if(!entry || !entry.ko || !entry.ko.trim() || (!fresh && (!card || !Number.isFinite(card.due) || card.due>now)) || done.has(w) || w==='do' || (typeof FUNC_WORDS!=='undefined' && FUNC_WORDS.has(w)))return null;
    const forms=[w,...(Array.isArray(entry.forms)?entry.forms:[])].map(normalized).filter(f=>f && (f.includes(' ') || typeof unambiguousFormFor!=='function' || unambiguousFormFor(f,w))).sort((a,b)=>b.length-a.length);
    const currentMatch=match({en,ko},forms);
    const sources=[...(Array.isArray(word.contexts)?word.contexts.slice().reverse():[]),word.src];
    const earlierMatch=!currentMatch && sources.map(source=>match(source,forms)).find(Boolean);
    const selected=currentMatch || earlierMatch;
    return selected?{w,entry,card,fresh,when:fresh?word.added:card.due,...selected,earlier:!currentMatch}:null;
  }).filter(Boolean).sort((a,b)=>Number(a.earlier)-Number(b.earlier) || Number(a.fresh)-Number(b.fresh) || a.when-b.when || a.w.localeCompare(b.w));
  if(!candidates.length)return null;
  const chosen=candidates[0], root=h("details",{class:"card-s immersive-due-review"},h("summary",{},chosen.earlier?"이전 장면에서 저장한 표현 · 선택":"이 장면에서 지난 표현 떠올리기 · 선택"));
  const input=h("input",{type:"text",autocomplete:"off",autocapitalize:"off","aria-label":"지난 표현 영어로 떠올리기",placeholder:"빈칸에 들어갈 표현",style:"min-height:44px;width:100%;font-size:16px;box-sizing:border-box"});
  const result=h("p",{class:"ctx",role:"status"});
  const check=h("button",{class:"ghost sm",type:"button"},"내 답 확인");
  const reveal=h("button",{class:"ghost sm",type:"button"},"표현 보기");
  let completed=false;
  function persist(outcome){
    if(completed)return;completed=true;check.disabled=true;reveal.disabled=true;input.disabled=true;
    current.immersiveDueDone=Array.isArray(current.immersiveDueDone)?current.immersiveDueDone:[];
    if(!current.immersiveDueDone.includes(chosen.w))current.immersiveDueDone.push(chosen.w);
    if(current.integrated){current.integrated.words=Array.isArray(current.integrated.words)?current.integrated.words:[];current.integrated.words.push({word:chosen.w,shown:outcome!=="recalled",recalled:outcome==="recalled",kind:"due"});}
    const p=S.pendingSession, step=current.steps&&current.steps[current.i], saved=p&&p.steps&&p.steps[p.i];
    if(typeof session!=="undefined" && session===current && current.resumable!==false && step && saved && current.i===p.i && step.id===saved.id && step.type===saved.type && step.turn===saved.turn){
      p.immersiveDueDone=[...current.immersiveDueDone];
      if(p.integrated && current.integrated)p.integrated.words=[...current.integrated.words];
    }
    save();
  }
  check.onclick=()=>{
    if(completed)return;
    const attempt=normalized(input.value);
    if(!attempt){result.textContent="빈칸을 채우거나 표현 보기를 선택해요.";return;}
    if(attempt!==chosen.form){result.textContent="이 문장의 표현과 달라요. 다시 시도하거나 표현을 볼 수 있어요. 다른 자연스러운 표현일 수도 있어요.";return;}
    // Only exact, independently entered scene form updates the existing due
    // schedule. Do not advance the ladder or record the learner's raw input.
    const card=S.cards["w:"+chosen.w];
    const canReview=hasWord(chosen.w) && card && Number.isFinite(card.due) && card.due<=Date.now();
    const canStart=hasWord(chosen.w) && !card && chosen.fresh && typeof wordNewLeft==='function' && wordNewLeft()>0;
    const canSchedule=(canReview || canStart) && typeof schedule==="function";
    if(canSchedule){if(canStart)S.wordNew.n++;schedule("w:"+chosen.w,3);}
    result.textContent=canSchedule?"이 문장의 표현을 떠올렸어요. 복습 일정을 조정했어요.":chosen.fresh && !card?"이 문장의 표현을 떠올렸어요. 오늘 새 단어 분량을 채워 복습 일정은 아직 만들지 않았어요.":"이 문장의 표현을 떠올렸어요. 복습 일정은 변경하지 않았어요.";persist("recalled");
  };
  reveal.onclick=()=>{if(completed)return;result.textContent="이 문장의 표현: "+chosen.form+" · 뜻을 본 확인은 정답이나 숙달로 기록하지 않아요. 복습 일정은 그대로예요.";persist("shown");};
  const controls=h("div",{class:"row",style:"scroll-margin-bottom:190px"},check,reveal);
  root.addEventListener('toggle',()=>{if(root.open)requestAnimationFrame(()=>{if(root.isConnected && root.open)controls.scrollIntoView({block:'end',behavior:'auto'});});});
  root.append(h("p",{class:"ctx"},chosen.earlier?"이전 장면에서 저장한 표현이에요. 그때의 문장에서 빈칸을 떠올려 보세요.":"이전에 저장하고 다시 볼 때가 된 표현이에요. 빈칸을 먼저 떠올려 보세요."),h("p",{class:"prompt-en"},chosen.masked),chosen.ko?h("p",{class:"ctx"},chosen.ko):"",h("p",{class:"ctx"},"저장된 뜻 · "+chosen.entry.ko),input,controls,result);
  return root;
}
