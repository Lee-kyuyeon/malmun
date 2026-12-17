/* 재잘 · 해외살이: ears first. Each scene plays with no subtitles; the learner acts on what they heard and sees what happens.
   Help comes one rung at a time (slower → key words → subtitles → translation). Like real life, you can ask for one repeat:
   a scene counts as "heard by ear" only when the first action was right, no help was used, and it was heard at most twice. Classic script: shares globals with the other js/ files. */
"use strict";
const EP_ICON = {arrive:"✈️", cafe:"☕", neighbor:"🏠", pharmacy:"💊", transit:"🚋", firstday:"💼"};
const EAR_HELP = ["천천히 듣기", "핵심 단어 보기", "영어 자막 보기", "한국어 번역 보기"];
let abroad = null;
function earState(){ if (!S.ear) S.ear = {clean:0, scenes:0, eps:{}, firstListens:[]}; return S.ear; }
function markSceneSeen(episode, index){
  const ear = earState(), seen = ear.seen || (ear.seen = {});
  const key = episode + ":" + index;
  if (seen[key] || ear.eps[episode]) return false;
  seen[key] = true;
  save();
  return true;
}
/* Share of the last 30 first-attempt quiz answers correct without help. */
function earRate(){ const r = (S.ear && S.ear.firstListens) || []; return r.length ? Math.round(r.reduce((a,b)=>a+b,0) / r.length * 100) : null; }
/* Past quiz results and the new unified episode completions are separate.
   Either kind of completion can unlock the next episode without rewriting
   the historical listening results. */
function episodeParticipated(id){
  const r=S.unifiedEpisodeProgress && S.unifiedEpisodeProgress[id];
  return !!(r && Number.isFinite(r.plays) && r.plays>0);
}
function episodeFinished(id){return !!(S.ear && S.ear.eps && S.ear.eps[id]) || episodeParticipated(id);}
const epUnlocked = i => i === 0 || LEVELS.indexOf(EPISODES[i].lvl) <= LEVELS.indexOf(myLevel()) || episodeFinished(EPISODES[i].id) || episodeFinished(EPISODES[i-1].id);

