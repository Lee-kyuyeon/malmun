const {chromium} = require('playwright');
const assert = require('assert');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => localStorage.setItem('malmun.v1', JSON.stringify({v:6,onboarded:true,level:'A2'})));
    await page.goto('file://' + process.argv[2]);
    const result = await page.evaluate(() => {
      S.level='A2'; S.focusUnit=null; S.rotation.A2='A2·스몰토크';
      const source='A2·스몰토크', text='Sounds good';
      S.conversationReviews=[{text,unit:source,due:Date.now()-1}];
      const curriculum=buildCurriculum();
      const selected=conversationReviewCandidate(curriculum)?.unit.id;
      S.conversationReviews[0].due=Date.now()+86400000;
      const future=conversationReviewCandidate(curriculum);
      S.conversationReviews=[{text,unit:'A1·카페·식당',due:0}];
      const wrongSource=conversationReviewCandidate(curriculum);
      S.level='B2'; S.rotation.B2='B2·쇼핑';
      S.conversationReviews=[{text:"I'm up for it",unit:'B1·스몰토크',due:0}];
      const crossLevel=conversationReviewCandidate(buildCurriculum());
      S.level='A2';
      S.conversationReviews=[{text,unit:source,due:Date.now()-1}];
      session=buildConversationSession(); rememberSession(0); renderStep();
      return {selected, future:!!future, wrongSource:!!wrongSource, crossLevel:!!crossLevel, unit:session.unit.id, steps:session.steps.map(s=>({turn:s.turn,episodeId:s.episodeId||null}))};
    });
    assert.equal(result.selected,'A2·취미·여가');
    assert.equal(result.unit,result.selected);
    assert.equal(result.future,false);
    assert.equal(result.wrongSource,false);
    assert.equal(result.crossLevel,false);
    assert.equal(result.steps.length,4);
    assert.equal(result.steps[0].episodeId,'beginner-a2','the reviewed unit begins with its linked scene');
    assert.deepStrictEqual(result.steps.slice(1).map(s=>s.turn),[0,1,2]);
    const answerAndContinue=async(answer,last=false)=>{
      await page.locator('textarea[aria-label="직접 답하기"]').fill(answer);
      await page.getByRole('button',{name:'답 확인하기'}).click();
      if(await page.getByRole('button',{name:'다른 답으로 계속'}).count())await page.getByRole('button',{name:'다른 답으로 계속'}).click();
      await page.getByRole('button',{name:last?'대화 마치기':'다음 대화'}).click();
    };
    await answerAndContinue('It was nice.'); // Actual episode scene.
    await answerAndContinue('I like movies.'); // First turn of the selected unit.
    await answerAndContinue('That works for me.'); // Second turn of the selected unit.
    const invitation=page.locator('.review-invitation');
    assert(await invitation.isVisible());
    assert((await invitation.innerText()).includes('다른 답도 괜찮고'));
    assert(!(await invitation.innerText()).includes('Sounds good'));
    await answerAndContinue('Sounds good.',true);
    const completed=await page.evaluate(()=>({history:S.integratedHistory.at(-1),reviews:S.conversationReviews}));
    assert.equal(completed.history.unit,'A2·취미·여가');
    assert.equal(completed.history.speak.length,4,'the linked scene and all three unit turns were completed');
    assert(completed.reviews.some(x=>x.text==='Sounds good' && x.unit==='A2·취미·여가' && x.due>Date.now()),'using the old expression in the new context schedules a future review');
    console.log('transfer review PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
