/* 재잘 · placement, course, me, deck, science. Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
/* ---------- PLACEMENT: optional self-assessment and provisional listening-based starting point ---------- */
const PLACE_ITEMS = 10;
/* placement core, kept pure so it can be tested with simulated learners (tests/curriculum.js) */
function placementPool(L, used){
  /* typical items of a level: the middle half by difficulty, so A1 is not just "Hello?" and B2 not just the longest */
  const all = DECK.filter(c=>c.lvl===L).sort((a,b)=>chunkDifficulty(a)-chunkDifficulty(b));
  const mid = all.slice(Math.floor(all.length*.25), Math.ceil(all.length*.75));
  const free = mid.filter(c=>!used.has(c.id)); return free.length ? free : all.filter(c=>!used.has(c.id));
}
function placementPick(theta, used){
  const want = Math.max(0, Math.min(LEVELS.length-1, Math.round(theta)));
  for (const d of [0,1,-1,2,-2,3,-3]) { const L = LEVELS[want+d]; if (!L) continue;
    const pool = placementPool(L, used); if (pool.length) return pool[Math.random()*pool.length|0]; }
  return null;
}
/* the first item moves a whole level so strong learners reach their level within 10 items, then the steps shrink */
function placementUpdate(theta, i, ok){ const step = i === 0 ? 1 : i < 4 ? .5 : .25; return Math.max(0, Math.min(LEVELS.length-1, theta + (ok ? step : -step))); }
/* Two listening items at a level are a minimum for this tentative suggestion;
   typed/recognised open answers and speaking rate are not proficiency evidence. */
