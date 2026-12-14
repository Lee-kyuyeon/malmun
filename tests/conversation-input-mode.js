const {chromium, devices} = require('playwright');
const assert = require('assert');
(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({...devices['Pixel 7']});
    await page.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({onboarded:true,level:'A1'})));
    await page.goto('file://'+process.argv[2]);
    await page.evaluate(()=>{say=async()=>true;S.focusUnit='A1·카페·식당';location.hash='#learn';});
    await page.waitForSelector('.conversation-task textarea');
    const ta=page.locator('.conversation-task textarea').first();
    await page.evaluate(()=>{const el=document.querySelector('.conversation-task textarea');el.value='A coffee please';el.dataset.voiceInput='1';el.dispatchEvent(new Event('input'));});
    await ta.fill('A tea please');
    await page.getByRole('button',{name:'내 답 확인하기'}).click();
    await page.getByRole('button',{name:'다음 대화'}).click();
    await page.waitForFunction(()=>session.i===1);
    assert.equal(await page.evaluate(()=>session.integrated.speak[0].mode),'voice-edited');
    assert(!await page.evaluate(()=>JSON.stringify(S.pendingSession).includes('A tea please')),'answer should not be persisted');
    await page.evaluate(()=>{const el=document.querySelector('.conversation-task textarea');el.value='Iced please';el.dataset.voiceInput='1';el.dispatchEvent(new Event('input'));});
    await page.getByRole('button',{name:'내 답 확인하기'}).click();
    await page.getByRole('button',{name:'다음 대화'}).click();
    await page.waitForFunction(()=>session.i===2);
    assert.equal(await page.evaluate(()=>session.integrated.speak[1].mode),'voice');
    await page.locator('.conversation-task textarea').first().fill('To go please');
    await page.getByRole('button',{name:'내 답 확인하기'}).click();
    await page.getByRole('button',{name:'대화 마치기'}).click();
    await page.waitForFunction(()=>session.integrated.speak.length===3);
    assert.equal(await page.evaluate(()=>session.integrated.speak[2].mode),'text');
    await page.evaluate(()=>{S.integratedHistory[0].speak.push({turn:'ai',mode:'voice'});S.placement={date:'2026-12-14',level:'A1',listen:.5,speak:.5,wpm:100};const app=document.querySelector('#app');app.replaceChildren();viewMe(app);});
    await page.locator('.profile-group').filter({has:page.locator('#integrated-history')}).locator('summary').click();
    await page.locator('.profile-group').filter({has:page.locator('#vgrade')}).locator('summary').click();
    const history=await page.locator('#integrated-history').innerText();
    assert(history.includes('음성 답변 1회') && history.includes('음성·입력 함께 사용 1회') && history.includes('직접 입력 1회'),'history separates input modes and excludes AI follow-up turns');
    assert(await page.getByText('말하기 속도 참고 · 약 100 WPM · 유창성 점수 아님').isVisible());
    assert.equal(await page.locator('.hbar').filter({hasText:'말하기 속도'}).count(),0,'speaking speed is not displayed as a proficiency bar');
    console.log('conversation input mode: PASS');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
