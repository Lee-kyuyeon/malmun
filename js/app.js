/* 재잘 · router, onboarding, settings, curriculum. Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
/* ---------- router ---------- */
let session = null, talk = null;
const inSession = () => !!(session && !session.done) || !!(talk && talk.active);
function route(){
  let name = (location.hash||"#home").slice(1);
  if (name === "words") { wordOnlyNext = true; history.replaceState(null, "", "#learn"); name = "learn"; }
  const quickCafe = name === "abroad-cafe";
  const cafeTalk = name === "talk-cafe";
  const v = quickCafe ? "abroad" : cafeTalk ? "talk" : VIEWS[name] ? name : "home";
  closeSheet(); setFocusMode(false); speaker = null; hush();
  const tab = TAB_OF[v] || v;
  document.querySelectorAll("nav.tabs a").forEach(a=>{ if(a.dataset.tab===tab) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
  const app = $("#app"); app.replaceChildren();
  if (!S.onboarded && v !== "science" && v !== "placement") { viewOnboarding(app); window.scrollTo(0,0); return; }
  if (quickCafe) startEpisode(EPISODES.find(e=>e.id==="cafe"), true);
  else if (cafeTalk) viewTalk(app, "카페·식당");
  else VIEWS[v](app);
  window.scrollTo(0,0); updateTabBadges(); updateAppBadge();
  if (v === "home" || v === "me" || v === "course") setTimeout(()=>{
    const current = (location.hash || "#home").slice(1);
    if (current === v && !inSession()) flushCelebration();
  }, 450);
}
window.addEventListener("hashchange", () => {
  stopDict(); session = null; if (talk) talk.active = false; if (location.hash !== "#talk") { recommendedTalkNext = null; stopLoadingLLM(); } route();
  if (location.hash !== "#learn" && !document.querySelector(".sheet")) {
    const heading = $("#app h1, #app h2");
    if (heading) { heading.setAttribute("tabindex","-1"); heading.focus({preventScroll:true}); }
  }
});
const MASCOT_NAME = "앵두";
const ringSvg = (pct, size=96, stroke=9, color="var(--mint)") => { const r = size/2 - stroke/2 - 1, C = 2*Math.PI*r;
  return `<svg viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--sunk)" stroke-width="${stroke}"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.max(0,Math.min(1,pct)))}"/></svg>`; };
function asker(box, text, mood="idle", size=60){
  const m = mascot(size, mood); speaker = m;
  box.append(h("div",{class:"asker"}, m, h("div",{class:"bubble"}, h("h2",{}, text))));
  box.mascot = m; return m;
}
function actionBar(...kids){ const bar = h("div",{class:"actionbar"}, h("div",{class:"in"}, ...kids)); $("#app").append(bar); return bar; }

/* ---------- ONBOARDING (goal → situations → sound & mic) ---------- */
function chooseStartLevel(onChosen){
  openSheet("시작 수준 고르기", inner => {
    inner.append(h("p",{class:"ctx"},"가까운 수준을 골라요. 설정에서 언제든 바꿀 수 있어요."),
      ...[["A1","입문 · 짧은 인사부터"],["A2","기초 · 익숙한 상황"],["B1","중급 · 일상 대화"],["B2","중상급 · 의견 나누기"],["C1","고급 · 복잡한 주제 대화"]].map(([level,label]) =>
        h("button",{class:"press",type:"button",onclick:()=>{ S.level=level; save(); closeSheet(); onChosen(); }},label)));
  });
}
function viewOnboarding(app){
  setFocusMode(true);
  let step = -1; const picked = new Set(S.settings.interests||[]); let goalPick = S.settings.goal || 50;
  const finishOb = (toPlacement) => { killDict(); S.onboarded = true; S.settings.goal = goalPick; S.settings.interests = [...picked]; save(); sfx("tap"); location.hash = toPlacement ? "#placement" : "#home"; route(); };
  const startConversation = () => {
    killDict();
    if (!LEVELS.includes(S.level)) S.level = "A1";
    S.onboarded = true; save(); sfx("tap");
    if (location.hash === "#learn") route(); else location.hash = "#learn";
  };
  const draw = () => {
    app.replaceChildren(); speaker = null;
    const skip = h("button",{class:"ghost",type:"button",onclick:()=>chooseStartLevel(()=>finishOb(false))},step === -1 ? "수준 고르기" : "건너뛰기");
    if (step === -1) {
      if (isStandalone()) app.append(h("button",{class:"ghost",type:"button","data-act":"import-start",style:"align-self:center",onclick:importBackup}, isIOS() ? "Safari에서 쓰던 기록 가져오기" : "기록 파일 가져오기"));
      app.append(h("div",{class:"top"},h("span",{}),skip));
      const m=mascot(110,"happy"); speaker=m;
      app.append(h("section",{class:"ob onboarding-welcome"},m,h("h1",{class:"title"},`안녕, 나는 ${MASCOT_NAME}야!`),
        h("p",{class:"muted"},"상대의 말을 듣고 내 말로 답하며 대화를 시작해요."),
        h("p",{class:"ctx"},(LEVELS.includes(S.level) ? `선택한 ${S.level} 수준으로 시작해요.` : "입문 수준의 대화부터 시작해요.")+" 수준과 학습 목표는 나중에 설정에서 바꿀 수 있어요."),
        h("p",{class:"ctx"},"음성은 브라우저의 인식 서비스를 거쳐 외부로 전송될 수 있어요. 직접 입력도 가능해요.")));
      actionBar(h("button",{class:"primary",type:"button",onclick:startConversation},"바로 대화 시작하기"),
        h("button",{class:"ghost",type:"button",onclick:()=>{step=0;draw();}},"먼저 맞춤 설정하기")).classList.add("onboarding-actions");
      return;
    }
    if (step === 0 && isStandalone()) app.append(h("button",{class:"ghost",type:"button","data-act":"import-start",style:"align-self:center;margin-bottom:8px",onclick:importBackup}, isIOS() ? "Safari에서 쓰던 기록 가져오기" : "기록 파일 가져오기"));
    app.append(h("div",{class:"top"}, h("div",{class:"ob"}, h("div",{class:"dots-step","aria-label":`${step+1}/3 단계`}, ...[0,1,2].map(i=>h("i",{class:i===step?"on":""})))), skip));
    const ob = h("section",{class:"ob onboarding-setup"}); app.append(ob);
    const next = h("button",{class:"primary"}, step < 2 ? "다음" : "실력 진단 시작하기");
    if (step === 0) {
      const m = mascot(120,"happy"); speaker = m;
      ob.append(m, h("h1",{class:"title"}, `안녕, 나는 ${MASCOT_NAME}야!`), h("p",{class:"muted"},"네 말을 따라 하며 영어 말문을 틔워 줄게. 하루에 얼마나 할까?"));
      const pick = h("div",{class:"pick",role:"radiogroup","aria-label":"하루 목표"});
      [[10,"가볍게","낮은 XP 목표"],[30,"꾸준히","보통 XP 목표"],[50,"제대로","기본 XP 목표 · 추천"],[100,"불태우기","높은 XP 목표"]].forEach(([g,t,d]) =>
        pick.append(h("button",{class:"press",type:"button",role:"radio","aria-pressed":String(g===goalPick),"aria-checked":String(g===goalPick),onclick:()=>{ goalPick=g; sfx("tap"); draw(); }}, h("span",{}, h("b",{}, t), " ", h("small",{}, d)), h("span",{class:"mono"}, g+" XP"))));
      ob.append(pick);
      const when = h("div",{class:"seg",role:"group","aria-label":"공부할 시간"}, ...Object.keys(STUDY_TIMES).filter(k=>k).map(k=>h("button",{type:"button","aria-pressed":String(S.settings.studyTime===k),onclick:()=>{ S.settings.studyTime = S.settings.studyTime===k ? "" : k; save(); sfx("tap"); draw(); }}, STUDY_TIMES[k])));
      ob.append(h("p",{class:"muted",style:"margin-top:6px"},"보통 언제 할래? 정한 시간에 앱을 열면 안내해 줄게. 앱 밖 알림은 없어요."), when);
    } else if (step === 1) {
      ob.append(mascot(96,"think"), h("h1",{class:"title"},"어떤 상황에서 영어가 필요해?"), h("p",{class:"muted"},"고른 상황의 표현부터 먼저 보여 줄게. 여러 개 골라도 돼."));
      const pick = h("div",{class:"pick"});
      [...new Set(DECK.map(c=>c.tag))].forEach(t => pick.append(h("button",{class:"press",type:"button","aria-pressed":String(picked.has(t)),onclick:()=>{ picked.has(t)?picked.delete(t):picked.add(t); sfx("tap"); draw(); }}, h("b",{}, t), h("small",{}, DECK.filter(c=>c.tag===t).length+"개 표현"))));
      ob.append(pick);
    } else {
      const m = mascot(110); speaker = m;
      ob.append(m, h("h1",{class:"title"},"소리랑 마이크를 확인해 볼까?"), h("p",{class:"muted"},"내가 먼저 말해 볼게. 들리면 따라 해 봐!"),h("p",{class:"ctx"},"음성 입력은 브라우저의 인식 서비스를 사용해요. 제공자에 따라 음성이 외부로 전송될 수 있으며, 직접 입력할 수도 있어요."));
      const hear = h("button",{class:"speak",type:"button",html:ICON.spk+"<span>소리 듣기</span>"}); hear.onclick = () => say("Hi! Nice to meet you.", 1, hear, m);
      ob.append(h("div",{class:"row",style:"justify-content:center"}, hear));
      if (caps.dict) {
        const ta = h("textarea",{id:"ob-mic",rows:"1",placeholder:"마이크를 누르고 'Nice to meet you'","data-ph":"마이크를 누르고 'Nice to meet you'","aria-label":"마이크 테스트"});
        ta._onSpoken = () => { if (ta.value.trim()) { setMood(m,"happy"); sfx("ding"); toast("잘 들려! 준비 끝"); } };
        ta._onStall = () => { hint.textContent = "괜찮아요. 마이크가 안 돼도 타이핑으로 다 할 수 있어요. 아래 버튼으로 넘어가요."; };
        const hint = h("p",{class:"ctx"}, "마이크 확인은 선택이에요. 안 되면 그냥 아래 버튼을 눌러요.");
        ob.append(h("div",{class:"answer",style:"width:100%"}, micFor(ta), ta), hint);
      } else ob.append(h("p",{class:"ctx"},"이 브라우저는 음성 입력을 지원하지 않아 타이핑으로 진행해요. Android Chrome에서는 말로 답할 수 있어요."));
    }
    next.onclick = () => { sfx("tap"); if (step < 2) { step++; draw(); } else finishOb(true); };
    actionBar(next).classList.add("onboarding-actions");
  };
  draw();
}

function downloadStudyReminder(){
  const hour = {morning:8, lunch:12, commute:18, night:21}[S.settings.studyTime];
  if (hour == null) { toast("먼저 공부할 시간을 골라 주세요."); return; }
  const date = new Date(); date.setHours(hour,0,0,0);
  if (date <= new Date()) date.setDate(date.getDate()+1);
  const stamp = d => d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"T"+String(d.getHours()).padStart(2,"0")+"0000";
  const end = new Date(date.getTime()+5*60000);
  const created = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const contents = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Jaejal//Study Reminder//KO","BEGIN:VEVENT",
    "UID:jaejal-study-"+Date.now()+"@local","DTSTAMP:"+created,"DTSTART:"+stamp(date),"DTEND:"+stamp(end),
    "RRULE:FREQ=DAILY","SUMMARY:재잘 영어 학습","DESCRIPTION:오늘의 표현을 복습해요.",
    "BEGIN:VALARM","TRIGGER:-PT5M","ACTION:DISPLAY","DESCRIPTION:재잘 영어 학습","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n");
  const url = URL.createObjectURL(new Blob([contents],{type:"text/calendar;charset=utf-8"}));
  const link = h("a",{href:url,download:"jaejal-study.ics"}); document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  toast("일정 파일을 열어 캘린더에 추가해 주세요.");
}

/* ---------- SETTINGS (bottom sheet) ---------- */
function openSettings(){
  openSheet("설정", inner => {
    inner.classList.add("settings-panel");
    const set = (k, v) => { S.settings[k] = v; save(); sfx("tap"); };
    const seg = (label, sub, opts, key, fmt) => { const box = h("div",{class:"seg",role:"group","aria-label":label});
      const draw = () => box.replaceChildren(...opts.map(o => h("button",{type:"button","aria-pressed":String(S.settings[key]===o),onclick:()=>{ set(key,o); draw(); if (key==="rate") say("Nice to meet you.",1); }}, fmt(o))));
      draw(); return h("div",{style:"display:flex;flex-direction:column;gap:8px"}, h("div",{class:"lab"}, h("b",{}, label), sub ? h("small",{class:"ctx"}, sub) : ""), box); };
    const sw = (key, label, sub) => { const id = "set-"+key; const cb = h("input",{type:"checkbox",class:"switch",id,role:"switch"}); cb.checked = !!S.settings[key]; cb.onchange = () => set(key, cb.checked);
      return h("label",{class:"setrow",for:id}, h("span",{class:"lab"}, h("b",{}, label), sub ? h("small",{}, sub) : ""), cb); };
    const learning = h("section",{class:"settings-group","aria-label":"학습 설정"}, h("h3",{class:"settings-heading"},"학습 설정"));
    const audio = h("section",{class:"settings-group","aria-label":"소리와 입력"}, h("h3",{class:"settings-heading"},"소리와 입력"));
    const storage = h("section",{class:"settings-group","aria-label":"기록과 저장"}, h("h3",{class:"settings-heading"},"기록과 저장"));
    inner.append(learning, audio, storage);
    learning.append(h("div",{class:"lab"}, h("b",{},"시작 수준"), h("small",{class:"ctx"},"해당 수준의 코스부터 시작해요")),
      h("div",{class:"seg",role:"group","aria-label":"시작 수준"}, ...LEVELS.map(level =>
        h("button",{type:"button","aria-pressed":String(myLevel()===level),onclick:()=>{ S.level=level; save(); closeSheet(); route(); }},level))));
    learning.append(seg("하루 목표", "XP 목표이며 일부 기존 연습의 분량에도 반영돼요. 기본 대화 완료와는 별도예요.", [10,30,50,100], "goal", o=>o+" XP"));
    learning.append(seg("보통 언제 공부할래?", "그 시간에 앱을 열면 앵두가 알려 줘요 (앱 밖 알림은 없어요)", Object.keys(STUDY_TIMES), "studyTime", o=>STUDY_TIMES[o]));
    learning.append(h("button",{class:"ghost",type:"button",onclick:downloadStudyReminder},"매일 공부할 캘린더 일정 파일 받기"));
    learning.append(seg("하루 새 단어", "단어 코스에서 하루에 만나는 새 단어 수", [5,10,15], "wordsPerDay", o=>o+"개"));
    audio.append(sw("sound","효과음","정답·오답·축하 소리"));
    if (navigator.vibrate) audio.append(sw("haptic","진동","정답·오답 때 짧게 떨림"));
    if (caps.dict) audio.append(sw("handsfree","핸즈프리 대화","AI가 말을 마치면 자동으로 듣기 시작 (일부 기기에선 동작하지 않아요)"));
    audio.append(sw("showKo","번역 먼저 보기","AI 대화에서 한국어 번역을 펼쳐 둬요"));
    audio.append(seg("원어민 말하기 속도", "", [0.8,1,1.2], "rate", o=>o===1?"보통":o<1?"천천히":"빠르게"));
    if (hasClips() && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
      const dl = h("button",{class:"ghost",type:"button","data-act":"save-audio"}, S.audioSaved ? "다시 받기" : `받기 (약 ${typeof AUDIO_MB !== "undefined" ? AUDIO_MB : "?"}MB)`);
      dl.onclick = async () => { dl.disabled = true; const r = await saveClipsOffline((n, t) => { dl.textContent = `받는 중 ${Math.round(n/t*100)}%`; });
        S.audioSaved = !r.fail; save(); dl.disabled = false; dl.textContent = r.fail ? `${r.fail}개 실패 · 다시 받기` : "저장 완료"; toast(r.fail ? "인터넷 연결을 확인하고 다시 받아 주세요" : "원어민 음성을 이 기기에 저장했어요"); };
      storage.append(h("div",{class:"setrow"}, h("span",{class:"lab"}, h("b",{},"원어민 음성 오프라인 저장"), h("small",{}, "들은 음성은 자동으로 저장돼요. 비행기 모드에서도 다 들으려면 한 번에 받아 두세요 (와이파이 추천)")), dl)); }
    const exp = h("button",{class:"ghost",type:"button",onclick:exportBackup},"기록 내보내기");
    const imp = h("button",{class:"ghost",type:"button",onclick:importBackup},"기록 가져오기");
    storage.append(h("div",{style:"display:flex;flex-direction:column;gap:8px"}, h("div",{class:"lab"}, h("b",{},"학습 기록 백업"), h("small",{class:"ctx"}, (isIOS() ? "Safari와 홈 화면 앱의 기록은 따로 저장돼요. 파일로 옮길 수 있어요. " : "기록은 이 기기에 저장돼요. 파일로 옮길 수 있어요. ")+"백업 파일은 암호화되지 않으므로 보관과 공유에 주의해 주세요.")), h("div",{class:"row"}, exp, imp)));
    if ("setAppBadge" in navigator) { const cb = h("input",{type:"checkbox",class:"switch",id:"set-badge",role:"switch"}); cb.checked = !!S.settings.badge;
      cb.onchange = async () => { if (cb.checked && "Notification" in window && Notification.permission === "default") { try { await Notification.requestPermission(); } catch(e) {} }
        S.settings.badge = cb.checked; save(); updateAppBadge(); sfx("tap"); };
      storage.append(h("label",{class:"setrow",for:"set-badge"}, h("span",{class:"lab"}, h("b",{},"아이콘에 복습 수 표시"), h("small",{}, isIOS() ? "홈 화면 앱 아이콘에 숫자가 떠요 (알림 권한 필요, 알림은 보내지 않아요)" : "홈 화면 앱 아이콘에 오늘 복습할 개수를 표시해요")), cb)); }
  });
}

/* ---------- CURRICULUM: units = (CEFR level × situation), ordered A1→B2, interests first within a level ---------- */
const LEVELS = ["A1","A2","B1","B2","C1"];
const LEVEL_KO = {A1:"기초", A2:"초급", B1:"중급", B2:"중상급", C1:"고급"};
const LEVEL_CAN = {A1:"인사하고 간단히 주문하기", A2:"익숙한 상황에서 짧게 대화하기", B1:"여행·일상 대화를 대부분 해내기", B2:"회의·의견 조율까지 자연스럽게", C1:"복잡한 주제도 뉘앙스까지 유연하게"};
const UNIT_PURPOSE = {"카페·식당":"음식을 주문하고 식당에서 필요한 말을 해요", "스몰토크":"가벼운 대화를 시작하고 이어 가요", "여행":"여행 중 필요한 정보를 묻고 답해요", "직장·면접":"일과 면접에서 생각을 전달해요", "감정·의견":"기분과 생각을 표현해요", "쇼핑":"물건을 고르고 구매할 때 필요한 말을 해요", "전화·약속":"연락하고 약속을 정할 때 쓰는 말을 익혀요", "병원·약국":"몸 상태를 설명하고 도움을 요청해요", "집·생활":"집과 일상생활에 필요한 말을 익혀요", "학교·공부":"수업과 공부에 관한 이야기를 해요", "취미·여가":"좋아하는 활동과 여가를 이야기해요", "온라인·SNS":"온라인에서 소통할 때 쓰는 말을 익혀요"};
function unitPurpose(tag){ return UNIT_PURPOSE[tag] || "이 상황에서 쓰는 영어 표현을 익혀요"; }
/* without a placement test, start at B1: the app is aimed at university students, for whom A1-A2 is too easy */
const DEFAULT_LEVEL = "B1";
const myLevel = () => LEVELS.includes(S.level) ? S.level : DEFAULT_LEVEL;
/* difficulty of one chunk: its length plus how rare its rarest content word is (frequency bands 1–3) */
const DIFF = new Map();
function chunkDifficulty(c){
  if (DIFF.has(c.id)) return DIFF.get(c.id);
  const t = toks(c.en); let band = 1; t.forEach(w => { const e = lookupTok(w); if (e && e.band > band) band = e.band; });
  const d = t.length + 1.5 * (band - 1); DIFF.set(c.id, d); return d;
}
/* a unit's role-play: the same situation at the same level, else the nearest level of that situation */
function scenFor(tag, L){
  const li = LEVELS.indexOf(L);
  return SCENARIOS.filter(x => x.tag === tag).sort((a,b) => Math.abs(LEVELS.indexOf(a.lvl)-li) - Math.abs(LEVELS.indexOf(b.lvl)-li) || LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl))[0] || null;
}
/* the deck never changes while the app runs, so each unit's ordered card list is built once:
   inside a unit, easiest first, so each new chunk builds on the last */