function placementLevel(theta, results, speak, selfLevel){
  const evidence=(results||[]).filter(x=>x && (x.type==='listen' || x.type==null) && typeof x.ok==='boolean');
  let best=-1;
  LEVELS.forEach((L,i)=>{const rows=evidence.filter(x=>x.lvl===L);if(rows.length>=2 && rows.filter(x=>x.ok).length/rows.length>=.6)best=i;});
  if(best>=0)return LEVELS[best];
  return LEVELS.includes(selfLevel)?selfLevel:LEVELS[Math.max(0,Math.min(LEVELS.length-1,Math.floor(Number.isFinite(theta)?theta:0)))];
}
function viewPlacement(app){
  setFocusMode(true);
  const P = {theta:0, selfLevel:null, i:0, used:new Set(), results:[], wpm:null, words:0, stage:"self"};
  const total = 1 + PLACE_ITEMS + (caps.dict ? 1 : 0);
  const leave = () => {
    if (LEVELS.includes(S.level)) { location.hash = "#home"; return; }
    chooseStartLevel(()=>{ location.hash = "#home"; });
  };
  const bar = (n) => h("div",{class:"topbar"},
    h("button",{class:"x","aria-label":"진단 그만하기",onclick:leave},"×"),
    h("div",{class:"prog",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(total),"aria-valuenow":String(n)}, h("i",{style:`width:${Math.max(4, n/total*100)}%`})),
    h("button",{class:"ghost",type:"button",onclick:leave},"나중에"));
  const clear = (n) => { app.replaceChildren(bar(n)); stopDict(); const box = h("section",{class:"task"}); app.append(box); return box; };

  function self(){
    const box = clear(0);
    asker(box, "영어로 어느 정도 말할 수 있어?");
    box.append(h("p",{class:"ctx"},"가장 가까운 걸 골라 줘. 그다음 짧은 문제로 확인할게."));
    const pick = h("div",{class:"pick"});
    LEVELS.forEach((L,i) => pick.append(h("button",{class:"press",type:"button",onclick:()=>{ P.theta = i; P.selfLevel=L; sfx("tap"); item(); }}, h("span",{}, h("b",{}, LEVEL_CAN[L])), h("small",{}, L))));
    pick.append(h("button",{class:"press",type:"button",onclick:()=>{ P.theta = 0; P.selfLevel='A1'; sfx("tap"); item(); }}, h("span",{}, h("b",{},"잘 모르겠어")), h("small",{},"쉬운 것부터")));
    box.append(pick);
  }
  const pickCard = () => placementPick(P.theta, P.used);
  function answer(card, type, ok){
    P.results.push({id:card.id, lvl:card.lvl, type, ok:typeof ok==='boolean'?ok:null});
    if(type==='listen' && typeof ok==='boolean')P.theta = placementUpdate(P.theta, P.i, ok);
    sfx(ok===true ? "ding" : "tap"); P.i++;
    setTimeout(()=>{ if (location.hash === "#placement") item(); }, 380);
  }
  function item(){
    if (P.i >= PLACE_ITEMS) return caps.dict ? speak() : result();
    const card = pickCard(); if (!card) return result(); P.used.add(card.id);
    const box = clear(1 + P.i); const type = P.i % 2 === 0 ? "listen" : "recall"; let heard=false;
    const dunno = h("button",{class:"ghost",type:"button"},"잘 모르겠어"); dunno.onclick = () => { dunno.disabled = true; answer(card, type, type==='listen' && heard ? false : null); };
    if (type === "listen") {
      const m = asker(box, "들리는 말, 무슨 뜻일까?");
      const playStatus=h("p",{class:"ctx",role:"status"},"소리를 듣고 뜻을 골라요.");
      const play = h("button",{class:"speak jumbo",type:"button","aria-pressed":"false","aria-label":"다시 듣기",html:ICON.spk+"<span>다시 듣기</span>"}); play.onclick = async () => {
        let played=false;try { played=!!(await say(card.en, 1, play, m)); } catch (_) {}
        if(!box.isConnected)return;heard=played || heard;
        playStatus.textContent=heard?"소리를 듣고 뜻을 골라요.":"소리를 재생하지 못했어요. 다시 듣거나 건너뛰어도 수준 판단에 반영하지 않아요.";
      };
      box.append(h("div",{class:"row",style:"justify-content:center"}, play),playStatus);
      const others = shuffle(DECK.filter(c=>c.id!==card.id && c.lvl===card.lvl)).slice(0,3);
      const wrap = h("div",{class:"opts"});
      shuffle([card, ...others]).forEach(o => wrap.append(h("button",{class:"opt","data-id":o.id,onclick:(e)=>{ wrap.querySelectorAll("button").forEach(b=>b.disabled=true); e.currentTarget.style.borderColor="var(--sky)"; answer(card, type, heard ? o.id===card.id : null); }}, o.ko)));
      box.append(wrap, h("div",{class:"row"}, dunno));
      setTimeout(()=>{ if (document.contains(play)) play.click(); }, 300);
    } else {
      asker(box, "영어로 말해 볼래?");
      box.append(h("p",{class:"ctx"},"자유롭게 떠올려 보세요. 인식 오류와 다양한 답을 고려해 이 답은 수준 추천에 반영하지 않아요."));
      box.append(h("p",{class:"prompt-ko"}, card.ko), h("div",{class:"row"}, dunno));
      answerBox(box, caps.dict ? "또는 여기에 입력" : "영어로 입력하세요", () => answer(card, type, null));
    }
  }
  function speak(){
    const box = clear(1 + PLACE_ITEMS);
    asker(box, "마지막! 영어로 30초 자기소개해 줘", "happy");
    box.append(h("div",{class:"row"}, ...["이름","하는 일","취미","영어 공부하는 이유"].map(t=>h("span",{class:"chip"}, t))),
      h("p",{class:"ctx"},"틀려도 괜찮아. 말이 끊기면 마이크를 다시 눌러서 이어 말해 줘."));
    const ta = h("textarea",{id:"intro",rows:"4",placeholder:"마이크를 누르고 말하기","data-ph":"마이크를 누르고 말하기","aria-label":"자기소개"});
    ta.addEventListener("input",e=>{if(e.isTrusted && ta.dataset.voiceInput==="1")ta.dataset.voiceEdited="1";});
    box.append(h("div",{class:"answer"}, micFor(ta), ta));
    const done = h("button",{class:"primary"},"다 말했어");
    const skip = h("button",{class:"ghost",type:"button",onclick:()=>result()},"건너뛰기");
    done.onclick = async () => { await stopDict();
      const words = toks(ta.value).length, ms = Number(ta.dataset.speechMs||0);
      P.words = words; P.wpm = ta.dataset.voiceEdited!=="1" && ms >= 3000 && words ? Math.round(words/(ms/60000)) : null;
      /* Speaking rate is shown only as an optional reference, never used to suggest a level. */
      P.speak = null;
      result(); };
    actionBar(done, skip);
  }
  function result(){
    setFocusMode(false); app.replaceChildren(); stopDict();
    const rec = placementLevel(P.theta, P.results, P.speak, P.selfLevel);
    const listening = P.results.filter(x=>x.type==='listen' && typeof x.ok==='boolean');
    const listen = listening.length ? listening.filter(x=>x.ok).length/listening.length : null;
    const recallCount=P.results.filter(x=>x.type==='recall').length;
    let chosen = rec;
    const m = mascot(110,"happy"); speaker = m; confetti(); sfx("fanfare");
    app.append(h("section",{class:"celebrate"}, m, h("p",{class:"eyebrow"},"시작 수준 살펴보기"), h("h1",{class:"title"}, "추천 시작 레벨"), h("span",{class:"lvl-badge",style:"font-size:28px"}, `${rec} ${LEVEL_KO[rec]}`), h("p",{class:"muted"}, "이 수준의 목표: "+LEVEL_CAN[rec]+". 잠정적인 시작점이며 공인된 말하기 능력 판정은 아니에요. 아래에서 직접 바꿀 수 있어요.")));
    const hb = (lab, pct, val) => h("div",{class:"hbar"}, h("span",{}, lab), h("span",{class:"t"}, h("i",{style:`width:${Math.round(pct*100)}%`})), h("span",{class:"v"}, val));
    app.append(h("section",{class:"card-s"}, h("h2",{class:"sec-h"},"참여한 문제"), listen===null ? h("p",{class:"ctx"},"재생을 확인한 듣기 문제가 없어 듣기 결과를 판단하지 않았어요.") : hb("듣기", listen, Math.round(listen*100)+"%"),
      h("p",{class:"ctx"},`표현을 떠올린 문항 · ${recallCount}회 · 답변의 정확성은 판단하지 않았어요.`),
      h("p",{class:"ctx"}, P.wpm ? `말하기 속도 참고 · 약 ${P.wpm} WPM` : "말하기 속도 참고 · 기록 없음"),
      h("p",{class:"ctx"}, "듣기 문항은 소리 재생을 확인한 경우만 포함해요. 말하기 속도는 유창성 점수가 아니며 수준 추천에 반영하지 않아요.")));
    const seg = h("div",{class:"seg",role:"group","aria-label":"시작 레벨 고르기"});
    const preview = h("div",{style:"display:flex;flex-direction:column;gap:8px"});
    const draw = () => {
      seg.replaceChildren(...LEVELS.map(L=>h("button",{type:"button","aria-pressed":String(L===chosen),onclick:()=>{ chosen = L; sfx("tap"); draw(); }}, L + (L===rec ? " · 추천" : ""))));
      const keep = S.level; S.level = chosen; const {units, startIdx} = buildCurriculum(); S.level = keep;
      preview.replaceChildren(...units.slice(startIdx, startIdx+3).map((u,i)=>h("div",{class:"pu press "+(i===0?"now":"next")}, h("span",{class:"st"}, String(i+1)), h("span",{style:"min-width:0"}, h("div",{class:"tg"}, `${u.lvl} · ${u.tag}`), h("div",{class:"sb"}, `표현 ${u.total}개`+(u.scen?` · 미션: ${u.scen.t}${u.scen.lvl!==u.lvl?` (${u.scen.lvl})`:""}`:""))), "")));
    };
    draw();
    app.append(h("section",{class:"card-s"}, h("h2",{class:"sec-h"},"내 코스 미리보기"), h("p",{class:"ctx"},"너무 쉽거나 어려우면 시작 레벨을 바꿔도 돼."), seg, preview));
    const go = h("button",{class:"cta",onclick:()=>{
      S.level = chosen; S.placement = {date:dayKey(), theta:+P.theta.toFixed(2), level:rec, listen:listen===null?null:+listen.toFixed(2), speak:null, wpm:P.wpm};
      save(); sfx("tap"); location.hash = "#course"; }},
      h("div",{}, h("b",{},"이 레벨로 코스 시작"), h("span",{},"선택한 수준은 나중에 바꿀 수 있어요")), h("span",{class:"arrow","aria-hidden":"true"},"→"));
    app.append(go);
  }
  self();
}

