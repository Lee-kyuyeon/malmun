const { chromium, devices } = require('playwright');
const assert = require('assert');
const base = process.argv[2];

async function importFile(page, contents) {
  await page.evaluate(() => document.querySelectorAll('.toast').forEach(el=>el.remove()));
  const chooser = page.waitForEvent('filechooser');
  await page.evaluate(() => importBackup());
  await (await chooser).setFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(contents)) });
  await page.locator('.toast').waitFor();
}

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ ...devices['iPhone 15'] });
    await context.addInitScript(() => {
      localStorage.setItem('malmun.v1', JSON.stringify({ onboarded: true, sessions: 6, xp: 123 }));
      navigator.canShare = () => true;
      navigator.share = async () => { throw new DOMException('cancelled', 'AbortError'); };
    });
    const page = await context.newPage();
    await page.goto(base);
    await page.evaluate(() => {
      openSheet('날짜 확인', () => {});
      homeShownDay = '2000-01-01';
      refreshHomeDay();
    });
    assert.equal(await page.evaluate(() => homeShownDay), '2000-01-01');
    await page.evaluate(() => closeSheet());
    await page.waitForFunction(() => homeShownDay === dayKey());
    await page.evaluate(() => {
      S.newDay = dayKey(); S.newCount = 6; S.cards = {}; S.words = {};
    });
    const newCount = await page.evaluate(() => buildSession().steps.filter(step => step.type === 'listen').length);
    assert.equal(newCount, 0, 'completed new-expression quota should be respected');

    const dailyResult = await page.evaluate(() => {
      S.daily = null;
      session = { wordOnly:true, steps:[], total:0, right:0, misses:{}, started:Date.now(), xp:0 };
      renderRecap();
      return ensureDaily().done.includes('session');
    });
    assert.equal(dailyResult, false, 'word-only practice must not complete the daily session mission');
    const speakingResult = await page.evaluate(() => {
      S.daily = null;
      session = { speakOnly:true, steps:[], total:0, right:0, misses:{}, started:Date.now(), xp:0 };
      renderRecap();
      return ensureDaily().done.includes('session');
    });
    assert.equal(speakingResult, false, 'speaking-only practice must not complete the daily session mission');

    const cancelled = await page.evaluate(async () => ({ result: await exportBackup(), lastBackup: S.lastBackup || null }));
    assert.deepStrictEqual(cancelled, { result:false, lastBackup:null });

    // The home route can flush a queued celebration after 450 ms; settle it before comparing backup state.
    await page.waitForTimeout(800);
    const before = await page.evaluate(() => JSON.stringify(S));
    const storedBefore = await page.evaluate(() => localStorage.getItem('malmun.v1'));
    await importFile(page, { v:999, cards:{}, xp:999 });
    assert.equal(await page.evaluate(() => JSON.stringify(S)), before, 'unknown backup versions must preserve current state');
    await importFile(page, { cards:null, xp:999 });
    assert.equal(await page.evaluate(() => JSON.stringify(S)), before, 'invalid backup must preserve current state');
    await importFile(page, { cards:{}, xp:999, daily:{missions:[null], counts:{}, done:[]} });
    assert.equal(await page.evaluate(() => JSON.stringify(S)), before, 'invalid mission must preserve current state');
    await importFile(page, { cards:{}, xp:999, settings:{interests:null} });
    assert.equal(await page.evaluate(() => JSON.stringify(S)), before, 'invalid settings must preserve current state');
    assert.equal(await page.evaluate(() => localStorage.getItem('malmun.v1')), storedBefore, 'invalid imports must preserve saved state');
    await importFile(page, { v:1, cards:{}, xp:42, settings:null, custom:null });
    assert.equal(await page.evaluate(() => S.xp), 42, 'older valid backups should still import');
    const ai = await page.evaluate(async () => {
      llm.gpu = { f16:true }; let fallback = 0, terminated = 0;
      window.Worker = class extends EventTarget {
        constructor(){ super(); setTimeout(() => this.dispatchEvent(new ErrorEvent("error", { message:"worker failed" })), 10); }
        terminate(){ terminated++; }
      };
      let contextSize=0;
      llm.lib = {
        CreateWebWorkerMLCEngine: () => new Promise(() => {}),
        CreateMLCEngine: async (_id,_config,opts) => { fallback++; contextSize=opts.context_window_size; return { marker:"fallback" }; }
      };
      const first = loadLLM("std"), second = loadLLM("std");
      const shared = first === second;
      await first;
      return { shared, fallback, terminated, ready:llm.engine.marker, loading:llm.loading, contextSize };
    });
    assert.deepStrictEqual(ai, { shared:true, fallback:1, terminated:1, ready:'fallback', loading:false, contextSize:2048 });
    const aiRetry = await page.evaluate(async () => {
      llm.engine=null; llm.modelId=null;
      window.Worker = class extends EventTarget {
        constructor(){ super(); setTimeout(()=>this.dispatchEvent(new ErrorEvent('error',{message:'worker failed'})),0); }
        terminate(){}
      };
      llm.lib.CreateMLCEngine=async()=>{throw new Error('network unavailable');};
      let failure;
      try { await loadLLM('lite'); } catch(e) { failure={message:e.message,worker:e.workerCause}; }
      const released=!llm.loading && !llm.promise;
      llm.lib.CreateMLCEngine=async()=>({marker:'retried'});
      await loadLLM('lite');
      return {failure,released,engine:llm.engine.marker};
    });
    assert.deepStrictEqual(aiRetry,{failure:{message:'AI 초기화 실패: network unavailable',worker:'worker failed'},released:true,engine:'retried'});
    const proSafety = await page.evaluate(async () => {
      llm.engine=null; llm.modelId=null; let fallback=0;
      llm.lib.CreateMLCEngine=async()=>{fallback++;return {};};
      let message=''; try { await loadLLM('pro'); } catch(e) { message=e.message; }
      return {fallback,message,released:!llm.loading && !llm.promise};
    });
    assert.equal(proSafety.fallback,0,'iPhone high-quality worker failures must not automatically retry on the main thread');
    assert(proSafety.message.includes('가벼운 모델'));
    assert(proSafety.released);
    const chooser = page.waitForEvent('filechooser');
    await page.evaluate(() => importBackup());
    const beforeLarge = await page.evaluate(() => S.xp);
    await (await chooser).setFiles({name:'large.json',mimeType:'application/json',buffer:Buffer.alloc(10*1024*1024+1,32)});
    await page.getByText('백업 파일이 너무 커요.',{exact:false}).waitFor();
    assert.equal(await page.evaluate(()=>S.xp),beforeLarge,'oversized backup must not replace the current data');
    await context.close();
    console.log('daily study, backups and AI recovery: PASS');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
