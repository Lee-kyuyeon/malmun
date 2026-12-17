/* Shared participation history for the unit-led story curriculum.
   Existing listening, vocabulary and unit records remain separate historical
   evidence; they are not converted to completion of the new journey. */
"use strict";

function unifiedProgressSafeId(id){
  return typeof id==='string' && !!id.trim() && id.length<=200 && !['__proto__','prototype','constructor'].includes(id);
}
function unifiedStoryStepKey(unitId,step){
  if(!unifiedProgressSafeId(unitId) || !step || step.type!=='conversation' || step.unitStory!==true || step.unitId!==unitId || !Number.isInteger(step.turn) || step.turn<0)return null;
  if(step.episodeId){
    if(!unifiedProgressSafeId(step.episodeId) || step.id!=='abroad:'+step.episodeId)return null;
    return 'episode:'+step.episodeId+':'+step.turn;
  }
  return step.id===unitId ? 'unit:'+step.turn : null;
}
function unifiedStoryPlanKeys(unitId,steps){
  if(!Array.isArray(steps) || !steps.length)return null;
  const keys=steps.map(step=>unifiedStoryStepKey(unitId,step));
  return keys.some(key=>!key) || new Set(keys).size!==keys.length ? null : keys;
}
function unifiedStoryEpisodeForStep(step){
  const id=step.episodeId || step.sourceEpisode;
  const index=step.episodeId ? step.turn : step.sourceScene;
  if(!unifiedProgressSafeId(id) || !Number.isInteger(index) || index<0 || typeof EPISODES==='undefined')return null;
  const episode=EPISODES.find(e=>e.id===id);
  return episode && Array.isArray(episode.scenes) && index<episode.scenes.length ? {episode,index} : null;
}
function unifiedStoryReadUnit(unitId){
  const map=S && S.storyProgress && S.storyProgress.units;
  return unifiedProgressSafeId(unitId) && map && Object.prototype.hasOwnProperty.call(map,unitId) ? map[unitId] : null;
}
function getUnifiedUnitProgress(unitId,steps){
  const u=unifiedStoryReadUnit(unitId);
  let plan=Array.isArray(steps) ? steps : null;
  if(!plan && typeof unifiedCurriculumPlan==='function'){
    const item=unifiedCurriculumPlan(unitId);plan=item && item.steps;
  }
  const keys=unifiedStoryPlanKeys(unitId,plan) || (u && Array.isArray(u.expected) ? u.expected : []);
  const recorded=u && u.steps && typeof u.steps==='object' ? u.steps : {};
  const completedSteps=keys.filter(key=>Object.prototype.hasOwnProperty.call(recorded,key)).length;
  const signature=JSON.stringify(keys);
  return {
    completed:!!(keys.length && u && u.completion && u.completion.signature===signature),
    completedSteps,totalSteps:keys.length,
    lastAt:u && Number.isFinite(u.lastAt) ? u.lastAt : null,
    legacyPracticed:!!(unifiedProgressSafeId(unitId) && S.scenePractice && Object.prototype.hasOwnProperty.call(S.scenePractice,unitId) && S.scenePractice[unitId]),
    legacyCompleted:!!(unifiedProgressSafeId(unitId) && S.legacyCompletedUnits && Object.prototype.hasOwnProperty.call(S.legacyCompletedUnits,unitId) && S.legacyCompletedUnits[unitId])
  };
}
function getUnifiedEpisodeProgress(id){
  const episode=typeof EPISODES!=='undefined' && EPISODES.find(e=>e.id===id);
  const total=episode && Array.isArray(episode.scenes)?episode.scenes.length:0;
  const map=S && S.storyProgress && S.storyProgress.episodes;
  const record=unifiedProgressSafeId(id) && map && Object.prototype.hasOwnProperty.call(map,id) ? map[id] : null;
  const scenes=record && record.scenes && typeof record.scenes==='object' ? record.scenes : {};
  const completedScenes=Array.from({length:total},(_,i)=>String(i)).filter(i=>Object.prototype.hasOwnProperty.call(scenes,i)).length;
  return {completed:!!total && completedScenes===total,completedScenes,totalScenes:total,
    legacyListened:!!(unifiedProgressSafeId(id) && S.ear && S.ear.eps && Object.prototype.hasOwnProperty.call(S.ear.eps,id) && S.ear.eps[id]),
    legacyParticipated:!!(unifiedProgressSafeId(id) && S.unifiedEpisodeProgress && Object.prototype.hasOwnProperty.call(S.unifiedEpisodeProgress,id) && S.unifiedEpisodeProgress[id] && Number(S.unifiedEpisodeProgress[id].plays)>0)};
}
function recordUnifiedStoryTurn(current,step,participation={},now=Date.now()){
  if(!current || !current.storyUnit || current.unifiedQuick || !current.unit || !Number.isFinite(now))return false;
  const unitId=current.unit.id, keys=unifiedStoryPlanKeys(unitId,current.steps), key=unifiedStoryStepKey(unitId,step);
  const active=Array.isArray(current.steps) && current.steps[current.i];
  if(!keys || !key || !active || unifiedStoryStepKey(unitId,active)!==key)return false;
  current.storyCompletedStepKeys=Array.isArray(current.storyCompletedStepKeys)?current.storyCompletedStepKeys:[];
  if(current.storyCompletedStepKeys.includes(key))return false;
  const root=S.storyProgress && typeof S.storyProgress==='object' && !Array.isArray(S.storyProgress) ? S.storyProgress : (S.storyProgress={version:1,units:{},episodes:{}});
  if(!root.units || typeof root.units!=='object' || Array.isArray(root.units))root.units={};
  if(!root.episodes || typeof root.episodes!=='object' || Array.isArray(root.episodes))root.episodes={};
  let u=Object.prototype.hasOwnProperty.call(root.units,unitId) && root.units[unitId];
  if(!u || typeof u!=='object' || Array.isArray(u)){u={steps:{}};Object.defineProperty(root.units,unitId,{value:u,writable:true,configurable:true,enumerable:true});}
  if(!u.steps || typeof u.steps!=='object' || Array.isArray(u.steps))u.steps={};
  const mode=['voice','voice-edited','text','tiles'].includes(participation.mode)?participation.mode:'text';
  const item={at:now,heard:participation.heard===true,mode};
  // Alternative scripts satisfy the unit turn, but must not claim that the
  // original episode scene was heard or practised.
  const alternative=typeof participation.sourceVariant==='string' && participation.sourceVariant!=='' && participation.sourceVariant!=='original';
  if(alternative)item.sourceVariant='alternative';
  const canonical=typeof unifiedCurriculumPlan==='function' ? unifiedCurriculumPlan(unitId) : null;
  u.expected=unifiedStoryPlanKeys(unitId,canonical && canonical.steps) || keys.slice();u.lastAt=now;u.steps[key]=item;
  current.storyCompletedStepKeys.push(key);
  const source=alternative ? null : unifiedStoryEpisodeForStep(active);
  if(source){
    const id=source.episode.id;
    let e=Object.prototype.hasOwnProperty.call(root.episodes,id) && root.episodes[id];
    if(!e || typeof e!=='object' || Array.isArray(e)){e={scenes:{}};Object.defineProperty(root.episodes,id,{value:e,writable:true,configurable:true,enumerable:true});}
    if(!e.scenes || typeof e.scenes!=='object' || Array.isArray(e.scenes))e.scenes={};
    e.scenes[String(source.index)]={at:now,heard:item.heard,mode:item.mode};
  }
  return true;
}
function completeUnifiedStorySession(current,now=Date.now()){
  if(!current || !current.storyUnit || current.unifiedQuick || !current.unit || !Number.isFinite(now) || current.storyCompletionRecorded)return false;
  const unitId=current.unit.id, keys=unifiedStoryPlanKeys(unitId,current.steps), done=new Set(Array.isArray(current.storyCompletedStepKeys)?current.storyCompletedStepKeys:[]);
  const plan=typeof unifiedCurriculumPlan==='function'?unifiedCurriculumPlan(unitId):null;
  const canonical=unifiedStoryPlanKeys(unitId,plan && plan.steps);
  if(!keys || !canonical || JSON.stringify(keys)!==JSON.stringify(canonical) || !Number.isInteger(current.i) || current.i<current.steps.length || !keys.every(key=>done.has(key)))return false;
  const u=unifiedStoryReadUnit(unitId);if(!u)return false;
  u.completion={signature:JSON.stringify(keys),at:now};u.lastAt=now;current.storyCompletionRecorded=true;
  return true;
}
