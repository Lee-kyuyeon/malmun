// Audit the shape and bilingual availability of every fixed learner-facing content item.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.resolve(__dirname, '..'), ctx = vm.createContext({});
const files = ['content.js','content-goals.js','content-examples.js','content-abroad.js','content-climb.js','js/talk.js'];
vm.runInContext(files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n') +
  ';this.data={DECK,WORDS,EX2,PROMPTS,EPISODES,CLIMB_SEASONS,GUIDED_TURNS};', ctx);
const {DECK,WORDS,EX2,PROMPTS,EPISODES,CLIMB_SEASONS,GUIDED_TURNS} = ctx.data;
const bilingual = (en,ko,where) => {
  assert(typeof en === 'string' && /[a-z]/i.test(en), where + ': missing English');
  assert(typeof ko === 'string' && /[가-힣]/.test(ko), where + ': missing Korean');
  assert(!/[가-힣]/.test(en), where + ': Korean in English');
};
for (const card of DECK) {
  bilingual(card.en,card.ko,card.id);
  for (const alt of card.alts || []) assert(typeof alt === 'string' && /[a-z]/i.test(alt) && !/[가-힣]/.test(alt), card.id + ': bad alternative');
}
for (const prompt of PROMPTS) bilingual(prompt.en,prompt.ko,'speaking prompt');
for (const ep of EPISODES) for (const scene of ep.scenes) for (const line of scene.lines) bilingual(line.en,line.ko,ep.id);
for (const season of CLIMB_SEASONS) for (const mark of season.marks) { bilingual(mark.en,mark.ko,season.id); bilingual(mark.ex,mark.exko,season.id); }
for (const [w,entry] of Object.entries(WORDS)) if (entry.e) bilingual(entry.e.en,entry.e.ko,w);
for (const [w,entry] of Object.entries(EX2)) bilingual(entry.en,entry.ko,w + ' EX2');
for (const turn of GUIDED_TURNS) bilingual(turn.prompt,turn.ko,'guided conversation');
assert(!DECK.find(c=>c.id==='c06').alts.includes('Is this seat free?'), 'seat questions have opposite yes/no polarity');
assert(!DECK.find(c=>c.en==='Nice to work with you.').alts.includes('Nice working with you.'), 'working together and having worked together have different timing');
assert(WORDS.second.ko.includes('초'), 'second must include the time sense');
assert(!WORDS.refer.forms.includes('refered') && !WORDS.refer.forms.includes('refering'), 'refer inflections must use double r');
assert.strictEqual(EX2.pitch.en, 'She has perfect pitch.', 'perfect pitch is an uncountable expression');
assert(EX2.destroy.ko.includes('파괴'), 'destroy must not be narrowed to a collapse');
assert(WORDS.certify.e.ko.includes('인증'), 'certified does not necessarily mean notarized');
assert(WORDS.electronically.e.ko.includes('전자'), 'electronic submission is not necessarily online');
assert(EX2.headline.en.includes('front-page headline'), 'headline example should use natural phrasing');
console.log(JSON.stringify({chunks:DECK.length,prompts:PROMPTS.length,dialogueLines:EPISODES.flatMap(e=>e.scenes.flatMap(s=>s.lines)).length,
  examples:Object.values(WORDS).filter(w=>w.e).length + Object.keys(EX2).length, guidedTurns:GUIDED_TURNS.length}));
