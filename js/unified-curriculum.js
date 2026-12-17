/* One curriculum: preserve every unit conversation and the original overseas
   scenes, with explicit ownership for progress and legacy links. The scene
   associations are reviewed individually; no keyword inference is used. */
"use strict";
const UNIFIED_STORY_ASSIGNMENTS=Object.freeze({
  'A2·취미·여가':[['beginner-a2',[0]]],
  'A2·여행':[['beginner-a2',[1]]],
  'A2·쇼핑':[['beginner-a2',[2]]],
  'B1·여행':[['arrive',[0,1,2,3,4]]],
  'B1·카페·식당':[['cafe',[0,1,2,3]]],
  'B2·집·생활':[['neighbor',[0,3]],['unit-b2-home-leak',[0]]],
  'B2·스몰토크':[['neighbor',[1,2]]],
  'B2·병원·약국':[['pharmacy',[0,1,2,3]]],
  'B2·여행':[['transit',[0,1,2,3]],['unit-b2-travel-connection',[0]]],
  'B2·직장·면접':[['firstday',[0,1,2,3,4]]],
  'C1·직장·면접':[['advanced-c1',[0,1,2]]]
});
/* These source questions are the same questions as the unit turns. They are
   reused in place, so a learner does not have to answer the same prompt twice. */
const UNIFIED_STORY_EMBEDDED=Object.freeze({
  'A1·카페·식당':Object.freeze({1:['beginner-a1',0],2:['beginner-a1',1]}),
  'A1·스몰토크':Object.freeze({1:['beginner-a1',2]})
});
/* Keep the original unit goal as a specific task, while describing the wider
   set of life situations accurately wherever a story has been connected. */
const UNIFIED_STORY_GOALS=Object.freeze({
  'A2·취미·여가':'주말과 취미를 이야기하고 함께할 계획 잡기',
  'A2·여행':'가는 길을 확인하고 기차 승강장 찾기',
  'A2·쇼핑':'옷의 크기와 결제 방법 묻기',
  'B1·여행':'공항에서 숙소까지 여행 상황 해결하기',
  'B1·카페·식당':'음료를 주문하고 음식 조건을 확인하기',
  'B2·집·생활':'이웃의 안내를 듣고 집의 문제 해결하기',
  'B2·스몰토크':'이웃의 초대를 듣고 주말 계획 나누기',
  'B2·병원·약국':'약사의 설명을 듣고 약 복용을 확인하기',
  'B2·여행':'현지 교통과 항공편 변경에 대해 묻고 답하기',
  'B2·직장·면접':'직장 안내를 듣고 업무 일정을 조율하기',
  'C1·직장·면접':'회의 의견을 나누고 업무 일정을 조율하기'
});
function unifiedUnitForEpisode(episodeId,sceneIndex=0){
  if(typeof episodeId!=='string' || !Number.isInteger(sceneIndex) || sceneIndex<0)return null;
  for(const [unitId,groups] of Object.entries(UNIFIED_STORY_ASSIGNMENTS))
    if(groups.some(([id,scenes])=>id===episodeId && scenes.includes(sceneIndex)))return unitId;
  for(const [unitId,turns] of Object.entries(UNIFIED_STORY_EMBEDDED))
    if(Object.values(turns).some(([id,scene])=>id===episodeId && scene===sceneIndex))return unitId;
  return null;
}
function unifiedCurriculumPlan(unitId){
  const lesson=typeof conversationFor==='function' && conversationFor(unitId);
  if(!lesson || !Array.isArray(lesson.turns))return null;
  const steps=[];
  for(const [episodeId,scenes] of UNIFIED_STORY_ASSIGNMENTS[unitId] || [])
    for(const turn of scenes)steps.push({type:'conversation',id:'abroad:'+episodeId,episodeId,turn,unitStory:true,unitId});
  lesson.turns.forEach((_,turn)=>{
    const step={type:'conversation',id:unitId,turn,unitStory:true,unitId};
    const source=UNIFIED_STORY_EMBEDDED[unitId] && UNIFIED_STORY_EMBEDDED[unitId][turn];
    if(source){step.sourceEpisode=source[0];step.sourceScene=source[1];}
    steps.push(step);
  });
  return {unitId,goal:lesson.goal,storyGoal:UNIFIED_STORY_GOALS[unitId] || lesson.goal,steps};
}
