const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  for(const finishAll of [false,true]){
   const page=await browser.newPage({...devices['Pixel 7'],viewport:{width:320,height:700}}),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'B1'})));
   const input=process.argv[2];await page.goto(/^https?:\/\//.test(input)?input:'file://'+input);
   const before=await page.evaluate(finishAll=>{
    history.replaceState(null,'','#learn');
    S.legacyCompletedUnits={};
    const units=buildCurriculum().units.filter(unit=>unit.lvl==='A1');
    const target=units.find(unit=>unit.id==='A1·카페·식당');
    if(finishAll)for(const unit of units)if(unit.id!==target.id)S.legacyCompletedUnits[unit.id]=true;
    S.focusUnit=target.id;session=buildConversationSession();
    const snapshot={level:S.level,unitComplete:session.unit.complete,remaining:buildCurriculum().units.filter(unit=>unit.lvl==='A1' && !unit.complete).map(unit=>unit.status)};
    S.legacyCompletedUnits[target.id]=true;
    session.i=session.steps.length;renderRecap();
    return snapshot;
   },finishAll);
   assert.equal(before.level,'B1');assert.equal(before.unitComplete,false);
   if(!finishAll)assert(before.remaining.length>1 && before.remaining.every(status=>status==='skipped'),'other uncompleted prior-level units must reproduce the skipped state');
   else assert.equal(before.remaining.length,1,'the positive case has just one remaining prior-level unit');
   const text=await page.locator('#app').innerText();
   const awards=await page.evaluate(()=>S.ledger.filter(item=>item.r.includes('A1')));
   if(finishAll){
    assert(text.includes('A1 수준 학습 이수!'));
    assert(awards.some(item=>item.r==='A1 수준 학습 이수' && item.n===30),'actual level completion keeps its completion reward');
   }else{
    assert(text.includes('A1 · 카페·식당') && text.includes('단원 완료!'));
    assert(!text.includes('A1 수준 학습 이수!'),'skipped units are not presented as completed');
    assert(awards.some(item=>item.r==='A1 · 카페·식당 단원 완료' && item.n===10),'the completed unit receives its normal reward');
    assert(!awards.some(item=>item.r==='A1 수준 학습 이수'),'skipped units cannot trigger the level completion reward');
   }
   assert.deepStrictEqual(errors,[]);await page.close();
  }
  console.log('prior-level completion and skipped units: PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
