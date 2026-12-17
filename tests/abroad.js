// 해외살이 (ears first) and recorded voices: clip lookup, files on disk, episode flow, help ladder, unlocks, ear stats.
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const file = 'file://' + process.argv[2], out = process.argv[3], root = path.dirname(process.argv[2]);
const R = {}; const errs = []; let b;
const ok = (name, cond, extra) => { R[name] = cond ? 'PASS' : 'FAIL ' + JSON.stringify(extra ?? ''); };

async function open(state, hash = '', {unified = false} = {}) {
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(s => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('malmun.v1', JSON.stringify(s)); sessionStorage.setItem('seeded', '1'); } }, { onboarded: true, ...state });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND|net::|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  /* midday clock: before 7am or after 11pm a time-of-day badge celebration would cover the screen */
  await p.clock.install({ time: new Date(2026, 10, 18, 12, 0, 0) }); await p.clock.resume();
  await p.goto(file + hash); await p.waitForTimeout(600);
  /* playback is not under test here: make every line finish at once */
  // Explicitly exercise the retained legacy fallback unless this case opts in
  // to the unified renderer. The app normally uses the unified renderer.
  await p.evaluate(({unified,hash}) => { window.say = async () => true; if (!unified) { window.startUnifiedEpisode = undefined; window.unifiedCurriculumPlan = undefined; if (hash) { history.replaceState(null, '', hash); route(); } } }, {unified,hash});
  return { p, ctx };
}
// plays one scene: optional wrong pick first, optional help presses, then the right answer
async function scene(p, i, { wrong = false, help = 0 } = {}) {
  const right = await p.evaluate(i => abroad.e.scenes[i].opts.find(o => o[1] === true)[0], i);
  for (let k = 0; k < help; k++) await p.click('[data-act="help"]');
  if (wrong) { const w = await p.evaluate(i => abroad.e.scenes[i].opts.find(o => o[1] !== true)[0], i); await p.click(`.opt:text-is("${w}")`); }
  await p.waitForFunction(() => abroad.cur.heard);
  await p.click(`.opt:text-is("${right}")`);
  await p.waitForSelector('.fb'); await p.click('.fb button.primary'); await p.waitForTimeout(150);
}