/* ---------- COURSE: the learning path ---------- */
function viewExplore(app){
  const page = h("div",{class:"section-page section-explore"}); app.append(page); app = page;
  app.append(h("h1",{class:"title"},"학습 둘러보기"),
    h("p",{class:"muted"},"이야기 속 대화를 듣고, 직접 답하며 표현을 익혀요."));
  const links = [
    ["course","이야기 단원","상황을 듣고 답하며 단원을 이어가요", "#course"],
    ["talk","AI 대화 · 선택","AI를 준비해 선택한 주제로 더 대화해요", "#talk"],
    ["words","저장한 단어와 시험 목표","단어와 학습 목표를 관리해요", "#deck"]
  ];
  const resources=h("ul",{class:"explore-resources","aria-label":"학습 자료"});
  links.forEach(([id,title,description,url]) => resources.append(h("li",{},h("a",{class:"explore-resource",href:url,"data-explore":id,onclick:()=>{ if (id==="words") deckMode="words"; }},
    h("span",{}, h("b",{},title), h("small",{class:"ctx"},description)), h("span",{class:"resource-arrow","aria-hidden":"true"},"→")))));
  app.append(resources, h("a",{class:"ghost explore-start",href:"#learn","data-explore":"integrated"},"추천 단원 시작하기"));
}
function viewCourse(app){
  const page = h("div",{class:"section-page section-course"}); app.append(page); app = page;
  const curriculum = buildCurriculum(), {units} = curriculum, recommended = conversationNextUnit(curriculum) || nextRotationUnit(curriculum);
  const head = h("div",{class:"top"}, h("div",{}, h("p",{class:"eyebrow"},"내 코스"), h("h1",{class:"title"},"이야기 단원")), h("span",{class:"lvl-badge"}, myLevel()));
  app.append(head);
  app.append(h("p",{class:"muted"}, S.placement ? `선택한 ${myLevel()} ${LEVEL_KO[myLevel()]}부터 시작해요. 아래 단원도 언제든 복습할 수 있어요.` : `선택한 ${myLevel()} ${LEVEL_KO[myLevel()]}부터 시작해요. 실력 진단으로 시작 수준을 추천받을 수도 있어요.`),
    h("div",{class:"row"}, h("button",{class:"ghost",type:"button",onclick:()=>{ location.hash="#placement"; }}, S.placement ? "실력 다시 진단" : "실력 진단하기")));
  const cu = recommended, ready = speakReady(cu);
  const extraSpeak = h("button",{class:"cta alt","data-open":"speak",type:"button",onclick:()=>{ speakUnitNext = cu.id; location.hash = "#speak"; }},
    h("div",{}, h("b",{},"30초 말하기 · 선택"), h("span",{}, ready ? `${cu.lvl} · ${cu.tag} 주제로 길게 답해 보기` : "이 단원의 대화를 먼저 마치면 열려요")), h("span",{class:"arrow","aria-hidden":"true"},"→"));
  const progressFor=u=>typeof getUnifiedUnitProgress==='function' ? getUnifiedUnitProgress(u.id) : {completed:false,completedSteps:0,totalSteps:0,legacyPracticed:!!u.completedTask,legacyCompleted:!!u.complete};
  LEVELS.forEach(L => {
    const us = units.filter(u=>u.lvl===L); if (!us.length) return;
    /* Old card and episode records remain historical evidence and are not
       silently converted to completion of the new story journey. */
    const complete = us.every(u=>progressFor(u).completed);
    const skipped = us.every(u=>u.status==='skipped') && !us.some(u=>u.id===recommended.id);
    const settled = complete || skipped;
    const head = h("div",{class:"lvl-h"}, h("b",{}, `${L} ${LEVEL_KO[L]}`), h("span",{}, settled ? `${complete?"이야기 학습 마침":"선택한 수준보다 앞선 단원"} · 눌러서 펼치기` : LEVEL_CAN[L]));
    const sec = settled ? h("details",{class:"lvl-sec folded"}, h("summary",{}, head)) : h("section",{class:"lvl-sec"}, head);
    us.forEach((u,i) => {
      const progress=progressFor(u), count=progress.totalSteps>0 ? `장면 참여 ${progress.completedSteps}/${progress.totalSteps}` : '시작 전';
      const label=progress.completed ? '이야기 학습 마침' : progress.completedSteps>0 ? '진행 중' : u.id===recommended.id ? '다음 추천' : '시작 전';
      const prior=progress.legacyPracticed || progress.legacyCompleted || u.done>0 ? '이전 학습 기록 있음' : '';
      const state=progress.completed?'done':u.id===recommended.id?'now':progress.completedSteps>0?'open':'next';
      const task=conversationFor(u.id) || sceneForUnit(u.id), story=typeof unifiedCurriculumPlan==='function' ? unifiedCurriculumPlan(u.id) : null;
      const purpose=(story||{}).storyGoal || (task||{}).goal || unitPurpose(u.tag);
      const btn = h("button",{class:"pu press "+state,type:"button","aria-label":`${u.lvl} ${u.tag} 단원, ${purpose}, ${label}, ${count}${prior?', '+prior:''}`,onclick:()=>{ const go=()=>{ S.focusUnit = u.id; save(); sfx("tap"); location.hash="#learn"; };
        if (conversationFor(u.id)) { go(); return; }
        const unseen=u.cards.some(id=>!S.cards[id]), left=NEW_PER_DAY-(S.newDay===dayKey()?S.newCount:0);
        if (!unseen || left<=0) { openSheet("이번 단원 학습",inner=>inner.append(h("p",{class:"ctx"},!unseen ? "이 단원의 새 표현을 모두 만났어요. 복습과 상황 연습을 진행해요." : "오늘 새 표현 분량을 채웠어요. 이번에는 복습을 진행해요."),h("button",{class:"primary",type:"button",onclick:()=>{closeSheet();go();}},"계속하기"),h("button",{class:"ghost",type:"button",onclick:closeSheet},"다른 단원 보기"))); return; } go(); }},
        h("span",{class:"st"}, state==="now" ? mascot(36) : state==="done" ? "✓" : String(i+1)),
        h("span",{style:"min-width:0"}, h("div",{class:"tg"}, u.tag), h("div",{class:"unit-purpose"},purpose), h("div",{class:"sb"}, `${label} · ${count}`+(prior ? ` · ${prior}` : "")), h("div",{class:"bar"}, h("i",{style:`width:${progress.totalSteps ? Math.round(progress.completedSteps/progress.totalSteps*100) : 0}%`}))),
        h("span",{class:"mono muted","aria-hidden":"true"},"→"));
      sec.append(btn);
    });
    app.append(sec);
    if(L===myLevel())app.append(extraSpeak);
  });
  setTimeout(() => { const now = app.querySelector(".pu.now"); if (now && now.getBoundingClientRect().top > innerHeight * .6) now.scrollIntoView({block:"center", behavior: reduced() ? "auto" : "smooth"}); }, 60);
}

