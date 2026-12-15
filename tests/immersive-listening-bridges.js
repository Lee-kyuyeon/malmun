const assert=require('assert');
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const root=path.resolve(__dirname,'..'),context=vm.createContext({});
for(const file of ['content-abroad.js','js/immersive-listening-bridges.js'])
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
const {episodes,bridges}=vm.runInContext('({episodes:EPISODES,bridges:IMMERSIVE_LISTENING_BRIDGES})',context);
assert.deepStrictEqual(Object.keys(bridges).sort(),['arrive','cafe']);
for(const id of ['arrive','cafe']){
  const episode=episodes.find(e=>e.id===id);
  assert.equal(episode.lvl,'B1');
  assert.equal(bridges[id].length,episode.scenes.length,`${id}: each B1 scene has a bridge`);
  bridges[id].forEach((bridge,i)=>{
    const original=episode.scenes[i].lines.map(line=>line.en).join(' ');
    const words=bridge.en.trim().split(/\s+/);
    assert(bridge.ko && /[가-힣]/.test(bridge.ko),`${id}:${i}: Korean translation`);
    assert(words.length<=22 && words.length<original.trim().split(/\s+/).length,`${id}:${i}: short compared with the source`);
    assert((bridge.en.match(/[.!?](?=\s|$)/g)||[]).length<=2,`${id}:${i}: at most two sentences`);
  });
}
assert(/sixteen/i.test(bridges.arrive[1].en),'corrected Seoul baggage carousel');
assert(/3B/.test(bridges.arrive[4].en),'corrected unit number');
assert(/ran out of oat/i.test(bridges.cafe[0].en),'the unavailable milk stays unavailable');
assert(/regular, not decaf/i.test(bridges.cafe[3].en),'pickup caffeine detail stays intact');
console.log('B1 listening bridges: 9 scene summaries PASS');
