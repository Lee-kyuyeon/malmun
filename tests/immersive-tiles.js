const {chromium,devices}=require('playwright');
const assert=require('assert');
const path=require('path');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  await context.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'})));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const input=process.argv[2];await page.goto(/^https?:\/\//.test(input)?input:'file://'+input);
  if(!await page.evaluate(()=>typeof immersiveTiles==='function'))await page.addScriptTag({path:path.resolve(__dirname,'../js/immersive-tiles.js')});
  await page.evaluate(()=>{
   window.__used=[];window.__tileEvents=[];const app=document.querySelector('#app');
   const component=immersiveTiles("I can't go, I can't.",value=>window.__used.push(value));
   component.addEventListener('immersive-tiles-help',()=>window.__tileEvents.push('help'));
   component.addEventListener('immersive-tiles-matched',()=>window.__tileEvents.push('matched'));
   app.replaceChildren(component);
  });
  const helper=page.locator('.immersive-tiles'),toggle=helper.getByRole('button',{name:'단어 조각으로 도움 받기'});
  assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  assert.equal(await helper.locator('[data-tile-index]').count(),0,'the answer fragments are not rendered until help is opened');
  assert.equal(await page.evaluate(()=>window.__used.length),0,'the helper never inserts or submits automatically');
  await toggle.focus();await page.keyboard.press('Enter');
  assert.deepStrictEqual(await page.evaluate(()=>window.__tileEvents),['help'],'opening assistance reports help use without persisting an answer');
  assert.equal(await helper.getByRole('button',{name:'단어 조각 접기'}).getAttribute('aria-expanded'),'true');
  const bank=helper.getByRole('group',{name:'고를 수 있는 단어 조각'}),selected=helper.getByRole('group',{name:'고른 단어 조각'});
  assert.equal(await bank.locator('[data-tile-index]').count(),5,'repeated words retain separate selectable tiles');
  assert.equal(await bank.locator('[data-tile-index="0"]').innerText(),'I');
  assert.equal(await bank.locator('[data-tile-index="3"]').innerText(),'I');
  assert.equal(await bank.locator('[data-tile-index="1"]').innerText(),"can't");
  assert.equal(await bank.locator('[data-tile-index="4"]').innerText(),"can't.");
  assert.equal(await helper.getByRole('button',{name:'예문 순서 확인'}).isDisabled(),true);
  const ordering=await bank.locator('[data-tile-index]').evaluateAll(nodes=>nodes.map(n=>n.dataset.tileIndex));
  assert.notDeepStrictEqual(ordering,['0','1','2','3','4'],'a nontrivial example is not initially in answer order');
  // Make a wrong ordering, receive only example-specific guidance, and reset.
  for(const index of [1,0,2,3,4])await bank.locator(`[data-tile-index="${index}"]`).click();
  assert.equal(await bank.locator('[data-tile-index="0"]').isDisabled(),true);
  await helper.getByRole('button',{name:'예문 순서 확인'}).click();
  assert((await helper.getByRole('status').innerText()).includes('예문의 순서와 달라요'));
  assert.equal(await helper.getByRole('button',{name:'내 답에 넣기'}).isVisible(),false);
  await helper.getByRole('button',{name:'다시 놓기'}).click();
  assert.equal(await selected.locator('button').count(),0);
  assert.deepStrictEqual(await bank.locator('[data-tile-index]').evaluateAll(nodes=>nodes.map(n=>n.dataset.tileIndex)),ordering,'redraw and reset must not reshuffle tiles');
  // Select the answer using keyboard as well as pointer; identical tokens are separate.
  await bank.locator('[data-tile-index="0"]').focus();await page.keyboard.press('Enter');
  assert.equal(await selected.locator('button').count(),1);
  await selected.locator('[data-tile-selected="0"]').focus();await page.keyboard.press('Enter');
  assert.equal(await selected.locator('button').count(),0,'selected fragment can be removed with keyboard');
  for(const index of [0,1,2,3,4])await bank.locator(`[data-tile-index="${index}"]`).click();
  await helper.getByRole('button',{name:'예문 순서 확인'}).click();
  assert((await helper.getByRole('status').innerText()).includes('다른 자연스러운 표현도 괜찮아요'));
  assert.deepStrictEqual(await page.evaluate(()=>window.__tileEvents),['help','matched'],'only a correct example ordering is signalled as matched');
  assert.equal(await page.evaluate(()=>window.__used.length),0,'matching tiles is not an automatic answer or speaking completion');
  await helper.getByRole('button',{name:'내 답에 넣기'}).click();
  assert.deepStrictEqual(await page.evaluate(()=>window.__used),["I can't go, I can't."]);
  await selected.locator('[data-tile-selected="3"]').click();
  assert.equal(await helper.getByRole('button',{name:'내 답에 넣기'}).isVisible(),false,'editing the assembled answer invalidates the previous confirmation');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'helper must not overflow 320px');
  await helper.getByRole('button',{name:'단어 조각 접기'}).click();
  assert.equal(await helper.getByRole('group',{name:'고를 수 있는 단어 조각'}).isVisible(),false);
  // A single long fragment must not force the page wider than the device.
  await page.evaluate(()=>document.querySelector('#app').replaceChildren(immersiveTiles('word'.repeat(45)+' please.',()=>{})));
  await page.getByRole('button',{name:'단어 조각으로 도움 받기'}).click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'long fragments must wrap');
  assert.deepStrictEqual(errors,[]);await context.close();console.log('optional example tiles, duplicate tokens and keyboard: PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
