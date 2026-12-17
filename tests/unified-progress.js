/* Shared story participation must not turn old scores into new mastery. */
const assert=require('assert');
const fs=require('fs');
const vm=require('vm');
const path=require('path');
const context=vm.createContext({});
vm.runInContext(`
  let S={scenePractice:{'A1·카페·식당':{at:11}},legacyCompletedUnits:{'A1·카페·식당':true},
    ear:{eps:{'beginner-a1':{best:2}}},unifiedEpisodeProgress:{'beginner-a1':{plays:1}},pendingSession:{i:0}};
  const EPISODES=[{id:'beginner-a1',scenes:[{},{}]},{id:'cafe',scenes:[{},{}]}];
  const unit='A1·카페·식당';
  const plan=[{type:'conversation',id:unit,turn:0,unitStory:true,unitId:unit},
    {type:'conversation',id:unit,turn:1,unitStory:true,unitId:unit,sourceEpisode:'beginner-a1',sourceScene:0},
    {type:'conversation',id:'abroad:cafe',episodeId:'cafe',turn:0,unitStory:true,unitId:unit},
    {type:'conversation',id:'abroad:cafe',episodeId:'cafe',turn:1,unitStory:true,unitId:unit}];
  function unifiedCurriculumPlan(id){return id===unit?{unitId:id,steps:plan}:null;}
`,context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/unified-progress.js'),'utf8'),context);
const run=code=>vm.runInContext(code,context);
const plain=value=>JSON.parse(JSON.stringify(value));
const legacyBefore=run('JSON.stringify({ear:S.ear,episode:S.unifiedEpisodeProgress,scene:S.scenePractice,legacy:S.legacyCompletedUnits,pending:S.pendingSession})');
assert.deepStrictEqual(plain(run('getUnifiedUnitProgress(unit)')),{completed:false,completedSteps:0,totalSteps:4,lastAt:null,legacyPracticed:true,legacyCompleted:true});
assert.deepStrictEqual(plain(run("getUnifiedEpisodeProgress('beginner-a1')")),{completed:false,completedScenes:0,totalScenes:2,legacyListened:true,legacyParticipated:true});
run('var s={storyUnit:true,unit:{id:unit},steps:plan,i:0,started:1};');
assert.equal(run("recordUnifiedStoryTurn(s,plan[1],{mode:'voice'},100)"),false,'only the current step can be recorded');
assert.equal(run("recordUnifiedStoryTurn(s,plan[0],{mode:'text',heard:true,answer:'private answer'},100)"),true);
assert.equal(run("recordUnifiedStoryTurn(s,plan[0],{mode:'text'},101)"),false,'double click cannot count a turn twice');
assert.equal(run('completeUnifiedStorySession(s,105)'),false,'incomplete sessions cannot finish');
run('s.i=1');assert.equal(run("recordUnifiedStoryTurn(s,plan[1],{mode:'voice',heard:false},110)"),true);
assert.equal(run("getUnifiedEpisodeProgress('beginner-a1').completedScenes"),1,'embedded A1 source contributes to the same scene history');
assert.equal(run("getUnifiedEpisodeProgress('beginner-a1').completed"),false,'legacy episode completion cannot fill remaining new scenes');
run('s.i=2');assert.equal(run("recordUnifiedStoryTurn(s,plan[2],{mode:'tiles'},120)"),true);
assert.equal(run("getUnifiedEpisodeProgress('cafe').completed"),false,'one episode scene is not the whole episode');
run('s.i=3');assert.equal(run("recordUnifiedStoryTurn(s,plan[3],{mode:'voice-edited',heard:true,sourceVariant:'other'},130)"),true);
assert.equal(run("getUnifiedEpisodeProgress('cafe').completedScenes"),1,'an alternative script cannot count as the original episode scene');
assert.equal(run("getUnifiedEpisodeProgress('cafe').completed"),false);
assert.equal(run('getUnifiedUnitProgress(unit).completed'),false,'recap is required to finish the full journey');
run('s.i=4');assert.equal(run('completeUnifiedStorySession(s,140)'),true);
assert.equal(run('completeUnifiedStorySession(s,141)'),false,'completion is idempotent');
assert.equal(run('getUnifiedUnitProgress(unit).completed'),true);
assert.equal(run('getUnifiedUnitProgress(unit).completedSteps'),4);
run('var original={storyUnit:true,unit:{id:unit},steps:plan,i:3,started:2};');
assert.equal(run("recordUnifiedStoryTurn(original,plan[3],{mode:'text',sourceVariant:'original'},150)"),true);
assert.equal(run("getUnifiedEpisodeProgress('cafe').completed"),true,'the original episode completes after its actual scene is practised');
assert.equal(run("JSON.stringify(S.storyProgress).includes('private answer')"),false,'raw learner answers are never stored');
assert.equal(run('JSON.stringify({ear:S.ear,episode:S.unifiedEpisodeProgress,scene:S.scenePractice,legacy:S.legacyCompletedUnits,pending:S.pendingSession})'),legacyBefore,'all earlier records remain untouched');
run('var quick={storyUnit:true,unifiedQuick:true,unit:{id:unit},steps:[plan[0]],i:0,started:2};');
assert.equal(run("recordUnifiedStoryTurn(quick,plan[0],{mode:'text'},200)"),false,'quick practice does not mark a full story scene complete');
run('quick.i=1');assert.equal(run('completeUnifiedStorySession(quick,201)'),false,'a single quick step cannot complete a unit');
assert.equal(run('getUnifiedUnitProgress(unit).completed'),true,'quick practice cannot erase a previous full completion');
run('var cut={storyUnit:true,unit:{id:unit},steps:[plan[0]],i:0,started:3};recordUnifiedStoryTurn(cut,plan[0],{mode:"text"},300);cut.i=1;');
assert.equal(run('completeUnifiedStorySession(cut,301)'),false,'a truncated session cannot claim the canonical plan');
assert.equal(run('getUnifiedUnitProgress(unit).completed'),true,'an invalid session cannot overwrite completion');
assert.equal(run("recordUnifiedStoryTurn({unit:{id:unit},steps:plan,i:0},plan[0],{mode:'text'},400)"),false,'old pending sessions do not silently migrate into new completion');
console.log('shared story progress and legacy preservation PASS');
