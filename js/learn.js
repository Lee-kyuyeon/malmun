/* 재잘 · home screen and the 5-minute session. Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
/* ---------- HOME ---------- */
let homeShownDay = null, homeDayTimer = null;
/* Reviewed pilot: the card IDs, prompts and alternatives belong to the same ordering scene. */
const CAFE_PILOT = {id:"A1·카페·식당", goal:"카페에서 음료를 주문하고 포장 여부를 말하기", cards:["x181ld2c","x1nxc51e","c03","c01"], turns:[
  {en:"What would you like?",ko:"무엇을 주문하시겠어요?",answer:"A coffee, please.",wrong:["Where is the station?","I have a reservation."]},
  {en:"Hot or iced?",ko:"따뜻한 거로 드릴까요, 아이스로 드릴까요?",answer:"Iced, please.",wrong:["At seven o'clock.","It's next to the bank."]},
  {en:"For here or to go?",ko:"드시고 가세요, 포장하세요?",answer:"To go, please.",wrong:["It's Monday.","I'm from Seoul."]}
]};
const SCENE_LESSONS = {
  [CAFE_PILOT.id]:CAFE_PILOT,
  "A2·카페·식당": {id:"A2·카페·식당",goal:"음료 옵션을 바꾸고 계산을 요청하기",cards:["x1sbcod7","c72","c04"],turns:[
    {en:"How would you like your coffee?",ko:"커피는 어떻게 해 드릴까요?",answer:"Can I get that with oat milk?",wrong:["Where is the station?","It's next to the bank."]},
    {en:"Anything else for your drink?",ko:"음료에 대해 더 요청하실 게 있나요?",answer:"Can I get it without ice?",wrong:["I'm waiting for the bus.","I live in Seoul."]},
    {en:"Is there anything else I can get you?",ko:"더 필요한 것 있으세요?",answer:"Could I get the check, please?",wrong:["I went there yesterday.","The train is late."]}
  ]},
  "B1·카페·식당": {id:"B1·카페·식당",goal:"식사 조건을 알리고 계산 방법을 요청하기",cards:["c75","xkgaqg9","c76"],turns:[
    {en:"Do you have any food allergies?",ko:"음식 알레르기가 있으세요?",answer:"I'm allergic to peanuts.",wrong:["I missed the train.","My office is upstairs."]},
    {en:"Would you like a recommendation?",ko:"추천해 드릴까요?",answer:"What would you suggest if I can't eat spicy food?",wrong:["Where did you park your car?","I bought it last week."]},
    {en:"How would you like to pay?",ko:"어떻게 계산하시겠어요?",answer:"Could we split the bill?",wrong:["The museum is closed.","I'll call you tomorrow."]}
  ]},
  "B2·카페·식당": {id:"B2·카페·식당",goal:"주문 문제를 설명하고 조리 방법을 요청하기",cards:["c78","xh1dlx8","c79"],turns:[
    {en:"Is everything all right with your order?",ko:"주문하신 음식은 괜찮으세요?",answer:"This isn't quite what I ordered.",wrong:["The flight leaves at noon.","I've been working from home."]},
    {en:"What's wrong with the steak?",ko:"스테이크에 어떤 문제가 있나요?",answer:"I'm afraid this steak is a bit overcooked.",wrong:["The concert starts at eight.","I usually walk to work."]},
    {en:"How would you like the replacement seasoned?",ko:"다시 준비할 음식은 간을 어떻게 해 드릴까요?",answer:"Could you go easy on the salt?",wrong:["I'll book a flight later.","My laptop needs charging."]}
  ]},
  "C1·카페·식당": {id:"C1·카페·식당",goal:"식단 조건을 확인하고 음식 문제를 정중하게 알리기",cards:["x1x1qq4a","xvkfdlj","x1dyjjl"],turns:[
    {en:"Do you have any dietary requirements?",ko:"식단에서 고려해야 할 조건이 있으세요?",answer:"Would you be able to accommodate a gluten-free diet?",wrong:["I have a meeting at three.","The weather has been lovely."]},
    {en:"Would you like to know more about the menu?",ko:"메뉴에 대해 더 알고 싶으세요?",answer:"Could you walk me through what's in the chef's special?",wrong:["I might take the train tomorrow.","The library closes at six."]},
    {en:"How is everything?",ko:"음식은 어떠세요?",answer:"I hate to be a pain, but this isn't quite cooked through.",wrong:["I've been looking for a new apartment.","I usually work from home on Fridays."]}
  ]}
};
function sceneForUnit(id){ return Object.prototype.hasOwnProperty.call(SCENE_LESSONS,id) ? SCENE_LESSONS[id] : null; }
function refreshHomeDay(){
  if (document.visibilityState === "visible" && homeShownDay && homeShownDay !== dayKey() &&
      (location.hash === "#home" || !location.hash) && !document.querySelector(".sheet")) route();
}
document.addEventListener("visibilitychange", refreshHomeDay);
document.addEventListener("sheetclosed", () => queueMicrotask(refreshHomeDay));
function viewHome(app){
  homeShownDay = dayKey();
  clearTimeout(homeDayTimer);
  const tomorrow = new Date(); tomorrow.setHours(24, 0, 0, 0);
  homeDayTimer = setTimeout(refreshHomeDay, tomorrow - Date.now() + 100);
  const today = S.hist[dayKey()]||0, g = goal(), daily = ensureDaily(), sessionDone = daily.done.includes("session");
  const curriculum = buildCurriculum(), suggested = nextRotationUnit(curriculum);
  const dueIds = dueList(), due = dueIds.length, fresh = sessionNewPool(curriculum, curriculum.units.indexOf(suggested)).length;
  const dueTags = {};
  dueIds.forEach(id => { const card = cardById(id); if (card) { const tag = card.tag || "내 표현"; dueTags[tag] = (dueTags[tag] || 0) + 1; } });
  const dueSummary = Object.entries(dueTags).slice(0,3).map(([tag,n])=>`${tag} ${n}개`).join(" · ");
  const newLeft = Math.min(fresh, Math.max(0, NEW_PER_DAY-(S.newDay===dayKey()?S.newCount:0)));
  const gear = h("button",{class:"iconbtn press",type:"button","aria-label":"설정",onclick:()=>{ sfx("tap"); openSettings(); },html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'});
  const cher = h("button",{class:"tchip press",type:"button","aria-label":`체리 ${S.cherries||0}개, 앵두 꾸미기`,"data-chip":"cherry",onclick:openShop,html:CHERRY}, String(S.cherries||0));
  const fl = h("button",{class:"tchip press",type:"button","aria-label":`${streakNow()}일 연속, 달력 보기`,"data-chip":"streak",onclick:openCalendar,html:FLAME}, String(streakNow()));
  app.append(h("div",{class:"top"}, h("div",{class:"logo"}, mascot(34, "idle"), "재잘"), h("div",{class:"topr"}, fl, cher, gear)));

  const hr = new Date().getHours();
  const hello = hr < 5 ? "아직 안 잤어?" : hr < 11 ? "좋은 아침!" : hr < 17 ? "반가워!" : hr < 22 ? "좋은 저녁!" : "자기 전에 딱 5분!";
  const line = sessionDone ? "오늘의 기본 학습을 마쳤어! 더 하고 싶다면 자유롭게 골라 봐." : due ? `복습할 표현이 ${due}개 있어. 오늘 학습에서 함께 연습해 보자!` : S.sessions ? `새 표현 ${newLeft}개가 기다려. 같이 입에 붙여 보자!` : "처음이지? 오늘의 기본 학습부터 함께 시작하자.";
  /* a freeze that just saved the streak is the more useful news */
  const msg = today === 0 && daysAway() >= 2 && !(S.freezeNotice && S.freezeNotice.day === dayKey())
    ? {b:"다시 만나서 반가워!", t:"쉬어도 괜찮아. 오늘 할 수 있는 만큼 함께 해 보자.", mood:"happy"}
    : homeMessage(today, g, due, newLeft);
  const m = mascot(92, msg ? msg.mood : today >= g ? "happy" : "idle"); speaker = m;
  m.addEventListener("click", () => { setMood(m,"happy"); sfx("tap"); haptic(10); setTimeout(()=>setMood(m,"idle"), 1300); });
  app.append(h("section",{class:"greet"}, m, h("div",{class:"bubble"+(msg&&msg.risk?" risk":""),"data-msg":msg?msg.b:"default"}, h("b",{}, msg ? msg.b : hello), msg ? msg.t : line)));
  if (boostOn()) app.append(h("p",{class:"note"}, h("span",{class:"chip boostchip",html:BOLT.replace("<svg",'<svg width="14" height="14"')}, ` 2배 XP · ${Math.ceil((S.boostUntil-Date.now())/60000)}분 남음`)));

  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return {k:dayKey(d), d}; });
  const WD = ["일","월","화","수","목","금","토"];
  const studiedDays = days.filter(x => (S.hist[x.k] || 0) > 0).length;
  const stamps = h("div",{class:"stamps",role:"list","aria-label":"최근 7일 출석"}, ...days.map((x,i)=>{ const on = (S.hist[x.k]||0) > 0;
    return h("div",{class:"stamp"+(on?" on":"")+(i===6?" now":""),role:"listitem","aria-label":`${WD[x.d.getDay()]}요일 ${on?"학습함":"쉼"}`}, h("i",{html:FLAME}), h("span",{}, i===6 ? "오늘" : WD[x.d.getDay()])); }));
  const ring = h("div",{class:"ring",html:ringSvg(today/g, 96, 10, today>=g?"var(--mint)":"var(--butter)")}, h("div",{class:"lbl"}, h("b",{}, String(today)), h("span",{}, "/ "+g+" XP")));
  const pending = S.pendingSession && Array.isArray(S.pendingSession.steps) ? S.pendingSession : null;
  const unit = (pending && pending.unit && curriculum.units.find(u=>u.id===pending.unit.id)) || suggested;
  const pendingStep = pending && pending.steps[pending.i];
  const pendingCard = pendingStep && typeof pendingStep.type === "string" && !pendingStep.type.startsWith("word") && pendingStep.type !== "speakout" ? cardById(pendingStep.id) : null;
  const pendingWord = pending && (pending.wordOnly || (pendingStep && typeof pendingStep.type === "string" && pendingStep.type.startsWith("word")));
  const focusTitle = pending ? (pendingWord ? "단어 학습 이어하기" : pendingCard ? `${pendingCard.tag || "내 표현"} · 이어서 연습` : "이어서 학습하기") : `현재 코스 · ${unit.tag}`;
  const homeLesson = sceneForUnit(unit.id);
  const focusDescription = pending ? (pendingWord ? "단어의 뜻과 쓰임을 살펴봐요" : "중단한 문제부터 계속해요") : homeLesson && (!unit.completedTask || homeLesson.cards.some(id=>!S.cards[id])) ? homeLesson.goal : unitPurpose(unit.tag);
  const plan = h("section",{class:"card-s daily-plan","aria-labelledby":"daily-plan-title"},
    h("div",{class:"daily-plan-head"}, h("div",{}, h("h2",{id:"daily-plan-title",class:"sec-h"},"오늘 할 일"),
      h("p",{class:"ctx"}, sessionDone ? "기본 학습 1회 완료! 추가 연습은 자유롭게 골라요." : "기본 학습 1회면 오늘 할 일 완료예요.")),
      h("span",{class:"chip"+(sessionDone ? " ok" : "")}, sessionDone ? "학습 완료" : "기본 학습 1회")),
    h("div",{class:"learning-focus"}, h("span",{}, pending ? "이어서 할 학습" : "코스에서 익히는 것"), h("b",{}, focusTitle), h("p",{}, focusDescription),
      !pending ? h("small",{}, "이전 표현의 복습과 다른 단원 표현이 함께 나올 수 있어요.") : ""),
    h("button",{class:"cta",type:"button",onclick:()=>{ sfx("tap"); resumeSessionNext = !!pending; location.hash="#learn"; }},
      h("div",{}, h("b",{}, pending ? (pending.i >= pending.steps.length ? "학습 결과 보기" : `${pending.i+1}/${pending.steps.length}부터 이어하기`) : sessionDone ? "한 번 더 연습하기" : S.sessions ? "오늘 학습 시작하기" : "첫 학습 시작하기"),
        h("span",{}, pending ? "중단한 학습을 이어가요" : sessionDone ? "선택 · 복습과 새 표현을 더 연습해요" : "복습과 새 표현을 듣고 말해요")),
      h("span",{class:"arrow","aria-hidden":"true"},"→")),
    pending ? h("button",{class:"ghost sm",type:"button",onclick:()=>{
      S.pendingSession = null; save(); resumeSessionNext = false; location.hash = "#learn";
    }},"이전 학습을 그만두고 새로 시작") : "",
    h("div",{class:"daily-overview"}, ring, h("div",{class:"daily-details"},
      h("b",{}, `코스 기준 · ${unit.lvl} · ${unit.tag}`), h("span",{}, `복습 대기 ${due}개`), dueSummary ? h("span",{}, dueSummary) : "", h("span",{}, `오늘 새 표현 남은 분량 ${newLeft}개`),
      h("span",{}, today >= g ? "XP 목표 달성 · 학습량 지표" : `XP 목표 ${g} · 학습량 지표`))),
    missionsCard());
  app.append(plan);
  app.append(recommendedQuestionCard());
  app.append(h("section",{class:"card-s growth", "aria-labelledby":"growth-title"},
    h("div",{class:"growth-head"}, h("h2",{id:"growth-title",class:"sec-h"},"차곡차곡 쌓이는 실력"),
      h("button",{class:"ghost sm",type:"button",onclick:openCalendar}, "기록 보기")),
    h("div",{class:"growth-stats"},
      h("div",{}, h("b",{}, `${studiedDays}일`), h("span",{}, "최근 7일 학습")),
      h("div",{}, h("b",{}, `${knownChunks()}개`), h("span",{}, "입에 붙은 표현")),
      h("div",{}, h("b",{}, `${streakNow()}일`), h("span",{}, "연속 학습"))), stamps));
  app.append(climbCard());
  app.append(nextPracticeCard());
  const ic = installCard(); if (ic) app.append(ic);
  const bc = backupCard(); if (bc) app.append(bc);

  if (!S.placement) app.append(h("button",{class:"cta alt",onclick:()=>{ location.hash="#placement"; }},
    h("div",{}, h("b",{},"실력 진단하고 맞춤 코스 받기"), h("span",{},"3~4분이면 내 레벨에 맞는 단원부터 시작해요")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
  /* the one thing worth knowing from AI chats; device status lives in 나 */
  const weak = Object.entries(S.errors||{}).filter(([k,v])=>v>=2).sort((a,b)=>b[1]-a[1])[0];
  if (weak) app.append(h("p",{class:"note"}, h("span",{class:"chip warn",title:"AI 대화에서 가장 자주 제안된 교정 유형"}, "AI 교정 제안: "+(ERR_KO[weak[0]]||"기타")+" "+weak[1]+"회")));
}

/* home shows one next practice instead of a button per mode: the next unheard 해외살이 day,
   or the unit's role-play when listening was done more recently and this browser can run the AI */
function nextPracticeCard(){
  const eps = (S.ear && S.ear.eps) || {}, lastListen = Math.max(0, ...Object.values(eps).map(r=>r.t||0));
  const ep = EPISODES.find((e,i) => epUnlocked(i) && !eps[e.id]);
  const u = currentUnit(), aiOk = "gpu" in navigator && llm.gpu !== null;
  const talkFirst = aiOk && (!ep || lastListen > (S.lastTalkT||0));
  const card = (mode, b, sub, go) => h("button",{class:"cta alt next-practice","data-cta":mode,onclick:()=>{ sfx("tap"); S.practiceMode = mode; save(); go(); }},
    h("div",{}, h("small",{class:"np-k"}, mode === "listen" ? "선택 · 듣기 연습" : "선택 · 말하기 연습"), h("b",{}, b), h("span",{}, sub)), h("span",{class:"arrow","aria-hidden":"true"},"→"));
  if (!talkFirst && ep) { const i = EPISODES.indexOf(ep), er = earRate();
    return card("listen", `해외살이 Day ${i+1} · ${ep.t}`, er==null ? "자막 없이 듣고, 들은 대로 움직여 봐요" : `처음 듣기 ${er}% · 자막 없이 듣고 움직이기`, () => { location.hash = "#abroad"; }); }
  if (talkFirst && u.scen) return card("talk", `AI 상황극 · ${u.scen.t}`, `${u.tag} 단원에서 배운 표현을 말로 써 보기`, () => { location.hash = "#talk"; });
  return card("listen", "앵두와 해외살이", "다시 들으면 처음보다 훨씬 잘 들려요", () => { location.hash = "#abroad"; });
}

/* ---------- LEARN: build a 5-minute interleaved session ---------- */
/* Rotation is advanced only after a completed automatic session introduced new expressions. */
function nextRotationUnit(curriculum){
  const level = myLevel(), candidates = curriculum.units.filter(u=>u.lvl===level && !u.complete && (u.cards.some(id=>!S.cards[id]) || (u.hasTask && u.expressionComplete && !u.completedTask)));
  if (!candidates.length) return curriculum.units[curriculum.cur];
  const last = S.rotation && S.rotation[level];
  const i = candidates.findIndex(u=>u.id===last);
  return candidates[(i+1)%candidates.length];
}
function sessionNewPool(curriculum, from){
  const order = curriculum.units.slice(from).concat(curriculum.units.slice(0, from).filter(u=>u.status!=="skipped")).flatMap(u=>u.cards);
  return order.map(cardById).concat(S.custom||[]).filter(c=>c && !S.cards[c.id]);
}
function buildSession(){
  const k = dayKey(); if (S.newDay !== k) { S.newDay = k; S.newCount = 0; }
  const maxCards = goal() <= 10 ? 2 : goal() <= 30 ? 4 : 10;
  const due = dueList().slice(0, Math.min(8, maxCards));
  const newBudget = Math.max(0, Math.min(NEW_PER_DAY - S.newCount, maxCards - due.length));
  /* new chunks come from the chosen/current unit, then the following units, then the learner's own saved chunks */
  const cur = buildCurriculum(); let from = cur.units.indexOf(nextRotationUnit(cur)), selectedManually = false;
  if (S.focusUnit) { const fi = cur.units.findIndex(u=>u.id===S.focusUnit); if (fi > -1) { from = fi; selectedManually = true; } S.focusUnit = null; }
  let pool = sessionNewPool(cur, from);
  const lesson = cur.units[from] && sceneForUnit(cur.units[from].id);
  if (lesson) { const priority=new Map(lesson.cards.map((id,i)=>[id,i]));
    pool = pool.slice().sort((a,b)=>(priority.has(a.id)?priority.get(a.id):999)-(priority.has(b.id)?priority.get(b.id):999)); }
  const unitPool = pool.filter(c=>cur.units[from] && cur.units[from].cards.includes(c.id));
  const lessonPool = lesson ? unitPool.filter(c=>lesson.cards.includes(c.id)) : [];
  const freshPool = lessonPool.length ? lessonPool : unitPool.length || selectedManually || (cur.units[from] && cur.units[from].hasTask && !cur.units[from].completedTask) ? unitPool : pool.filter(c=>cur.units[from] && c.lvl===cur.units[from].lvl);
  const fresh = freshPool.slice(0, Math.min(4, newBudget)).map(c=>c.id);
  let extra = [];
  const minimum = Math.min(5, maxCards);
  if (due.length + fresh.length < minimum) extra = Object.entries(S.cards).filter(([id])=>!due.includes(id)&&cardById(id)).sort((a,b)=>a[1].due-b[1].due).slice(0, minimum-due.length-fresh.length).map(([id])=>id);
  const steps = [];
  fresh.forEach(id => steps.push({type:"listen", id}));
  const prod = shuffle([...fresh.map(id=>({type:"tiles", id})), ...[...due, ...extra].map((id,i)=>({type: i%3===2 ? "shadow" : i%3===1 && clozeTarget(cardById(id)) ? "cloze" : "recall", id, reviewReason:due.includes(id) ? "due" : "extra"}))]);
  const firstHalf = steps.splice(0, Math.ceil(steps.length/2));
  const out = [...firstHalf]; let li = 0;
  prod.forEach((p,i)=>{ out.push(p); if (i%2===1 && li < steps.length) out.push(steps[li++]); });
  while (li < steps.length) out.push(steps[li++]);
  const seenListen = new Set(); const fixed = [];
  for (const s of out) { if (s.type==="tiles" && !seenListen.has(s.id)) { const j = out.findIndex(x=>x.type==="listen"&&x.id===s.id); if (j>-1 && !fixed.includes(out[j])) fixed.push(out[j]); seenListen.add(s.id); }
    if (s.type==="listen") { if (fixed.includes(s)) continue; seenListen.add(s.id); } fixed.push(s); }
  /* up to 3 notebook words per session (at most 2 brand-new), placed between chunk steps */
  const wordLimit = goal() <= 10 ? 0 : goal() <= 30 ? 1 : 3;
  wordSteps(wordLimit, Math.min(2, wordLimit)).forEach((st,i) => fixed.splice(Math.min(fixed.length, 2 + i*3), 0, st));
  const unit = cur.units[from];
  if (due.length || fresh.length) fixed.push({type:"firstspeak", id:due[0] || fresh[0]});
  /* once a day, a 30-second answer closes the session when the unit has enough known chunks to build one */
  if (unit && S.speakDay !== k && speakReady(unit)) fixed.push({type:"speakout", id:unit.id});
  if (unit && lesson && fixed.length && (!unit.completedTask || selectedManually)) lesson.turns.forEach((_,turn)=>fixed.push({type:"scene",id:unit.id,turn}));
  return {steps: fixed, i:0, combo:0, xp:0, right:0, total:0, misses:{}, retried:new Set(), started:Date.now(), done:false, rotationUnit:!selectedManually && fresh.length && unit && fresh.some(id=>unit.cards.includes(id)) ? unit.id : null, unit: unit && {id:unit.id, complete:unit.complete, lvl:unit.lvl}};
}
/* due words first (most-missed, most frequent), then new ones within today's limit; a new word is met, then checked a few steps later */
function wordSteps(maxWords, maxNew, course){
  /* word-only sessions top up new words from the frequency-ranked course when the notebook has none waiting */
  if (course) { const waiting = Object.keys(S.words||{}).filter(w => wordEntry(w) && !S.cards["w:"+w]).length; const need = Math.min(maxNew, wordNewLeft()) - waiting; if (need > 0) vocabNext(need).forEach(courseAdd); }
  const now = Date.now(); const all = Object.keys(S.words||{}).filter(w => wordEntry(w));
  const due = all.filter(w => S.cards["w:"+w] && S.cards["w:"+w].due <= now).sort((a,b)=>(S.cards["w:"+a].due-S.cards["w:"+b].due) || (S.words[b].misses-S.words[a].misses));
  const fresh = all.filter(w => !S.cards["w:"+w]).sort((a,b)=>(S.words[b].misses-S.words[a].misses) || (wordEntry(a).band-wordEntry(b).band)).slice(0, Math.min(maxNew, wordNewLeft()));
  const pick = [...due.slice(0, Math.max(0, maxWords - fresh.length)), ...fresh].slice(0, maxWords);
  /* each new word: meet it now, check it after at least one other step */
  const res = [], pending = [];
  pick.forEach(w => { const st = wordStepFor(w); res.push(st);
    if (pending.length && res.length - pending[0].at >= 2) res.push(pending.shift().st);
    if (st.type === "wordintro") pending.push({at:res.length, st:{type:"wordmean", id:st.id}}); });
  pending.forEach(p => res.push(p.st));
  return res;
}
function buildWordSession(){
  const steps = wordSteps(8 + wordsPerDay(), wordsPerDay(), true);
  return {steps, i:0, combo:0, xp:0, right:0, total:0, misses:{}, retried:new Set(), started:Date.now(), done:false, wordOnly:true};
}
let wordOnlyNext = false, resumeSessionNext = false;
function rememberSession(nextIndex){
  if (!session || session.done || session.speakOnly || session.resumable === false) return;
  S.pendingSession = {...session, i:nextIndex, retried:[...session.retried], elapsed:Date.now()-session.started};
  save();
}
function viewLearnStart(app){
  if (S.pendingSession && !resumeSessionNext && (wordOnlyNext || S.focusUnit)) {
    const requestedWord = wordOnlyNext, requestedUnit = S.focusUnit;
    wordOnlyNext = false; S.focusUnit = null; save();
    app.append(h("section",{class:"celebrate"}, mascot(100,"think"), h("h1",{class:"title"},"이어 할 학습이 있어요"),
      h("p",{class:"muted"},"이전 학습을 이어 하거나, 이전 진행을 끝내고 새 학습을 시작할 수 있어요.")));
    actionBar(h("button",{class:"ghost",type:"button",onclick:()=>{ S.pendingSession=null; wordOnlyNext=requestedWord; S.focusUnit=requestedUnit; save(); app.replaceChildren(); viewLearnStart(app); }},"이전 학습을 그만두고 새로 시작"),
      h("button",{class:"primary",type:"button",onclick:()=>{ resumeSessionNext=true; app.replaceChildren(); viewLearnStart(app); }},"이어서 학습하기"));
    return;
  }
  const saved = (resumeSessionNext || (!wordOnlyNext && !S.focusUnit)) && S.pendingSession;
  resumeSessionNext = false;
  if (saved && Array.isArray(saved.steps) && Array.isArray(saved.retried) && Number.isInteger(saved.i) && saved.i >= 0 && saved.i <= saved.steps.length) {
    session = {...saved, retried:new Set(saved.retried), started:Date.now()-(saved.elapsed||0), done:false};
  } else {
    if (saved) S.pendingSession = null;
    const hasPending = !!S.pendingSession;
    session = wordOnlyNext ? buildWordSession() : buildSession();
    session.resumable = !hasPending;
    if (lightNext) session.steps = session.steps.slice(0, 6);
  }
  wordOnlyNext = false; lightNext = false;
  if (session.steps.length) rememberSession(session.i);
  if (!session.steps.length && session.wordOnly) { app.append(h("section",{class:"celebrate"}, mascot(110,"happy"), h("h1",{class:"title"},"지금 복습할 단어가 없어!"), h("p",{class:"muted"}, Object.keys(S.words||{}).length ? "새 단어는 하루 5개까지야. 문장 속 단어를 눌러 더 담을 수 있어." : "표현 속 단어를 누르면 단어장에 담을 수 있어."))); return; }
  if (!session.steps.length) { const m = mascot(110,"happy"); app.append(h("section",{class:"celebrate"}, m, h("h1",{class:"title"},"오늘 분량을 다 했어!"), h("p",{class:"muted"},"내일 다시 오면 잊어버리기 직전의 표현부터 꺼내 줄게."))); return; }
  renderStep();
}
function renderStep(){
  const app = $("#app"); app.replaceChildren(); stopDict(); setFocusMode(true);
  const s = session; if (s.i >= s.steps.length) return renderRecap();
  const step = s.steps[s.i], card = step.type === "speakout" || step.type === "scene" ? {id: step.id} : step.type.startsWith("word") ? wordCard(step.id) : cardById(step.id);
  if (!card) { s.i++; return renderStep(); }
  const combo = h("span",{class:"combo","aria-label": s.combo>=2 ? `${s.combo}연속 정답` : ""});
  if (s.combo >= 2) combo.innerHTML = FLAME + `<span>${s.combo}</span>`;
  app.append(h("div",{class:"topbar"}, h("button",{class:"x","aria-label":"그만하기",onclick:()=>{ session=null; location.hash="#home"; route(); }},"×"),
    h("div",{class:"prog",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(s.steps.length),"aria-valuenow":String(s.i)}, h("i",{style:`width:${Math.max(4, s.i/s.steps.length*100)}%`})), combo));
  const box = h("section",{class:"task"}); app.append(box);
  const purpose = {listen:["듣고 뜻 이해하기","표현의 소리와 뜻을 연결해요"], tiles:["문장 만들기","단어 순서를 익혀 표현을 만들어요"], recall:["표현 떠올리기","뜻을 보고 영어 표현을 기억에서 꺼내요"], shadow:["듣고 따라 말하기","표현의 소리와 리듬을 연습해요"], cloze:["문장 완성하기","문맥에 맞는 표현을 떠올려요"], firstspeak:["내 문장으로 말하기","배운 표현을 내 상황에 맞춰 써 봐요"], speakout:["길게 말하기","배운 표현을 활용해 내 이야기를 해요"], wordintro:["새 단어 만나기","뜻과 쓰임을 살펴봐요"], wordmean:["단어 뜻 확인하기","단어의 뜻을 떠올려요"], wordcloze:["문장 속 단어 떠올리기","단어를 문맥 속에서 연습해요"], wordrecall:["단어 떠올리기","뜻을 보고 단어를 기억에서 꺼내요"], wordmake:["단어 써 보기","단어를 내 문장에 활용해요"]}[step.type];
  const context = step.type === "speakout" || step.type === "scene" ? (unitById(step.id) || {}).tag : card.tag;
  if (purpose) box.append(h("div",{class:"step-purpose","aria-label":"이번 문제의 학습 목적"}, h("span",{}, context || (step.type.startsWith("word") ? "단어" : "내 표현")), h("b",{},purpose[0]), h("small",{},purpose[1])));
  if (step.reviewReason) box.append(h("p",{class:"ctx study-reason"}, step.reviewReason === "due" ? "전에 익힌 표현을 복습할 때가 되어 다시 만나요." : step.reviewReason === "retry" ? "방금 어려웠던 표현을 다시 연습해요." : "이미 익힌 표현을 한 번 더 떠올려요."));
  if (step.type === "scene") return taskSituationScene(box, step);
  if (step.type === "speakout") return taskSpeakout(box, step);
  if (step.type === "firstspeak") return taskFirstSpeak(box, card, step);
  ({listen:taskListen, tiles:taskTiles, recall:taskRecall, shadow:taskShadow, wordmean:taskWordMean, wordcloze:taskWordCloze, wordintro:taskWordIntro, wordrecall:taskWordRecall, wordmake:taskWordMake, cloze:taskCloze})[step.type](box, card, step);
}
function taskSituationScene(box, step){
  const lesson=sceneForUnit(step.id), turn=lesson && lesson.turns[step.turn]; if (!turn) { session.i++; rememberSession(session.i); return renderStep(); }
  header(box, `상황 연습 · ${step.turn+1}/${lesson.turns.length}`);
  const note=h("p",{class:"ctx",role:"status"}), opts=h("div",{class:"opts"});
  box.append(h("p",{class:"ctx"},lesson.goal),h("p",{class:"prompt-en"},turn.en),h("p",{class:"ctx"},turn.ko),
    speakBtn(turn.en,"상대방 말 듣기"),h("p",{class:"ctx"},"알맞은 답을 고르고 원하면 직접 말하거나 입력해요."),opts,note);
  shuffle([turn.answer,...turn.wrong]).forEach(text=>opts.append(h("button",{class:"opt",type:"button",onclick:()=>{
    if (text!==turn.answer) { note.textContent="상황에 맞는 답을 다시 골라 보세요."; return; }
    opts.querySelectorAll("button").forEach(b=>b.disabled=true); note.textContent="이제 직접 말하거나 입력해 볼 수 있어요.";
    const ta=h("textarea",{rows:"2","aria-label":"직접 답하기",placeholder:"직접 답하기 (선택)"}), mic=micFor(ta);
    const again=h("button",{class:"ghost sm",type:"button"},"다시 말하기"); again.hidden=true;
    again.onclick=()=>{ if (caps.dict && !rec) mic.recordAgain(); };
    ta._onSpoken=()=>{ again.hidden=!caps.dict; };
    box.append(h("div",{class:"answer"},ta,mic,again));
    let advancing=false;
    const advance=async()=>{ if (advancing) return; advancing=true; await stopDict(); if (!session || !document.contains(box)) return;
      const mode=ta.value.trim() ? (ta.dataset.voiceInput==="1" ? "음성 입력" : "직접 입력") : "선택";
      session.sceneModes = [...(session.sceneModes||[]),mode];
      if (step.turn===lesson.turns.length-1) { S.scenePractice=S.scenePractice||{}; S.scenePractice[step.id]={at:Date.now(),modes:session.sceneModes.slice()}; session.xp += addXP(5); }
      session.i++; rememberSession(session.i); save(); renderStep(); };
    actionBar(h("button",{class:"primary",type:"button",onclick:advance},step.turn===lesson.turns.length-1 ? "상황 연습 마치기" : "다음 장면"));
  }},text)));
}
const PRAISE = ["완벽해!","최고야!","원어민 같아!","입에 착 붙었어!","잘했어!"];
function finish(box, card, step, score, ms, extra, opts={}){
  /* self-reported practice (no mic) earns XP but never touches the memory model: nothing was retrieved */
  const s = session, prod = step.type !== "listen" && step.type !== "wordintro" && !opts.selfReport;
  if (prod && card.word) setStage(card.word.w, score >= 0.6);
  if (prod) { s.total++; const g = gradeFrom(score, ms); schedule(card.id, g);
    if (!card.word && (!S.cards[card.id] || S.cards[card.id].reps===1)) { S.newCount++; }
    if (score >= 0.6) { s.right++; s.combo++; climb(1); } else { s.combo = 0; s.misses[card.id]=(s.misses[card.id]||0)+1;
      if (!s.retried.has(card.id)) { s.retried.add(card.id); s.steps.splice(Math.min(s.i+3, s.steps.length), 0, card.word ? wordStepFor(card.word.w) : {type:"recall", id:card.id, reviewReason:"retry"}); } } }
  const mult = Math.min(2, 1 + Math.max(0,s.combo-1)*0.2);
  let gain = Math.round((prod ? 10*score : 4) * mult) + (prod && score>=0.99 && ms<5000 ? 3 : 0);
  if (gain) { gain = addXP(gain); s.xp += gain; } else save();
  /* daily-mission events: only learning actions count */
  if (prod) { const isNew = !card.word && S.cards[card.id] && S.cards[card.id].reps === 1;
    track(card.word ? "word_review" : isNew ? "new_learned" : "review");
    if (["recall","shadow","cloze","wordcloze","wordrecall","wordmake"].includes(step.type)) track("produce");
    if (step.type === "shadow") track("shadow");
    track("combo_max", s.combo, "max"); }
  else if (step.type === "shadow") track("shadow");
  if (step.type === "listen") track("listen");
  let suggestLevel = false;
  if (!S.sessions && ["listen","tiles"].includes(step.type) && !s.levelHintShown) {
    s.firstAnswers = [...(s.firstAnswers||[]), score >= 0.6];
    if (s.firstAnswers.length === 3 && s.firstAnswers.filter(Boolean).length <= 1 && myLevel() !== "A1") {
      s.levelHintShown = true; suggestLevel = true;
    }
  }
  rememberSession(s.i + 1);
  const good = score >= 0.92, ok = score >= 0.6;
  /* feedback in the thumb zone, with the mascot reacting (sound + haptics follow settings) */
  $("#app").querySelectorAll(".actionbar").forEach(x=>x.remove());
  setMood(box.mascot, ok ? "happy" : "oops");
  if (ok) { sfx(prod && s.combo>0 && s.combo%3===0 ? "combo" : "ding"); haptic(15); } else { sfx("bloop"); haptic([30,40,30]); }
  const head = h("div",{class:"head"}, mascot(44, ok?"happy":"oops"), h("span",{}, opts.selfReport ? "직접 연습했어요!" : good ? PRAISE[Math.random()*PRAISE.length|0] : ok ? "거의 맞았어!" : "괜찮아, 다시 볼게"), gain ? h("span",{class:"xpfloat"},"+"+gain+" XP") : "");
  const inner = h("div",{class:"in"}, head);
  if (extra) inner.append(extra);
  if (suggestLevel) inner.append(h("p",{class:"ctx"},"어렵게 느껴지면 다음 학습의 시작 수준을 바꿀 수 있어요."),
    h("button",{class:"ghost sm",type:"button",onclick:()=>openSheet("시작 수준 고르기", sheet=>{
      sheet.append(h("p",{class:"ctx"},"현재 학습을 마친 뒤 선택한 수준부터 이어져요."),
        ...[["A1","입문"],["A2","기초"],["B1","중급"]].map(([level,label])=>h("button",{class:"press",type:"button",onclick:()=>{ S.level=level; save(); closeSheet(); toast("다음 학습부터 "+label+" 수준이에요."); }},label)));
    })},"수준 바꾸기"));
  if (card.note) inner.append(h("div",{class:"ctx"}, card.note));
  const next = h("button",{class:"primary",onclick:()=>{ sfx("tap"); s.i++; renderStep(); }}, s.i+1 >= s.steps.length ? "결과 보기" : "다음");
  inner.append(next);
  $("#app").append(h("div",{class:"fb "+(ok?"good":"bad"),role:"status"}, inner)); next.focus();
}
function header(box, label, mood){ return asker(box, label, mood); }

function taskFirstSpeak(box, card, step){
  header(box, "배운 표현으로 한 문장 말해 볼래?", "happy");
  box.append(h("p",{class:"prompt-ko"}, card.ko), h("p",{class:"ctx"},"장소나 물건을 내 상황에 맞게 바꿔 말해 봐요. 입력한 뒤 소리 내어 읽어도 좋아요."),
    h("p",{class:"prompt-en"}, card.en), h("div",{class:"row"}, speakBtn(card.en,"예문 듣기")));
  answerBox(box, caps.dict ? "마이크를 눌러 말하거나 입력해요" : "영어로 입력한 뒤 소리 내어 읽어 봐요", ans => {
    const extra = h("div",{class:"ctx"}, "내 문장: ", ans, h("p",{},"전달하고 싶은 뜻이 담겼는지 확인해 보세요."));
    track("produce");
    finish(box, card, step, 1, 0, extra, {selfReport:true});
  });
}
function taskListen(box, card, step){
  const m = header(box, "들리는 말, 무슨 뜻일까?");
  const play = h("button",{class:"speak jumbo",type:"button","aria-pressed":"false","aria-label":"다시 듣기",html:ICON.spk+"<span>다시 듣기</span>"}); play.onclick = () => say(card.en, 1, play, m);
  const slow = h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span>천천히</span>"}); slow.onclick = () => say(card.en, .75, slow, m);
  const other = hasAltVoice(card.en) ? h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span>다른 목소리</span>"}) : null;
  if (other) other.onclick = () => say(card.en, 1, other, m, {alt:true});
  box.append(h("div",{class:"row",style:"justify-content:center;gap:14px;flex-wrap:wrap"}, play, slow, other));
  const pool = shuffle(allCards().filter(c=>c.id!==card.id)).sort((a,b)=>(b.tag===card.tag)-(a.tag===card.tag)).slice(0,3);
  const opts = shuffle([card, ...pool]); const t0 = Date.now();
  const wrap = h("div",{class:"opts"});
  const reveal = h("div",{hidden:true}, h("p",{class:"prompt-en"}, tapText(card.en, {en:card.en, ko:card.ko})), h("p",{class:"tapnote"},"모르는 단어가 있으면 눌러서 단어장에 담아요"));
  opts.forEach(o => wrap.append(h("button",{class:"opt",onclick:(e)=>{
    wrap.querySelectorAll("button").forEach(b=>{ b.disabled=true; if (b.dataset.id===card.id) b.classList.add("right"); });
    if (o.id!==card.id) e.currentTarget.classList.add("wrong");
    reveal.hidden = false; finish(box, card, step, o.id===card.id?1:0.3, Date.now()-t0);
  },"data-id":o.id}, o.ko)));
  box.append(wrap, reveal);
  setTimeout(()=>{ if (document.contains(play)) play.click(); }, 300);
}
function taskTiles(box, card, step){
  header(box, "단어를 순서대로 놓아 볼래?");
  box.append(h("p",{class:"prompt-ko"}, card.ko));
  const words = card.en.split(/\s+/); const picked = []; const t0 = Date.now();
  const slot = h("div",{class:"tiles slot","aria-label":"내가 만든 문장"}), bank = h("div",{class:"tiles"});
  const check = h("button",{class:"primary",disabled:true}, "확인");
  const draw = () => { slot.replaceChildren(...picked.map((p,k)=>h("button",{class:"tile",onclick:()=>{ picked.splice(k,1); bankBtns[p].disabled=false; sfx("tap"); draw(); }}, words[p])));
    check.disabled = picked.length !== words.length; };
  const bankBtns = shuffle(words.map((w,i)=>i)).reduce((acc,i)=>{ const b=h("button",{class:"tile",onclick:()=>{ picked.push(i); b.disabled=true; sfx("tap"); draw(); }}, words[i]); acc[i]=b; bank.append(b); return acc; }, {});
  check.onclick = () => { bank.querySelectorAll("button").forEach(b=>b.disabled=true); slot.querySelectorAll("button").forEach(b=>b.disabled=true);
    const ans = picked.map(i=>words[i]).join(" "); const g = grade(ans, card); const ex = h("div",{class:"row"}, speakBtn(card.en,"정답 듣기"));
    if (g.score < 0.99) { const d = diffView({...g, target:card.en, T:toks(card.en), r:lcs(g.A,toks(card.en))}); ex.prepend(d.right); }
    finish(box, card, step, g.score, Date.now()-t0, ex); };
  box.append(slot, bank); actionBar(check);
}
function answerBox(box, ph, onSubmit, opts={}){
  const ta = h("textarea",{id:"answer",rows:"2",placeholder:ph,"data-ph":ph,autocomplete:"off",autocapitalize:"off",spellcheck:"false","aria-label":"영어로 답하기"});
  const send = h("button",{class:"primary",disabled:true}, "확인");
  ta.addEventListener("input", ()=> send.disabled = !ta.value.trim());
  ta.addEventListener("keydown", e=>{ if (e.key==="Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!send.disabled) send.click(); } });
  send.onclick = async () => { if (ta.disabled) return; ta.disabled = true; again.hidden = true; await stopDict(); if (!document.contains(ta)) return; if (!opts.retry) box.querySelectorAll(".mic").forEach(m=>m.remove());
    const r = await onSubmit(ta.value);
    if (r === "retry" && document.contains(ta)) { ta.disabled = false; ta.value = ""; send.disabled = true; if (!matchMedia("(pointer:coarse)").matches || !caps.dict) ta.focus(); }
    else if (opts.retry) box.querySelectorAll(".mic").forEach(m=>m.remove()); };
  const mic = micFor(ta, opts);
  const again = h("button",{class:"ghost sm",type:"button"}, "다시 말하기");
  again.hidden = true;
  again.onclick = () => { if (!ta.disabled && !rec && caps.dict) mic.recordAgain(); };
  ta._onSpoken = () => { again.hidden = !caps.dict || ta.disabled; };
  box.append(h("div",{class:"answer"}, mic, caps.dict ? h("p",{class:"mic-hint"}, "인식된 답을 확인한 뒤 확인을 눌러요.") : "", ta, again));
  actionBar(send);
  if (!matchMedia("(pointer:coarse)").matches && !caps.dict) ta.focus();
  return ta;
}
function resultExtra(ans, card){
  const g = grade(ans, card); const d = diffView(g); const ex = h("div",{style:"display:flex;flex-direction:column;gap:6px"});
  if (g.score < 0.99) ex.append(h("div",{class:"ctx"},"내 답"), d.mine, h("div",{class:"ctx"},"자연스러운 표현 (빠진 부분 강조)"), d.right);
  ex.append(h("p",{class:"tapnote"}, "단어를 눌러 담기: ", tapText(g.target, {en:card.en, ko:card.ko})));
  ex.append(h("div",{class:"row"}, speakBtn(g.target,"원어민처럼 듣기"), canRecord() ? h("button",{class:"ghost sm",type:"button","data-act":"pron",onclick:()=>openPronounce(g.target, card.ko)},"발음 점수 받기") : ""));
  if (g.score < 0.99) { const wc = wordChips(missedWords(ans, g.target), {en:card.en, ko:card.ko}); if (wc) ex.append(wc); }
  return {g, ex};
}
function taskRecall(box, card, step){
  header(box, "배운 표현을 떠올려 볼래?");
  box.append(h("p",{class:"ctx"},"기억한 표현을 말하거나 입력해요. 같은 뜻을 다른 말로 전해도 괜찮아요."), h("p",{class:"prompt-ko"}, card.ko), h("div",{class:"row"}, h("span",{class:"chip"}, card.tag+" · "+card.lvl)));
  const t0 = Date.now();
  const hint = h("button",{class:"ghost",type:"button"}, "첫 단어 힌트");
  hint.onclick = () => { sfx("tap"); hint.replaceWith(h("span",{class:"chip ok"}, card.en.split(" ")[0]+" …")); };
  box.lastChild.append(hint);
  answerBox(box, caps.dict ? "또는 여기에 입력" : "영어로 입력하세요", ans => {
    const g = grade(ans, card);
    if (g.score >= 0.92) { finish(box, card, step, g.score, Date.now()-t0, resultExtra(ans, card).ex); return; }
    $("#app").querySelectorAll(".actionbar").forEach(x=>x.remove());
    const comparison = diffView(g);
    box.append(h("p",{class:"ctx"},"예문과 다른 표현이에요. 뜻을 전달했는지 직접 확인해 보세요."),
      h("div",{class:"ctx"},"내 표현"), comparison.mine, h("div",{class:"ctx"},"예문"), comparison.right);
    actionBar(
      h("button",{class:"ghost",type:"button",onclick:()=>finish(box, card, step, g.score, Date.now()-t0, resultExtra(ans, card).ex)},"예문 다시 익히기"),
      h("button",{class:"primary",type:"button",onclick:()=>finish(box, card, step, 1, Date.now()-t0, null, {selfReport:true})},"다른 말로 뜻을 전했어요"));
  });
}
function taskShadow(box, card, step){
  const m = header(box, "내 말을 따라 해 봐!");
  box.append(h("p",{class:"prompt-en"}, tapText(card.en, {en:card.en, ko:card.ko})), h("p",{class:"ctx"}, card.ko));
  const fast = h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span>원어민 속도</span>"}); fast.onclick = () => say(card.en, 1, fast, m);
  const slow = h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span>천천히</span>"}); slow.onclick = () => say(card.en, .75, slow, m);
  box.append(h("div",{class:"row"}, fast, slow, canRecord() ? h("button",{class:"ghost sm",type:"button","data-act":"pron",onclick:()=>openPronounce(card.en, card.ko)},"발음 체크") : ""));
  const t0 = Date.now();
  if (caps.dict) {
    answerBox(box, "또는 여기에 입력", ans => { const {g, ex} = resultExtra(ans, card); finish(box, card, step, g.score, Date.now()-t0, ex); });
  } else {
    box.append(h("p",{class:"ctx"},"마이크 없이도 효과가 있어요. 두 번 듣고 소리 내어 세 번 따라 한 뒤 눌러 주세요."));
    const done = h("button",{class:"primary"}, "세 번 따라 했어요");
    done.onclick = () => { finish(box, card, step, 1, 6000, null, {selfReport:true}); };
    actionBar(done);
  }
}
function taskWordMean(box, card, step){
  const m = header(box, "이 단어, 무슨 뜻일까?");
  const e = card.word; const t0 = Date.now();
  box.append(h("div",{class:"row",style:"justify-content:center;gap:14px;align-items:center"}, h("div",{style:"text-align:center;min-width:0"}, h("div",{class:"wordbig"}, e.w), e.ipa ? h("div",{class:"ipa"}, e.ipa) : ""), speakBtn(e.w,"듣기")));
  const pool = shuffle(Object.values(WORDS).filter(x=>x.w!==e.w && x.pos===e.pos && x.ko!==e.ko)).slice(0,3);
  const opts = shuffle([e, ...(pool.length===3 ? pool : shuffle(Object.values(WORDS).filter(x=>x.w!==e.w)).slice(0,3))]);
  const wrap = h("div",{class:"opts"});
  opts.forEach(o => wrap.append(h("button",{class:"opt","data-id":o.w,onclick:(ev)=>{
    wrap.querySelectorAll("button").forEach(b=>{ b.disabled=true; if (b.dataset.id===e.w) b.classList.add("right"); });
    if (o.w!==e.w) ev.currentTarget.classList.add("wrong");
    finish(box, card, step, o.w===e.w ? 1 : 0.3, Date.now()-t0, wordInfo(e)); }}, o.ko)));
  box.append(wrap);
  setTimeout(()=>say(e.w, 1, null, m), 300);
}
/* ---------- typing with a hint ladder (싸다보카-style): letters on demand, one more try, synonym = free bonus hint,
   and "정답 보기" means typing the answer once before moving on ---------- */
function blankText(word, shown){ return word.slice(0, shown) + "_".repeat(Math.max(1, word.length - shown)); }
function clozeFlow(box, o){
  /* o: {word (the exact form to type), forms (Set of accepted forms), target (headword, for synonyms), blanks: [elements to update], ph, onDone(score, info)} */
  let shown = 1, hints = 0, tries = 0, bonus = 0, copy = false; const t0 = Date.now();
  const draw = () => o.blanks.forEach(b => { b.textContent = copy ? o.word : blankText(o.word, shown); b.classList.toggle("revealed", copy); });
  const note = h("p",{class:"cz-note",role:"status","aria-live":"polite"});
  const hintBtn = h("button",{class:"ghost sm",type:"button","data-act":"hint"},"힌트 보기");
  const showBtn = h("button",{class:"ghost sm",type:"button","data-act":"show"},"정답 보기");
  const say1 = (txt, cls) => { note.textContent = txt; note.className = "cz-note " + (cls||""); };
  hintBtn.onclick = () => { if (shown >= o.word.length - 1) return; sfx("tap"); shown++; hints++; draw(); say1(`힌트 ${hints}번 · 힌트를 쓰면 복습이 조금 더 빨리 돌아와요`);
    if (shown >= o.word.length - 1) hintBtn.disabled = true; };
  const reveal = (why) => { copy = true; draw(); hintBtn.remove(); showBtn.remove(); say1(`${why}정답을 한 번 따라 입력하면 넘어가요`, "warn"); sfx("bloop"); };
  showBtn.onclick = () => reveal("");
  box.append(h("div",{class:"row cz-tools"}, hintBtn, showBtn), note);
  draw();
  const said = ans => toks(ans).map(t => t.replace(/'s$/,""));
  answerBox(box, o.ph || (caps.dict ? "또는 여기에 입력" : "빈칸 단어를 입력하세요"), ans => {
    const w = said(ans);
    if (copy) { if (w.some(t => o.forms.has(t))) { o.onDone(0.2, {shown:true, ms:Date.now()-t0}); return; } say1("철자를 한 번 더 확인해 봐요", "warn"); haptic([20,30,20]); return "retry"; }
    if (w.some(t => o.forms.has(t))) { const score = tries + hints === 0 ? 1 : Math.max(0.6, 1 - 0.15*(hints + tries)); o.onDone(score, {hints, tries, ms:Date.now()-t0}); return; }
    const syn = w.find(t => sameMeaning(t, o.target));
    if (syn && bonus < 2) { bonus++; if (shown < o.word.length - 1) shown++; draw(); sfx("ding");
      say1(`보너스 힌트! '${syn}'도 비슷한 뜻이야. 정답은 다른 단어야 · 불이익 없음`, "good"); return "retry"; }
    tries++; haptic([30,40,30]);
    if (tries === 1) { if (shown < o.word.length - 1) shown++; draw(); say1("아깝다! 한 글자 더 보여 줄게. 한 번 더!", "warn"); sfx("bloop"); return "retry"; }
    reveal("두 번 다 아니었어. "); return "retry";
  }, {retry:true});
}
function taskWordCloze(box, card, step){
  header(box, "빈칸에 들어갈 단어는?");
  const e = card.word, src = step.ctx ? (contextsFor(e.w).find(c => c.en === step.ctx) || card.src) : card.src;
  const isNew = markContext(e.w, src.en) && step.ctx;
  if (isNew) box.append(h("p",{class:"chip",style:"align-self:flex-start"},"처음 보는 문장이야"));
  const forms = new Set([e.w, ...(e.forms||[])]);
  let answerForm = e.w; const blanks = [];
  const line = h("p",{class:"prompt-en"});
  src.en.split(/(\s+)/).forEach(tok => { const bare = tok.toLowerCase().replace(/[^a-z'-]/g,"").replace(/'s$/,"");
    if (forms.has(bare) && !blanks.length) { answerForm = bare; const tail = tok.slice(tok.toLowerCase().indexOf(bare)+bare.length); const b = h("span",{class:"blank"}); blanks.push(b); line.append(b, tail); }
    else line.append(tok); });
  box.append(h("p",{class:"prompt-ko"}, src.ko), line);
  clozeFlow(box, {word:answerForm, forms, target:e.w, blanks, onDone:(score, info) => {
    const ex = h("div",{style:"display:flex;flex-direction:column;gap:8px"}, h("p",{style:"font-weight:700"}, highlight(src.en, e.w)), h("div",{class:"row"}, speakBtn(src.en,"표현 듣기")), wordInfo(e));
    finish(box, card, step, score, info.ms, ex); }});
}
function taskWordIntro(box, card, step){
  const m = header(box, "새 단어를 만나 볼까?", "happy");
  const e = card.word;
  box.append(h("div",{class:"row",style:"justify-content:center;gap:14px;align-items:center"}, h("div",{style:"text-align:center;min-width:0"}, h("div",{class:"wordbig"}, e.w), e.ipa ? h("div",{class:"ipa"}, e.ipa) : ""), speakBtn(e.w,"듣기")),
    h("p",{style:"text-align:center"}, h("span",{class:"ctx"}, e.pos+" · "), h("b",{}, e.ko)));
  const pv = partsView(e); if (pv.childNodes.length) box.append(pv);
  if (card.src) box.append(h("div",{class:"card-s",style:"gap:6px;padding:12px"}, h("div",{class:"ctx"},"이 문장에서 만났어"), h("div",{style:"font-weight:700"}, highlight(card.src.en, e.w)), h("div",{class:"ctx"}, card.src.ko), h("div",{class:"row"}, speakBtn(card.src.en,"문장 듣기"))));
  setTimeout(()=>say(e.w, 1, null, m), 300);
  const go = h("button",{class:"primary"}, "알겠어! 곧 물어봐");
  go.onclick = () => { sfx("tap"); wordNewLeft(); S.wordNew.n++; if (S.words[e.w]) S.words[e.w].stage = Math.max(1, S.words[e.w].stage||0); addXP(2); session.i++; rememberSession(session.i); renderStep(); };
  /* already known: skip the first rungs (straight to recall from Korean) and space it out as an easy card */
  const known = h("button",{class:"ghost","data-act":"known"}, "이미 알아요");
  known.onclick = () => { sfx("tap"); if (S.words[e.w]) { S.words[e.w].stage = 3; S.words[e.w].best = Math.max(S.words[e.w].best||0, 3); } schedule("w:"+e.w, 4);
    session.steps = session.steps.filter((st, j) => j <= session.i || st.id !== "w:"+e.w); addXP(1); toast(`'${e.w}'는 아는 단어로 넘길게`); session.i++; rememberSession(session.i); renderStep(); };
  actionBar(known, go);
}
function taskWordRecall(box, card, step){
  header(box, "이 뜻의 영어 단어는?");
  const e = card.word; const forms = formsOf(e.w); const b = h("span",{class:"blank mono"});
  box.append(h("p",{class:"prompt-ko"}, e.ko), h("div",{class:"row"}, h("span",{class:"chip"}, e.pos), b));
  clozeFlow(box, {word:e.w, forms, target:e.w, blanks:[b], ph: caps.dict ? "또는 여기에 입력" : "영어 단어를 입력하세요", onDone:(score, info) => {
    const ex = h("div",{style:"display:flex;flex-direction:column;gap:8px"}, wordInfo(e)); if (card.src) ex.prepend(h("p",{style:"font-weight:700"}, highlight(card.src.en, e.w)));
    finish(box, card, step, score, info.ms, ex); }});
}
/* chunk cloze: the deck sentence with its key word blanked, typed from the Korean meaning */
function clozeTarget(card){
  let best = null;
  toks(card.en).forEach(t => { const e = lookupTok(t); if (!e || t.length < 3) return; const r = (typeof VOCAB_RANK !== "undefined" && VOCAB_RANK[e.w]) || 9000;
    if (!best || r > best.r) best = {t, e, r}; });
  return best;
}
function taskCloze(box, card, step){
  header(box, "빈칸을 채워 문장을 완성해 봐!");
  const tg = clozeTarget(card); if (!tg) return taskRecall(box, card, step);
  const blanks = [], line = h("p",{class:"prompt-en"});
  card.en.split(/(\s+)/).forEach(tok => { const bare = tok.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’]/g,"'").replace(/[^a-z'-]/g,"");
    if (!blanks.length && (bare === tg.t || bare.replace(/'s$/,"") === tg.t)) { const i = tok.toLowerCase().indexOf(tg.t); const b = h("span",{class:"blank"}); blanks.push(b); line.append(tok.slice(0, Math.max(0,i)), b, tok.slice(i + tg.t.length)); }
    else line.append(tok); });
  box.append(h("p",{class:"prompt-ko"}, card.ko), line, h("div",{class:"row"}, h("span",{class:"chip"}, card.tag+" · "+card.lvl)));
  clozeFlow(box, {word:tg.t, forms:new Set([tg.t]), target:tg.e.w, blanks, onDone:(score, info) => {
    const ex = h("div",{style:"display:flex;flex-direction:column;gap:8px"}, h("p",{style:"font-weight:700"}, highlight(card.en, tg.e.w)), h("div",{class:"row"}, speakBtn(card.en,"문장 듣기")), wordInfo(tg.e));
    if (score < 0.6 && !hasWord(tg.e.w)) addWord(tg.e.w, {en:card.en, ko:card.ko}, true);
    finish(box, card, step, score, info.ms, ex); }});
}
function taskWordMake(box, card, step){
  header(box, "이 단어로 짧은 문장을 말해 볼래?");
  const e = card.word; const t0 = Date.now(); const forms = formsOf(e.w);
  box.append(h("div",{class:"row",style:"justify-content:center;gap:12px;align-items:center"}, h("span",{class:"wordbig"}, e.w), speakBtn(e.w,"듣기")), h("p",{class:"ctx",style:"text-align:center"}, e.pos+" · "+e.ko),
    h("p",{class:"ctx"},"정답은 하나가 아니야. 오늘 있었던 일이나 내 이야기로 만들어 봐."));
  answerBox(box, caps.dict ? "또는 여기에 입력" : "영어 문장을 입력하세요", async ans => {
    const activeSession = session;
    const used = toks(ans).some(t => forms.has(t.replace(/'s$/,"")));
    let r = null; if (used && llm.engine) { box.append(h("p",{class:"typing"},"앵두가 문장을 보는 중…"));
      try { r = await llmJSON('You check one English sentence written by a Korean learner who must use a target word. Answer with one JSON object: {"ok": true if the target word is used with a correct meaning and the sentence is understandable, "corrected": a natural corrected version (same meaning), "note_ko": one short Korean tip}.', `Target word: ${e.w} (${e.ko}). Sentence: ${ans}`, 160); } catch(err) { r = null; }
      box.querySelectorAll(".typing").forEach(x=>x.remove()); }
    if (session !== activeSession || !document.contains(box)) return;
    const ok = used && (!r || r.ok !== false);
    const ex = h("div",{style:"display:flex;flex-direction:column;gap:8px"});
    if (!used) ex.append(h("p",{}, `'${e.w}'가 문장에 들어가야 해.`));
    if (r && r.corrected && toks(r.corrected).join(" ") !== toks(ans).join(" ")) ex.append(h("div",{class:"ctx"},"더 자연스럽게"), h("p",{style:"font-weight:700"}, highlight(String(r.corrected), e.w)), h("div",{class:"row"}, speakBtn(String(r.corrected),"듣기")));
    if (r && r.note_ko) ex.append(h("p",{class:"ctx"}, String(r.note_ko)));
    ex.append(wordInfo(e));
    finish(box, card, step, ok ? 1 : used ? 0.5 : 0.2, Date.now()-t0, ex);
  });
}
function renderRecap(){
  const s = session; if (s.resumable !== false && !s.speakOnly) S.pendingSession = null; S.sessions++;
  if (!s.done && s.rotationUnit && s.unit) { S.rotation = S.rotation || {}; S.rotation[s.unit.lvl] = s.rotationUnit; }
  if (!s.wordOnly && !s.speakOnly) track("session_done");
  if (s.total && s.right/s.total >= .9) track("acc90");
  if (s.total >= 3 && s.right === s.total) S.perfectSessions = (S.perfectSessions||0) + 1;
  checkBadges(); s.done = true; save(); setFocusMode(false);
  const app = $("#app"); app.replaceChildren();
  const mins = Math.max(1, Math.round((Date.now()-s.started)/60000));
  const acc = s.total ? Math.round(s.right/s.total*100) : null;
  const worst = Object.entries(s.misses).filter(([id])=>!id.startsWith("w:")).sort((a,b)=>b[1]-a[1])[0];
  const m = mascot(130,"happy"); speaker = m;
  const xp = h("h1",{class:"big"}, "+0 XP"); const n = h("span",{}, "0");
  xp.replaceChildren("+", n, " XP");
  app.append(h("section",{class:"celebrate"}, m, h("p",{class:"eyebrow"}, s.wordOnly ? "단어 복습 완료!" : s.speakOnly ? "30초 말하기 완료!" : "오늘의 5분 완료!")));
  const learned = [...new Set(s.steps.slice(0, s.i).filter(step => ["listen","tiles","recall","shadow","cloze","firstspeak"].includes(step.type)).map(step=>step.id))].map(cardById).filter(Boolean).slice(0,2);
  if (learned.length) app.append(h("section",{class:"card-s recap-learning"}, h("h2",{class:"sec-h"},"이번에 연습한 표현"),
    ...learned.map(c=>h("div",{}, h("small",{class:"ctx"},c.tag || "내 표현"), h("div",{},h("b",{}, c.en)), h("p",{class:"ctx"},c.ko))),
    h("p",{class:"ctx"},"복습할 때 다른 상황에서도 다시 써 봐요."),
    ...learned.filter(c=>S.cards[c.id] && S.cards[c.id].due>Date.now()).map(c=>h("p",{class:"ctx"}, `다음 복습 예정 · ${dayKey(new Date(S.cards[c.id].due))} · ${c.en}`))));
  const learnedWords = [...new Set(s.steps.slice(0, s.i).filter(step=>step.type.startsWith("word")).map(step=>step.id))].map(wordCard).filter(Boolean).slice(0,2);
  if (learnedWords.length) app.append(h("section",{class:"card-s recap-learning"}, h("h2",{class:"sec-h"},"이번에 연습한 단어"),
    ...learnedWords.map(c=>h("div",{},h("b",{},c.en),h("p",{class:"ctx"},c.ko)))));
  if (s.speakOnly && s.unit) { const u = unitById(s.unit.id); if (u) app.append(h("section",{class:"card-s recap-learning"}, h("h2",{class:"sec-h"},`${u.tag} · 길게 말하기`), h("p",{class:"ctx"},"단원에서 배운 표현을 활용해 내 이야기를 해 봤어요."))); }
  if (s.sceneModes && s.sceneModes.length) { const lesson=s.unit && sceneForUnit(s.unit.id); app.append(h("section",{class:"card-s recap-learning"},h("h2",{class:"sec-h"},"상황 연습을 마쳤어요"),h("p",{class:"ctx"},lesson ? lesson.goal : "상황에서 표현을 연습했어요."),h("p",{class:"ctx"},"연습 방법 · "+[...new Set(s.sceneModes)].join(" · ")+". 직접 전한 내용의 정확도는 별도 평가하지 않았어요."))); }
  app.append(h("section",{class:"recap-reward"}, xp,
    h("p",{class:"streakline",html:FLAME.replace("<svg",'<svg width="20" height="20" style="vertical-align:-4px"')}, " ", h("b",{}, streakNow()+"일"), " 연속! 내일도 만나")));
  countUp(n, s.xp); confetti(); sfx("fanfare"); haptic([20,60,20,60,40]);
  if (s.unit && !s.unit.complete) { const after = buildCurriculum(); const u = after.units.find(x=>x.id===s.unit.id);
    if (u && u.complete) { const lvlDone = after.units.filter(x=>x.lvl===u.lvl).every(x=>x.complete||x.status==="skipped"); const nxt = after.units[after.cur];
      const bonus = lvlDone ? 30 : 10; earn(lvlDone ? `${u.lvl} 레벨 졸업` : `${u.lvl} · ${u.tag} 단원 완료`, bonus); s.cherries = (s.cherries||0) + bonus; checkBadges();
      app.append(h("section",{class:"card-s",style:"text-align:center"}, h("b",{class:"sec-h"}, lvlDone ? `${u.lvl} 레벨 졸업!` : `'${u.lvl} · ${u.tag}' 단원 완료!`), h("p",{html:`${CHERRY} 체리 +${bonus}`}),
        h("p",{class:"muted"}, nxt && nxt.id !== u.id ? `다음 단원 '${nxt.lvl} · ${nxt.tag}'이(가) 열렸어.` : "모든 단원을 끝냈어!"),
        u.scen ? h("button",{class:"ghost",type:"button",onclick:()=>{ location.hash="#talk"; }}, `단원 미션: ${u.scen.t}${u.scen.lvl!==u.lvl?` (${u.scen.lvl})`:""}`) : "")); } }
  setTimeout(()=>setMood(m,"idle"), 1600);
  { const up = gradeCheck(); if (up) { const g = GRADES.find(x=>x.id===up.to);
    app.append(h("section",{class:"card-s",id:"grade-up",style:"text-align:center;align-items:center"}, gradeEmblem(g, 64), h("b",{class:"sec-h"}, `어휘 등급 상승! ${up.from} → ${up.to}`), h("p",{class:"ctx"}, "어휘 추정치가 달라졌어요. 말하기와 듣기는 따로 확인해요."))); } }
  { const cr = climbRecap(s); if (cr) app.append(cr); }
  app.append(h("div",{class:"kpis"},
    h("div",{class:"kpi"}, h("b",{}, acc == null ? "–" : acc+"%"), h("span",{},"채점한 문제의 정답률")),
    h("div",{class:"kpi"}, h("b",{}, streakNow()+"일"), h("span",{},"연속 학습")),
    h("div",{class:"kpi"}, h("b",{}, String(s.steps.length)), h("span",{},"푼 문제")),
    h("div",{class:"kpi"}, h("b",{}, mins+"분"), h("span",{},"걸린 시간"))));
  /* what this session did for today's missions, cherries and badges */
  const dd = ensureDaily(); const gbox = h("section",{class:"card-s",id:"recap-game"});
  gbox.append(h("div",{class:"row",style:"justify-content:space-between"}, h("h2",{class:"sec-h"},"오늘의 미션"), h("span",{class:"tchip",style:"min-height:0",html:CHERRY}, "+"+(s.cherries||0))));
  dd.missions.forEach(mm => { const cur = Math.min(mm.n, dd.counts[mm.ev]||0), ok = dd.done.includes(mm.id), now = (s.missions||[]).includes(mm.id);
    gbox.append(h("div",{class:"mrow"+(ok?" done":"")}, h("span",{class:"ck"}, ok?"✓":""), h("span",{class:"mt"}, missionLabel(mm)), h("span",{class:"mv"}, now ? "방금 완료!" : `${cur}/${mm.n}`), h("span",{class:"bar"}, h("i",{style:`width:${cur/mm.n*100}%`})))); });
  if (dd.done.includes("session") && !dd.chest) gbox.append(h("button",{class:"chest ready",type:"button",html:CHEST_SVG,onclick:openChest}, h("b",{},"상자 열기! 체리 10~20개")));
  (s.badges||[]).forEach(id => { const b = BADGES.find(x=>x.id===id); if (b) gbox.append(h("div",{class:"row"}, h("span",{class:"badge-ic on",style:"width:32px;height:32px",html:BADGE_SVG}), h("b",{}, "새 배지: "+b.t))); });
  app.append(gbox);
  if (worst) { const c = cardById(worst[0]);
    app.append(h("section",{class:"card-s"}, h("h2",{class:"sec-h"},"이것 하나만 기억하자"), h("p",{class:"prompt-en"}, tapText(c.en, {en:c.en, ko:c.ko})), h("p",{class:"ctx"}, c.ko + (c.note? " · "+c.note : "")), h("div",{class:"row"}, speakBtn(c.en,"듣기")))); }
  else app.append(h("p",{class:"muted",style:"text-align:center"},"틀린 표현 없이 끝냈어! 다음 복습은 기억이 흐려지기 직전으로 미뤄 둘게."));
  if (s.newWords && s.newWords.length) app.append(h("section",{class:"card-s"}, h("h2",{class:"sec-h"}, `오늘 단어장에 담은 단어 ${s.newWords.length}개`),
    h("div",{class:"wchips"}, ...s.newWords.map(w => { const e = wordEntry(w); return h("button",{class:"wchip",type:"button",onclick:()=>openWord(w)}, h("b",{}, w), e ? e.ko : ""); })),
    h("p",{class:"ctx"},"다음 세션부터 뜻 고르기와 빈칸 채우기로 복습해요.")));
  const practicedCafe = !s.wordOnly && s.steps.some(step=>cardById(step.id)?.tag === "카페·식당");
  if (practicedCafe) app.append(h("button",{class:"cta",onclick:()=>{ location.hash="#abroad-cafe"; }},
    h("div",{}, h("b",{},"카페에서 한 장면 연습하기"), h("span",{},"점원의 말을 듣고 영어로 주문해 봐요")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
  else if (!s.wordOnly) app.append(h("button",{class:"cta",onclick:()=>{ location.hash="#talk"; }},
    h("div",{}, h("b",{},"배운 표현으로 AI와 대화"), h("span",{},"말로 써 봐야 오래 남아요")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
  app.append(h("button",{class:"cta alt",onclick:()=>{ session=null; location.hash="#home"; route(); }}, h("div",{}, h("b",{},"홈으로")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
  app.append(h("button",{class:"ghost",type:"button","data-act":"share-card",style:"align-self:center",onclick:shareCard},"오늘 기록 카드 공유하기"));
}