/* ---------- ME: level, diagnosis, stats, settings, why it works ---------- */
function viewMe(app){
  const page = h("div",{class:"section-page section-me"}); app.append(page); app = page;
  const m = mascot(76); speaker = m;
  app.append(h("h1",{class:"title"},"나"), h("section",{class:"greet"}, m, h("div",{class:"bubble"}, h("b",{}, `지금 레벨 ${myLevel()} · ${LEVEL_KO[myLevel()]}`), "지금 목표는 '"+LEVEL_CAN[myLevel()]+"'야. 같이 해 보자!")));
  const group = (label, description) => h("details",{class:"card-s profile-group",style:"padding:8px 14px"},
    h("summary",{class:"sec-h",style:"min-height:44px;padding-block:8px;cursor:pointer"},label), h("p",{class:"ctx"},description));
  const levelGroup=group("수준과 진단", "추정 어휘 수준과 시작 레벨을 확인해요.");
  const historyGroup=group("학습 기록", "대화와 학습에 참여한 기록을 살펴봐요.");
  const rewardGroup=group("앵두와 보상", "앵두 꾸미기, 배지와 체리를 확인해요.");
  const deviceGroup=group("기기 상태와 안내", "음성·AI 준비 상태와 앱 안내를 확인해요.");
  const previousEarCount=Number(S.ear && S.ear.clean);
  if(Number.isFinite(previousEarCount) && previousEarCount>0)historyGroup.append(h("section",{class:"card-s",id:"legacy-ear-history"},
    h("h2",{class:"sec-h"},"이전 듣기 퀴즈 기록"), h("p",{class:"ctx"},`${Math.floor(previousEarCount)}/10 · 이전 방식의 기록`),
    h("p",{class:"ctx"},"새 이야기 학습 참여와 별도로 보관한 기록이에요.")));
  levelGroup.append(gradeCard());
  const P = S.placement;
  const diag = h("section",{class:"card-s"}, h("h2",{class:"sec-h"},"실력 진단"));
  if (P) {
    const bar = (lab, pct, val) => h("div",{class:"hbar"}, h("span",{}, lab), h("span",{class:"t"}, h("i",{style:`width:${Math.round(Math.max(0,Math.min(1,pct))*100)}%`})), h("span",{class:"v"}, val));
    diag.append(h("p",{class:"ctx"}, `${P.date} 진단 · 추천 ${P.level} · 선택 ${myLevel()}`),
      Number.isFinite(P.listen) ? bar("듣기", P.listen, Math.round(P.listen*100)+"%") : h("p",{class:"ctx"},"듣기 결과 · 기록 없음"),
      Number.isFinite(P.speak) ? bar("이전 표현 문제", P.speak, Math.round(P.speak*100)+"%") : h("p",{class:"ctx"},"표현 답변은 수준을 판정하지 않았어요."),
      h("p",{class:"ctx"}, P.wpm ? `말하기 속도 참고 · 약 ${P.wpm} WPM · 유창성 점수 아님` : "말하기 속도 참고 · 기록 없음"));
  } else diag.append(h("p",{class:"muted"},"아직 진단 전이에요. 3~4분이면 내 레벨과 맞춤 코스가 나와요."));
  diag.append(h("button",{class:"primary",onclick:()=>{ location.hash="#placement"; }}, P ? "다시 진단하기" : "진단 시작"));
  levelGroup.append(diag);
  /* 앵두 꾸미기, badges, streak calendar */
  const dress = h("button",{class:"cta alt",type:"button","data-open":"shop",onclick:openShop}, h("div",{style:"display:flex;align-items:center;gap:12px"}, mascot(56,"happy"), h("div",{}, h("b",{},"앵두 꾸미기"), h("span",{html:`${CHERRY} 체리 ${S.cherries||0}개 · 옷 ${S.owned.length}/${ACC.filter(a=>!a.badge).length} · 보호권 ${S.freezes||0}개`}))), h("span",{class:"arrow","aria-hidden":"true"},"→"));
  rewardGroup.append(dress);
  const visibleBadgeList=typeof visibleBadges==='function'?visibleBadges():BADGES;
  const nb=visibleBadgeList.filter(b=>S.badges && S.badges[b.id]).length;
  rewardGroup.append(h("section",{class:"card-s",id:"badges"}, h("div",{class:"row",style:"justify-content:space-between"}, h("h2",{class:"sec-h"},"배지"), h("span",{class:"chip"}, `${nb}/${visibleBadgeList.length}`)), badgeGrid(6),
    h("button",{class:"ghost",type:"button","data-open":"badges",onclick:()=>openSheet(`배지 ${nb}/${visibleBadgeList.length}`, inner=>inner.append(badgeGrid()))}, "배지 모두 보기")));
  rewardGroup.addEventListener("toggle",()=>{if(rewardGroup.open){S.badgesSeen=Object.keys(S.badges||{});save();updateTabBadges();}});
  historyGroup.append(h("section",{class:"card-s",id:"calendar"}, h("h2",{class:"sec-h"},"연속 기록 달력"), calendarEl(), h("button",{class:"ghost",type:"button","data-act":"share-card",onclick:shareCard},"기록 카드 공유")));
  const known = Object.keys(S.cards).filter(id=>!id.startsWith("w:") && mastery(id)>=3).length;
  const kpi = (v, l) => h("div",{class:"kpi"}, h("b",{}, v), h("span",{}, l));
  historyGroup.append(raceCard());
  historyGroup.append(h("div",{class:"statgrid"}, kpi(String(S.xp), "총 XP"), kpi(streakNow()+"일", "연속 학습"), kpi((S.bestStreak||0)+"일", "최고 연속"), kpi(String(S.cherries||0), "체리"), kpi(known+"/"+allCards().length, "복습 단계가 높은 표현"), kpi(String(S.talks||0), "AI 대화"), kpi(String(Object.keys(S.words||{}).length), "내 단어장"), kpi(String(Object.keys(S.words||{}).filter(w=>mastery("w:"+w)>=3).length), "복습 단계가 높은 단어")));
  if (Array.isArray(S.integratedHistory) && S.integratedHistory.length) { const recent=S.integratedHistory.filter(x=>x && typeof x==="object").slice(0,30);
    const total=(key,fn)=>recent.reduce((n,x)=>n+(Array.isArray(x[key])?x[key].filter(fn).length:0),0);
    historyGroup.append(h("section",{class:"card-s",id:"integrated-history"},h("h2",{class:"sec-h"},"통합 학습 기록"),
      h("p",{class:"ctx"},`최근 ${recent.length}회 · 재생한 발화 ${total("listen",x=>x && x.heard)}개 · 단어 떠올림 ${total("words",x=>x && x.recalled)}개 · 음성 답변 ${total("speak",x=>x && x.turn!=="ai" && x.mode==="voice")}회 · 음성·입력 함께 사용 ${total("speak",x=>x && x.turn!=="ai" && x.mode==="voice-edited")}회 · 직접 입력 ${total("speak",x=>x && x.turn!=="ai" && x.mode==="text")}회`),
      h("p",{class:"ctx"},"수행 기록이며 언어 실력 점수는 아니에요."))); }
  const wl = Object.keys(S.words||{}); if (wl.length) { const cnt = [0,0,0,0,0,0]; wl.forEach(w => cnt[wordStage(w)]++); const mx = Math.max(...cnt, 1);
    historyGroup.append(h("section",{class:"card-s",id:"word-ladder"}, h("h2",{class:"sec-h"}, `단어 ${wl.length}개 학습 단계`), h("div",{class:"stagebars"}, ...STAGE_KO.map((t,i)=>h("div",{class:"hbar"}, h("span",{style:"font-size:12px"}, t), h("span",{class:"t"}, h("i",{style:`width:${cnt[i]/mx*100}%`})), h("span",{class:"v"}, cnt[i]+"개")))),
      h("button",{class:"ghost",type:"button",onclick:()=>{ wordOnlyNext = true; location.hash = "#learn"; }},"단어만 복습하기"))); }
  { const sg = speakGrowth(); if (sg) historyGroup.append(sg); }
  { const history = conversationHistoryCard(); if (history) historyGroup.append(history); }
  const errs = Object.entries(S.errors||{}).sort((a,b)=>b[1]-a[1]);
  if (errs.length) historyGroup.append(h("p",{class:"note"}, "AI가 제안한 유형 · 오류 판정 아님", ...errs.slice(0,4).map(([k,v])=>h("span",{class:"chip warn"}, (ERR_KO[k]||"기타")+" "+v))));
  { const chip = (ok, on, off) => h("span",{class:"chip"+(ok?" ok":"")}, ok?on:off);
    deviceGroup.append(h("p",{class:"note","data-note":"device"}, chip(!!caps.dict,"말하기 입력 켜짐","타이핑 입력"), chip(canSpeak(), hasClips() ? "미리 생성한 합성 음성" : "기기 음성","음성 없음"), chip(!!llm.engine, "AI 모델 준비됨", "AI 모델 미준비"), chip(store.ok,"이 기기에 저장","저장 안 됨 (사생활 보호 모드)"))); }
  deviceGroup.append(h("div",{class:"menu"},
    !isStandalone() ? h("button",{type:"button","data-open":"install",onclick:installApp}, h("span",{}, "홈 화면에 추가", h("small",{},"앱처럼 열고 오프라인에서도 연습")), h("span",{"aria-hidden":"true"},"→")) : "",
    h("button",{type:"button",onclick:()=>{ location.hash="#science"; }}, h("span",{}, "학습 설계와 연구 근거", h("small",{},"참고 연구와 재잘 효과의 검증 한계")), h("span",{"aria-hidden":"true"},"→"))));
  app.append(levelGroup,historyGroup,rewardGroup,
    h("div",{class:"menu"},h("button",{type:"button",onclick:openSettings}, h("span",{}, "설정과 기록 백업", h("small",{},"하루 목표, 효과음, 핸즈프리, 기록 백업")), h("span",{"aria-hidden":"true"},"→"))), deviceGroup);
}

