const {chromium, devices} = require('playwright');
const assert = require('assert');

(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{});
  try {
    const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:320,height:700},screen:{width:320,height:700}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({onboarded:true,level:'A1'})));
    await page.goto('file://'+process.argv[2]);
    await page.evaluate(()=>{say=async()=>true;S.focusUnit='A1·카페·식당';location.hash='#learn';});
    await page.waitForSelector('.conversation-task textarea');
    const input=page.getByRole('textbox',{name:'직접 답하기'});
    const help=page.locator('.conversation-help');
    const noOverflow=async label=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${label}: 320px horizontal overflow`);
    await noOverflow('initial');
    await help.locator('summary').first().click();
    await page.getByRole('button',{name:'답변 예시 보기'}).click();
    await noOverflow('example');
    await page.screenshot({path:'/tmp/jaejal-task-scaffolding-320.png',fullPage:true});
    const send=page.getByRole('button',{name:'내 답 확인하기'});
    await page.getByRole('button',{name:'예문을 내 답에 넣기'}).click();
    assert.equal(await input.inputValue(),'A coffee, please.');
    assert(await input.isEditable());
    assert(await send.isEnabled());
    assert.equal(await page.evaluate(()=>session.i),0,'insertion must not submit or advance');
    assert.equal(await page.locator('.conversation-review').isVisible(),false,'insertion must not confirm the answer');
    // Insertion replaces only the selected range and preserves surrounding text.
    await input.fill('before REPLACE after');
    await input.evaluate(el=>el.setSelectionRange(7,14));
    await page.getByRole('button',{name:'예문을 내 답에 넣기'}).click();
    assert.equal(await input.inputValue(),'before A coffee, please. after');
    await input.fill('Private answer alpha');
    await send.click();
    await noOverflow('review');
    await page.getByRole('button',{name:'다음 대화'}).click();
    await page.waitForFunction(()=>session.i===1);
    assert.equal(await page.evaluate(()=>session.integrated.speak[0].mode),'text','example or typed input is not voice');

    // Simulate the browser placing a voice result in the field. Inserting an
    // example must change its classification even though the input event is synthetic.
    await page.evaluate(()=>{const el=document.querySelector('.conversation-task textarea');el.value='Private voice beta';el.dataset.voiceInput='1';el.dispatchEvent(new Event('input',{bubbles:true}));el.setSelectionRange(el.value.length,el.value.length);});
    await help.locator('summary').first().click();
    await page.getByRole('button',{name:'답변 예시 보기'}).click();
    await page.getByRole('button',{name:'예문을 내 답에 넣기'}).click();
    assert.equal(await input.inputValue(),'Private voice betaIced, please.');
    assert(await input.isEditable());
    assert.equal(await page.evaluate(()=>session.i),1);
    await send.click();
    await page.getByRole('button',{name:'다음 대화'}).click();
    await page.waitForFunction(()=>session.i===2);
    assert.equal(await page.evaluate(()=>session.integrated.speak[1].mode),'voice-edited','example inserted into dictated text is not voice-only');
    const persisted=await page.evaluate(()=>JSON.stringify(localStorage));
    assert(!persisted.includes('Private answer alpha')&&!persisted.includes('Private voice beta'),'answer text must not be stored in localStorage');
    assert.deepStrictEqual(errors,[]);
    console.log('A1 scaffolding, input classification, privacy and 320px layout: PASS');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
