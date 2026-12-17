/* 재잘 · 30-second speaking task: answer an open question using the unit's chunks. Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
/* Longer turns invite free speaking. The optional on-device AI offers a polished version and one suggestion. */
const SPEAK_SECONDS = 30;
const SPEAK_MIN_LEARNED = 6;

function unitById(id){ return buildCurriculum().units.find(u => u.id === id) || null; }
function learnedIn(unit){ return unit ? unit.cards.filter(id => S.cards[id] && S.cards[id].reps > 0) : []; }
function speakReady(unit){ unit=unit || currentUnit(); return !!(unit && ((typeof getUnifiedUnitProgress === "function" && getUnifiedUnitProgress(unit.id).completed) || (S.scenePractice && S.scenePractice[unit.id]))) || learnedIn(unit).length >= SPEAK_MIN_LEARNED; }
/* the question asked least recently for this unit's situation and level */
function promptFor(unit){
  const list = PROMPTS.filter(p => p.tag === unit.tag && p.lvl === unit.lvl);
  const last = en => { const r = (S.speakouts||[]).find(x => x.q === en); return r ? r.t : 0; };
  return list.sort((a,b) => last(a.en) - last(b.en))[0] || PROMPTS.find(p => p.lvl === unit.lvl) || PROMPTS[0];
}
/* two or three chunks the learner already knows from this unit, strongest first so the task stretches without stalling */
function speakTargets(unit, n = 3){
  return shuffle(learnedIn(unit).sort((a,b) => mastery(b) - mastery(a)).slice(0, 8)).slice(0, n).map(cardById).filter(Boolean);
}
/* a chunk counts as used when some stretch of the answer matches it closely (word order kept, small slips allowed) */
function chunkUsed(answerToks, en){
  const T = toks(en); if (!T.length) return false;
  let best = 0;
  for (let len = Math.max(1, T.length - 2); len <= T.length + 2; len++)
    for (let i = 0; i + len <= answerToks.length; i++) { const W = answerToks.slice(i, i + len); const r = lcs(W, T); best = Math.max(best, 2 * r.len / (W.length + T.length)); }
  return best >= 0.8;
}
function speakMetrics(answer, targets, lvl, speechMs){
  const A = toks(answer), words = A.length;
  const used = targets.filter(c => chunkUsed(A, c.en));
  const wpm = speechMs >= 1500 ? Math.round(words / (speechMs / 60000)) : null;
  const sentences = Math.max(1, (answer.match(/[.!?]+(\s|$)/g) || []).length || Math.round(words / 12));
  return { words, used, wpm, sentences, mlu: +(words / sentences).toFixed(1) };
}

function taskSpeakout(box, step){
  const unit = unitById(step.id) || currentUnit();
  const q = promptFor(unit), targets = speakTargets(unit, ['A1','A2'].includes(unit.lvl) ? 2 : 3), t0 = Date.now();
  header(box, unit.lvl === 'A1' ? "짧은 문장으로 말해 볼래?" : unit.lvl === 'A2' ? "한두 문장으로 말해 볼래?" : `${SPEAK_SECONDS}초 동안 말해 볼래?`, "think");
  box.append(h("p",{class:"prompt-en"}, q.en), h("p",{class:"ctx"}, q.ko));
  if (targets.length) box.append(h("div",{class:"speak-targets"}, h("div",{class:"ctx"},"이 단원 표현을 넣어 봐"),
    ...targets.map(c => h("div",{class:"st","data-en":c.en}, h("b",{}, c.en), h("small",{}, c.ko)))));
  const timer = h("div",{class:"speak-timer","aria-live":"off"}, h("span",{class:"tm"}, String(SPEAK_SECONDS)), h("small",{}, " 초 · 내 속도로 말해요"));
  box.append(timer);
  let left = SPEAK_SECONDS, tick = null;
  const start = () => { if (tick) return; tick = setInterval(() => { if (!document.contains(box)) { clearInterval(tick); return; }
    left--; timer.querySelector(".tm").textContent = String(Math.max(0, left));
    if (left <= 0) { clearInterval(tick); timer.classList.add("over"); toast("30초 끝! 마무리하고 확인을 눌러"); } }, 1000); };
  const ta = answerBox(box, caps.dict ? "마이크를 누르고 이어서 말해요 (또는 입력)" : "영어로 입력하세요", async ans => {
    const activeSession = session;
    clearInterval(tick);
    const spoken=ta.dataset.voiceInput === "1";
    const m = speakMetrics(ans, targets, unit.lvl, spoken ? Number(ta.dataset.speechMs || 0) : 0);
    let ai = null;
    if (llm.engine && m.words >= 3) {
      box.append(h("p",{class:"typing"},"앵두가 답변을 보는 중…"));
      try { ai = await llmJSON(`You are a kind English speaking coach for Korean learners at CEFR ${unit.lvl}. Review one spoken answer and reply with one JSON object:
"better": a natural improved version of the learner's answer that keeps their ideas (max 70 words),
"good_ko": one specific strength in Korean,
"fix_ko": the single most useful fix in Korean (grammar, word choice or linking), with one short English example.`, `Question: ${q.en}\nAnswer: ${ans}\nRespond as JSON.`, 360); } catch(e) { ai = null; }
      box.querySelectorAll(".typing").forEach(x => x.remove());
    }
    if (session !== activeSession || !document.contains(box)) return;
    finishSpeakout(box, unit, q, targets, m, ai, spoken);
  }, {continuous: true});
  ta.addEventListener("input", start, {once: true});
  box.querySelectorAll(".mic").forEach(b => b.addEventListener("click", start, {once: true}));
}