/* the 연습 tab: listening (해외살이) and speaking (AI role-play) side by side; the tab reopens the one used last */
function practiceSwitch(cur){
  const go = mode => { if (mode === cur) return; S.practiceMode = mode; save(); sfx("tap"); location.hash = mode === "talk" ? "#talk" : "#abroad"; };
  return h("div",{class:"seg2 practice-seg",role:"group","aria-label":"연습 고르기"},
    h("button",{type:"button","aria-pressed":String(cur==="listen"),"data-mode":"listen",onclick:()=>go("listen")}, "장면 학습"),
    h("button",{type:"button","aria-pressed":String(cur==="talk"),"data-mode":"talk",onclick:()=>go("talk")}, "AI 대화 · 선택"));
}
function viewPractice(app){
  const talkMode = typeof startUnifiedEpisode !== "function" && S.practiceMode === "talk";
  history.replaceState(null, "", talkMode ? "#talk" : "#abroad");
  (talkMode ? viewTalk : viewAbroad)(app);
}
function viewAbroad(app){
  // Old bookmarks still resolve, but the unit course is the single entry to
  // the integrated story curriculum. The legacy renderer remains available
  // when the new curriculum is absent (for older/offline installations).
  if(typeof unifiedCurriculumPlan === "function"){
    history.replaceState(null,"","#course");
    return viewCourse(app);
  }
  abroad = null; S.practiceMode = "listen";
  app.append(practiceSwitch("listen"));
  const ear = S.ear || {}, rate = earRate();
  const unified = typeof startUnifiedEpisode === "function";
  const recommended = EPISODES.map((e,i)=>({e,i})).filter(({e,i})=>epUnlocked(i) && LEVELS.indexOf(e.lvl)<=LEVELS.indexOf(myLevel()) && !(unified ? episodeParticipated(e.id) : episodeFinished(e.id))).sort((a,b)=>LEVELS.indexOf(b.e.lvl)-LEVELS.indexOf(a.e.lvl))[0];
  /* a travel diary, not a syllabus: a boarding pass on top, then the days of the stay as stops on a route */
  const done = EPISODES.filter(e => !e.id.startsWith("beginner-") && e.id !== "advanced-c1" && (unified ? episodeParticipated(e.id) : episodeFinished(e.id))).length;
  app.append(h("p",{class:"eyebrow trip-eyebrow"},"귀 트이기 · 앵두와 해외살이"));
  app.append(h("p",{class:"practice-purpose"}, "상황 속 대화를 듣고, 내 말로 답하며 필요한 표현을 익혀요."));
  if (recommended) app.append(h("button",{class:"cta alt",type:"button",onclick:()=>startEpisode(recommended.e)},h("div",{},h("small",{},`${myLevel()} 기준 추천 · ${recommended.e.lvl}`),h("b",{},recommended.e.t),h("span",{},recommended.e.d),unified && ear.eps && ear.eps[recommended.e.id] ? h("span",{},"이전에는 듣기 문제로 만난 장면이에요. 이번엔 듣고 직접 답해요.") : ""),h("span",{class:"arrow","aria-hidden":"true"},"→")));
  app.append(h("section",{class:"pass","aria-label":`서울에서 시애틀, 체류 ${done+1}일째`},
    h("div",{class:"pass-main"},
      h("div",{class:"pass-row"}, h("div",{}, h("b",{},"ICN"), h("span",{},"서울")), h("div",{class:"pass-plane","aria-hidden":"true"},"✈"), h("div",{}, h("b",{},"SEA"), h("span",{},"시애틀"))),
      h("div",{class:"pass-meta"}, h("span",{}, h("small",{},"승객"), "나 + 앵두"), h("span",{}, h("small",{},"체류"), `${done+1}일째`), h("span",{}, h("small",{},"좌석"), "귀 트이기"))),
    h("div",{class:"pass-stub"}, h("div",{class:"stamp-ring"+(rate==null?" empty":"")}, h("b",{}, rate==null ? "–" : rate+"%"), h("span",{},"이전 듣기 문제")))));
  app.append(h("p",{class:"muted trip-lead"}, rate==null ? "상대의 말을 듣고 답해 보세요. 어려우면 언제든 도움을 볼 수 있어요."
    : `이전에 처음 푼 듣기 문제 ${Math.min(30,(ear.firstListens||[]).length)}개 중 도움 없이 두 번 안에 맞힌 비율이에요. 영어 실력 판정은 아니에요.`));
  const route_ = h("ol",{class:"route"});
  EPISODES.forEach((e, i) => {
    const rec = (S.ear && S.ear.eps && S.ear.eps[e.id]) || null, completed=episodeParticipated(e.id), open = epUnlocked(i);
    const state = (unified ? completed : rec || completed) ? "done" : open ? "open" : "fog";
    route_.append(h("li",{class:"stop "+state},
      h("span",{class:"pin","aria-hidden":"true"}, EP_ICON[e.id] || "📍"),
      h("button",{class:"postcard",type:"button","data-ep":e.id,disabled:!open,"aria-label":`${e.id.startsWith("beginner-") || e.id === "advanced-c1" ? e.lvl+" 장면 학습" : "Day "+(i+1)} ${e.t}${completed ? ", 장면 학습 완료" : ""}${rec ? `, 이전 듣기 문제 ${rec.best}/${e.scenes.length}` : ""}${!completed && rec && unified ? ", 새 장면 학습 전" : !open ? ", 아직 못 가 본 곳" : ""}`,
        onclick:()=>{ sfx("tap"); startEpisode(e); }},
        h("span",{class:"day"}, e.id.startsWith("beginner-") || e.id === "advanced-c1" ? `${e.lvl} · 짧은 듣기` : `DAY ${i+1} · ${e.lvl}`),
        h("b",{class:"pc-t"}, e.t),
        h("span",{class:"pc-d"}, open ? e.d : "앞 이야기를 들으면 갈 수 있어요"),
        completed ? h("span",{class:"pc-stamp"}, "장면 학습 완료 · 다시 보기") : "",
        rec ? h("span",{class:"pc-stamp"}, `이전 듣기 문제 ${rec.best}/${e.scenes.length}${unified && !completed ? " · 새 장면 학습 전" : ""}`) : "",
        !completed && !rec && open ? h("span",{class:"pc-go"}, "장면 시작하기 →") : "")));
  });
  app.append(route_);
  app.append(h("p",{class:"note"}, h("span",{class:"chip"}, hasClips() ? "미리 생성한 합성 음성 · 일부 문장은 기기 음성" : "기기 음성")));
}

