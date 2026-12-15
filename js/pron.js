/* 재잘 · 발음 연습: 원문을 듣고 녹음한 다음 자신의 발화와 인식된 문장을 확인한다.
   음성인식의 결과와 말하기 속도는 발음의 정확도나 의사소통 능력 점수로 환산하지 않는다.
   Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
const PRON = { FRAME_MS: 30, SILENCE_END_MS: 1200, MAX_MS: 12000, MIN_SPEECH_MS: 250 };
const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

/* ---------- pure analysis (tested with synthetic input in tests/pron.js) ---------- */
/* frames: RMS per 30 ms. Noise floor from the quietest 20% of frames; speech is well above it. Returns voiced segments. */
function vadSegments(frames, frameMs = PRON.FRAME_MS){
  if (!frames.length) return {segments:[], floor:0, thr:0};
  const sorted = [...frames].sort((a,b) => a-b), floor = sorted[Math.floor(sorted.length * .2)] || 0;
  const thr = Math.max(floor * 3, 0.012);
  const segs = []; let start = -1, quiet = 0;
  frames.forEach((v, i) => {
    if (v > thr) { if (start < 0) start = i; quiet = 0; }
    else if (start >= 0 && ++quiet * frameMs >= 180) { segs.push([start, i - quiet + 1]); start = -1; quiet = 0; }
  });
  if (start >= 0) segs.push([start, frames.length - quiet]);
  return {segments: segs.map(([a,b]) => ({start:a*frameMs, end:b*frameMs})).filter(s => s.end - s.start >= 60), floor, thr};
}
/* ---------- recording ---------- */
/* resolves with {blob, frames, heard, recognized} when the learner stops talking (or taps stop) */
async function recordSpeech(onLevel, stopSignal){
  const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}});
  let ac, src, an, rec;
  const chunks = [];
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); src = ac.createMediaStreamSource(stream);
    an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an);
    const mime = ["audio/webm;codecs=opus","audio/mp4","audio/webm"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
    rec = new MediaRecorder(stream, mime ? {mimeType:mime} : undefined);
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  } catch(e) {
    stream.getTracks().forEach(t => t.stop());
    if (ac) ac.close().catch(()=>{});
    throw e;
  }
  const buf = new Float32Array(an.fftSize);
  let heard = "", recognized = false, sr = null;
  if (caps.dict && SR) { try { sr = new SR(); sr.lang = "en-US"; sr.interimResults = false; sr.continuous = true; sr.maxAlternatives = 1;
    sr.onresult = e => { let t = ""; for (let i = 0; i < e.results.length; i++) if (e.results[i].isFinal) t += e.results[i][0].transcript + " "; heard = t.trim(); recognized = true; };
    sr.onerror = () => {}; sr.start(); } catch(e) { sr = null; } }
  try { rec.start(100); } catch(e) {
    try { sr && sr.stop(); } catch(_) {}
    stream.getTracks().forEach(t => t.stop()); ac.close().catch(()=>{}); throw e;
  }
  const frames = []; const t0 = performance.now(); let spoke = false, quietMs = 0;
  return new Promise(resolve => {
    const tick = setInterval(() => {
      an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i]*buf[i]; const rms = Math.sqrt(s / buf.length);
      frames.push(rms); if (onLevel) onLevel(rms);
      const floor = Math.min(...frames.slice(0, 10)), thr = Math.max(floor * 3, 0.012);
      if (rms > thr) { spoke = true; quietMs = 0; } else if (spoke) quietMs += PRON.FRAME_MS;
      const elapsed = performance.now() - t0;
      if ((spoke && quietMs >= PRON.SILENCE_END_MS) || elapsed >= PRON.MAX_MS || (stopSignal && stopSignal.stop)) finish();
    }, PRON.FRAME_MS);
    let done = false;
    const finish = () => { if (done) return; done = true; clearInterval(tick);
      rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); ac.close().catch(()=>{});
        /* recognition results arrive a moment after the audio ends */
        setTimeout(() => { try { sr && sr.stop(); } catch(e) {} setTimeout(() => resolve({blob: new Blob(chunks, {type: rec.mimeType || "audio/webm"}), frames, heard, recognized}), 500); }, 200); };
      try { rec.stop(); } catch(e) {
        try { sr && sr.stop(); } catch(_) {}
        stream.getTracks().forEach(t => t.stop()); ac.close().catch(()=>{});
        resolve({blob:null, frames, heard, recognized});
      } };
  });
}
/* ---------- the sheet ---------- */
function openPronounce(en, ko){
  if (!canRecord()) { toast("이 브라우저에서는 녹음을 쓸 수 없어요."); return; }
  openSheet("발음 연습", inner => {
    const words = h("p",{class:"pa-words prompt-en"}, en);
    const note = h("p",{class:"ctx",role:"status"},"문장을 듣고 내 목소리를 녹음해 다시 들어요. 발음의 정확도나 능력을 평가하지 않아요.");
    const recognized = h("textarea",{rows:"2","aria-label":"인식된 문장 확인 및 수정",style:"width:100%;font-size:16px"});
    const recognition = h("div",{class:"card-s",hidden:true}, h("b",{},"인식된 문장 · 직접 확인"),
      h("p",{class:"ctx"},"음성 인식은 잘못 받아쓸 수 있어요. 말한 내용과 다르면 직접 고쳐 보세요."), recognized);
    const level = h("div",{class:"pa-level","aria-hidden":"true"}, h("i",{}));
    const mine = h("button",{class:"speak",type:"button",disabled:true,html:ICON.spk+"<span>내 녹음 듣기</span>"});
    const go = h("button",{class:"primary pa-go",type:"button","data-act":"pa-record"}, "말하기");
    inner.append(words, ko ? h("p",{class:"ctx"}, ko) : "", h("div",{class:"row"}, speakBtn(en,"문장 듣기"), mine), level, go,
      h("p",{class:"ctx"},"음성 인식은 브라우저의 서비스를 사용하며 제공자에 따라 외부에서 처리될 수 있어요. 녹음과 인식 문장은 이 화면에만 머물러요."), recognition, note);
    let url = null, signal = null, playback = null;
    const stopPlayback = () => {
      if (!playback) return;
      const previous = playback; playback = null;
      previous.pause(); previous.removeAttribute('src');
    };
    const onClose = () => {
      if (inner.isConnected) return;
      if (signal) signal.stop = true;
      stopPlayback();
      if (url) URL.revokeObjectURL(url);
      url = null; document.removeEventListener("sheetclosed", onClose);
    };
    document.addEventListener("sheetclosed", onClose);
    mine.onclick = () => { if (!url) return; stopPlayback(); const a = playback = new Audio(url); a.play().catch(()=>{ if (playback === a && inner.isConnected) note.textContent = "녹음을 재생하지 못했어요. 다시 녹음해 볼 수 있어요."; }); };
    go.onclick = async () => {
      if (signal) { signal.stop = true; return; }
      stopPlayback(); hush(); signal = {stop:false}; go.textContent = "말하기 완료"; go.classList.add("live"); note.textContent = "듣고 있어요… 다 말하면 잠시 멈추면 돼요.";
      let r; try { r = await recordSpeech(v => { level.firstChild.style.width = Math.min(100, v * 600) + "%"; }, signal); }
      catch(e) { signal = null; if (!inner.isConnected) return; go.textContent = "다시 말하기"; go.classList.remove("live"); note.textContent = "녹음하지 못했어요. 마이크 권한과 브라우저의 녹음 지원 여부를 확인하고 다시 시도해 주세요."; return; }
      if (!inner.isConnected) return;
      signal = null; go.textContent = "다시 말하기"; go.classList.remove("live"); level.firstChild.style.width = "0";
      if (url) URL.revokeObjectURL(url); url = r.blob && r.blob.size ? URL.createObjectURL(r.blob) : null; mine.disabled = !url;
      recognized.value = r.recognized && typeof r.heard === "string" ? r.heard.trim() : "";
      recognition.hidden = !recognized.value;
      const hasSound = vadSegments(r.frames || []).segments.length > 0;
      if (!url) note.textContent = "녹음을 저장하지 못했어요. 마이크 권한을 확인하고 다시 말해 주세요.";
      else if (!hasSound) note.textContent = "소리가 작게 녹음됐을 수 있어요. 내 녹음을 듣고 필요하면 다시 말해 주세요.";
      else if (!recognized.value) note.textContent = "인식된 문장이 없어요. 내 녹음을 듣거나 다시 말해 주세요. 인식 실패는 발음 평가가 아니에요.";
      else note.textContent = "내 녹음과 인식된 문장을 확인해요. 인식 결과는 발음 평가가 아니에요.";
      if (url && hasSound) { sfx("ding"); track("shadow"); save(); }
    };
  });
}
