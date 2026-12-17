/* The retired listening quiz must not create an unreachable current goal or
   silently replace an earned award with new participation. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const context = vm.createContext({});
vm.runInContext(`
  let S={badges:{},cards:{},words:{},ear:{clean:9},storyProgress:{episodes:{}}};
  let session=null, rewards=[];
  function mastery(){return 0;}
  function buildCurriculum(){return {units:[]};}
  function unifiedCurriculumPlan(){return null;}
  function dayKey(){return '2026-12-15';}
  function earn(reason,amount){rewards.push({reason,amount});}
  function save(){}
`, context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/game.js'),'utf8'), context);
const run = code => vm.runInContext(code, context);

assert.equal(run("visibleBadges().some(b=>b.id==='ear10')"),false,'unearned old quiz is not an available goal');
run("S.storyProgress.episodes={cafe:{scenes:{0:{heard:true},1:{heard:true}}}};checkBadges()");
assert.equal(run("!!S.badges.ear10"),false,'new listening participation does not award the old quiz badge');
assert.equal(run('S.ear.clean'),9,'legacy listening evidence remains unchanged');
run('S.ear.clean=10;checkBadges()');
assert.equal(run('!!S.badges.ear10'),false,'a retired and unawarded goal cannot be newly awarded');
run("S.badges.ear10='2026-01-04';S.ear.clean=12;rewards=[];checkBadges()");
assert.equal(run("visibleBadges().some(b=>b.id==='ear10')"),true,'awarded badge remains visible');
assert.equal(run('S.badges.ear10'),'2026-01-04','original award date remains intact');
assert.equal(run('S.ear.clean'),12,'original quiz record remains intact');
assert.equal(run("rewards.some(r=>r.reason.includes('귀가 트였다'))"),false,'existing award is not paid twice');
assert.match(run("BADGES.find(b=>b.id==='ear10').d"),/이전/,'earned badge is identified as historical');
console.log('retired listening badge and preserved award PASS');
