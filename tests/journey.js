const { chromium, devices } = require('playwright');
const assert = require('assert');
const base = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ ...devices['Pixel 7'] });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.getByRole('button', { name:'수준 고르기' }).click();
    await page.getByRole('button', { name:'입문 · 짧은 인사부터' }).click();
    assert.equal(await page.evaluate(() => S.level), 'A1');
    assert((await page.locator('.daily-plan').innerText()).includes('상대의 말을 듣고 내 이야기를 나눠요'));
    assert((await page.locator('.learning-focus').innerText()).includes('이번 주제'));
    assert((await page.locator('.learning-focus').innerText()).includes('다른 대화에서 다시'));
    assert.deepStrictEqual(await page.locator('nav.tabs a').allTextContents(), ['홈','학습 둘러보기','표현함','나']);
    await page.setViewportSize({width:320, height:700});
    await page.locator('nav a[data-tab="explore"]').focus();
    await page.keyboard.press('Enter');
    await page.locator('[data-explore="integrated"]').waitFor();
    assert(await page.getByRole('heading',{name:'학습 둘러보기'}).isVisible());
    assert.equal(await page.locator('[data-explore]').count(),5, 'all four resources and the secondary start remain available');
    assert.equal(await page.locator('[data-explore]').last().getAttribute('data-explore'),'integrated', 'the main learning start follows the resource list');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'explore fits a narrow screen');
    for (const [selector, hash] of [['course','#course'],['listen','#abroad'],['talk','#talk']]) {
      await page.locator(`[data-explore="${selector}"]`).click();
      await page.waitForFunction(expected => location.hash === expected, hash);
      assert.equal(await page.locator('nav a[data-tab="explore"]').getAttribute('aria-current'), 'page');
      await page.locator('nav a[data-tab="home"]').click();
      await page.locator('nav a[data-tab="explore"]').click();
    }
    await page.locator('[data-explore="words"]').click();
    await page.waitForFunction(()=>location.hash==='#deck');
    assert.equal(await page.getByRole('button',{name:'단어',exact:true}).getAttribute('aria-pressed'),'true');
    await page.evaluate(() => { location.hash = '#practice'; });
    await page.waitForFunction(() => location.hash === '#abroad');
    assert.equal(await page.locator('.practice-seg [data-mode="listen"]').getAttribute('aria-pressed'),'true','the unified practice entry opens scene learning');
    await page.locator('.practice-seg [data-mode="talk"]').click();
    await page.waitForFunction(() => location.hash === '#talk');
    assert.equal(await page.locator('nav a[data-tab="explore"]').getAttribute('aria-current'), 'page');
    await page.locator('nav a[data-tab="home"]').click();
    await page.evaluate(() => { const d = ensureDaily(); d.done.push('session'); save(); route(); });
    assert((await page.locator('.daily-plan').innerText()).includes('이번 학습을 마쳤어요'));
    assert((await page.locator('.daily-plan .cta').innerText()).includes('한 번 더 연습하기'));
    assert.equal(await page.locator('#missions [data-m="session"]').count(), 0);
    await page.evaluate(() => { ensureDaily().done = []; save(); route(); });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'home fits mobile width');
    await page.waitForTimeout(600);
    if (await page.locator('.sheet').count()) await page.evaluate(() => closeSheet());
    await page.evaluate(() => { S.pending = []; save(); });
    const sizes = await page.evaluate(() => {
      S.settings.goal = 10; const short = buildSession().steps.filter(step => step.type === 'listen').length;
      S.settings.goal = 30; const medium = buildSession().steps.filter(step => step.type === 'listen').length;
      S.settings.goal = 50; return [short, medium];
    });
    assert.deepStrictEqual(sizes, [2, 4], 'shorter daily goals reduce session size');
    await page.locator('.daily-plan .cta').click();
    await page.waitForFunction(() => session && session.steps.length > 0);
    assert((await page.locator('.step-purpose').innerText()).includes('대화 1/3'));
    assert((await page.locator('.step-purpose').innerText()).includes(await page.evaluate(() => session.integrated.goal)));
    assert.equal(await page.evaluate(() => session.steps.filter(step=>step.type === 'conversation').length), 3);

    const start = await page.evaluate(() => ({ step:session.steps[0].id, count:session.steps.length }));
    if(await page.locator('#conversation-transcript').isHidden()){await page.getByText('도움 받기 · 선택').click();await page.getByRole('button',{name:'영어 보기'}).click();}
    await page.locator('textarea[aria-label="직접 답하기"]').fill('That sounds good.');
    await page.getByRole('button',{name:'답 확인하기'}).click();
    await page.getByRole('button',{name:'다음 대화'}).click();
    const stored = await page.evaluate(() => ({ xp:S.xp, i:S.pendingSession.i }));
    assert.equal(stored.i, 1);
    await page.reload();
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => session.i), 1, 'reload resumes the next step');
    assert.equal(await page.evaluate(() => S.xp), stored.xp, 'reload does not repeat the answer reward');
    await page.locator('.topbar .x').click();
    await page.waitForTimeout(200);
    assert((await page.locator('.daily-plan .cta').innerText()).includes('2/' + start.count));
    assert((await page.locator('.learning-focus').innerText()).includes('이어서'));
    await page.evaluate(() => { wordOnlyNext = true; location.hash = '#learn'; });
    await page.getByText('이어 할 학습이 있어요').waitFor();
    await page.getByRole('button', {name:'이어서 학습하기'}).click();
    assert.equal(await page.evaluate(() => session.i), 1, 'switching courses must preserve the pending session');
    await page.locator('.topbar .x').click();
    await page.waitForTimeout(600);
    if (await page.locator('.sheet').count()) await page.evaluate(() => closeSheet());
    await page.locator('.daily-plan .cta').click();
    await page.waitForFunction(() => session && session.i === 1);
    assert.equal(await page.evaluate(() => session.i), 1);

    await page.evaluate(() => { location.hash = '#talk'; });
    await page.waitForTimeout(300);
    await page.getByRole('button', { name:/카페에서 주문 연습/ }).click();
    await page.waitForFunction(() => location.hash === '#guided');
    await page.locator('.task .opt').first().waitFor();
    for (const reply of ['Can I have a coffee, please?', 'A small one, please.', 'To go, please.']) {
      await page.getByRole('button', { name:reply, exact:true }).click();
      await page.locator('.actionbar button.primary').click();
    }
    assert((await page.locator('#app').innerText()).includes('주문 연습을 마쳤어요'));
    const downloadPromise = page.waitForEvent('download');
    await page.evaluate(() => { S.settings.studyTime = 'morning'; downloadStudyReminder(); });
    const download = await downloadPromise;
    const calendar = require('fs').readFileSync(await download.path(), 'utf8');
    assert(calendar.includes('RRULE:FREQ=DAILY') && calendar.includes('BEGIN:VALARM') && /DTSTAMP:\d{8}T\d{6}Z/.test(calendar));

    await page.evaluate(() => {
      S.pendingSession = null;
      session = {steps:[{type:'recall',id:'c01'}],i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false};
      renderStep();
    });
    const beforeWords = await page.evaluate(() => JSON.stringify(S.words || {}));
    await page.locator('#answer').fill('I would like coffee');
    await page.locator('.actionbar button').getByText('확인', {exact:true}).click();
    assert((await page.locator('#app').innerText()).includes('다른 표현'));
    await page.getByRole('button', {name:'다른 말로 뜻을 전했어요'}).click();
    assert((await page.locator('.fb').innerText()).includes('직접 연습했어요'));
    assert.equal(await page.evaluate(() => !!S.cards.c01), false, 'self-assessed answer must not be recorded as verified recall');
    assert.equal(await page.evaluate(() => JSON.stringify(S.words || {})), beforeWords, 'an alternate answer must not automatically add missed words');
    await page.evaluate(() => {
      S.sessions = 0; S.level = 'B1'; S.pendingSession = null;
      session = {steps:[{type:'listen',id:'c01'}],i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false,firstAnswers:[false,false]};
      renderStep();
    });
    await page.locator('.opt:not([data-id="c01"])').first().click();
    await page.getByRole('button', {name:'수준 바꾸기'}).click();
    await page.locator('.sheet').getByRole('button', {name:'기초', exact:true}).click();
    assert.equal(await page.evaluate(() => S.level), 'A2', 'difficulty suggestion must require a deliberate choice');
    assert.equal(await page.evaluate(() => S.pendingSession.i), 1, 'level choice must preserve session progress');
    await page.evaluate(() => {
      S.words = S.words || {}; S.words.reservation = {added:0,misses:0,stage:5};
      llm.engine = {}; llmJSON = () => new Promise(resolve => { window.resolveOldAnswer = resolve; });
      session = {steps:[{type:'wordmake',id:'w:reservation'}],i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false};
      renderStep();
    });
    await page.locator('#answer').fill('I have a reservation');
    await page.locator('.actionbar button').getByText('확인', {exact:true}).click();
    await page.waitForFunction(() => typeof window.resolveOldAnswer === 'function');
    await page.evaluate(() => {
      session = {steps:[{type:'listen',id:'c02'}],i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false};
      renderStep();
      window.resolveOldAnswer({ok:true});
    });
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => session.total), 0, 'an old AI answer must not score a new session');
    assert.equal(await page.locator('.fb').count(), 0, 'an old AI answer must not render in a new session');

    const isolated = await page.evaluate(async () => {
      const pending = []; llmJSON = () => new Promise(resolve => pending.push(resolve));
      startTalk(SCENARIOS[0]); startTalk(SCENARIOS[1]);
      pending[0]({reply:'Old reply',reply_ko:'',missions_done:[]});
      await new Promise(resolve => setTimeout(resolve, 20));
      const result = { scene:talk.sc.id, turns:talk.turns.length, oldVisible:document.body.innerText.includes('Old reply') };
      pending[1]({reply:'New reply',reply_ko:'',missions_done:[]});
      await new Promise(resolve => setTimeout(resolve, 20));
      return result;
    });
    assert.deepStrictEqual(isolated, {scene:'hotel',turns:0,oldVisible:false});
    await page.evaluate(() => {
      llm.engine = null;
      session = {steps:[{type:'recall',id:'c01'},{type:'wordmean',id:'w:reservation'}],i:2,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false,wordOnly:true};
      renderRecap();
    });
    assert((await page.locator('.recap-learning').first().innerText()).includes('카페·식당'));
    assert((await page.locator('.recap-learning').last().innerText()).includes('reservation'));
    assert.equal(await page.evaluate(() => !!(document.querySelector('.recap-learning').compareDocumentPosition(document.querySelector('.recap-reward')) & Node.DOCUMENT_POSITION_FOLLOWING)), true, 'learning summary appears before XP');
    assert.deepStrictEqual(errors, []);

    await context.close();
    console.log('onboarding, first speaking, resume and guided practice: PASS');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
