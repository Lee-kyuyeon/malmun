const {chromium,devices}=require('playwright');
const assert=require('assert');

(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({...devices['iPhone 13']});
  await context.addInitScript(()=>{
   class AudioStub{
    constructor(){this.duration=16.7;this.paused=true;window.__audio=this;}
    play(){this.paused=false;this.onplaying?.();return Promise.resolve();}
    pause(){this.paused=true;}
   }
   class RecognitionStub extends EventTarget{
    constructor(){super();window.__recognition=this;}
    start(){}
    stop(){window.__recognitionStopStack=new Error().stack;this.onend?.();this.dispatchEvent(new Event('end'));}
    abort(){}
   }
   window.Audio=AudioStub;window.SpeechRecognition=RecognitionStub;window.webkitSpeechRecognition=RecognitionStub;
   window.__utterance=null;window.__ttsCancels=0;
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],cancel:()=>{window.__ttsCancels++;},speak:u=>{window.__utterance=u;}}});
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
   localStorage.setItem('malmun.v1',JSON.stringify({v:6,onboarded:true,level:'A1'}));
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install();await page.goto('file://'+process.argv[2]);
  // This unit-level timing test advances minutes of virtual time. A delayed
  // app route would intentionally hush playback and confound timeout checks.
  await page.evaluate(()=>{route=()=>{};});
  await page.evaluate(()=>{window.__clipResult='pending';playClip('scene.m4a',.75,()=>{}).then(v=>window.__clipResult=v);});
  await page.clock.fastForward(23000);
  assert.equal(await page.evaluate(()=>window.__clipResult),'pending','16.7 second clip at .75 speed must not be stopped after 20 seconds');
  assert.equal(await page.evaluate(()=>window.__audio.paused),false);
  await page.evaluate(()=>window.__audio.onended());
  assert.equal(await page.evaluate(()=>window.__clipResult),true);
  await page.evaluate(()=>{window.__clipResult='pending';playClip('scene.m4a',.75,()=>{}).then(v=>window.__clipResult=v);hush();});
  assert.equal(await page.evaluate(()=>window.__clipResult),null,'cancelled clip must not claim a playback error');
  await page.evaluate(()=>{window.__audio.duration=NaN;window.__clipResult='pending';playClip('stalled.m4a',.75,()=>{}).then(v=>window.__clipResult=v);});
  await page.clock.fastForward(61000);
  assert.equal(await page.evaluate(()=>window.__clipResult),false,'a clip with no metadata or completion still times out');
  assert.equal(await page.evaluate(()=>window.__audio.paused),true);
  await page.evaluate(()=>{window.__ttsResult='pending';speakTTS('word '.repeat(45),.75,()=>{},null).then(v=>window.__ttsResult=v);});
  await page.clock.fastForward(23000);
  assert.equal(await page.evaluate(()=>window.__ttsResult),'pending','long device speech must not be stopped after 12 seconds');
  await page.evaluate(()=>window.__utterance.onend());
  assert.equal(await page.evaluate(()=>window.__ttsResult),true);
  await page.evaluate(()=>{window.__ttsResult='pending';speakTTS('word '.repeat(45),.75,()=>{},null).then(v=>window.__ttsResult=v);hush();});
  assert.equal(await page.evaluate(()=>window.__ttsResult),null,'cancelled TTS must settle without reporting success or failure');
  await page.evaluate(()=>{window.__ttsResult='pending';window.__cancelsBefore=window.__ttsCancels;speakTTS('word '.repeat(45),.75,()=>{},null).then(v=>window.__ttsResult=v);});
  await page.clock.fastForward(76000);
  assert.equal(await page.evaluate(()=>window.__ttsResult),false,'a device voice that never ends eventually times out');
  assert(await page.evaluate(()=>window.__ttsCancels>window.__cancelsBefore),'timeout must cancel the stuck device voice');
  // Pause virtual time before measuring the watchdog. Real elapsed time
  // between Playwright calls otherwise consumes part of the 8-second window.
  await page.clock.pauseAt(new Date((await page.evaluate(()=>Date.now()))+1000));
  // Keep the isolated microphone fixture outside #app: a delayed route can
  // legitimately replace #app while the artificial clock is advanced.
  await page.evaluate(()=>{const fixture=document.createElement('div');fixture.id='watchdog-fixture';const ta=document.createElement('textarea');ta.id='watchdog-answer';const mic=micFor(ta);mic.id='watchdog-mic';fixture.append(ta,mic);document.body.append(fixture);mic.click();const r=[{transcript:'hello'}];r.isFinal=false;window.__recognition.onresult({results:[r]});});
  assert.equal(await page.evaluate(()=>!!dictSession),true);
  await page.clock.fastForward(7900);
  assert.equal(await page.evaluate(()=>!!dictSession),true,'recognition remains active before the watchdog deadline: '+String(await page.evaluate(()=>window.__recognitionStopStack||'no stop call')));
  await page.clock.fastForward(200);
  assert.equal(await page.evaluate(()=>!!dictSession),false,'an interim result followed by a stalled recognizer must end');
  assert.equal(await page.locator('#watchdog-answer').inputValue(),'hello','the last partial speech result remains editable');
  assert.equal(await page.locator('#watchdog-mic').getAttribute('aria-label'),'말해서 입력');
  assert.deepStrictEqual(errors,[]);await context.close();console.log('slow playback and interim recognition watchdog: PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