function finishSpeakout(box, unit, q, targets, m, ai, spoken){
  const s = session;
  climb(3);
  let gain = addXP(15); s.xp += gain;
  S.speakouts = [{t: Date.now(), d: dayKey(), unit: unit.id, lvl: unit.lvl, q: q.en, words: m.words, wpm: m.wpm, used: m.used.length, of: targets.length, mode:spoken?"voice":"text"}, ...(S.speakouts||[])].slice(0, 30);
  if (spoken) { S.speakDay = dayKey(); track("speakout"); } save();
  track("produce"); rememberSession(s.i + 1);
  $("#app").querySelectorAll(".actionbar").forEach(x => x.remove());
  setMood(box.mascot, "happy"); sfx("ding"); haptic(15);
  const kpi = (v, l) => h("div",{class:"kpi"}, h("b",{}, v), h("span",{}, l));
  const inner = h("div",{class:"in"},
    h("div",{class:"head"}, mascot(44, "happy"), h("span",{}, spoken ? "직접 말해 봤어요!" : "입력으로 연습했어요"), h("span",{class:"xpfloat"}, "+" + gain + " XP")),
    h("div",{class:"kpis speak-kpis"}, kpi(String(m.words), "사용한 단어 수"), targets.length ? kpi(`${m.used.length}/${targets.length}`, "단원 표현 사용") : "", kpi(m.wpm ? String(m.wpm) : "–", "분당 단어(WPM) · 참고"), kpi(String(m.mlu), "문장당 단어")));
  const reflection = h("p",{class:"ctx",role:"status"});
  if (!spoken) inner.append(h("p",{class:"ctx"},"입력한 답은 말하기 완료로 기록하지 않아요."));
  const check = h("button",{class:"ghost sm",type:"button",onclick:()=>{ reflection.textContent="전하려던 내용을 말했어요. 다음에는 세부 내용을 바꿔 봐요."; }},"전했어요");
  const again = h("button",{class:"ghost sm",type:"button",onclick:()=>{ reflection.textContent="괜찮아요. 다음 연습에서 질문을 다시 살펴봐요."; }},"아직 어려워요");
  inner.append(h("p",{class:"ctx"},"질문에 필요한 내용을 전달했나요? 직접 확인해 보세요."), h("div",{class:"row"},check,again), reflection);
  if (targets.length) inner.append(h("div",{class:"speak-targets done"}, ...targets.map(c => h("div",{class:"st" + (m.used.includes(c) ? " ok" : "")}, h("b",{}, (m.used.includes(c) ? "✓ " : "") + c.en), h("small",{}, c.ko)))));
  if (ai && ai.better) inner.append(h("div",{class:"ctx"},"이렇게 말하면 더 자연스러워"), h("p",{style:"font-weight:700;line-height:1.6"}, tapText(String(ai.better), {en:String(ai.better), ko:""})), h("div",{class:"row"}, speakBtn(String(ai.better),"듣기")));
  if (ai && ai.good_ko) inner.append(h("p",{class:"ctx"}, "잘한 점 · " + ai.good_ko));
  if (ai && ai.fix_ko) inner.append(h("p",{class:"ctx"}, "다음엔 · " + ai.fix_ko));
  if (!ai) inner.append(h("p",{class:"ctx"}, "질문에 전하고 싶은 내용을 담았는지 살펴보세요. 단어 수와 속도는 참고 지표예요."));
  const next = h("button",{class:"primary",onclick:()=>{ sfx("tap"); s.i++; renderStep(); }}, s.i + 1 >= s.steps.length ? "결과 보기" : "다음");
  inner.append(next);
  $("#app").append(h("div",{class:"fb good",role:"status"}, inner)); next.focus();
}

/* #speak: a speaking-only session for the current (or chosen) unit */
let speakUnitNext = null;
function viewSpeak(app){
  const unit = (speakUnitNext && unitById(speakUnitNext)) || currentUnit(); speakUnitNext = null;
  if (!speakReady(unit)) { app.append(h("section",{class:"celebrate"}, mascot(110,"think"), h("h1",{class:"title"},"표현을 조금 더 익히고 오자!"),
    h("p",{class:"muted"}, `이 단원의 대화를 마치거나 기존 표현 ${SPEAK_MIN_LEARNED}개를 연습하면 열려요. 기존 표현 연습 ${learnedIn(unit).length}개.`),
    h("button",{class:"primary",onclick:()=>{ location.hash = "#learn"; }},"통합 학습 시작하기"))); return; }
  session = {steps:[{type:"speakout", id:unit.id}], i:0, combo:0, xp:0, right:0, total:0, misses:{}, retried:new Set(), started:Date.now(), done:false, unit:{id:unit.id, complete:unit.complete, lvl:unit.lvl}, speakOnly:true};
  renderStep();
}
/* '나' tab: how long and how fast answers have become */
function speakGrowth(){
  const list = (S.speakouts||[]).slice(0, 10).reverse(); if (!list.length) return null;
  const mx = Math.max(...list.map(x => x.words), 1);
  const avg = k => { const v = list.map(x => x[k]).filter(x => x != null); return v.length ? Math.round(v.reduce((a,b)=>a+b,0) / v.length) : null; };
  return h("section",{class:"card-s",id:"speak-growth"}, h("h2",{class:"sec-h"},"말하기·입력 연습 기록"),
    h("p",{class:"ctx"}, `최근 ${list.length}번 평균 ${avg("words")}단어` + (avg("wpm") ? ` · 분당 ${avg("wpm")}단어` : "")),
    h("div",{class:"spark","aria-label":"최근 30초 말하기 단어 수"}, ...list.map(x => h("i",{style:`height:${Math.max(8, x.words / mx * 100)}%`,title:`${x.d} · ${x.words}단어`}))),
    h("button",{class:"ghost",type:"button",onclick:()=>{ location.hash = "#speak"; }},"30초 말하기 하러 가기"));
}
