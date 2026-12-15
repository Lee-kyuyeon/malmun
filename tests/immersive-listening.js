const assert=require('assert');
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const {chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(root,'js/immersive-listening.js'),'utf8');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'content-abroad.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'js/conversations.js'),'utf8'),context);
vm.runInContext(code,context);
const data=vm.runInContext('({episodes:EPISODES,units:CONVERSATIONS,chunk:immersiveListeningChunks})',context);
let scenes=0;
for(const ep of data.episodes)for(const sc of ep.scenes){
  scenes++;
  const parts=data.chunk(sc.lines);
  sc.lines.forEach((line,i)=>{
    assert.strictEqual(parts.filter(p=>p.lineIndex===i).map(p=>p.text).join(''),line.en,`${ep.id} source line and order must be preserved`);
    assert(parts.filter(p=>p.lineIndex===i).every(p=>p.who===(line.who||null)));
  });
  assert(parts.every(p=>(p.text.trim().match(/\S+/g)||[]).length<=22));
}
assert.equal(scenes,35);
assert.equal(Object.keys(data.units).length,60);
for(const lesson of Object.values(data.units))for(const turn of lesson.turns){
  const parts=data.chunk([{en:turn[0]}]);
  assert.strictEqual(parts.map(p=>p.text).join(''),turn[0]);
}
for(const source of ['  one  two  ','supercalifragilistic','']){
  assert.strictEqual(data.chunk([{en:source}]).map(p=>p.text).join(''),source);
}
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:700}});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+process.argv[2]);
  await page.addScriptTag({path:path.join(root,'js/immersive-listening.js')});
  await page.evaluate(()=>{
    window.__parts=[];
    const scene=EPISODES.find(e=>e.id==='cafe').scenes[0];
    const el=immersiveListeningControls(scene.lines,async (text,button,part)=>{window.__parts.push({text,who:part.who});return true;});
    document.body.replaceChildren(el);
  });
  await page.getByText('긴 대화 나눠 듣기 · 선택').click();
  const controls=page.getByRole('group',{name:'부분별 듣기'});
  assert((await controls.locator('button').count())>=2);
  await controls.getByRole('button',{name:'1번째 부분 듣기'}).click();
  assert.equal((await page.evaluate(()=>window.__parts)).length,1);
  assert((await page.getByRole('status').innerText()).includes('전체 장면도'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepStrictEqual(errors,[]);
  console.log('35 scenes and 60 units preserve source, 320px controls passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
