/* Optional short listening portions; the original audio and transcript stay intact. */
"use strict";
function immersiveListeningChunks(lines){
  const result=[];
  if(!Array.isArray(lines))return result;
  lines.forEach((line,lineIndex)=>{
    const original=typeof line?.en==="string"?line.en:"";
    const tokens=original.match(/\s*\S+\s*/g)||[];
    if(!tokens.length)return;
    let start=0;
    while(start<tokens.length){
      let end=Math.min(start+22,tokens.length);
      if(end<tokens.length){
        // Prefer a pause in the source, but cap long run-on speech so that a
        // learner can replay it without holding the whole passage in memory.
        for(let i=end-1;i>=start+5;i--){
          if(/[.!?;,:]["'”’)]?$/.test(tokens[i].trim())){end=i+1;break;}
        }
      }
      result.push({text:tokens.slice(start,end).join(""),lineIndex,who:line.who||null});
      start=end;
    }
  });
  return result;
}
function immersiveListeningControls(lines,onPlayPart){
  if(typeof onPlayPart!=="function" || !Array.isArray(lines))return null;
  const parts=immersiveListeningChunks(lines);
  const total=parts.reduce((n,p)=>n+(p.text.trim().match(/\S+/g)||[]).length,0);
  if(total<=24 || parts.length<2)return null;
  const status=h("p",{class:"ctx",role:"status","aria-live":"polite"});
  const buttons=h("div",{class:"row",role:"group","aria-label":"부분별 듣기"});
  parts.forEach((part,index)=>{
    const button=h("button",{class:"ghost sm",type:"button"},`${index+1}번째 부분 듣기`);
    button.onclick=async()=>{
      if(button.disabled)return;
      status.textContent=`${index+1}번째 부분을 재생해요.`;
      try{
        const ok=await onPlayPart(part.text.trim(),button,part);
        status.textContent=ok===true?`${index+1}번째 부분을 들었어요. 전체 장면도 다시 들을 수 있어요.`:"이 부분을 재생하지 못했어요. 전체 듣기나 영어 보기를 이용해 주세요.";
      }catch(_){status.textContent="이 부분을 재생하지 못했어요. 전체 듣기나 영어 보기를 이용해 주세요.";}
    };
    buttons.append(button);
  });
  return h("details",{class:"immersive-listening"},h("summary",{},"긴 대화 나눠 듣기 · 선택"),
    h("p",{class:"ctx"},"짧은 부분부터 순서대로 듣거나 필요한 부분을 다시 들어요. 전체 대사는 그대로예요."),
    h("p",{class:"ctx"},"부분 음성은 기기의 음성으로 재생될 수 있어요."),buttons,status);
}
