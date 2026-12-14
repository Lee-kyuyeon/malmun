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
      session=buildConversationSession(); session.i=2; renderStep();
      return {selected, future:!!future, wrongSource:!!wrongSource, crossLevel:!!crossLevel, unit:session.unit.id};
    });
    assert.equal(result.selected,'A2·취미·여가');
    assert.equal(result.unit,result.selected);
    assert.equal(result.future,false);
    assert.equal(result.wrongSource,false);
    assert.equal(result.crossLevel,false);
    const invitation=page.locator('.review-invitation');
    assert(await invitation.isVisible());
    assert((await invitation.innerText()).includes('다른 답도 괜찮고'));
    assert(!(await invitation.innerText()).includes('Sounds good'));
    console.log('transfer review PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
