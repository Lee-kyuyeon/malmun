const {chromium}=require('playwright');
const assert=require('assert');
(async()=>{
 const b=await chromium.launch();try{
  const p=await b.newPage({viewport:{width:320,height:700}});await p.addInitScript(()=>localStorage.setItem('malmun.v1',JSON.stringify({onboarded:true,level:'A1'})));
  await p.goto('file://'+process.argv[2]);
  const before=await p.evaluate(()=>localStorage.getItem('malmun.v1'));
  await p.evaluate(()=>{window.__originalStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='malmun.v1')throw new DOMException('quota exceeded','QuotaExceededError');return window.__originalStorageSet.call(this,k,v);};});
  await p.getByRole('button',{name:'설정'}).click();await p.getByRole('switch',{name:/효과음/}).click();
  await p.locator('[data-storage-warning]').waitFor();
  assert.equal(await p.evaluate(()=>store.ok),false,'failed write must not be reported as saved');
  assert((await p.locator('[data-storage-warning]').innerText()).includes('저장'));
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'storage warning must fit mobile width');
  assert.equal(await p.getByRole('button',{name:'기록 내보내기'}).count()>=1,true,'backup remains reachable');
  assert.equal(await p.evaluate(()=>localStorage.getItem('malmun.v1')),before,'failure injection must leave the durable record unchanged');
  await p.evaluate(()=>{Storage.prototype.setItem=window.__originalStorageSet;});
  await p.getByRole('switch',{name:/효과음/}).click();
  await p.waitForFunction(()=>store.ok && !document.querySelector('[data-storage-warning]'));
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('malmun.v1')).settings.sound),true,'successful retry should restore durable writes');
  const unavailable=await b.newPage();
  await unavailable.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('storage blocked','SecurityError');};});
  await unavailable.goto('file://'+process.argv[2]);
  await unavailable.locator('[data-storage-warning]').waitFor();
  assert.equal(await unavailable.evaluate(()=>store.ok),false,'initially unavailable storage must be reported');
  await unavailable.close();
  console.log('storage failure warning and recovery PASS');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
