// Pronunciation practice offers listening and an editable transcript, never a proficiency score.
const { chromium, devices } = require('playwright');
const assert = require('assert');
const file = 'file://' + process.argv[2], out = process.argv[3];
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctx = await b.newContext({ ...devices['Pixel 7'], permissions: ['microphone'] });
    await ctx.addInitScript(() => {
      localStorage.setItem('malmun.v1', JSON.stringify({v:6, onboarded:true, pron:[{t:100,en:'old sentence',total:77}]}));
    });
    const p = await ctx.newPage(), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(file); await p.waitForTimeout(300); await p.evaluate(() => closeSheet());

    // Voice activity is only used to warn about silence, never to judge speaking ability.
    const segments = await p.evaluate(() => vadSegments([
      ...Array(10).fill(.003), ...Array(33).fill(.08), ...Array(20).fill(.004),
      ...Array(20).fill(.07), ...Array(33).fill(.003)
    ]).segments);
    assert.equal(segments.length, 2, 'voice activity separates two segments');
    await p.evaluate(()=>{window.__realRecordSpeech=recordSpeech;});

    await p.evaluate(() => {
      window.__pronResults = [
        {blob:new Blob(['audio-one'],{type:'audio/webm'}),frames:[...Array(10).fill(.003),...Array(30).fill(.08)],heard:'A private transcript',recognized:true},
        {blob:new Blob(['audio-two'],{type:'audio/webm'}),frames:[...Array(10).fill(.003),...Array(30).fill(.08)],heard:'',recognized:false},
        {blob:null,frames:[],heard:'',recognized:false}
      ];
      window.recordSpeech = async () => window.__pronResults.shift();
      window.say = async text => { window.__pronTarget = text; return true; };
      window.__pronPlayers=[];
      window.Audio = function(src) {
        this.src=src;this.paused=false;window.__playedPronUrl=src;window.__pronPlayers.push(this);
        this.play=async()=>{};this.pause=()=>{this.paused=true;};this.removeAttribute=name=>{if(name==='src')this.src='';};
      };
      openPronounce('Can I get an iced americano?', '아이스 아메리카노 하나 주세요.');
    });
    const sheet = p.getByRole('dialog',{name:'발음 연습'});
    await sheet.waitFor();
    assert(await sheet.getByText('정확도나 능력을 평가하지 않아요.',{exact:false}).isVisible());
    assert(await sheet.getByText('외부에서 처리될 수 있어요.',{exact:false}).isVisible());
    await sheet.getByRole('button',{name:'문장 듣기'}).click();
    assert.equal(await p.evaluate(()=>window.__pronTarget),'Can I get an iced americano?');
    await sheet.getByRole('button',{name:'말하기',exact:true}).click();
    const recognized = sheet.getByRole('textbox',{name:'인식된 문장 확인 및 수정'});
    await recognized.waitFor();
    assert.equal(await recognized.inputValue(), 'A private transcript');
    assert.equal(await sheet.getByRole('button',{name:'내 녹음 듣기'}).isEnabled(), true);
    await sheet.getByRole('button',{name:'내 녹음 듣기'}).click();
    assert((await p.evaluate(()=>window.__playedPronUrl)).startsWith('blob:'),'local audio is used for playback');
    await sheet.getByRole('button',{name:'내 녹음 듣기'}).click();
    assert.deepStrictEqual(await p.evaluate(()=>({paused:window.__pronPlayers[0].paused,src:window.__pronPlayers[0].src})),{paused:true,src:''},'replaying stops and releases the previous playback');
    assert((await sheet.getByRole('status').innerText()).includes('인식 결과는 발음 평가가 아니에요'));
    await recognized.fill('Corrected private transcript');
    assert.equal(await recognized.inputValue(), 'Corrected private transcript');
    assert(!/총점|정확도\s*\d|완성도|유창함|원어민보다/.test(await sheet.innerText()),'no unsupported score or native-speed judgement');
    assert.equal(await sheet.locator('.pa-w.ok,.pa-w.near,.pa-w.miss').count(),0,'recognition differences are not colored as pronunciation errors');
    assert.deepStrictEqual(await p.evaluate(()=>S.pron),[{t:100,en:'old sentence',total:77}],'legacy scores are preserved without creating another score');
    assert.equal(await p.evaluate(()=>JSON.stringify(S).includes('private transcript')),false,'new recognized text is not saved');

    await sheet.getByRole('button',{name:'다시 말하기'}).click();
    assert.deepStrictEqual(await p.evaluate(()=>({paused:window.__pronPlayers[1].paused,src:window.__pronPlayers[1].src})),{paused:true,src:''},'re-recording stops and releases the current playback');
    assert.equal(await recognized.isVisible(),false,'an unavailable recognition result does not reuse an old transcript');
    assert.equal(await sheet.getByRole('button',{name:'내 녹음 듣기'}).isEnabled(),true,'recording stays usable without speech recognition');
    assert((await sheet.getByRole('status').innerText()).includes('인식 실패는 발음 평가가 아니에요'));
    await sheet.getByRole('button',{name:'다시 말하기'}).click();
    assert.equal(await sheet.getByRole('button',{name:'내 녹음 듣기'}).isEnabled(),false);
    assert((await sheet.getByRole('status').innerText()).includes('다시 말해 주세요'));

    await p.evaluate(()=>{window.recordSpeech=async()=>{throw new Error('permission denied');};});
    await sheet.getByRole('button',{name:'다시 말하기'}).click();
    assert((await sheet.getByRole('status').innerText()).includes('마이크 권한'));
    assert.equal(await sheet.getByRole('button',{name:'다시 말하기'}).isEnabled(),true,'permission error permits retry');
    await p.screenshot({path:out+'/pron-sheet.png'});

    // A recording already playing cannot continue after the sheet closes.
    await p.evaluate(()=>{window.recordSpeech=async()=>({blob:new Blob(['close-test']),frames:[.1],heard:'',recognized:false});});
    await sheet.getByRole('button',{name:'다시 말하기'}).click();
    await sheet.getByRole('button',{name:'내 녹음 듣기'}).click();
    await sheet.getByRole('button',{name:'닫기'}).click();
    assert.deepStrictEqual(await p.evaluate(()=>({paused:window.__pronPlayers.at(-1).paused,src:window.__pronPlayers.at(-1).src})),{paused:true,src:''},'closing the sheet stops and releases playback');
    await p.evaluate(()=>openPronounce('Can I get an iced americano?', '아이스 아메리카노 하나 주세요.'));
    await sheet.waitFor();

    // Closing during recording stops the in-flight capture and cannot save a late result.
    await p.evaluate(()=>{window.recordSpeech=(_level,signal)=>{window.__pendingSignal=signal;return new Promise(resolve=>{window.__finishPron=resolve;});};});
    await sheet.getByRole('button',{name:'말하기',exact:true}).click();
    await sheet.getByRole('button',{name:'닫기'}).click();
    assert.equal(await p.evaluate(()=>window.__pendingSignal.stop),true);
    await p.evaluate(()=>window.__finishPron({blob:new Blob(['late']),frames:[.1],heard:'late private text',recognized:true}));
    await p.waitForTimeout(50);
    assert.equal(await p.locator('.sheet').count(),0);
    assert.deepStrictEqual(await p.evaluate(()=>S.pron),[{t:100,en:'old sentence',total:77}]);
    assert.equal(await p.evaluate(()=>JSON.stringify(S).includes('late private text')),false);

    // Entry points remain available.
    await p.evaluate(()=>{session={steps:[{type:'shadow',id:DECK[0].id}],i:0,combo:0,xp:0,right:0,total:0,misses:{},retried:new Set(),started:Date.now(),done:false};renderStep();});
    assert.equal(await p.locator('.task [data-act="pron"]').count(),1);
    await p.evaluate(()=>{session=null;openWord('receipt');});
    assert.equal(await p.locator('.sheet [data-act="pron"]').count(),1);

    // If MediaRecorder fails to start after permission is granted, release the microphone.
    const cleanup = await p.evaluate(async()=>{
      const previousGetUserMedia=navigator.mediaDevices.getUserMedia;
      const previousAudioContext=window.AudioContext, previousRecorder=window.MediaRecorder;
      let stopped=0,closed=0,rejected=false;
      try {
        navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop:()=>{stopped++;}}]});
        window.AudioContext=class {createMediaStreamSource(){return {connect(){}};}createAnalyser(){return {fftSize:1024};}close(){closed++;return Promise.resolve();}};
        window.MediaRecorder=class {static isTypeSupported(){return false;}start(){throw new Error('recorder start failed');}};
        try { await window.__realRecordSpeech(()=>{}, {stop:false}); } catch(_) { rejected=true; }
      } finally {
        navigator.mediaDevices.getUserMedia=previousGetUserMedia;
        window.AudioContext=previousAudioContext; window.MediaRecorder=previousRecorder;
      }
      return {stopped,closed,rejected};
    });
    assert.deepStrictEqual(cleanup,{stopped:1,closed:1,rejected:true},'recorder startup failure must release resources');
    assert.deepStrictEqual(errors, []);
    await ctx.close();
    console.log('pronunciation practice: transcript review, retries, privacy, legacy data and recording failure PASS');
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
