const { chromium, devices } = require('playwright');
const assert = require('assert');
const index = process.argv[2];
(async () => {
  const browser = await chromium.launch();
  try {
    for (const [level, label] of [['B2','중상급 · 의견 나누기'],['C1','고급 · 복잡한 주제 대화']]) {
      const context = await browser.newContext({ ...devices['iPhone 15'], viewport: { width:320, height:700 } });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('file://' + index);
      await page.getByRole('button',{name:'수준 고르기',exact:true}).click();
      const sheet = page.locator('.sheet');
      for (const name of ['입문 · 짧은 인사부터','기초 · 익숙한 상황','중급 · 일상 대화','중상급 · 의견 나누기','고급 · 복잡한 주제 대화'])
        assert.equal(await sheet.getByRole('button',{name,exact:true}).count(),1,`${name} must be available`);
      await sheet.getByRole('button',{name:label,exact:true}).click();
      await page.locator('.daily-plan').waitFor();
      assert.equal(await page.evaluate(()=>S.level), level);
      await page.locator('.home-rewards > summary').click();
      assert((await page.locator('.daily-plan').innerText()).includes(`코스 기준 · ${level} ·`), 'home must match the chosen level');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true,'small screen should not overflow');
      await page.locator('.daily-plan .cta').click();
      await page.waitForFunction(expected=>session && session.unit && session.unit.lvl === expected, level);
      assert.deepStrictEqual(errors,[]);
      await context.close();
    }
    console.log('onboarding levels: PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