let UNIT_CARDS = null;
function unitCards(L, t){
  if (!UNIT_CARDS) { UNIT_CARDS = new Map(); const groups = new Map();
    DECK.forEach((c,i) => { const k = c.lvl+"|"+c.tag; if (!groups.has(k)) groups.set(k, []); groups.get(k).push([c,i]); });
    groups.forEach((list,k) => UNIT_CARDS.set(k, list.sort((a,b)=>chunkDifficulty(a[0])-chunkDifficulty(b[0]) || a[1]-b[1]).map(([c])=>c.id))); }
  return UNIT_CARDS.get(L+"|"+t) || [];
}
function buildCurriculum(){
  const like = S.settings.interests || [];
  const tags = [...new Set(DECK.map(c=>c.tag))].sort((a,b)=> (like.includes(b)-like.includes(a)));
  const units = [];
  LEVELS.forEach(L => tags.forEach(t => {
    const cards = unitCards(L, t);
    if (!cards.length) return;
    const scen = scenFor(t, L);
    const done = cards.filter(id=>mastery(id)>=2).length;
    const id=L+"·"+t, expressionComplete=done/cards.length >= .8;
    const hasTask=!!sceneForUnit(id), oldCompletedTask=!!(S.scenePractice && S.scenePractice[id]);
    const storyProgress=typeof getUnifiedUnitProgress==='function' ? getUnifiedUnitProgress(id) : null;
    const completedTask=oldCompletedTask || !!storyProgress?.completed;
    const legacy=!!(S.legacyCompletedUnits && S.legacyCompletedUnits[id]);
    units.push({id, lvl:L, tag:t, cards, scen, done, total:cards.length, expressionComplete, hasTask, completedTask, legacy,
      complete:legacy || (expressionComplete && (!hasTask || oldCompletedTask)) || !!storyProgress?.completed}); }));
  const startIdx = Math.max(0, units.findIndex(u=>u.lvl===myLevel()));
  let cur = units.findIndex((u,i)=>i>=startIdx && !u.complete); if (cur < 0) cur = units.length-1;
  units.forEach((u,i)=>{ u.status = u.complete ? "done" : i===cur ? "now" : i<startIdx ? "skipped" : i<cur ? "open" : "next"; });
  return {units, cur, startIdx};
}
function currentUnit(){ const c = buildCurriculum(); return c.units[c.cur]; }
