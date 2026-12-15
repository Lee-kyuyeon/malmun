/* 선택적으로 예문 조각을 조합하는 발판. 예문 일치는 의미 평가나
   말하기 완료가 아니며, 입력란 변경은 학습자가 따로 선택해야 한다. */
"use strict";
let immersiveTileSequence = 0;
function immersiveTiles(answer, onUse){
  const words = typeof answer === "string" ? (answer.trim().match(/\S+/g) || []) : [];
  if (!words.length) return null;
  const id = "immersive-tile-help-" + (++immersiveTileSequence);
  const items = words.map((text,index)=>({index,text}));
  // Shuffle once per helper, not on every selection. Equal words retain
  // separate identifiers so repeated words can both be selected and removed.
  const shuffled = items.slice();
  for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
  if(shuffled.length>1 && shuffled.every((item,i)=>item.text===items[i].text)){
    const different=shuffled.findIndex(item=>item.text!==shuffled[0].text);
    if(different>0)[shuffled[0],shuffled[different]]=[shuffled[different],shuffled[0]];
  }
  const root=h("section",{class:"immersive-tiles"});
  const toggle=h("button",{class:"ghost sm",type:"button","aria-expanded":"false","aria-controls":id},"단어 조각으로 도움 받기");
  const panel=h("div",{id,hidden:true});
  let initialized=false, selected=[];
  toggle.onclick=()=>{
    if(!initialized){build();initialized=true;}
    panel.hidden=!panel.hidden;
    toggle.setAttribute("aria-expanded",String(!panel.hidden));
    toggle.textContent=panel.hidden?"단어 조각으로 도움 받기":"단어 조각 접기";
    if(!panel.hidden)root.dispatchEvent(new CustomEvent("immersive-tiles-help",{bubbles:true}));
  };
  function build(){
    const slot=h("div",{class:"tiles slot",role:"group","aria-label":"고른 단어 조각"});
    const bank=h("div",{class:"tiles",role:"group","aria-label":"고를 수 있는 단어 조각"});
    const status=h("p",{class:"ctx",role:"status","aria-live":"polite"});
    const check=h("button",{class:"ghost sm",type:"button",disabled:true},"예문 순서 확인");
    const reset=h("button",{class:"ghost sm",type:"button",disabled:true},"다시 놓기");
    const use=h("button",{class:"ghost sm",type:"button",hidden:true},"내 답에 넣기");
    const target=words.join(" ");
    function draw(){
      const used=new Set(selected);
      slot.replaceChildren(...selected.map((index,position)=>{
        const item=items[index];
        return h("button",{class:"tile",type:"button",style:"max-width:100%;overflow-wrap:anywhere;word-break:break-word","data-tile-selected":String(index),"aria-label":`${position+1}번째 ${item.text} 조각 빼기`,onclick:()=>{
          selected.splice(position,1);invalidate();draw();const returned=bank.querySelector(`[data-tile-index="${index}"]`);if(returned)returned.focus({preventScroll:true});
        }},item.text);
      }));
      bank.replaceChildren(...shuffled.map(item=>h("button",{class:"tile",type:"button",style:"max-width:100%;overflow-wrap:anywhere;word-break:break-word","data-tile-index":String(item.index),disabled:used.has(item.index),"aria-label":`${item.text} 조각${used.has(item.index)?" 선택됨":" 선택"}`,onclick:()=>{
        if(used.has(item.index))return;
        selected.push(item.index);invalidate();draw();const chosen=slot.querySelector(`[data-tile-selected="${item.index}"]`);if(chosen)chosen.focus({preventScroll:true});
      }},item.text)));
      check.disabled=selected.length!==items.length;
      reset.disabled=!selected.length;
    }
    function invalidate(){status.textContent="";use.hidden=true;}
    reset.onclick=()=>{selected=[];invalidate();draw();const first=bank.querySelector("button:not(:disabled)");if(first)first.focus({preventScroll:true});};
    check.onclick=()=>{
      const built=selected.map(index=>items[index].text).join(" ");
      if(built===target){
        status.textContent="예문과 같은 순서예요. 다른 자연스러운 표현도 괜찮아요.";
        use.hidden=typeof onUse!=="function";
        root.dispatchEvent(new CustomEvent("immersive-tiles-matched",{bubbles:true}));
      }else{
        status.textContent="예문의 순서와 달라요. 다시 놓거나 다른 방식으로 답해도 괜찮아요.";
        use.hidden=true;
      }
    };
    use.onclick=()=>{
      const built=selected.map(index=>items[index].text).join(" ");
      if(built===target && typeof onUse==="function")onUse(built);
    };
    panel.append(h("p",{class:"ctx"},"조각을 눌러 예문 한 가지를 만들어 봐요. 다른 표현으로 답해도 괜찮아요."),
      h("p",{class:"ctx"},"고른 조각을 다시 누르면 뺄 수 있어요."),slot,bank,h("div",{class:"row"},check,reset),status,use);
    draw();
  }
  root.append(toggle,panel);
  return root;
}
