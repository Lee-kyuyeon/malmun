const { chromium, devices } = require('playwright');
const assert = require('assert');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('malmun.v1')) localStorage.setItem('malmun.v1', JSON.stringify({onboarded:true})); } catch(e){} }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(500);
  // The filter only suppresses unusable model output; accepting a suggestion is not proof it is correct.
  const filteredSuggestions = await p.evaluate(() => ({
    noNote: acceptCorrection('I need ticket', 'I need a ticket', ''),
    punctuationNote: acceptCorrection('I need ticket', 'I need a ticket', '...'),
    placeholderNote: acceptCorrection('I need ticket', 'I need a ticket', 'N/A'),
    nonTextNote: acceptCorrection('I need ticket', 'I need a ticket', {text:'설명'}),
    punctuationOnlyEdit: acceptCorrection('I need a ticket', 'I need a ticket!', '문장 부호 확인'),
    emptyEdit: acceptCorrection('I need a ticket', '...', '다시 확인해요'),
    explainedEdit: acceptCorrection('I need ticket', 'I need a ticket', '관사를 확인해요')
  }));
  assert.deepStrictEqual(filteredSuggestions, {noNote:false, punctuationNote:false, placeholderNote:false, nonTextNote:false, punctuationOnlyEdit:false, emptyEdit:false, explainedEdit:true});
  // 1) self-reported shadowing must not touch the memory model
  const shadow = await p.evaluate(() => {
    session = {steps:[{type:"shadow",id:"c01"}], i:0, combo:0, xp:0, right:0, total:0, misses:{}, retried:new Set(), started:Date.now(), done:false};
    const before = JSON.stringify(S.cards.c01||null); const box = document.createElement("section"); document.body.append(box);
    finish(box, cardById("c01"), {type:"shadow",id:"c01"}, 1, 6000, null, {selfReport:true});
    return {before, after: JSON.stringify(S.cards.c01||null), total: session.total, xp: session.xp};
  });
  // 2) talk flow with a scripted engine
  await p.evaluate(() => {
    const Q = [
      {reply:"Hi there! What can I get you today?", reply_ko:"안녕하세요! 뭐 드릴까요?", corrected:"", suggestions:["Can I get a latte?","What do you recommend?"], missions_done:[]},
      {reply:"Sure! What size would you like?", reply_ko:"사이즈는요?", corrected:"I want an americano.", note_ko:"모음 앞에 오는 관사를 확인해 보세요", error_type:"article", missions_done:[0], suggestions:["Large, please."]},
      {reply:"Great. For here or to go?", reply_ko:"드시고 가세요?", corrected:"Can you tell me where the station is?", note_ko:"x", error_type:"other", missions_done:[0,1], suggestions:["To go, please."]},
      {reply:"Here you go. Have a nice day!", reply_ko:"여기요", corrected:"For here, please.", note_ko:"정중한 한 단어를 붙여 보세요", error_type:"word_choice", missions_done:[0,1,2], end:true, suggestions:[]},
      {summary_ko:"주문을 끝까지 해냈어요.", strength_ko:"짧고 분명했어요.", fix_ko:"관사 a/an을 챙기세요. 예: an americano", chunks:[{en:"What size would you like?",ko:"사이즈는요?"},{en:"For here or to go?",ko:"드시고 가세요?"},{en:"Have a nice day!",ko:"좋은 하루 되세요"}], corrections_ko:["아메리카노 주세요.","여기서 먹을게요."]}
    ];
    window.__calls = [];
    llm.engine = { chat:{ completions:{ create: async (req) => { window.__calls.push(req.messages[1].content); const r = Q.shift(); return {choices:[{message:{content: JSON.stringify(r)}}]}; } } } };
    S.errors = {}; S.custom = [];
    startTalk(SCENARIOS[0]);
  });
  await p.waitForTimeout(300);
  const send = async (txt, speechMs) => { await p.fill('#talk-input', txt); if (speechMs) await p.evaluate(ms => { const field = document.querySelector('#talk-input'); field.dataset.speechMs = String(ms); field.dataset.voiceInput = '1'; }, speechMs); await p.click('button.primary:has-text("보내기")'); await p.waitForTimeout(300); };
  await send("I want a americano", 2400);                 // error → prompt, reply held
  const held = await p.evaluate(() => ({pending: !!talk.pendingFix, aiMsgs: document.querySelectorAll('.msg.ai').length, promptShown: !!document.body.innerText.includes("AI가 다른 표현을 제안했어요")}));
  await send("I want an americano", 2000);                // self-repair
  const afterRepair = await p.evaluate(() => ({pending: !!talk.pendingFix, aiMsgs: document.querySelectorAll('.msg.ai').length, repairedNote: document.body.innerText.includes("제안과 비슷하게 다시 표현했어요")}));
  await send("Large please", 1500);                       // meaning-changing "correction" → filtered
  const filtered = await p.evaluate(() => ({pending: !!talk.pendingFix, fb: talk.feedback.length, aiMsgs: document.querySelectorAll('.msg.ai').length}));
  await send("for here");                                 // error → prompt → skip
  await p.click('button:has-text("제안 보고 넘어가기")'); await p.waitForTimeout(300);
  const skipped = await p.evaluate(() => ({fb: talk.feedback.map(f=>[f.type,f.selfRepaired]), recast: document.body.innerText.includes("AI 표현 제안"), errors: S.errors}));
  await p.screenshot({ path: process.argv[3] + '/talk-chat.png', fullPage: true });
  await p.click('button:has-text("피드백 받기")'); await p.waitForTimeout(600);
  const recap = await p.evaluate(() => ({kpis: [...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\n/g,' | ')), checks: document.querySelectorAll('input[type=checkbox]').length, types: [...document.querySelectorAll('.note .chip')].map(c=>c.innerText)}));
  const details = p.locator('details').filter({hasText:'참고 기록 자세히 보기'});
  assert.equal(await details.getAttribute('open'), null, 'model-dependent measures are not presented as headline scores');
  assert(!recap.kpis.some(x=>/WPM|교정 제안이 없던/.test(x)), 'speed and model suggestions must not look like proficiency scores');
  await details.locator('summary').click();
  const limitations = await details.innerText();
  assert(limitations.includes('영어 실력이나 정확도 점수가 아니에요'));
  assert(limitations.includes('제안이 없어도 오류가 있을 수 있어요'));
  assert(limitations.includes('속도는 유창성이나 실력 점수가 아니에요'));
  assert(/약 \d+ WPM/.test(limitations), 'usable speech timing remains available as an estimate');
  assert(await p.getByText('AI가 작성한 참고 피드백이에요. 제안과 설명이 틀릴 수 있으니 뜻을 확인해 주세요.').isVisible());
  assert((await p.getByText('내 답: I want a americano').count()) > 0, 'learner text is retained without marking it wrong');
  await p.locator('input[id^="fix-"]').first().check();
  await p.click('button:has-text("체크한 문장 복습에 넣기")'); await p.waitForTimeout(200);
  const added = await p.evaluate(() => S.custom.map(c=>[c.tag,c.en,c.ko]));
  await p.screenshot({ path: process.argv[3] + '/talk-recap.png', fullPage: true });
  // Missing explanations should neither interrupt the conversation nor accumulate an alleged error.
  await p.evaluate(() => {
    S.errors = {};
    llm.engine = {};
    llmJSON = async () => ({reply:'Here you are.', corrected:'I need a ticket', note_ko:'', error_type:'article', missions_done:[]});
    startTalk(SCENARIOS[0], {en:'How can I help?', ko:'무엇을 도와드릴까요?'});
  });
  await send('I need ticket');
  assert.equal(await p.evaluate(() => !!talk.pendingFix), false, 'unexplained suggestions are withheld');
  assert.deepStrictEqual(await p.evaluate(() => S.errors), {}, 'withheld suggestions do not become error records');
  assert(await p.getByText('Here you are.').isVisible(), 'the dialogue continues when a suggestion is withheld');
  console.log(JSON.stringify({errs, shadow, held, afterRepair, filtered, skipped, recap, added}, null, 1));
  await b.close();
})();
