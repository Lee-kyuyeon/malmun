const {chromium, devices} = require('playwright');
const assert = require('assert');

(async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({...devices['Pixel 7'], viewport:{width:320, height:700}});
    await context.addInitScript(() => localStorage.setItem('malmun.v1', JSON.stringify({v:6, onboarded:true, level:'A1'})));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('file://' + process.argv[2]);
    await page.evaluate(() => {
      S.focusUnit = 'A1·스몰토크';
      const app = document.querySelector('#app'); app.replaceChildren(); viewHome(app);
    });
    const home = await page.locator('.daily-plan').innerText();
    assert(home.includes('스몰토크'), 'home should name the explicitly selected unit');
    assert(home.includes('처음 만난 사람과 인사 나누기'), 'home should describe the selected dialogue');
    assert(home.includes('힌트는 필요할 때'), 'optional support must be labeled as optional');
    for(const label of ['대화 듣기','내 말로 답하기','표현 익히기']) assert(home.includes(label),`home explains ${label} in the unified flow`);
    assert(!home.includes("Hi! I'm Alex. What's your name?"), 'home must not reveal the first listening prompt');
    assert(await page.getByRole('button', {name:'앵두 반응 보기'}).isVisible(), 'the interactive mascot should be visible');
    await page.locator('.daily-plan .cta').click();
    await page.waitForURL(url => url.hash === '#learn');
    assert.equal(await page.evaluate(() => session.unit.id), 'A1·스몰토크', 'the actual lesson should match the home');
    assert(await page.getByText('상대의 말을 들어요').isVisible());
    assert.deepStrictEqual(errors, []);
    await context.close();
    console.log('home design PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
