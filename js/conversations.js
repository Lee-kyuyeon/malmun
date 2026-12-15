/* Curated short exchanges. Each line is a partner prompt followed by an example, not an automatic evaluation. */
const CONVERSATIONS = {
 "A1·카페·식당":{goal:"카페에서 음료를 주문하고 포장하기",turns:[
  ["Hi! What would you like?","안녕하세요! 무엇을 드릴까요?","A coffee, please.","커피 한 잔 주세요."],
  ["Would you like it hot or iced?","따뜻하게 드릴까요, 차갑게 드릴까요?","Iced, please.","아이스로 주세요."],
  ["For here or to go?","드시고 가세요, 가져가세요?","To go, please. Thank you.","가져갈게요. 감사합니다."]]},
 "A1·스몰토크":{goal:"처음 만난 사람과 인사 나누기",turns:[
  ["Hi! I'm Alex. What's your name?","안녕! 나는 알렉스야. 이름이 뭐야?","I'm Mina. Nice to meet you.","나는 미나야. 만나서 반가워."],
  ["Nice to meet you, too! Where are you from?","나도 반가워! 어디에서 왔어?","I'm from Korea.","한국에서 왔어."],
  ["How do you like it here?","여기는 마음에 들어?","I like it here.","여기가 마음에 들어."]]},
 "A1·집·생활":{goal:"집에서 도움이 필요한 것을 말하기",turns:[
  ["Is everything okay in your room?","방에 불편한 곳은 없나요?","The light doesn't work.","불이 켜지지 않아요."],
  ["Oh, which light is it?","아, 어떤 불인가요?","The light by the door.","문 옆에 있는 불이에요."],
  ["I can take a look now. Is that okay?","지금 살펴볼 수 있어요. 괜찮을까요?","Yes, thank you.","네, 고맙습니다."]]},
 "A2·카페·식당":{goal:"음료를 주문하고 우유를 바꾸기",turns:[
  ["Hey! What can I get you?","안녕하세요! 무엇을 드릴까요?","Can I get a latte, please?","라테 한 잔 주시겠어요?"],
  ["Sure. Would you like regular milk?","네. 일반 우유로 드릴까요?","Could I have oat milk instead?","대신 오트밀크로 해 주시겠어요?"],
  ["Of course. Is that for here or to go?","물론이죠. 매장에서 드시나요, 가져가시나요?","For here, please.","매장에서 마실게요."]]},
 "A2·스몰토크":{goal:"동료와 커피 약속 잡기",turns:[
  ["Want to grab coffee after work?","퇴근하고 커피 마실래?","Sounds good!","좋아!"],
  ["There's a café near the station. Is that okay?","역 근처에 카페가 있어. 거기 괜찮아?","Yeah, that works for me.","응, 나는 괜찮아."],
  ["How about six?","여섯 시는 어때?","See you at six!","여섯 시에 보자!"]]},
 "A2·쇼핑":{goal:"옷의 다른 크기를 부탁하기",turns:[
  ["Can I help you find anything?","찾으시는 것 도와드릴까요?","I'm looking for a jacket.","재킷을 찾고 있어요."],
  ["How about this one?","이건 어떠세요?","I like it. Can I try it on?","마음에 들어요. 입어 봐도 될까요?"],
  ["How does it fit?","크기는 잘 맞나요?","Do you have a smaller size?","더 작은 사이즈가 있나요?"]]},
 "B1·스몰토크":{goal:"친구와 퇴근 후 만날 계획 잡기",turns:[
  ["Hey, want to grab coffee after work?","퇴근하고 커피 한잔할래?","I'm up for it.","좋아, 그럴래."],
  ["There's a new place by the station. Does that sound okay?","역 옆에 새로 생긴 곳이 있어. 거기 괜찮아?","Sounds good to me.","나는 좋아."],
  ["Great. Is six too early?","좋아. 여섯 시는 너무 일러?","Six works for me.","여섯 시 괜찮아."]],expression:{text:"I'm up for it",meaning:"그럴 의향이 있어 / 좋아",usage:"친한 사람의 제안에 응할 때 쓰는 편한 표현이에요. 상황에 따라 더 격식 있는 답은 ‘I'd like to’예요.",source:"https://dictionary.cambridge.org/dictionary/english/be-up-for-something"}},
 "B1·취미·여가":{goal:"취미를 이야기하고 함께할 계획 잡기",turns:[
  ["What have you been doing for fun lately?","요즘 재미로 뭘 하고 있어?","I've been getting into photography.","요즘 사진에 빠져 있어."],
  ["That's cool. What do you like to take pictures of?","멋지다. 무엇을 찍는 걸 좋아해?","I like taking pictures of the city.","도시 사진 찍는 걸 좋아해."],
  ["There's a photo walk this weekend. Want to join?","이번 주말에 사진 찍으며 걷는 모임이 있어. 같이 갈래?","I'm up for it.","좋아, 같이 갈래."]],expression:{text:"I'm up for it",meaning:"그럴 의향이 있어 / 좋아",usage:"친한 사이에서 제안을 받아들일 때 자연스럽게 쓸 수 있어요.",source:"https://dictionary.cambridge.org/dictionary/english/be-up-for-something"}},
 "B1·카페·식당":{goal:"음식 조건을 알리고 추천받기",turns:[
  ["Welcome! Do you have any food allergies?","어서 오세요! 음식 알레르기가 있으세요?","I'm allergic to peanuts.","땅콩 알레르기가 있어요."],
  ["Thanks for letting me know. Would you like a recommendation?","알려 주셔서 고마워요. 추천해 드릴까요?","Yes, what would you recommend?","네, 무엇을 추천하시나요?"],
  ["The soup is peanut-free. Would you like to try it?","수프에는 땅콩이 안 들어가요. 드셔 보시겠어요?","That sounds good, thank you.","좋을 것 같아요, 고마워요."]]},
 "B2·직장·면접":{goal:"업무 일정 조정을 상의하기",turns:[
  ["How is the project coming along?","프로젝트는 어떻게 진행되고 있나요?","It's going well, but we may need more time.","잘 진행 중이지만 시간이 더 필요할 수 있어요."],
  ["What would help the team finish?","팀이 마무리하는 데 무엇이 도움이 될까요?","Could we move the deadline back a few days?","마감일을 며칠 미룰 수 있을까요?"],
  ["Let me check with the team. Would Friday work?","팀에 확인해 볼게요. 금요일은 괜찮을까요?","Friday works for me. Thanks for checking.","금요일 괜찮아요. 확인해 주셔서 고마워요."]]},
 "B2·쇼핑":{goal:"온라인 주문 문제를 설명하고 해결하기",turns:[
  ["Hi, how can I help with your order?","안녕하세요, 주문에 관해 어떻게 도와드릴까요?","The item arrived damaged.","물건이 손상된 채 도착했어요."],
  ["I'm sorry to hear that. Would you prefer a refund or a replacement?","죄송합니다. 환불과 교환 중 어떤 것을 원하세요?","I'd prefer a replacement, please.","교환해 주시면 좋겠어요."],
  ["We can send one tomorrow. Does that work for you?","내일 보내 드릴 수 있어요. 괜찮으신가요?","That works for me. Thank you for your help.","괜찮아요. 도와주셔서 고맙습니다."]]},
 "B2·스몰토크":{goal:"친구와 바쁜 한 주와 주말 계획을 나누기",turns:[
  ["How's your week been?","이번 주 어땠어?","I've been swamped with work, but I'm doing okay.","일이 엄청 바빴지만 괜찮아."],
  ["Any plans to take a break this weekend?","이번 주말에는 쉴 계획 있어?","I'm hoping to get outside for a bit.","잠깐 밖에 나가려고 해."],
  ["A few of us are going for a walk. Would you like to come?","우리 몇 명이 산책할 건데 같이 갈래?","I'm up for it. What time are you going?","좋아. 몇 시에 갈 거야?"]],expression:{text:"I'm up for it",meaning:"그럴 의향이 있어 / 좋아",usage:"부담 없는 제안에 응할 때 쓸 수 있는 편한 표현이에요.",source:"https://dictionary.cambridge.org/dictionary/english/be-up-for-something"}},
 "C1·직장·면접":{goal:"업무 제안의 범위와 일정을 조율하기",turns:[
  ["What do you think of the proposed launch date?","제안된 출시일을 어떻게 생각하세요?","It's ambitious, and I'd like to discuss the risks.","도전적인 일정이라 위험 요소를 논의하고 싶어요."],
  ["Which risk concerns you most?","어떤 위험이 가장 걱정되세요?","I'm concerned we won't have enough time to test.","테스트할 시간이 부족할까 걱정돼요."],
  ["How might we make the schedule more manageable?","일정을 어떻게 하면 감당할 수 있게 만들 수 있을까요?","We could narrow the first release and revisit the rest later.","첫 출시의 범위를 줄이고 나머지는 나중에 다시 논의할 수 있어요."]]},
 "C1·카페·식당":{goal:"식단 조건을 확인하고 메뉴를 고르기",turns:[
  ["Do you have any dietary requirements we should know about?","알아 두어야 할 식단 제한이 있으신가요?","I'm avoiding gluten. Could you help me find an option?","글루텐을 피하고 있어요. 먹을 수 있는 메뉴를 찾는 걸 도와주시겠어요?"],
  ["The grilled fish is gluten-free. Would you like to know what's in it?","구운 생선에는 글루텐이 없어요. 어떤 재료가 들어가는지 알려 드릴까요?","Yes, could you walk me through the ingredients?","네, 재료를 하나씩 알려 주시겠어요?"],
  ["It's served with vegetables and a lemon dressing. Does that sound all right?","채소와 레몬 드레싱이 함께 나와요. 괜찮으세요?","That sounds perfect. I'll have that, please.","좋을 것 같아요. 그걸로 주세요."]]},
 "C1·스몰토크":{goal:"친구와 근황을 나누고 만날 시간을 정하기",turns:[
  ["It's been a while! What have you been up to?","오랜만이야! 그동안 어떻게 지냈어?","I've been settling into a new job.","새 직장에 적응하며 지냈어."],
  ["That sounds like a big change. How's it going?","큰 변화였겠다. 어떻게 지내고 있어?","It's been challenging, but I'm enjoying it.","쉽지는 않았지만 즐겁게 하고 있어."],
  ["We should catch up properly. Are you free this weekend?","제대로 근황을 나눠야겠다. 이번 주말에 시간 돼?","I'd love to. Saturday afternoon works for me.","좋아. 토요일 오후는 괜찮아."]],expression:{text:"catch up",meaning:"밀린 이야기를 나누다",usage:"오랜만에 만나는 친한 사람과 근황을 나눌 때 쓸 수 있어요.",source:"https://dictionary.cambridge.org/dictionary/english/catch-up"}}
};
function conversationFor(id){ return Object.prototype.hasOwnProperty.call(CONVERSATIONS,id) ? CONVERSATIONS[id] : null; }
Object.assign(CONVERSATIONS, {
 "A1·온라인·SNS":{goal:"친구와 사진을 주고받기",turns:[
  ["I have a photo from our trip.","우리 여행 사진이 있어.","Can I see it?","볼 수 있어?"],
  ["Sure! Do you like this one?","물론이지! 이 사진 마음에 들어?","Yes, I like it.","응, 마음에 들어."],
  ["Would you like a copy?","사진을 보내 줄까?","Yes, please send it to me.","응, 나한테 보내 줘."]]},
 "A1·취미·여가":{goal:"좋아하는 음악 이야기하기",turns:[
  ["Do you like music?","음악 좋아해?","Yes, I do.","응, 좋아해."],
  ["What kind of music do you like?","어떤 음악 좋아해?","I like pop music.","팝 음악을 좋아해."],
  ["I like pop, too. Do you sing?","나도 팝을 좋아해. 노래해?","Yes, a little.","응, 조금 해."]]},
 "A1·학교·공부":{goal:"모르는 단어를 물어보기",turns:[
  ["Do you have a question?","질문 있나요?","Yes. What does this word mean?","네. 이 단어는 무슨 뜻인가요?"],
  ["It means a place where you can borrow books.","책을 빌릴 수 있는 곳이라는 뜻이에요.","Oh, a library?","아, 도서관이요?"],
  ["That's right. Anything else?","맞아요. 더 궁금한 게 있나요?","How do you spell it?","철자가 어떻게 되나요?"]]},
 "A1·여행":{goal:"역까지 가는 길을 물어보기",turns:[
  ["Are you looking for something?","어디를 찾고 계세요?","Where is the station?","역이 어디에 있나요?"],
  ["It's on Main Street.","메인 스트리트에 있어요.","Is it far?","먼가요?"],
  ["No, it's a five-minute walk.","아니요, 걸어서 5분이에요.","Thank you for your help.","도와주셔서 고마워요."]]},
 "A1·직장·면접":{goal:"새 동료에게 자기소개하기",turns:[
  ["Hi, I'm Sam. Are you new here?","안녕하세요, 저는 샘이에요. 새로 오셨나요?","Yes, I'm new. I'm Jina.","네, 새로 왔어요. 저는 지나예요."],
  ["Nice to meet you, Jina. What do you do?","반가워요, 지나 씨. 무슨 일을 하세요?","I work in design.","디자인 일을 해요."],
  ["Welcome to the team!","팀에 오신 걸 환영해요!","Thank you. Nice to meet you.","고마워요. 만나서 반가워요."]]},
 "A1·감정·의견":{goal:"친구에게 기분을 말하기",turns:[
  ["Hey, how are you today?","오늘 기분 어때?","I'm a little tired.","조금 피곤해."],
  ["Oh no. Do you want to sit down?","저런. 앉을래?","Yes, please.","응, 그러자."],
  ["Would you like some water?","물 좀 마실래?","Yes, thank you.","응, 고마워."]]},
 "A1·쇼핑":{goal:"가게에서 물건 가격을 묻기",turns:[
  ["Hello! Can I help you?","안녕하세요! 도와드릴까요?","How much is this?","이거 얼마예요?"],
  ["It's ten dollars.","10달러예요.","Okay. Can I pay by card?","네. 카드로 계산할 수 있나요?"],
  ["Yes, you can pay here.","네, 여기서 계산하시면 돼요.","Great, thank you.","좋아요, 고마워요."]]},
 "A1·전화·약속":{goal:"친구와 만날 시간 정하기",turns:[
  ["Are you free tomorrow?","내일 시간 있어?","Yes, I am.","응, 있어."],
  ["Can we meet at two?","두 시에 만날 수 있어?","Yes, two is good.","응, 두 시 좋아."],
  ["Let's meet at the station.","역에서 만나자.","Okay. See you tomorrow!","좋아. 내일 보자!"]]},
 "A1·병원·약국":{goal:"약국에서 몸 상태 말하기",turns:[
  ["Hello. How can I help you?","안녕하세요. 어떻게 도와드릴까요?","I have a headache.","머리가 아파요."],
  ["How long have you had it?","언제부터 아팠나요?","Since this morning.","오늘 아침부터요."],
  ["I see. Please talk to the pharmacist here.","그렇군요. 여기 약사와 이야기해 주세요.","Okay, thank you.","네, 고마워요."]]},
 "A2·온라인·SNS":{goal:"친구와 여행 사진 나누기",turns:[
  ["I found the pictures from our trip.","우리 여행 사진을 찾았어.","Can you send them to me?","나한테 보내 줄 수 있어?"],
  ["Sure. I'll send them tonight.","물론이지. 오늘 밤에 보낼게.","Thanks! I can't wait to see them.","고마워! 빨리 보고 싶다."],
  ["I'm posting one of the group photos. Is that okay?","단체 사진 하나를 올릴 건데 괜찮아?","Sure. Can you tag me?","응. 나를 태그해 줄래?"]]},
 "A2·취미·여가":{goal:"취미를 나누고 함께할 계획 잡기",turns:[
  ["What do you like to do on weekends?","주말에 무엇을 하는 걸 좋아해?","I like to hang out with friends.","친구들과 어울리는 걸 좋아해."],
  ["What do you like doing together?","함께 무엇을 하는 걸 좋아해?","We like going for walks.","산책하는 걸 좋아해."],
  ["Would you like to go for a walk sometime?","언제 같이 산책할래?","Sounds good!","좋아!"]]},
 "A2·학교·공부":{goal:"수업에서 다시 설명해 달라고 부탁하기",turns:[
  ["Does anyone have a question?","질문 있는 사람 있나요?","Could you explain that again?","그 부분을 다시 설명해 주시겠어요?"],
  ["Of course. Which part was unclear?","물론이죠. 어떤 부분이 어려웠나요?","I didn't understand the last example.","마지막 예시를 이해하지 못했어요."],
  ["Let's go through it slowly.","천천히 함께 살펴봅시다.","Thank you. That would help.","고맙습니다. 도움이 될 거예요."]]},
 "A2·집·생활":{goal:"집의 고장 난 전등을 고쳐 달라고 하기",turns:[
  ["How is everything in your apartment?","집은 다 괜찮으세요?","The kitchen light isn't working. Could you take a look?","부엌 불이 켜지지 않아요. 한번 살펴봐 주시겠어요?"],
  ["I'm sorry. When did it stop working?","죄송해요. 언제부터 안 됐나요?","It stopped working yesterday.","어제부터 안 됐어요."],
  ["I can come by tomorrow. Is the afternoon okay?","내일 들를 수 있어요. 오후 괜찮으세요?","Yes, the afternoon works for me.","네, 오후 괜찮아요."]]},
 "A2·여행":{goal:"기차역에서 승강장 찾기",turns:[
  ["Hello. Do you need help?","안녕하세요. 도움이 필요하세요?","Which platform does the train to Boston leave from?","보스턴행 기차는 몇 번 승강장에서 출발하나요?"],
  ["It leaves from platform four.","4번 승강장에서 출발해요.","Thank you. Where is platform four?","고맙습니다. 4번 승강장은 어디인가요?"],
  ["Sorry, it just changed to platform five.","죄송해요, 방금 5번 승강장으로 바뀌었어요.","No worries. Thanks for letting me know.","괜찮아요. 알려 주셔서 고마워요."]]},
 "A2·직장·면접":{goal:"동료와 회의 시간을 확인하기",turns:[
  ["Are you coming to the meeting today?","오늘 회의에 오세요?","Yes. What time does it start?","네. 몇 시에 시작하나요?"],
  ["It starts at two in the conference room.","회의실에서 두 시에 시작해요.","Thanks. Is there anything I should bring?","고마워요. 가져갈 게 있나요?"],
  ["Just bring your notes.","메모만 가져오세요.","Okay, see you there.","네, 거기서 봬요."]]},
 "A2·감정·의견":{goal:"친구와 영화에 대한 생각 나누기",turns:[
  ["What did you think of the movie?","영화 어땠어?","I really liked it.","정말 좋았어."],
  ["What did you like about it?","어떤 점이 좋았어?","The story was interesting.","이야기가 흥미로웠어."],
  ["Would you watch another movie by that director?","그 감독의 다른 영화도 볼래?","Definitely. Let's watch one together.","물론이지. 같이 보자."]]},
 "A2·전화·약속":{goal:"친구와 약속 시간을 바꾸기",turns:[
  ["Are we still meeting at three?","우리 세 시에 만나는 거 맞지?","Could we meet a little later?","조금 늦게 만날 수 있을까?"],
  ["Sure. Would four work?","물론이지. 네 시는 괜찮아?","Four works for me.","네 시 괜찮아."],
  ["Great. Same place?","좋아. 같은 장소에서?","Yes, see you there at four.","응, 거기서 네 시에 보자."]]},
 "A2·병원·약국":{goal:"약국에서 감기 증상을 설명하기",turns:[
  ["Hi. What brings you in today?","안녕하세요. 오늘 어떤 일로 오셨나요?","I have a sore throat and a cough.","목이 아프고 기침이 나요."],
  ["How long have you had these symptoms?","증상이 얼마나 됐나요?","Since yesterday.","어제부터요."],
  ["Let's talk to the pharmacist about your symptoms.","증상에 대해 약사와 이야기해 봅시다.","Okay, thank you for your help.","네, 도와주셔서 고마워요."]]},
});
Object.assign(CONVERSATIONS, {
 "B1·온라인·SNS":{goal:"온라인 회의에서 화면과 링크 공유하기",turns:[
  ["Can everyone see the document?","모두 문서가 보이나요?","I can't see it yet. Could you share your screen?","아직 안 보여요. 화면을 공유해 주시겠어요?"],
  ["Sure. Can you see it now?","네. 이제 보이나요?","Yes, I can see it now.","네, 이제 보여요."],
  ["I'll send the document after the meeting.","회의 후에 문서를 보내 드릴게요.","Thanks. Could you share the link in the chat too?","고마워요. 채팅에도 링크를 공유해 주시겠어요?"]]},
 "B1·학교·공부":{goal:"에세이의 어려움을 말하고 마감일 확인하기",turns:[
  ["How's your essay coming along?","에세이는 잘 진행되고 있나요?","I'm having trouble getting started.","시작하는 데 어려움을 겪고 있어요."],
  ["What part are you finding difficult?","어느 부분이 어려운가요?","I'm not sure how to narrow down my topic.","주제 범위를 어떻게 좁혀야 할지 모르겠어요."],
  ["Let's go over your ideas after class.","수업 후에 아이디어를 함께 살펴봅시다.","Thank you. Could you also remind me when it's due?","고맙습니다. 마감일도 다시 알려 주시겠어요?"]]},
 "B1·집·생활":{goal:"집의 누수 문제를 알리고 수리 시간 정하기",turns:[
  ["Hi, is everything all right in the apartment?","안녕하세요, 집에 문제는 없나요?","There's a leak under the kitchen sink.","부엌 싱크대 아래에서 물이 새요."],
  ["I'm sorry about that. When did you notice it?","죄송합니다. 언제 발견하셨나요?","I noticed it this morning.","오늘 아침에 발견했어요."],
  ["Can someone come by tomorrow afternoon?","내일 오후에 사람이 방문해도 될까요?","Yes. Could you let me know what time?","네. 몇 시인지 알려 주시겠어요?"]]},
 "B1·여행":{goal:"호텔에서 예약 확인하고 체크인하기",turns:[
  ["Welcome. How can I help you?","어서 오세요. 어떻게 도와드릴까요?","I'd like to check in. I have a reservation.","체크인하고 싶어요. 예약했어요."],
  ["May I have the name on the reservation?","예약자 이름을 알려 주시겠어요?","It's under Kim.","김 이름으로 예약했어요."],
  ["I've found it. Would you like a key for each guest?","예약을 찾았어요. 투숙객마다 열쇠를 드릴까요?","Yes, please. And what time is checkout?","네, 부탁해요. 체크아웃은 몇 시인가요?"]]},
 "B1·직장·면접":{goal:"회의 일정을 동료와 조율하기",turns:[
  ["Can we meet to discuss the project tomorrow?","내일 프로젝트를 논의하러 만날 수 있을까요?","Yes. What time works for you?","네. 몇 시가 괜찮으세요?"],
  ["How about ten in the morning?","오전 열 시는 어떠세요?","I have another meeting then. Could we do eleven?","그때 다른 회의가 있어요. 열한 시는 가능할까요?"],
  ["Eleven works. I'll send an invitation.","열한 시 괜찮아요. 초대장을 보낼게요.","Great, thanks. See you then.","좋아요, 고마워요. 그때 봬요."]]},
 "B1·감정·의견":{goal:"친구와 새로운 식당에 대한 생각 나누기",turns:[
  ["What did you think of the new restaurant?","새 식당 어땠어?","I liked the food, especially the soup.","음식이 좋았어. 특히 수프가 맛있었어."],
  ["I thought it was good, but a little expensive.","나도 좋았지만 조금 비싸다고 생각했어.","Yeah, I see what you mean.","응, 무슨 말인지 알겠어."],
  ["Would you go back for a special occasion?","특별한 날에 다시 갈래?","I would. Maybe we could go with friends.","응. 친구들과 함께 가면 좋겠다."]]},
 "B1·쇼핑":{goal:"옷을 교환할 수 있는지 알아보기",turns:[
  ["Hi. How can I help you today?","안녕하세요. 오늘 어떻게 도와드릴까요?","I'd like to exchange this shirt for a different size.","이 셔츠를 다른 사이즈로 교환하고 싶어요."],
  ["Of course. Do you have the receipt?","물론이죠. 영수증이 있으신가요?","Yes, I have it right here.","네, 여기 있어요."],
  ["I'm sorry, that size is sold out. Would a refund be okay?","죄송하지만 그 사이즈가 품절이에요. 환불해 드려도 괜찮을까요?","No worries. A refund works for me.","괜찮아요. 환불도 괜찮아요."]]},
 "B1·전화·약속":{goal:"전화로 약속을 변경하기",turns:[
  ["Hello, this is the front desk. How can I help?","안녕하세요, 안내 데스크입니다. 어떻게 도와드릴까요?","I'd like to change my appointment.","예약을 변경하고 싶어요."],
  ["Certainly. What day is it currently scheduled for?","네. 현재 언제로 예약되어 있나요?","It's scheduled for Tuesday afternoon.","화요일 오후로 예약되어 있어요."],
  ["We have an opening on Thursday morning. Would that work?","목요일 오전에 빈 시간이 있어요. 괜찮으세요?","Yes, Thursday morning works for me.","네, 목요일 오전 괜찮아요."]]},
 "B1·병원·약국":{goal:"진료에서 증상과 시작 시점 설명하기",turns:[
  ["What brings you in today?","오늘 어떤 증상으로 오셨나요?","I've had a sore throat and a cough.","목이 아프고 기침이 나요."],
  ["When did your symptoms start?","증상이 언제 시작됐나요?","They started two days ago.","이틀 전에 시작됐어요."],
  ["Have you noticed a fever?","열이 난 적이 있나요?","I haven't checked my temperature yet.","아직 체온을 재 보지 않았어요."]]},
});
Object.assign(CONVERSATIONS, {
 "B2·온라인·SNS":{goal:"온라인 정보의 출처를 확인하기",turns:[
  ["I saw a surprising claim online. Should I share it?","온라인에서 놀라운 주장을 봤어. 공유할까?","I'd hold off sharing it until we check the source.","출처를 확인할 때까지 공유를 미루겠어."],
  ["The post doesn't link to the original article.","그 게시물에는 원래 기사 링크가 없어.","That makes it hard to tell whether it's reliable.","그럼 믿을 만한지 판단하기 어렵겠다."],
  ["I'll look for the original source first.","먼저 원래 출처를 찾아볼게.","Good idea. Let me know what you find.","좋은 생각이야. 뭘 찾았는지 알려 줘."]]},
 "B2·취미·여가":{goal:"새 취미를 시작한 경험 나누기",turns:[
  ["Have you picked up any new hobbies lately?","요즘 새로 시작한 취미 있어?","I've been trying my hand at painting.","요즘 그림 그리기를 해 보고 있어."],
  ["How are you finding it?","해 보니 어때?","It's relaxing, even though I'm still learning.","아직 배우는 중이지만 마음이 편해져."],
  ["I'd love to try it sometime. Any advice for a beginner?","나도 언제 해 보고 싶어. 초보자에게 해 줄 조언 있어?","Start with a few basic supplies and have fun.","기본 재료 몇 가지만 준비해서 즐겨 봐."]]},
 "B2·학교·공부":{goal:"강의의 어려운 개념을 다시 설명받기",turns:[
  ["Did the explanation make sense?","설명을 이해하셨나요?","I followed most of it, but I'm unclear on the last step.","대부분 이해했지만 마지막 단계가 불분명해요."],
  ["Which part of the last step would you like to go over?","마지막 단계의 어느 부분을 다시 살펴보고 싶나요?","Could you walk me through how you reached the answer?","답에 어떻게 도달했는지 차근차근 설명해 주시겠어요?"],
  ["Of course. Let's start with the information we were given.","물론이죠. 주어진 정보부터 시작해 봅시다.","Thanks. That would help me see where I got stuck.","고맙습니다. 제가 어디서 막혔는지 알 수 있겠어요."]]},
 "B2·집·생활":{goal:"싱크대 누수 위치를 알리고 수리 방문 시간을 조율하기",turns:[
  ["I heard there's a leak in the kitchen. Is that right?","부엌에 물이 샌다고 들었는데 맞나요?","Yes. It seems to be coming from under the sink.","네. 싱크대 아래에서 새는 것 같아요."],
  ["We can send someone tomorrow. Will you be home?","내일 사람을 보낼 수 있어요. 집에 계실 건가요?","I'll be home after two. Could they come then?","두 시 이후에 집에 있어요. 그때 오실 수 있나요?"],
  ["I'll ask them to call before they arrive.","도착 전에 전화하도록 하겠습니다.","I'd appreciate that. Thank you.","그러면 좋겠어요. 감사합니다."]]},
 "B2·여행":{goal:"항공편 지연으로 연결편을 확인하기",turns:[
  ["Your flight is delayed. How can I help?","항공편이 지연됐습니다. 어떻게 도와드릴까요?","I'm worried I'll miss my connection.","연결편을 놓칠까 걱정돼요."],
  ["Let me check your itinerary. Where are you connecting?","일정을 확인하겠습니다. 어디에서 환승하시나요?","I'm connecting in Chicago.","시카고에서 환승해요."],
  ["There is a later flight if you miss the connection.","연결편을 놓치면 이후 항공편이 있습니다.","Could you explain how I can rebook if that happens?","그렇게 되면 어떻게 재예약할 수 있는지 설명해 주시겠어요?"]]},
 "B2·감정·의견":{goal:"계획에 대한 우려를 부드럽게 나누기",turns:[
  ["What do you think about hiking this weekend?","이번 주말에 등산하는 거 어때?","I'd love to, but I'm a little worried about the weather.","가고 싶지만 날씨가 조금 걱정돼."],
  ["The forecast does look uncertain. Should we make another plan?","일기예보가 불확실해 보이네. 다른 계획을 세울까?","Maybe we could decide on Friday.","금요일에 결정하면 어떨까?"],
  ["And if it rains, we can meet indoors instead.","그리고 비가 오면 실내에서 만나면 돼.","That sounds like a good backup plan.","좋은 대안인 것 같아."]]},
 "B2·전화·약속":{goal:"전화로 진료 예약 시간을 조정하기",turns:[
  ["Good morning. How can I help?","안녕하세요. 어떻게 도와드릴까요?","I'm calling to reschedule an appointment.","예약을 변경하려고 전화했어요."],
  ["Of course. When is your current appointment?","네. 현재 예약이 언제인가요?","It's on Wednesday at ten.","수요일 열 시예요."],
  ["We have an opening on Friday afternoon. Would that suit you?","금요일 오후에 빈 시간이 있습니다. 괜찮으실까요?","Yes, that works. Could you confirm the time?","네, 괜찮아요. 시간을 확인해 주시겠어요?"]]},
 "B2·병원·약국":{goal:"약사에게 약 복용에 관해 문의하기",turns:[
  ["Do you have any questions about your medication?","약에 관해 질문 있으세요?","Yes. Could you explain when I should take it?","네. 언제 복용해야 하는지 설명해 주시겠어요?"],
  ["The directions are on the label. Are you taking any other medication?","복용법은 라벨에 적혀 있어요. 다른 약도 복용 중이신가요?","Yes. I'd like to check if they're okay to take together.","네. 함께 복용해도 되는지 확인하고 싶어요."],
  ["Let's review what you're taking before we answer that.","답변하기 전에 복용 중인 약을 함께 확인해 봅시다.","Thank you. I have a list on my phone.","고마워요. 휴대전화에 목록이 있어요."]]},
 "B2·카페·식당":{goal:"주문한 음식의 문제를 정중하게 알리기",turns:[
  ["How is everything with your meal?","음식은 괜찮으세요?","I'm afraid this isn't quite what I ordered.","죄송하지만 제가 주문한 음식이 아닌 것 같아요."],
  ["I'm sorry about that. What did you order?","죄송합니다. 어떤 음식을 주문하셨나요?","I ordered the vegetarian option.","채식 메뉴를 주문했어요."],
  ["We'll bring the right dish. Would that be okay?","맞는 음식으로 가져다드릴게요. 괜찮으세요?","Yes, thank you for taking care of it.","네, 처리해 주셔서 고마워요."]]},
});
Object.assign(CONVERSATIONS, {
 "C1·온라인·SNS":{goal:"온라인 정보의 신뢰성을 함께 검토하기",turns:[
  ["This claim is spreading quickly. Should we share it?","이 주장이 빠르게 퍼지고 있어. 공유할까?","I'd hold off until we've checked the original source.","원래 출처를 확인할 때까지 공유를 미루겠어."],
  ["The post cites a study, but I can't find a link.","게시물은 연구를 인용하지만 링크는 찾을 수 없어.","We could search for the study and see what it actually says.","그 연구를 찾아서 실제 내용을 확인해 볼 수 있겠다."],
  ["If we can't verify it, what should we do?","검증할 수 없다면 어떻게 할까?","I'd avoid repeating the claim as a fact.","그 주장을 사실인 것처럼 전하지 않겠어."]]},
 "C1·취미·여가":{goal:"창작 취미와 그 의미를 이야기하기",turns:[
  ["Have you found any time for creative projects lately?","요즘 창작 활동을 할 시간이 있었어?","I've recently rediscovered my love of drawing.","최근에 그림 그리는 즐거움을 다시 발견했어."],
  ["What do you enjoy most about it?","어떤 점이 가장 좋아?","I like seeing an idea gradually take shape.","아이디어가 서서히 형태를 갖추는 게 좋아."],
  ["Do you share your work with other people?","작업한 것을 다른 사람들과 공유해?","Sometimes, although I'm still getting comfortable with that.","가끔. 아직은 공유하는 게 조금 익숙하지 않지만."]]},
 "C1·학교·공부":{goal:"연구 주제의 범위를 조정하고 자료 추천받기",turns:[
  ["What do you think of the research topic so far?","지금까지 연구 주제에 대해 어떻게 생각하나요?","It's interesting, but the scope feels too broad.","흥미롭지만 범위가 너무 넓게 느껴져요."],
  ["How might you narrow it down?","어떻게 범위를 좁힐 수 있을까요?","I could focus on one group of learners.","한 학습자 집단에 집중할 수 있을 것 같아요."],
  ["That sounds manageable. What would you like to do next?","감당할 수 있는 범위 같군요. 다음에는 무엇을 하고 싶나요?","Could you point me toward a few reliable sources?","신뢰할 만한 자료 몇 가지를 추천해 주시겠어요?"]]},
 "C1·집·생활":{goal:"동거인과 공과금 분담 방식을 정하기",turns:[
  ["Can we talk about how to split the utility bills?","공과금을 어떻게 나눌지 이야기할 수 있을까?","Sure. What did you have in mind?","물론이지. 어떤 생각을 했어?"],
  ["I was thinking we could split them evenly each month.","매달 똑같이 나누면 어떨까 생각했어.","That seems fair, as long as we both see the bills.","우리 둘 다 청구서를 확인할 수 있다면 공평한 것 같아."],
  ["I'll share a copy when each bill arrives.","청구서가 올 때마다 사본을 공유할게.","That works for me. Thanks for bringing it up.","나는 좋아. 먼저 이야기해 줘서 고마워."]]},
 "C1·여행":{goal:"여행 일정의 유연성과 우선순위를 이야기하기",turns:[
  ["How fixed is your itinerary for the trip?","여행 일정은 얼마나 확정됐나요?","It's fairly flexible. We're open to suggestions.","꽤 유연해요. 추천해 주시면 좋겠어요."],
  ["Would you rather see several sights or spend longer in one place?","여러 명소를 볼까요, 한곳에서 더 오래 보낼까요?","We'd rather take our time than rush between places.","여러 곳을 급하게 다니기보다 여유롭게 보내고 싶어요."],
  ["I can suggest a few quieter neighborhoods.","조용한 동네 몇 곳을 추천해 드릴게요.","That sounds ideal. We'd appreciate your recommendations.","정말 좋겠어요. 추천해 주시면 감사하겠습니다."]]},
 "C1·감정·의견":{goal:"의견 차이를 인정하며 계획 조정하기",turns:[
  ["I think we should commit to the plan now.","지금 계획을 확정해야 한다고 생각해.","I see the appeal, but I'm concerned we need more information.","장점은 알겠지만 정보가 더 필요할 것 같아 걱정돼."],
  ["What information would help you decide?","어떤 정보가 있으면 결정하기 쉬울까?","I'd like to understand the costs and the timeline.","비용과 일정을 파악하고 싶어."],
  ["Let's gather those details and revisit it tomorrow.","그 내용을 모아서 내일 다시 논의하자.","That sounds reasonable. Thanks for hearing me out.","합리적인 것 같아. 내 이야기를 들어줘서 고마워."]]},
 "C1·쇼핑":{goal:"배송 문제에 대해 해결 방안을 협의하기",turns:[
  ["I'm sorry your order arrived damaged. How can we help?","주문하신 물건이 손상되어 도착해 죄송합니다. 어떻게 도와드릴까요?","I'd like to discuss a replacement or a refund.","교환이나 환불에 관해 상담하고 싶어요."],
  ["We can replace it, but delivery may take a week.","교환해 드릴 수 있지만 배송에 일주일이 걸릴 수 있어요.","Would there be any additional delivery charge?","추가 배송비가 있나요?"],
  ["No, we'll cover the delivery cost.","아니요, 배송비는 저희가 부담합니다.","In that case, I'd prefer a replacement. Thank you.","그렇다면 교환을 원해요. 감사합니다."]]},
 "C1·전화·약속":{goal:"전화로 일정 변경을 협의하고 세부 사항 확인하기",turns:[
  ["Hello, how can I help you today?","안녕하세요. 오늘 어떻게 도와드릴까요?","I'm calling to see if I can reschedule my appointment.","예약을 변경할 수 있는지 알아보려고 전화했어요."],
  ["Certainly. We have availability next Thursday afternoon.","네. 다음 주 목요일 오후에 예약 가능합니다.","Would there be an opening after three?","세 시 이후에 빈 시간이 있을까요?"],
  ["We can offer three thirty. Shall I reserve that for you?","세 시 반이 가능합니다. 예약해 드릴까요?","Yes, please. Could you send me a confirmation?","네, 부탁해요. 예약 확인을 보내 주시겠어요?"]]},
 "C1·병원·약국":{goal:"진료에서 증상의 변화와 다음 단계를 확인하기",turns:[
  ["How have your symptoms changed since your last visit?","지난번 방문 이후 증상이 어떻게 바뀌었나요?","The pain has eased, but I still feel tired.","통증은 줄었지만 여전히 피곤해요."],
  ["Have you noticed anything that makes the tiredness worse?","피로를 더 심하게 만드는 요인이 있나요?","It seems worse after a busy day.","바쁜 하루를 보낸 뒤 더 심한 것 같아요."],
  ["Let's discuss what to monitor and when to follow up.","무엇을 관찰하고 언제 다시 확인할지 이야기해 봅시다.","Thank you. Could you go over the next steps with me?","감사합니다. 다음 단계를 설명해 주시겠어요?"]]},
});
/* Contextual notes are optional and shown only alongside the relevant turn. */
for (const id of ['A1·카페·식당','A1·여행','A1·쇼핑','A1·병원·약국','A1·집·생활']) CONVERSATIONS[id].expression={text:'thank you',meaning:'고마워요 / 감사합니다',usage:'도움이나 안내를 받았을 때 두루 쓸 수 있어요.',source:'https://dictionary.cambridge.org/dictionary/english/thank-you'};
for (const id of ['A2·스몰토크','A2·취미·여가']) CONVERSATIONS[id].expression={text:'Sounds good',meaning:'좋아 / 괜찮은 생각이야',usage:'친구나 동료의 제안에 편하게 동의할 때 쓸 수 있어요.',source:'https://dictionary.cambridge.org/dictionary/english/sound'};
for (const id of ['A2·여행','B1·쇼핑']) CONVERSATIONS[id].expression={text:'No worries',meaning:'괜찮아요 / 걱정 마세요',usage:'가벼운 사과에 편하게 답할 때 쓸 수 있어요. 격식을 갖춰야 한다면 That’s all right도 쓸 수 있어요.',source:'https://dictionary.cambridge.org/dictionary/english/no-worries'};
for (const id of ['B2·직장·면접','B2·쇼핑']) CONVERSATIONS[id].expression={text:'works for me',meaning:'저는 괜찮아요',usage:'제안한 시간이나 방식이 본인에게 괜찮다고 말할 때 쓸 수 있어요.',source:'https://dictionary.cambridge.org/dictionary/english/work'};
for (const id of ['C1·카페·식당','C1·감정·의견']) CONVERSATIONS[id].expression={text:'That sounds',meaning:'그렇게 들으니 / 그건 … 같아요',usage:'상대의 설명이나 제안에 대한 반응을 이어 말할 때 써요.',source:'https://dictionary.cambridge.org/dictionary/english/sound'};
CONVERSATIONS['B2·온라인·SNS'].expression={text:'hold off',meaning:'잠시 미루다',usage:'hold off on sharing처럼 행동을 당분간 미룰 때 쓸 수 있어요.',source:'https://dictionary.cambridge.org/dictionary/english/hold-off'};
CONVERSATIONS['C1·온라인·SNS'].expression={text:'hold off',meaning:'잠시 미루다',usage:'확인할 시간이 필요할 때 행동을 잠시 미룬다는 뜻으로 쓸 수 있어요.',source:'https://dictionary.cambridge.org/dictionary/english/hold-off'};
CONVERSATIONS['B1·스몰토크'].notes=[{text:'grab coffee',meaning:'커피를 한잔하다',usage:'친구나 동료에게 가볍게 커피를 마시자고 제안할 때 쓸 수 있어요.',source:'https://dictionary.cambridge.org/dictionary/english/grab'}];
CONVERSATIONS['A2·취미·여가'].notes=[{text:'hang out',meaning:'어울려 시간을 보내다',usage:'친구와 편하게 시간을 보낼 때 자주 쓰는 구어 표현이에요.',source:'https://dictionary.cambridge.org/dictionary/english/hang-out'}];
CONVERSATIONS['B2·스몰토크'].notes=[{text:'swamped',meaning:'일이 아주 많아 정신없는',usage:'일이나 할 일에 파묻혀 바쁘다는 뜻의 편한 표현이에요.',source:'https://dictionary.cambridge.org/dictionary/english/swamped'}];
/* Branch only on an explicit learner-selected intent, never by guessing from a transcript. */
CONVERSATIONS['B1·스몰토크'].branches={
 accept:{label:'갈 수 있어요',sample:"I'm up for it.",sampleKo:'좋아, 그럴래.'},
 decline:{label:'오늘은 어려워요',sample:"I can't make it today.",sampleKo:'오늘은 가기 어려워.',turns:[
  ['No problem. Would another day be better?','괜찮아. 다른 날이 더 좋을까?','Maybe next week would work.','다음 주면 괜찮을 것 같아.'],
  ["Sure, we can check in next week.",'좋아, 다음 주에 다시 이야기하자.','Thanks, that sounds good.','고마워, 좋아.']
 ]}
};
