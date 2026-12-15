const assert=require('assert');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage();
  await page.goto('file://'+process.argv[2]);
  const meanings=await page.evaluate(()=>{
   say=async()=>true;Math.random=()=>0.999999;
   Object.values(WORDS).slice(0,3).forEach(e=>{e.ko='같은 뜻';});
   const box=document.createElement('div');document.querySelector('#app').append(box);
   taskWordMean(box,{word:{w:'test-expression',ko:'같은 뜻',pos:'직접 기록'}},{type:'wordmean',id:'w:test-expression'});
   return [...box.querySelectorAll('.opts button')].map(b=>b.textContent.trim());
  });
  assert(meanings.length>=2,'a meaning question should have choices');
  assert.equal(meanings.filter(x=>x==='같은 뜻').length,1,'the correct meaning cannot occur as a wrong answer');
  assert.equal(new Set(meanings).size,meanings.length,'all shown meanings are distinct');
  console.log('word meaning choices are unique PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
