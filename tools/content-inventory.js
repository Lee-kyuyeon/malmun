// Deterministic inventory for human review. It records content, not an automatic claim of correctness.
// node tools/content-inventory.js [--summary]
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),ctx={};vm.createContext(ctx);
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const learn=read('js/learn.js');
const sceneBlock=learn.slice(learn.indexOf('const CAFE_PILOT'),learn.indexOf('function sceneForUnit'));
const talk=read('js/talk.js'), guidedStart=talk.indexOf('const turns = [',talk.indexOf('function viewGuidedTalk')), guidedEnd=talk.indexOf('\n  ];',guidedStart);
if(guidedStart<0||guidedEnd<0) throw new Error('Guided conversation data not found');
const guidedBlock=talk.slice(guidedStart,guidedEnd+5).replace('const turns =','const GUIDED_TURNS =');
vm.runInContext(['content.js','content-goals.js','content-examples.js','content-abroad.js','content-climb.js'].map(read).join('\n;\n')+'\n'+sceneBlock+'\n'+guidedBlock+'\nthis.DATA={DECK,PROMPTS,SCENARIOS,WORDS,EX2,EPISODES,SCENE_LESSONS,GUIDED_TURNS,CLIMB_SEASONS};',ctx);
const {DECK,PROMPTS,SCENARIOS,WORDS,EX2,EPISODES,SCENE_LESSONS,GUIDED_TURNS,CLIMB_SEASONS}=ctx.DATA, rows=[];
const add=(id,kind,en,ko,meta={})=>rows.push({id,kind,en:en||'',ko:ko||'',...meta});
DECK.forEach(c=>{add('deck:'+c.id,'expression',c.en,c.ko,{level:c.lvl,topic:c.tag,note:c.note||''});(c.alts||[]).forEach((a,i)=>add(`deck:${c.id}:alt:${i}`,'alternative',a,c.ko,{level:c.lvl,topic:c.tag}));});
PROMPTS.forEach((p,i)=>add('prompt:'+i,'speaking_prompt',p.en,p.ko,{level:p.lvl,topic:p.tag}));
SCENARIOS.forEach(s=>{add('scenario:'+s.id+':persona','scenario_persona',s.persona,'',{level:s.lvl,topic:s.tag});add('scenario:'+s.id+':setting','scenario_setting',s.setting,'',{level:s.lvl,topic:s.tag});});
Object.entries(SCENE_LESSONS).forEach(([id,s])=>s.turns.forEach((t,i)=>{add(`scene:${id}:${i}:question`,'scene_question',t.en,t.ko,{level:id.split('·')[0],topic:id.slice(id.indexOf('·')+1)});add(`scene:${id}:${i}:answer`,'scene_answer',t.answer,'',{goal:s.goal});t.wrong.forEach((w,j)=>add(`scene:${id}:${i}:wrong:${j}`,'scene_distractor',w,'',{goal:s.goal}));}));
EPISODES.forEach(e=>e.scenes.forEach((s,i)=>{s.lines.forEach((l,j)=>add(`listening:${e.id}:${i}:line:${j}`,'listening_line',l.en,l.ko,{level:e.lvl,context:s.ctx}));s.opts.forEach((o,j)=>add(`listening:${e.id}:${i}:option:${j}`,'listening_option',o[0],typeof o[1]==='string'?o[1]:'',{level:e.lvl,question:s.q,correct:o[1]===true}));}));
GUIDED_TURNS.forEach((t,i)=>{add(`guided:${i}:prompt`,'guided_prompt',t.prompt,t.ko);add(`guided:${i}:reply`,'guided_reply',t.reply,'');t.options.forEach(([v,correct],j)=>add(`guided:${i}:option:${j}`,'guided_option',v,'',{correct}));});
CLIMB_SEASONS.forEach(s=>s.marks.forEach((m,i)=>{add(`climb:${s.id}:${i}`,'climb_expression',m.en,m.ko);add(`climb:${s.id}:${i}:example`,'climb_example',m.ex,m.exko);}));
Object.entries(WORDS).forEach(([w,e])=>{add(`word:${w}`,'word',w,e.ko,{pos:e.pos,ipa:e.ipa||'',parts:e.parts||[],story:e.story||''});(e.forms||[]).forEach((form,i)=>add(`word:${w}:form:${i}`,'word_form',form,e.ko,{headword:w}));if(e.e)add(`word:${w}:example`,'word_example',e.e.en,e.e.ko,{headword:w});if(EX2[w])add(`word:${w}:example2`,'word_example',EX2[w].en,EX2[w].ko,{headword:w});});
if(process.argv.includes('--check-ledger')) {
  const ledger=JSON.parse(read('docs/content-review-ledger.json')), seen=new Set(), errors=[];
  for(const review of ledger.reviewed) { const c=DECK.find(x=>x.id===review.id); if(seen.has(review.id)) errors.push('duplicate: '+review.id);seen.add(review.id);
    if(!c) { errors.push('missing: '+review.id);continue; }
    const hash=crypto.createHash('sha256').update(JSON.stringify([c.en,c.ko,c.alts||[],c.note||''])).digest('hex');
    if(hash!==review.sha256 || c.tag!==review.topic || c.lvl!==review.level) errors.push('changed: '+review.id);
  }
  const promptSeen=new Set();for(const review of ledger.speaking_prompts||[]) { if(promptSeen.has(review.index)) errors.push('duplicate prompt: '+review.index);promptSeen.add(review.index);const p=PROMPTS[review.index];
    if(!p || crypto.createHash('sha256').update(JSON.stringify([p.en,p.ko,p.tag,p.lvl])).digest('hex')!==review.sha256) errors.push('changed prompt: '+review.index); }
  const sceneSeen=new Set();for(const review of ledger.scenes||[]) {if(sceneSeen.has(review.id)) errors.push('duplicate scene: '+review.id);sceneSeen.add(review.id);const s=SCENE_LESSONS[review.id];
    if(!s || crypto.createHash('sha256').update(JSON.stringify([s.goal,s.cards,s.turns])).digest('hex')!==review.sha256) errors.push('changed scene: '+review.id); }
  const listeningSeen=new Set();for(const review of ledger.listening||[]) {if(listeningSeen.has(review.id)) errors.push('duplicate listening episode: '+review.id);listeningSeen.add(review.id);const e=EPISODES.find(x=>x.id===review.id);
    if(!e || crypto.createHash('sha256').update(JSON.stringify(e)).digest('hex')!==review.sha256) errors.push('changed listening episode: '+review.id); }
  const exampleSeen=new Set();for(const review of ledger.word_examples||[]) {if(exampleSeen.has(review.id)) errors.push('duplicate word example: '+review.id);exampleSeen.add(review.id);const e=rows.find(x=>x.id===review.id && x.kind==='word_example');
    if(!e || crypto.createHash('sha256').update(JSON.stringify([e.en,e.ko,e.headword])).digest('hex')!==review.sha256) errors.push('changed word example: '+review.id); }
  const wordSeen=new Set();for(const review of ledger.words||[]) {if(wordSeen.has(review.id)) errors.push('duplicate word: '+review.id);wordSeen.add(review.id);const e=WORDS[review.id];
    if(!e || crypto.createHash('sha256').update(JSON.stringify([e.w,e.ko,e.pos,e.forms||[]])).digest('hex')!==review.sha256) errors.push('changed word: '+review.id); }
  const noteSeen=new Set();for(const review of ledger.word_notes||[]) {if(noteSeen.has(review.id)) errors.push('duplicate word note: '+review.id);noteSeen.add(review.id);const e=WORDS[review.id];
    if(!e || crypto.createHash('sha256').update(JSON.stringify([e.parts||[],e.story||''])).digest('hex')!==review.sha256) errors.push('changed word note: '+review.id); }
  console.log(JSON.stringify({expressions_reviewed:seen.size,expressions:DECK.length,expressions_unreviewed:DECK.length-seen.size,prompts_reviewed:promptSeen.size,prompts:PROMPTS.length,scenes_reviewed:sceneSeen.size,scenes:Object.keys(SCENE_LESSONS).length,listening_reviewed:listeningSeen.size,listening:EPISODES.length,word_examples_reviewed:exampleSeen.size,word_examples:rows.filter(r=>r.kind==='word_example').length,words_reviewed:wordSeen.size,words:Object.keys(WORDS).length,word_notes_reviewed:noteSeen.size,word_notes:Object.values(WORDS).filter(e=>(e.parts||[]).length || e.story).length,errors},null,2));
  if(errors.length) process.exitCode=1;
}
else if(process.argv.includes('--summary')) {const counts={};rows.forEach(r=>counts[r.kind]=(counts[r.kind]||0)+1);console.log(JSON.stringify({total:rows.length,counts},null,2));}
else rows.forEach(r=>console.log(JSON.stringify(r)));
