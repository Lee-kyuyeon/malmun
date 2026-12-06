// Audit the fixed learner-facing English content against the same token lookup used by the app.
// Unmatched tokens are candidates: they include inflections, proper names and numbers.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({S:{wordCache:{}}});
const sources = ['content.js','content-goals.js','content-examples.js','content-abroad.js','content-climb.js','js/words.js','js/talk.js'];
vm.runInContext(sources.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n') + `
this.coverage = (() => {
  const proper = new Set('westlake fremont marcus riley capitol dana incheon lynnwood olivia priya rainier seattle tokyo'.split(' '));
  const candidateKind = word => {
    if (proper.has(word)) return {kind:'proper_name'};
    const stems = [word.replace(/ies$/,'y'),word.replace(/(ed|es|s|ing)$/,''),word.replace(/s$/,''),word.replace(/(ed|ing)$/,'e'),word.replace(/(.)\\1(ed|ing)$/,'$1')];
    const matches = [...new Set(stems.filter(s=>s!==word && WORDS[s]))];
    return matches.length === 1 ? {kind:'possible_inflection',headword:matches[0]} : {kind:'needs_review'};
  };
  const groups = {
    chunks: DECK.flatMap(c => [c.en, ...(c.alts || [])]),
    prompts: PROMPTS.map(p => p.en),
    listening: EPISODES.flatMap(e => e.scenes.flatMap(s => [...s.lines.map(l=>l.en), ...s.opts.map(o=>o[0]), ...(s.keys || [])])),
    guided: GUIDED_TURNS.flatMap(t=>[t.prompt,t.reply,...t.options.map(o=>o[0])]),
    examples: Object.values(WORDS).filter(w=>w.e).map(w=>w.e.en).concat(Object.values(EX2).map(e=>e.en)),
    climb: CLIMB_SEASONS.flatMap(s => s.marks.flatMap(m=>[m.en,m.ex]))
  };
  return Object.fromEntries(Object.entries(groups).map(([name,lines])=>{
    const missing = new Map(); let eligible=0, found=0;
    lines.filter(Boolean).forEach(text=>toks(text).forEach(token=>{
      if (!/^[a-z]{2,}$/.test(token) || FUNC_WORDS.has(token) || WORD_IGNORE.includes(token)) return;
      eligible++; if (lookupTok(token)) { found++; return; }
      if (!missing.has(token)) missing.set(token,{count:0,example:text}); missing.get(token).count++;
    }));
    return [name,{lines:lines.length,eligible,found,missing:[...missing].map(([word,data])=>({word,...candidateKind(word),...data})).sort((a,b)=>b.count-a.count || a.word.localeCompare(b.word))}];
  }));
})();`, ctx);
console.log(JSON.stringify(ctx.coverage,null,2));