/* ---------- DECK ---------- */
let deckFilter = "전체", deckLevel = "모든 레벨", deckMode = "chunks", wordScope = "mine";
function viewDeck(app){
  const page = h("div",{class:"section-page section-deck"}); app.append(page); app = page;
  const seg = h("div",{class:"seg2",role:"group","aria-label":"표현함 보기"},
    h("button",{type:"button","aria-pressed":String(deckMode==="chunks"),onclick:()=>{ deckMode="chunks"; route(); }},"표현"),
    h("button",{type:"button","aria-pressed":String(deckMode==="words"),onclick:()=>{ deckMode="words"; route(); }},"단어"));
  const body = h("div",{class:"deck-body"});
  app.append(h("div",{class:"deck-heading"},h("p",{class:"eyebrow"},"내 학습 자료"),h("h1",{class:"title"},"표현함"),h("p",{class:"ctx"},"찾고 싶은 표현과 단어를 검색하고 다시 들어요.")), seg, dictSearchBox(body), body);
  if (deckMode === "words") return viewWords(body);
  const cards = allCards(); const tags = ["전체", ...new Set(cards.map(c=>c.tag))];
  body.append(h("p",{class:"eyebrow"},"표현함 · "+cards.length+"개"), h("h2",{class:"title"},"다시 볼 표현들"),
    h("p",{class:"lead muted"},"단어 하나가 아니라 통째로 쓰는 표현을 모읍니다. 막대는 기존 복습 일정의 단계이며 실제 말하기 능력을 뜻하지 않아요."));
  const fl = h("div",{class:"filters",role:"group","aria-label":"상황별 보기"}); const fl2 = h("div",{class:"filters",role:"group","aria-label":"레벨별 보기"}); const list = h("div",{class:"cards"});
  const lv = ["모든 레벨", ...LEVELS];
  const draw = () => { fl.replaceChildren(...tags.map(t=>h("button",{"aria-pressed":String(t===deckFilter),onclick:refilter(()=>{ deckFilter=t; })}, t)));
    fl2.replaceChildren(...lv.map(t=>h("button",{"aria-pressed":String(t===deckLevel),onclick:refilter(()=>{ deckLevel=t; })}, t)));
    /* 1,200+ rows at once made a page ~120 screens long: draw 60 at a time */
    const shown = cards.filter(c=>(deckFilter==="전체"||c.tag===deckFilter) && (deckLevel==="모든 레벨"||c.lvl===deckLevel)).sort((a,b)=>mastery(b.id)-mastery(a.id));
    list.replaceChildren(...shown.slice(0, deckShow).map(c=>{ const m = mastery(c.id);
      const row = h("button",{class:"card deck-card",onclick:()=>say(c.en,1),"aria-label":c.en+" 듣기"},
        h("div",{class:"en"}, c.en), h("div",{class:"ko"}, c.ko),
        h("div",{class:"m"}, h("div",{class:"meter"}, ...[0,1,2,3,4].map(k=>h("i",{class:k<=m-1||(k===0&&m>0)?"on":""}))), h("span",{}, MASTERY_LABEL[m])));
      return row; }));
    more.hidden = shown.length <= deckShow; more.textContent = `더 보기 (${shown.length - deckShow}개 남음)`; };
  let deckShow = 60; const more = h("button",{class:"ghost more-btn",type:"button","data-act":"deck-more",onclick:()=>{ deckShow += 60; draw(); }});
  const refilter = fn => () => { deckShow = 60; fn(); draw(); };
  draw(); body.append(fl, fl2, list, more);
}