function startEpisode(e, quick=false){
  if(typeof startUnifiedEpisode === "function") return startUnifiedEpisode(e, quick);
  abroad = {e, i:0, res:[], quick}; renderScene();
}
function renderScene(){
  const app = $("#app"); app.replaceChildren(); setFocusMode(true); hush();
  const a = abroad, e = a.e; if (a.i >= e.scenes.length) return renderEpisodeEnd();
  const sc = e.scenes[a.i]; const st = {help:0, tries:0, solved:false, replays:0, heard:false}; a.cur = st;
  app.append(h("div",{class:"topbar"}, h("button",{class:"x","aria-label":"그만하기",onclick:()=>{ abroad = null; location.hash = a.quick ? "#home" : "#abroad"; route(); }},"×"),
    h("div",{class:"prog",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(a.quick ? 1 : e.scenes.length),"aria-valuenow":String(a.i)}, h("i",{style:`width:${Math.max(4, a.i/e.scenes.length*100)}%`}))));
  const box = h("section",{class:"task scene"}); app.append(box);
  box.append(h("div",{class:"row"}, h("span",{class:"chip place"}, sc.place), h("span",{class:"chip"}, `${a.i+1}/${a.quick ? 1 : e.scenes.length}`)), h("p",{class:"scene-ctx"}, sc.ctx));
  const who = [...new Set(sc.lines.map(l=>l.who))].map(w=>e.cast[w].name).join(", ");
  const m = mascot(56, "think"); speaker = null;
  /* a newer play (or leaving the scene) stops an older one between lines */
  const active = () => abroad === a && a.cur === st && box.isConnected;
  const playAll = async (rate, btn) => {
    const run = st.run = (st.run || 0) + 1;
    for (const [index, line] of sc.lines.entries()) {
      if (index) await new Promise(resolve => setTimeout(resolve, 350));
      if (!active() || st.run !== run || st.solved) return;
      const played = await say(line.en, rate, btn, null, {exact:true});
      if (!active() || st.run !== run || st.solved) return;
      if (!played) { replayNote.textContent = "음성이 재생되지 않았어요. 다시 듣거나 도움을 열어 보세요."; revealQuiz(); return; }
    }
    if (!st.heard) st.firstListen = markSceneSeen(e.id, a.i);
    st.heard = true; revealQuiz();
  };
  const play = h("button",{class:"speak jumbo",type:"button","aria-pressed":"false","aria-label":"다시 듣기",html:ICON.spk+"<span>다시 듣기</span>"});
  /* the automatic first play is free, so is one "say that again?"; more replays still work but are recorded */
  const replayNote = h("div",{class:"ctx"}, "자막 없이 들어 보세요. 실제 대화처럼 한 번은 다시 말해 달라고 할 수 있어요.");
  play.onclick = () => { if (!st.solved) { st.replays++; if (st.replays === 2) replayNote.textContent = "여러 번 들었어요. 괜찮아요, 대신 이번 장면은 '여러 번 듣고 해결'로 기록돼요."; } playAll(1, play); };
  box.append(h("div",{class:"listen-card"}, m, h("div",{style:"min-width:0;flex:1"}, h("div",{class:"who"}, who), replayNote), play));
  /* the help ladder: each press opens one more rung */
  const helpBox = h("div",{class:"helps"}), shown = h("div",{class:"help-shown"});
  const helpBtn = h("button",{class:"ghost",type:"button","data-act":"help"}, EAR_HELP[0]);
  const showHelp = lvl => {
    if (lvl === 1) { const slow = h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span>천천히</span>"}); slow.onclick = () => playAll(.75, slow); helpBox.prepend(slow); playAll(.75, slow); }
    if (lvl === 2) shown.append(h("div",{class:"keys"}, h("span",{class:"ctx"},"핵심 단어"), ...sc.keys.map(k=>h("span",{class:"chip key"}, k))));
    if (lvl === 3) shown.append(h("div",{class:"subs"}, ...sc.lines.map(l=>h("p",{class:"prompt-en"}, h("b",{class:"spk-name"}, e.cast[l.who].name+" "), tapText(l.en, {en:l.en, ko:l.ko})))));
    if (lvl === 4) shown.append(h("div",{class:"subs ko"}, ...sc.lines.map(l=>h("p",{class:"ctx"}, l.ko))));
  };
  helpBtn.onclick = () => { if (st.help >= EAR_HELP.length) return; st.help++; sfx("tap"); showHelp(st.help); if (st.help >= 3) revealQuiz();
    if (st.help >= EAR_HELP.length) helpBtn.remove(); else helpBtn.textContent = EAR_HELP[st.help]; };
  helpBox.append(helpBtn); box.append(helpBox, shown);
  /* like real life, you don't know the question in advance: it and the choices appear once the scene has been heard */
  const quiz = h("div",{class:"quiz",hidden:true}), waitNote = h("p",{class:"quiz-wait"}, "끝까지 듣고 나면 질문이 나와요.");
  function revealQuiz(){ if (!quiz.hidden) return; quiz.hidden = false; waitNote.remove(); }
  quiz.append(h("h2",{class:"scene-q"}, sc.q));
  const conseq = h("div",{class:"conseq",role:"status",hidden:true});
  const wrap = h("div",{class:"opts"});
  shuffle(sc.opts).forEach(([label, out]) => wrap.append(h("button",{class:"opt",type:"button",onclick:(ev)=>{
    if (st.solved) return; const b = ev.currentTarget;
    if (out === true) { st.solved = true; b.classList.add("right"); wrap.querySelectorAll("button").forEach(x=>x.disabled=true); conseq.hidden = true; solved(box, sc, st, m); }
    else { st.tries++; b.classList.add("wrong"); b.disabled = true; setMood(m, "oops"); sfx("bloop"); haptic([30,40,30]);
      conseq.hidden = false; conseq.replaceChildren(h("b",{},"이런…"), " "+out, h("span",{class:"ctx"}, " 다시 들어 보고 골라 봐요.")); }
  }}, label)));
  quiz.append(conseq, wrap); box.append(waitNote, quiz);
  setTimeout(() => { if (active() && !st.run && !st.solved) playAll(1, play); }, 400);
}
function solved(box, sc, st, m){
  const a = abroad, e = a.e; const clean = st.heard && st.tries === 0 && st.help === 0 && st.replays <= 1;
  a.res.push({clean, tries:st.tries, help:st.help, replays:st.replays});
  const ear = earState();
  if (!st.heard) markSceneSeen(e.id, a.i);
  if (st.firstListen) {
    ear.firstListens = [...(ear.firstListens || []), Number(clean)].slice(-30);
    save();
  }
  setMood(m, "happy"); sfx(clean ? "ding" : "tap"); haptic(15);
  $("#app").querySelectorAll(".actionbar").forEach(x=>x.remove());
  const inner = h("div",{class:"in"}, h("div",{class:"head"}, mascot(44, "happy"), h("span",{}, clean ? "도움 없이 듣기 문제를 풀었어요." : !st.heard ? "장면 완료 · 음성 재생 기록 없음" : st.help >= 3 ? "자막을 보며 문제를 풀었어요." : st.tries === 0 && st.help === 0 ? "다시 듣고 문제를 풀었어요." : "문제를 풀고 장면을 확인했어요.")));
  inner.append(h("div",{class:"subs"}, ...sc.lines.map(l=>h("div",{class:"sub-line"}, h("p",{class:"prompt-en"}, h("b",{class:"spk-name"}, e.cast[l.who].name+" "), tapText(l.en, {en:l.en, ko:l.ko})), h("p",{class:"ctx"}, l.ko)))));
  inner.append(h("div",{class:"row"}, ...sc.lines.map((l,k)=>speakBtn(l.en, sc.lines.length > 1 ? `${k+1}번 다시 듣기` : "다시 듣기"))));
  if (sc.tip) inner.append(h("div",{class:"ctx tip"}, "귀 팁 · "+sc.tip));
  const next = h("button",{class:"primary",onclick:()=>{ sfx("tap"); if (a.quick) return renderCafeReply(); a.i++; renderScene(); }}, a.quick ? "영어로 답해 보기" : a.i+1 >= e.scenes.length ? "에피소드 끝내기" : "다음 장면");
  inner.append(next);
  $("#app").append(h("div",{class:"fb "+(clean?"good":"bad"),role:"status"}, inner)); next.focus();
}
function renderEpisodeEnd(){
  const app = $("#app"); app.replaceChildren(); setFocusMode(false);
  const a = abroad, e = a.e, ear = earState();
  const clean = a.res.filter(r=>r.clean).length, total = a.res.length;
  /* The episode best remains available for reviewing familiar scenes. */
  const prev = ear.eps[e.id]; ear.clean = (ear.clean||0) + Math.max(0, clean - (prev ? prev.best : 0)); ear.scenes = (ear.scenes||0) + total;
  ear.eps[e.id] = {best: Math.max(clean, prev ? prev.best : 0), plays: (prev ? prev.plays : 0) + 1, t: Date.now()};
  const xp = addXP(clean * 4 + (total - clean) * 2); track("listen", total); track("abroad_scene", total); checkBadges(); save();
  const m = mascot(110, clean >= total - 1 ? "happy" : "idle");
  const idx = EPISODES.indexOf(e), nextEp = e.id.startsWith("beginner-") ? null : EPISODES[idx+1]?.id.startsWith("beginner-") ? null : EPISODES[idx+1];
  app.append(h("section",{class:"celebrate"}, m, h("p",{class:"eyebrow"}, e.id.startsWith("beginner-") || e.id === "advanced-c1" ? `${e.lvl} 듣기 · ${e.t}` : `${idx+1}화 · ${e.t}`),
    h("h1",{class:"title"}, clean === total ? "듣기 문제를 모두 풀었어요" : `${total}개 중 ${clean}개를 도움 없이 풀었어요`),
    h("p",{class:"muted"}, `+${xp} XP${earRate() == null ? "" : " · 이전 듣기 문제 " + earRate() + "%"}`),
    h("p",{class:"ctx"}, "문제 풀이 기록이며 듣기 능력 판정은 아니에요. 필요한 부분은 다시 듣거나 도움을 사용할 수 있어요.")));
  const recap = h("section",{class:"card-s",style:"display:block"}, h("h2",{class:"sec-h"},"오늘 들은 말"), h("p",{class:"tapnote"},"모르는 단어를 눌러 단어장에 담아요"));
  e.scenes.forEach(sc => sc.lines.forEach(l => recap.append(h("div",{class:"sub-line"}, h("div",{class:"row",style:"justify-content:space-between;flex-wrap:nowrap"}, h("p",{class:"prompt-en",style:"margin:0"}, tapText(l.en, {en:l.en, ko:l.ko})), speakBtn(l.en, "듣기")), h("p",{class:"ctx"}, l.ko)))));
  app.append(recap);
  const again = h("button",{class:"ghost",type:"button",onclick:()=>{ sfx("tap"); startEpisode(e); }},"다시 듣기");
  const go = h("button",{class:"primary",onclick:()=>{ sfx("tap"); if (nextEp) startEpisode(nextEp); else { abroad = null; location.hash = "#abroad"; route(); } }}, nextEp ? `${idx+2}화 · ${nextEp.t}` : "에피소드 목록");
  actionBar(again, go);
  abroad = null; setTimeout(flushCelebration, 600);
}

function renderCafeReply(){
  const app = $("#app"); app.replaceChildren(); hush(); abroad = null;
  const box = h("section",{class:"task"}); app.append(box);
  header(box, "바리스타에게 영어로 답해 볼래?");
  box.append(h("p",{class:"prompt-ko"},"아몬드 우유로 아이스 라떼를 주문해 보세요."),
    h("div",{class:"row"}, speakBtn("Hot or iced?","질문 다시 듣기")));
  const example = "An iced latte with almond milk, please.";
  answerBox(box, "영어로 답하기", answer => {
    app.querySelector(".actionbar")?.remove();
    const words = toks(answer);
    const order = ["iced","latte","almond"].every(word=>words.includes(word)) && !words.some(word=>["no","not","without","hot"].includes(word));
    box.append(h("section",{class:"card-s",role:"status"},
      h("h2",{class:"sec-h"}, order ? "주문에 필요한 말을 담았어요" : "예문을 듣고 한 번 더 말해 보세요"),
      h("p",{class:"prompt-en"}, example), h("div",{class:"row"}, speakBtn(example,"예문 듣기")),
      h("button",{class:"ghost",type:"button",onclick:renderCafeReply},"다시 답하기")));
    actionBar(h("button",{class:"primary",onclick:()=>{ location.hash="#talk-cafe"; }},"AI 상황극에서 더 말하기"),
      h("button",{class:"ghost",onclick:()=>{ location.hash="#home"; }},"홈으로"));
  });
  box.append(h("button",{class:"ghost",type:"button",onclick:()=>{ location.hash="#home"; }},"말하기 건너뛰고 홈으로"));
}
