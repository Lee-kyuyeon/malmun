/* 재잘 · 검토된 대화 과업 메타데이터. 실제 대화와 별개인 전이 아이디어는 자동으로 노출하지 않는다.
   교육과정 설계 참고용이며 CEFR 인증이나 개인의 과업 성공 판정이 아니다. */
"use strict";
const TASK_FRAMEWORK = {
  "A1·카페·식당": {
    "goal": "카페 직원에게 원하는 음료와 온도·포장 여부를 전한다",
    "context": "음료 1개, 온도와 포장 각각 한 가지를 선택",
    "demands": [
      "음료 1개, 온도와 포장 각각 한 가지를 선택",
      "주문, 온도·포장 선택을 상대가 이해할 수 있게 전달"
    ],
    "phrases": [
      "A coffee, please.",
      "Iced, please.",
      "To go, please. Thank you."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "테이크아웃 음식점에서 음식과 포장 선택하기"
  },
  "A1·스몰토크": {
    "goal": "처음 만난 사람에게 이름과 출신을 밝히고 대답한다",
    "context": "이름과 출신, 현지에 대한 간단한 의견",
    "demands": [
      "이름과 출신, 현지에 대한 간단한 의견",
      "이름과 출신을 소개하고 상대 질문에 답함"
    ],
    "phrases": [
      "I'm Mina. Nice to meet you.",
      "I'm from Korea.",
      "I like it here."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "이웃에게 자신의 이름과 출신 소개하기"
  },
  "A1·집·생활": {
    "goal": "방에서 생긴 문제와 그 위치를 말한다",
    "context": "방에서 생긴 문제와 위치를 설명한다.",
    "demands": [
      "고장 난 물건 하나와 위치 하나",
      "문제와 위치를 전달하고 방문 허락"
    ],
    "phrases": [
      "The light doesn't work.",
      "The light by the door.",
      "Yes, thank you."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "집에서 고장 난 선풍기와 위치 설명하기"
  },
  "A1·온라인·SNS": {
    "goal": "친구에게 사진을 보여 달라고 하고 보내 달라고 한다",
    "context": "공유 대상 사진 하나, 상대와 주고받는 요청",
    "demands": [
      "공유 대상 사진 하나, 상대와 주고받는 요청",
      "사진 보기와 보내기 요청 의사를 명확히 전달"
    ],
    "phrases": [
      "Can I see it?",
      "Yes, I like it.",
      "Yes, please send it to me."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "친구에게 여행 동영상 보내 달라고 부탁하기"
  },
  "A1·취미·여가": {
    "goal": "좋아하는 음악과 노래 여부를 말한다",
    "context": "취향 한 가지와 예·아니요 답변",
    "demands": [
      "취향 한 가지와 예·아니요 답변",
      "음악 취향을 밝히고 상대 질문에 응답"
    ],
    "phrases": [
      "Yes, I do.",
      "I like pop music.",
      "Yes, a little."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "좋아하는 음식과 요리 여부 이야기하기"
  },
  "A1·학교·공부": {
    "goal": "모르는 단어의 뜻과 철자를 묻는다",
    "context": "모르는 단어 한 개, 짧은 뜻 설명",
    "demands": [
      "모르는 단어 한 개, 짧은 뜻 설명",
      "단어의 뜻과 철자를 물음"
    ],
    "phrases": [
      "Yes. What does this word mean?",
      "Oh, a library?",
      "How do you spell it?"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "낯선 장소 이름의 철자를 다시 물어보기"
  },
  "A1·여행": {
    "goal": "역 위치와 거리를 묻는다",
    "context": "목적지 한 곳과 도보 거리 정보",
    "demands": [
      "목적지 한 곳과 도보 거리 정보",
      "역 위치와 거리를 묻고 안내에 응답"
    ],
    "phrases": [
      "Where is the station?",
      "Is it far?",
      "Thank you for your help."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "버스 정류장 위치와 거리 묻기"
  },
  "A1·직장·면접": {
    "goal": "새 동료에게 이름과 하는 일을 소개한다",
    "context": "이름과 직무의 간단한 정보",
    "demands": [
      "이름과 직무의 간단한 정보",
      "이름과 직무를 전하고 환영에 응답"
    ],
    "phrases": [
      "Yes, I'm new. I'm Jina.",
      "I work in design.",
      "Thank you. Nice to meet you."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "새 모임에서 이름과 하는 일 소개하기"
  },
  "A1·감정·의견": {
    "goal": "친구에게 현재 기분을 표현하고 제안에 답한다",
    "context": "기분 하나와 두 가지 예·아니요 의사",
    "demands": [
      "기분 하나와 두 가지 예·아니요 의사",
      "기분을 말하고 앉기·물 제안에 반응"
    ],
    "phrases": [
      "I'm a little tired.",
      "Yes, please.",
      "Yes, thank you."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "동료에게 기분을 말하고 휴식 제안에 답하기"
  },
  "A1·쇼핑": {
    "goal": "물건 가격과 카드 결제 가능 여부를 묻는다",
    "context": "물건 하나와 숫자 가격 하나",
    "demands": [
      "물건 하나와 숫자 가격 하나",
      "가격과 결제 방법을 확인"
    ],
    "phrases": [
      "How much is this?",
      "Okay. Can I pay by card?",
      "Great, thank you."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "카페에서 물건 가격과 카드 결제 가능 여부 묻기"
  },
  "A1·전화·약속": {
    "goal": "친구와 내일 만날 시간과 장소를 확인한다",
    "context": "날짜 하나, 시간 하나, 장소 하나",
    "demands": [
      "날짜 하나, 시간 하나, 장소 하나",
      "제안된 약속에 응답하고 마무리"
    ],
    "phrases": [
      "Yes, I am.",
      "Yes, two is good.",
      "Okay. See you tomorrow!"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "동료와 점심 약속 시간 확인하기"
  },
  "A1·병원·약국": {
    "goal": "약국에서 두통과 시작 시점을 말한다",
    "context": "증상 하나와 시작 시점 하나",
    "demands": [
      "증상 하나와 시작 시점 하나",
      "증상과 시작 시점을 전달"
    ],
    "phrases": [
      "I have a headache.",
      "Since this morning.",
      "Okay, thank you."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "진료 접수에서 같은 증상과 시작 시점 말하기"
  },
  "A2·카페·식당": {
    "goal": "음료를 주문하고 일반 우유 대신 오트밀크를 요청한다",
    "context": "음료 하나와 우유 대체, 매장 이용",
    "demands": [
      "음료 하나와 우유 대체, 매장 이용",
      "주문·대체 요청·이용 방식을 전함"
    ],
    "phrases": [
      "Can I get a latte, please?",
      "Could I have oat milk instead?",
      "For here, please."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "베이커리에서 음료와 우유 대체 요청하기"
  },
  "A2·스몰토크": {
    "goal": "퇴근 후 커피 약속에 응답하고 만날 시간을 조율한다",
    "context": "커피 제안에 답하고 약속을 조율한다.",
    "demands": [
      "제안에 대한 가능 여부를 말한다",
      "만날 날이나 시간에 응답한다"
    ],
    "phrases": [
      "Sounds good!",
      "Yeah, that works for me.",
      "See you at six!"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "친구와 식사 장소 및 시간 정하기"
  },
  "A2·쇼핑": {
    "goal": "재킷을 입어 보고 더 작은 크기가 있는지 묻는다",
    "context": "옷 종류 하나, 착용 여부, 사이즈 변경",
    "demands": [
      "옷 종류 하나, 착용 여부, 사이즈 변경",
      "재킷 탐색·시착·다른 크기 요청"
    ],
    "phrases": [
      "I'm looking for a jacket.",
      "I like it. Can I try it on?",
      "Do you have a smaller size?"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "신발 매장에서 다른 크기를 요청하기"
  },
  "A2·온라인·SNS": {
    "goal": "여행 사진을 공유받고 게시물 태그를 부탁한다",
    "context": "사진 발송 시점과 게시 허락을 확인",
    "demands": [
      "사진 발송 시점과 게시 허락을 확인",
      "사진 공유와 태그 요청"
    ],
    "phrases": [
      "Can you send them to me?",
      "Thanks! I can't wait to see them.",
      "Sure. Can you tag me?"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "동료에게 행사 사진 보내 달라고 요청하기"
  },
  "A2·취미·여가": {
    "goal": "주말 취미를 말하고 함께 산책할 제안에 답한다",
    "context": "활동 하나와 참여 의사",
    "demands": [
      "활동 하나와 참여 의사",
      "취향을 전하고 산책 제안에 응답"
    ],
    "phrases": [
      "I like to hang out with friends.",
      "We like going for walks.",
      "Sounds good!"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "동료와 좋아하는 운동을 나누고 제안에 응답"
  },
  "A2·학교·공부": {
    "goal": "이해하지 못한 수업 내용을 다시 설명해 달라고 부탁한다",
    "context": "설명 요청과 이해하지 못한 지점 하나",
    "demands": [
      "설명 요청과 이해하지 못한 지점 하나",
      "재설명을 요청하고 어느 예시가 어려웠는지 알림"
    ],
    "phrases": [
      "Could you explain that again?",
      "I didn't understand the last example.",
      "Thank you. That would help."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "상담원에게 안내를 다시 설명해 달라고 부탁하기"
  },
  "A2·집·생활": {
    "goal": "집의 전등 고장과 발생 시점을 알리고 방문 시간에 응답한다",
    "context": "고장 대상·발생 시점·방문 시간",
    "demands": [
      "고장 대상과 발생 시점",
      "전등의 문제와 시점을 말하고 제안된 방문 시간에 응답"
    ],
    "phrases": [
      "The kitchen light isn't working.",
      "It stopped working yesterday.",
      "Yes, the afternoon works for me."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "고장 난 수도꼭지 점검 요청하기"
  },
  "A2·여행": {
    "goal": "기차의 승강장을 묻고 변경된 안내를 이해한다",
    "context": "목적지 하나, 변경 전후 승강장 번호",
    "demands": [
      "목적지 하나, 변경 전후 승강장 번호",
      "승강장을 확인하고 변경 안내에 응답"
    ],
    "phrases": [
      "Which platform does the train to Boston leave from?",
      "Thank you. Where is platform four?",
      "No worries. Thanks for letting me know."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "버스 터미널에서 출발 승강장 변경 확인하기"
  },
  "A2·직장·면접": {
    "goal": "동료에게 회의 시작 시간과 준비물을 묻는다",
    "context": "회의 시각 하나와 준비물 하나",
    "demands": [
      "회의 시각 하나와 준비물 하나",
      "시각을 확인하고 준비물을 물음"
    ],
    "phrases": [
      "Yes. What time does it start?",
      "Thanks. Is there anything I should bring?",
      "Okay, see you there."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "학교 모임의 시작 시간과 준비물 묻기"
  },
  "A2·감정·의견": {
    "goal": "영화에 대한 감상과 이유를 나눈다",
    "context": "호불호 하나와 이유 하나",
    "demands": [
      "호불호 하나와 이유 하나",
      "감상을 말하고 구체적 이유에 답함"
    ],
    "phrases": [
      "I really liked it.",
      "The story was interesting.",
      "Definitely. Let's watch one together."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "친구와 책 감상 및 이유 이야기하기"
  },
  "A2·전화·약속": {
    "goal": "친구에게 시간 변경을 제안하고 합의한다",
    "context": "기존 시각과 대안 시각을 비교",
    "demands": [
      "기존 시각과 대안 시각을 비교",
      "다른 시간을 요청하고 새 시간·장소를 확인"
    ],
    "phrases": [
      "Could we meet a little later?",
      "Four works for me.",
      "Yes, see you there at four."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "동료와 회의 시간을 한 시간 늦추기"
  },
  "A2·병원·약국": {
    "goal": "약국에서 목 통증과 기침, 시작 시점을 알린다",
    "context": "두 가지 증상과 시작 시점 하나",
    "demands": [
      "두 가지 증상과 시작 시점 하나",
      "두 증상과 시작 시점을 전달"
    ],
    "phrases": [
      "I have a sore throat and a cough.",
      "Since yesterday.",
      "Okay, thank you for your help."
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "병원 접수에서 증상과 시작 시점 알리기"
  },
  "B1·스몰토크": {
    "goal": "친구와 퇴근 후 만날 계획 잡기",
    "context": "퇴근 후 친구의 커피 제안을 듣고 만날 가능 여부와 시간을 조율한다.",
    "demands": [
      "친구의 커피 제안에 수락하거나 거절 의사를 표현한다",
      "수락이면 장소와 시간을 확인한다",
      "거절이면 다른 때를 제안한다"
    ],
    "phrases": [
      "grab coffee",
      "I'm up for it",
      "works for me"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "다른 취미 모임의 참여 제안: I'm up for it / 전화로 약속 시간 정하기: works for me"
  },
  "B1·취미·여가": {
    "goal": "취미를 이야기하고 함께할 계획 잡기",
    "context": "최근 취미를 친구와 나누고 함께하자는 제안에 답한다.",
    "demands": [
      "요즘 관심을 갖기 시작한 취미를 말한다",
      "좋아하는 활동을 구체적으로 설명한다",
      "함께하자는 제안에 자신의 의사를 전한다"
    ],
    "phrases": [
      "I've been getting into photography",
      "take pictures of",
      "I'm up for it"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "친구가 퇴근 후 커피를 제안하는 상황: I'm up for it / 동료와 최근 취미를 나누는 상황: I've been getting into"
  },
  "B1·카페·식당": {
    "goal": "음식 조건을 알리고 추천받기",
    "context": "식당 직원에게 음식 알레르기를 알리고 메뉴를 추천받는다.",
    "demands": [
      "음식 알레르기를 알린다",
      "조건에 맞는 메뉴 추천을 요청한다",
      "추천에 대한 의사를 표현한다"
    ],
    "phrases": [
      "I'm allergic to peanuts",
      "What would you recommend?",
      "That sounds good"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "다른 식당에서 재료에 관해 물어보기: I'm allergic to / 여행지에서 메뉴나 장소를 추천받기: What would you recommend?"
  },
  "B1·온라인·SNS": {
    "goal": "온라인 회의에서 화면과 링크 공유를 부탁한다.",
    "context": "온라인 회의에서 문서를 볼 수 없어 화면과 링크 공유를 부탁한다.",
    "demands": [
      "보이지 않는 자료를 설명한다",
      "상대에게 화면 공유를 부탁한다",
      "공유 상태를 확인하고 채팅 링크도 요청한다"
    ],
    "phrases": [
      "I can't see it yet",
      "Could you share your screen?",
      "share the link in the chat"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "화상 수업에서 강사에게 화면 공유를 부탁하기: Could you share your screen? / 동료와 문서나 일정 링크를 주고받기: share the link"
  },
  "B1·학교·공부": {
    "goal": "에세이의 어려움을 말하고 과제 마감일을 확인한다.",
    "context": "수업 담당자에게 에세이의 어려운 점을 말하고 마감일을 확인한다.",
    "demands": [
      "과제를 시작하기 어려운 상태를 설명한다",
      "어려운 부분을 구체화한다",
      "기한을 다시 물어본다"
    ],
    "phrases": [
      "I'm having trouble getting started",
      "narrow down my topic",
      "when it's due"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "동료에게 프로젝트 범위를 좁히자고 제안하기: narrow down / 업무 문서의 제출 기한을 확인하기: when it's due"
  },
  "B1·집·생활": {
    "goal": "누수 위치와 발견 시점을 알리고 수리 방문 시각을 묻는다.",
    "context": "주거 관리 담당자에게 부엌 싱크대 누수를 알리고 방문 시각을 확인한다.",
    "demands": [
      "누수가 일어난 위치를 말한다",
      "발견한 시점을 설명한다",
      "방문 가능한 시간의 세부 사항을 확인한다"
    ],
    "phrases": [
      "There's a leak under the kitchen sink",
      "I noticed it this morning",
      "Could you let me know what time?"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "배송 기사 방문 시간을 확인하기: Could you let me know what time? / 직장에서 장비 문제를 발견한 시점 설명하기: I noticed it"
  },
  "B1·여행": {
    "goal": "호텔에서 예약 확인하고 체크인하기",
    "context": "호텔에서 예약을 확인하고 체크인하며 체크아웃 시간을 묻는다.",
    "demands": [
      "체크인과 예약 사실을 말한다",
      "예약에 적힌 이름을 알린다",
      "열쇠와 체크아웃 시간에 관해 묻거나 답한다"
    ],
    "phrases": [
      "I'd like to check in",
      "It's under Kim",
      "What time is checkout?"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "식당 예약자 이름을 확인하는 상황: It's under / 숙박업체에서 시설 이용 시간을 묻는 상황: What time is"
  },
  "B1·직장·면접": {
    "goal": "회의 일정을 동료와 조율하기",
    "context": "동료와 프로젝트 회의의 날짜나 시간을 조율한다.",
    "demands": [
      "제안된 날짜나 시간의 가능 여부를 밝힌다",
      "필요하면 다른 날짜나 시간을 제안한다",
      "후속 일정 제안에 응답한다"
    ],
    "phrases": [
      "What time works for you?",
      "I have another meeting then",
      "Could we do eleven?"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "병원 예약 시간을 바꾸기: What time works for you? / 친구와 만나는 시간을 조정하기: Could we do"
  },
  "B1·감정·의견": {
    "goal": "친구와 새로운 식당에 대한 생각 나누기",
    "context": "친구와 방문했던 식당의 장단점과 다시 갈 계획을 나눈다.",
    "demands": [
      "방문한 식당에 대한 의견과 구체적 이유를 말한다",
      "상대의 다소 다른 의견에 반응한다",
      "다시 방문할지와 함께할 사람을 제안한다"
    ],
    "phrases": [
      "I liked the food, especially the soup",
      "I see what you mean",
      "Maybe we could"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "친구와 영화에 대한 의견을 나누기: I see what you mean / 동료와 회의 대안을 제안하기: Maybe we could"
  },
  "B1·쇼핑": {
    "goal": "옷을 교환할 수 있는지 알아보기",
    "context": "매장에서 셔츠 교환을 요청하고 대안인 환불에 답한다.",
    "demands": [
      "교환하려는 상품과 이유를 말한다",
      "영수증 보유 여부를 답한다",
      "원하는 크기가 없을 때 환불 제안에 반응한다"
    ],
    "phrases": [
      "I'd like to exchange this shirt",
      "receipt",
      "No worries",
      "A refund works for me"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "온라인 주문의 환불 가능 여부를 묻기: refund / 친구의 가벼운 사과에 답하기: No worries"
  },
  "B1·전화·약속": {
    "goal": "전화로 약속을 변경하기",
    "context": "안내 데스크에 전화해 예약 일정을 변경한다.",
    "demands": [
      "예약을 바꾸고 싶다고 말한다",
      "원래 예정된 날짜와 시간을 확인한다",
      "대체 시간의 수용 여부를 답한다"
    ],
    "phrases": [
      "I'd like to change my appointment",
      "It's scheduled for Tuesday afternoon",
      "Thursday morning works for me"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "동료와 회의 일정을 조정하기: works for me / 친구와 다른 날에 만나기로 하기: change"
  },
  "B1·병원·약국": {
    "goal": "진료에서 증상과 시작 시점 설명하기",
    "context": "진료 자리에서 증상과 시작 시점, 체온 확인 여부를 설명한다.",
    "demands": [
      "현재 겪는 두 증상을 설명한다",
      "시작 시점을 알린다",
      "체온을 확인했는지 답한다"
    ],
    "phrases": [
      "I've had a sore throat and a cough",
      "They started two days ago",
      "I haven't checked my temperature yet"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "약국에서 증상과 시작 시점을 말하기: They started / 다른 대화에서 아직 확인하지 못한 정보를 표현하기: I haven't checked ... yet"
  },
  "B2·직장·면접": {
    "goal": "프로젝트 일정에 대한 우려와 조정 방안을 논의한다.",
    "context": "프로젝트 담당자가 팀과 마감일을 상의한다.",
    "demands": [
      "일정에 관한 우려를 밝힌다",
      "시간이나 범위를 조정하는 방안을 논의한다",
      "금요일 일정에 관해 응답한다"
    ],
    "phrases": [
      "more time",
      "move the deadline back",
      "works for me"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "약속 변경에서 가능한 시간을 확인하기"
  },
  "B2·쇼핑": {
    "goal": "손상된 물건을 설명하고 교환을 요청한 뒤 발송 일정에 응답한다.",
    "context": "고객이 판매처에 손상된 온라인 주문을 문의한다.",
    "demands": [
      "손상된 물건",
      "환불 또는 교환",
      "교체품 발송 일정",
      "문제를 설명하고 원하는 해결책에 응답한다."
    ],
    "phrases": [
      "arrived damaged",
      "a refund or a replacement",
      "works for me"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "업무 일정이나 예약 제안에 가능 여부 답하기"
  },
  "B2·스몰토크": {
    "goal": "일이 바빴던 한 주와 주말 계획을 말하고 산책 제안에 반응한다.",
    "context": "친구와 근황을 나누다가 주말 산책 제안을 받는다.",
    "demands": [
      "바쁜 한 주",
      "주말에 쉬고 싶은 마음",
      "산책 제안",
      "근황과 계획을 말하고 제안에 답한다."
    ],
    "phrases": [
      "swamped with work",
      "get outside for a bit",
      "I'm up for it"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "친구가 다른 모임을 제안할 때 수락 여부 답하기"
  },
  "B2·온라인·SNS": {
    "goal": "검증되지 않은 온라인 주장의 공유를 미루고 출처 확인의 필요성을 설명한다.",
    "context": "상대와 온라인 게시물의 출처를 확인하고 공유 여부를 논의한다.",
    "demands": [
      "원본 기사 링크 없음",
      "신뢰성 확인 전 공유 여부",
      "공유 여부의 제안과 그 이유를 말한다."
    ],
    "phrases": [
      "hold off sharing",
      "check the source",
      "reliable"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "B2 감정·의견에서 결정을 미룰 이유와 판단 시점을 설명하기"
  },
  "B2·취미·여가": {
    "goal": "새로 시작한 그림 취미의 느낌을 말하고 초보자에게 간단한 조언을 한다.",
    "context": "상대에게 그림 취미를 소개하고 시작 방법을 조언한다.",
    "demands": [
      "초보자에게 줄 조언",
      "아직 배우는 중",
      "취미 경험과 느낌을 설명하고 조언한다."
    ],
    "phrases": [
      "trying my hand at painting",
      "relaxing",
      "basic supplies"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "새로운 활동을 처음 시작한 경험 이야기하기"
  },
  "B2·학교·공부": {
    "goal": "강의 중 이해하지 못한 단계를 밝히고 풀이 과정을 다시 설명해 달라고 요청한다.",
    "context": "학습자가 설명자에게 이해하지 못한 풀이 단계를 묻는다.",
    "demands": [
      "대부분 이해했지만 마지막 단계가 불분명",
      "답에 도달한 과정 확인",
      "이해하지 못한 부분을 밝히고 재설명을 요청한다."
    ],
    "phrases": [
      "I'm unclear on the last step",
      "walk me through",
      "where I got stuck"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "여행 중 재예약 절차를 다시 설명해 달라고 요청하기"
  },
  "B2·집·생활": {
    "goal": "부엌 싱크대 아래의 누수 위치와 가능한 방문 시간을 설명한다.",
    "context": "집에 부엌 누수가 생겨 방문 수리 일정을 조율한다.",
    "demands": [
      "부엌 누수",
      "싱크대 아래로 추정",
      "두 시 이후 방문 가능",
      "누수 위치를 설명하고 방문 시간을 제안한다."
    ],
    "phrases": [
      "coming from under the sink",
      "I'll be home after two",
      "call before they arrive"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "진료 예약 시간을 조정할 때 가능한 시간 제안하기"
  },
  "B2·여행": {
    "goal": "항공편 지연에 따른 연결편 상황과 선택지를 확인한다.",
    "context": "여행자가 지연된 항공편과 시카고 연결편을 문의한다.",
    "demands": [
      "항공편 지연",
      "시카고 환승",
      "연결편 상태 확인",
      "상황에 맞는 후속 절차나 탑승구를 묻는다."
    ],
    "phrases": [
      "miss my connection",
      "connecting in Chicago",
      "rebook"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "손상된 주문의 교환 또는 환불 절차 묻기"
  },
  "B2·감정·의견": {
    "goal": "날씨 때문에 등산 계획이 걱정된다고 말하고 결정 시점과 대안을 논의한다.",
    "context": "친구와 주말 등산 계획 및 날씨에 관한 우려를 나눈다.",
    "demands": [
      "주말 날씨가 불확실함",
      "금요일에 판단",
      "비가 올 경우 실내 대안",
      "우려를 말하고 결정 시점과 대안에 응답한다."
    ],
    "phrases": [
      "worried about the weather",
      "decide on Friday",
      "backup plan"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "일정 지연에 대비한 대안 계획 의논하기"
  },
  "B2·전화·약속": {
    "goal": "전화로 현재 진료 예약을 알리고 새로 제안된 예약 시간의 세부 사항을 확인한다.",
    "context": "전화로 진료 예약을 변경하고 시간을 확인한다.",
    "demands": [
      "현재 수요일 10시",
      "금요일 오후 제안",
      "정확한 시간 확인",
      "기존 예약을 설명하고 새 시간의 세부 사항을 묻는다."
    ],
    "phrases": [
      "reschedule an appointment",
      "Friday afternoon",
      "confirm the time"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "방문 수리 시간 확인하기"
  },
  "B2·병원·약국": {
    "goal": "약의 복용 시점과 기존 복용약과의 병용 가능 여부를 약사에게 묻는다.",
    "context": "약사에게 복용 시점과 다른 약의 병용 가능성을 문의한다.",
    "demands": [
      "복용 시점 확인",
      "다른 약을 함께 복용 중",
      "전문가가 약 목록 검토",
      "복용법과 병용 여부를 묻고 약 목록을 제시한다."
    ],
    "phrases": [
      "when I should take it",
      "take together",
      "a list on my phone"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "식당에서 재료와 식단 제한 확인하기"
  },
  "B2·카페·식당": {
    "goal": "잘못 나온 식사를 정중하게 알리고 원래 주문한 메뉴를 설명한다.",
    "context": "식당에서 주문한 음식과 다른 음식이 나왔을 때 직원에게 알린다.",
    "demands": [
      "받은 음식이 주문한 것과 다름",
      "원래 채식 메뉴를 주문함",
      "직원이 교체를 제안",
      "문제를 말하고 원래 주문한 내용을 설명한다."
    ],
    "phrases": [
      "isn't quite what I ordered",
      "the vegetarian option",
      "taking care of it"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "배송된 물건이 잘못됐을 때 교환 요청하기"
  },
  "C1·직장·면접": {
    "goal": "출시 일정의 위험을 설명하고 첫 출시 범위를 줄이는 대안을 제안한다.",
    "context": "팀의 출시일과 테스트 일정, 출시 범위를 상의한다.",
    "demands": [
      "제안된 출시일",
      "테스트 시간 부족",
      "첫 출시 범위 조정",
      "우려를 설명하고 실행 가능한 범위 조정을 제안한다."
    ],
    "phrases": [
      "discuss the risks",
      "enough time to test",
      "narrow the first release"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "연구 주제의 범위를 줄이는 방안 설명하기"
  },
  "C1·카페·식당": {
    "goal": "식단 제한을 설명하고 재료를 확인한 다음 메뉴를 선택한다.",
    "context": "식당에서 글루텐을 피해야 하는 사람이 메뉴 재료를 확인한다.",
    "demands": [
      "글루텐을 피함",
      "구운 생선의 재료와 드레싱 확인",
      "메뉴 선택",
      "식단 조건을 말하고 메뉴 재료에 관해 묻는다."
    ],
    "phrases": [
      "avoiding gluten",
      "walk me through the ingredients",
      "I'll have that"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "C1 병원·약국에서 궁금한 내용의 설명을 요청하기"
  },
  "C1·스몰토크": {
    "goal": "새 직장에 적응하는 근황을 나누고 주말에 만날 가능 시간을 말한다.",
    "context": "오랜만에 만난 상대와 근황과 주말 약속을 나눈다.",
    "demands": [
      "새 직장에 적응 중",
      "주말 약속 제안",
      "토요일 오후 가능",
      "근황을 전하고 제안된 만남에 답한다."
    ],
    "phrases": [
      "settling into a new job",
      "catch up",
      "Saturday afternoon works for me"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "전화로 예약 가능한 시간 조율하기"
  },
  "C1·온라인·SNS": {
    "goal": "널리 퍼진 주장의 원본을 확인하고 확인되지 않은 내용을 어떻게 다룰지 제안한다.",
    "context": "상대와 온라인에서 확산 중인 주장과 출처를 검토한다.",
    "demands": [
      "연구를 인용하지만 링크 없음",
      "원본 확인 전 공유 여부",
      "확인 불가 시 대응",
      "검증 단계를 제안하고 확인 불가 시 행동을 설명한다."
    ],
    "phrases": [
      "hold off",
      "original source",
      "repeating the claim as a fact"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "C1 감정·의견에서 정보 확인 전 확정을 미루자고 제안하기"
  },
  "C1·취미·여가": {
    "goal": "그림을 다시 시작한 경험과 즐거움을 설명하고 다른 사람에게 공유하는 상황을 이야기한다.",
    "context": "상대와 그림을 다시 시작한 경험과 작품 공유를 이야기한다.",
    "demands": [
      "그림에 대한 관심 재발견",
      "아이디어의 구체화",
      "작품 공유가 아직 익숙하지 않음",
      "즐거움의 이유와 공유에 대한 태도를 설명한다."
    ],
    "phrases": [
      "rediscovered my love of drawing",
      "take shape",
      "getting comfortable with that"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "새 취미의 경험과 느낌을 다른 사람에게 설명하기"
  },
  "C1·학교·공부": {
    "goal": "연구 주제 범위에 대한 우려와 조정 방향을 말하고 관련 자료를 요청한다.",
    "context": "학습자가 연구 주제의 범위와 신뢰할 자료를 상의한다.",
    "demands": [
      "연구 주제 범위가 너무 넓거나 좁을 수 있음",
      "범위를 조정하는 방안을 제안함",
      "자료 추천 요청",
      "연구 범위의 우려를 설명하고 대안과 자료 요청을 제시한다."
    ],
    "phrases": [
      "the scope feels too broad",
      "focus on one group",
      "reliable sources"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "업무 출시 범위 조정에 대한 대안 제안하기"
  },
  "C1·집·생활": {
    "goal": "동거인과 공과금 균등 분담을 논의하면서 청구서를 확인할 조건을 말한다.",
    "context": "동거인과 공과금 분담 및 청구서 공유를 논의한다.",
    "demands": [
      "매달 균등 분담 제안",
      "양쪽 모두 청구서를 확인할 수 있어야 함",
      "조건부 동의와 청구서 공유 제안에 반응한다."
    ],
    "phrases": [
      "split the utility bills",
      "as long as",
      "share a copy"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "서비스 대안을 선택할 때 조건을 확인하기"
  },
  "C1·여행": {
    "goal": "여행 일정의 여유와 선호를 설명하고 제안에 답한다.",
    "context": "여행자가 상대와 일정의 유연성과 여행 선호를 상의한다.",
    "demands": [
      "일정이 얼마나 유연한지 설명한다",
      "여행 방식이나 장소에 관한 선호를 밝힌다",
      "추천이나 제안에 반응한다."
    ],
    "phrases": [
      "fairly flexible",
      "take our time",
      "recommendations"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "친구와 약속의 시간 및 방식 조율하기"
  },
  "C1·감정·의견": {
    "goal": "계획 확정에 대한 우려를 말하고 필요한 비용·일정 정보와 재논의 시점을 조율한다.",
    "context": "계획 확정을 서두르는 상대와 정보의 필요성을 논의한다.",
    "demands": [
      "즉시 확정하자는 상대",
      "비용과 일정 정보 부족",
      "내일 재논의",
      "우려와 필요한 정보를 밝히고 재논의에 동의한다."
    ],
    "phrases": [
      "I see the appeal",
      "costs and the timeline",
      "hearing me out"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "온라인 주장의 신뢰성을 함께 확인하기"
  },
  "C1·쇼핑": {
    "goal": "손상된 배송에 대한 교환 조건과 추가 비용을 확인하고 해결책을 선택한다.",
    "context": "고객이 손상된 주문의 교환·환불과 배송 조건을 문의한다.",
    "demands": [
      "상품 손상",
      "교체품 배송에 일주일",
      "추가 배송비 없음",
      "대안을 비교할 정보를 묻고 선호하는 해결책을 말한다."
    ],
    "phrases": [
      "a replacement or a refund",
      "additional delivery charge",
      "I'd prefer a replacement"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "일정 제안에서 가능한 시간과 조건 확인하기"
  },
  "C1·전화·약속": {
    "goal": "전화로 예약 변경을 요청하고 세 시 이후의 가능 시간과 확인서 발송을 확인한다.",
    "context": "전화로 예약을 변경하고 새 시간과 확인서 발송을 요청한다.",
    "demands": [
      "다음 주 목요일 오후 가능",
      "세 시 이후 요청",
      "세 시 반 제안",
      "가능 시간의 조건을 제시하고 확인을 요청한다."
    ],
    "phrases": [
      "reschedule my appointment",
      "an opening after three",
      "send me a confirmation"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "배송 또는 수리 일정을 바꾸고 확인하기"
  },
  "C1·병원·약국": {
    "goal": "지난 진료 이후 달라진 증상과 피로의 조건을 말하고 다음 단계를 확인한다.",
    "context": "지난 진료 후 증상의 변화와 다음 단계를 의료진과 논의한다.",
    "demands": [
      "통증은 줄었지만 피곤함",
      "바쁜 하루 뒤 악화되는 듯함",
      "향후 관찰·재진 논의",
      "증상 변화를 설명하고 다음 절차를 묻는다."
    ],
    "phrases": [
      "symptoms changed",
      "pain has eased",
      "go over the next steps"
    ],
    "support": "필요할 때 천천히 다시 듣고, 상대의 영어·뜻과 답변 예시를 확인할 수 있어요.",
    "transfer": "고장 문제의 변화를 설명하고 수리 단계를 확인하기"
  }
};
function taskFrameworkFor(id){
  return Object.prototype.hasOwnProperty.call(TASK_FRAMEWORK, id) ? TASK_FRAMEWORK[id] : null;
}