function viewWords(app){
  const mine = Object.keys(S.words||{});
  app.append(h("h2",{class:"title"}, wordScope==="mine" ? "내 단어장" : "자주 쓰는 단어"),
    h("p",{class:"lead muted"}, wordScope==="mine" ? "대화에서 담은 단어와 표현을 살펴보고 다시 연습해요." : "표현에 나오는 단어 전체예요. 자주 쓰는 순서로 보여 줘요."));
  const fl = h("div",{class:"filters",role:"group","aria-label":"단어 범위"},
    h("button",{"aria-pressed":String(wordScope==="mine"),onclick:()=>{ wordScope="mine"; route(); }}, `내 단어장 ${mine.length}`),
    h("button",{"aria-pressed":String(wordScope==="all"),onclick:()=>{ wordScope="all"; route(); }}, `전체 단어 ${Object.keys(WORDS).length}`));
  app.append(fl);
  /* vocabulary course: frequency-ranked words, met so far, in bands of 500 */
  { const vp = vocabProgress(), c = activeCourse(), dd = goalDays(); if (vp.total) app.append(h("section",{class:"card-s",id:"vocab-course"},
      h("div",{class:"row",style:"justify-content:space-between;align-items:center"}, h("h2",{class:"sec-h"}, c.t), h("span",{class:"chip"}, `${vp.met.toLocaleString()}/${vp.total.toLocaleString()}`)),
      c.id === "basic" ? h("p",{class:"ctx"},`${myLevel()} 표현에 등장하는 단어를 먼저 추천해요. 단어의 공식 수준 판정은 아니에요.`) : "",
      h("p",{class:"ctx",style:"margin-top:-6px"}, dd ? `시험까지 D-${dd} · 남은 단어를 맞추려면 하루 ${wordsPerDay()}개씩. 아는 단어는 '이미 알아요'로 넘겨요.` : `${c.d} · 하루 ${wordsPerDay()}개씩. 아는 단어는 '이미 알아요'로 넘겨요.`),
      h("button",{class:"ghost sm",type:"button","data-open":"course-pick",onclick:openCoursePicker}, "단어장 바꾸기 · 시험 날짜"),
      h("div",{class:"stagebars"}, ...vp.bands.map(b => h("div",{class:"hbar"}, h("span",{style:"font-size:12px"}, `${b.from}~${b.to}`), h("span",{class:"t"}, h("i",{style:`width:${b.met/b.total*100}%`})), h("span",{class:"v"}, `${b.met}`)))),
      h("button",{class:"primary","data-open":"wordcourse",onclick:()=>{ sfx("tap"); wordOnlyNext = true; location.hash = "#learn"; }}, "오늘의 단어 학습"))); }
  if (wordScope === "mine" && mine.length) { const now = Date.now();
    const dueN = mine.filter(w => wordEntry(w) && S.cards["w:"+w] && S.cards["w:"+w].due <= now).length, newN = Math.min(mine.filter(w=>wordEntry(w) && !S.cards["w:"+w]).length, wordNewLeft());
    app.append(h("button",{class:"cta","data-open":"wordonly",onclick:()=>{ sfx("tap"); wordOnlyNext = true; location.hash = "#learn"; }}, h("div",{}, h("b",{},"단어만 복습하기"), h("span",{}, `복습 ${dueN}개 · 새 단어 ${newN}개 (하루 ${wordsPerDay()}개까지)`)), h("span",{class:"arrow","aria-hidden":"true"},"→")));
    app.append(h("p",{class:"ctx"},"단어는 뜻을 확인한 뒤 문장 속 빈칸과 떠올리기를 연습해요. 여러 단어 표현과 축약형은 현재 뜻 확인으로 복습해요.")); }
  // Saved words without a dictionary meaning remain visible, but are not
  // scheduled as learnable cards until a meaning is supplied.
  const list = (wordScope==="mine" ? mine.map(w=>wordEntry(w)||{w,ko:"뜻을 직접 적어 주세요",pos:"",band:3,pendingMeaning:true}) : Object.values(WORDS)).sort((a,b)=>a.band-b.band || a.w.localeCompare(b.w));
  if (!list.length) { const m = mascot(90); app.append(h("section",{class:"celebrate"}, m, h("p",{class:"muted"},"아직 비어 있어요. 학습하면서 단어를 담으면 여기서 다시 볼 수 있어요."))); return; }
  /* the full dictionary has ~2,900 words: render in pages so the tab stays fast on phones */
  const box = h("div",{class:"cards"}); const PAGE = 150; let shown = 0;
  const more = h("button",{class:"ghost",type:"button","data-act":"more-words"}, "더 보기");
  const renderMore = () => { list.slice(shown, shown + PAGE).forEach(row); shown += PAGE; more.hidden = shown >= list.length; more.textContent = `더 보기 (${Math.max(0, list.length - shown)}개 남음)`; };
  const row = e => { const m = mastery("w:"+e.w);
    box.append(h("button",{class:"card deck-card",onclick:()=>openWord(e.w),"aria-label":e.w+" 단어 카드"},
      h("div",{class:"en"}, e.w, " ", e.ipa ? h("span",{class:"ipa",style:"font-size:13px;font-weight:400"}, e.ipa+" ") : "", h("span",{class:"chip band"+e.band,style:"font-weight:400"}, e.pendingMeaning?"뜻 미정":e.manual?"직접 기록":e.contextual?"문맥 표현":BAND_KO[e.band].split(" · ")[0]), (e.parts&&e.parts.length) ? h("span",{class:"chip",style:"font-weight:400;margin-left:4px"},"해부") : ""),
      h("div",{class:"ko"}, e.pos ? e.pos+" · "+e.ko : e.ko),
      e.pendingMeaning ? h("div",{class:"m"},"뜻을 적으면 복습할 수 있어요.") : hasWord(e.w) ? h("div",{class:"m"}, h("div",{class:"meter"}, ...[1,2,3,4,5].map(k=>h("i",{class:k<=wordStage(e.w)?"on":""}))), h("span",{}, STAGE_KO[wordStage(e.w)]))
        : h("div",{class:"m"}, h("div",{class:"meter"}, ...[0,1,2,3,4].map(k=>h("i",{class:k<=m-1||(k===0&&m>0)?"on":""}))), h("span",{}, MASTERY_LABEL[m])))); };
  more.onclick = renderMore; renderMore();
  app.append(box, more);
}