(async () => {
  b = await chromium.launch();

  // 1) every manifest entry has its files, and lookups find sentences, words and episode lines
  { const src = ['content.js', 'content-abroad.js', 'audio/manifest.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
    const { AUDIO, DECK, WORDS, EPISODES } = new Function(src + ';return {AUDIO, DECK, WORDS, EPISODES};')();
    const missing = Object.entries(AUDIO).flatMap(([k, v]) => [...v].map(i => `audio/${k}-${i}.m4a`)).filter(f => !fs.existsSync(path.join(root, f)));
    ok('clip_files_exist', missing.length === 0, missing.slice(0, 5));
    const lines = EPISODES.flatMap(e => e.scenes.flatMap(s => s.lines));
    const { p, ctx } = await open({});
    const r = await p.evaluate(({ deck, words, lines }) => ({
      deck: deck.filter(t => !clipFor(t)).length, words: words.filter(w => !clipFor(w)).length, lines: lines.filter(t => !clipFor(t)).length,
      cap: clipFor('Hello'.toUpperCase() === 'HELLO' ? 'Coffee' : ''), none: clipFor('This sentence was never recorded.'),
      alt: hasAltVoice(deck[0]) && clipFor(deck[0]) !== clipFor(deck[0], true) }),
      { deck: DECK.map(c => c.en), words: Object.keys(WORDS), lines: lines.map(l => l.en) });
    ok('clip_lookup_all_content', r.deck === 0 && r.words === 0 && r.lines === 0, r);
    ok('clip_lookup_word_case_and_unknown', /^audio\/x[0-9a-z]+-\d\.m4a$/.test(r.cap || '') && r.none === null, r);
    ok('clip_second_voice', r.alt, r);
    const ctas = await p.$$eval('.cta', c => c.map(x => x.innerText.split(String.fromCharCode(10))[0]));
    ok('home_unified_learning', (await p.locator('.daily-plan .cta').innerText()).includes('듣고 답하며 필요한 표현을 익혀요'), ctas);
    await p.click('nav.tabs a[data-tab="explore"]');
    // The navigation click updates the hash; rendering happens in the later
    // hashchange event. count() is immediate and must not race that event.
    await p.waitForSelector('[data-explore="course"]', { state: 'visible' });
    const resources = { course: await p.locator('[data-explore="course"]').count(), listen: await p.locator('[data-explore="listen"]').count() };
    ok('single_curriculum_navigation', resources.course === 1 && resources.listen === 0, resources);
    await p.click('[data-explore="course"]'); await p.waitForTimeout(400);
    ok('practice_tab_opens_curriculum', await p.evaluate(() => location.hash === '#course' && document.querySelector('nav.tabs a[data-tab="explore"]').getAttribute('aria-current') === 'page'));
    await p.evaluate(() => { location.hash = '#me'; }); await p.waitForTimeout(500);
    ok('me_device_chips', (await p.textContent('[data-note="device"]')).includes('미리 생성한 합성 음성'));
    await ctx.close(); }

  // 2) episode list: A1 learner sees the first episode open and A2+ ones locked
  { const { p, ctx } = await open({ level: 'A1' }, '#abroad');
    const originalViewport = p.viewportSize();
    await p.setViewportSize({ width: 320, height: 700 });
    const ticket = await p.evaluate(() => {
      const destination = document.querySelector('.pass-row>div:last-child').getBoundingClientRect();
      const stub = document.querySelector('.pass-stub').getBoundingClientRect();
      return { destinationRight: destination.right, stubLeft: stub.left, scrollWidth: document.documentElement.scrollWidth, width: innerWidth };
    });
    ok('narrow_ticket_destination_visible', ticket.destinationRight <= ticket.stubLeft && ticket.scrollWidth === ticket.width, ticket);
    await p.setViewportSize(originalViewport);
    const st = await p.$$eval('[data-ep]', bs => bs.map(x => [x.dataset.ep, x.disabled]));
    ok('ep_list', st.length === 9 && st[0][1] === false && st.find(x => x[0] === 'beginner-a1')[1] === false && st.find(x => x[0] === 'neighbor')[1] === true, st);
    await p.screenshot({ path: out + '/ab-list.png' });
    // 3) play episode 1: a wrong pick shows what went wrong; the first scene is then not "by ear"
    await p.click('[data-ep="arrive"]'); await p.waitForTimeout(200);
    ok('scene_no_subtitles_first', !(await p.$('.subs')) && !!(await p.$('.listen-card')));
    const right = await p.evaluate(() => abroad.e.scenes[0].opts.find(o => o[1] === true)[0]);
    const wrong = await p.evaluate(() => abroad.e.scenes[0].opts.find(o => o[1] !== true));
    await p.click(`.opt:text-is("${wrong[0]}")`);
    ok('wrong_shows_consequence', (await p.textContent('.conseq')).includes(wrong[1].slice(0, 10)) && !(await p.$('.fb')));
    await p.screenshot({ path: out + '/ab-wrong.png' });
    await p.waitForFunction(() => abroad.cur.heard);
    await p.click(`.opt:text-is("${right}")`); await p.waitForSelector('.fb');
    ok('right_reveals_subtitles', (await p.$$('.fb .sub-line')).length >= 1 && (await p.textContent('.fb')).includes('귀 팁'));
    await p.screenshot({ path: out + '/ab-solved.png' });
    await p.click('.fb button.primary'); await p.waitForTimeout(150);
    // help ladder on scene 2: slow, keys, subtitles, translation
    for (let k = 0; k < 4; k++) await p.click('[data-act="help"]');
    ok('help_ladder', !!(await p.$('.keys')) && !!(await p.$('.subs .prompt-en')) && !!(await p.$('.subs.ko')) && !(await p.$('[data-act="help"]')));
    await p.screenshot({ path: out + '/ab-help.png' });
    const right2 = await p.evaluate(() => abroad.e.scenes[1].opts.find(o => o[1] === true)[0]);
    await p.waitForFunction(() => abroad.cur.heard);
    await p.click(`.opt:text-is("${right2}")`); await p.waitForSelector('.fb'); await p.click('.fb button.primary'); await p.waitForTimeout(150);
    // one "say that again" is free; a second replay is recorded; the slower replay counts as help
    await p.click('.listen-card .speak.jumbo'); await scene(p, 2);
    await p.click('.listen-card .speak.jumbo'); await p.click('.listen-card .speak.jumbo');
    ok('replay_note', (await p.textContent('.listen-card')).includes('여러 번 들었어요'));
    await scene(p, 3);
    const N = await p.evaluate(() => abroad.e.scenes.length), lines = await p.evaluate(() => abroad.e.scenes.reduce((n, s) => n + s.lines.length, 0));
    for (let i = 4; i < N; i++) await scene(p, i, { help: i === 4 ? 1 : 0 });
    await p.waitForTimeout(300);
    const ear = await p.evaluate(() => S.ear), clean = N - 5 + 1, want = '0010' + '0' + '1'.repeat(N - 5);
    ok('episode_end_stats', ear.eps.arrive.best === clean && ear.clean === clean && ear.scenes === N && ear.firstListens.join('') === want, { ear, want });
    ok('episode_end_screen', (await p.textContent('.celebrate')).includes(`${clean}개를 도움 없이`) && (await p.$$('.card-s .sub-line')).length === lines);
    await p.screenshot({ path: out + '/ab-end.png', fullPage: true });
    // 4) replaying improves the episode best without changing first-listen results
    await p.waitForTimeout(700); await p.evaluate(() => closeSheet()); /* a badge popup (e.g. early bird before 7am) can cover the end screen */
    await p.click('.actionbar .ghost'); await p.waitForTimeout(200);
    for (let i = 0; i < N; i++) await scene(p, i);
    await p.waitForTimeout(300);
    const ear2 = await p.evaluate(() => ({ e: S.ear, open: epUnlocked(1) }));
    ok('replay_counts_improvement_only', ear2.e.clean === N && ear2.e.eps.arrive.best === N && ear2.e.eps.arrive.plays === 2 && ear2.e.firstListens.length === N && ear2.open, ear2);
    await ctx.close(); }

  // 5) a B1 learner can start every episode up to B1 right away; B2 ones wait for the one before
  { const { p, ctx } = await open({ level: 'B1' }, '#abroad');
    const st = await p.evaluate(() => [...document.querySelectorAll('[data-ep]')].map((x, i) => [EPISODES[i].lvl, x.disabled]));
    ok('level_unlocks', st.every(([l, d], i) => i === 0 || d === (l === 'B2' || l === 'C1')), st);
    const recommendations=[];
    for (const level of ['A1','A2','B1','B2','C1']) { await p.evaluate(l=>{S.level=l;route();},level);recommendations.push([level,await p.locator('#app > .cta.alt').first().innerText()]); }
    ok('common_level_listening_recommendations',recommendations.every(([level,text])=>text.includes(level+' 기준 추천 · '+level)),recommendations);
    await p.evaluate(()=>{S.level='A1';route();});
    await p.locator('#app > .cta.alt').first().click();
    ok('beginner_recommended_starts',await p.evaluate(()=>abroad && abroad.e.id==='beginner-a1'));
    await scene(p,0);
    await ctx.close(); }

  // A failed clip permits progress without earning a listening result.
  { const { p, ctx } = await open({ level: 'A1' }, '#abroad');
    await p.evaluate(() => { window.say = async () => false; });
    await p.click('[data-ep="arrive"]');
    await p.getByText('음성이 재생되지 않았어요.', { exact: false }).waitFor();
    const right = await p.evaluate(() => abroad.e.scenes[0].opts.find(o => o[1] === true)[0]);
    await p.getByRole('button', { name: right, exact: true }).click();
    ok('failed_audio_excluded', await p.evaluate(() => !abroad.res[0].clean && earRate() === null));
    await ctx.close(); }

  // A finished cafe session offers one listening scene even while the full episode is locked.
  { const { p, ctx } = await open({ level: 'A1' });
    await p.evaluate(() => {
      session = buildSession();
      session.steps = [{ id:'c01', type:'listen' }];
      renderRecap();
    });
    await p.getByRole('button', { name: /카페에서 한 장면 연습하기/ }).click();
    await p.waitForFunction(() => abroad?.quick && abroad.cur.heard);
    const oat = await p.evaluate(() => abroad.e.scenes[0].opts.find(o => o[1] === true)[0]);
    await p.getByRole('button', { name: oat, exact: true }).click();
    await p.getByRole('button', { name: '영어로 답해 보기' }).click();
    await p.locator('#answer').fill('An iced latte with almond milk, please.');
    await p.getByRole('button', { name: '확인', exact: true }).click();
    await p.getByText('주문에 필요한 말을 담았어요').waitFor();
    await p.getByRole('button', { name: 'AI 상황극에서 더 말하기' }).click();
    await p.locator('.scen button').first().waitFor();
    ok('cafe_recap_to_talk', (await p.locator('.scen button').first().innerText()).includes('카페에서 주문하기'));
    await ctx.close(); }

  // The old episode URL redirects to the shared curriculum. Starting its
  // original cafe scene opens the same complete unit and preserves old data.
  { const prior={clean:2,scenes:3,eps:{arrive:{best:2,plays:1,t:12}},firstListens:[1,0,1],seen:{'arrive:0':true}};
    const {p,ctx}=await open({level:'B1',ear:prior},'#abroad',{unified:true});
    ok('legacy_bookmark_opens_course',await p.evaluate(()=>location.hash==='#course'));
    await p.evaluate(()=>startUnifiedEpisode(EPISODES.find(e=>e.id==='cafe')));
    await p.waitForSelector('.conversation-task textarea[aria-label="직접 답하기"]');
    ok('episode_uses_unified_session',await p.evaluate(()=>session?.storyUnit && session.unit.id==='B1·카페·식당' && session.steps.length===unifiedCurriculumPlan(session.unit.id).steps.length));
    ok('unified_first_scene_hidden_transcript',await p.evaluate(()=>document.querySelector('#conversation-transcript')?.hidden===true));
    await p.locator('.conversation-help > summary').click();
    await p.locator('.scene-understanding > summary').click();
    const right=await p.evaluate(()=>EPISODES.find(e=>e.id==='cafe').scenes[0].opts.find(x=>x[1]===true)[0]);
    await p.locator('.scene-understanding').getByRole('button',{name:right,exact:true}).click();
    ok('listening_check_is_optional_and_not_skill_score',(await p.locator('.scene-understanding').innerText()).includes('듣기 능력 점수는 아니에요'));
    const count=await p.evaluate(()=>session.steps.length);
    for(let turn=0;turn<count;turn++){
      await p.getByRole('button',{name:'상대의 말 듣기',exact:true}).click();
      await p.locator('textarea[aria-label="직접 답하기"]').fill('Yes, please.');
      await p.getByRole('button',{name:'내 답 확인하기'}).click();
      const next=p.locator('.actionbar button').last();
      if(await next.isDisabled()) await p.locator('[aria-label="대화 방향 선택"] button').last().click();
      await next.click();
    }
    await p.locator('.recap-title').waitFor();
    const state=await p.evaluate(()=>({ear:S.ear,unit:getUnifiedUnitProgress('B1·카페·식당'),episode:getUnifiedEpisodeProgress('cafe'),history:S.integratedHistory[0]}));
    ok('unified_episode_preserves_past_quiz',JSON.stringify(state.ear)===JSON.stringify(prior),state.ear);
    ok('unified_unit_and_episode_participation',state.unit.completed && state.episode.completed,state);
    ok('unified_listen_and_input_recorded_separately',state.history?.listen.length===count && state.history.listen.every(x=>x.heard) && state.history.speak.length===count && state.history.speak.every(x=>x.mode==='text'),state.history);
    ok('unified_text_is_not_speech',(await p.locator('#integrated-result').innerText()).includes('입력한 답은 말하기 미완료'));
    await ctx.close(); }

  // A failed recording must show the transcript and never count as heard.
  { const {p,ctx}=await open({level:'A1'},'',{unified:true});
    await p.evaluate(()=>{window.say=async()=>false;startUnifiedEpisode(EPISODES.find(e=>e.id==='beginner-a1'));});
    await p.getByRole('button',{name:'상대의 말 듣기',exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('#conversation-transcript') && !document.querySelector('#conversation-transcript').hidden);
    await p.locator('textarea[aria-label="직접 답하기"]').fill('Iced, please.');
    await p.getByRole('button',{name:'내 답 확인하기'}).click();await p.getByRole('button',{name:'다음 대화',exact:true}).click();
    ok('unified_failed_audio_not_heard',await p.evaluate(()=>session.integrated.listen[0].heard===false && session.integrated.listen[0].shown===true));
    await ctx.close(); }

  // An interrupted unit resumes its exact step without persisting a draft.
  { const {p,ctx}=await open({level:'A1'},'',{unified:true});
    await p.evaluate(()=>startUnifiedEpisode(EPISODES.find(e=>e.id==='beginner-a1')));
    await p.locator('textarea[aria-label="직접 답하기"]').fill('Iced, please.');
    await p.getByRole('button',{name:'내 답 확인하기'}).click();await p.getByRole('button',{name:'다음 대화',exact:true}).click();
    await p.locator('textarea[aria-label="직접 답하기"]').fill('private unfinished draft');
    await p.getByRole('button',{name:'그만하기'}).click();await p.locator('.daily-plan').waitFor();
    const checkpoint=await p.evaluate(()=>({id:S.pendingSession?.unit?.id,i:S.pendingSession?.i,stored:JSON.stringify(S)}));
    ok('unified_episode_checkpoint',checkpoint.id==='A1·카페·식당' && checkpoint.i===1 && !checkpoint.stored.includes('private unfinished draft'),checkpoint);
    await p.locator('.daily-plan .cta').click();
    await p.waitForFunction(()=>session?.unit?.id==='A1·카페·식당' && session.i===1);
    ok('unified_episode_resume',await p.locator('textarea[aria-label="직접 답하기"]').inputValue()==='');
    await ctx.close(); }

  // A quick scene must not be promoted to unit or episode completion.
  { const {p,ctx}=await open({level:'B1'},'',{unified:true});
    await p.evaluate(()=>{location.hash='#abroad-cafe';});
    await p.waitForFunction(()=>session?.unit?.id==='B1·카페·식당' && session?.unifiedQuick===true);
    await p.locator('textarea[aria-label="직접 답하기"]').fill('Iced with almond milk, please.');
    await p.getByRole('button',{name:'내 답 확인하기'}).click();await p.getByRole('button',{name:'대화 마치기'}).click();
    await p.locator('.recap-title').waitFor();
    ok('quick_scene_is_not_full_episode',await p.evaluate(()=>!getUnifiedUnitProgress('B1·카페·식당').completed && !getUnifiedEpisodeProgress('cafe').completed));
    await ctx.close(); }

  // The quick link stays at the learner's common level when the B1 original
  // episode would otherwise raise or lower the task's language level.
  { const {p,ctx}=await open({level:'A1'},'',{unified:true});
    await p.evaluate(()=>{location.hash='#abroad-cafe';});
    await p.waitForFunction(()=>session?.unit?.id==='A1·카페·식당');
    ok('quick_scene_respects_common_level',await p.evaluate(()=>session.unit.lvl==='A1' && !session.unifiedEpisode));
    await ctx.close(); }

  await b.close();
  const fails = Object.entries(R).filter(([, v]) => v !== 'PASS');
  console.log(JSON.stringify({ R, errs, fails: fails.length }, null, 1));
})();
