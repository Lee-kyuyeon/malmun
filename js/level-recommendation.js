/* User-selected starting level suggestions, based only on optional self-reports.
   These are convenience suggestions, not measurements of proficiency. */
"use strict";
const LEVEL_SUGGESTION_DELAY = 7 * 24 * 60 * 60 * 1000;
function recordLevelDifficulty(value, level=myLevel(), now=Date.now()){
  if (!['easy','okay','hard'].includes(value) || !LEVELS.includes(level) || level!==myLevel() || !Number.isFinite(now)) return false;
  const old = S.levelDifficulty && typeof S.levelDifficulty==='object' ? S.levelDifficulty : {};
  const previous = Array.isArray(old.responses) ? old.responses.filter(x=>x && x.level===level && ['easy','okay','hard'].includes(x.value) && Number.isFinite(x.at)) : [];
  S.levelDifficulty = {...old, responses:[...previous.slice(-2), {level,value,at:now}]};
  save(); return true;
}
function getLevelSuggestion(level=myLevel(), now=Date.now()){
  if (!LEVELS.includes(level) || level!==myLevel() || !Number.isFinite(now)) return null;
  const data=S.levelDifficulty;
  if (!data || typeof data!=='object' || (Number.isFinite(data.deferredUntil) && data.deferredUntil>now)) return null;
  const responses=Array.isArray(data.responses) ? data.responses.filter(x=>x && x.level===level && ['easy','okay','hard'].includes(x.value) && Number.isFinite(x.at)).slice(-3) : [];
  if(responses.length<3)return null;
  const easy=responses.filter(x=>x.value==='easy').length, hard=responses.filter(x=>x.value==='hard').length;
  const direction=easy>=2?'easy':hard>=2?'hard':null;
  if(!direction)return null;
  const i=LEVELS.indexOf(level), next=i+(direction==='easy'?1:-1);
  return next>=0 && next<LEVELS.length ? {level:LEVELS[next], direction} : null;
}
function resolveLevelSuggestion(action, now=Date.now()){
  if(!['accept','later'].includes(action) || !Number.isFinite(now))return false;
  const suggestion=getLevelSuggestion(myLevel(),now);
  if(!suggestion)return false;
  const old=S.levelDifficulty && typeof S.levelDifficulty==='object' ? S.levelDifficulty : {};
  if(action==='accept'){
    S.level=suggestion.level;
    S.levelDifficulty={...old,responses:[],deferredUntil:now+LEVEL_SUGGESTION_DELAY};
  } else S.levelDifficulty={...old,deferredUntil:now+LEVEL_SUGGESTION_DELAY};
  save(); return true;
}
