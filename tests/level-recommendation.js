const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7']});
  await context.addInitScript(()=>{if(!localStorage.getItem('malmun.v1'))localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'B1',xp:42,cards:{legacy:{s:2}}}));});
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Storage persistence is only guaranteed for the HTTP(S) app origin;
  // file:// storage can disappear on reload in Chromium.
  const target=process.argv[2];await page.goto(/^https?:\/\//.test(target)?target:'file://'+target);
  await page.evaluate(()=>{S.level='B1';S.levelDifficulty=null;});
  assert.equal(await page.evaluate(()=>recordLevelDifficulty('not-a-rating','B1',100)),false,'unrecognised input must not be recorded');
  assert.equal(await page.evaluate(()=>recordLevelDifficulty('easy','B2',100)),false,'only the selected common level can collect reports');
  await page.evaluate(()=>{recordLevelDifficulty('easy','B1',100);recordLevelDifficulty('easy','B1',200);});
  assert.equal(await page.evaluate(()=>getLevelSuggestion('B1',300)),null,'fewer than three reports cannot trigger a suggestion');
  await page.evaluate(()=>recordLevelDifficulty('okay','B1',300));
  assert.deepStrictEqual(await page.evaluate(()=>getLevelSuggestion('B1',300)),{level:'B2',direction:'easy'});
  assert.equal(await page.evaluate(()=>S.level),'B1','a suggestion must never change the common level');
  assert.equal(await page.evaluate(()=>resolveLevelSuggestion('later',400)),true);
  assert.equal(await page.evaluate(()=>S.level),'B1','deferring must not change the common level');
  assert.equal(await page.evaluate(()=>getLevelSuggestion('B1',400+7*86400000-1)),null,'deferral lasts seven days');
  assert.deepStrictEqual(await page.evaluate(()=>getLevelSuggestion('B1',400+7*86400000)),{level:'B2',direction:'easy'});
  assert.equal(await page.evaluate(()=>resolveLevelSuggestion('accept',400+7*86400000)),true);
  assert.equal(await page.evaluate(()=>S.level),'B2','only explicit acceptance changes the shared level');
  assert.equal(await page.evaluate(()=>S.levelDifficulty.responses.length),0,'old reports cannot repeat an accepted suggestion');
  assert.deepStrictEqual(await page.evaluate(()=>({xp:S.xp,cards:S.cards})),{xp:42,cards:{legacy:{s:2}}},'existing learning data must remain intact');
  await page.evaluate(()=>{S.level='A1';S.levelDifficulty=null;['hard','hard','okay'].forEach((x,i)=>recordLevelDifficulty(x,'A1',1000+i));});
  assert.equal(await page.evaluate(()=>getLevelSuggestion('A1',1003)),null,'A1 cannot suggest a lower level');
  await page.evaluate(()=>{S.level='C1';S.levelDifficulty=null;['easy','easy','okay'].forEach((x,i)=>recordLevelDifficulty(x,'C1',1000+i));});
  assert.equal(await page.evaluate(()=>getLevelSuggestion('C1',1003)),null,'C1 cannot suggest a higher level');
  await page.evaluate(()=>{S.level='A2';S.levelDifficulty={responses:[{level:'B1',value:'easy',at:1},{level:'B1',value:'easy',at:2},{level:'B1',value:'easy',at:3}]};});
  assert.equal(await page.evaluate(()=>getLevelSuggestion('A2',2000)),null,'reports at another level cannot cause a recommendation');
  await page.evaluate(()=>{S.levelDifficulty={responses:'bad data'};recordLevelDifficulty('hard','A2',2000);});
  assert.deepStrictEqual(await page.evaluate(()=>S.levelDifficulty.responses),[{level:'A2',value:'hard',at:2000}],'malformed optional prior data is handled safely');
  await page.evaluate(()=>flushSave());
  const saved=await page.evaluate(()=>{const x=JSON.parse(localStorage.getItem('malmun.v1'));return {level:x.level,xp:x.xp,responses:x.levelDifficulty.responses};});
  const expected={level:'A2',xp:42,responses:[{level:'A2',value:'hard',at:2000}]};
  assert.deepStrictEqual(saved,expected,'feedback must actually reach localStorage before reload');
  await page.reload();
  assert.deepStrictEqual(await page.evaluate(()=>({level:S.level,xp:S.xp,responses:S.levelDifficulty?.responses})),expected,'optional feedback survives reload with older data');
  assert.deepStrictEqual(await page.evaluate(()=>{const x=JSON.parse(localStorage.getItem('malmun.v1'));return {level:x.level,xp:x.xp,responses:x.levelDifficulty?.responses};}),expected,'stored feedback remains intact after reload');
  assert.deepStrictEqual(errors,[]);
  await context.close();console.log('level recommendation PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
