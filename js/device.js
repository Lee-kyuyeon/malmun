/* 재잘 · speech in/out, on-device LLM (WebLLM). Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
/* ---------- device features (all optional; the core loop works with none) ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const caps = { dict: !!SR, ready: true };
try { localStorage.setItem("malmun.probe","1"); localStorage.removeItem("malmun.probe"); store.ok = true; } catch(e) {}

/* speech out: sentences and words recorded with an open neural voice (audio/, made by tools/tts/gen.py) play from files;
   anything else (AI replies, the learner's own saved sentences) falls back to the device's English voice */
let enVoice = null;
const VOICE_RANK = [/premium/i, /enhanced/i, /neural|natural|online/i, /Samantha|Google|Aria|Jenny|Ava|Allison|Zoe|Evan|Nathan/i];
function pickVoice(){ try { const vs = speechSynthesis.getVoices(); const us = vs.filter(v=>/^en[-_]US/i.test(v.lang));
  const pool = us.length ? us : vs.filter(v=>/^en/i.test(v.lang)); const score = v => { const i = VOICE_RANK.findIndex(r=>r.test(v.name)); return i < 0 ? 9 : i; };
  enVoice = pool.slice().sort((a,b)=>score(a)-score(b))[0] || null; } catch(e){} }
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch(e) {}
function canSpeak(){ return "speechSynthesis" in window || hasClips(); }
const hasClips = () => typeof AUDIO !== "undefined" && typeof chunkId === "function";
/* which file plays this text: alt picks the second recorded voice when there is one */
function clipFor(text, alt){
  if (!hasClips() || !text) return null; const t = String(text).trim();
  let k = chunkId(t), v = AUDIO[k];
  if (!v && /^[A-Za-z'-]+$/.test(t)) { k = chunkId(t.toLowerCase()); v = AUDIO[k]; }
  if (!v) return null;
  return "audio/" + k + "-" + v[alt && v.length > 1 ? 1 : 0] + ".m4a";
}
const hasAltVoice = text => { const c1 = clipFor(text), c2 = clipFor(text, true); return !!c1 && c1 !== c2; };
const player = typeof Audio !== "undefined" ? new Audio() : null;
let stopCur = null, clipsUnlocked = false;
/* iOS plays media only after a tap: start the shared player once inside the first tap so later automatic plays work */
const SILENT = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
function unlockClips(){ if (clipsUnlocked || !player || !player.paused) return; clipsUnlocked = true;
  try { player.src = SILENT; const p = player.play(); if (p) p.then(()=>{ if (player.src === SILENT) player.pause(); }).catch(()=>{}); } catch(e) {} }
addEventListener("pointerdown", unlockClips, {capture:true}); addEventListener("keydown", unlockClips, {capture:true});
function playClip(src, rate, onStart){ return new Promise(res => {
  let done = false; let timer; const end = ok => { if (done) return; done = true; clearTimeout(timer); if (stopCur === stop) stopCur = null; player.onended = player.onerror = player.onplaying = player.onloadedmetadata = player.ondurationchange = null; res(ok); };
  const stop = () => { try { player.pause(); } catch(e) {} end(null); };
  // A fixed wall-clock limit cuts off long clips when playback is slowed.
  // Wait generously for metadata, then use the actual duration and speed.
  const arm = () => { clearTimeout(timer); const duration=player.duration, speed=Number.isFinite(rate) && rate>0 ? rate : 1;
    const limit=Number.isFinite(duration) && duration>0 ? Math.max(30000,duration*1000/speed+15000) : 60000;
    timer=setTimeout(()=>{try{player.pause();}catch(e){} end(false);},limit); };
  if (stopCur) stopCur(); stopCur = stop;
  try { player.src = src; player.defaultPlaybackRate = player.playbackRate = rate; if ("preservesPitch" in player) player.preservesPitch = true;
    player.onloadedmetadata = player.ondurationchange = arm; player.onplaying = () => { arm(); if(onStart)onStart(); }; player.onended = () => end(true); player.onerror = () => end(false);
    arm(); const p = player.play(); if (p) p.catch(() => end(false));
  } catch(e) { end(false); } }); }
function hush(){ if (stopCur) stopCur(); try { speechSynthesis.cancel(); } catch(e) {} }
function speakTTS(text, rate, onStart, m){ return new Promise(res => { if (!("speechSynthesis" in window)) return res(false);
  // Device speech fallback may read an entire scene slowly. Estimate a safe
  // timeout from text length and speed; cancel explicitly on timeout or hush.
  const words=String(text||"").trim().split(/\s+/).filter(Boolean).length, speed=Number.isFinite(rate) && rate>0 ? rate : 1;
  let finished=false; const timer=setTimeout(()=>{try{speechSynthesis.cancel();}catch(e){} done(false);},Math.max(30000,15000+words*1000/speed));
  function done(ok){ if(finished)return; finished=true; clearTimeout(timer); if(stopCur===stop)stopCur=null; res(ok); }
  function stop(){ try{speechSynthesis.cancel();}catch(e){} done(null); }
  if(stopCur)stopCur();stopCur=stop;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang="en-US"; if (enVoice) u.voice=enVoice; u.rate = rate;
    u.onstart = onStart; u.onboundary = () => { if (m) { m.classList.add("open"); setTimeout(()=>m.classList.remove("open"), 90); } };
    u.onend = () => done(true); u.onerror = () => done(false); speechSynthesis.speak(u);
  } catch(_) { done(false); } }); }
/* opts.alt: the other recorded voice · opts.exact: play at this rate, ignoring the speed setting */
async function say(text, rate=1, btn, who, opts={}){
  const m = who || speaker;
  if (btn) btn.setAttribute("aria-pressed","true");
  let flap = null; const onStart = () => { if (m && !flap) { setMood(m,"talk"); flap = setInterval(()=>m.classList.toggle("open", Math.random() > .35), 120); } };
  const r = opts.exact ? rate : rate * (S.settings.rate||1);
  const src = player && clipFor(text, opts.alt);
  hush();
  const ok = src ? await playClip(src, r, onStart) : false;
  const played = ok === false ? await speakTTS(text, r, onStart, m) : ok;
  clearInterval(flap); if (m) { m.classList.remove("open"); if (m.classList.contains("talk")) setMood(m,"idle"); }
  if (btn) btn.setAttribute("aria-pressed","false");
  return played === true;
}
/* lets the learner keep every recorded clip for offline use (the service worker stores what is fetched) */
function clipList(){ return hasClips() ? Object.entries(AUDIO).flatMap(([k,v]) => [...v].map(i => "audio/"+k+"-"+i+".m4a")) : []; }
async function saveClipsOffline(onProgress){ const list = clipList(); let n = 0, fail = 0; const q = list.slice();
  const worker = async () => { while (q.length) { const u = q.shift(); try { const r = await fetch(u); if (!r.ok) fail++; } catch(e) { fail++; } n++; if (onProgress) onProgress(n, list.length); } };
  await Promise.all([1,2,3,4,5,6].map(worker)); return {n, fail}; }
function speakBtn(text, label="듣기", rate=1){ const b = h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span></span>"}); b.querySelector("span").textContent=label; b.onclick=()=>say(text,rate,b); return b; }

/* speech in: the browser's speech recognition (Chrome on Android, Safari on iOS 14.5+) */
let rec = null, dictSession = null, micStalls = 0;
/* A listening session can outlive one browser recognition instance. */
function killDict(){
  const s = dictSession, r = rec; dictSession = null; rec = null;
  if (s) { s.stopping = true; clearTimeout(s.watchdog); clearTimeout(s.silence); clearTimeout(s.restart); if (s.field) s.field.placeholder = s.field.dataset.ph || ""; if (s.button) { s.button.classList.remove("live"); s.button.setAttribute("aria-label","말해서 입력"); } }
  if (r) { try { r.abort(); } catch(e) { try { r.stop(); } catch(_) {} } }
  document.querySelectorAll(".mic.live").forEach(m=>{ m.classList.remove("live"); m.setAttribute("aria-label","말해서 입력"); });
}
function refreshMics(){ document.querySelectorAll(".mic").forEach(m=>m.hidden=!caps.dict); }
function micFor(field, opts={}){
  const b = h("button",{class:"mic",type:"button","aria-label":"말해서 입력",html:ICON.mic});
  b.hidden = !caps.dict;
  // A pending recognition result must never overwrite a learner's edits.
  // Recognition's own synthetic input event is ignored; other programmatic
  // input is ignored only if it did not change the field (e.g. a redraw).
  field.addEventListener("input", e => {
    const s = dictSession;
    if (!s || s.field !== field || s.emittingResult || (!e.isTrusted && field.value === s.lastEmittedValue)) return;
    if (field.dataset.voiceInput === "1") field.dataset.voiceEdited = "1";
    killDict();
    if (s.hasResult && field.value.trim() && typeof field._onSpoken === "function") field._onSpoken();
    toast("직접 입력해 음성 입력을 멈췄어요. 다시 말할 수도 있어요.");
  });
  const listen = (replace = false) => {
    if (dictSession || rec) { stopDict(); return; }
    if(replace){
      // Re-record means start with an empty answer immediately, even when
      // recognition later fails. Notify the surrounding form before starting.
      field.value=""; delete field.dataset.voiceInput; delete field.dataset.voiceEdited; delete field.dataset.speechMs;
      field.dispatchEvent(new Event("input",{bubbles:true}));
    }
    if(!replace && field.value.trim() && field.dataset.voiceInput!=="1")field.dataset.voiceEdited="1";
    hush();
    const s = {field, button:b, stopping:false, base:replace ? "" : field.value.trim(), replacePending:replace, hasResult:false, speaking:false, first:0, last:0, restarts:0, watchdog:null, silence:null, restart:null, lastEmittedValue:field.value, emittingResult:false};
    dictSession = s;
    const finish = () => {
      if (dictSession !== s) return;
      clearTimeout(s.watchdog); clearTimeout(s.silence); clearTimeout(s.restart);
      dictSession = null; rec = null; b.classList.remove("live"); b.setAttribute("aria-label","말해서 입력");
      field.placeholder = field.dataset.ph || "";
      if (s.hasResult && s.first && s.last > s.first) field.dataset.speechMs = String((replace ? 0 : Number(field.dataset.speechMs||0)) + (s.last-s.first) + 400);
      if (s.hasResult && typeof field._onSpoken === "function" && field.value.trim()) field._onSpoken();
    };
    s.finish = finish;
    const scheduleSilence = () => {
      clearTimeout(s.silence);
      if (!opts.continuous && s.hasResult) s.silence = setTimeout(()=>{ if (dictSession === s) stopDict(); }, 2600);
    };
    const armWatchdog = () => {
      clearTimeout(s.watchdog);
      s.watchdog=setTimeout(()=>{
        if(dictSession!==s)return;
        if(s.hasResult){toast("음성 인식이 응답하지 않아 여기까지 입력했어요. 다시 말하거나 직접 고칠 수 있어요.");stopDict();return;}
        killDict(); micStalls++; if(micStalls>=2){caps.dict=false;refreshMics();toast("이 기기에서는 음성 인식이 응답하지 않아 타이핑으로 진행해요.");}
        else toast("음성 인식이 응답하지 않아요. 한 번 더 눌러 보거나 입력해 주세요.");
        if(typeof field._onStall==="function")field._onStall(micStalls);
      },8000);
    };
    const start = () => {
      if (dictSession !== s || s.stopping || !document.contains(field)) { finish(); return; }
      let r; try { r = new SR(); } catch(e) { finish(); toast("음성 인식을 시작하지 못했어요. 다시 시도하거나 입력해 주세요."); return; }
      rec = r; r.lang = "en-US"; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
      let error = false;
      r.onspeechstart = () => { if (dictSession === s) { s.speaking = true; clearTimeout(s.silence); armWatchdog(); } };
      r.onspeechend = () => { if (dictSession === s) { s.speaking = false; scheduleSilence(); } };
      r.onresult = e => {
        if (dictSession !== s || rec !== r) return;
        const pieces = []; let interim = false; const now = Date.now();
        for (let i=0;i<e.results.length;i++){ const x=e.results[i], text=String(x[0].transcript||"").trim(); if (text) pieces.push(text); if (!x.isFinal) interim = true; }
        const recognized = pieces.join(" ");
        if (!recognized) return;
        if(s.replacePending){delete field.dataset.voiceEdited;delete field.dataset.voiceInput;delete field.dataset.speechMs;s.replacePending=false;}
        if (!s.first) s.first = now; s.last = now; s.hasResult = true; micStalls = 0;
        clearTimeout(s.watchdog); if(interim || s.speaking)armWatchdog(); field.value = [s.base, recognized].filter(Boolean).join(" "); field.dataset.voiceInput = "1";
        field.placeholder = "듣고 있어요…"; s.lastEmittedValue=field.value; s.emittingResult=true;
        try { field.dispatchEvent(new Event("input")); } finally { s.emittingResult=false; }
        if (interim || s.speaking) clearTimeout(s.silence); else scheduleSilence();
      };
      r.onerror = e => {
        if (dictSession !== s) return; error = true; clearTimeout(s.silence);
        if (e.error==="not-allowed"||e.error==="service-not-allowed") { caps.dict = false; refreshMics(); toast("마이크 권한이 없어 타이핑으로 진행해요."); }
        else if (e.error==="no-speech") { if (!s.hasResult) toast("소리가 들리지 않았어요. 다시 눌러 말해 주세요."); }
        else if (e.error==="network") toast("음성인식에 인터넷 연결이 필요해요.");
      };
      r.onend = () => {
        if (dictSession !== s || rec !== r) return;
        /* Some browsers end after a phrase despite continuous mode. Resume briefly so a pause does not truncate the next phrase. */
        if (!s.stopping && !error && s.hasResult && Date.now()-s.last < 2400 && s.restarts < 3 && document.contains(field)) {
          s.base = field.value.trim(); s.restarts++; s.speaking = false; rec = null; s.restart = setTimeout(start, 180); scheduleSilence(); return;
        }
        if (!s.stopping && !error && !s.hasResult) toast("음성을 인식하지 못했어요. 다시 눌러 말하거나 직접 입력해 주세요.");
        finish();
      };
      try { r.start(); b.classList.add("live"); b.setAttribute("aria-label","말하기 마치기"); field.placeholder = "듣고 있어요…"; }
      catch(e) { finish(); toast("음성 인식을 시작하지 못했어요. 다시 시도하거나 입력해 주세요."); }
    };
    armWatchdog();
    start();
  };
  b.onclick = () => listen();
  b.recordAgain = () => { if(dictSession || rec)killDict(); listen(true); };
  return b;
}
async function stopDict(){
  const s = dictSession, r = rec; if (!s && !r) return;
  if (s) { s.stopping = true; clearTimeout(s.restart); clearTimeout(s.silence); }
  if (!r) { if (s && s.finish) s.finish(); else killDict(); return; }
  await new Promise(res => { r.addEventListener("end", res, {once:true}); try { r.stop(); } catch(e) { res(); } setTimeout(res, 1500); });
  if (dictSession === s && rec === r) {
    try { r.abort(); } catch(e) {}
    if (dictSession === s && s && s.finish) s.finish(); else if (dictSession === s) killDict();
  }
}

/* ---------- on-device LLM (WebLLM + WebGPU). Weights download once, then stay in the browser cache. ---------- */
const WEBLLM_URL = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.86/+esm";
const MODELS = [
  {key:"std", nm:"표준 · Qwen2.5 1.5B", sub:"대부분의 최신 폰. 한국어 번역도 무난해요.", sz:"약 1GB", f16:"Qwen2.5-1.5B-Instruct-q4f16_1-MLC", f32:"Qwen2.5-1.5B-Instruct-q4f32_1-MLC"},
  {key:"lite", nm:"가벼움 · Qwen2.5 0.5B", sub:"메모리가 적은 폰. 대화가 단순해요.", sz:"약 400MB", f16:"Qwen2.5-0.5B-Instruct-q4f16_1-MLC", f32:"Qwen2.5-0.5B-Instruct-q4f32_1-MLC"},
  {key:"pro", nm:"고품질 · Qwen2.5 3B", sub:"컴퓨터 권장. 휴대폰에서는 메모리 부족으로 화면이 종료될 수 있어요.", sz:"약 2GB", f16:"Qwen2.5-3B-Instruct-q4f16_1-MLC", f32:"Qwen2.5-3B-Instruct-q4f32_1-MLC"}
];
const llm = { lib:null, engine:null, modelId:null, key:null, gpu:undefined, loading:false };
let modelPick = (()=>{ try { return localStorage.getItem("malmun.model") || "lite"; } catch(e){ return "lite"; } })();
async function gpuInfo(){
  if (llm.gpu !== undefined) return llm.gpu;
  try { if (!navigator.gpu) return (llm.gpu = null); const a = await navigator.gpu.requestAdapter(); llm.gpu = a ? {f16: a.features.has("shader-f16")} : null; }
  catch(e) { llm.gpu = null; }
  return llm.gpu;
}
function modelIdFor(key, gpu){ const m = MODELS.find(x=>x.key===key) || MODELS[0]; return gpu && gpu.f16 ? m.f16 : m.f32; }
async function libLoad(){ if (!llm.lib) llm.lib = await import(WEBLLM_URL); return llm.lib; }
async function isCached(key){ try { const gpu = await gpuInfo(); if (!gpu) return false; const lib = await libLoad(); return await lib.hasModelInCache(modelIdFor(key, gpu)); } catch(e) { return false; } }
function cancelWorkerLLM(){ if(!llm.cancelWorkerLoad)return false; llm.cancelWorkerLoad(); return true; }
function stopLoadingLLM(){ if(!llm.loading)return false; if(llm.loadPhase==="preparing" && llm.loadToken){llm.loadToken.cancelled=true;return true;} return cancelWorkerLLM(); }
function loadLLM(key, onProgress, onPhase){
  if (llm.promise) return llm.promise;
  llm.loading = true;const token={cancelled:false};llm.loadToken=token;llm.loadPhase="preparing";
  llm.promise = loadLLMImpl(key, onProgress, onPhase,token).finally(() => { llm.loading = false; llm.promise = null;llm.loadToken=null;llm.loadPhase=null; });
  return llm.promise;
}
async function loadLLMImpl(key, onProgress, onPhase,token){
  const checkCancelled=()=>{if(token.cancelled){const e=new Error("AI 준비가 중단됐어요.");e.code="cancelled";throw e;}};
  const gpu = await gpuInfo(); checkCancelled(); if (!gpu) throw new Error("nogpu");
  const id = modelIdFor(key, gpu);
  if (llm.engine && llm.modelId === id) return;
  {
    const lib = await libLoad();checkCancelled();
    // These short conversations do not need the model's default 4096-token cache.
    // A smaller context reduces GPU memory pressure during initialization.
    const chatOptions = {context_window_size:2048};
    if (llm.engine) { try { await llm.engine.unload(); } catch(e){} llm.engine = null; } checkCancelled();
    if (llm.worker) { try { llm.worker.terminate(); } catch(e){} llm.worker = null; }
    /* prefer a Web Worker so generation never freezes the UI; fall back to the main thread */
    try {
      llm.worker = new Worker(new URL("./worker.js", location.href), { type: "module" });
      const worker = llm.worker;
      let rejectFailure;
      const failure = new Promise((_, reject) => { rejectFailure = reject; });
      let cancelled=false;
      const cancel=()=>{if(cancelled)return;cancelled=true;const e=new Error("AI 준비가 중단됐어요.");e.code="cancelled";rejectFailure(e);try{worker.terminate();}catch(_){};};
      llm.cancelWorkerLoad=cancel;
      llm.loadPhase="worker";
      if(onPhase)onPhase("worker");
      const onError = event => rejectFailure(new Error(event.message || "AI worker failed"));
      worker.addEventListener("error", onError);
      worker.addEventListener("messageerror", onError);
      try {
        await Promise.race([new Promise((resolve, reject) => {
          const timer = setTimeout(() => { worker.removeEventListener("message", onReady); reject(new Error("AI worker startup timed out")); }, 20000);
          function onReady(event){ if (event.data && event.data.kind === "worker-ready") { clearTimeout(timer); worker.removeEventListener("message", onReady); resolve(); } }
          worker.addEventListener("message", onReady);
          failure.catch(error => { clearTimeout(timer); worker.removeEventListener("message", onReady); reject(error); });
        }), failure]);
        const pendingEngine=Promise.resolve(lib.CreateWebWorkerMLCEngine(worker, id, { initProgressCallback: p=>{if(!cancelled && onProgress)onProgress(p);} }, chatOptions));
        pendingEngine.then(engine=>{if(cancelled && engine && typeof engine.unload==="function"){try{Promise.resolve(engine.unload()).catch(()=>{});}catch(_){}}},()=>{});
        llm.engine = await Promise.race([pendingEngine, failure]);
      } finally {
        if(llm.cancelWorkerLoad===cancel)llm.cancelWorkerLoad=null;
        worker.removeEventListener("error", onError);
        worker.removeEventListener("messageerror", onError);
      }
    } catch(e) {
      if (llm.worker) { try { llm.worker.terminate(); } catch(_){} llm.worker = null; }
      if(e && e.code==="cancelled")throw e;
      if (/memory|OOM|allocate|Device was lost/i.test(String(e && e.message || e))) throw e;
      // Retrying the largest model on the iPhone UI thread can increase pressure after a worker failure.
      if (key === "pro" && isIOS()) throw new Error("고품질 모델을 안전하게 시작하지 못했어요. 가벼운 모델을 선택하거나 AI 없이 학습해 주세요.");
      llm.loadPhase="fallback";if(onPhase)onPhase("fallback");
      try { llm.engine = await lib.CreateMLCEngine(id, { initProgressCallback: onProgress }, chatOptions); }
      catch (fallbackError) {
        const error = new Error("AI 초기화 실패: " + String(fallbackError && fallbackError.message || fallbackError));
        error.workerCause = String(e && e.message || e);
        throw error;
      }
    }
    llm.modelId = id; llm.key = key;
    try { localStorage.setItem("malmun.model", key); } catch(e){}
  }
}
function parseLoose(t){
  try { return JSON.parse(t); } catch(e){}
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a > -1 && b > a) { try { return JSON.parse(t.slice(a, b+1)); } catch(e){} }
  return null;
}
async function llmJSON(system, user, maxTokens=280){
  const r = await llm.engine.chat.completions.create({
    messages:[{role:"system",content:system},{role:"user",content:user}],
    temperature:0.6, max_tokens:maxTokens, response_format:{type:"json_object"}
  });
  const txt = (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || "";
  return parseLoose(txt) || {reply: txt.trim()};
}
