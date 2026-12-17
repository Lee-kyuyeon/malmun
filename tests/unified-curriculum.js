/* Inventory and ownership checks are intentionally data-driven: adding a
   scene without deciding which unit teaches it should fail this test. */
const assert=require('assert');
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const root=path.resolve(__dirname,'..');
const context=vm.createContext({});
for(const file of ['content.js','content-abroad.js','js/conversations.js','js/immersive-unit-intros.js','js/unified-curriculum.js'])
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
const data=vm.runInContext(`({
  units:Object.keys(CONVERSATIONS),episodes:EPISODES,intros:IMMERSIVE_UNIT_INTROS,
  plans:Object.fromEntries(Object.keys(CONVERSATIONS).map(id=>[id,unifiedCurriculumPlan(id)])),
  owner:(episode,turn)=>unifiedUnitForEpisode(episode,turn)
})`,context);
assert.equal(data.units.length,60,'all existing unit conversations must be represented');
const owners=new Map();
for(const id of data.units){
  const plan=data.plans[id];assert(plan,`${id}: plan exists`);assert.equal(plan.unitId,id);assert(plan.goal && plan.storyGoal,`${id}: unit and overall goals must be clear`);
  const turns=plan.steps.filter(s=>s.id===id);
  assert.deepEqual(Array.from(turns,s=>s.turn),[0,1,2],`${id}: original unit turns stay in order`);
  assert.deepEqual(Array.from(plan.steps.slice(-3),s=>s.id),[id,id,id],`${id}: unit conversation completes the session`);
  for(const step of plan.steps){
    assert.equal(step.type,'conversation');assert.equal(step.unitId,id);assert.equal(step.unitStory,true);
    const episodeId=step.episodeId || step.sourceEpisode;
    if(!episodeId)continue;
    const scene=step.episodeId?step.turn:step.sourceScene;
    const episode=[...data.episodes,...data.intros].find(e=>e.id===episodeId);
    assert(episode && episode.scenes[scene],`${id}: ${episodeId}:${scene} must exist`);
    assert.equal(episode.lvl,id.split('·')[0],`${id}: ${episodeId} must match selected level`);
    const key=`${episodeId}:${scene}`;
    assert(!owners.has(key),`${key}: cannot belong to multiple units`);
    owners.set(key,id);assert.equal(data.owner(episodeId,scene),id,`${key}: stable link resolves to its unit`);
  }
  for(const episode of data.episodes){
    const indices=plan.steps.filter(s=>s.episodeId===episode.id).map(s=>s.turn);
    assert.deepEqual(Array.from(indices),Array.from(indices).sort((a,b)=>a-b),`${id}: scene order is preserved`);
  }
}
assert.equal(data.episodes.reduce((n,e)=>n+e.scenes.length,0),35);
for(const e of data.episodes)for(let i=0;i<e.scenes.length;i++)assert(owners.has(`${e.id}:${i}`),`${e.id}:${i}: overseas scene must be reachable in its unit`);
for(const e of data.intros)for(let i=0;i<e.scenes.length;i++)assert(owners.has(`${e.id}:${i}`),`${e.id}:${i}: authored intro must remain reachable`);
assert.equal(data.owner('beginner-a1',0),'A1·카페·식당');
assert.equal(data.owner('beginner-a1',2),'A1·스몰토크');
assert.equal(data.owner('beginner-a2',2),'A2·쇼핑');
assert.equal(data.owner('unit-b2-home-leak',0),'B2·집·생활');
assert.equal(data.owner('neighbor',0),'B2·집·생활','mailroom belongs with living at home');
assert.equal(data.owner('neighbor',1),'B2·스몰토크','the party invitation belongs with making plans');
assert.equal(data.owner('neighbor',2),'B2·스몰토크','the party follow-up stays with the invitation');
assert.equal(data.owner('neighbor',3),'B2·집·생활','recycling guidance belongs with living at home');
assert.equal(data.owner('transit',2),'B2·여행','local transit remains part of travel');
assert.equal(data.owner('missing',0),null);
console.log('unified curriculum: 60 units, 35 original scenes, 2 authored scenes PASS');