/* 단어장 고르기: everyday, school, 수능, TOEIC, TOEFL/IELTS; exam courses take an exam date and work out the daily amount */
function openCoursePicker(){
  let pick = activeCourse().id, date = (S.goal && S.goal.date) || "";
  openSheet("단어장 고르기", inner => {
    const draw = () => {
      inner.replaceChildren();
      const list = h("div",{class:"course-list",role:"radiogroup","aria-label":"단어장"});
      allCourses().forEach(c => { const tot = c.words.filter(w => WORDS[w]).length, met = c.words.filter(w => WORDS[w] && wordMet(w)).length;
        list.append(h("button",{class:"course-opt press" + (c.id === pick ? " on" : ""),type:"button",role:"radio","aria-checked":String(c.id === pick),"data-course":c.id,onclick:()=>{ sfx("tap"); pick = c.id; draw(); }},
          h("div",{style:"min-width:0;flex:1;text-align:left"}, h("b",{}, c.t), h("small",{class:"ctx",style:"display:block"}, c.d)),
          h("span",{class:"chip"}, `${met}/${tot.toLocaleString()}`))); });
      inner.append(list);
      if (EXAM_COURSES.includes(pick)) {
        const inp = h("input",{type:"date",value:date,min:dayKey(),"aria-label":"시험 날짜",class:"date-in"});
        inp.onchange = () => { date = inp.value; draw(); };
        const c = allCourses().find(x => x.id === pick), left = c.words.filter(w => WORDS[w] && !wordMet(w)).length;
        const days = date ? daysBetween(dayKey(), date) : 0, per = days >= 1 ? Math.max(3, Math.min(40, Math.ceil(left / Math.max(1, Math.floor(days * .85))))) : 0;
        inner.append(h("div",{class:"card-s",style:"gap:8px;padding:12px"}, h("label",{class:"ctx"}, "시험 날짜 (선택)"), inp,
          h("p",{class:"ctx",id:"pace-note"}, days >= 1 ? `D-${days} · 남은 단어 ${left.toLocaleString()}개 → 하루 ${per}개씩이면 시험 ${Math.max(1, days - Math.floor(days*.85))}일 전에 다 보고 복습할 수 있어요.` + (per >= 40 ? " 하루 40개가 최대라 시간이 조금 모자라요. 자주 나오는 단어부터 나와요." : "") : "날짜를 넣으면 하루에 몇 개씩 하면 되는지 계산해 줘요. 비워 두면 설정의 하루 새 단어 수를 따라요.")));
      }
      const src = allCourses().find(x => x.id === pick).src;
      inner.append(h("p",{class:"ctx"}, `출처: ${src}. 뜻·예문은 재잘이 직접 썼어요.`));
      const ok = h("button",{class:"primary",type:"button","data-act":"save-course"}, "이 단어장으로 공부하기");
      ok.onclick = () => { S.goal = {course:pick, date: EXAM_COURSES.includes(pick) && date ? date : null}; save(); closeSheet(); toast(`'${allCourses().find(x=>x.id===pick).t}'으로 바꿨어요 · 하루 ${wordsPerDay()}개`); route(); };
      inner.append(ok);
    };
    draw();
  });
}

