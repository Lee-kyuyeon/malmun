const {chromium, devices} = require('playwright');
const assert = require('assert');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({...devices['Pixel 7'], viewport:{width:320,height:700}});
    await context.addInitScript(() => localStorage.setItem('malmun.v1', JSON.stringify({v:6,onboarded:true,level:'A1'})));
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('file://' + process.argv[2]);
    if (await page.evaluate(() => typeof TASK_BRANCHES === 'undefined')) {
      await page.addScriptTag({path:path.join(path.dirname(process.argv[2]),'js/task-branches.js')});
    }
    const inventory = await page.evaluate(() => {
      const entries = Object.entries(TASK_BRANCHES);
      const invalid = entries.filter(([id, branches]) => {
        const lesson = conversationFor(id), variants = Object.values(branches);
        return !lesson || lesson.branches !== branches || !lesson.branchOptional || variants.length < 2 ||
          variants.some(b => !b.label || !b.sample || !b.sampleKo ||
            (b.turns && (b.turns.length !== lesson.turns.length - 1 || b.turns.some(t => t.length !== 4 || t.some(x => typeof x !== 'string' || !x.trim())))));
      }).map(([id]) => id);
      const levels = ['A1','A2','B1','B2','C1'].map(l => entries.filter(([id]) => id.startsWith(l+'·')).length);
      return {invalid,levels,prior:conversationFor('B1·스몰토크').branches.decline.turns[0][0]};
    });
    assert.deepStrictEqual(inventory.invalid, []);
    assert.deepStrictEqual(inventory.levels, [2,2,2,2,2]);
    assert.equal(inventory.prior, 'No problem. Would another day be better?', 'existing branch is not replaced');

    // The new choices do not trap learners whose answer has a different meaning.
    for (const fallback of [false,true]) {
      await page.evaluate(() => {
        S.level='A1'; S.focusUnit='A1·집·생활'; S.pendingSession=null;
        session=buildConversationSession(); say=async()=>false; renderStep();
      });
      await page.locator('textarea[aria-label="직접 답하기"]').fill('The door is locked.');
      await page.getByRole('button',{name:'답 확인하기'}).click();
      assert.equal(await page.getByRole('button',{name:'다음 대화'}).isEnabled(),true,'new branch selection is optional');
      assert((await page.locator('.conversation-review').innerText()).includes('답변을 해석하지 않은 기본 대본'));
      if (fallback) await page.getByRole('button',{name:'다른 답으로 계속'}).click();
      await page.getByRole('button',{name:'다음 대화'}).click();
      await page.waitForFunction(() => !document.querySelector('#conversation-transcript')?.hidden);
      assert((await page.locator('#conversation-transcript').innerText()).includes('Oh, which light is it?'), 'no selection must use the disclosed default script');
      assert.equal(await page.evaluate(() => session.storyIntent || ''),fallback ? '__other' : '');
    }

    // Linked overseas scenes precede the original unit. Complete every one
    // through the UI before checking the unit's own branches.
    async function finishPrelude(unitId) {
      while (await page.evaluate(unit => session.steps[session.i].id!==unit,unitId)) {
        const current=await page.evaluate(()=>session.steps[session.i]);
        assert(current.episodeId,'the preceding scene must have a source episode');
        const prelude=await page.evaluate(({episodeId,turn})=>{
          const lesson=unifiedEpisodeLesson(episodeId);
          return lesson && lesson.turns[turn] && lesson.turns[turn][2];
        },current);
        assert(prelude,'the linked scene must contain a curated learner response');
        await page.locator('textarea[aria-label="직접 답하기"]').fill(prelude);
        await page.getByRole('button',{name:'답 확인하기'}).click();
        await page.getByRole('button',{name:'다음 대화'}).click();
        assert.equal(await page.evaluate(()=>session.storyIntent || ''),'','a preceding scene must not choose a unit branch');
      }
      const next=await page.evaluate(()=>session.steps[session.i]);
      assert.equal(next.id,unitId,'the linked scene must lead to the original unit');
      assert.equal(next.turn,0,'all original unit turns must remain available');
    }

    // A variant is chosen explicitly; unchosen paths remain the original script.
    const cases = await page.evaluate(() => Object.entries(TASK_BRANCHES).map(([id,branches]) => {
      const key = Object.keys(branches).find(k => branches[k].turns);
      return {id,key,label:branches[key].label,first:branches[key].sample,expected:branches[key].turns[0][0]};
    }));
    for (const {id,key,label,first,expected} of cases) {
      await page.evaluate(({id}) => {
        S.level=id.split('·')[0]; S.focusUnit=id; S.pendingSession=null;
        session=buildConversationSession(); say=async()=>false; renderStep();
      }, {id});
      await finishPrelude(id);
      await page.locator('textarea[aria-label="직접 답하기"]').fill(first);
      await page.getByRole('button',{name:'답 확인하기'}).click();
      await page.getByRole('button',{name:label,exact:true}).click();
      await page.getByRole('button',{name:'다음 대화'}).click();
      await page.waitForFunction(() => !document.querySelector('#conversation-transcript')?.hidden);
      assert((await page.locator('#conversation-transcript').innerText()).includes(expected), `${id} should use the chosen reply`);
      assert.equal(await page.evaluate(() => session.storyIntent),key, `${id} should keep only the chosen intent`);
      assert.equal(await page.evaluate(answer => JSON.stringify(S.pendingSession).includes(answer), first),false, 'raw learner answers must not be persisted');
      assert((await page.locator('.conversation-task [role="status"]').first().innerText()).includes('재생하지 못했어요'), 'failed audio must reveal a usable transcript');
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    assert.deepStrictEqual(errors, []);
    await context.close();
    console.log('task branches: PASS');
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exit(1);});
