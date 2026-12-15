const assert=require('assert');
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const root=path.resolve(__dirname,'..'),context=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'js/immersive-unit-intros.js'),'utf8'),context);
const intros=vm.runInContext('IMMERSIVE_UNIT_INTROS',context);
assert.deepStrictEqual(Array.from(intros,x=>x.id),['unit-b2-home-leak','unit-b2-travel-connection']);
for(const intro of intros){
  assert.equal(intro.lvl,'B2');assert.equal(intro.scenes.length,1);assert.equal(intro.replies.length,1);
  const scene=intro.scenes[0],reply=intro.replies[0];
  assert(scene.ctx.includes('다른'),`${intro.id}: the next unit is a different situation`);
  assert(scene.lines.length && scene.lines.every(line=>intro.cast[line.who] && line.en && line.ko),`${intro.id}: attributed and translated audio`);
  assert(scene.lines.map(line=>line.en).join(' ').trim().split(/\s+/).length<=25,`${intro.id}: concise listening`);
  assert(scene.q && scene.keys.length && scene.opts.some(([,correct])=>correct===true) && scene.tip,`${intro.id}: comprehension support`);
  assert(reply.goal && reply.answer && reply.answerKo,`${intro.id}: answer scaffold`);
}
assert(/leak/i.test(intros[0].scenes[0].lines[0].en));
assert(/transfer desk/i.test(intros[1].scenes[0].lines[0].en));
console.log('B2 unit intros: 2 attributed, distinct situations PASS');
