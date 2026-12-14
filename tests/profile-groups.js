const {chromium, devices}=require('playwright');
const assert=require('assert');
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage({...devices['Pixel 7'],viewport:{width:320,height:700}});
    await page.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1',badges:{first:'2026-12-14'},badgesSeen:[]})));
    await page.goto('file://'+process.argv[2]+'#me');
    const groups=page.locator('.profile-group');
    assert.equal(await groups.count(),4);
    assert.equal(await page.locator('.profile-group[open]').count(),0,'secondary content starts collapsed');
    assert.equal(await page.locator('#vgrade').isVisible(),false);
    assert.equal(await page.locator('#calendar').isVisible(),false);
    assert.equal(await page.locator('[data-open="shop"]').isVisible(),false);
    assert.equal(await page.evaluate(()=>S.badgesSeen.includes('first')),false,'closed rewards must not mark a badge as seen');
    const level=page.locator('.profile-group').filter({has:page.locator('#vgrade')});
    await level.locator('summary').focus();await page.keyboard.press('Enter');
    assert(await page.locator('#vgrade').isVisible(),'keyboard can expand the level panel');
    const history=page.locator('.profile-group').filter({has:page.locator('#calendar')});
    await history.locator('summary').click();assert(await page.locator('#calendar').isVisible());
    const reward=page.locator('.profile-group').filter({has:page.locator('#badges')});
    await reward.locator('summary').click();assert(await page.locator('[data-open="shop"]').isVisible());
    await page.waitForFunction(()=>S.badgesSeen.includes('first'));
    const settings=page.getByRole('button',{name:/설정과 기록 백업/});
    assert(await settings.isVisible(),'settings and backup remain discoverable');
    await settings.click();
    assert(await page.getByRole('button',{name:'기록 내보내기'}).isVisible());
    assert(await page.getByRole('button',{name:'기록 가져오기'}).isVisible());
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    console.log('profile groups PASS');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