/* ---------- SCIENCE ---------- */
function viewScience(app){
  const page = h("div",{class:"section-page section-science"}); app.append(page); app = page;
  app.append(h("div",{class:"row"}, h("button",{class:"ghost",type:"button",onclick:()=>{ location.hash="#me"; }},"← 나")));
  app.append(h("p",{class:"eyebrow"},"이 앱이 이렇게 생긴 이유"), h("h1",{class:"title"},"연구에서 얻은 아이디어"),
    h("p",{class:"lead muted"},"아래 연구는 설계에 참고한 아이디어예요. 연구 결과가 재잘의 학습 효과를 직접 입증하거나 모든 학습자에게 같게 적용된다는 뜻은 아니에요."));
  const P = [
    ["덩어리로 배우기","Wray (2002); Boers et al. (2006), Language Teaching Research","자주 함께 쓰이는 말을 문맥에서 익히는 방식은 회화 연습에 도움이 될 수 있어요.","<b>적용</b> 단어뿐 아니라 일상 대화에서 쓰는 표현도 함께 연습해요."],
    ["간격 반복","Cepeda et al. (2006), Psychological Bulletin; Ye et al. (2022), KDD","시간을 두고 다시 떠올리는 연습은 기억에 도움이 될 수 있습니다. 모델이 예측한 기억 확률과 실제 기억은 다를 수 있어요.","<b>적용</b> 기존 복습 기록을 바탕으로 다시 볼 시점을 추천합니다."],
    ["떠올리기 연습","Roediger & Karpicke (2006); Karpicke & Roediger (2008), Science","다시 읽기보다 기억에서 꺼내 보는 시험이 장기 기억을 더 크게 늘립니다.","<b>적용</b> 복습은 보기 없이 한국어만 보고 영어로 말하게 합니다. 힌트는 첫 단어까지만."],
    ["이해 가능한 입력 먼저","Krashen (1985); VanPatten (2004)","이해할 수 있는 입력이 습득의 재료입니다. 새 표현은 먼저 소리와 뜻으로 받아들인 뒤 말합니다.","<b>적용</b> 새 표현은 '듣고 뜻 고르기'로 먼저 만나고, 같은 세션 뒤쪽에서 직접 조립합니다."],
    ["출력과 알아차리기","Swain (1985, 1995); Schmidt (1990), Applied Linguistics","직접 표현하며 어려운 부분을 알아차리는 것은 학습에 도움이 될 수 있어요. 말해 본 것만으로 습득을 확인할 수는 없어요.","<b>적용</b> 먼저 답하고 필요한 경우 예시를 살펴볼 수 있어요."],
    ["대화 속 교정과 다시 표현하기","Lyster & Ranta (1997); Lyster & Saito (2010)","교실 피드백에 관한 연구가 있지만, 자동 AI 제안의 정확성이나 재잘의 학습 효과를 입증하지는 않아요.","<b>적용</b> AI 제안은 틀릴 수 있으며, 원래 표현을 유지하거나 제안을 참고해 다시 표현할 수 있어요."],
    ["과제 중심 말하기","Ellis (2003), Task-based Language Learning and Teaching","실제 목표가 있는 과제를 수행할 때 언어를 의미 있게 씁니다.","<b>적용</b> 상황극마다 미션 세 개가 있고, 미션을 달성해야 장면이 마무리됩니다."],
    ["섀도잉","Hamada (2016), Language Teaching Research","들리는 대로 따라 말하기는 소리 인식과 말하기 연습에 도움이 될 수 있어요.","<b>적용</b> 복습 셋 중 하나는 원어민 속도·느린 속도로 듣고 따라 말하는 문제입니다."],
    ["바람직한 어려움과 섞어 풀기","Bjork (1994); Bjork & Bjork (2011)","조금 어렵게, 여러 유형을 섞어서 연습하면 당장은 느려도 오래 남습니다.","<b>적용</b> 한 세션 안에서 듣기·조립·인출·섀도잉이 섞이고, 틀린 표현은 세 문제 뒤에 다시 나옵니다."],
    ["말하기 돌아보기","Housen & Kuiken (2009), Applied Linguistics; Skehan (2009)","말하기에는 여러 측면이 있어 단일 숫자로 다 설명하기 어렵습니다.","<b>적용</b> 대화에서 발화 길이와 교정 제안, 속도를 참고 지표로 보여 줍니다."],
    ["자주 쓰는 단어부터","Nation (2001, 2013); Browne, Culligan & Phillips (2013) NGSL","가장 자주 쓰는 2,000여 단어가 일상 텍스트의 대부분을 덮어요. 드문 단어보다 자주 쓰는 단어를 먼저 익히는 게 효율적이에요.","<b>적용</b> 말하다 놓친 단어 중 자주 쓰는 단어는 자동으로 단어장에 담고, 드문 단어는 골라서 담게 해요."],
    ["단어를 쪼개고 이야기로 기억하기","Bauer & Nation (1993); Wei (2015), Language Teaching Research; Boers, Demecheleer & Eyckmans (2004)","접두사·어근·접미사로 단어를 쪼개 보거나, 관용 표현이 생긴 이야기를 알면 더 오래 기억해요.","<b>적용</b> 긴 단어는 re + serv + ation 처럼 해부해서 보여 주고, devil's advocate 같은 표현은 생긴 이야기를 붙였어요."],
    ["문장 속에서 다시 꺼내기","Laufer & Hulstijn (2001); Craik & Lockhart (1972)","뜻만 보는 것보다 문장 속 빈칸에 직접 넣어 보는 깊은 처리가 기억을 더 단단하게 해요.","<b>적용</b> 단어 복습은 뜻 고르기로 시작해, 그 단어를 만났던 원래 표현의 빈칸 채우기로 이어져요."],
    ["자율성·유능감·관계","Deci & Ryan (2000), American Psychologist","스스로 고르고, 잘하고 있다고 느끼고, 연결되어 있을 때 동기가 오래갑니다.","<b>적용</b> 하루 목표는 50 XP로 작게, 연속 기록과 콤보로 성취를 보이게 하고, 상황은 직접 고릅니다."],
    ["게임 요소와 학습 행동","Hamari, Koivisto & Sarsa (2014); Sailer & Homner (2020), Educational Psychology Review","게임 요소의 효과는 학습자와 상황에 따라 달라요. 재잘의 동기나 지속성에 미치는 영향은 아직 확인하지 않았어요.","<b>적용</b> 학습 활동에 보상을 제공하고 상자 안 체리의 범위를 미리 알려 줘요."],
    ["언제 할지 정하면 실천에 도움이 돼요","Gollwitzer (1999), American Psychologist; Lally et al. (2010), European Journal of Social Psychology","'언제, 어디서'를 미리 정한 계획은 실천율을 높이고, 습관이 자리 잡는 데 걸리는 시간은 사람마다 달랐어요.","<b>적용</b> 공부 시간을 정하고 캘린더 일정을 추가할 수 있어요. 하루 빠져도 보호권이 기록을 지켜 불안을 줄여요."]
  ];
  const box = h("div",{class:"prin"});
  P.forEach(([t,src,body,use]) => box.append(h("article",{}, h("h3",{}, t), h("div",{class:"src"}, src), h("p",{}, body), h("p",{class:"use",html:use}))));
  app.append(box);
  app.append(h("p",{class:"eyebrow",style:"margin-top:8px"},"인기 앱 분석에서 가져온 것"));
  const RE = h("div",{class:"prin"});
  [["AI 대화의 턴 구조","실시간 음성 AI 레슨은 '질문 → 내 발화 확정 → 교정 → 다음 질문' 흐름과 미션 진행도를 따로 관리합니다. 재잘의 상황극도 같은 흐름에 미션 칩을 둡니다."],
   ["막혔을 때 추천 답변","AI 영상통화 기능은 막힌 학습자에게 다음에 할 말을 추천합니다. 재잘의 '뭐라고 하지?' 버튼이 같은 역할입니다."],
   ["대화 돌아보기","답변 횟수와 AI 제안 등을 참고 기록으로 보여 줍니다. 영어 능력 점수는 아닙니다."],
   ["대화에서 나온 표현을 복습으로","AI 튜터 대화에서 나온 표현을 간격 반복 복습으로 넘기는 구조를 그대로 따릅니다."],
   ["짧은 세션과 연속 기록","일일 목표와 연속 기록은 학습을 이어 가는 데 도움을 줄 수 있어요."]
  ].forEach(([t,b]) => RE.append(h("article",{}, h("h3",{}, t), h("p",{class:"use"}, b))));
  app.append(RE);
}
