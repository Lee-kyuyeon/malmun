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
  "A1·온라인·SNS": {id:"A1·온라인·SNS",goal:"메시지와 사진을 주고받기",cards:["x1276m7v","x17m33ek","xs65l02"],turns:[
    {en:"How will you contact me later?",ko:"이따 어떻게 연락할 거야?",answer:"I'll text you.",wrong:["The station is nearby.","A coffee, please."]},
    {en:"What do you want to ask about your message?",ko:"보낸 메시지에 대해 무엇을 물어보고 싶어?",answer:"Did you see my message?",wrong:["I'm from Korea.","The light is broken."]},
    {en:"I have a picture from the trip.",ko:"여행에서 찍은 사진이 있어.",answer:"Send me a photo.",wrong:["I have a headache.","See you at seven."]}
  ]},
  "A2·온라인·SNS": {id:"A2·온라인·SNS",goal:"사진과 링크를 주고받고 사진에 태그 부탁하기",cards:["x1mv67ug","xpicaa","xdfvl4t"],turns:[
    {en:"I found the website we discussed.",ko:"우리 이야기했던 웹사이트를 찾았어.",answer:"Can you send me the link?",wrong:["The train leaves at noon.","I have a reservation."]},
    {en:"Could you share the pictures from yesterday?",ko:"어제 찍은 사진을 보내 줄 수 있어?",answer:"I'll send you the photos later.",wrong:["I have a sore throat.","The room key doesn't work."]},
    {en:"I'm posting our group photo.",ko:"우리 단체 사진을 올릴게.",answer:"Can you tag me in the photo?",wrong:["Can I check in early?","The bus is late."]}
  ]},
  "B1·온라인·SNS": {id:"B1·온라인·SNS",goal:"온라인 회의에서 화면과 자료를 공유하기",cards:["x1ltb4dh","xa0lho1","xh706vi"],turns:[
    {en:"I can show everyone the document.",ko:"모두에게 문서를 보여 줄 수 있어요.",answer:"Can you share your screen?",wrong:["My flight was delayed.","I'd like to return this."]},
    {en:"How will everyone get the link?",ko:"모두가 링크를 어떻게 받을 수 있나요?",answer:"I'll share the link in the chat.",wrong:["I've been swamped with work.","I'm allergic to peanuts."]},
    {en:"There's background noise from one microphone.",ko:"마이크 하나에서 주변 소음이 들려요.",answer:"Could you mute yourself, please?",wrong:["Could we split the bill?","How long is the layover?"]}
  ]},
  "B2·온라인·SNS": {id:"B2·온라인·SNS",goal:"온라인 정보의 신뢰도를 따져 보기",cards:["xq3uepw","x912z92","x10mhol8"],turns:[
    {en:"Do you trust everything you see in your feed?",ko:"피드에 보이는 것을 다 믿어?",answer:"I take what I see on social media with a grain of salt.",wrong:["The item arrived damaged.","Our flight was canceled."]},
    {en:"The article's title seems designed to make people click.",ko:"그 기사의 제목은 사람들이 클릭하도록 유도하는 것 같아.",answer:"That headline is just clickbait.",wrong:["I'd rather wait for a sale.","The hotel looked different online."]},
    {en:"This email asks me to enter my password through a strange link.",ko:"이 이메일은 이상한 링크에서 비밀번호를 입력하라고 해.",answer:"I think it's a phishing email.",wrong:["Let's split the utilities evenly.","The launch date is too early."]}
  ]},
  "C1·온라인·SNS": {id:"C1·온라인·SNS",goal:"공유하기 전 온라인 정보와 출처를 검증하기",cards:["x1sq5k1t","xix3q6x","x154b879"],turns:[
    {en:"Should I share this claim now?",ko:"이 주장을 지금 공유할까?",answer:"I'd hold off sharing it until it's been fact-checked.",wrong:["Our itinerary is flexible.","The menu has a gluten-free option."]},
    {en:"What else should I check before posting?",ko:"게시하기 전에 또 무엇을 확인해야 할까?",answer:"It's worth double-checking the source before you share.",wrong:["Could you explain the chef's special?","Where is the station?"]},
    {en:"These product reviews all use the same unusual wording.",ko:"이 제품 후기들은 모두 똑같은 특이한 표현을 쓰고 있어.",answer:"I suspect the reviews have been manipulated.",wrong:["Let's revisit the project timeline.","I prefer the tasting menu."]}
  ]},
  "A1·취미·여가": {id:"A1·취미·여가",goal:"좋아하는 취미와 할 줄 아는 활동을 말하기",cards:["x1ks6s3s","xyh5i5i","xcejzrv"],turns:[
    {en:"What do you like?",ko:"무엇을 좋아해요?",answer:"I like music.",wrong:["The station is nearby.","I'm from Korea."]},
    {en:"Do you play an instrument?",ko:"악기를 연주해요?",answer:"I play the piano.",wrong:["The light is broken.","A coffee, please."]},
    {en:"What else do you enjoy?",ko:"또 어떤 것을 좋아해요?",answer:"I like reading.",wrong:["I'm nervous.","See you at seven."]}
  ]},
  "A2·취미·여가": {id:"A2·취미·여가",goal:"즐기는 활동을 말하고 함께할 계획을 제안하기",cards:["x3ujyri","x1rpmmv5","x14p5sxe"],turns:[
    {en:"What have you been doing for fun?",ko:"요즘 재미로 무엇을 하고 있어요?",answer:"I'm into hiking these days.",wrong:["The printer isn't working.","I have a reservation."]},
    {en:"I like hiking too.",ko:"저도 등산을 좋아해요.",answer:"Do you want to join us?",wrong:["Can I check in early?","The room key doesn't work."]},
    {en:"What could we do in the summer?",ko:"여름에는 무엇을 하면 좋을까요?",answer:"Let's go to the beach this summer.",wrong:["I have a sore throat.","The deadline is Friday."]}
  ]},
  "B1·취미·여가": {id:"B1·취미·여가",goal:"사진 취미와 즐기는 이유, 필요한 장비를 이야기하기",cards:["xhk3vp2","x1ajuq5t","xjpav1y"],turns:[
    {en:"What have you been enjoying lately?",ko:"요즘 무엇을 즐기고 있어요?",answer:"I've been into photography lately.",wrong:["My flight was delayed.","I'd like to return this."]},
    {en:"Why do you enjoy taking photos?",ko:"사진 찍는 것을 왜 좋아해요?",answer:"It's a good way to clear my head.",wrong:["Could we split the bill?","The room needs repair."]},
    {en:"Are you planning to buy any equipment?",ko:"장비를 살 계획이 있나요?",answer:"I'm saving up for a new camera.",wrong:["I missed my connecting flight.","I need to refill my prescription."]}
  ]},
  "B2·취미·여가": {id:"B2·취미·여가",goal:"취미로 하는 활동의 느낌과 어려움을 설명하기",cards:["xd39ti","xmhqv4x","x1j370xs"],turns:[
    {en:"Have you tried any creative hobbies lately?",ko:"요즘 창작 취미를 해 본 적 있어?",answer:"I've been dabbling in painting.",wrong:["The item arrived damaged.","Our flight was canceled."]},
    {en:"How does painting make you feel?",ko:"그림을 그리면 기분이 어때?",answer:"I find it really therapeutic.",wrong:["Could you waive the delivery fee?","Let's postpone the call."]},
    {en:"Is it easy to learn?",ko:"배우기 쉬워?",answer:"It takes a lot of patience.",wrong:["The steak is overcooked.","The rent is due tomorrow."]}
  ]},
  "C1·취미·여가": {id:"C1·취미·여가",goal:"창작 취미와 그 활동에서 느끼는 성취감을 이야기하기",cards:["x1qykrqj","x13a2wse","x1k3bsba"],turns:[
    {en:"Is there anything you'd like to start doing?",ko:"새로 시작하고 싶은 것이 있어?",answer:"I've been meaning to take up something creative.",wrong:["The hotel doesn't match the description.","I'd like to change the appointment."]},
    {en:"Have you found a creative activity you enjoy?",ko:"즐기는 창작 활동을 찾았어?",answer:"I've rediscovered my love of drawing.",wrong:["The project timeline is ambitious.","Could you explain the menu?"]},
    {en:"What do you enjoy about finishing a drawing?",ko:"그림을 완성하면 어떤 점이 좋아?",answer:"I like the sense of achievement when I finish something.",wrong:["The flight was canceled.","I'd like a refund for the damaged item."]}
  ]},
  "A1·학교·공부": {id:"A1·학교·공부",goal:"모르는 단어의 뜻과 철자를 묻고 천천히 말해 달라고 하기",cards:["x8ilx9e","xj43al","x1ix02y9"],turns:[
    {en:"Do you have a question about this word?",ko:"이 단어에 대해 질문이 있나요?",answer:"What does this word mean?",wrong:["Where is the station?","A coffee, please."]},
    {en:"What else would you like to know?",ko:"또 무엇을 알고 싶나요?",answer:"How do you spell that?",wrong:["I'm from Korea.","It's cold in here."]},
    {en:"I'll explain it now.",ko:"지금 설명할게요.",answer:"Can you say it slowly?",wrong:["I work in sales.","See you at seven."]}
  ]},
  "A2·학교·공부": {id:"A2·학교·공부",goal:"수업에서 질문하고 설명과 답안 확인을 부탁하기",cards:["x1vqny95","x9sfx3a","x10cv73v"],turns:[
    {en:"Does anyone need help?",ko:"도움이 필요한 사람 있나요?",answer:"Can I ask a question?",wrong:["I'm looking for a jacket.","The room key doesn't work."]},
    {en:"What would you like me to do?",ko:"무엇을 해 주면 좋겠어요?",answer:"Could you explain that again?",wrong:["Let's meet tomorrow.","I have a sore throat."]},
    {en:"Have you finished your answer?",ko:"답안을 다 썼나요?",answer:"Can you check my answer?",wrong:["Can I check in early?","The bus is late."]}
  ]},
  "B1·학교·공부": {id:"B1·학교·공부",goal:"에세이 과제의 어려움과 기한·분량을 묻기",cards:["x3gdfke","xzzkgp5","xb0ny5u"],turns:[
    {en:"How is your essay going?",ko:"에세이는 어떻게 진행되고 있나요?",answer:"I'm not sure how to start my essay.",wrong:["My flight was delayed.","I'd like to return this."]},
    {en:"What would help you finish the assignment?",ko:"과제를 끝내려면 어떤 도움이 필요할까요?",answer:"Could I get an extension on the assignment?",wrong:["Could we split the bill?","How long is the layover?"]},
    {en:"Do you have another question about the paper?",ko:"리포트에 대해 다른 질문이 있나요?",answer:"What's the word limit for the paper?",wrong:["Do you have a room tonight?","Can we reschedule the appointment?"]}
  ]},
  "B2·학교·공부": {id:"B2·학교·공부",goal:"강의 내용을 확인하고 풀이 과정을 설명받기",cards:["x1kqp56t","x1tm8jqu","x1t1w3m8"],turns:[
    {en:"What would you like to discuss?",ko:"무엇을 이야기하고 싶으세요?",answer:"I'd like to clarify a point from the lecture.",wrong:["The hotel looked different online.","I want a full refund."]},
    {en:"The explanation seemed difficult to follow.",ko:"설명이 이해하기 어려웠던 것 같네요.",answer:"Can you break it down for me?",wrong:["I'd like a late checkout.","Let's split the utility bills."]},
    {en:"Which part of the solution do you need help with?",ko:"풀이 중 어떤 부분이 어려운가요?",answer:"Could you walk me through how you got that answer?",wrong:["Could you go easy on the salt?","Can we push back the launch?"]}
  ]},
  "C1·학교·공부": {id:"C1·학교·공부",goal:"연구 범위를 조정하고 자료를 추천받기",cards:["x1ga0ftb","x1cvkhua","xgknkut"],turns:[
    {en:"What do you think of the proposed research topic?",ko:"제안된 연구 주제는 어떻게 생각하나요?",answer:"It's a fascinating topic, but the scope is too broad.",wrong:["The room doesn't match the description.","I'd prefer a different hotel."]},
    {en:"How could we make the project manageable?",ko:"연구를 감당할 수 있는 규모로 만들려면 어떻게 할까요?",answer:"Could we narrow down the research question?",wrong:["Would you waive the delivery fee?","Can we postpone our appointment?"]},
    {en:"What else do you need to get started?",ko:"시작하려면 또 무엇이 필요한가요?",answer:"Could you point me toward some reliable sources?",wrong:["I'd rather rent for now.","The food isn't cooked through."]}
  ]},
  "A1·집·생활": {id:"A1·집·생활",goal:"집 안의 불편함을 말하고 도움을 요청하기",cards:["xmrr7az","xtmnzy4","x1nn9w6h"],turns:[
    {en:"How does the room feel?",ko:"방 안이 어때?",answer:"It's cold in here.",wrong:["The train is late.","I work in sales."]},
    {en:"What would you like me to do?",ko:"내가 어떻게 해 줄까?",answer:"Please close the door.",wrong:["A coffee, please.","I'm from Korea."]},
    {en:"Is anything else wrong?",ko:"다른 불편한 곳도 있어?",answer:"The light is broken.",wrong:["See you at seven.","I'm nervous."]}
  ]},
  "A2·집·생활": {id:"A2·집·생활",goal:"집안일을 나눠 하고 식사 준비 부탁하기",cards:["xlflx4l","x6fzevi","xzutink"],turns:[
    {en:"Who can take out the trash?",ko:"누가 쓰레기를 버릴 수 있어?",answer:"I'll take out the trash.",wrong:["The train leaves at noon.","I have a reservation."]},
    {en:"What about the laundry?",ko:"빨래는 어떻게 할까?",answer:"I'll do the laundry.",wrong:["I have a sore throat.","I'm looking for a jacket."]},
    {en:"Dinner is almost ready. Do you need any help?",ko:"저녁이 거의 다 됐어. 도와줄까?",answer:"Can you set the table?",wrong:["Can I check in early?","The room key doesn't work."]}
  ]},
  "B1·집·생활": {id:"B1·집·생활",goal:"집의 누수 문제를 알리고 수리 일정을 묻기",cards:["x1iove4n","x1uc0zy5","xfhkgdz"],turns:[
    {en:"Hello, how can I help you?",ko:"안녕하세요, 어떻게 도와드릴까요?",answer:"I'd like to report a problem with my apartment.",wrong:["I missed my connecting flight.","I'd like to return this."]},
    {en:"What seems to be the problem?",ko:"어떤 문제가 있나요?",answer:"There's a leak under the sink.",wrong:["I've been swamped with work.","I'm allergic to peanuts."]},
    {en:"We'll arrange a repair.",ko:"수리를 준비하겠습니다.",answer:"When can someone come and fix it?",wrong:["Could we split the bill?","How long is the layover?"]}
  ]},
  "B2·집·생활": {id:"B2·집·생활",goal:"함께 사는 사람과 집안일과 비용을 나누기",cards:["xmdxszx","x14g9vx5","x1aocf0i"],turns:[
    {en:"How should we manage the housework?",ko:"집안일을 어떻게 하면 좋을까?",answer:"Let's divide up the chores.",wrong:["The item arrived damaged.","Our flight was canceled."]},
    {en:"What about cooking on weekdays?",ko:"평일 요리는 어떻게 할까?",answer:"Let's take turns cooking during the week.",wrong:["I'd rather wait for a sale.","The hotel looked different online."]},
    {en:"How should we pay the utility bills?",ko:"공과금은 어떻게 낼까?",answer:"Let's split the utilities evenly.",wrong:["Could you recommend a wine?","The launch date is too early."]}
  ]},
  "C1·집·생활": {id:"C1·집·생활",goal:"집 수리 상황을 설명하고 견적을 비교하기",cards:["x1xcnv14","x1w1095t","x14azzqm"],turns:[
    {en:"Has the landlord helped with the repairs?",ko:"집주인이 수리를 도와줬어?",answer:"The landlord has been less than helpful about the repairs.",wrong:["Our itinerary is flexible.","The menu has a gluten-free option."]},
    {en:"What would you like to ask the repair company?",ko:"수리 업체에 무엇을 묻고 싶어?",answer:"Could you give me a rough estimate for the repairs?",wrong:["Could you explain the chef's special?","Where is the station?"]},
    {en:"Should we accept the first estimate?",ko:"첫 견적을 받아들일까?",answer:"I think we should get a second quote before we commit.",wrong:["Let's revisit the project timeline.","I prefer the tasting menu."]}
  ]},
  "A1·병원·약국": {id:"A1·병원·약국",goal:"몸 상태와 증상을 간단히 설명하기",cards:["xuj143w","xztf51a","x1br4lqz"],turns:[
    {en:"How are you feeling?",ko:"몸 상태가 어떠세요?",answer:"I don't feel well.",wrong:["A coffee, please.","The station is nearby."]},
    {en:"What hurts?",ko:"어디가 아프세요?",answer:"I have a headache.",wrong:["I work in sales.","I'll take it."]},
    {en:"Do you have a fever?",ko:"열이 나나요?",answer:"I have a fever.",wrong:["It's a small jacket.","I live in Seoul."]}
  ]},
  "A2·병원·약국": {id:"A2·병원·약국",goal:"증상이 시작된 시기와 약에 대한 질문 말하기",cards:["xuk8ks6","x19730w6","xwwvnhv"],turns:[
    {en:"What symptoms have you had?",ko:"어떤 증상이 있었나요?",answer:"I've had a cough for three days.",wrong:["The train leaves at noon.","I'm looking for a jacket."]},
    {en:"Do you have any other symptoms?",ko:"다른 증상도 있나요?",answer:"I have a sore throat.",wrong:["I'd like to check out.","Let's meet tomorrow."]},
    {en:"Do you have a question about this medicine?",ko:"이 약에 대해 궁금한 점이 있나요?",answer:"Do I need a prescription?",wrong:["Can I try these shoes on?","Where is the bus stop?"]}
  ]},
  "B1·병원·약국": {id:"B1·병원·약국",goal:"알레르기와 복용 중인 약을 알리고 부작용 묻기",cards:["x19gpfrr","x1ll7tf6","xk0yzd7"],turns:[
    {en:"Do you have any medication allergies?",ko:"약물 알레르기가 있으세요?",answer:"I'm allergic to penicillin.",wrong:["My flight was delayed.","I'd like to return this."]},
    {en:"Are you taking any medication?",ko:"복용 중인 약이 있나요?",answer:"I'm on medication for my blood pressure.",wrong:["I have three years of experience.","Let's keep in touch."]},
    {en:"Do you have any questions about this medicine?",ko:"이 약에 대해 질문이 있으세요?",answer:"Are there any side effects?",wrong:["Can we reschedule for next week?","Where is the platform?"]}
  ]},
  "B2·병원·약국": {id:"B2·병원·약국",goal:"증상의 경과를 설명하고 치료 선택지를 묻기",cards:["x1c0rtwv","xst7oti","xj0j9f4"],turns:[
    {en:"When did the symptoms start?",ko:"증상이 언제 시작됐나요?",answer:"The symptoms started a couple of days ago.",wrong:["The item arrived damaged.","We'd like to go off the beaten path."]},
    {en:"Is the pain constant?",ko:"통증이 계속 있나요?",answer:"The pain comes and goes.",wrong:["The meeting is running late.","I'd like a full refund."]},
    {en:"What would you like to discuss?",ko:"어떤 점을 이야기하고 싶으세요?",answer:"I'd like to know what my treatment options are.",wrong:["Could you waive the delivery fee?","Let's find a time next week."]}
  ]},
  "C1·병원·약국": {id:"C1·병원·약국",goal:"지속되는 증상과 악화 상황을 설명하고 전문 진료 묻기",cards:["x1vv3bsh","xl97e2m","x1lgt8xh"],turns:[
    {en:"What has been bothering you?",ko:"어떤 점이 불편하셨나요?",answer:"I've had a nagging cough that just won't go away.",wrong:["Our itinerary is fairly flexible.","The product differs from the advertisement."]},
    {en:"Have you noticed anything that makes the symptoms worse?",ko:"증상을 악화시키는 상황을 알아차린 적이 있나요?",answer:"The symptoms seem to flare up whenever I'm stressed.",wrong:["I'd rather book the tasting menu.","The project timeline is ambitious."]},
    {en:"Is there anything else you'd like to ask?",ko:"더 물어보고 싶은 것이 있나요?",answer:"Would you recommend seeing a specialist?",wrong:["Could you waive the delivery fee?","Shall we meet on Thursday?"]}
  ]},
  "A1·전화·약속": {id:"A1·전화·약속",goal:"만날 날짜와 시간을 정하기",cards:["xysuzne","x1ku5mno","xkskbph"],turns:[
    {en:"I'd like to meet this week.",ko:"이번 주에 만나고 싶어.",answer:"Are you free tomorrow?",wrong:["Where is the station?","I have one bag."]},
    {en:"How about tomorrow?",ko:"내일은 어때?",answer:"Tomorrow is fine.",wrong:["The coffee is hot.","I'm from Korea."]},
    {en:"Let's meet at seven.",ko:"7시에 만나자.",answer:"See you at seven.",wrong:["It's too big.","I work in sales."]}
  ]},
  "A2·전화·약속": {id:"A2·전화·약속",goal:"만날 시간과 장소를 정하고 지연을 알리기",cards:["x17k91yn","x1mr2v5j","x1re042m"],turns:[
    {en:"Let's meet tomorrow. When are you available?",ko:"내일 만나자. 언제 시간 돼?",answer:"What time works for you?",wrong:["Can I try these shoes on?","The room key doesn't work."]},
    {en:"Where should we meet?",ko:"어디서 만날까?",answer:"Let's meet in front of the station.",wrong:["I have a reservation.","The printer isn't working."]},
    {en:"Are you going to arrive on time?",ko:"제시간에 도착할 것 같아?",answer:"I'm running a little late.",wrong:["The jacket doesn't fit.","I'm worried about the test."]}
  ]},
  "B1·전화·약속": {id:"B1·전화·약속",goal:"전화로 예약을 확인하고 일정을 변경하기",cards:["x3aaycc","xa87gzm","x1sqct92"],turns:[
    {en:"Hello, how can I help you?",ko:"안녕하세요, 어떻게 도와드릴까요?",answer:"I'm calling about my appointment.",wrong:["The coffee here is better than I expected.","My luggage is over the weight limit."]},
    {en:"What would you like to check?",ko:"무엇을 확인하고 싶으세요?",answer:"I'd like to confirm my appointment for tomorrow.",wrong:["Could we split the bill?","I work well under pressure."]},
    {en:"Would you like to keep that time?",ko:"그 시간을 그대로 유지하시겠어요?",answer:"Can we reschedule for next week?",wrong:["I missed my connecting flight.","The food is too spicy."]}
  ]},
  "B2·전화·약속": {id:"B2·전화·약속",goal:"통화 시간을 조정하고 잠정 일정을 정하기",cards:["x1scdeo4","x1qf38c","x114bh2e"],turns:[
    {en:"Can you talk this afternoon?",ko:"오늘 오후에 통화할 수 있나요?",answer:"Would it be possible to move our call to the morning?",wrong:["The hotel looked different in the photos.","I'm trying to cut down on sugar."]},
    {en:"Is the morning definitely free for you?",ko:"오전 시간이 확실히 비어 있나요?",answer:"I'll have to double-check my calendar.",wrong:["The item arrived damaged.","The food was overcooked."]},
    {en:"How should we arrange it for now?",ko:"일단 어떻게 정하면 좋을까요?",answer:"Let's set a tentative date and confirm later.",wrong:["We should avoid tourist traps.","I bought the bag on sale."]}
  ]},
  "C1·전화·약속": {id:"C1·전화·약속",goal:"기존 약속을 확인하고 변경 가능 여부를 조율하기",cards:["x1geknhf","xhvk4","xudt6qb"],turns:[
    {en:"Let's make sure we have the same appointment time.",ko:"약속 시간을 서로 동일하게 알고 있는지 확인하죠.",answer:"Just to confirm, we're meeting at ten on Thursday?",wrong:["I'd prefer a less crowded route.","I don't think we've been introduced."]},
    {en:"Can you still make that appointment?",ko:"그 약속에 여전히 참석하실 수 있나요?",answer:"I'm afraid something's come up and I'll have to postpone.",wrong:["The room doesn't live up to the description.","I'm looking for something well made."]},
    {en:"When could we rearrange?",ko:"언제로 다시 잡을 수 있을까요?",answer:"Let me check my availability and get back to you.",wrong:["The menu has a gluten-free option.","The view makes up for the location."]}
  ]},
  "A1·쇼핑": {id:"A1·쇼핑",goal:"매장에서 옷을 둘러보고 입어 본 뒤 고르기",cards:["xpqml93","x1200kg7","x2bjehv"],turns:[
    {en:"Can I help you find something?",ko:"찾으시는 것을 도와드릴까요?",answer:"I'm just looking.",wrong:["The train is late.","I'm from Korea."]},
    {en:"What would you like to do next?",ko:"이제 어떻게 하시겠어요?",answer:"Can I try this on?",wrong:["Where is the station?","A coffee, please."]},
    {en:"Would you like to buy it?",ko:"이걸 사시겠어요?",answer:"I'll take it.",wrong:["I'm nervous.","It's raining today."]}
  ]},
  "A2·쇼핑": {id:"A2·쇼핑",goal:"찾는 옷과 사이즈를 설명하기",cards:["xlk05if","x11jlu11","x1e1pbbh"],turns:[
    {en:"What are you looking for?",ko:"무엇을 찾고 계세요?",answer:"I'm looking for a jacket.",wrong:["I have a reservation.","The bus is late."]},
    {en:"How can I help with the size?",ko:"사이즈는 어떻게 도와드릴까요?",answer:"Do you have this in a smaller size?",wrong:["Can I check in early?","I'm worried about the test."]},
    {en:"How does that one fit?",ko:"그 옷은 사이즈가 어떠세요?",answer:"It doesn't fit.",wrong:["I work from home.","The museum is open."]}
  ]},
  "B1·쇼핑": {id:"B1·쇼핑",goal:"상품을 반품하거나 사이즈를 교환하기",cards:["xvhbj7h","x15ofxnr","xg0fjdv"],turns:[
    {en:"How can I help with your purchase?",ko:"구매하신 상품을 어떻게 도와드릴까요?",answer:"I'd like to return this.",wrong:["My flight was delayed.","I'm allergic to peanuts."]},
    {en:"Do you have the receipt?",ko:"영수증이 있으세요?",answer:"I have the receipt right here.",wrong:["The meeting is tomorrow.","The station is nearby."]},
    {en:"We can also exchange it if you'd prefer.",ko:"원하시면 교환도 가능합니다.",answer:"Can I exchange it for a different size?",wrong:["Could you bring us the menu?","How long is the layover?"]}
  ]},
  "B2·쇼핑": {id:"B2·쇼핑",goal:"상품 상태를 설명하고 환불을 요청하기",cards:["x1ml2daz","xq5f4oq","x5izm46"],turns:[
    {en:"What was wrong with the order?",ko:"주문하신 상품에 어떤 문제가 있었나요?",answer:"It looked different in the pictures online.",wrong:["The launch date is next week.","I'd rather avoid tourist traps."]},
    {en:"Was there a problem with the item itself?",ko:"상품 자체에도 문제가 있었나요?",answer:"The item arrived damaged, so I'd like a full refund.",wrong:["We should catch up sometime.","I'd like a window table."]},
    {en:"Is there anything else I can do?",ko:"더 도와드릴 일이 있을까요?",answer:"I'd like to speak to a manager, please.",wrong:["The flavors complement each other.","We took the scenic route."]}
  ]},
  "C1·쇼핑": {id:"C1·쇼핑",goal:"원하는 상품을 설명하고 가격과 보류를 문의하기",cards:["x1c9er5v","xjarvp0","x1xedq0o"],turns:[
    {en:"What sort of item are you looking for?",ko:"어떤 물건을 찾고 계세요?",answer:"I'm after something understated but well made.",wrong:["Our itinerary is fairly flexible.","I'd like to lodge a complaint about the hotel."]},
    {en:"Would you like to buy both?",ko:"두 개 모두 구매하시겠어요?",answer:"Is there any flexibility on the price if I buy two?",wrong:["Could you explain the chef's special?","Let's revisit the project timeline."]},
    {en:"Would you like some time to decide?",ko:"결정하실 시간을 좀 드릴까요?",answer:"Could you set it aside while I think it over?",wrong:["I'm still getting over the jet lag.","We should agree on the next steps."]}
  ]},
  "A1·감정·의견": {id:"A1·감정·의견",goal:"기분을 말하고 걱정하는 친구를 안심시키기",cards:["c38","xpn8x4e","x10768cc"],turns:[
    {en:"How are you feeling today?",ko:"오늘 기분이 어때?",answer:"I'm a little tired today.",wrong:["Where is the station?","A coffee, please."]},
    {en:"How do you feel about the presentation?",ko:"발표를 앞두고 기분이 어때?",answer:"I'm nervous.",wrong:["I live in Seoul.","The bus is late."]},
    {en:"I'm worried about it too.",ko:"나도 그게 걱정돼.",answer:"Don't worry.",wrong:["One ticket, please.","It's on the table."]}
  ]},
  "A2·감정·의견": {id:"A2·감정·의견",goal:"시험에 대한 걱정을 말하고 상대에게 공감하기",cards:["c33","x19dlcnu","x1bx2hi9"],turns:[
    {en:"How do you feel about tomorrow?",ko:"내일이 어떨 것 같아?",answer:"To be honest, I'm a bit nervous.",wrong:["The printer isn't working.","I have a reservation."]},
    {en:"What are you nervous about?",ko:"무엇 때문에 긴장돼?",answer:"I'm worried about the test.",wrong:["Can I have a window seat?","I'd like to check out."]},
    {en:"I didn't do well on my last test.",ko:"나는 지난 시험을 잘 못 봤어.",answer:"I'm sorry to hear that.",wrong:["I'll have an iced coffee.","The beach is nearby."]}
  ]},
  "B1·감정·의견": {id:"B1·감정·의견",goal:"선호를 말하고 제안에 동의하기",cards:["x1ignu36","c31","c35"],turns:[
    {en:"Which option do you prefer?",ko:"어느 쪽이 더 좋아?",answer:"Personally, I prefer the first one.",wrong:["My flight was delayed.","The room key doesn't work."]},
    {en:"I think the first one is a better choice too.",ko:"나도 첫 번째가 더 나은 선택인 것 같아.",answer:"I couldn't agree more.",wrong:["Could you send me the agenda?","Where is the platform?"]},
    {en:"Shall we go with it?",ko:"그걸로 할까?",answer:"I'm down for that.",wrong:["I'm allergic to peanuts.","My luggage didn't arrive."]}
  ]},
  "B2·감정·의견": {id:"B2·감정·의견",goal:"결정을 망설이는 이유를 설명하고 의견 차이를 인정하기",cards:["c43","x17vkq07","c44"],turns:[
    {en:"Have you decided what you think?",ko:"어떻게 생각하는지 결정했어?",answer:"I'm on the fence about it.",wrong:["I'd like to file a complaint.","Let's book a table."]},
    {en:"Why is it hard to decide?",ko:"왜 결정하기 어려워?",answer:"I can see both sides of the argument.",wrong:["The food is overcooked.","The train was canceled."]},
    {en:"It seems we have different views.",ko:"우리 생각이 다른 것 같네.",answer:"Let's agree to disagree.",wrong:["I'll have a window seat.","We need an extra towel."]}
  ]},
  "C1·감정·의견": {id:"C1·감정·의견",goal:"서로 다른 선택지에 대한 생각의 변화를 설명하기",cards:["x16otlpq","x1s5znk5","x83mut4"],turns:[
    {en:"Have you made up your mind about the proposal?",ko:"그 제안에 대해 마음을 정했어?",answer:"I'm in two minds about it.",wrong:["The itinerary is flexible.","I'd like to change my reservation."]},
    {en:"What makes the choice difficult?",ko:"무엇 때문에 선택하기 어려워?",answer:"Both options have their merits, which makes it tricky.",wrong:["The hotel doesn't match the photos.","The deadline is ambitious."]},
    {en:"How do you feel about the idea after our discussion?",ko:"이야기해 보고 나니 그 생각이 어때?",answer:"I'm beginning to warm to the idea.",wrong:["I'd rather take the scenic route.","I'm looking for a new apartment."]}
  ]},
  "A1·직장·면접": {id:"A1·직장·면접",goal:"새 직장에서 하는 일을 소개하고 질문하기",cards:["x17cf4ku","c63","c65"],turns:[
    {en:"Have you worked here before?",ko:"여기서 일해 본 적 있으세요?",answer:"I'm new here.",wrong:["It's raining outside.","A coffee, please."]},
    {en:"What do you do?",ko:"어떤 일을 하세요?",answer:"I work in sales.",wrong:["The station is nearby.","I have one bag."]},
    {en:"Is there anything you want to ask?",ko:"물어보고 싶은 것이 있나요?",answer:"I have a question.",wrong:["It's hot today.","I'm from Korea."]}
  ]},
  "A2·직장·면접": {id:"A2·직장·면접",goal:"담당 업무와 마감을 설명하고 일을 맡기",cards:["c27","x1n2g04j","c24"],turns:[
    {en:"What are you responsible for?",ko:"무슨 일을 담당하세요?",answer:"I'm in charge of marketing.",wrong:["Can I check in early?","I like your shirt."]},
    {en:"When is the deadline?",ko:"마감이 언제예요?",answer:"The deadline is Friday.",wrong:["The printer is beside the desk.","I have a reservation."]},
    {en:"Could you check this today?",ko:"오늘 이것을 확인해 줄 수 있나요?",answer:"I'm on it.",wrong:["I ordered tea.","The museum is open."]}
  ]},
  "B1·직장·면접": {id:"B1·직장·면접",goal:"면접에서 경력과 강점을 설명하고 다음 단계를 묻기",cards:["x1prnfsu","c28","x1u6j8ah"],turns:[
    {en:"Could you tell me about your experience?",ko:"경력에 대해 말씀해 주시겠어요?",answer:"I have three years of experience in marketing.",wrong:["The restaurant is around the corner.","My flight was delayed."]},
    {en:"What is one of your strengths?",ko:"강점 중 하나가 무엇인가요?",answer:"One of my strengths is that I adapt quickly.",wrong:["I'd like a quieter room.","The train leaves at noon."]},
    {en:"Do you have any questions for us?",ko:"저희에게 질문이 있나요?",answer:"What are the next steps?",wrong:["Could you pack up the leftovers?","Is the beach far from here?"]}
  ]},
  "B2·직장·면접": {id:"B2·직장·면접",goal:"회의에서 다른 접근법과 일정 변경을 제안하기",cards:["x1v8402v","x2h0d5t","x1krszhe"],turns:[
    {en:"Do you have another idea for the project?",ko:"프로젝트에 대해 다른 생각이 있나요?",answer:"I'd like to propose a different approach.",wrong:["This steak is overcooked.","I'd like a late checkout."]},
    {en:"What change to the schedule are you suggesting?",ko:"일정에 어떤 변경을 제안하시나요?",answer:"Can we push back the launch date?",wrong:["Could you recommend a wine?","I caught the travel bug."]},
    {en:"I think we should keep the original date.",ko:"저는 원래 날짜를 유지해야 한다고 생각해요.",answer:"I'll have to respectfully disagree.",wrong:["The service was excellent.","Let's order dessert."]}
  ]},
  "C1·직장·면접": {id:"C1·직장·면접",goal:"일정의 위험을 설명하고 다음 단계를 정하기",cards:["x1i68xf8","xncy6il","x1fg8edt"],turns:[
    {en:"What do you think of the proposed timeline?",ko:"제안된 일정은 어떻게 생각하세요?",answer:"To be perfectly honest, the timeline seems a bit ambitious.",wrong:["The flavors are well balanced.","We were upgraded free of charge."]},
    {en:"What would you suggest given that concern?",ko:"그 우려를 고려하면 어떤 제안을 하시겠어요?",answer:"With that in mind, I'd propose we revisit the timeline.",wrong:["I'd rather travel on a whim.","The restaurant is overpriced."]},
    {en:"How shall we close the meeting?",ko:"회의를 어떻게 마무리할까요?",answer:"Let's agree on clear next steps and owners.",wrong:["Could you walk me through the menu?","The view makes up for the location."]}
  ]},
  "A1·스몰토크": {id:"A1·스몰토크",goal:"처음 만나 인사하고 출신과 사는 곳 말하기",cards:["c45","x1b8uf2k","x1hdigtv"],turns:[
    {en:"Hello, I'm Alex. Nice to meet you!",ko:"안녕하세요, 저는 알렉스예요. 만나서 반가워요!",answer:"Nice to meet you.",wrong:["Where is the station?","A coffee, please."]},
    {en:"Where are you from?",ko:"어디서 오셨어요?",answer:"I'm from Korea.",wrong:["It's on the table.","At seven o'clock."]},
    {en:"Where do you live?",ko:"어디에 사세요?",answer:"I live in Seoul.",wrong:["It's very cold today.","One ticket, please."]}
  ]},
  "A2·스몰토크": {id:"A2·스몰토크",goal:"근황을 주고받고 대화를 마치기",cards:["x6jvous","c09","xf5l3ul"],turns:[
    {en:"How have you been?",ko:"어떻게 지냈어요?",answer:"I'm doing well, thanks for asking.",wrong:["A table for two, please.","The station is closed."]},
    {en:"It's good to see you again.",ko:"다시 만나니 반가워요.",answer:"What have you been up to?",wrong:["Can I pay by card?","Where is my suitcase?"]},
    {en:"Are you staying longer?",ko:"좀 더 있을 거예요?",answer:"I have to go now.",wrong:["It's made with milk.","The flight is delayed."]}
  ]},
  "B1·스몰토크": {id:"B1·스몰토크",goal:"오랜만에 만나 근황을 나누고 연락을 약속하기",cards:["c46","c10","xcck2gr"],turns:[
    {en:"It's so good to see you again!",ko:"다시 만나서 정말 반가워!",answer:"It's been ages since we last talked.",wrong:["I'd like to change my reservation.","Can you bring us more plates?"]},
    {en:"How has work been lately?",ko:"요즘 일은 어때?",answer:"I've been swamped with work.",wrong:["My luggage didn't arrive.","The menu has vegetarian options."]},
    {en:"I hope we can talk again soon.",ko:"곧 다시 이야기할 수 있으면 좋겠다.",answer:"Let's keep in touch.",wrong:["I'd like a window seat.","This is someone else's order."]}
  ]},
  "B2·스몰토크": {id:"B2·스몰토크",goal:"아는 사람인지 확인하고 다음 만남을 제안하기",cards:["x1jwln6i","c51","c50"],turns:[
    {en:"Have we met before?",ko:"우리 전에 만난 적 있나요?",answer:"Your face looks familiar.",wrong:["Could you go easy on the salt?","I was charged for the room twice."]},
    {en:"I think we met at the conference last year.",ko:"작년에 학회에서 만났던 것 같아요.",answer:"That rings a bell.",wrong:["My suitcase is over the weight limit.","I'd like to book a table."]},
    {en:"It was great seeing you again.",ko:"다시 만나서 정말 좋았어요.",answer:"We should catch up properly sometime.",wrong:["Could we get a later checkout?","The steak is overcooked."]}
  ]},
  "C1·스몰토크": {id:"C1·스몰토크",goal:"정식으로 인사하고 상대의 일에 관심을 보이기",cards:["x1986h8","x19jn2rt","x15dhp4d"],turns:[
    {en:"Hello, I don't believe we know each other yet.",ko:"안녕하세요, 아직 서로 모르는 것 같네요.",answer:"I don't think we've been properly introduced.",wrong:["Could you waive the change fee?","We should book a table in advance."]},
    {en:"I work as a designer.",ko:"저는 디자이너로 일해요.",answer:"If you don't mind my asking, what got you into that line of work?",wrong:["Is the flight likely to be delayed?","Could you explain the menu?"]},
    {en:"It was lovely talking with you.",ko:"이야기 나눠서 좋았어요.",answer:"It's been a pleasure chatting with you.",wrong:["I'd like to lodge a complaint.","I prefer sparkling water."]}
  ]},
  "A1·여행": {id:"A1·여행",goal:"길을 잃었을 때 역까지 가는 길을 묻기",cards:["c20","c17","x2xmcgw"],turns:[
    {en:"Can I help you?",ko:"도와드릴까요?",answer:"I think I'm lost.",wrong:["The soup is hot.","I have a meeting."]},
    {en:"Where are you trying to go?",ko:"어디에 가려고 하세요?",answer:"How do I get to the station?",wrong:["I'd like a coffee.","I like this song."]},
    {en:"Is there anything else?",ko:"더 궁금한 것이 있나요?",answer:"Can I walk there?",wrong:["I work on Mondays.","The dress is blue."]}
  ]},
  "A2·여행": {id:"A2·여행",goal:"호텔 예약을 확인하고 짐을 맡길 수 있는지 묻기",cards:["c15","xy0gqot","x1wkcb19"],turns:[
    {en:"Do you have a reservation?",ko:"예약하셨나요?",answer:"I have a reservation under Kim.",wrong:["I'm looking for a bus stop.","This coffee is too hot."]},
    {en:"How can I help with your stay?",ko:"숙박과 관련해 무엇을 도와드릴까요?",answer:"Can I check in early?",wrong:["I play tennis on Fridays.","The museum was crowded."]},
    {en:"The room isn't ready yet.",ko:"방이 아직 준비되지 않았어요.",answer:"Can I leave my bags here?",wrong:["I ordered a salad.","My sister plays piano."]}
  ]},
  "B1·여행": {id:"B1·여행",goal:"항공편 지연과 환승 문제를 설명하기",cards:["c55","x1lr8r79","c57"],turns:[
    {en:"What happened to your flight?",ko:"항공편에 무슨 일이 있었나요?",answer:"My flight was delayed.",wrong:["The soup needs salt.","I prefer a window table."]},
    {en:"Did the delay affect your connection?",ko:"지연 때문에 환승에 문제가 생겼나요?",answer:"I missed my connecting flight.",wrong:["I bought a new jacket.","The meeting went well."]},
    {en:"How can I help now?",ko:"지금 어떻게 도와드릴까요?",answer:"I'd like to change my reservation.",wrong:["I usually eat breakfast early.","The beach is beautiful."]}
  ]},
  "B2·여행": {id:"B2·여행",goal:"여행 취향을 설명하고 현지 장소를 추천받기",cards:["c62","xbdwfds","x1qmvt0u"],turns:[
    {en:"What are you hoping to do on this trip?",ko:"이번 여행에서 무엇을 하고 싶으세요?",answer:"We'd like to make the most of our time here.",wrong:["My printer ran out of paper.","The package arrived yesterday."]},
    {en:"What kind of places interest you?",ko:"어떤 곳에 관심이 있으세요?",answer:"We'd like to go off the beaten path.",wrong:["The meeting starts at nine.","I'm allergic to peanuts."]},
    {en:"Would you also like somewhere to eat?",ko:"식사할 곳도 찾고 계세요?",answer:"Is there a local spot you'd recommend?",wrong:["Could you repair my laptop?","I left the window open."]}
  ]},
  "C1·여행": {id:"C1·여행",goal:"여행 일정과 원하는 여행 방식을 설명하기",cards:["x12gnuju","x10kyeg0","x1a4fxxt"],turns:[
    {en:"What kind of places would you like to visit?",ko:"어떤 곳을 방문하고 싶으세요?",answer:"I was wondering whether you could recommend somewhere off the tourist trail.",wrong:["I've been working overtime all week.","The salad dressing is too sweet."]},
    {en:"How fixed is your itinerary?",ko:"일정은 얼마나 정해져 있나요?",answer:"Our itinerary is fairly flexible, so we're open to suggestions.",wrong:["The report needs another revision.","I'm hoping to get a window seat on the flight."]},
    {en:"Would you prefer a packed sightseeing schedule?",ko:"관광 명소를 꽉 채운 일정이 좋으세요?",answer:"We'd rather soak up the atmosphere than rush between sights.",wrong:["The package was delivered to the wrong address.","Could you check the microphone settings?"]}
  ]},
  "A2·카페·식당": {id:"A2·카페·식당",goal:"음료 옵션을 바꾸고 계산을 요청하기",cards:["x1sbcod7","c72","c04"],turns:[
    {en:"How would you like your coffee?",ko:"커피는 어떻게 해 드릴까요?",answer:"Can I get that with oat milk?",wrong:["Where is the station?","It's next to the bank."]},
    {en:"Anything else for your drink?",ko:"음료에 대해 더 요청하실 게 있나요?",answer:"Can I get it without ice?",wrong:["I'm waiting for the bus.","I live in Seoul."]},
    {en:"You've finished your meal. Is there anything else I can get you?",ko:"식사를 마치셨네요. 더 필요한 것 있으세요?",answer:"Could I get the check, please?",wrong:["I went there yesterday.","The train is late."]}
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
/* Each cafe expression is assigned once to an actionable group; the first group supports its scene. */
const EXPRESSION_GROUPS = {
  "A1·온라인·SNS": [
    ["메시지와 사진 주고받기",["x1276m7v","x17m33ek","xs65l02"]],
    ["메시지와 이메일 확인하기",["xlyg0mo","xyhzjae","x14frc27"]],
    ["SNS에서 친구와 연결하기",["x1odjvt9","xlbnvld","xrp5sot"]],
    ["사진을 올리고 반응하기",["xxa91pz","x1mgoq09","xnxvpqi","x1i6q8yv"]],
    ["영상과 자료 보내기",["xtkrncp","x1z0tn7y","x5skyn3"]],
    ["인터넷 연결 상태 말하기",["xygx6r7","xhk0pu8","x1tlt7de","xcys5pg"]],
    ["접속과 비밀번호 말하기",["x1y0vd42","xngue9d"]],
    ["휴대전화 문제와 사용 부탁하기",["x1pdeapy","x1eyxow1","x1o63775"]]
  ],
  "A2·온라인·SNS": [
    ["사진과 링크를 주고받기",["x1mv67ug","xpicaa","xdfvl4t"]],
    ["SNS에 올리고 반응 살피기",["xl0oxtz","x1s9y0t0","x1bd5cpi","x3fqw5x"]],
    ["통화와 메시지로 연락하기",["x18rdesj","x1vsv4xq","x1b01rxi"]],
    ["온라인 친구와 단체방 연결하기",["x1fkvjs","xodf4n8"]],
    ["앱 설치와 삭제 말하기",["xvwsh89","xogrbwn"]],
    ["계정과 비밀번호 문제 알리기",["x1s5igry","xva9lqo"]],
    ["기기와 배터리 문제 설명하기",["x1xbksuf","x16du380","xvarelx"]],
    ["영상과 웹사이트 이용 문제 말하기",["x1fzi817","xcwg1lw","xguv39j","xmc8z3e"]],
    ["파일 전송과 알림 설정 말하기",["xu553gx","xn90zgb"]]
  ],
  "B1·온라인·SNS": [
    ["온라인 회의에서 화면과 자료 공유하기",["x1ltb4dh","xa0lho1","xh706vi"]],
    ["자료와 세부 내용을 보내기",["x1kxhsde","x1fuyjcj"]],
    ["앱 오류를 설명하고 해결법 묻기",["x1i08uk0","xiq90fr","x1jup2y0","x1daw69t"]],
    ["계정 보안과 비밀번호 문제 말하기",["x1m7z14v","x1rmneu3","x1v7e8qp"]],
    ["SNS 게시와 댓글 이야기하기",["x1y6rgok","xjhakb0","xa5atwj","x9t52ja"]],
    ["온라인 정보의 진위를 의심하기",["xyi4q1i","x3vsw58"]],
    ["온라인 이용과 알림 관리하기",["x1rypgpj","xjws11l","x1w8f651"]],
    ["영상 통화와 광고 문제 말하기",["xp6rmkq","xe3130a"]],
    ["앱 주문과 사진 삭제 말하기",["x1p8ctlx","xfbmym9"]]
  ],
  "B2·온라인·SNS": [
    ["온라인 정보의 신뢰도 따져 보기",["xq3uepw","x912z92","x10mhol8"]],
    ["SNS 사용을 줄이고 거리 두기",["xwhbia7","xrwiwdf","x1o4cu8x","xp6z11h"]],
    ["댓글 논쟁과 악성 반응 다루기",["xqmr0tf","x6ngkho","x5rquoj"]],
    ["계정과 파일을 안전하게 관리하기",["xt19n9t","x1vs0m1x","x1cnocpd","xif5b8c"]],
    ["피드와 알고리즘에 관해 말하기",["x1nh5wma","xxrzxym","x955gxc","x1wbwvc6"]],
    ["사생활을 온라인에 공유하는 범위 정하기",["x15jgdvz","x1tiesch"]],
    ["게시물과 방송의 반응 설명하기",["x14l7fse","x1t8st8h","x1rmra8m"]],
    ["콘텐츠와 인플루언서 이야기하기",["xn3gcfl","x1ipew0y"]]
  ],
  "C1·온라인·SNS": [
    ["공유할 정보와 출처를 검증하기",["x1sq5k1t","xix3q6x","x154b879"]],
    ["온라인 사용 습관과 집중력 이야기하기",["xdxqnw7","xyww3ph","x1q8b3o1"]],
    ["개인정보와 계정 관리에 대해 말하기",["xh6qoig","xsuprkd","xiuudjv"]],
    ["온라인 논쟁과 맥락 손실 설명하기",["x18gdu1e","x1j2zbwg","xfo4vlx","x1hea1c4"]],
    ["SNS가 감정과 인식에 미치는 영향 말하기",["x1w5a1mi","x1gsbpwp","x1lvupg6","x1q8vs5e"]],
    ["온라인 공유와 직접 대화의 차이 말하기",["x4pvl2e","x1c8gc9x","xa1gvfj"]],
    ["화제성과 인플루언서의 영향 이야기하기",["x19ucorj","xjzu6je","x1c9dg17"]],
    ["기술과 생활의 관계 생각하기",["xpuj3x","x1kn3az1"]]
  ],
  "A1·취미·여가":[
    ["좋아하는 취미와 할 줄 아는 활동을 말하기",["x1ks6s3s","xyh5i5i","xcejzrv"]],
    ["노래와 춤에 대한 취향을 말하기",["x6ugvsv","x1b7jevl"]],
    ["영화·TV와 만화를 즐기기",["x1ves1w2","x9bmejs","x1oyirrc"]],
    ["좋아하는 운동과 운동 시간을 말하기",["xxtlbu5","x1c3tlwh","x18gpocd","x1skp0sw"]],
    ["걷기·달리기와 공원 가기를 이야기하기",["x1sjxuwx","x75wlds","x163nmq6"]],
    ["반려동물에 대해 이야기하기",["x7mm02u","x1j5urov"]],
    ["함께할 활동을 제안하고 재미를 표현하기",["xlj7oh5","x1kbdl8e","x3donz9"]],
    ["음식과 요리 취향을 이야기하기",["x59n4ze","xsl96rn"]],
    ["취미와 개인 취향을 묻고 말하기",["xn9tsqz","xqdttqg","xo3chwy"]]
  ],
  "A2·취미·여가":[
    ["즐기는 활동을 말하고 함께할 계획을 제안하기",["x3ujyri","x1rpmmv5","x14p5sxe"]],
    ["운동 경험과 빈도를 이야기하기",["xefjgvv","x1b5vjta","xioya6b","x1v5pb2i"]],
    ["음악을 배우고 듣는 취향을 이야기하기",["xo9lgh2","x1kkgi4z","xg770j9","xnkzy0m"]],
    ["영화 경험과 함께 볼 계획을 이야기하기",["x1368534","xjhtigl","xi7k1i1"]],
    ["읽고 있는 책과 책 취향을 묻기",["xxwgchq","x1et7gup"]],
    ["주말과 축제 경험을 이야기하기",["xef956g","x1ip98k"]],
    ["새로운 활동과 하는 방법을 이야기하기",["xtsilst","xivqrjz","x18ldq2x"]],
    ["새 취미와 활동 경험을 소개하기",["xber19c","xk6zuxq","x11b6v3l","x18siw90"]]
  ],
  "B1·취미·여가":[
    ["사진 취미와 즐기는 이유, 필요한 장비를 이야기하기",["xhk3vp2","x1ajuq5t","xjpav1y"]],
    ["새 운동과 모임을 시작할 계획 말하기",["x40lji2","xh477pi","x1vmaq2w","x1ouqa3r"]],
    ["캠핑·등산과 야외 활동을 제안하기",["x1qqmh3e","xc8llde","xxmlty6","x1mxcxj5"]],
    ["활동의 즐거움과 긴장 완화를 이야기하기",["x109sn92","xaasykg","xg10am6","x16275fx"]],
    ["방송과 경기를 즐기는 방식 말하기",["xmurr3s","x4sn23f","xeguugq"]],
    ["음악과 공연에 대해 이야기하기",["x1psi7yn","xfnfe4z"]],
    ["운동 경력과 훈련을 이야기하기",["xhxsf70","x17gbr9v"]],
    ["배우거나 그만둔 취미를 소개하기",["xnyjjop","xy080b7","xiwq9tw"]]
  ],
  "B2·취미·여가":[
    ["취미로 하는 활동의 느낌과 어려움을 설명하기",["xd39ti","xmhqv4x","x1j370xs"]],
    ["취미의 시작과 관심 변화를 이야기하기",["x2p9tbb","x13tkvhw","xt8e2ah","x57c08l"]],
    ["낯선 활동을 시도하고 익히기",["x1orffhr","x1el5rwv","xuiuwe7","x1tqbuqp"]],
    ["휴식과 재충전 방식을 이야기하기",["xcaywfj","x1pfh3ko","xddxftt","xg5ydht"]],
    ["취미와 관심사를 소개하기",["x1k1elfu","xsqjrxp","xup6onh","x1nk5ghx"]],
    ["즐거운 시간과 콘텐츠의 추억을 이야기하기",["xzpszgu","x1clqygb","x1mmvjsh","x1ib690e"]],
    ["취향을 말하고 활동을 추천하기",["xo09wef","x2wlu3"]]
  ],
  "C1·취미·여가":[
    ["창작 취미와 그 활동에서 느끼는 성취감을 이야기하기",["x1qykrqj","x13a2wse","x1k3bsba"]],
    ["실력 정체와 학습 속도를 이야기하기",["x1a0tpvk","x1qyzy5j","x1nmwkxb"]],
    ["활동을 이어가는 동기와 경쟁심 이야기하기",["x1i3xbbe","xjwvu14","xxzt84o"]],
    ["취미에 몰입하거나 흥미가 변하는 과정 말하기",["xspv91j","xt04uf8","xzz3u1t"]],
    ["여가가 주는 재충전의 의미를 이야기하기",["x1991fk5","xkugg6k","x1ie2iy5"]],
    ["독서와 장비 준비를 이야기하기",["xnbxajv","x1n5vnbs","xw1fow3"]],
    ["취향과 부업·콘텐츠에 대한 관심을 말하기",["xxpl7pz","x3ypzwu","xdxvamn","xdyo41w"]],
    ["몰입과 여가 경험을 이야기하기",["xc5011g","xisaiwh","xdpmrzy"]]
  ],
  "A1·학교·공부":[
    ["모르는 단어의 뜻과 철자를 묻고 천천히 말해 달라고 하기",["x8ilx9e","xj43al","x1ix02y9"]],
    ["학생 신분과 좋아하는 과목을 말하기",["xqe3eg0","xrny97u","x13y203f"]],
    ["이해 여부와 답을 확인하기",["x165hmog","x2thobw","x1tjx929","x11sv1za"]],
    ["교재와 필기 도구를 준비하기",["x9c4fro","x1xntuds","x5h4s38"]],
    ["수업 시간과 이동을 이야기하기",["xexzzc1","x1xhxz69","xwwad3i","xl3bx5v"]],
    ["시험과 숙제 상황을 말하기",["x1s1cn7y","x14qsuoa","xoklw0j"]],
    ["함께 공부하며 도움을 요청하기",["xfi9odk","x1sexatb","x1p9lvv2"]],
    ["도서관을 찾거나 잊은 것을 말하기",["xvtl1rf","xov87m4"]]
  ],
  "A2·학교·공부":[
    ["수업에서 질문하고 설명과 답안 확인을 부탁하기",["x1vqny95","x9sfx3a","x10cv73v"]],
    ["숙제와 제출 기한을 확인하기",["xsc7d4n","x1nqtre1","x17ixdvr","xlcc6ry"]],
    ["수업 진행과 준비물을 확인하기",["x148qzra","x3x8wo5","x4wf79w","x16zfefq"]],
    ["시험 일정과 결과를 이야기하기",["xnfmivt","xo5bir6","x154r22x","x67yqnk"]],
    ["시험 결과와 공부 계획을 이야기하기",["xk6317p","x1r7extg"]],
    ["결석한 수업의 내용을 확인하기",["x1igjwvs","x295i44","x1ksirjs"]],
    ["영어 표현과 질문을 다시 확인하기",["x51zrx6","x4ui89h","xpk97ad"]],
    ["전공과 도서관 정보를 말하기",["x38hr5z","x1t32fu9"]]
  ],
  "B1·학교·공부":[
    ["에세이 과제의 어려움과 기한·분량을 묻기",["x3gdfke","xzzkgp5","xb0ny5u"]],
    ["수업을 따라가기 어려울 때 다시 설명 요청하기",["x1udkcam","x3ljgy7","xq0ypoa","xlaecmb"]],
    ["문법·발음과 실수를 다시 연습하기",["x1grl57e","xkih560","x137db4y","x1hlaxq5"]],
    ["에세이 자료와 출처를 확인하기",["x1rm2ogd","x1uv2lbm"]],
    ["함께 공부하고 발표를 준비하기",["x1nnhezp","x15n7s84","x5j299y"]],
    ["공부 방법과 시험 경험을 이야기하기",["x1tsg0t7","x1w15jw4","x10l8v4a","xmkqpfd"]],
    ["수업과 장학금·면담을 알아보기",["x1ynwlm8","x1vb1675","x1x9clsc"]],
    ["단어 학습과 표현의 차이를 묻기",["xi0x9jw","xj99kzn"]]
  ],
  "B2·학교·공부":[
    ["강의 내용을 확인하고 풀이 과정을 설명받기",["x1kqp56t","x1tm8jqu","x1t1w3m8"]],
    ["수업 이해가 어려웠던 경험을 말하기",["x1wxj1o4","x15fpjog","x1h0nczs","x3s0jq5"]],
    ["과제와 논문에 관한 피드백을 구하기",["x16sy41k","xepanqv","x1yv0lwi"]],
    ["공부의 부담과 동기를 이야기하기",["xi6zp1z","x1y012ao","x1obh9y5","xjy6ori"]],
    ["학습 계획과 균형을 이야기하기",["x1tgk0va","x1xdzpxr","x1qsnrrd","x18790e1"]],
    ["전공과 유학·수강을 고민하기",["xpfcl4z","x1fjd3mg","x16ol84u"]],
    ["시험 결과와 성적 평가를 이야기하기",["x11e2nc6","x2wlgds"]],
    ["연습과 실무 경험을 이야기하기",["x2z0o7m","x1gfxpn5"]]
  ],
  "C1·학교·공부":[
    ["연구 범위를 조정하고 자료를 추천받기",["x1ga0ftb","x1cvkhua","xgknkut"]],
    ["연구의 가정과 근거를 질문하기",["xarn4ji","xu1aqzw","x1am6hcn","x144dhnz"]],
    ["글의 구조와 표현에 대한 도움을 요청하기",["x1kgqkc4","x1z0hv4g","xi2rqpt"]],
    ["과제의 초안과 기한을 조율하기",["x13u78rh","xbh1eyr","xy2uccq"]],
    ["공부 방식과 학습 습관을 설명하기",["xyc8vz5","xq125y2","xav96jl","x1u5stct"]],
    ["함께 읽고 과제를 나누기",["x1rngyan","x7c0lqd"]],
    ["강의와 공부 경험의 영향을 이야기하기",["xlt7p0h","x1r7acgr","x1j8dyuh","xmkp313"]],
    ["학업 계획과 인용 경험을 이야기하기",["x1ipycjn","xqqzm7q"]]
  ],
  "A1·집·생활":[
    ["집 안의 불편함을 말하고 도움을 요청하기",["xmrr7az","xtmnzy4","x1nn9w6h"]],
    ["집에 오고 갈 때 인사하기",["xd01mx4","xaib0kd","xnsewik"]],
    ["잠자리에 들고 일어나기",["x6fng6s","xmut55k","x1ko0bax","xxuwxgv"]],
    ["집에서 식사를 준비하기",["xfag6dh","x1sslgcl","xg7ehrx","xxftfui"]],
    ["집 안 물건을 찾기",["x9k3dip","x114akcw"]],
    ["문·불·창문을 확인하고 부탁하기",["x15xiwoa","x1lsom9q","xb4xn10"]],
    ["집안일과 개인 위생을 이야기하기",["x10v6txo","x1cvygpp","x1fismao","x1ts69bg"]],
    ["물의 온도와 실내 소리를 알리기",["x10x6uq6","xgn33m4"]]
  ],
  "A2·집·생활":[
    ["집안일을 나눠 하고 식사 준비 부탁하기",["xlflx4l","x6fzevi","xzutink"]],
    ["설거지와 방 정리 상황을 말하기",["x1a755kf","xkx5o53","x1gsj54j"]],
    ["청소와 돌봄을 부탁하기",["x14i4l46","xhlrtft","xb562z4","x134j5z9"]],
    ["집의 설비 고장을 알리기",["xxtwdej","x1eztsjz","xpfzo3q","xukvz2u"]],
    ["식료품이 필요한지 이야기하기",["xjs6dbq","x6d1zbi","x1m6si18","xboc1js"]],
    ["소리·불·문을 확인하기",["xn5t8v3","x1pcus90","xr4wxpw"]],
    ["택배와 빌릴 물건을 이야기하기",["x1vjmor9","x1qb4mcz"]],
    ["집에서 쉴 계획과 식사를 정하기",["x1k76j7i","xquza72"]]
  ],
  "B1·집·생활":[
    ["집의 누수 문제를 알리고 수리 일정을 묻기",["x1iove4n","x1uc0zy5","xfhkgdz"]],
    ["집 설비의 고장과 오염을 알리기",["x1qrh5h1","x17n6q3i","x13viwf6"]],
    ["집안 청소와 필요한 물품을 이야기하기",["x1slgagg","x1lduegg","xnvphll","xnrghio"]],
    ["임대료와 집의 공과금을 확인하기",["xu61wtv","x18423ho","x157933u"]],
    ["가구를 옮기고 새집을 찾기",["x1oxwjbq","x1e3vs3t","x1sypgog"]],
    ["이웃과 손님에 대해 이야기하기",["x1a4ikz6","x1okzn9b","x1e52lql"]],
    ["열쇠 문제와 여분 열쇠를 이야기하기",["x2m9xym","x1tgpfjk"]],
    ["집 안의 경보와 난방을 확인하기",["xis8xrl","x1gu91a4"]],
    ["택배와 수리 기사 방문에 도움받기",["x1vccuvi","x1hglw6z"]]
  ],
  "B2·집·생활":[
    ["함께 사는 사람과 집안일과 비용을 나누기",["xmdxszx","x14g9vx5","x1aocf0i"]],
    ["임대 계약과 보증금 조건을 확인하기",["x90zddc","x1cg1829","x109rgvd","x6cj43l"]],
    ["집주인의 수리 대응을 이야기하기",["xkny0wi","x2v3dex","x7hnccx"]],
    ["소음과 방문객에 대한 집 규칙을 조율하기",["xizbmp3","x17vwrmh","x7vd80x","xxxdq0e"]],
    ["집안일의 분담과 정리를 이야기하기",["xb7ul59","x4pc5b4","x1a2kbq3"]],
    ["이사와 새집의 상태를 이야기하기",["x112x5co","x1sfsrmn","xk2gigd","x1cdcfo"]],
    ["주거 환경과 집 유지비를 이야기하기",["xt32y2d","x39421b","x1pu3fmj","x1vtfq9p"]]
  ],
  "C1·집·생활":[
    ["집 수리 상황을 설명하고 견적을 비교하기",["x1xcnv14","x1w1095t","x14azzqm"]],
    ["소음과 공사에 대한 이웃의 반응을 이야기하기",["x58xt6f","x1pmmhrb"]],
    ["이사와 임대 선택을 고민하기",["x1at6mlz","x2ydehl","x11mq3vw","x17n3c9t"]],
    ["공유 비용과 집안일을 조율하기",["x1jxujde","xjsfvgg","xx43rxf","xizsus5"]],
    ["집을 정리하고 꾸미는 일을 이야기하기",["xamyxec","xg6q9zf","x1ibfge3","xbqtv6t"]],
    ["집의 조건과 비용을 평가하기",["xbhqmjw","x1u7n5oq","x11j7nc1","x1p1e4qd"]],
    ["주거 환경과 생활 습관을 설명하기",["xwlnmsp","xi4qh62","x10m50b0","x1vp93is"]]
  ],
  "A1·병원·약국":[
    ["몸 상태와 증상을 간단히 설명하기",["xuj143w","xztf51a","x1br4lqz"]],
    ["배가 아프거나 속이 안 좋다고 말하기",["x13ywb6g","xvjm7u","x1id68ez"]],
    ["아픈 신체 부위를 말하기",["x1j74t8c","x3yde7y","x149wbji","x1wkles9"]],
    ["병원과 약국의 위치를 묻기",["xalf25l","x1f03cow"]],
    ["응급 상황에서 도움을 요청하기",["xav9ci0","x1r30tlj","xlc6ue7"]],
    ["상처와 필요한 약을 말하기",["x1i4kqu0","x19t7dnn","xbjlked"]],
    ["감기 증상을 말하기",["x18lg1vh","x1lnfpio","x1f1564v"]],
    ["증상의 위치와 상태를 설명하기",["xd6s4be","xc7xhd0","x1rgij21","x9v6k7i"]]
  ],
  "A2·병원·약국":[
    ["증상이 시작된 시기와 약에 대한 질문 말하기",["xuk8ks6","x19730w6","xwwvnhv"]],
    ["약의 복용 횟수와 방법을 확인하기",["xisi3gh","xr7f8q3","x1ewnq3u","x1ypr8r8"]],
    ["감기와 발열 증상을 설명하기",["x1rx1kmq","x97a11","xypzr3w"]],
    ["알레르기와 피부 증상을 이야기하기",["xx9coon","xqaz6qd"]],
    ["아픈 곳과 다친 경위를 말하기",["xnn7n47","x19z0gdk","xrpagdo"]],
    ["증상의 시작과 회복 상태를 말하기",["xqini1z","x10lwswy","xmzawqa"]],
    ["진료 장소와 예약을 확인하기",["xgaw45y","x7d10ih","xrvqmlf"]],
    ["불편한 증상과 도움을 요청하기",["x17dkkvv","xfhb0n0","x1qe91rh","xra68yk"]]
  ],
  "B1·병원·약국":[
    ["알레르기와 복용 중인 약을 알리고 부작용 묻기",["x19gpfrr","x1ll7tf6","xk0yzd7"]],
    ["진료 예약과 필요한 서류를 확인하기",["x1gcz2v6","x1x9ep7v","x10mkfun","xkfre7r"]],
    ["약의 복용 방법과 반응을 확인하기",["x1o0jsh6","x11ls97v","x1ngw1cz","x8k1n72"]],
    ["목·코와 피로 증상을 설명하기",["xyxn9um","xw7gd42","x1skcv03","x16jl8ug"]],
    ["부상과 출혈 증상을 알리기",["x17p3sbb","x1qalpjg","xu6eylb"]],
    ["악화되는 증상과 호흡 문제를 말하기",["x183zfs7","x11zofbu","xqiji19"]],
    ["처방약과 용량을 확인하기",["x1bpcakf","x1xwiiom"]],
    ["회복과 예방에 관해 이야기하기",["x9xw7kp","x6wrcft"]]
  ],
  "B2·병원·약국":[
    ["증상의 경과를 설명하고 치료 선택지를 묻기",["x1c0rtwv","xst7oti","xj0j9f4"]],
    ["통증의 양상과 부상을 설명하기",["x15rx3q4","x11j26dl","x1u5rmqo","xe0di45"]],
    ["피로와 수면 문제를 설명하기",["xchk3yn","x64vzfy","x1rrlwrg","x1l0v7w4"]],
    ["검사 결과와 치료 방향을 상의하기",["x1hbs8au","x1yc09pq","x1vjn4g3","x1izbj6a"]],
    ["검진과 보험·검사에 대해 묻기",["xbjlkhi","x28t72a","x136wwjr"]],
    ["약의 사용 상황을 이야기하기",["xs8ntvq","x1vs5ecs"]],
    ["회복과 몸 상태에 대한 생각을 말하기",["xyo5k4y","xzg6arh","ximqqs"]],
    ["붓기와 발진의 변화를 설명하기",["x1nryspa","xj7kjwz"]]
  ],
  "C1·병원·약국":[
    ["지속되는 증상과 악화 상황을 설명하고 전문 진료 묻기",["x1vv3bsh","xl97e2m","x1lgt8xh"]],
    ["복용 중인 약과 복용 지침을 확인하기",["x1k0axtq","xfsfy0m","xqji4bh","x1atjznv"]],
    ["지속되는 증상과 기력·수면을 설명하기",["xepz9h4","xqqf07w","xfgmbr6","x15o0bfe"]],
    ["시술 위험과 다른 선택지를 상담하기",["xgdqqnr","xnh3len","xodxwo6","xrwe7s4"]],
    ["경과 진료와 의뢰·질환 관리를 이야기하기",["x1jhotwn","x1d2lex2","x10cvlnh"]],
    ["예방과 생활 습관·운동 복귀를 이야기하기",["x2ki7w5","xln3ghv","x1rugft5"]],
    ["회복 상태와 안심된 소견을 말하기",["x4ythdb","x63v41c"]],
    ["보험과 이전 처방 경험을 설명하기",["x1x0ymv8","x1llgq4i"]]
  ],
  "A1·전화·약속":[
    ["만날 날짜와 시간을 정하기",["xysuzne","x1ku5mno","xkskbph"]],
    ["통화 연결 상태와 잘못 건 번호를 확인하기",["x1rrhw5f","xgam2gw","x125jr2a","x1eiev2w"]],
    ["전화한 사람과 연락처를 확인하기",["x1ngz0p3","xgczcdy","xskngs1","x192fauu"]],
    ["다시 연락하거나 통화 중 기다리기",["x1om17m7","xuohe3z","xxkgs66","x14znm33"]],
    ["통화를 마치고 인사하기",["xvosx5b","x1rj4rg8"]],
    ["만날 시간과 장소를 정하기",["x1lnj9ji","xgrj7fp","xapiltm","x9k4mb9"]],
    ["약속 장소까지 이동 상황을 알리기",["x14edy0i","x1t7ht8i","xd0cg2a","x1buy3tq"]]
  ],
  "A2·전화·약속":[
    ["만날 시간과 장소를 정하고 지연을 알리기",["x17k91yn","x1mr2v5j","x1re042m"]],
    ["통화 품질을 확인하고 다시 듣기",["xio1npe","xnblvrg","x62h1np"]],
    ["전화할 시간과 연락처를 정하기",["x19vhlbt","x8v9g0o","x13rpzuy","x3d80uv"]],
    ["전화 메시지와 부재를 알리기",["x1xe2432","x8gxvax","xpkzjlk","x1jmmcft"]],
    ["만날 날짜와 장소를 조율하기",["xdrvf5q","xv1dkd1","xfhibs4","xk5rlfg"]],
    ["약속 장소의 도착·대기 상황을 알리기",["xberxmx","xf0j1x4","x1hbx3m2","x1ca9pv2"]],
    ["약속을 확인하고 다시 연락하기",["x15qg82f","x16lqdgc","xlk5pa2"]]
  ],
  "B1·전화·약속":[
    ["전화로 예약을 확인하고 일정을 변경하기",["x3aaycc","xa87gzm","x1sqct92","xuqotmb"]],
    ["약속 취소와 변경 사항을 알리기",["x1i4ltb6","x1iinzpg","xs034yb"]],
    ["약속 시간을 조정하고 확인하기",["xg3av2j","xj8nk6b","x7uydev","x15syxm5"]],
    ["부재중 전화에 다시 연락하기",["x1y9ccvx","xr6whpv","x12e3cgh","x14etlgx"]],
    ["통화를 연결하고 기다려 달라고 요청하기",["xv4py5y","xo5mzxz","xcsr814","x1qo6e57"]],
    ["전화에서 정보를 확인하거나 전달하기",["xacb88t","x1ubx68x","x3qm9oc"]],
    ["약속 장소와 참석 여부를 알리기",["x7s4db8","x1fu08qa","xx1ph84"]]
  ],
  "B2·전화·약속":[
    ["통화 시간을 조정하고 잠정 일정을 정하기",["x1scdeo4","x1qf38c","x114bh2e"]],
    ["약속 취소나 미루는 사유를 설명하기",["x1obp3x5","xz5hxem","x4nihif","xgqntc4"]],
    ["여러 사람의 일정을 조정하기",["xm6z8fp","xfnieh6","x19f76i4","xqgzunr"]],
    ["전화가 엇갈리거나 통화가 어려운 상황을 알리기",["x1guxjav","x4dx82r","x13zouie","x85q4e7"]],
    ["나중에 연락하고 진행 상황을 전하기",["x1s7zn2c","x1krxx3m","xxv6ykw","x165vel8"]],
    ["대화와 약속을 유동적으로 조정하기",["x2sp7wg","x1s6d3bd","x1g6u9ld","x113x6nq"]],
    ["다시 통화하고 시간 내 준 데 감사하기",["x1qimog9","x7fkjbt"]]
  ],
  "C1·전화·약속":[
    ["기존 약속을 확인하고 변경 가능 여부를 조율하기",["x1geknhf","xhvk4","xudt6qb"]],
    ["회의 날짜와 가능한 시간을 조율하기",["x85me1k","x1k7zjyc","x8nmvkx","x6ugkr5"]],
    ["약속 날짜를 확정하고 다시 확인하기",["xhziax0","x1ip2x61","x1ck8wrf","xjfbw6c"]],
    ["전화 목적을 밝히고 통화 상태를 조정하기",["x19daqxu","x1utqnnp","x67q51d","xql6b91"]],
    ["늦음과 부재중 통화·변경 사항을 알리기",["xiocyy1","xrw6fod","x16pl5gv","x1cji0oe"]],
    ["전화 시점과 메시지를 조율하기",["x13bp0sw","x1qm13bm","x1yddbjv","xx1su6x"]],
    ["일정 조율이 가능함을 알리기",["x1lpxzjh","xps0jr"]]
  ],
  "A1·쇼핑":[
    ["매장에서 옷을 둘러보고 입어 본 뒤 고르기",["xpqml93","x1200kg7","x2bjehv"]],
    ["상품의 가격을 묻고 반응하기",["x1qhncdh","xd708rk","x1jzjdl"]],
    ["계산 방법과 영수증을 확인하기",["x1wbpzta","xw5vwyx","x1ai4ggj","xle2fh4"]],
    ["옷의 크기를 비교하기",["x110rlga","x108nvip","xunz38p","xlbuo2t"]],
    ["상품과 사이즈의 위치를 확인하기",["xapqy69","x9i7ra2","xe47jkf","x1lick4p"]],
    ["색상과 선물 여부를 이야기하기",["x1mlvbua","x1rbnezn","xsu7bh7"]],
    ["구매 수량과 영업시간을 확인하기",["xnoz7w7","x1wd6r08","xl5zgam","xxi9f00"]]
  ],
  "A2·쇼핑":[
    ["찾는 옷과 사이즈를 설명하기",["xlk05if","x11jlu11","x1e1pbbh"]],
    ["옷과 신발을 입어 보고 크기를 확인하기",["xjjqfzv","x19v8bn0","x1ucb6pa","x17vnd2p"]],
    ["상품의 색상을 묻기",["xd2reut","x1rkmp60"]],
    ["할인과 쿠폰을 확인하기",["xjwhe3g","x3i4mm3","xnnrc0i","x1ni06go"]],
    ["재고·가격·소재를 살펴보기",["xilv5l5","x1pco4ju","xktoimg","x123laed"]],
    ["선물과 포장을 요청하기",["x62hmix","xt4ucct","x1bru5im"]],
    ["물건의 위치와 배송·대기 상황을 묻기",["x1bs8dd9","xybea19","xrdzlow"]],
    ["구매한 물건에 대한 생각을 말하기",["x1ffj9es","x13dh51w"]]
  ],
  "B1·쇼핑":[
    ["상품을 반품하거나 사이즈를 교환하기",["xvhbj7h","x15ofxnr","xg0fjdv"]],
    ["반품·환불과 보증 조건을 확인하기",["x1jlv7vj","x1lhgeq7","xzbf61f","x1j92sm4"]],
    ["가격을 비교하고 구매를 고민하기",["x1nqwtx9","x150r5gl","xeesm5o"]],
    ["온라인 주문과 배송을 확인하기",["x15ph94l","x1ljvh1w","xsgmxt"]],
    ["스타일과 수선을 알아보기",["x6uwen4","x1mct7ld","x1xbiyg3"]],
    ["재고와 구매 보류를 확인하기",["xn40whu","x18mduk0","xewo9sz"]],
    ["결제 방식과 청구 금액을 확인하기",["x1bv6299","x1y38yy6"]],
    ["충동구매와 가격 비교를 이야기하기",["x1bnkqpd","xb9xq1s"]],
    ["상품의 관리와 피부 적합성을 확인하기",["x1iiiwrj","x12j61gc"]]
  ],
  "B2·쇼핑":[
    ["상품 상태를 설명하고 환불을 요청하기",["x1ml2daz","xq5f4oq","x5izm46"]],
    ["가격과 배송비를 협상하기",["xirxdzb","x19t5xbq","x1mkyliy","xdmak87"]],
    ["예산과 가격 대비 품질을 이야기하기",["x86svp9","xw1z6","xgptrln","xomzdzw"]],
    ["할인과 저렴한 구매를 이야기하기",["xnuzk81","x15im1z1","x1c6ev4y","x12vdaeu"]],
    ["상품을 비교하고 구매를 고민하기",["xaszi5i","x191kglx","xhvitye","x56jv4l"]],
    ["주문을 취소하거나 상품 문제를 알리기",["x187o7ug","x161uhdx","xnkolvu"]],
    ["구매 습관과 상품 품절을 이야기하기",["x135eyic","x1owruj6","xgqqsty"]]
  ],
  "C1·쇼핑":[
    ["원하는 상품을 설명하고 가격과 보류를 문의하기",["x1c9er5v","xjarvp0","x1xedq0o","xxevdsi"]],
    ["불량품·보증과 환불 문제를 제기하기",["x1is4ejd","xjlsdl1","xi5cqqr","xcy54a2"]],
    ["지출과 장기적인 가치를 따져 보기",["x174yncg","x1rhn0zc","x1je96gv","x1c7x1hb"]],
    ["상품 후기와 판매 경험을 평가하기",["x12s6j8z","xg14vb4","x1g5zazy","x1sggmr8"]],
    ["쇼핑 습관과 선호를 이야기하기",["xiy3ufa","x1l2h7w2","xhh3l1y","x1ikn7nb"]],
    ["할인·가격과 구매 시기를 이야기하기",["x1sp5ndm","x1m1x0rg","x13fd30n"]],
    ["배송 날짜와 서비스 문제를 확인하기",["x4y30r0","x1lydghd"]]
  ],
  "A1·감정·의견":[
    ["기분을 말하고 걱정하는 친구를 안심시키기",["c38","xpn8x4e","x10768cc"]],
    ["기분을 표현하기",["x37ia3c","xo2r3mm","x1wfj34b","xcy36tw"]],
    ["배고픔과 기대·두려움을 말하기",["x169o83b","x1ybgl4m","x1gytf3t","xce559m"]],
    ["좋아하는지 말하고 공감하기",["c39","x1adlw5c","x12rmpf8","x16zlzje"]],
    ["상대의 이야기에 반응하기",["c37","xx8zhrw","xlu18j9","xzic4eu"]],
    ["사과에 반응하고 나쁜 상황을 표현하기",["c36","x91vdt9","x1b07j8l","x1kygsa8"]],
    ["생각에 반응하거나 모른다고 말하기",["xlwbez2","x1jf4nux"]]
  ],
  "A2·감정·의견":[
    ["시험에 대한 걱정을 말하고 상대에게 공감하기",["c33","x19dlcnu","x1bx2hi9"]],
    ["기대되는 일과 좋은 소식에 반응하기",["c29","xybn0b3","xdst255","x1u4uczl"]],
    ["상대의 소식과 친절에 반응하기",["xrorpss","x4psnu9","x1v60xyd","x1e0owa0"]],
    ["기분과 스트레스의 변화를 말하기",["xnghfx9","x1td17zb","x1jvxupm","xn5v06u"]],
    ["의견을 묻고 동의 여부를 말하기",["x1o5cfm0","xe2w8bs","x1wugbqy","x1qakamw"]],
    ["상대를 안심시키고 상황을 묻기",["c30","xboksi4","x18et1gn"]],
    ["계획에 반응하고 마음을 전하기",["c34","xg0mr51","x5s55sc"]]
  ],
  "B1·감정·의견":[
    ["선호를 말하고 제안에 동의하기",["x1ignu36","c31","c35"]],
    ["다른 의견에 반응하기",["c32","x70sf4q","xt9f3a7","x7ok27y"]],
    ["취향과 선호를 말하기",["c40","xfuzevh","x139ce9i"]],
    ["결정을 미루거나 상대에게 맡기기",["x1889w67","xkws9ol","x13ymmr1"]],
    ["불편하거나 부정적인 감정을 말하기",["xj8ftik","xvx3s7e","x5kz1iu","xacz22j"]],
    ["부담감과 소외감을 표현하기",["xx4j69c","xhfgaaj"]],
    ["위로와 도움에 반응하기",["x15wlkgx","x1wl8410","x9145v9","x1538im0"]],
    ["상황에 적응하며 앞으로를 낙관하기",["x1ga6neu","xek28zo"]]
  ],
  "B2·감정·의견":[
    ["결정을 망설이는 이유를 설명하고 의견 차이를 인정하기",["c43","x17vkq07","c44"]],
    ["마음이 복잡하거나 바뀌었다고 말하기",["c41","xggmyzj","x1qmqg6h","xn72ha9"]],
    ["상대의 의견에 반대하거나 요점을 짚기",["xeqq06c","x14i0d9b","x1i0676d","x1nfkc2g"]],
    ["상황을 양면에서 바라보기",["c42","xf6zq01","x4lcnzj"]],
    ["뜻밖의 결과에 반응하기",["x1qd9rcd","xvxvytc","x1fmkm4z"]],
    ["기쁘거나 관심이 없음을 표현하기",["xbk2177","x1o1d1wb","xt94lyq"]],
    ["어려운 상황의 감정을 표현하기",["x1e3cs3t","xo1k9qw","x82rtec"]],
    ["긍정적인 관점을 제안하기",["x64g9w","xamwtar"]]
  ],
  "C1·감정·의견":[
    ["서로 다른 선택지에 대한 생각의 변화를 설명하기",["x16otlpq","x1s5znk5","x83mut4"]],
    ["확신이 없어도 제안에 참여하기",["x1wttji6","x1n3xdz3","x5xwrbs"]],
    ["의견 차이와 공감을 표현하기",["x1dpxp7t","xoouvsi","x1ltiykn"]],
    ["상대의 말에 상처받은 감정을 설명하기",["xvz1nko","x1x651wa","x1yf7w02","x2hvgsd"]],
    ["사건에 대한 감정과 반응을 돌아보기",["x19vmtic","x1imos4k","x11in95","x1ac6ygt"]],
    ["결과를 평가하고 감사하기",["xmg85d3","x8przh","xzkao73"]],
    ["상황을 섣불리 해석하지 않도록 권하기",["xni3w9q","x1oqgzf2","xqnljjb"]],
    ["불만과 소외감을 솔직하게 표현하기",["xqsezle","x2kejqa"]]
  ],
  "A1·직장·면접":[
    ["새 직장에서 하는 일을 소개하고 질문하기",["x17cf4ku","c63","c65"]],
    ["동료에게 인사하고 직업을 소개하기",["x1bd4fmr","x1nh4b3l","x4wsb4c"]],
    ["퇴근하며 다시 만날 시간을 말하기",["c64","x1977icg","xzo5j8q"]],
    ["도움을 주고받고 감사하기",["c66","x1lnunfk","xe48l1p","xcxew3e"]],
    ["바쁨과 잠시 자리를 비움을 알리기",["xnlzrk3","x15gk35u","xetfc6h"]],
    ["회의와 자리의 위치·시간을 묻기",["xdjwgi","x1pyotpb","x1xv78vw"]],
    ["일의 시작과 완료를 말하기",["xcs2nt4","x1l7xk3e","xcqqlkl","x1vdwtj4"]],
    ["휴식과 점심시간을 알리기",["x14ko3nb","x1vnyxsb"]]
  ],
  "A2·직장·면접":[
    ["담당 업무와 마감을 설명하고 일을 맡기",["c27","x1n2g04j","c24"]],
    ["대화를 요청하고 의견에 반응하기",["x100l5k2","c25","xz0zmfn"]],
    ["파일·출력과 서명을 요청하기",["x1mlpfum","xxp3il5","x1t6tpnw","xnrqw0v"]],
    ["회의와 일정 가능 여부를 말하기",["c67","x1d4ddrv","x1w90rf2"]],
    ["근무 장소와 시간을 이야기하기",["x1tp3k5z","x16kq3cp","xe9vh7j"]],
    ["휴가와 휴무를 이야기하기",["x130a31","x1gw0q63"]],
    ["업무 상황과 담당자를 확인하기",["x170w8vm","xda6iyv","xnhk8jw"]],
    ["동료와 점심·경력을 이야기하기",["xcg453q","xhmma9v"]],
    ["지원 사실을 말하고 명함을 건네기",["x1b7vgi5","x1q2qmmb"]]
  ],
  "B1·직장·면접":[
    ["면접에서 경력과 강점을 설명하고 다음 단계를 묻기",["x1prnfsu","c28","x1u6j8ah"]],
    ["업무를 설명하고 진행 상황을 공유하기",["c21","xtfoq1v","xg3vun","x1ddk9hs"]],
    ["회의 일정을 조정하고 참석 여부를 알리기",["c23","x9okt9f","xx8fxyr","xf3re6s"]],
    ["의견을 명확히 하고 자료를 다시 검토하기",["c26","x1xd7ycs","xk6ujme"]],
    ["면접에서 자기소개와 지원 동기를 나누기",["x194vyxr","x1i4v6ig","xekaliw","x10dj3h8"]],
    ["업무 일정과 연락을 조율하기",["c22","xwtss3k","x1b9a4i"]],
    ["업무 지원과 부재를 알리기",["xgdxd2e","x1pexcew","x5cddmb"]],
    ["면접에서 일하는 방식과 시작 시점을 말하기",["xg9nnz0","x1bgfx7i"]]
  ],
  "B2·직장·면접":[
    ["회의에서 다른 접근법과 일정 변경을 제안하기",["x1v8402v","x2h0d5t","x1krszhe"]],
    ["회의의 논의 순서와 초점을 조율하기",["c68","xhd3kwh","xjeylr6","x8jglyf"]],
    ["의견을 확인하고 반대 관점을 제시하기",["c69","c70","c71","x1cu6yj3"]],
    ["업무 범위와 우선순위를 정하기",["x134zk6i","x1ntzafp","x1djwkra","xnuzy2o"]],
    ["프로젝트 방향과 진행 상황을 말하기",["xnp65g","xaoe68m","xxlu0fn","xvdot6p"]],
    ["업무 담당과 승인 절차를 조율하기",["xlqo3t0","x158tk58","x7qtmrh"]],
    ["연봉과 근무 조건을 이야기하기",["x1jhhi4f","x46y83k","xogiwla"]]
  ],
  "C1·직장·면접":[
    ["일정의 위험을 설명하고 다음 단계를 정하기",["x1i68xf8","xncy6il","x1fg8edt"]],
    ["근거를 제시하며 정중하게 반론하기",["x5zyyym","xp65vrt","xltamqq","xvbtkr6"]],
    ["우선순위와 합의 방식을 조율하기",["xr9ct7p","x16u1843","xrgwjvj"]],
    ["이전 경력과 원하는 역할을 소개하기",["x14leahp","x1mn6ouh","x13bdph2","x1kpmnkv"]],
    ["업무 담당자와 후속 논의를 정하기",["x1elabhu","x1pfgtmd","xwotbee","x1lygtt3"]],
    ["업무 여력과 고객 기대를 관리하기",["xrxke98","x17huwqy","xokm4xa"]],
    ["피드백을 구하고 제안 검토 시간을 요청하기",["x70n3qv","x165sil2"]],
    ["의미를 명확히 하고 논의의 초점을 유지하기",["x197dyjn","xzs906d"]]
  ],
  "A1·카페·식당":[
    ["음료를 주문하고 포장 여부를 말하기",["x181ld2c","x1nxc51e","c03","c01"]],
    ["음료와 수량을 고르기",["xt7stxb","x106kgsa","x1yqxbdw","x1wjlou5"]],
    ["주문 옵션을 확인하기",["c02","x2sxybj","xv4a9lm","x9q3ssw"]],
    ["직원을 불러 필요한 것을 요청하기",["xapyoo4","xpsdg2f","x1mkp72f","xyaqcj5"]],
    ["앉을 자리를 묻기",["c06","x135qcf4","x1b0kfpn"]],
    ["가게 이용에 필요한 정보를 묻기",["x13jwzct","xt8qgx9","xuymt0q","xu8vees"]],
    ["음식에 대한 반응을 말하기",["x1bk5xid","xctpfi3"]]
  ],
  "A2·카페·식당":[
    ["음료 옵션을 바꾸고 계산을 요청하기",["x1sbcod7","c72","c04"]],
    ["주문 옵션을 바꾸기",["x1gez7q9","x1pqodw2","xus1e39"]],
    ["메뉴를 보고 주문 준비하기",["c73","x1cl80mv","xtdivmd","c05"]],
    ["메뉴의 내용과 종류를 묻기",["x7m8xvp","x8ed92l","x1b0sipv","x4ipsuz"]],
    ["추천 메뉴와 이용할 자리를 묻기",["x1ve3a2e","xcs377s","x1y5tump"]],
    ["식사 중 필요한 것을 요청하기",["xa4806z","x1nko28","x185ui1s","xcxo5e"]],
    ["가게 이용에 필요한 정보를 주고받기",["x19ug3dk","x11lfhf2","x1r8tdug","xw6msiz"]]
  ],
  "B1·카페·식당":[
    ["식사 조건을 알리고 계산 방법을 요청하기",["c75","xkgaqg9","c76"]],
    ["조건에 맞는 메뉴를 추천받기",["c74","x1czlcr4","xv0h9j2"]],
    ["음식의 조리와 구성을 조정하기",["x17cdag9","x1ve98xv","x7qy8il","x1db3jj0"]],
    ["자리와 대기 시간을 확인하기",["x1nf6l3c","x1gho61q","x1y836hz"]],
    ["식당 자리를 예약하기",["x1eg563i","x10bam8c"]],
    ["계산 내용을 확인하기",["c77","x2u5mth"]],
    ["주문이나 대기 문제를 알리기",["x1p0lac3","x1tm1n3m","xplvw30"]],
    ["식사에 필요한 것을 요청하기",["x1wxpyvf","x1bhu9qt","x18zej7h"]],
    ["먹고 싶은 것과 음식의 느낌을 말하기",["xfpscvh","x1qwv962"]]
  ],
  "B2·카페·식당":[
    ["주문 문제를 설명하고 조리 방법을 요청하기",["c78","xh1dlx8","c79"]],
    ["함께 먹을 음식과 음료를 고르기",["x2frdqj","x101lpbd","x1vbst","x1x4wgjc"]],
    ["축하하거나 감사하며 식사를 대접하기",["c80","c81","x1cs3egw","xafnqaf"]],
    ["메뉴와 제공 시간을 조율하기",["x1bhjl1","xec0s1r","xrzug0l","x1u8ii9d"]],
    ["식당과 서비스에 대한 인상을 말하기",["x1o5unkn","x18hdtz4","x6ufy5g","xw6g0nq"]],
    ["먹고 싶은 것과 식습관을 말하기",["x1mufcty","x1vx53ca","x1c2wn2o","x7ukk3a"]],
    ["음식 맛을 평가하기",["xj3f573","x1hyw6z3"]]
  ],
  "C1·카페·식당":[
    ["식단 조건을 확인하고 음식 문제를 알리기",["x1x1qq4a","xvkfdlj","x1dyjjl"]],
    ["코스와 음료를 고르기",["x81ag35","xyvki4x","x1o6ak"]],
    ["식사와 식당 경험을 평가하기",["x1g4ry0v","xgeovm2","xky1q0p","x1cjfimq"]],
    ["자리와 머무는 시간을 요청하기",["x1tz13x5","xk04zbe"]],
    ["식습관과 음식의 맛을 말하기",["x1yo4mo0","xy17yya","x1n4a903"]],
    ["식사를 마무리하고 다음 계획을 제안하기",["x11k3z3f","x17cl8z4","xsryqpj"]],
    ["식당 경험의 장단점을 말하기",["x1bf9tq4","xhe1jwq","xkpj9od","x1srl73a"]],
    ["예약과 주문 상황을 조율하기",["x23g5cb","x1u21g3z","x1qerd2s"]]
  ],
  "A1·스몰토크":[
    ["처음 만나 인사하고 출신과 사는 곳 말하기",["c45","x1b8uf2k","x1hdigtv"]],
    ["안부를 묻고 답하기",["c07","x26ewm7","x1plsqln","xl8vgpe"]],
    ["오랜만에 만났을 때 인사하기",["c08","x1m9mjcz","xb4d39d","xlmb33h"]],
    ["이름과 출신·사는 곳을 묻기",["x1r8kccy","x18obw50","x12y34a1"]],
    ["날씨를 이야기하기",["x1auyjh1","x1xu3at2"]],
    ["헤어질 때 인사하기",["xoxywtx","x18dqa19","x11f4jk5"]],
    ["되묻고 감사를 주고받기",["c13","xsgfbcv","x1dftd42"]],
    ["공감하거나 늦은 것을 사과하기",["xmz0iuv","xwepze3","x1o8msb5"]]
  ],
  "A2·스몰토크":[
    ["근황을 주고받고 대화를 마치기",["x6jvous","c09","xf5l3ul"]],
    ["상대의 말을 이해하고 생각하기",["c11","c12","c14"]],
    ["일과 사는 곳을 알아가기",["x198884z","x1g874tw","x1hfateo","x1j0q181"]],
    ["주말과 최근 일을 묻기",["xl8l46l","x1056rgu","xedc1w9","xpie0qp"]],
    ["모임에 온 사람과 대화 시작하기",["x3uzxxo","xie5p6y","xvucoa7","x1gxzsf2"]],
    ["날씨와 한 주의 느낌을 말하기",["xrv3mp7","x4ar8c9"]],
    ["칭찬과 반가움을 표현하기",["xzaxa7o","x1n69rik"]],
    ["만남을 마치고 안부 전하기",["x17td4e2","x8r5rc","x1a7qn0d"]]
  ],
  "B1·스몰토크":[
    ["오랜만에 만나 근황을 나누고 연락을 약속하기",["c46","c10","xcck2gr"]],
    ["처음 만나 상대를 알아가기",["x1i4kdy6","xwpiauh","x1578q97","x3caf68"]],
    ["화제를 꺼내고 관심을 말하기",["c47","x11nhhaj","xw785d","c48"]],
    ["일과 생활의 근황을 묻기",["x1m3km43","xhd999c","xjf5n1l","x4flgia"]],
    ["우연과 시간의 흐름에 반응하기",["xmrdt5l","x1o8ft6v","x3kvig4"]],
    ["다시 만났을 때 근황을 주고받기",["x1uy44eg","x1jtyqhq","x8kmqkr"]],
    ["상대의 기분과 날씨에 관해 말하기",["x1renq6e","x1dzmjl3"]],
    ["다음 만남을 제안하며 대화 마무리하기",["xdntjk9","xhvz6u7"]]
  ],
  "B2·스몰토크":[
    ["아는 사람인지 확인하고 다음 만남을 제안하기",["x1jwln6i","c51","c50"]],
    ["이름을 확인하고 대화에 조심스럽게 참여하기",["c52","x63unkk","xrqsrjh","x1ndxsx9"]],
    ["대화를 마치고 다음 만남을 제안하기",["c49","xaatdjv","x1rfop1u"]],
    ["전에 만난 인상을 이야기하기",["x1mriof4","xfc3pgz"]],
    ["대화 주제를 열고 관심을 보이기",["x1ozkc75","xtbzrcz","xdkwxk5","x1le7oig"]],
    ["잘못 전한 말을 바로잡고 반응하기",["x18jhssl","x13jn03t","xs1sgp3"]],
    ["상대의 상황에 공감하기",["x1vary39","x1l722l1","x19yvize"]],
    ["경험과 대화 방식을 이야기하기",["x14m82vm","xvc0ctm","xtsoz2r"]]
  ],
  "C1·스몰토크":[
    ["정식으로 인사하고 상대의 일에 관심을 보이기",["x1986h8","x19jn2rt","x15dhp4d"]],
    ["처음 또는 이전에 만난 사람을 알아보기",["x1pzfwsp","xeee5up","x1h0lwhc"]],
    ["서로의 근황과 놓친 이야기를 묻기",["x18b2tgx","x1cxntoh","xnf00h5","x56y0bw"]],
    ["대화를 마치고 다시 연락하기",["x1om2acn","xfxoyqd","xgcbx6m"]],
    ["반가운 재회와 대화 기회를 표현하기",["x123gzr1","x10a727n","x12171ys","xrny98o"]],
    ["대화와 공통 관심사에 대한 생각을 말하기",["xyy8xul","x15smnp2","xy1pywp","xqkv7oa"]],
    ["상대의 말에 반응하고 다시 묻기",["x1jejic0","x1cbaug2","x5q3hyx","xrrw99w"]]
  ],
  "A1·여행":[
    ["길을 잃었을 때 역까지 가는 길을 묻기",["c20","c17","x2xmcgw"]],
    ["장소가 어디에 있는지 묻기",["c53","xilwyyw","x3ybpim","xlwckok"]],
    ["지도와 공항·택시 위치를 확인하기",["x15tu9c1","x91kr37","x1ilca7s"]],
    ["거리와 소요 시간을 묻기",["x1co8qns","xntbnxg","x9xnspn"]],
    ["이동할 때 표를 요청하기",["xi8571l","x1i73siy","xq9recc","x4tphen"]],
    ["택시에서 목적지와 정차를 말하기",["x1k93o4x","x1vo6g4r"]],
    ["여행 목적과 짐을 설명하기",["xg5ap5m","xys7ymz","x2zv11z","x1ce27rs"]],
    ["체크아웃과 영업 시간을 묻기",["c16","xzkjqup"]]
  ],
  "A2·여행":[
    ["호텔 예약을 확인하고 짐을 맡기기",["c15","xy0gqot","x1wkcb19"]],
    ["호텔 방과 숙박 조건을 확인하기",["x1185bpo","x12xr353","xdbte2o","x1nisgxh"]],
    ["호텔에서 문제를 알리고 체크아웃하기",["x1ygdvaz","x1mxertn","x18gh8n8"]],
    ["기차와 공항 가는 교통편을 묻기",["x155523e","x1sbjysf","x112wt46","xwyblid"]],
    ["교통과 환전에 필요한 정보를 확인하기",["xdewukc","x1m84slj","xum3tl"]],
    ["이동 방향과 시간을 확인하기",["c18","x1fjtyva","xo7fc60","xfpphjc"]],
    ["여행 중 도움과 안전을 확인하기",["c19","c54","xbfo8ng","xy1ecgp"]]
  ],
  "B1·여행":[
    ["항공편 지연과 환승 문제를 설명하기",["c55","x1lr8r79","c57"]],
    ["항공 이동과 짐의 문제를 확인하기",["x1anj5kp","x1u0ykwz","x15jv5zx","x13rs6tw"]],
    ["교통편과 승강장을 확인하기",["x1n1tr6z","xnc0o6t","x1mjjndu","xvl8n1y"]],
    ["호텔 숙박을 변경하거나 요청하기",["xbil7mn","xqfilq6","xngle9d","x1d3zrny"]],
    ["호텔 조건과 빈방을 알아보기",["c56","xzuir4n","xax8tsk"]],
    ["여행 중 문제와 이동 계획을 이야기하기",["x1o6c1a","xptx2mj","x127oa5e","xe4lfg3"]],
    ["주변 여행지와 식당을 추천받기",["c58","x8cocj4","xalcxe7"]]
  ],
  "B2·여행":[
    ["여행 취향을 설명하고 현지 장소를 추천받기",["c62","xbdwfds","x1qmvt0u"]],
    ["수하물과 분실물을 신고하기",["c59","x8n2h4t","x7qqe6g"]],
    ["호텔 청구와 객실 문제를 알리기",["c61","x1u984vm","xpksj0e"]],
    ["숙박·항공의 변경과 보상을 요청하기",["c60","x1qx2p96","x1xw297k","x1cb24fw"]],
    ["방문 장소와 이동 경로를 고르기",["x1ppqgr3","xfx8ttv","x17qfb5m","x1dp3kgt"]],
    ["여행 경비와 준비를 이야기하기",["xoff8r4","xx4a5h1","x162cl6f"]],
    ["낯선 곳에서 방향을 찾기",["x1vkfy7r","x1mzs53"]],
    ["여행이 몸과 마음에 미친 영향을 말하기",["x1cuxafb","x1rwgqdv","x1o53evf"]]
  ],
  "C1·여행":[
    ["여행 일정과 원하는 여행 방식을 설명하기",["x12gnuju","x10kyeg0","x1a4fxxt"]],
    ["지연에 대비하고 변경 수수료를 조율하기",["xpxiuk2","x1kn9ixa","xliw4r6","x1qeafdn"]],
    ["숙소 문제와 예약 사항을 조율하기",["x1pcxfj0","x1ebyf26","x1srr7ag","xi5ok34"]],
    ["여행지의 조건과 이동 방법을 비교하기",["xuivve9","x8dng1j","xrti4va","x1tevzvi"]],
    ["여행 중 경험을 돌아보기",["x12sjpyt","x17gv6sf","xyo71ic","x14uctpf"]],
    ["여행 습관과 컨디션을 말하기",["xmpz1y0","xc3szr0","x9f2ttr","x7r147"]],
    ["여행 준비와 숙소의 장단점을 말하기",["xqj0us5","x1cbhyu"]]
  ]
};
function nextExpressionGroup(unit){
  const groups=unit && EXPRESSION_GROUPS[unit.id]; if (!groups) return null;
  const group=groups.find(([,ids])=>ids.some(id=>!S.cards[id]));
  return group ? {goal:group[0],cards:group[1]} : null;
}
function refreshHomeDay(){
  if (document.visibilityState === "visible" && homeShownDay && homeShownDay !== dayKey() &&
      (location.hash === "#home" || !location.hash) && !document.querySelector(".sheet")) route();
}
document.addEventListener("visibilitychange", refreshHomeDay);
document.addEventListener("sheetclosed", () => queueMicrotask(refreshHomeDay));
function levelSuggestionPanel(){
  const suggestion=getLevelSuggestion();
  if(!suggestion)return null;
  const panel=h("section",{class:"card-s level-suggestion","aria-label":"시작 수준 제안"},
    h("h2",{class:"sec-h"},`${suggestion.level} 수준도 살펴볼까요?`),
    h("p",{class:"ctx"},"최근 직접 고른 난이도 느낌을 바탕으로 한 제안이에요. 실력 판정이 아니며, 바꾸지 않아도 괜찮아요."));
  const accept=h("button",{class:"primary",type:"button",onclick:()=>{
    if(!resolveLevelSuggestion("accept"))return;
    session=null;location.hash="#home";route();toast(`${suggestion.level} 수준으로 바꿨어요. 설정에서 다시 고를 수 있어요.`);
  }},`${suggestion.level}로 바꾸기`);
  const later=h("button",{class:"ghost",type:"button",onclick:()=>{
    if(!resolveLevelSuggestion("later"))return;
    panel.remove();toast("지금 수준을 유지할게요.");
  }},"지금 수준 유지");
  panel.append(h("div",{class:"row"},accept,later));return panel;
}
function viewHome(app){
  homeShownDay = dayKey();
  clearTimeout(homeDayTimer);
  const tomorrow = new Date(); tomorrow.setHours(24, 0, 0, 0);
  homeDayTimer = setTimeout(refreshHomeDay, tomorrow - Date.now() + 100);
  const today = S.hist[dayKey()]||0, g = goal(), daily = ensureDaily(), sessionDone = daily.done.includes("session");
  const curriculum = buildCurriculum(), suggested = conversationNextUnit(curriculum) || nextRotationUnit(curriculum), reviewCandidate = conversationReviewCandidate(curriculum);
  const dueIds = dueList(), due = dueIds.length, fresh = sessionNewPool(curriculum, curriculum.units.indexOf(suggested)).length;
  const dueTags = {};
  dueIds.forEach(id => { const card = cardById(id); if (card) { const tag = card.tag || "내 표현"; dueTags[tag] = (dueTags[tag] || 0) + 1; } });
  const dueSummary = Object.entries(dueTags).slice(0,3).map(([tag,n])=>`${tag} ${n}개`).join(" · ");
  const newLeft = Math.min(fresh, Math.max(0, NEW_PER_DAY-(S.newDay===dayKey()?S.newCount:0)));
  const gear = h("button",{class:"iconbtn press",type:"button","aria-label":"설정",onclick:()=>{ sfx("tap"); openSettings(); },html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'});
  const cher = h("button",{class:"tchip press",type:"button","aria-label":`체리 ${S.cherries||0}개, 앵두 꾸미기`,"data-chip":"cherry",onclick:openShop,html:CHERRY}, String(S.cherries||0));
  const fl = h("button",{class:"tchip press",type:"button","aria-label":`${streakNow()}일 연속, 달력 보기`,"data-chip":"streak",onclick:openCalendar,html:FLAME}, String(streakNow()));
  app.append(h("div",{class:"top home-top"}, h("div",{class:"logo"}, "재잘"), h("div",{class:"topr"}, fl, cher, gear)));

  const hr = new Date().getHours();
  const hello = hr < 5 ? "늦은 시간에도 반가워!" : hr < 11 ? "좋은 아침!" : hr < 17 ? "반가워!" : hr < 22 ? "좋은 저녁!" : "자기 전에 함께 연습해요!";
  const line = sessionDone ? "오늘의 기본 학습을 마쳤어! 더 하고 싶다면 자유롭게 골라 봐." : due ? `복습 일정이 된 표현 ${due}개는 표현함에서 확인할 수 있어.` : S.sessions ? "새로운 대화가 기다려. 함께 이야기해 보자!" : "처음이지? 오늘의 기본 학습부터 함께 시작하자.";
  /* a freeze that just saved the streak is the more useful news */
  const msg = today === 0 && daysAway() >= 2 && !(S.freezeNotice && S.freezeNotice.day === dayKey())
    ? {b:"다시 만나서 반가워!", t:"쉬어도 괜찮아. 오늘 할 수 있는 만큼 함께 해 보자.", mood:"happy"}
    : homeMessage(today, g, due, newLeft);
  const m = mascot(64, msg ? msg.mood : today >= g ? "happy" : "idle"); speaker = m;
  const mascotButton = h("button",{class:"mascot-button",type:"button","aria-label":"앵두 반응 보기",onclick:() => { setMood(m,"happy"); sfx("tap"); haptic(10); setTimeout(()=>setMood(m,"idle"), 1300); }},m);
  const greeting = h("section",{class:"greet home-greeting"}, mascotButton, h("div",{class:"bubble"+(msg&&msg.risk?" risk":""),"data-msg":msg?msg.b:"default"}, h("b",{}, msg ? msg.b : hello), msg ? msg.t : line));
  if (boostOn()) app.append(h("p",{class:"note"}, h("span",{class:"chip boostchip",html:BOLT.replace("<svg",'<svg width="14" height="14"')}, ` 2배 XP · ${Math.ceil((S.boostUntil-Date.now())/60000)}분 남음`)));

  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return {k:dayKey(d), d}; });
  const WD = ["일","월","화","수","목","금","토"];
  const studiedDays = days.filter(x => (S.hist[x.k] || 0) > 0).length;
  const stamps = h("div",{class:"stamps",role:"list","aria-label":"최근 7일 출석"}, ...days.map((x,i)=>{ const on = (S.hist[x.k]||0) > 0;
    return h("div",{class:"stamp"+(on?" on":"")+(i===6?" now":""),role:"listitem","aria-label":`${WD[x.d.getDay()]}요일 ${on?"학습함":"쉼"}`}, h("i",{html:FLAME}), h("span",{}, i===6 ? "오늘" : WD[x.d.getDay()])); }));
  const ring = h("div",{class:"ring",html:ringSvg(today/g, 96, 10, today>=g?"var(--mint)":"var(--butter)")}, h("div",{class:"lbl"}, h("b",{}, String(today)), h("span",{}, "/ "+g+" XP")));
  const pending = S.pendingSession && Array.isArray(S.pendingSession.steps) ? S.pendingSession : null;
  const unit = (pending && pending.unit && curriculum.units.find(u=>u.id===pending.unit.id)) ||
    (!pending && S.focusUnit && curriculum.units.find(u=>u.id===S.focusUnit)) || suggested;
  // The offer must describe the review that actually selected this lesson.
  // Transfer reviews have priority in conversationNextUnit, even when a
  // different legacy review is also due.
  const transferCandidate = !pending && !S.focusUnit ? taskTransferNextCandidate(
    S.taskTransferReviews, curriculum.units.filter(u=>u.lvl===myLevel() && conversationFor(u.id)),
    myLevel(), S.rotation && S.rotation[myLevel()], Date.now()) : null;
  const offeredReview = transferCandidate && transferCandidate.unit.id===unit.id
    ? {kind:"transfer",candidate:transferCandidate}
    : !pending && !S.focusUnit && reviewCandidate && reviewCandidate.unit.id===unit.id
      ? {kind:"conversation",candidate:reviewCandidate} : null;
  const pendingStep = pending && pending.steps[pending.i];
  const pendingCard = pendingStep && typeof pendingStep.type === "string" && !pendingStep.type.startsWith("word") && pendingStep.type !== "speakout" ? cardById(pendingStep.id) : null;
  const pendingWord = pending && (pending.wordOnly || (pendingStep && typeof pendingStep.type === "string" && pendingStep.type.startsWith("word")));
  const focusTitle = pending ? (pending.integrated ? pending.integrated.goal : pendingWord ? "단어 학습 이어하기" : pendingCard ? `${pendingCard.tag || "내 표현"} · 이어서 연습` : "이어서 학습하기") : `이번 주제 · ${unit.tag}`;
  const homeLesson = conversationFor(unit.id) || sceneForUnit(unit.id);
  const storyPlan=!pending && typeof unifiedCurriculumPlan==="function" ? unifiedCurriculumPlan(unit.id) : null;
  const firstStory=storyPlan && storyPlan.steps.find(step=>step.episodeId);
  const storyLesson=firstStory && unifiedEpisodeLesson(firstStory.episodeId);
  const storyProgress=typeof getUnifiedUnitProgress==="function" ? getUnifiedUnitProgress(unit.id) : null;
  const homeGroup = nextExpressionGroup(unit);
  const maxCards = goal() <= 10 ? 2 : goal() <= 30 ? 4 : 10;
  const sessionDue = Math.min(due, 8, maxCards);
  const newBudget = Math.max(0, Math.min(NEW_PER_DAY-(S.newDay===dayKey()?S.newCount:0), maxCards-sessionDue));
  const oldScene = sceneForUnit(unit.id);
  const candidateIds = oldScene && !unit.completedTask ? oldScene.cards : homeGroup ? homeGroup.cards : unit.cards;
  const sessionNew = Math.min(4,newBudget,candidateIds.filter(id=>!S.cards[id]).length);
  const focusDescription = pending ? "중단한 학습을 이어서 진행해요." : storyPlan?.storyGoal || (homeLesson ? homeLesson.goal : sessionNew && homeGroup ? homeGroup.goal : "익힌 표현을 다시 떠올리고 연습해요.");
  const conversationPreview = !pending && conversationFor(unit.id);
  const flowIcons = [ICON.spk,
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4zM8 10h8"/></svg>'];
  const flowStep = (index, label, support) => h("div",{class:"home-flow-step"},
    h("span",{class:"home-flow-icon","aria-hidden":"true",html:flowIcons[index]}), h("b",{},label), h("small",{},support));
  const lessonCard = h("div",{class:"home-lesson-card"},
    h("div",{class:"daily-plan-head"}, h("div",{}, h("h2",{id:"daily-plan-title",class:"sec-h"}, pending ? "이어 할 학습" : sessionDone ? "기본 학습 1회 완료" : "이번에 할 학습"),
      h("p",{class:"ctx"}, pending ? (sessionDone ? "오늘 기본 학습은 마쳤어요. 시작한 학습을 이어가요." : "중단한 학습을 이어가요.") : sessionDone ? "이번 학습을 마쳤어요. 아래 XP 목표는 별도예요." : "상대의 말을 듣고 내 이야기를 나눠요.")),
      h("span",{class:"chip"+(sessionDone ? " ok" : "")}, pending ? (sessionDone ? "기본 학습 완료 · 이어하기" : "이어하기") : sessionDone ? "기본 학습 완료" : "기본 학습 1회")),
    h("div",{class:"learning-focus"}, h("b",{}, focusTitle), h("p",{}, focusDescription),
      !pending ? h("small",{}, storyLesson ? `먼저 '${storyLesson.episode.t}'의 생활 장면을 듣고 답해요.` : "생활 속 대화를 듣고 내 말로 답해요.") : "",
      !pending && storyProgress && storyProgress.totalSteps ? h("small",{}, `이야기 진행 ${storyProgress.completedSteps}/${storyProgress.totalSteps}장면${storyProgress.completed ? " · 학습 완료" : ""}`) : ""),
    conversationPreview || (pending && pending.story) ? h("div",{class:"home-learning-flow","aria-label":"학습 흐름"},
      flowStep(0,"대화 듣기","이야기 속에서"), h("span",{class:"home-flow-arrow","aria-hidden":"true"},"›"),
      flowStep(2,"내 말로 답하기","힌트는 필요할 때"), h("span",{class:"home-flow-arrow","aria-hidden":"true"},"›"),
      flowStep(1,"표현 익히기","모르는 단어와 표현")) : "",
    h("button",{class:"cta",type:"button",onclick:()=>{ sfx("tap"); resumeSessionNext = !!pending; location.hash="#learn"; }},
      h("div",{}, h("b",{}, pending ? (pending.i >= pending.steps.length ? "학습 결과 보기" : `${pending.i+1}/${pending.steps.length}부터 이어하기`) : sessionDone ? "한 번 더 연습하기" : S.sessions ? "오늘 학습 시작하기" : "첫 학습 시작하기"),
        h("span",{}, pending ? "중단한 학습을 이어가요" : "듣고 답하며 필요한 표현을 익혀요")),
      h("span",{class:"arrow","aria-hidden":"true"},"→")),
    due ? h("p",{class:"ctx"},`표현함에서 다시 볼 표현 ${due}개가 있어요.`) : "",
    offeredReview ? h("div",{class:"review-offer"},h("p",{},"지난 대화의 표현을 이번 장면에서 다시 만날 수 있어요."),h("button",{class:"ghost sm",type:"button",onclick:()=>{
      if(offeredReview.kind==="transfer"){
        const list=Array.isArray(S.taskTransferReviews)?S.taskTransferReviews:[];
        const result=taskTransferResolve(list,list.indexOf(offeredReview.candidate.match.record),"later",Date.now());
        if(!result.ok){toast("다시 만날 표현을 찾지 못했어요.");return;}
        S.taskTransferReviews=result.records;
      } else offeredReview.candidate.review.due=Date.now()+DAY;
      save();app.replaceChildren();viewHome(app);const heading=$("#daily-plan-title");if(heading){heading.setAttribute("tabindex","-1");heading.focus({preventScroll:true});}toast("이 표현은 다음에 다시 만나요.");
    }},"다음에 다시 만나기")) : "",
    pending ? h("button",{class:"ghost sm",type:"button",onclick:()=>{
      S.pendingSession = null; save(); resumeSessionNext = false; location.hash = "#learn";
    }},"이전 학습을 그만두고 새로 시작") : "");
  const rewards = h("details",{class:"card-s home-rewards",open:sessionDone && !daily.chest},
      h("summary",{},sessionDone && !daily.chest ? "학습 보상 · 상자 열기 가능" : "학습 보상 · XP와 추가 미션"),
      h("div",{class:"daily-overview"}, ring, h("div",{class:"daily-details"},
        h("b",{}, `코스 기준 · ${unit.lvl} · ${unit.tag}`), h("span",{}, `기존 표현함 복습 대기 ${due}개`), dueSummary ? h("span",{}, dueSummary) : "",
        h("span",{}, today >= g ? "XP 목표 달성 · 활동 보상" : `XP 목표 ${g} · 활동 보상`))),
      missionsCard());
  const plan = h("section",{class:"daily-plan"+(pending ? " has-pending" : ""),"aria-labelledby":"daily-plan-title"}, lessonCard, rewards);
  app.append(greeting);
  const levelSuggestion=levelSuggestionPanel();if(levelSuggestion)app.append(levelSuggestion);
  app.append(plan);
  const recentPractice = Array.isArray(S.integratedHistory) ? S.integratedHistory.find(entry=>entry && Number.isFinite(entry.t)) : null;
  const recentAnswers = recentPractice && Array.isArray(recentPractice.speak) ? recentPractice.speak.filter(answer=>answer && answer.turn !== "ai") : [];
  const recentVoice = recentAnswers.filter(answer=>answer.mode === "voice").length;
  const recentEdited = recentAnswers.filter(answer=>answer.mode === "voice-edited").length;
  const recentText = recentAnswers.filter(answer=>answer.mode === "text").length;
  const growth = h("section",{class:"card-s growth", "aria-labelledby":"growth-title"},
    h("div",{class:"growth-head"}, h("h2",{id:"growth-title",class:"sec-h"},"차곡차곡 쌓이는 학습 기록"),
      h("button",{class:"ghost sm",type:"button",onclick:openCalendar}, "기록 보기")),
    h("p",{class:"ctx"},"학습에 참여한 기록이에요. 실력이 얼마나 늘었는지는 이 숫자만으로 알 수 없어요."),
    recentPractice && recentVoice + recentEdited + recentText > 0 ? h("p",{class:"ctx", "data-recent-practice":"true"}, `최근 대화 참여 · 음성 ${recentVoice}회 · 음성·입력 함께 사용 ${recentEdited}회 · 직접 입력 ${recentText}회`) : "",
    h("div",{class:"growth-stats"},
      h("div",{}, h("b",{}, `${studiedDays}일`), h("span",{}, "최근 7일 학습")),
      h("div",{}, h("b",{}, `${Object.keys(S.scenePractice||{}).length}개`), h("span",{}, "연습한 상황")),
      h("div",{}, h("b",{}, `${streakNow()}일`), h("span",{}, "연속 학습"))), stamps);
  app.append(h("details",{class:"card-s home-activity"}, h("summary",{},"학습 기록과 앵두의 여행"), growth, climbCard()));
  const ic = installCard(); if (ic) app.append(ic);
  const bc = backupCard(); if (bc) app.append(bc);

  if (!S.placement) app.append(h("button",{class:"cta alt",onclick:()=>{ location.hash="#placement"; }},
    h("div",{}, h("b",{},"실력 진단하고 맞춤 코스 받기"), h("span",{},"3~4분이면 내 레벨에 맞는 단원부터 시작해요")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
  /* the one thing worth knowing from AI chats; device status lives in 나 */
  const weak = Object.entries(S.errors||{}).filter(([k,v])=>v>=2).sort((a,b)=>b[1]-a[1])[0];
  if (weak) app.append(h("p",{class:"note"}, h("span",{class:"chip warn",title:"AI 대화에서 가장 자주 제안된 유형. 실제 오류 판정은 아니에요."}, "AI 제안: "+(ERR_KO[weak[0]]||"기타")+" "+weak[1]+"회 · 오류 판정 아님")));
}

/* home shows one next practice instead of a button per mode: the next unheard 해외살이 day,
   or the unit's role-play when listening was done more recently and this browser can run the AI */
function nextPracticeCard(){
  const eps = (S.ear && S.ear.eps) || {}, lastListen = Math.max(0, ...Object.values(eps).map(r=>r.t||0));
  const ep = EPISODES.map((e,i)=>({e,i})).filter(({e,i})=>epUnlocked(i) && !eps[e.id] && LEVELS.indexOf(e.lvl)<=LEVELS.indexOf(myLevel())).sort((a,b)=>LEVELS.indexOf(b.e.lvl)-LEVELS.indexOf(a.e.lvl))[0]?.e;
  const u = nextRotationUnit(buildCurriculum()), aiOk = "gpu" in navigator && llm.gpu !== null;
  const talkFirst = aiOk && (!ep || lastListen > (S.lastTalkT||0));
  const card = (mode, b, sub, go) => h("button",{class:"cta alt next-practice","data-cta":mode,onclick:()=>{ sfx("tap"); S.practiceMode = mode; save(); go(); }},
    h("div",{}, h("small",{class:"np-k"}, mode === "listen" ? "선택 · 듣기 연습" : "선택 · 말하기 연습"), h("b",{}, b), h("span",{}, sub)), h("span",{class:"arrow","aria-hidden":"true"},"→"));
  if (!talkFirst && ep) { const i = EPISODES.indexOf(ep), er = earRate();
    return card("listen", ep.id.startsWith("beginner-") || ep.id === "advanced-c1" ? `${ep.lvl} 듣기 · ${ep.t}` : `해외살이 Day ${i+1} · ${ep.t}`, er==null ? "자막 없이 듣고, 들은 대로 움직여 봐요" : `처음 듣기 ${er}% · 자막 없이 듣고 움직이기`, () => { location.hash = "#abroad"; }); }
  if (talkFirst && u.scen) return card("talk", "AI 상황극 고르기", `${myLevel()} 수준의 상황부터 살펴보고 말로 연습하기`, () => { location.hash = "#talk"; });
  return card("listen", "앵두와 해외살이", "다시 들으면 처음보다 훨씬 잘 들려요", () => { location.hash = "#abroad"; });
}

/* ---------- LEARN: build a 5-minute interleaved session ---------- */
/* Rotation is advanced only after a completed automatic session introduced new expressions. */
function nextRotationUnit(curriculum){
  const level = myLevel(), candidates = curriculum.units.filter(u=>u.lvl===level && (u.cards.some(id=>!S.cards[id]) || (!u.complete && u.hasTask && u.expressionComplete && !u.completedTask)));
  const last = S.rotation && S.rotation[level];
  if (!candidates.length) return curriculum.units.find(u=>u.lvl===level && u.id===last) || curriculum.units.find(u=>u.lvl===level) || curriculum.units[curriculum.cur];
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
  /* new chunks come from the chosen/current unit, then the following units, then the learner's own saved chunks */
  const cur = buildCurriculum(); let from = cur.units.indexOf(nextRotationUnit(cur)), selectedManually = false;
  if (S.focusUnit) { const fi = cur.units.findIndex(u=>u.id===S.focusUnit); if (fi > -1) { from = fi; selectedManually = true; } S.focusUnit = null; }
  let pool = sessionNewPool(cur, from);
  const lesson = cur.units[from] && sceneForUnit(cur.units[from].id);
  if (lesson) { const priority=new Map(lesson.cards.map((id,i)=>[id,i]));
    pool = pool.slice().sort((a,b)=>(priority.has(a.id)?priority.get(a.id):999)-(priority.has(b.id)?priority.get(b.id):999)); }
  const unitPool = pool.filter(c=>cur.units[from] && cur.units[from].cards.includes(c.id));
  const lessonPool = lesson ? unitPool.filter(c=>lesson.cards.includes(c.id)) : [];
  const group = nextExpressionGroup(cur.units[from]);
  const groupPool = group ? unitPool.filter(c=>group.cards.includes(c.id)) : [];
  const freshPool = lesson && !cur.units[from].completedTask ? lessonPool : group ? groupPool : unitPool.length || selectedManually ? unitPool : pool.filter(c=>cur.units[from] && c.lvl===cur.units[from].lvl);
  const reserve = selectedManually && freshPool.length && S.newCount < NEW_PER_DAY ? 1 : 0;
  const due = dueList().slice(0, Math.min(8, maxCards-reserve));
  const newBudget = Math.max(0, Math.min(NEW_PER_DAY - S.newCount, maxCards - due.length));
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
  if (unit && lesson && fixed.length && lesson.cards.every(id=>S.cards[id] || fresh.includes(id)) && (!unit.completedTask || selectedManually)) lesson.turns.forEach((_,turn)=>fixed.push({type:"scene",id:unit.id,turn}));
  return {steps: fixed, i:0, combo:0, xp:0, right:0, total:0, misses:{}, retried:new Set(), started:Date.now(), done:false, rotationUnit:!selectedManually && fresh.length && unit && fresh.some(id=>unit.cards.includes(id)) ? unit.id : null, unit: unit && {id:unit.id, complete:unit.complete, lvl:unit.lvl}};
}
/* One learning journey uses reviewed turns from the same unit. Legacy sessions are not rewritten. */
function buildIntegratedSession(){
  const s=buildSession(), lesson=s.unit && sceneForUnit(s.unit.id);
  if (!lesson || lesson.turns.length < 2) return s;
  const words=[];
  lesson.turns.forEach((turn,index)=>toks(turn.en).forEach(token=>{
    const entry=lookupTok(token), owners=FORM_OWNERS.get(token);
    if (entry && (!owners || owners.size===1) && !words.some(x=>x.word===entry.w)) words.push({word:entry.w,turn:index,band:entry.band||0});
  }));
  // Prefer content words from different turns and avoid always choosing the first, easiest word.
  const related=[];
  for (let i=0;i<lesson.turns.length && related.length<2;i++) {
    const choice=words.filter(x=>x.turn===i).sort((a,b)=>b.band-a.band)[0];
    if(choice) related.push(choice);
  }
  for (const choice of words.sort((a,b)=>b.band-a.band)) if(related.length<2 && !related.includes(choice)) related.push(choice);
  s.integrated={unit:lesson.id,goal:lesson.goal,listen:[],words:[],speak:[]};
  const reviews=s.steps.filter(st=>!["scene","firstspeak","speakout"].includes(st.type)), steps=[];
  lesson.turns.forEach((_,turn)=>{
    steps.push({type:"integratedListen",id:lesson.id,turn});
    related.filter(w=>w.turn===turn).forEach(w=>steps.push({type:"integratedWord",id:"w:"+w.word,unit:lesson.id}));
    steps.push({type:"integratedSpeak",id:lesson.id,turn});
    const count=Math.ceil(reviews.length/(lesson.turns.length-turn));
    steps.push(...reviews.splice(0,count));
    related.filter(w=>w.turn===turn-1).forEach(w=>steps.push({type:"integratedRecall",id:"w:"+w.word,unit:lesson.id}));
  });
  related.filter(w=>w.turn===lesson.turns.length-1).forEach(w=>steps.push({type:"integratedRecall",id:"w:"+w.word,unit:lesson.id}));
  s.steps=steps;
  return s;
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
    session = wordOnlyNext ? buildWordSession() : buildConversationSession();
    session.resumable = !hasPending;
    if (lightNext && !session.integrated) session.steps = session.steps.slice(0, 6);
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
  const step = s.steps[s.i], card = ["speakout","scene","integratedListen","integratedSpeak","conversation"].includes(step.type) ? {id: step.id} : ["integratedWord","integratedRecall"].includes(step.type) || step.type.startsWith("word") ? wordCard(step.id) : cardById(step.id);
  if (!card) { s.i++; return renderStep(); }
  const combo = h("span",{class:"combo","aria-label": s.combo>=2 ? `${s.combo}연속 정답` : ""});
  if (s.combo >= 2) combo.innerHTML = FLAME + `<span>${s.combo}</span>`;
  app.append(h("div",{class:"topbar"}, h("button",{class:"x","aria-label":"그만하기",onclick:()=>{ session=null; location.hash="#home"; route(); }},"×"),
    h("div",{class:"prog",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(s.steps.length),"aria-valuenow":String(s.i)}, h("i",{style:`width:${Math.max(4, s.i/s.steps.length*100)}%`})), combo));
  const box = h("section",{class:"task"}); app.append(box);
  if (step.type === "conversation") {
    taskConversation(box,step);
    box.setAttribute("tabindex","-1");
    box.setAttribute("aria-label",`대화 ${s.i+1}단계 · ${((step.episodeId && unifiedEpisodeLesson(step.episodeId)) || conversationFor(step.id) || {}).goal || "대화 연습"}`);
    window.scrollTo(0,0); box.focus({preventScroll:true});
    return;
  }
  if (step.type.startsWith("integrated")) { const text={integratedListen:["듣고 뜻 이해하기","대화를 듣고 질문의 의미를 알아봐요"],integratedWord:["단어 익히기","들은 문장에 나온 단어를 익혀요"],integratedRecall:["단어 떠올리기","익힌 단어를 기억에서 꺼내요"],integratedSpeak:["내 말로 답하기","들은 표현을 내 상황에 맞춰 사용해요"]}[step.type];
    if (text) box.append(h("div",{class:"step-purpose","aria-label":"이번 문제의 학습 목적"},h("span",{},session.integrated.goal),h("b",{},text[0]),h("small",{},text[1]))); }
  if (step.type === "integratedListen") return taskIntegratedListen(box, step);
  if (step.type === "integratedWord") return taskIntegratedWord(box, card, step);
  if (step.type === "integratedRecall") return taskIntegratedRecall(box, card, step);
  if (step.type === "integratedSpeak") return taskIntegratedSpeak(box, step);
  const purpose = {listen:["듣고 뜻 이해하기","표현의 소리와 뜻을 연결해요"], tiles:["문장 만들기","단어 순서를 익혀 표현을 만들어요"], recall:["표현 떠올리기","뜻을 보고 영어 표현을 기억에서 꺼내요"], shadow:["듣고 따라 말하기","표현의 소리와 리듬을 연습해요"], cloze:["문장 완성하기","문맥에 맞는 표현을 떠올려요"], firstspeak:["내 문장으로 말하기","배운 표현을 내 상황에 맞춰 써 봐요"], speakout:["길게 말하기","배운 표현을 활용해 내 이야기를 해요"], wordintro:["새 단어 만나기","뜻과 쓰임을 살펴봐요"], wordmean:["단어 뜻 확인하기","단어의 뜻을 떠올려요"], wordcloze:["문장 속 단어 떠올리기","단어를 문맥 속에서 연습해요"], wordrecall:["단어 떠올리기","뜻을 보고 단어를 기억에서 꺼내요"], wordmake:["단어 써 보기","단어를 내 문장에 활용해요"]}[step.type];
  const context = step.type === "speakout" || step.type === "scene" ? (unitById(step.id) || {}).tag : card.tag;
  if (purpose) box.append(h("div",{class:"step-purpose","aria-label":"이번 문제의 학습 목적"}, h("span",{}, context || (step.type.startsWith("word") ? "단어" : "내 표현")), h("b",{},purpose[0]), h("small",{},purpose[1])));
  if (step.reviewReason) box.append(h("p",{class:"ctx study-reason"}, step.reviewReason === "due" ? "전에 익힌 표현을 복습할 때가 되어 다시 만나요." : step.reviewReason === "retry" ? "방금 어려웠던 표현을 다시 연습해요." : "이미 익힌 표현을 한 번 더 떠올려요."));
  if (step.type === "scene") return taskSituationScene(box, step);
  if (step.type === "speakout") return taskSpeakout(box, step);
  if (step.type === "firstspeak") return taskFirstSpeak(box, card, step);
  ({listen:taskListen, tiles:taskTiles, recall:taskRecall, shadow:taskShadow, wordmean:taskWordMean, wordcloze:taskWordCloze, wordintro:taskWordIntro, wordrecall:taskWordRecall, wordmake:taskWordMake, cloze:taskCloze})[step.type](box, card, step);
}
function integratedNext(){ hush(); session.i++; rememberSession(session.i); save(); renderStep(); }
function taskIntegratedListen(box, step){
  const lesson=sceneForUnit(step.id), turn=lesson && lesson.turns[step.turn];
  if (!turn) return integratedNext();
  const m=header(box, "듣고 상황을 이해해요", "think");
  const answerTask=step.turn>0;
  box.append(h("p",{class:"ctx"},answerTask?"대화를 듣고 들은 대답을 골라요.":"상대의 질문과 대답을 듣고 질문의 뜻을 골라요."));
  let heard=false, shown=false, slowed=false, hinted=false, tries=0, busy=false, solved=false;
  const note=h("p",{class:"ctx",role:"status"},"소리를 먼저 들어 보세요."), opts=h("div",{class:"opts",hidden:true});
  const play=h("button",{class:"speak jumbo",type:"button"},"대화 듣기"), slow=h("button",{class:"ghost",type:"button"},"천천히 듣기");
  const reveal=h("button",{class:"ghost",type:"button"},"글로 보기");
  const hint=h("button",{class:"ghost",type:"button"},"핵심 단어 보기");
  const run=async rate=>{ if (busy || solved) return; if(rate<1)slowed=true; busy=true; play.disabled=slow.disabled=true;
    const first=await say(turn.en,rate,play,m,{exact:true});
    if (!box.isConnected || solved) return;
    if(first) await new Promise(resolve=>setTimeout(resolve,250));
    if (!box.isConnected || solved) return;
    const second=first && await say(turn.answer,rate,play,m,{exact:true,alt:hasAltVoice(turn.answer)});
    if (!box.isConnected || solved) return;
    busy=false; play.disabled=slow.disabled=false; heard=heard || !!second;
    note.textContent=second ? (answerTask?"들은 대답을 골라요.":"들은 질문의 뜻을 골라요.") : "음성을 재생하지 못했어요. 다시 듣거나 글로 볼 수 있어요.";
    if (second) opts.hidden=false;
  };
  play.onclick=()=>run(1); slow.onclick=()=>run(.75);
  hint.onclick=()=>{ hinted=true; hint.disabled=true; const keys=[...new Set(toks(turn.en).filter(t=>lookupTok(t)))].slice(0,2);
    note.textContent=keys.length ? "핵심 단어 · "+keys.join(" · ") : "첫 단어 · "+(toks(turn.en)[0]||""); };
  reveal.onclick=()=>{ shown=true; opts.hidden=false; reveal.disabled=true;
    box.insertBefore(h("div",{},h("p",{class:"prompt-en"},turn.en),answerTask?h("p",{class:"prompt-en"},turn.answer):""),opts); note.textContent="글을 보고 진행한 경우 듣기 성공으로 기록하지 않아요."; };
  const same=lesson.turns.filter(t=>t.ko!==turn.ko && t.en!==turn.en), level=lesson.id.split("·")[0];
  const alternatives=[...same,...shuffle(Object.values(SCENE_LESSONS).filter(s=>s.id.startsWith(level+"·")).flatMap(s=>s.turns))].filter(t=>t.ko!==turn.ko && t.en!==turn.en);
  const others=alternatives.filter((t,i,a)=>a.findIndex(x=>x.ko===t.ko)===i).slice(0,3);
  const choices=answerTask ? [{text:turn.answer,correct:true},...turn.wrong.map(text=>({text,correct:false}))] : [{text:turn.ko,correct:true},...others.map(t=>({text:t.ko,correct:false}))];
  shuffle(choices).forEach(o=>opts.append(h("button",{class:"opt",type:"button",onclick:ev=>{
    if (!o.correct) { tries++; ev.currentTarget.disabled=true; note.textContent="한 번 더 들어 보고 골라요."; return; }
    solved=true; hush(); opts.querySelectorAll("button").forEach(b=>b.disabled=true);
    session.integrated.listen.push({turn:step.turn,heard,shown,slowed,hinted,correct:tries===0});
    if (heard) track("listen");
    session.xp+=addXP(heard?3:1); rememberSession(session.i+1);
    box.append(h("p",{class:"prompt-en"},turn.en),h("p",{class:"ctx"},turn.ko),h("p",{class:"prompt-en"},turn.answer));
    actionBar(h("button",{class:"primary",type:"button",onclick:integratedNext},"다음"));
  }},o.text)));
  box.append(h("div",{class:"row"},play,slow,hint,reveal),note,opts);
  setTimeout(()=>{if(box.isConnected)run(1);},300);
}
function taskIntegratedWord(box, card){
  const e=card.word; header(box,"들은 말의 핵심 단어를 익혀요","think");
  const lesson=sceneForUnit(session.integrated.unit), example=lesson.turns.find(t=>toks(t.en).some(w=>lookupTok(w)?.w===e.w));
  const intro=h("div",{class:"card-s"},h("b",{class:"wordbig"},e.w),h("p",{},e.ko),speakBtn(e.w,"단어 듣기"),example?h("p",{class:"ctx"},example.en):"");
  box.append(h("p",{class:"ctx"},"뜻과 소리를 살펴본 다음 기억에서 떠올려요."),intro);
  const begin=h("button",{class:"primary",type:"button",onclick:()=>{
    intro.remove(); begin.remove(); box.append(h("p",{class:"prompt-en"},e.w));
    const pool=shuffle(Object.values(WORDS).filter(x=>x.w!==e.w && x.pos===e.pos && x.ko!==e.ko)).sort((a,b)=>Math.abs(a.band-e.band)-Math.abs(b.band-e.band)).filter((x,i,a)=>a.findIndex(y=>y.ko===x.ko)===i).slice(0,3), wrap=h("div",{class:"opts"});
    shuffle([e,...pool]).forEach(o=>wrap.append(h("button",{class:"opt",type:"button",onclick:()=>{
      wrap.querySelectorAll("button").forEach(b=>b.disabled=true); const correct=o.w===e.w;
      const existed=!!(S.words && S.words[e.w]), hasCard=!!S.cards["w:"+e.w], canSchedule=hasCard || wordNewLeft()>0;
      if (canSchedule) { if (!existed) courseAdd(e.w); if (!hasCard) S.wordNew.n++; schedule("w:"+e.w,correct?3:1); setStage(e.w,correct); }
      session.integrated.words.push({word:e.w,correct}); track("word_review");
      session.xp+=addXP(2); rememberSession(session.i+1);
      box.append(h("p",{class:"ctx"},correct?"기억에서 잘 떠올렸어요.":"다시 만날 수 있도록 뜻을 확인해요."),wordInfo(e));
      if (!canSchedule) box.append(h("p",{class:"ctx"},"오늘 새 단어 분량을 채워 이 단어의 복습 일정은 만들지 않았어요."));
      actionBar(h("button",{class:"primary",type:"button",onclick:integratedNext},"다음")); save();
    }},o.ko))); box.append(wrap);
  }},"뜻 떠올리기"); box.append(begin);
}
function taskIntegratedRecall(box, card){
  const e=card.word; header(box,"방금 익힌 단어를 떠올려요","think");
  box.append(h("p",{class:"ctx"},"뜻을 보고 영어 단어를 말하거나 입력해요."),h("p",{class:"prompt-ko"},e.ko));
  const blank=h("span",{class:"blank"}); box.append(h("p",{class:"prompt-en"},blank));
  clozeFlow(box,{word:e.w,forms:formsOf(e.w),target:e.w,blanks:[blank],onDone:(score)=>{
    const record=session.integrated.words.find(x=>x.word===e.w); if(record)record.recalled=score>=.6;
    if(S.cards["w:"+e.w]) {schedule("w:"+e.w,score>=.6?3:1);setStage(e.w,score>=.6);}
    session.xp+=addXP(score>=.6?2:1); rememberSession(session.i+1);
    $("#app").querySelectorAll(".actionbar").forEach(x=>x.remove()); box.append(wordInfo(e));
    actionBar(h("button",{class:"primary",type:"button",onclick:integratedNext},"다음")); save();
  }});
}
function taskIntegratedSpeak(box, step){
  const lesson=sceneForUnit(step.id), turn=lesson && lesson.turns[step.turn]; if (!turn) return integratedNext();
  header(box,"내 말로 답하고 이어 가요","happy");
  box.append(h("p",{class:"prompt-en"},turn.en),h("p",{class:"ctx"},turn.ko),speakBtn(turn.en,"질문 듣기"),
    h("p",{class:"ctx"},"짧게 답해도 괜찮아요. 막히면 예시를 듣고 필요한 부분만 바꿔 보세요."));
  const example=h("div",{class:"card-s",hidden:true},h("p",{class:"ctx"},"이렇게 답할 수 있어요. 그대로 연습하거나 내 상황에 맞게 바꿔 보세요."),h("p",{class:"prompt-en"},turn.answer),speakBtn(turn.answer,"답변 예시 듣기"));
  const help=h("button",{class:"ghost sm",type:"button",onclick:()=>{example.hidden=!example.hidden;help.textContent=example.hidden?"답변 예시 보기":"답변 예시 닫기";}},"답변 예시 보기");
  box.append(help,example);
  const ta=h("textarea",{rows:"2",placeholder:"말하거나 영어로 입력해요","data-ph":"말하거나 영어로 입력해요","aria-label":"직접 답하기"}), mic=micFor(ta), again=h("button",{class:"ghost sm",type:"button"},"다시 말하기");
  again.hidden=true; again.onclick=()=>{if(caps.dict && !ta.disabled)mic.recordAgain();}; ta._onSpoken=()=>{again.hidden=!caps.dict;};
  const review=h("div",{class:"card-s",hidden:true}), send=h("button",{class:"primary",type:"button",disabled:true},"답 확인하기"); let followupMode=null;
  const inputMode=field=>field.dataset.voiceInput==="1"?(field.dataset.voiceEdited==="1"?"voice-edited":"voice"):"text";
  const trackInput=(field,button)=>field.addEventListener("input",e=>{if(e.isTrusted && field.dataset.voiceInput==="1")field.dataset.voiceEdited="1";button.disabled=!field.value.trim();if(!field.value.trim()){delete field.dataset.voiceInput;delete field.dataset.voiceEdited;}});
  trackInput(ta,send);
  send.onclick=async()=>{send.disabled=true; await stopDict(); if(!box.isConnected)return; const answer=ta.value.trim(); if(!answer){send.disabled=false;return;} followupMode=null;
    review.hidden=false; review.replaceChildren(h("p",{class:"ctx"},"내 답"),h("p",{},answer),h("p",{class:"ctx"},"참고 표현 · 다른 자연스러운 답도 괜찮아요"),h("p",{class:"prompt-en"},turn.answer),speakBtn(turn.answer,"예문 듣기"));
    if (llm.engine) { const ai=h("button",{class:"ghost",type:"button"},"AI에게 표현 제안 받기"), tip=h("p",{class:"ctx",role:"status"});
      ai.onclick=async()=>{ ai.disabled=true; tip.textContent="표현을 살펴보고 있어요.";
        try { const result=await llmJSON('Suggest one natural English version of the learner answer, preserving meaning. Return JSON {"better":"..."}.',`Question: ${turn.en}\nAnswer: ${answer}`,120);
          if (!box.isConnected || review.hidden) return; tip.textContent=result && typeof result.better==="string" && result.better.trim() ? "AI 제안 · "+result.better.trim() : "제안을 준비하지 못했어요.";
        } catch(e) { if(box.isConnected && !review.hidden)tip.textContent="AI 제안을 불러오지 못했어요. 참고 표현을 확인해 보세요."; }
      }; review.append(ai,tip);
      const more=h("button",{class:"ghost",type:"button"},"AI와 한마디 더"), moreBox=h("div",{hidden:true});
      more.onclick=async()=>{more.disabled=true;moreBox.hidden=false;moreBox.textContent="다음 질문을 준비하고 있어요.";
        try { const result=await llmJSON(`You are a friendly English partner for a CEFR ${unitById(lesson.id)?.lvl || 'A1'} learner. Ask one brief natural follow-up question. Return JSON {"reply":"...", "reply_ko":"..."}.`,`Topic: ${lesson.goal}\nQuestion: ${turn.en}\nLearner: ${answer}`,120);
          if(!box.isConnected || review.hidden)return;
          if(!result || typeof result.reply!=="string" || !result.reply.trim()) throw new Error("empty reply");
          const next=h("textarea",{rows:"2",placeholder:"한마디 더 답해요","data-ph":"한마디 더 답해요","aria-label":"AI 후속 질문에 답하기"}), nextMic=micFor(next), done=h("button",{class:"ghost",type:"button",disabled:true},"추가 답변 확인");
          trackInput(next,done);
          done.onclick=async()=>{await stopDict();if(!box.isConnected || !next.value.trim())return;followupMode=inputMode(next);next.disabled=true;nextMic.disabled=true;done.disabled=true;done.textContent="추가 답변 확인했어요";};
          moreBox.replaceChildren(h("p",{class:"prompt-en"},result.reply),h("p",{class:"ctx"},typeof result.reply_ko==="string"?result.reply_ko:""),speakBtn(result.reply,"질문 듣기"),h("div",{class:"answer"},nextMic,next),done);
        } catch(e) { if(box.isConnected && !review.hidden){moreBox.textContent="다음 질문을 불러오지 못했어요. 그대로 계속할 수 있어요.";more.disabled=false;} }
      }; review.append(more,moreBox); }
    send.hidden=true; actionBar(h("button",{class:"ghost",type:"button",onclick:()=>{review.hidden=true;send.hidden=false;send.disabled=false;$("#app").querySelectorAll(".actionbar").forEach(x=>x.remove());}},"다시 답하기"),
      h("button",{class:"primary",type:"button",onclick:()=>{session.integrated.speak.push({turn:step.turn,mode:inputMode(ta)}); if(followupMode)session.integrated.speak.push({turn:"ai",mode:followupMode});
        if (step.turn===lesson.turns.length-1) { S.scenePractice=S.scenePractice||{}; S.scenePractice[lesson.id]={at:Date.now(),modes:session.integrated.speak.map(x=>x.mode==="voice"?"음성 입력":x.mode==="voice-edited"?"음성·입력 함께 사용":"직접 입력")}; }
        session.xp+=addXP(4); track("produce");
        integratedNext();}},"다음"));
  };
  box.append(h("div",{class:"answer"},mic,ta,again),h("p",{class:"ctx"},"인식된 내용을 확인하고 수정하거나 다시 말할 수 있어요. 입력한 답은 말하기 완료로 기록하지 않아요."),send,review);
}
function taskSituationScene(box, step){
  const lesson=sceneForUnit(step.id), turn=lesson && lesson.turns[step.turn]; if (!turn) { session.i++; rememberSession(session.i); return renderStep(); }
  box.append(h("div",{class:"step-purpose","aria-label":"이번 문제의 학습 목적"}, h("span",{},"상황 연습"),h("b",{},"상황에서 써 보기"),h("small",{},"상대의 말에 어울리는 답을 연습해요.")));
  header(box, `상황 연습 · ${step.turn+1}/${lesson.turns.length}`);
  const note=h("p",{class:"ctx",role:"status"}), opts=h("div",{class:"opts"});
  box.append(h("p",{class:"ctx"},lesson.goal),h("p",{class:"prompt-en"},turn.en),h("p",{class:"ctx"},turn.ko),
    speakBtn(turn.en,"상대방 말 듣기"),h("p",{class:"ctx"},"알맞은 답을 고르고 원하면 직접 말하거나 입력해요."),opts,note);
  shuffle([turn.answer,...turn.wrong]).forEach(text=>opts.append(h("button",{class:"opt",type:"button",onclick:()=>{
    if (text!==turn.answer) { note.textContent="상황에 맞는 답을 다시 골라 보세요."; return; }
    opts.querySelectorAll("button").forEach(b=>b.disabled=true); note.textContent="이제 직접 말하거나 입력해 볼 수 있어요.";
    const ta=h("textarea",{rows:"2","aria-label":"직접 답하기",placeholder:"직접 답하기 (선택)"}), mic=micFor(ta);
    const again=h("button",{class:"ghost sm",type:"button"},"다시 말하기"); again.hidden=true;
    again.onclick=()=>{ if (caps.dict && !ta.disabled) mic.recordAgain(); };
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
  if (step.type === "listen" && (!s.integrated || step.heard)) track("listen");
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
  const play = h("button",{class:"speak jumbo",type:"button","aria-pressed":"false","aria-label":"다시 듣기",html:ICON.spk+"<span>다시 듣기</span>"}); play.onclick = async () => { if (await say(card.en, 1, play, m)) step.heard=true; };
  const slow = h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span>천천히</span>"}); slow.onclick = async () => { if (await say(card.en, .75, slow, m)) step.heard=true; };
  const other = hasAltVoice(card.en) ? h("button",{class:"speak",type:"button","aria-pressed":"false",html:ICON.spk+"<span>다른 목소리</span>"}) : null;
  if (other) other.onclick = () => say(card.en, 1, other, m, {alt:true});
  box.append(h("div",{class:"row",style:"justify-content:center;gap:14px;flex-wrap:wrap"}, play, slow, other));
  const pool = shuffle(allCards().filter(c=>c.id!==card.id)).sort((a,b)=>(b.tag===card.tag)-(a.tag===card.tag)).slice(0,3);
  const opts = shuffle([card, ...pool]); const t0 = Date.now();
  const wrap = h("div",{class:"opts"});
  const reveal = h("div",{hidden:true}, h("p",{class:"prompt-en"}, tapText(card.en, {en:card.en, ko:card.ko})), h("p",{class:"tapnote"},"모르는 단어가 있으면 눌러서 단어장에 담아요"));
  if (session.integrated) box.append(h("button",{class:"ghost sm",type:"button",onclick:()=>{reveal.hidden=false;}},"소리가 안 들리면 글로 보기"));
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
  ta.addEventListener("input", ()=> { send.disabled = !ta.value.trim(); if (!ta.value.trim()) delete ta.dataset.voiceInput; });
  ta.addEventListener("keydown", e=>{ if (e.key==="Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!send.disabled) send.click(); } });
  send.onclick = async () => { if (ta.disabled) return; ta.disabled = true; again.hidden = true; await stopDict(); if (!document.contains(ta)) return; if (!opts.retry) box.querySelectorAll(".mic").forEach(m=>m.remove());
    const r = await onSubmit(ta.value);
    if (r === "retry" && document.contains(ta)) { ta.disabled = false; ta.value = ""; delete ta.dataset.voiceInput; delete ta.dataset.speechMs; send.disabled = true; if (!matchMedia("(pointer:coarse)").matches || !caps.dict) ta.focus(); }
    else if (opts.retry) box.querySelectorAll(".mic").forEach(m=>m.remove()); };
  const mic = micFor(ta, opts);
  const again = h("button",{class:"ghost sm",type:"button"}, "다시 말하기");
  again.hidden = true;
  again.onclick = () => { if (!ta.disabled && caps.dict) mic.recordAgain(); };
  ta._onSpoken = () => { again.hidden = !caps.dict || ta.disabled; };
  box.append(h("div",{class:"answer"}, mic, caps.dict ? h("p",{class:"mic-hint"}, "마이크를 눌러 말하고, 끝나면 다시 누르거나 잠시 기다려요. 인식된 답을 확인한 뒤 제출해요.") : "", ta, again));
  actionBar(send);
  if (!matchMedia("(pointer:coarse)").matches && !caps.dict) ta.focus();
  return ta;
}
function resultExtra(ans, card){
  const g = grade(ans, card); const d = diffView(g); const ex = h("div",{style:"display:flex;flex-direction:column;gap:6px"});
  if (g.score < 0.99) ex.append(h("div",{class:"ctx"},"내 답"), d.mine, h("div",{class:"ctx"},"자연스러운 표현 (빠진 부분 강조)"), d.right);
  ex.append(h("p",{class:"tapnote"}, "단어를 눌러 담기: ", tapText(g.target, {en:card.en, ko:card.ko})));
  ex.append(h("div",{class:"row"}, speakBtn(g.target,"예문 듣기"), canRecord() ? h("button",{class:"ghost sm",type:"button","data-act":"pron",onclick:()=>openPronounce(g.target, card.ko)},"발음 연습") : ""));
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
    const bar = actionBar(
      h("button",{class:"ghost",type:"button",onclick:()=>finish(box, card, step, g.score, Date.now()-t0, resultExtra(ans, card).ex)},"예문 다시 익히기"),
      h("button",{class:"primary",type:"button",onclick:()=>finish(box, card, step, 1, Date.now()-t0, null, {selfReport:true})},"다른 말로 뜻을 전했어요"));
    requestAnimationFrame(()=>{ if (bar.isConnected) bar.scrollIntoView({block:"end",behavior:reduced()?"auto":"smooth"}); });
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
  // Distinct words can have identical meanings. Never offer an indistinguishable
  // wrong answer, including for custom entries whose part of speech is absent.
  const meaningKey = value => String(value||"").trim().replace(/\s+/g," ").toLocaleLowerCase();
  const seenMeanings = new Set([meaningKey(e.ko)]), distractors = [];
  const choices = Object.values(WORDS).filter(x=>x && x.w!==e.w && meaningKey(x.ko));
  const addChoices = list => { for (const x of shuffle(list)) { const key=meaningKey(x.ko); if(seenMeanings.has(key)) continue; seenMeanings.add(key); distractors.push(x); if(distractors.length===3) break; } };
  addChoices(choices.filter(x=>x.pos===e.pos));
  if(distractors.length<3) addChoices(choices);
  const opts = shuffle([e, ...distractors.slice(0,3)]);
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
  const storyComplete=!s.storyUnit || !!s.storyCompletionRecorded || (!s.done && typeof completeUnifiedStorySession === "function" && completeUnifiedStorySession(s));
  if (!s.done && s.unifiedEpisode && !s.unifiedQuick) {
    S.unifiedEpisodeProgress=S.unifiedEpisodeProgress||{};
    const previous=S.unifiedEpisodeProgress[s.unifiedEpisode]||{};
    S.unifiedEpisodeProgress[s.unifiedEpisode]={plays:(Number(previous.plays)||0)+1,t:Date.now()};
  }
  if (!s.done && storyComplete && s.rotationUnit && s.unit) { S.rotation = S.rotation || {}; S.rotation[s.unit.lvl] = s.rotationUnit; }
  // A deliberately shortened one-scene practice is not the daily full session.
  if (!s.wordOnly && !s.speakOnly && !s.unifiedQuick && storyComplete) track("session_done");
  if (s.total && s.right/s.total >= .9) track("acc90");
  if (s.total >= 3 && s.right === s.total) S.perfectSessions = (S.perfectSessions||0) + 1;
  if (!s.done && s.integrated) { S.integratedHistory=[{t:Date.now(),unit:s.integrated.unit,listen:s.integrated.listen,words:s.integrated.words,speak:s.integrated.speak},...(S.integratedHistory||[])].slice(0,30); }
  checkBadges(); s.done = true; save(); setFocusMode(false);
  const app = $("#app"); app.replaceChildren();
  const mins = Math.max(1, Math.round((Date.now()-s.started)/60000));
  const acc = s.total ? Math.round(s.right/s.total*100) : null;
  const worst = Object.entries(s.misses).filter(([id])=>!id.startsWith("w:")).sort((a,b)=>b[1]-a[1])[0];
  const m = mascot(130,"happy"); speaker = m;
  const xp = h("h1",{class:"big"}, "+0 XP"); const n = h("span",{}, "0");
  xp.replaceChildren("+", n, " XP");
  const recapTitle=h("h1",{class:"title recap-title",tabindex:"-1"}, s.integrated ? (storyComplete ? "이번 학습을 마쳤어요" : "이번 연습을 마쳤어요") : s.wordOnly ? "단어 복습 완료!" : s.speakOnly ? "30초 말하기 완료!" : "학습 완료!");
  app.append(h("section",{class:"celebrate"}, m, recapTitle));
  recapTitle.focus({preventScroll:true});
  if (s.integrated && s.story) { const a=s.integrated, turns=a.speak.filter(x=>Number.isInteger(x.turn)), voices=turns.filter(x=>x.mode==="voice").length, edited=turns.filter(x=>x.mode==="voice-edited").length, typed=turns.filter(x=>x.mode==="text").length, tiles=turns.filter(x=>x.mode==="tiles").length, extra=a.speak.filter(x=>x.turn==="ai").length;
    app.append(h("section",{class:"card-s",id:"integrated-result"},h("h2",{class:"sec-h"},a.goal),
      h("p",{},`재생한 상대의 말 · ${a.listen.filter(x=>x.heard).length}/${a.listen.length}회`),
      a.listen.some(x=>x.partialHeard)?h("p",{class:"ctx"},`부분 듣기를 사용한 장면 · ${a.listen.filter(x=>x.partialHeard).length}개`):"",
      a.listen.some(x=>x.summaryHeard)?h("p",{class:"ctx"},`짧은 요약을 들은 장면 · ${a.listen.filter(x=>x.summaryHeard).length}개`):"",
      h("p",{},`음성 답변 · ${voices}/${turns.length}회`),edited?h("p",{},`음성·입력 함께 사용 · ${edited}회`):"",h("p",{},`직접 입력 · ${typed}회`),tiles?h("p",{},`조각으로 구성 · ${tiles}회`):"",extra?h("p",{class:"ctx"},`AI 후속 답변 · ${extra}회 (별도)`):"",typed?h("p",{class:"ctx"},"입력한 답은 말하기 미완료로 기록했어요."):"",tiles?h("p",{class:"ctx"},"조각으로 만든 답은 말하기 미완료로 기록했어요."):"",
      h("p",{class:"ctx"},"재생과 답변은 참여 기록이며, 이해나 정확도를 판정하지 않았어요."))); }
  if (s.story) { const answers=conversationTranscript.get(s)||[];
    if (answers.length) app.append(h("details",{class:"card-s recap-answers"},h("summary",{},"이번에 확인한 내 답"),h("p",{class:"ctx"},"이 화면을 나가거나 새로고침하면 답변은 저장되지 않아요."),...answers.map(x=>h("p",{},x.answer)))); }
  if (s.story && s.unit) { const challenge=taskChallengePanel(s.unit.id);if(challenge)app.append(challenge); }
  if (s.story && s.storyViewed && s.unit) { const expression=conversationFor(s.unit.id)?.expression;
    const related=expression && s.unit.lvl===myLevel() && buildCurriculum().units.some(u=>u.id!==s.unit.id && u.lvl===s.unit.lvl && conversationFor(u.id)?.expression?.text===expression.text);
    if (expression) app.append(h("section",{class:"card-s recap-learning"}, h("h2",{class:"sec-h"},"대화에서 만난 표현"),
      h("b",{},expression.text),h("p",{class:"ctx"},expression.meaning),h("p",{class:"ctx"},related?"관련 대화에서 다시 만날 수 있어요.":"표현을 다시 들어 볼 수 있어요."),speakBtn(expression.text,"표현 듣기"))); }
  if (s.integrated && !s.story) { const a=s.integrated, clean=a.listen.filter(x=>x.heard&&!x.shown&&!x.slowed&&!x.hinted&&x.correct).length, turns=a.speak.filter(x=>x.turn!=="ai"), voices=turns.filter(x=>x.mode==="voice").length, edited=turns.filter(x=>x.mode==="voice-edited").length, typed=turns.filter(x=>x.mode==="text").length, extra=a.speak.length-turns.length;
    app.append(h("section",{class:"card-s",id:"integrated-result"},h("h2",{class:"sec-h"},a.goal),
      h("p",{},`듣기 문제 · ${clean}/${a.listen.length}개 도움 없이 맞힘`),h("p",{},`단어 · ${a.words.filter(x=>x.recalled).length}/${a.words.length}개 직접 떠올림`),
      h("p",{}, `말하기 · 음성 ${voices}/${turns.length}회`), edited?h("p",{},`음성·입력 함께 사용 · ${edited}회`):"", typed?h("p",{},`직접 입력 · ${typed}회 · 말하기 미완료`):"", extra?h("p",{class:"ctx"},`AI 후속 답변 · ${extra}회 (별도)`):"",
      h("p",{class:"ctx"},"말한 내용의 정확도는 자동 판정하지 않았어요."))); }
  const learned = [...new Set(s.steps.slice(0, s.i).filter(step => ["listen","tiles","recall","shadow","cloze","firstspeak"].includes(step.type)).map(step=>step.id))].map(cardById).filter(Boolean).slice(0,2);
  if (learned.length) app.append(h("section",{class:"card-s recap-learning"}, h("h2",{class:"sec-h"},"이번에 연습한 표현"),
    ...learned.map(c=>h("div",{}, h("small",{class:"ctx"},c.tag || "내 표현"), h("div",{},h("b",{}, c.en)), h("p",{class:"ctx"},c.ko))),
    h("p",{class:"ctx"},"복습할 때 다른 상황에서도 다시 써 봐요."),
    ...learned.filter(c=>S.cards[c.id] && S.cards[c.id].due>Date.now()).map(c=>h("p",{class:"ctx"}, `다음 복습 예정 · ${dayKey(new Date(S.cards[c.id].due))} · ${c.en}`))));
  const learnedWords = [...new Set(s.steps.slice(0, s.i).filter(step=>step.type.startsWith("word") || step.type==="integratedWord" || step.type==="integratedRecall").map(step=>step.id))].map(wordCard).filter(Boolean).slice(0,2);
  if (learnedWords.length) app.append(h("section",{class:"card-s recap-learning"}, h("h2",{class:"sec-h"},"이번에 연습한 단어"),
    ...learnedWords.map(c=>h("div",{},h("b",{},c.en),h("p",{class:"ctx"},c.ko)))));
  if (s.speakOnly && s.unit) { const u = unitById(s.unit.id); if (u) app.append(h("section",{class:"card-s recap-learning"}, h("h2",{class:"sec-h"},`${u.tag} · 길게 말하기`), h("p",{class:"ctx"},"단원에서 배운 표현을 활용해 내 이야기를 해 봤어요."))); }
  if (s.sceneModes && s.sceneModes.length) { const lesson=s.unit && sceneForUnit(s.unit.id); app.append(h("section",{class:"card-s recap-learning"},h("h2",{class:"sec-h"},"상황 연습을 마쳤어요"),h("p",{class:"ctx"},lesson ? lesson.goal : "상황에서 표현을 연습했어요."),h("p",{class:"ctx"},"연습 방법 · "+[...new Set(s.sceneModes)].join(" · ")+". 직접 전한 내용의 정확도는 별도 평가하지 않았어요."))); }
  if (worst) { const c = cardById(worst[0]);
    app.append(h("section",{class:"card-s"}, h("h2",{class:"sec-h"},"이것 하나만 기억하자"), h("p",{class:"prompt-en"}, tapText(c.en, {en:c.en, ko:c.ko})), h("p",{class:"ctx"}, c.ko + (c.note? " · "+c.note : "")), h("div",{class:"row"}, speakBtn(c.en,"듣기")))); }
  else if (!s.story) app.append(h("p",{class:"muted",style:"text-align:center"},"연습을 마쳤어요. 복습 일정은 각 표현의 학습 기록에 따라 정해져요."));
  if (s.newWords && s.newWords.length) app.append(h("section",{class:"card-s"}, h("h2",{class:"sec-h"}, `오늘 단어장에 담은 단어 ${s.newWords.length}개`),
    h("div",{class:"wchips"}, ...s.newWords.map(w => { const e = wordEntry(w); return h("button",{class:"wchip",type:"button",onclick:()=>openWord(w)}, h("b",{}, w), e ? e.ko : ""); })),
    h("p",{class:"ctx"},"뜻이 있는 표현은 복습에 사용해요. 뜻 미정 표현은 단어장에서 뜻을 적으면 복습할 수 있어요.")));
  if (s.story && s.unit && s.unit.lvl===myLevel() && !s.difficultyReported) {
    const feedback=h("section",{class:"card-s",id:"level-difficulty-feedback","aria-label":"학습 난이도 선택"},
      h("h2",{class:"sec-h"},"이번 대화는 어땠나요?"),
      h("p",{class:"ctx"},"선택하지 않아도 돼요. 나의 느낌을 기록하며 실력을 판정하지 않아요."));
    const options=h("div",{class:"row",role:"group","aria-label":"이번 대화의 난이도"});
    [["easy","쉬웠어요"],["okay","적당했어요"],["hard","어려웠어요"]].forEach(([value,label])=>options.append(h("button",{class:"ghost",type:"button",onclick:()=>{
      if(s.difficultyReported || !recordLevelDifficulty(value,s.unit.lvl))return;
      s.difficultyReported=true;
      feedback.replaceChildren(h("p",{class:"ctx",role:"status"},"선택한 느낌을 기록했어요. 수준은 직접 바꿀 수 있어요."));
      const suggestion=levelSuggestionPanel();if(suggestion)feedback.after(suggestion);
    }},label)));
    feedback.append(options);app.append(feedback);
  }
  app.append(h("button",{class:"cta",onclick:()=>{session=null;location.hash="#home";route();}},h("div",{},h("b",{},"홈으로"),h("span",{},"다음 학습을 확인해요")),h("span",{class:"arrow","aria-hidden":"true"},"→")));
  const rewardDetails = h("details",{class:"card-s recap-rewards"}, h("summary",{},"학습 보상과 활동 기록"), h("section",{class:"recap-reward"}, xp,
    h("p",{class:"ctx"},"XP와 연속 기록은 참여에 대한 보상이에요. 영어 실력이나 향상도를 측정한 점수는 아니에요."),
    h("p",{class:"streakline",html:FLAME.replace("<svg",'<svg width="20" height="20" style="vertical-align:-4px"')}, " ", h("b",{}, streakNow()+"일"), " 연속 학습 · 쉬어도 괜찮아요")));
  app.append(rewardDetails);
  n.textContent=String(s.xp);
  if(S.sessions===1){confetti();sfx("fanfare");haptic([20,60,20]);}
  else {sfx("ding");haptic(15);}
  if (s.unit && !s.unit.complete) { const after = buildCurriculum(); const u = after.units.find(x=>x.id===s.unit.id);
    if (u && u.complete) { const lvlDone = after.units.filter(x=>x.lvl===u.lvl).every(x=>x.complete); const nxt = after.units[after.cur];
      const bonus = lvlDone ? 30 : 10; earn(lvlDone ? `${u.lvl} 수준 학습 이수` : `${u.lvl} · ${u.tag} 단원 완료`, bonus); s.cherries = (s.cherries||0) + bonus; checkBadges();
      app.append(h("section",{class:"card-s",style:"text-align:center"}, h("b",{class:"sec-h"}, lvlDone ? `${u.lvl} 수준 학습 이수!` : `'${u.lvl} · ${u.tag}' 단원 완료!`), h("p",{html:`${CHERRY} 체리 +${bonus}`}),
        lvlDone ? h("p",{class:"ctx"},"학습 기록을 마친 것이며 공인 수준이나 말하기 능력 판정은 아니에요.") : "",
        h("p",{class:"muted"}, nxt && nxt.id !== u.id ? `다음 단원 '${nxt.lvl} · ${nxt.tag}'이(가) 열렸어.` : "모든 단원을 끝냈어!"),
        u.scen ? h("button",{class:"ghost",type:"button",onclick:()=>{ location.hash="#talk"; }}, "AI 상황극 고르기") : "")); } }
  setTimeout(()=>setMood(m,"idle"), 1600);
  { const up = gradeCheck(); if (up) { const g = GRADES.find(x=>x.id===up.to);
    app.append(h("section",{class:"card-s",id:"grade-up",style:"text-align:center;align-items:center"}, gradeEmblem(g, 64), h("b",{class:"sec-h"}, `어휘 등급 상승! ${up.from} → ${up.to}`), h("p",{class:"ctx"}, "어휘 추정치가 달라졌어요. 말하기와 듣기는 따로 확인해요."))); } }
  { const cr = climbRecap(s); if (cr) app.append(cr); }
  rewardDetails.append(h("div",{class:"kpis"},
    s.story ? "" : h("div",{class:"kpi"}, h("b",{}, acc == null ? "–" : acc+"%"), h("span",{},"채점한 문제의 정답률")),
    h("div",{class:"kpi"}, h("b",{}, streakNow()+"일"), h("span",{},"연속 학습")),
    h("div",{class:"kpi"}, h("b",{}, String(s.steps.length)), h("span",{},s.story?"대화 차례":"푼 문제")),
    h("div",{class:"kpi"}, h("b",{}, mins+"분"), h("span",{},"걸린 시간"))));
  /* what this session did for today's missions, cherries and badges */
  const dd = ensureDaily(); const gbox = h("section",{class:"card-s",id:"recap-game"});
  gbox.append(h("div",{class:"row",style:"justify-content:space-between"}, h("h2",{class:"sec-h"},"오늘의 미션"), h("span",{class:"tchip",style:"min-height:0",html:CHERRY}, "+"+(s.cherries||0))));
  dd.missions.forEach(mm => { const cur = Math.min(mm.n, dd.counts[mm.ev]||0), ok = dd.done.includes(mm.id), now = (s.missions||[]).includes(mm.id);
    gbox.append(h("div",{class:"mrow"+(ok?" done":"")}, h("span",{class:"ck"}, ok?"✓":""), h("span",{class:"mt"}, missionLabel(mm)), h("span",{class:"mv"}, now ? "방금 완료!" : `${cur}/${mm.n}`), h("span",{class:"bar"}, h("i",{style:`width:${cur/mm.n*100}%`})))); });
  if (dd.done.includes("session") && !dd.chest) {
    const recapChest=h("button",{class:"chest ready",type:"button",html:CHEST_SVG,onclick:()=>{
      openChest(()=>{});
      if(dd.chest){recapChest.disabled=true;recapChest.classList.remove("ready");recapChest.textContent="체리 보상을 받았어요.";
        document.addEventListener("sheetclosed",()=>{if(rewardDetails.isConnected)rewardDetails.querySelector("summary")?.focus();},{once:true});}
    }}, h("b",{},"상자 열기! 체리 10~20개"));
    rewardDetails.before(recapChest);
  }
  (s.badges||[]).forEach(id => { const b = BADGES.find(x=>x.id===id); if (b) gbox.append(h("div",{class:"row"}, h("span",{class:"badge-ic on",style:"width:32px;height:32px",html:BADGE_SVG}), h("b",{}, "새 배지: "+b.t))); });
  rewardDetails.append(gbox);
  const practicedCafe = !s.wordOnly && s.steps.some(step=>cardById(step.id)?.tag === "카페·식당");
  if (practicedCafe) app.append(h("button",{class:"cta alt",onclick:()=>{ location.hash="#abroad-cafe"; }},
    h("div",{}, h("b",{},"카페에서 한 장면 연습하기"), h("span",{},"점원의 말을 듣고 영어로 주문해 봐요")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
  else if (!s.wordOnly) app.append(h("button",{class:"cta alt",onclick:()=>{ location.hash="#talk"; }},
    h("div",{}, h("b",{},"AI 상황극 둘러보기"), h("span",{},"AI를 준비한 뒤 상황을 골라 대화해요")), h("span",{class:"arrow","aria-hidden":"true"},"→")));
  app.append(h("button",{class:"ghost",type:"button","data-act":"share-card",style:"align-self:center",onclick:shareCard},"오늘 기록 카드 공유하기"));
}
