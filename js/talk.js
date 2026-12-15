/* 재잘 · AI role-play. Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
/* ---------- TALK: AI role-play with recasts, hints, missions ---------- */
let recommendedTalkNext = null;
function recommendedQuestionCard(){
  const unit = nextRotationUnit(buildCurriculum()), preferred = [unit.tag, ...(S.settings.interests || []).filter(t=>t!==unit.tag)];
  let pool = preferred.flatMap(tag=>PROMPTS.filter(p=>p.tag===tag && p.lvl===unit.lvl));
  if (!pool.length) pool = PROMPTS.filter(p=>p.lvl===unit.lvl);
  if (!pool.length) return h("div");
  let index = Math.floor(Date.now()/86400000) % pool.length;
  const box = h("section",{class:"card-s question-card","aria-labelledby":"question-title"});
  const draw = () => {
    const q = pool[index];
    const go = () => {
      if (llm.engine) { recommendedTalkNext = q; location.hash = "#talk"; return; }
      openSheet("말하기 시작", inner => inner.append(h("p",{class:"ctx"},"이 질문으로 AI와 대화하려면 먼저 이 기기에서 AI를 준비해야 해요. AI 없이 카페 주문을 고르는 별도 연습도 할 수 있어요."),
        h("button",{class:"primary",type:"button",onclick:()=>{ recommendedTalkNext=q; closeSheet(); location.hash="#talk"; }},"AI 준비하기"),
        h("button",{class:"ghost",type:"button",onclick:()=>{ closeSheet(); location.hash="#guided"; }},"AI 없이 카페 주문 연습")));
    };
    box.replaceChildren(h("p",{class:"eyebrow"},"선택 · 말하기 연습"), h("h2",{id:"question-title",class:"sec-h"},`${q.tag} 이야기`),
      h("p",{class:"question-en"},q.en), h("p",{class:"ctx"},q.ko), h("p",{class:"ctx"},"질문에 답하고 이유나 경험을 덧붙여 봐요."),
      h("div",{class:"row"},h("button",{class:"primary",type:"button",onclick:go},"이 질문으로 말하기"), h("button",{class:"ghost",type:"button",onclick:()=>{ index=(index+1)%pool.length; draw(); }},"다른 질문 보기")));
  };
  draw(); return box;
}
function viewTalk(app, preferredTag){
  if (recommendedTalkNext && llm.engine) {
    const q = recommendedTalkNext; recommendedTalkNext = null;
    return startTalk({tag:q.tag,lvl:q.lvl,t:q.tag+" 이야기",d:q.ko,persona:"a friendly English conversation partner",setting:"Discuss the learner's answer to the opening question.",missions:["질문에 답하기","이유나 예시 말하기"]}, q);
  }
  const m = mascot(80); speaker = m; S.practiceMode = "talk";
  app.append(practiceSwitch("talk"), h("p",{class:"eyebrow"},"AI 상황극"), h("section",{class:"greet"}, m, h("div",{class:"bubble"}, h("b",{},"말로 써 봐야 남아!"), "상황을 고르면 내가 역할을 맡을게. 틀려도 괜찮아, 힌트 주고 다시 말할 기회를 줄게.")),
    h("p",{class:"practice-purpose"},"배운 표현을 상황에 맞게 직접 말하고 대화를 이어 가는 연습이에요."),
    h("p",{class:"ctx"},"AI 추론은 이 기기에서 처리돼요. 음성 입력은 브라우저의 음성인식 서비스를 사용하며, 제공자에 따라 음성이 외부로 전송될 수 있어요. 직접 입력할 수도 있어요."));
  const setup = h("section",{class:"card-s talk-setup"});
  const list = h("div",{class:"scen"});
  const li = LEVELS.indexOf(myLevel());
  const distance = sc => Math.abs(LEVELS.indexOf(sc.lvl)-li);
  [...SCENARIOS].sort((a,b)=>distance(a)-distance(b) || Number(b.tag===preferredTag)-Number(a.tag===preferredTag)).forEach(sc => list.append(h("button",{onclick:()=>startTalk(sc)}, h("span",{class:"lvl"}, sc.lvl), h("div",{}, h("div",{class:"t"}, sc.t), h("div",{class:"d"}, sc.d + (sc.lvl===myLevel() ? " · 내 레벨" : ""))), h("span",{class:"mono muted","aria-hidden":"true"},"→"))));
  const guided = h("button",{class:"cta alt",type:"button",onclick:()=>{ location.hash="#guided"; }},
    h("div",{}, h("b",{},"카페에서 주문 연습"), h("span",{},"AI 준비 없이 듣고 대답을 골라요")),
    h("span",{class:"arrow","aria-hidden":"true"},"→"));
  app.append(setup, guided, list);
  const gate = () => { list.querySelectorAll("button").forEach(b => b.disabled = !llm.engine);
    if (llm.engine && recommendedTalkNext && document.contains(setup)) { app.replaceChildren(); viewTalk(app,preferredTag); } };
  gate();
  renderSetup(setup, gate);
}
async function renderSetup(box, onReady){
  box.replaceChildren(h("h2",{},"폰 안의 AI 준비"), h("p",{class:"typing"},"이 기기에서 AI를 돌릴 수 있는지 확인하는 중…"));
  const gpu = await gpuInfo();
  if (!gpu) {
    box.replaceChildren(h("h2",{},"이 브라우저에서는 AI를 돌릴 수 없어요"),
      h("p",{}, "폰 안에서 AI를 돌리려면 WebGPU가 필요해요. Android는 최신 Chrome, iPhone은 iOS 26 이상 Safari, 컴퓨터는 Chrome이나 Edge에서 열어 주세요."),
      h("p",{class:"ctx"}, "통합 학습과 표현함은 이 브라우저에서도 그대로 쓸 수 있어요."),
      h("button",{class:"ghost",type:"button",onclick:()=>{llm.gpu=undefined;renderSetup(box,onReady);}},"다시 확인"));
    return;
  }
  if (llm.loading && llm.promise) {
    box.replaceChildren(h("h2",{},"폰 안의 AI 준비"), h("p",{class:"typing"}, "AI를 준비하고 있어요. 잠시 기다려 주세요."));
    try { await llm.promise; } catch(e) {}
    if (document.contains(box)) renderSetup(box, onReady);
    return;
  }
  if (llm.engine) {
    const m = MODELS.find(x=>x.key===llm.key);
    box.replaceChildren(h("div",{class:"row",style:"justify-content:space-between"}, h("div",{}, h("div",{style:"font-weight:700"},"AI 준비됨"), h("div",{class:"ctx"}, m ? m.nm : llm.modelId)), h("span",{class:"chip ok"},"오프라인 동작")));
    onReady(); return;
  }
  const picker = h("div",{class:"models",role:"radiogroup","aria-label":"AI 모델 고르기"});
  const go = h("button",{class:"primary"}, "");
  const withoutAI = h("button",{class:"ghost",type:"button",onclick:()=>{location.hash="#home";}},"AI 없이 기본 학습하기");
  const cancel = h("button",{class:"ghost",type:"button",hidden:true,disabled:true,onclick:()=>{if(cancelWorkerLLM()){cancel.disabled=true;cancel.textContent="AI 준비를 중단하는 중…";}}},"AI 준비 중단하고 학습하기");
  const dl = h("div",{class:"dl",hidden:true}, h("div",{class:"bar"}, h("i",{})), h("div",{class:"txt"}));
  const error = h("p",{class:"ctx",role:"status",hidden:true});
  const cached = {};
  const draw = () => {
    picker.replaceChildren(...MODELS.map(m => h("button",{class:"model",type:"button",role:"radio",disabled:go.disabled,"aria-checked":String(m.key===modelPick),onclick:()=>{ modelPick = m.key; draw(); }},
      h("span",{class:"dot","aria-hidden":"true"}), h("div",{}, h("div",{class:"nm"}, m.nm), h("div",{class:"sub"}, m.sub)), h("span",{class:"sz"}, cached[m.key] ? "저장됨" : m.sz))));
    go.textContent = cached[modelPick] ? "AI 깨우기" : "모델 받기 (" + (MODELS.find(m=>m.key===modelPick)||MODELS[0]).sz + ", 처음 한 번)";
  };
  box.replaceChildren(h("h2",{},"폰 안의 AI 준비"), h("p",{class:"ctx"},"AI 없이도 기본 학습을 바로 시작할 수 있어요."), withoutAI, picker, h("p",{class:"ctx"}, "처음 사용할 때 모델을 내려받아요. 실행할 때는 다운로드 크기보다 더 많은 기기 메모리가 필요해요. iPhone에서 고품질 모델 준비 중 화면이 종료된 사례가 있으며 원인은 확인 중이에요. Wi-Fi에서 가벼운 모델부터 시도해 보세요."), dl, error, go,cancel);
  draw();
  MODELS.forEach(async m => { cached[m.key] = await isCached(m.key); draw(); });
  go.onclick = async () => {
    error.hidden = true; error.textContent = "";
    go.disabled = true; withoutAI.disabled = true; picker.querySelectorAll("button").forEach(b=>b.disabled=true); dl.hidden = false;
    const bar = dl.querySelector("i"), txt = dl.querySelector(".txt");
    try {
      await loadLLM(modelPick, r => { bar.style.width = Math.round((r.progress||0)*100) + "%"; txt.textContent = r.text || ""; },phase=>{cancel.hidden=phase!=="worker";cancel.disabled=phase!=="worker";if(phase==="fallback")txt.textContent="이 방식은 준비가 끝날 때까지 중단할 수 없어요.";});
      toast("AI가 준비됐어요. 상황을 골라 주세요.");
      if(document.contains(box))renderSetup(box, onReady);
    } catch(e) {
      if(e && e.code==="cancelled"){if(document.contains(box)){toast("AI 준비를 중단했어요. 기본 학습을 시작할 수 있어요.");location.hash="#home";}return;}
      cancel.hidden=true;cancel.disabled=true;
      dl.hidden = true; go.disabled = false; withoutAI.disabled = false; picker.querySelectorAll("button").forEach(b=>b.disabled=false);
      const msg = String(e && e.message || e);
      const hint = /memory|OOM|allocate|device.*lost|buffer.*size|out of bounds/i.test(msg) ? "기기 메모리가 부족하거나 GPU 한도에 도달했을 수 있어요. 다른 앱을 닫고 가벼운 모델을 골라 다시 시도해 주세요." : /quota|storage/i.test(msg) ? "저장 공간을 확인하고 다시 시도해 주세요." : /fetch|network|Failed to/i.test(msg) ? "모델을 받지 못했어요. 인터넷 연결을 확인해 주세요." : "AI를 켜지 못했어요. 다시 시도하거나 더 가벼운 모델을 골라 주세요.";
      error.textContent = hint + " 오류: " + msg;
      error.hidden = false;
    }
  };
}
/* A short guided exchange works on devices that cannot load an AI model. */
function viewGuidedTalk(app){
  setFocusMode(true);
  const turns = [
    {prompt:"Hi! What would you like?", ko:"무엇을 주문하시겠어요?", options:[["Can I have a coffee, please?",true],["Where is the station?",false],["I have a reservation.",false]], reply:"Sure! What size?"},
    {prompt:"What size would you like?", ko:"어떤 크기로 드릴까요?", options:[["A small one, please.",true],["It's next to the bank.",false],["At seven o'clock.",false]], reply:"A small coffee. For here or to go?"},
    {prompt:"For here or to go?", ko:"매장에서 드시나요, 포장하시나요?", options:[["To go, please.",true],["I'm from Seoul.",false],["It is Monday.",false]], reply:"To go. Here you are!"}
  ];
  let i = 0;
  function draw(){
    app.replaceChildren(h("div",{class:"topbar"}, h("button",{class:"x","aria-label":"연습 그만하기",onclick:()=>{ location.hash="#talk"; }},"×"),
      h("div",{class:"prog",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(turns.length),"aria-valuenow":String(i)},h("i",{style:`width:${i/turns.length*100}%`}))));
    if (i >= turns.length) {
      setFocusMode(false);
      app.append(h("section",{class:"celebrate"}, mascot(110,"happy"), h("h1",{class:"title"},"주문 연습을 마쳤어요!"),
        h("p",{class:"muted"},"다음엔 음료와 크기를 바꿔서 소리 내어 말해 보세요.")));
      actionBar(h("button",{class:"primary",onclick:()=>{ location.hash="#talk"; }},"연습으로 돌아가기"));
      return;
    }
    const turn = turns[i], box = h("section",{class:"task guided-task"}), note = h("p",{class:"ctx",role:"status"});
    app.append(box); header(box, "카페에서 주문해 봐요");
    box.append(h("p",{class:"prompt-en"},turn.prompt), h("p",{class:"ctx"},turn.ko),
      h("div",{class:"row"},speakBtn(turn.prompt,"듣기")),h("p",{class:"ctx"},"알맞은 대답을 고르고 소리 내어 말해 봐요."));
    const options = h("div",{class:"opts"});
    turn.options.forEach(([text, correct]) => options.append(h("button",{class:"opt",type:"button",onclick:()=>{
      if (!correct) { note.textContent="이 상황에 맞는 대답을 다시 골라 봐요."; return; }
      options.querySelectorAll("button").forEach(b=>b.disabled=true);
      note.textContent=turn.reply; addXP(5);
      actionBar(h("button",{class:"primary",onclick:()=>{ i++; draw(); }},i+1===turns.length?"연습 마치기":"다음"));
    }},text)));
    box.append(options,note);
  }
  draw();
}
/* small on-device models do best with a short system prompt and a flat JSON shape */
const ERR_KO = {article:"관사", preposition:"전치사", tense:"시제", plural:"단·복수", word_order:"어순", word_choice:"단어 선택", other:"기타"};
function talkSystem(sc){
  const knownChunks = allCards().filter(c=>S.cards[c.id]).slice(-12).map(c=>c.en).join(" | ");
  return `You are ${sc.persona}. ${sc.setting} You talk with a Korean learner of English (CEFR ${sc.lvl}).
Stay in character. Use 1-2 short, simple, natural sentences (max 25 words). End with a question or something easy to answer.
${knownChunks ? "If natural, reuse these phrases: " + knownChunks + "." : ""}
Learner missions: ${sc.missions.map((m,i)=>i+"="+m).join(", ")}. Steer toward missions not done yet.
Always answer with one JSON object with these keys:
"reply": your English line in character.
"reply_ko": Korean translation of reply.
"corrected": only if the learner's last message had a real grammar or word error, the minimally corrected version that keeps their meaning; otherwise "". Do not rewrite correct sentences.
"note_ko": a very short Korean hint about the error (do not give the answer), or "".
"error_type": one of "article","preposition","tense","plural","word_order","word_choice","other", or "" if no error.
"missions_done": array of mission numbers the learner has completed so far.
"suggestions": array of two short English lines the learner could say next.
"end": true only if the scene has naturally finished.`;
}
function talkUser(newMsg){
  const hist = talk.turns.slice(-10).map(t => (t.role==="ai"?"You: ":"Learner: ")+t.text).join("\n");
  return (hist ? "Conversation so far:\n" + hist + "\n\n" : "") +
    (newMsg ? `Learner's last message: "${newMsg}"\nRespond as JSON.` : "Start the scene with a short greeting in character. Respond as JSON.");
}
/* similarity of two sentences on normalized tokens (0..1) */
function sim(a, b){ const A = toks(a), B = toks(b); return (A.length+B.length) ? 2*lcs(A,B).len/(A.length+B.length) : 0; }
/* These minimal checks only suppress unusable suggestions; passing them does not verify correctness or meaning. */
function acceptCorrection(said, corrected, note){
  if (typeof said !== "string" || typeof corrected !== "string" || typeof note !== "string") return false;
  const explanation = note.trim(), compact = explanation.replace(/\s+/g, "").toLowerCase();
  if (!explanation || !/[a-z가-힣]/i.test(explanation) || /^(없음|해당없음|none|n\/?a|null)$/.test(compact)) return false;
  const before = toks(said).join(" "), after = toks(corrected).join(" ");
  if (!before || !after || before === after) return false;
  return sim(said, corrected) >= 0.5;
}
function addCustom(items, tag, lvl, note){
  let n = 0;
  items.forEach(c => { const en = String(c.en||"").trim(), ko = String(c.ko||"").trim(); if (!en || !ko) return;
    if (allCards().some(x=>toks(x.en).join(" ")===toks(en).join(" "))) return;
    S.custom.push({id:"u"+Date.now().toString(36)+n, tag, lvl, en, ko, alts:[], note}); n++; });
  if (n) save();
  return n;
}
function scheduleCorrectionReviews(items, sc){
  if(!sc || typeof sc.tag!=="string" || !sc.tag.trim())return;
  const list=Array.isArray(S.correctionReviews)?S.correctionReviews:[];
  for(const item of items){
    const key=toks(item.en).join(" "), card=allCards().find(c=>toks(c.en).join(" ")===key && String(c.ko||"").trim()===item.ko.trim());
    if(!card || !key)continue;
    const existing=list.find(x=>x && x.cardId===card.id);
    if(existing){existing.due=Date.now()+DAY;existing.sourceTag=sc.tag;existing.lvl=sc.lvl;}
    else list.push({cardId:card.id,sourceTag:sc.tag,lvl:sc.lvl,due:Date.now()+DAY});
  }
  S.correctionReviews=list;save();
}
function startTalk(sc, opening){
  S.lastTalkT = Date.now();
  talk = {sc, turns:[], missions:new Set(), feedback:[], speech:[], pendingFix:null, active:true, busy:false, started:Date.now()};
  const app = $("#app"); app.replaceChildren(); stopDict(); setFocusMode(true);
  const ms = h("div",{class:"missions"});
  const drawMissions = () => ms.replaceChildren(...sc.missions.map((m,i)=>h("span",{class:"chip"+(talk.missions.has(i)?" ok":"")}, (talk.missions.has(i)?"✓ ":"")+m)));
  drawMissions();
  app.append(h("div",{class:"topbar talk-topbar"}, h("button",{class:"x","aria-label":"대화 끝내기",onclick:()=>endTalk()},"×"), h("div",{style:"flex:1;min-width:0"}, h("div",{class:"eyebrow"},"AI 대화"),h("div",{style:"font-weight:700"}, sc.t), h("div",{class:"ctx"}, sc.d))), ms);
  const chat = h("div",{class:"chat talk-chat",id:"talk-history"}); const sugg = h("div",{class:"sugg"}); const status = h("p",{class:"typing",hidden:true,role:"status"}, h("span",{class:"dots","aria-hidden":"true"}, h("i"), h("i"), h("i")), "상대가 생각하는 중");
  const historyBtn = h("button",{class:"ghost sm talk-history-toggle",type:"button","aria-expanded":"false","aria-controls":"talk-history",hidden:true},"대화 기록 보기");
  historyBtn.onclick = () => { const show=historyBtn.getAttribute("aria-expanded")!=="true"; historyBtn.setAttribute("aria-expanded",String(show)); chat.classList.toggle("show-history",show); historyBtn.textContent=show ? "대화 기록 접기" : "대화 기록 보기"; };
  const ta = h("textarea",{id:"talk-input",rows:"2",placeholder:"영어로 답하기","data-ph":"영어로 답하기",autocomplete:"off",spellcheck:"false","aria-label":"영어로 답하기"});
  ta.addEventListener("input",e=>{if(e.isTrusted && ta.dataset.voiceInput==="1")ta.dataset.voiceEdited="1";});
  const send = h("button",{class:"primary"},"보내기");
  const hintBtn = h("button",{class:"ghost",type:"button"},"뭐라고 하지?");
  const finishBtn = h("button",{class:"ghost",type:"button",onclick:()=>endTalk()},"대화 마치고 피드백 받기");
  const mic = micFor(ta);
  const again = h("button",{class:"ghost sm",type:"button"},"다시 말하기"); again.hidden = true;
  again.onclick = () => { if (caps.dict && !ta.disabled && talk && talk.active && !talk.busy) mic.recordAgain(); };
  ta._onSpoken = () => { again.hidden = !caps.dict; };
  const hf = h("input",{type:"checkbox",class:"switch",id:"hf-toggle",role:"switch"}); hf.checked = !!S.settings.handsfree;
  hf.onchange = () => { S.settings.handsfree = hf.checked; save(); sfx("tap"); toast(hf.checked ? "AI가 말을 마치면 바로 들을게요" : "핸즈프리를 껐어요"); };
  app.append(historyBtn, chat, status, h("div",{class:"composer talk-composer"}, sugg, h("div",{class:"answer"}, ta, mic, again), h("div",{class:"row"}, send, hintBtn),
    h("p",{class:"ctx"},"음성은 브라우저의 음성인식 서비스에서 처리하며 제공자에 따라 외부로 전송될 수 있어요. 인식된 내용이 다르면 고치거나 다시 말한 뒤 보내세요. 직접 입력해도 돼요."),
    caps.dict ? h("label",{class:"hf",for:"hf-toggle"}, hf, "핸즈프리: AI가 말을 마치면 자동으로 듣기") : "", finishBtn));
  send.style.width = "auto"; send.style.flex = "1";
  let lastSugg = [];
  hintBtn.onclick = async () => {
    if (!talk || talk.busy || !talk.active) return;
    if (talk.pendingFix) { toast("힌트를 보고 고쳐서 다시 말해 보세요."); return; }
    if (!lastSugg.length && llm.engine) {
      const active = talk; active.busy = true; hintBtn.disabled = true; send.disabled = true;
      try { const question = [...active.turns].reverse().find(t=>t.role==="ai")?.text || "";
        if (!question) throw new Error("no question");
        const r = await llmJSON("Give a Korean learner two short, natural example answers to the English question. Return JSON with an array named suggestions.", question);
        if (talk !== active || !active.active) return;
        lastSugg = (Array.isArray(r && r.suggestions) ? r.suggestions : []).filter(x=>typeof x === "string" && x.trim()).slice(0,2);
      } catch(e) {} finally { active.busy = false; if (talk === active && active.active) { hintBtn.disabled = false; send.disabled = false; } }
    }
    if (!talk || !talk.active) return;
    sugg.replaceChildren(...lastSugg.map(t=>h("button",{onclick:()=>{ ta.value=t; delete ta.dataset.voiceInput; delete ta.dataset.voiceEdited; delete ta.dataset.speechMs; ta.dispatchEvent(new Event("input")); }}, t))); if (!lastSugg.length) toast("힌트를 준비하지 못했어요. 다시 시도해 주세요."); };
  ta.addEventListener("keydown", e=>{ if (e.key==="Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send.click(); } });
  const addAI = (r) => {
    /* the partner is the mascot: its beak follows the voice (a light take on viseme-driven avatars) */
    const nodes=[...chat.children]; let lastActive=nodes.length;
    while (lastActive>0 && nodes[lastActive-1].classList.contains("recast")) lastActive--;
    nodes.slice(0,lastActive).forEach(node=>node.classList.add("past"));
    historyBtn.hidden = !chat.querySelector(".past");
    const av = mascot(42); speaker = av;
    const b = h("div",{class:"msg ai"}, h("div",{}, tapText(r.reply, {en:r.reply, ko:r.reply_ko||""})));
    const ko = h("div",{class:"ko",hidden:!S.settings.showKo}, r.reply_ko||"");
    const sp = h("button",{type:"button"},"듣기"); sp.onclick = () => say(r.reply, 1, null, av);
    const tr = h("button",{type:"button"},"번역"); tr.onclick = () => ko.hidden = !ko.hidden;
    b.append(ko, h("div",{class:"tools"}, sp, tr)); chat.append(h("div",{class:"airow"}, av, b));
    say(r.reply, 1, null, av).then(() => {
      if (S.settings.handsfree && caps.dict && talk && talk.active && !talk.busy && !rec && document.contains(mic)) { try { mic.click(); } catch(e){} }
    });
  };
  const recastBubble = (f) => h("div",{class:"recast"}, h("span",{class:"ctx"},"AI 표현 제안 · 틀릴 수 있으니 뜻을 확인해 주세요"), h("span",{class:"ctx"},"내 답: "+f.said), h("b",{}, f.corrected), f.note ? h("span",{class:"ctx"}, f.note) : "");
  /* show the partner's reply that was held back while the learner got a chance to self-repair */
  function continueAI(r){
    (Array.isArray(r.missions_done)?r.missions_done:[]).forEach(i=>{ i = Number(i); if (Number.isInteger(i) && i>=0 && i<sc.missions.length && !talk.missions.has(i)) { talk.missions.add(i); addXP(10); sfx("combo"); haptic(20); toast("미션 완료 · "+sc.missions[i]); track("talk_mission"); } });
    drawMissions();
    talk.turns.push({role:"ai", text:r.reply}); addAI(r);
    lastSugg = (Array.isArray(r.suggestions)?r.suggestions:[]).map(String).slice(0,3);
    if (r.end) { finishBtn.textContent = "장면이 끝났어요 · 피드백 받기"; finishBtn.className = "primary"; }
    hintBtn.disabled = false;
  }
  /* elicitation first (Lyster 2004): a hint and one chance to fix it before the answer is shown */
  function promptRepair(fix){
    talk.pendingFix = fix; hintBtn.disabled = true;
    const box = h("div",{class:"recast"},
      h("span",{class:"ctx"},"AI가 다른 표현을 제안했어요 · 제안이 틀릴 수도 있어요"),
      h("b",{}, fix.note || (ERR_KO[fix.type] ? ERR_KO[fix.type]+"을(를) 다시 확인해 보세요." : "한 군데만 다시 확인해 보세요.")),
      h("span",{class:"ctx"},"제안을 확인하거나 다시 말해 볼까요?"));
    const skip = h("button",{class:"ghost",type:"button"},"제안 보고 넘어가기");
    skip.onclick = () => resolveRepair(null);
    const keep = h("button",{class:"ghost",type:"button",onclick:()=>resolveRepair(null,true)},"내 표현 유지하고 넘어가기");
    box.append(h("div",{class:"row"}, skip,keep));
    fix.box = box; chat.append(box);
    ta.dataset.ph = "다른 표현을 다시 말하거나 입력하세요"; ta.placeholder = ta.dataset.ph;
  }
  function resolveRepair(retry,keepOriginal=false){
    const fix = talk.pendingFix; if (!fix) return; talk.pendingFix = null;
    fix.box.querySelectorAll("button").forEach(b=>b.remove());
    ta.dataset.ph = "영어로 답하기"; ta.placeholder = ta.dataset.ph;
    let repaired = false;
    if (retry) {
      chat.append(h("div",{class:"msg me"}, retry));
      repaired = sim(retry, fix.corrected) >= 0.8 || toks(retry).join(" ") === toks(fix.corrected).join(" ");
    }
    if (repaired) {
      chat.append(h("div",{class:"recast"}, h("b",{},"제안과 비슷하게 다시 표현했어요"), h("span",{class:"ctx"}, fix.corrected))); sfx("ding"); haptic(15);
      addXP(8); S.selfRepairs = (S.selfRepairs||0) + 1; track("self_repair"); checkBadges();
      const last = [...talk.turns].reverse().find(t=>t.role==="me"); if (last) last.text = retry;
    } else { chat.append(keepOriginal ? h("div",{class:"recast"},h("span",{class:"ctx"},"내 표현을 유지했어요"),h("b",{},fix.said)) : recastBubble(fix)); addXP(2); }
    talk.feedback.push({said:fix.said, corrected:fix.corrected, note:fix.note, type:fix.type, selfRepaired:repaired});
    { const wc = wordChips(missedWords(fix.said, fix.corrected), {en:fix.corrected, ko:"(상황극) "+talk.sc.t}); if (wc) chat.append(h("div",{class:"recast"}, wc)); }
    continueAI(fix.r);
    status.scrollIntoView({block:"end",behavior:"smooth"});
  }
  async function turn(userText, speechMs, spoken,voiceEdited=false){
    const activeTalk = talk;
    if (!activeTalk || activeTalk.busy || !activeTalk.active) return; activeTalk.busy = true; send.disabled = true; status.hidden = false; sugg.replaceChildren();
    if (userText) { talk.turns.push({role:"me", text:userText, spoken:!!spoken,voiceEdited:!!voiceEdited}); chat.append(h("div",{class:"msg me"}, userText));
      if (speechMs > 0) talk.speech.push({words: toks(userText).length, ms: speechMs}); }
    try {
      if (!llm.engine) throw {code:"no_engine"};
      const r = await llmJSON(talkSystem(sc), talkUser(userText));
      if (talk !== activeTalk || !activeTalk.active) return;
      if (!r || typeof r.reply !== "string" || !r.reply.trim()) throw {code:"invalid_json"};
      const fbObj = r.feedback && typeof r.feedback === "object" ? r.feedback : null;
      const rawCorrected = (fbObj && fbObj.corrected) || r.corrected;
      const rawNote = (fbObj && fbObj.note_ko) || r.note_ko;
      const corrected = typeof rawCorrected === "string" ? rawCorrected.trim() : "";
      const noteKo = typeof rawNote === "string" ? rawNote.trim() : "";
      const type = ERR_KO[r.error_type] ? r.error_type : "other";
      if (userText && acceptCorrection(userText, corrected, noteKo)) {
        S.errors = S.errors || {}; S.errors[type] = (S.errors[type]||0) + 1; save();
        promptRepair({said:userText, corrected, note:noteKo, type, r});
      } else { if (userText) addXP(5); continueAI(r); }
    } catch(e) {
      if (talk !== activeTalk || !activeTalk.active) return;
      if (e && e.code === "no_engine") { toast("먼저 AI 모델을 준비해 주세요."); endTalk(true); return; }
      toast(userText ? "AI가 답하지 못했어요. 다시 보내 주세요." : "첫 질문을 불러오지 못했어요. 다시 시도해 주세요.");
      if (!userText) { const retry=h("button",{class:"ghost",type:"button",onclick:()=>{retry.remove();turn("");}},"첫 질문 다시 불러오기"); chat.append(retry); }
      if (userText) { talk.turns.pop(); if (speechMs > 0) talk.speech.pop(); chat.lastChild && chat.lastChild.remove(); ta.value = userText; if (spoken) { ta.dataset.voiceInput = "1"; again.hidden = !caps.dict; } if(voiceEdited)ta.dataset.voiceEdited="1"; if (speechMs > 0) ta.dataset.speechMs = String(speechMs); }
    } finally {
      activeTalk.busy = false;
      if (talk === activeTalk && activeTalk.active && document.contains(status)) { send.disabled = false; status.hidden = true; status.scrollIntoView({block:"end",behavior:"smooth"}); }
    }
  }
  send.onclick = async () => {
    const activeTalk = talk;
    await stopDict(); if (talk !== activeTalk || !activeTalk || !activeTalk.active || !document.contains(ta)) return;
    const v = ta.value.trim(); if (!v || talk.busy) return;
    const spoken = ta.dataset.voiceInput === "1", voiceEdited=spoken && ta.dataset.voiceEdited === "1", speechMs = voiceEdited ? 0 : Number(ta.dataset.speechMs||0); ta.dataset.speechMs = "0"; delete ta.dataset.voiceInput; delete ta.dataset.voiceEdited; ta.value = ""; again.hidden = true;
    if (talk.pendingFix) { if (speechMs > 0) talk.speech.push({words: toks(v).length, ms: speechMs}); resolveRepair(v); return; }
    turn(v, speechMs, spoken,voiceEdited);
  };
  if (opening) continueAI({reply:opening.en,reply_ko:opening.ko,missions_done:[],suggestions:[]}); else turn("");
}
function conversationHistoryCard(){
  const history = Array.isArray(S.talkHistory) ? S.talkHistory.filter(x=>x && Number.isFinite(x.t) && typeof x.topic === "string").slice(0,100) : [];
  if (!history.length) return null;
  const days = Array.from({length:7},(_,i)=>{ const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate() - (6-i)); return d; });
  const dayKeys = days.map(dayKey), week = history.filter(x=>dayKeys.includes(dayKey(new Date(x.t))));
  const sec = Math.round(week.reduce((n,x)=>n+(Number(x.durationMs)||0),0)/1000);
  const editCount=week.reduce((n,x)=>n+(Number.isInteger(x.editedSpokenTurns)?x.editedSpokenTurns:0),0), editUnknown=week.some(x=>!Number.isInteger(x.editedSpokenTurns));
  return h("section",{class:"card-s",id:"conversation-history"}, h("h2",{class:"sec-h"},"최근 AI 대화"),
    h("p",{class:"ctx"},`최근 7일 ${week.length}회 · 대화 ${Math.floor(sec/60)}분 ${sec%60}초 · 음성 입력 ${week.reduce((n,x)=>n+(Number(x.spokenTurns)||0),0)}회 (음성·입력 함께 사용 ${editCount}회${editUnknown?" · 이전 기록의 입력 혼합 여부는 알 수 없음":""})`),
    h("div",{class:"conversation-week","aria-label":"최근 7일 하루별 대화 횟수"}, ...days.map((d,i)=>h("div",{},h("b",{},String(week.filter(x=>dayKey(new Date(x.t))===dayKeys[i]).length)),h("span",{},["일","월","화","수","목","금","토"][d.getDay()])))),
    ...history.slice(0,5).map(x=>h("p",{class:"ctx"},`${dayKey(new Date(x.t))} · ${x.topic} · 답변 ${Number(x.turns)||0}회`)),
    h("p",{class:"ctx"},"대화 내용은 기록에 저장하지 않아요."));
}
async function endTalk(silent){
  stopDict();
  if (!talk) { route(); return; }
  const t = talk; if (!t.active) return; t.active = false;
  if (t.pendingFix) { t.feedback.push({said:t.pendingFix.said, corrected:t.pendingFix.corrected, note:t.pendingFix.note, type:t.pendingFix.type, selfRepaired:false}); t.pendingFix = null; }
  const mine = t.turns.filter(x=>x.role==="me");
  if (silent || !mine.length) { talk = null; route(); return; }
  const durationMs = Math.max(0,Date.now()-t.started);
  S.talkHistory = [{t:Date.now(),topic:t.sc.t,durationMs,turns:mine.length,spokenTurns:mine.filter(x=>x.spoken).length,editedSpokenTurns:mine.filter(x=>x.spoken&&x.voiceEdited).length}, ...(Array.isArray(S.talkHistory)?S.talkHistory:[])].slice(0,100);
  S.talks++; save();
  const app = $("#app"), loading = h("p",{class:"typing"},"대화를 돌아보는 중…");
  app.replaceChildren(h("p",{class:"eyebrow"},"대화 피드백"), loading);
  /* Descriptive activity measures, not validated measures of complexity, accuracy, or fluency. */
  const words = mine.map(m=>toks(m.text).length); const mlu = (words.reduce((a,b)=>a+b,0)/words.length).toFixed(1);
  const spokenMs = t.speech.reduce((a,x)=>a+x.ms,0), spokenWords = t.speech.reduce((a,x)=>a+x.words,0);
  const wpm = spokenMs >= 1500 ? Math.round(spokenWords/(spokenMs/60000)) : null;
  const repaired = t.feedback.filter(f=>f.selfRepaired).length;
  let r = null;
  try { if (mine.length < 2 || !llm.engine) throw new Error("feedback unavailable");
    r = await llmJSON(
      `You are a kind English tutor for Korean learners. You review a short role-play and answer with one JSON object with keys:
"summary_ko": one Korean sentence on how it went.
"strength_ko": one specific thing the learner did well, in Korean.
"fix_ko": the single most useful thing to fix next time, in Korean, with one English example.
"chunks": array of exactly 3 objects {"en": a natural multi-word English phrase from this scene worth memorizing, "ko": its Korean meaning}.
"corrections_ko": array with the Korean meaning of each corrected sentence listed below, in the same order.`,
      `Learner level: CEFR ${t.sc.lvl}. Scene: ${t.sc.persona}.
Transcript:
${t.turns.slice(-16).map(x=>(x.role==="ai"?"Partner: ":"Learner: ")+x.text).join("\n")}
Corrected sentences: ${JSON.stringify(t.feedback.slice(-6).map(f=>f.corrected))}
Respond as JSON.`, 480);
  } catch(e) { r = null; }
  if (talk !== t || !document.contains(loading)) return;
  talk = null;
  app.replaceChildren();
  const allDone = t.missions.size === t.sc.missions.length;
  app.append(h("section",{class:"celebrate talk-recap"}, mascot(110, allDone ? "happy" : "idle"), h("p",{class:"eyebrow"}, t.sc.t+" · 대화 피드백"), h("h1",{class:"big"}, "대화를 마쳤어요"),h("p",{class:"ctx"},t.missions.size+"/"+t.sc.missions.length+" 미션을 진행했어요")));
  if (allDone) { confetti(); sfx("fanfare"); haptic([20,60,20]); S.fullTalks = (S.fullTalks||0) + 1; save(); checkBadges(); }
  const stats = h("div",{class:"kpis talk-stats"},
    h("div",{class:"kpi"}, h("b",{},`${Math.floor(durationMs/60000)}분 ${Math.floor(durationMs/1000)%60}초`), h("span",{},"대화 시간")),
    h("div",{class:"kpi"}, h("b",{},String(mine.length)), h("span",{},"답변 횟수 · 입력 포함")),
    h("div",{class:"kpi"}, h("b",{}, mlu), h("span",{},"평균 답변 길이 · 입력 포함")));
  const details = h("details",{class:"card-s talk-feedback-details"}, h("summary",{},"참고 기록 자세히 보기"),
    h("p",{class:"ctx"},"아래 기록은 연습 과정의 참고 정보이며 영어 실력이나 정확도 점수가 아니에요."),
    h("p",{},`AI 표현 제안 ${t.feedback.length}회 · 제안과 비슷한 재시도 ${repaired}회`),
    h("p",{class:"ctx"},"AI 제안은 틀릴 수 있고, 제안이 없어도 오류가 있을 수 있어요. 비슷하게 다시 말한 것이 정확성이나 습득을 뜻하지 않아요."),
    h("p",{}, wpm == null ? "인식 시간 기반 말하기 속도 · 기록 없음" : `인식 시간 기반 말하기 속도 · 약 ${wpm} WPM`),
    h("p",{class:"ctx"},"인식 시간과 단어 수로 계산한 대략적인 값이에요. 음성과 입력을 함께 사용한 답변은 제외하며, 속도는 유창성이나 실력 점수가 아니에요."));
  const types = {}; t.feedback.forEach(f => types[f.type] = (types[f.type]||0)+1);
  if (Object.keys(types).length) app.append(h("p",{class:"note"}, "AI 교정 제안 유형", ...Object.entries(types).sort((a,b)=>b[1]-a[1]).map(([k,v])=>h("span",{class:"chip"}, (ERR_KO[k]||"기타")+" "+v))));
  if (r && typeof r === "object") {
    const sec = h("section",{class:"task talk-feedback-section"});
    sec.append(h("p",{class:"ctx"},"AI가 작성한 참고 피드백이에요. 제안과 설명이 틀릴 수 있으니 뜻을 확인해 주세요."));
    if (r.summary_ko) sec.append(h("p",{}, String(r.summary_ko)));
    if (r.strength_ko) sec.append(h("div",{class:"fb good"}, h("div",{class:"head"},"잘한 점"), h("div",{}, String(r.strength_ko))));
    if (r.fix_ko) sec.append(h("div",{class:"fb bad"}, h("div",{class:"head"},"다음엔 이것 하나만"), h("div",{}, String(r.fix_ko))));
    if (sec.childNodes.length) app.append(sec);
    const chunks = (Array.isArray(r.chunks)?r.chunks:[]).filter(c=>c&&c.en&&c.ko).slice(0,3);
    if (chunks.length) {
      const box = h("section",{class:"task"}, h("h2",{},"표현함에 담을 표현"));
      chunks.forEach(c => box.append(h("div",{class:"row",style:"justify-content:space-between"}, h("div",{style:"min-width:0"}, h("div",{style:"font-weight:600"}, String(c.en)), h("div",{class:"ctx"}, String(c.ko))), speakBtn(String(c.en),"듣기"))));
      const add = h("button",{class:"primary"},"모두 표현함에 담기");
      add.onclick = () => { const n = addCustom(chunks, "AI 대화", t.sc.lvl, "'"+t.sc.t+"' 대화에서");
        add.disabled = true; add.textContent = n ? n+"개를 담았어요 · 내일 복습에 나와요" : "이미 표현함에 있어요"; };
      box.append(add); app.append(box);
    }
  } else app.append(h("p",{class:"muted"},"자세한 피드백을 받지 못했어요. 위 숫자는 이 기기에서 계산한 값이에요."));
  if (t.feedback.length) {
    /* the learner's own gaps become review cards (Ringle-style): output gaps → spaced retrieval */
    const kos = r && Array.isArray(r.corrections_ko) ? r.corrections_ko : [];
    const shown = t.feedback.slice(-6);
    const box = h("section",{class:"task talk-feedback-suggestions"}, h("h2",{},"확인할 AI 제안"),h("p",{class:"ctx"},"AI 제안과 뜻은 틀릴 수 있어요. 뜻을 확인하거나 고친 뒤 원하는 문장만 선택해 주세요."));
    const saveStatus=h("p",{class:"ctx",role:"status"});
    const checks = shown.map((f,i) => {
      const id = "fix-"+i; const cb = h("input",{type:"checkbox",id});
      const meaning=h("input",{type:"text",value:typeof kos[i]==="string" ? kos[i].trim() : "",placeholder:"뜻을 확인하거나 입력해요","aria-label":`제안 ${i+1}의 한국어 뜻`});
      box.append(h("label",{for:id,style:"display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:start;cursor:pointer"}, cb,
        h("div",{style:"min-width:0"}, h("div",{class:"ctx"}, "내 답: "+f.said), h("div",{style:"font-weight:600"}, "AI 제안: "+f.corrected),
          h("div",{class:"ctx"}, (f.selfRepaired ? "제안과 비슷하게 다시 표현함 · " : "") + (f.note ? "AI의 설명: "+f.note : "설명 없음")))));
      box.append(meaning);
      return {cb, f, meaning};
    });
    const add = h("button",{class:"primary"},"체크한 문장 복습에 넣기");
    add.onclick = () => { const selected=checks.filter(c=>c.cb.checked); if(!selected.length){saveStatus.textContent="복습할 문장을 선택해 주세요.";return;} if(selected.some(c=>!c.meaning.value.trim())){saveStatus.textContent="선택한 문장의 뜻을 확인해 입력해 주세요.";return;} const items = selected.map(c=>({en:c.f.corrected, ko:c.meaning.value.trim()}));
      const n = addCustom(items, "내 교정", t.sc.lvl, "'"+t.sc.t+"'에서 확인한 AI 제안");
      scheduleCorrectionReviews(items,t.sc);
      add.disabled = true; checks.forEach(c=>c.cb.disabled=true); add.textContent = n ? n+"개를 넣었어요 · 다른 상황에서 다시 만날 수 있어요" : "이미 표현함에 있어요"; };
    box.append(saveStatus,add); app.append(box);
  }
  app.append(stats,details, h("button",{class:"cta alt",onclick:()=>{ location.hash="#talk"; route(); }}, h("div",{}, h("b",{},"다른 상황 고르기")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
}
