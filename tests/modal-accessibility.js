const {chromium}=require('playwright');
const assert=require('assert');
(async()=>{
  const browser=await chromium.launch();
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('file://'+process.argv[2]);
    const skip=page.getByRole('button',{name:'수준 고르기'});
    await skip.focus();await page.keyboard.press('Enter');
    let dialog=page.getByRole('dialog',{name:'시작 수준 고르기'});
    await dialog.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'닫기');
    const lastLevel=await dialog.locator('button').last().innerText();
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),lastLevel.trim());
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'닫기');
    for(let i=0;i<12;i++){
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>!!document.activeElement.closest('.sheet')),true,'Tab escaped the modal');
    }
    await page.keyboard.press('Escape');
    assert.equal(await dialog.count(),0);
    assert.equal(await skip.evaluate(el=>document.activeElement===el),true,'Escape should restore the opener');
    await page.evaluate(()=>{
      const opener=document.createElement('button');opener.id='modal-fixture-opener';opener.textContent='열기';
      opener.onclick=()=>openSheet('첫 시트',inner=>{
        inner.append(h('button',{type:'button',disabled:true},'비활성'),h('div',{hidden:true},h('button',{},'숨김')),
          h('button',{type:'button',tabindex:'-2'},'건너뜀'),h('a',{href:'#fixture'},'보이는 링크'),
          h('button',{type:'button',onclick:()=>openSheet('다음 시트',box=>box.append(h('button',{type:'button'},'두번째 동작')))},'다음 시트 열기'));
      });document.body.append(opener);
    });
    const opener=page.locator('#modal-fixture-opener');await opener.focus();await page.keyboard.press('Enter');
    dialog=page.getByRole('dialog',{name:'첫 시트'});await dialog.waitFor();
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'보이는 링크');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'다음 시트 열기');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'닫기');
    await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'다음 시트 열기');
    await page.keyboard.press('Enter');
    await page.getByRole('dialog',{name:'다음 시트'}).waitFor();
    assert.equal(await page.getByRole('dialog',{name:'첫 시트'}).count(),0,'replaced sheets should not remain behind');
    await page.keyboard.press('Escape');
    assert.equal(await opener.evaluate(el=>document.activeElement===el),true,'replacement should restore the original outside opener');
    await page.evaluate(()=>{document.querySelector('#modal-fixture-opener').onclick=()=>openSheet('탭 순서',inner=>inner.append(h('button',{tabindex:'2'},'두 번째'),h('button',{tabindex:'1'},'첫 번째')));});
    await opener.focus();await page.keyboard.press('Enter');await page.getByRole('dialog',{name:'탭 순서'}).waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'첫 번째');
    await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'닫기');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'첫 번째');
    await page.keyboard.press('Escape');
    await page.evaluate(()=>{document.querySelector('#modal-fixture-opener').onclick=()=>openSheet('빈 시트',inner=>inner.replaceChildren(h('p',{},'내용')));});
    await opener.focus();await page.keyboard.press('Enter');await page.getByRole('dialog',{name:'빈 시트'}).waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('role')),'dialog','empty sheet should receive focus');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('role')),'dialog');
    await page.keyboard.press('Escape');assert.equal(await opener.evaluate(el=>document.activeElement===el),true);
    await opener.focus();await page.keyboard.press('Enter');await page.getByRole('dialog',{name:'빈 시트'}).waitFor();
    await opener.evaluate(el=>el.remove());await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('dialog',{name:'빈 시트'}).count(),0,'removed opener must not prevent closing');
    await skip.click();await page.getByRole('dialog',{name:'시작 수준 고르기'}).getByRole('button',{name:'입문 · 짧은 인사부터'}).click();
    await page.waitForFunction(()=>location.hash==='#home' && document.activeElement.id==='daily-plan-title');
    assert.deepStrictEqual(errors,[]);
    await context.close();console.log('modal accessibility PASS');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
