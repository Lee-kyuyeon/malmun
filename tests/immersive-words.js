const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>{if(!localStorage.getItem('malmun.v1'))localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+process.argv[2]);
  await p.evaluate(()=>{
    S.words={};S.wordCache={};S.cards={};S.focusUnit='A1·카페·식당';session=buildConversationSession();rememberSession(0);
    const box=document.querySelector('#app');box.replaceChildren();
    box.append(immersiveWordTap("We're gonna run out of xylophonese.",{en:"We're gonna run out of xylophonese.",ko:'곧 생소한 것이 떨어져요.'}));
  });
  const tokens=p.locator('.immersive-word-tokens');
  await tokens.getByRole('button',{name:'gonna 모르는 표현으로 담기'}).click();
  assert((await p.locator('.sheet').innerText()).includes('going to의 구어체'));
  assert.deepStrictEqual(await p.evaluate(()=>({saved:hasWord('gonna'),ids:session.immersiveWords,pending:S.pendingSession.immersiveWords,misses:S.words.gonna.misses})),
    {saved:true,ids:['gonna'],pending:['gonna'],misses:0});
  await p.evaluate(()=>closeSheet());
  await tokens.getByRole('button',{name:'gonna 모르는 표현으로 담기'}).click();
  assert.equal(await p.evaluate(()=>S.words.gonna.misses),0,'repeated marking is not another mistake');
  assert.equal(await p.evaluate(()=>session.newWords.filter(w=>w==='gonna').length),1);
  await p.evaluate(()=>closeSheet());

  await tokens.getByRole('button',{name:'여러 단어 선택'}).click();
  await tokens.getByRole('button',{name:'run 모르는 표현으로 담기'}).click();
  await tokens.getByRole('button',{name:'of 모르는 표현으로 담기'}).click();
  await tokens.getByRole('button',{name:'선택한 표현 담기'}).click();
  assert((await p.locator('.sheet').innerText()).includes('run out of'));
  await p.getByRole('textbox',{name:'표현의 뜻'}).fill('다 떨어지다');
  await p.getByRole('button',{name:'뜻 저장'}).click();
  assert.equal(await p.evaluate(()=>wordEntry('run out of').ko),'다 떨어지다');
  assert.equal(await p.evaluate(()=>immersiveWordsForSession(session).map(x=>x.w).includes('run out of')),true);
  assert.equal(await p.evaluate(()=>S.words['run out of'].src.en),"We're gonna run out of xylophonese.");
  await p.evaluate(()=>{S.words['run out of'].stage=2;S.cards['w:run out of']={s:2,d:5,due:0,reps:1,lapses:0,last:0};});
  assert.equal(await p.evaluate(()=>wordStepFor('run out of').type),'wordmean','phrases must not enter the single-word cloze');
  assert.equal(await p.evaluate(()=>wordStage('run out of')),1,'phrase stage reflects the available meaning exercise');
  await p.evaluate(()=>{S.words['run out of'].stage=5;S.words['run out of'].best=5;setStage('run out of',true);});
  assert.deepStrictEqual(await p.evaluate(()=>({visible:wordStage('run out of'),stored:S.words['run out of'].stage,best:S.words['run out of'].best,next:wordStepFor('run out of').type})),
    {visible:1,stored:5,best:5,next:'wordmean'},'legacy stored progress is preserved without displaying unperformed production stages');
  await p.evaluate(()=>closeSheet());

  await p.evaluate(()=>{const src={en:'We ran out of oat milk.',ko:'오트밀크가 다 떨어졌어요.'};const el=immersiveWordTap(src.en,src);el.id='curated-scene';document.querySelector('#app').append(el);});
  const curated=p.locator('#curated-scene');
  await curated.getByRole('button',{name:'여러 단어 선택'}).click();
  await curated.getByRole('button',{name:'ran 모르는 표현으로 담기'}).click();
  await curated.getByRole('button',{name:'of 모르는 표현으로 담기'}).click();
  await curated.getByRole('button',{name:'선택한 표현 담기'}).click();
  assert((await p.locator('.sheet').innerText()).includes('~이 다 떨어졌다'),'the reviewed listening phrase has an offline meaning');
  assert.equal(await p.getByRole('textbox',{name:'표현의 뜻'}).count(),0,'reviewed meanings do not require a user-provided definition');
  await p.evaluate(()=>closeSheet());

  await tokens.getByRole('button',{name:'xylophonese. 모르는 표현으로 담기'}).click();
  assert.equal(await p.evaluate(()=>hasWord('xylophonese')),true);
  assert.equal(await p.evaluate(()=>wordEntry('xylophonese')),null,'unknown means pending, not an invented definition');
  assert.equal(await p.evaluate(()=>immersiveWordsForSession(session).some(x=>x.w==='xylophonese')),false);
  await p.evaluate(()=>{closeSheet();session=null;deckMode='words';wordScope='mine';location.hash='#deck';route();});
  const pending=p.getByRole('button',{name:'xylophonese 단어 카드'});
  await pending.waitFor();assert((await pending.innerText()).includes('뜻 미정'));
  await pending.click();
  await p.getByRole('textbox',{name:'표현의 뜻'}).fill('내가 적은 뜻');
  await p.getByRole('button',{name:'뜻 저장'}).click();
  assert.equal(await p.evaluate(()=>wordEntry('xylophonese').ko),'내가 적은 뜻');
  assert.equal(await p.evaluate(()=>wordCard('w:xylophonese').ko),'내가 적은 뜻');
  await p.evaluate(()=>{closeSheet();flushSave();const before=JSON.stringify(S);S=hydrate(JSON.parse(before));});
  assert.equal(await p.evaluate(()=>wordEntry('xylophonese').ko),'내가 적은 뜻','manually supplied meaning survives stored-state hydration');
  assert.equal(await p.evaluate(()=>contextsFor('run out of').some(x=>x.en.includes('xylophonese'))),true,'selected contexts survive hydration');
  assert.equal(await p.evaluate(()=>{S.words={};return contextsFor('run out of').some(x=>x.en.includes('xylophonese'));}),false,'cached contexts must not leak across restored learner states');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepStrictEqual(errors,[]);
  await context.close();console.log('immersive word marking, phrases, pending meanings and review PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
