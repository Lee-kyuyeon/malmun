const { chromium, devices } = require('playwright');
const file = 'file://' + process.argv[2]; const out = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('malmun.v1')) localStorage.setItem('malmun.v1', JSON.stringify({onboarded:true})); } catch(e){} }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(file); await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/home.png' });
  // run a learn session: answer every step generically
  await p.evaluate(() => { location.hash = '#learn'; }); await p.waitForTimeout(400);
  for (let k = 0; k < 40; k++) {
    if (await p.$('.big')) break;
    const current = await p.evaluate(()=>session && session.steps[session.i]?.type);
    if (current === 'conversation') { const last=await p.evaluate(()=>session.i===session.steps.length-1); await p.locator('textarea[aria-label="직접 답하기"]').fill('That sounds good.'); await p.getByRole('button',{name:'답 확인하기'}).click(); if(await p.getByRole('button',{name:'갈 수 있어요'}).count())await p.getByRole('button',{name:'갈 수 있어요'}).click(); await p.getByRole('button',{name:last?'대화 마치기':'다음 대화'}).click(); continue; }
    if (current === 'integratedListen') { await p.getByRole('button',{name:'글로 보기'}).click(); const correct=await p.evaluate(()=>{const st=session.steps[session.i],t=sceneForUnit(st.id).turns[st.turn];return st.turn?t.answer:t.ko;}); await p.getByRole('button',{name:correct,exact:true}).click(); await p.locator('.actionbar button:has-text("다음")').click(); continue; }
    if (current === 'integratedWord') { const meaning=await p.evaluate(()=>wordCard(session.steps[session.i].id).ko); await p.getByRole('button',{name:'뜻 떠올리기'}).click(); await p.getByRole('button',{name:meaning,exact:true}).click(); await p.locator('.actionbar button:has-text("다음")').click(); continue; }
    if (current === 'integratedRecall') { const word=await p.evaluate(()=>wordCard(session.steps[session.i].id).en); await p.locator('#answer').fill(word); await p.locator('.actionbar button:has-text("확인")').click(); await p.locator('.actionbar button:has-text("다음")').click(); continue; }
    if (current === 'integratedSpeak') { await p.locator('textarea[aria-label="직접 답하기"]').fill('I would like some tea.'); await p.getByRole('button',{name:'답 확인하기'}).click(); await p.locator('.actionbar button:has-text("다음")').click(); continue; }
    const scene = await p.evaluate(() => session && session.steps[session.i]?.type === 'scene' ? sceneForUnit(session.steps[session.i].id)?.turns[session.steps[session.i].turn]?.answer : null);
    const opt = scene ? p.getByRole('button',{name:scene,exact:true}) : p.locator('.opt:not([disabled])').first(); if (await opt.count() && await opt.isEnabled()) await opt.click();
    const tile = await p.$('.tiles:not(.slot) .tile:not([disabled])');
    if (tile) { while (await p.$('.tiles:not(.slot) .tile:not([disabled])')) await p.click('.tiles:not(.slot) .tile:not([disabled])'); await p.click('button.primary:has-text("확인")'); }
    const ta = await p.$('#answer:not([disabled])'); if (ta) { await ta.fill('Can I get the check please'); await p.click('button.primary:has-text("확인")'); }
    const compare = await p.$('button:has-text("예문 다시 익히기")'); if (compare) await compare.click();
    const shadow = await p.$('button.primary:has-text("세 번 따라 했어요")'); if (shadow) await shadow.click();
    if (k === 2) await p.screenshot({ path: out + '/learn.png' });
    const next = await p.$('button.primary:has-text("다음"), button.primary:has-text("결과 보기"), button.primary:has-text("상황 연습 마치기")'); if (next) await next.click();
    await p.waitForTimeout(120);
  }
  await p.screenshot({ path: out + '/recap.png' });
  for (const t of ['explore','deck','me']) { while (await p.$('.sheet')) { await p.evaluate(()=>closeSheet()); await p.waitForTimeout(500); } await p.click(`nav a[data-tab="${t}"]`); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${t}.png` }); }
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await p.waitForTimeout(600); while (await p.$('.sheet')) { await p.evaluate(()=>closeSheet()); await p.waitForTimeout(500); } await p.emulateMedia({ colorScheme: 'dark' }); await p.click('nav a[data-tab="home"]'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/home-dark.png' });
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('malmun.v1')||'{}'));
  console.log(JSON.stringify({ errs, overflow, xp: st.xp, cards: Object.keys(st.cards||{}).length, sessions: st.sessions }));
  await b.close();
})();
