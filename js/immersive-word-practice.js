/* 간단한 문맥 어휘 회상. 학습자가 보고한 느낌만 기록하고 입력한 답은
   저장하거나 자동으로 정오 판정하지 않는다. */
"use strict";
function immersiveWordPractice(current,en,ko,keys){
  if(!current || typeof current!=="object")return null;
  const practiced=()=>new Set(Array.isArray(current.immersivePracticed)?current.immersivePracticed:[]);
  const meaningOk=e=>!!(e && typeof e.w==="string" && e.w.trim() && typeof e.ko==="string" && e.ko.trim());
  function candidates(){
    const done=practiced();
    const count=Array.isArray(current.immersiveWords)?current.immersiveWords.length:0;
    const all=typeof immersiveWordsForSession==="function"?immersiveWordsForSession(current,Math.max(3,count)):[];
    const picked=(Array.isArray(all)?all:[]).filter(meaningOk).filter(e=>!done.has(e.w)).reverse().slice(0,3);
    if(picked.length)return {entries:picked,selected:true};
    // Scene-authored keys take precedence only if they occur in the current
    // utterance and their meaning is already in the offline dictionary.
    const normalize=value=>String(value||"").toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' -]+/g," ").replace(/\s+/g," ").trim();
    const utterance=" "+normalize(en)+" ";
    for(const key of Array.isArray(keys)?keys:[]){
      const phrase=normalize(key);
      if(!phrase || !utterance.includes(" "+phrase+" "))continue;
      const e=(typeof wordEntry==="function" && wordEntry(phrase)) || (typeof lookupTok==="function" && !phrase.includes(" ")?lookupTok(phrase):null);
      if(meaningOk(e) && !done.has(e.w))return {entries:[e],selected:false};
    }
    const tokens=typeof toks==="function"?toks(String(en||"")):[];
    const entry=tokens.map(t=>typeof lookupTok==="function"?lookupTok(t):null).find(e=>meaningOk(e) && !done.has(e.w));
    return {entries:entry?[entry]:[],selected:false};
  }
  const area=h("section",{class:"immersive-word-review","aria-label":"이 장면의 단어 떠올리기"});
  const intro=h("p",{class:"ctx"}),list=h("div",{}),cache=new Map();
  let lastKeys="";
  const persist=()=>{
    // Update only the matching existing checkpoint. A different unfinished
    // lesson must never be replaced, and the learner's draft stays in DOM.
    const pending=S.pendingSession, step=Array.isArray(current.steps)?current.steps[current.i]:null;
    const saved=pending && Array.isArray(pending.steps)?pending.steps[pending.i]:null;
    if(typeof session!=="undefined" && current===session && current.resumable!==false && pending && step && saved && pending.i===current.i && step.id===saved.id && step.type===saved.type && step.turn===saved.turn){
      pending.immersivePracticed=[...(current.immersivePracticed||[])];
      if(pending.integrated && current.integrated)pending.integrated.words=[...(current.integrated.words||[])];
    }
    save();
  };
  function card(initialEntry,selected){
    let entry=initialEntry,revealed=false,reported=false;
    // The shared function-word list omits the base form "do", though it can
    // serve as an auxiliary just like "does" and "did".
    const isFunctionWord=w=>{const term=String(w||"").trim().toLowerCase();return term==="do" || (typeof FUNC_WORDS!=="undefined" && FUNC_WORDS.has(term));};
    const name=h("b",{},entry.w);
    const prompt=h("p",{class:"ctx"},"이 표현의 뜻이 떠오르나요? 적거나 마음속으로 떠올려요.");
    const guess=h("textarea",{rows:"2","aria-label":`${entry.w}의 뜻 떠올리기`,placeholder:"뜻을 적어요 (선택)"});
    const reveal=h("button",{class:"ghost sm",type:"button","aria-expanded":"false"},"뜻 확인");
    const result=h("div",{hidden:true,role:"region","aria-label":`${entry.w} 뜻 확인`});
    const meaning=h("p",{},entry.ko);
    const status=h("p",{class:"ctx",role:"status"});
    const hard=h("button",{class:"ghost sm",type:"button"},"어려웠어요");
    const remembered=h("button",{class:"ghost sm",type:"button"},"기억났어요");
    const choices=h("div",{class:"row"},hard,remembered);
    const examples=S.words && S.words[entry.w] && S.words[entry.w].contexts;
    const example=selected && Array.isArray(examples) && examples.length?examples[examples.length-1]:null;
    const context=example && example.en?example:{en:String(en||""),ko:String(ko||"")};
    const explanation=h("p",{class:"ctx"},selected?"이번 확인의 느낌만 기록해요. 복습 일정과 학습 단계는 바뀌지 않아요.":"이번 장면의 핵심 표현이에요. 뜻을 확인한 느낌만 남겨요.");
    const meaningLabel=h("p",{class:"ctx"},selected?"저장된 뜻 · 문맥에 따라 달라질 수 있어요.":"사전에 등록된 뜻 · 문맥에 따라 달라질 수 있어요.");
    const functionNote=h("p",{class:"ctx"},"이 문장에서는 문법 역할을 할 수 있어 사전 뜻을 그대로 대입할 수 없어요.");
    functionNote.hidden=!isFunctionWord(entry.w);
    const wrap=h("div",{class:"card-s immersive-word-card","data-practice-word":entry.w},name,prompt,guess,reveal,result);
    result.append(meaningLabel,meaning,functionNote,
      context.en?h("p",{class:"ctx"},context.en):"",context.ko?h("p",{class:"ctx"},context.ko):"",
      h("p",{class:"ctx"},"스스로 확인해요. 입력한 답의 정오를 자동으로 판정하지 않아요."),
      explanation,choices,status);
    reveal.onclick=()=>{revealed=true;result.hidden=false;reveal.setAttribute("aria-expanded","true");reveal.disabled=true;guess.disabled=true;
      // The sticky action bar otherwise covers the newly revealed controls.
      // Respect reduced-motion settings by making this a direct reposition.
      requestAnimationFrame(()=>choices.scrollIntoView({block:"end",behavior:"auto"}));
    };
    function report(value){
      if(!revealed || reported || !meaningOk(entry))return;
      reported=true;hard.disabled=true;remembered.disabled=true;
      if(practiced().has(entry.w)){status.textContent="이번 학습에서 이미 확인한 표현이에요.";return;}
      current.immersivePracticed=Array.isArray(current.immersivePracticed)?current.immersivePracticed:[];
      if(!current.immersivePracticed.includes(entry.w))current.immersivePracticed.push(entry.w);
      if(current.integrated){
        current.integrated.words=Array.isArray(current.integrated.words)?current.integrated.words:[];
        current.integrated.words.push({word:entry.w,shown:true,recalled:false,selfReport:value});
      }
      status.textContent="느낌을 기록했어요. 이 확인으로 복습 일정과 학습 단계는 변경하지 않았어요.";
      persist();
    }
    hard.onclick=()=>report("hard");remembered.onclick=()=>report("remembered");
    return {node:wrap,update(next,isSelected){entry=next;name.textContent=next.w;meaning.textContent=next.ko;functionNote.hidden=!isFunctionWord(next.w);meaningLabel.textContent=isSelected?"저장된 뜻 · 문맥에 따라 달라질 수 있어요.":"사전에 등록된 뜻 · 문맥에 따라 달라질 수 있어요.";explanation.textContent=isSelected?"이번 확인의 느낌만 기록해요. 복습 일정과 학습 단계는 바뀌지 않아요.":"이번 장면의 핵심 표현이에요. 뜻을 확인한 느낌만 남겨요.";}};
  }
  area.refresh=()=>{
    const next=candidates();
    intro.textContent=next.selected?"방금 담은 표현을 이 장면에서 다시 떠올려요.":"이 장면의 핵심 표현을 잠깐 떠올려요.";
    const ids=next.entries.map(e=>e.w), key=ids.join("\u0000")+"|"+next.selected;
    const nodes=next.entries.map(entry=>{
      let item=cache.get(entry.w);
      if(!item){item=card(entry,next.selected);cache.set(entry.w,item);}else item.update(entry,next.selected);
      return item.node;
    });
    if(key!==lastKeys){list.replaceChildren(...nodes);lastKeys=key;}
    area.hidden=!nodes.length;
  };
  area.append(intro,list);area.refresh();return area;
}
