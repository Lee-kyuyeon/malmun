// Every existing scene has an explicitly authored response scaffold.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const context = vm.createContext({});
for (const file of ['content-abroad.js', 'js/immersive-abroad-content.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, {filename:file});
}
const {episodes, replies, branches} = vm.runInContext('({episodes:EPISODES, replies:IMMERSIVE_ABROAD_REPLIES, branches:IMMERSIVE_ABROAD_BRANCHES})', context);
assert.strictEqual(episodes.length, 9);
assert.strictEqual(episodes.reduce((n, e) => n + e.scenes.length, 0), 35);
assert.deepStrictEqual(Object.keys(replies).sort(), Array.from(episodes, e=>e.id).sort());
for (const e of episodes) {
  assert.strictEqual(replies[e.id].length, e.scenes.length, `${e.id}: every scene needs a response`);
  for (const [i, entry] of replies[e.id].entries()) {
    for (const field of ['goal','answer','answerKo']) assert(typeof entry[field] === 'string' && entry[field].trim(), `${e.id}:${i}: ${field}`);
    const pieces = entry.answer.trim().split(/\s+/);
    assert(pieces.length >= 2 && pieces.length <= 8, `${e.id}:${i}: response should be short enough for optional fragments`);
    assert(/[.!?]$/.test(entry.answer), `${e.id}:${i}: response punctuation`);
    assert(!/[\u3131-\uD7A3]/.test(entry.answer), `${e.id}:${i}: answer must be English`);
  }
}
for (const [episode,index] of [['arrive',1],['transit',0],['beginner-a2',2]]) {
  assert(replies[episode][index].goal.includes('가정'), `${episode}:${index}: imagined follow-up must be explicit`);
}
assert(/iced/i.test(replies.cafe[0].answer) && /almond/i.test(replies.cafe[0].answer), 'the first café example answers the temperature question and uses an available milk');
assert(/large/i.test(replies.cafe[1].answer) && /Large iced almond/i.test(episodes.find(e=>e.id==='cafe').scenes[3].lines[0].en), 'the sample size remains consistent with the later fixed pickup scene');
// A learner may choose a different answer. Later prerecorded scenes must
// present their fixed setup as an assumption rather than a response to it.
for (const [id,index] of [['arrive',2],['cafe',1],['cafe',3],['neighbor',2],['pharmacy',1],['transit',3]]) {
  assert(/가정/.test(episodes.find(e=>e.id===id).scenes[index].ctx), `${id}:${index}: fixed prior decision must be explicit`);
}
assert(!/아이스와 아몬드 우유를 선택해/.test(replies.cafe[0].goal), 'a sample order is not the only allowed answer');
assert.deepStrictEqual(Array.from(branches.cafe.choices,x=>x.id),['original','other'], 'both orders require explicit learner choice');
assert.deepStrictEqual(Object.keys(branches.cafe.replacements.other),['1','3'], 'only the size and pickup stages change');
for(const index of [1,3]){
  const {scene,reply}=branches.cafe.replacements.other[index];
  assert(scene.ctx.includes('다른 주문 상황'),`cafe:${index}: the alternate scenario is explicit`);
  assert(scene.lines.length && scene.lines.every(line=>line.en && line.ko && line.who),`cafe:${index}: each alternative line has a speaker and translation`);
  assert(scene.q && scene.opts.some(([,correct])=>correct===true) && scene.keys && scene.tip,`cafe:${index}: the listening support remains available`);
  assert(reply.goal && reply.answer && reply.answerKo,`cafe:${index}: the alternative has a response scaffold`);
  assert(!/almond|iced|decaf|large/i.test(scene.lines.map(line=>line.en).join(' ')),`cafe:${index}: alternative must not presume the original order`);
}
assert(/next week/i.test(replies.neighbor[3].answer), 'the recycling example must refer to the following week');
console.log('immersive abroad content: 9 episodes, 35 reviewed response scaffolds PASS');
