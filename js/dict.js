/* 재잘 · on-device dictionary search over every word (English or Korean meaning, forms, one-typo tolerance) and every chunk.
   Classic script: shares globals with the other js/ files, loaded in order by index.html; call functions from later files only inside functions, never at load time. */
"use strict";
let DICT_INDEX = null;
/* A lookup is made only after a deliberate tap. Treat external HTML as untrusted. */
async function lookupKoreanWiktionary(term){
  if (!/^[a-z][a-z' -]{1,59}$/.test(term)) return null;
  const url = new URL("https://ko.wiktionary.org/w/api.php");
  Object.entries({action:"parse",page:term,prop:"text",format:"json",formatversion:"2",origin:"*"}).forEach(([k,v])=>url.searchParams.set(k,v));
  const controller = new AbortController(), timer = setTimeout(()=>controller.abort(),8000);
  try {
    const response = await fetch(url,{signal:controller.signal,credentials:"omit"});
    if (!response.ok) throw new Error("lookup failed");
    const data = await response.json(); if (!data.parse || typeof data.parse.text !== "string") return null;
    const doc = new DOMParser().parseFromString(data.parse.text,"text/html");
    const heading = [...doc.querySelectorAll("h2")].find(el=>el.id === "영어" || el.textContent.trim() === "영어");
    if (!heading) return null;
    let node = heading.closest(".mw-heading") || heading, pos = "", meanings = [];
    while ((node = node.nextElementSibling)) {
      if (node.matches("h2, .mw-heading2")) break;
      const section = node.matches("h3") ? node : node.querySelector(":scope > h3");
      if (section) { pos = section.textContent.replace(/\[.*?\]/g,"").trim(); continue; }
      if (node.tagName !== "OL") continue;
      for (const item of node.children) {
        if (item.tagName !== "LI") continue;
        const copy = item.cloneNode(true); copy.querySelectorAll("ul,ol,sup,script,style,.reference,.error").forEach(el=>el.remove());
        const text = copy.textContent.replace(/\s+/g," ").trim().slice(0,200);
        if (/[가-힣]/.test(text) && text && !meanings.includes(text)) meanings.push(text);
      }
      if (meanings.length) break;
    }
    if (!meanings.length) return null;
    return {w:term,pos:pos || "표현",ko:meanings.slice(0,3).join(" · "),band:3,forms:[],parts:[],story:"",idiom:false,frequencyUnknown:true,source:"wiktionary",sourceUrl:"https://ko.wiktionary.org/wiki/"+encodeURIComponent(data.parse.title || term)};
  } finally { clearTimeout(timer); }
}
function onlineLookupControl(term, onFound){
  const status = h("p",{class:"ctx",role:"status"},"온라인 검색을 누르면 검색어가 위키낱말사전에 전송돼요.");
  const button = h("button",{class:"ghost",type:"button"},"온라인에서 한국어 뜻 찾기");
  button.onclick = async () => { button.disabled = true; status.textContent = "찾는 중이에요…";
    try { const result = await lookupKoreanWiktionary(term);
      if (!document.contains(button)) return;
      if (!result) { status.textContent = "한국어 뜻을 찾지 못했어요."; return; }
      S.wordCache = S.wordCache || {}; S.wordCache[term] = result; save(); onFound(result);
    } catch(e) { if (document.contains(button)) status.textContent = "검색하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요."; }
    finally { if (document.contains(button)) button.disabled = false; }
  };
  return h("div",{},status,button);
}
function dictIndex(){
  if (DICT_INDEX) return DICT_INDEX;
  DICT_INDEX = { words: Object.values(WORDS).map(e => ({e, en:e.w, ko:String(e.ko||"").toLowerCase()})),
    chunks: allCards().map(c => ({c, en:c.en.toLowerCase(), ko:c.ko||""})) };
  return DICT_INDEX;
}
/* true when a and b differ by at most one insertion, deletion, substitution or swap of neighbours (recieve → receive) */
function oneEdit(a, b){
  if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
  if (la === lb) { const d = []; for (let k = 0; k < la; k++) if (a[k] !== b[k]) d.push(k);
    if (d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]) return true; }
  let i = 0, j = 0, diff = 0;
  while (i < la && j < lb) { if (a[i] === b[j]) { i++; j++; continue; } if (++diff > 1) return false;
    if (la > lb) i++; else if (lb > la) j++; else { i++; j++; } }
  return diff + (la - i) + (lb - j) <= 1;
}
function dictSearch(raw){
  const q = String(raw||"").trim().toLowerCase().replace(/[’]/g,"'"); if (!q) return null;
  const ix = dictIndex(); let words = [], fuzzy = false, chunks;
  if (/[가-힣]/.test(q)) {
    words = ix.words.filter(x => x.ko.includes(q)).sort((a,b) => (b.ko.startsWith(q) - a.ko.startsWith(q)) || a.e.band - b.e.band || a.en.length - b.en.length).map(x => x.e);
    chunks = ix.chunks.filter(x => x.ko.includes(q));
  } else {
    /* an inflected form finds its headword: listed forms first, then common endings (borrowed → borrow, studies → study) */
    const stems = [q, q.replace(/ies$/,"y"), q.replace(/(ed|es|s|ing|er|est)$/,""), q.replace(/(d|ing)$/,""), q.replace(/(.)\1(ed|ing)$/,"$1"), q.replace(/ing$/,"e")];
    const owner = /^[a-z'-]+$/.test(q) ? stems.map(x => WORD_FORM.get(x) || WORDS[x]).find(Boolean) || null : null;
    words = ix.words.filter(x => x.en.startsWith(q)).sort((a,b) => (a.en === q ? -1 : b.en === q ? 1 : 0) || a.e.band - b.e.band || a.en.length - b.en.length).map(x => x.e);
    const cached = (S.wordCache||{})[q]; if (cached && !words.some(e=>e.w === q)) words.unshift(cached);
    if (owner && !words.includes(owner)) words.unshift(owner);
    if (!words.length && q.length >= 4) { words = ix.words.filter(x => oneEdit(x.en, q)).map(x => x.e); fuzzy = words.length > 0; }
    chunks = q.length >= 2 ? ix.chunks.filter(x => x.en.includes(q)) : [];
  }
  const phrases = q.length >= 2 ? PHRASE_ENTRIES.filter(([en,ko])=>en.includes(q) || ko.includes(q)).slice(0,20) : [];
  return {q, words: words.slice(0, 30), moreWords: Math.max(0, words.length - 30), chunks: chunks.slice(0, 20).map(x => x.c), moreChunks: Math.max(0, chunks.length - 20), phrases, fuzzy};
}
/* the search box on top of 표현함; results replace the list while there is a query */
function dictSearchBox(body){
  const input = h("input",{type:"search",class:"dict-q",placeholder:"단어·표현 검색 (영어 또는 한글 뜻)","aria-label":"사전 검색",autocomplete:"off",autocapitalize:"off",spellcheck:"false",enterkeyhint:"search"});
  const out = h("div",{class:"dict-out",id:"dict-results","aria-live":"polite"});
  let timer = null;
  const draw = () => {
    const r = dictSearch(input.value); out.replaceChildren(); body.hidden = !!r; if (!r) return;
    out.append(h("p",{class:"ctx"}, `단어 ${r.words.length + r.moreWords}개 · 표현 ${r.chunks.length + r.moreChunks + r.phrases.length}개` + (r.fuzzy ? " · 비슷한 철자로 찾았어요" : "")));
    if (r.words.length) out.append(h("div",{class:"cards"}, ...r.words.map(e => h("button",{class:"card dict-row",type:"button","data-w":e.w,onclick:()=>{ sfx("tap"); openWord(e.w); }},
      h("div",{class:"en"}, e.w, " ", e.ipa ? h("span",{class:"ipa",style:"font-size:13px;font-weight:400"}, e.ipa) : "", hasWord(e.w) ? h("span",{class:"chip ok",style:"margin-left:6px;font-weight:400"},"담음") : ""),
      h("div",{class:"ko"}, `${e.pos} · ${e.ko}`)))));
    if (r.chunks.length) out.append(h("h2",{class:"sec-h"},"표현"), h("div",{class:"cards"}, ...r.chunks.map(c => h("button",{class:"card dict-row",type:"button",onclick:()=>say(c.en,1),"aria-label":c.en+" 듣기"},
      h("div",{class:"en"}, c.en), h("div",{class:"ko"}, `${c.ko} · ${c.tag} ${c.lvl}`)))));
    if (r.phrases.length) out.append(h("h2",{class:"sec-h"},"숙어·구동사"), h("div",{class:"cards"}, ...r.phrases.map(([en,ko])=>h("button",{class:"card dict-row",type:"button","data-phrase-search":en,onclick:()=>savePhrase(en,ko)}, h("div",{class:"en"},en),h("div",{class:"ko"},ko+" · 표현함에 담기")))));
    const asWord = /^[a-z][a-z' -]{1,59}$/.test(r.q);
    if (!r.words.length && !r.chunks.length && !r.phrases.length) out.append(h("p",{class:"muted"}, "찾는 단어가 내장 사전에 없어요."));
    if (asWord && !r.words.some(e=>e.w === r.q)) out.append(onlineLookupControl(r.q, () => { if (input.value.trim().toLowerCase() === r.q) openWord(r.q); }));
  };
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(draw, 120); });
  input.addEventListener("keydown", e => { if (e.key === "Escape") { input.value = ""; draw(); } });
  return h("div",{class:"dict-box"}, input, out);
}
