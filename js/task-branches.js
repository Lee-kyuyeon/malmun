/* Learner-selected alternatives for task conversations. Choices are not inferred
   from speech or graded; original turns remain the default for each unit. */
const TASK_BRANCHES = {
  'A1·집·생활': {
    light: {label:'전등이 안 돼요', sample:"The light doesn't work.", sampleKo:'전등이 켜지지 않아요.'},
    window: {label:'창문이 안 닫혀요', sample:"The window won't close.", sampleKo:'창문이 닫히지 않아요.', turns:[
      ["Which window won't close?",'어느 창문이 닫히지 않나요?', 'The bedroom window.','침실 창문이에요.'],
      ['I can take a look now. Is that okay?','지금 살펴볼 수 있어요. 괜찮나요?', 'Yes, thank you.','네, 고마워요.']
    ]}
  },
  'A1·취미·여가': {
    listen: {label:'음악을 들어요', sample:'Yes, I do.', sampleKo:'네, 좋아해요.'},
    sing: {label:'노래하는 걸 좋아해요', sample:'Yes, I like singing.', sampleKo:'네, 노래하는 걸 좋아해요.', turns:[
      ['What kind of music do you sing?','어떤 노래를 부르나요?', 'I sing pop songs.','팝송을 불러요.'],
      ['Do you sing with friends?','친구들과 함께 노래하나요?', 'Yes, sometimes.','네, 가끔요.']
    ]}
  },
  'A2·스몰토크': {
    today: {label:'오늘 만날 수 있어요', sample:'Sounds good!', sampleKo:'좋아!'},
    tomorrow: {label:'오늘은 어렵고 내일 돼요', sample:"I'd love to, but I can't today.", sampleKo:'좋지만 오늘은 어려워.', turns:[
      ['No worries. Are you free tomorrow?','괜찮아. 내일은 시간 돼?', 'Yes, tomorrow works.','응, 내일은 괜찮아.'],
      ['How about six after work?','퇴근 후 여섯 시는 어때?', 'Six works for me.','여섯 시 괜찮아.']
    ]}
  },
  'A2·전화·약속': {
    later: {label:'더 늦게 만나고 싶어요', sample:'Could we meet a little later?', sampleKo:'조금 늦게 만날 수 있을까?'},
    earlier: {label:'더 일찍 만나고 싶어요', sample:'Could we meet a little earlier?', sampleKo:'조금 일찍 만날 수 있을까?', turns:[
      ['Sure. Would two work?','물론이지. 두 시는 괜찮아?', 'Two works for me.','두 시 괜찮아.'],
      ['Great. Same place?','좋아. 같은 장소에서?', 'Yes, see you there at two.','응, 거기서 두 시에 보자.']
    ]}
  },
  'B1·직장·면접': {
    tomorrow: {label:'내일 가능해요', sample:'Yes. What time works for you?', sampleKo:'네. 몇 시가 괜찮으세요?'},
    anotherDay: {label:'내일 어려워 다른 날을 제안해요', sample:"I'm not free tomorrow. Could we meet the day after tomorrow?", sampleKo:'내일은 시간이 없어요. 모레 만날 수 있을까요?', turns:[
      ['The day after tomorrow works. How about ten in the morning?','모레 괜찮아요. 오전 열 시는 어떠세요?', 'Ten works for me.','열 시 괜찮아요.'],
      ["Great. I'll send an invitation.",'좋아요. 초대장을 보낼게요.', 'Thanks. See you then.','고마워요. 그때 뵐게요.']
    ]}
  },
  'B1·취미·여가': {
    photography: {label:'사진을 찍어요', sample:"I've been getting into photography.", sampleKo:'요즘 사진에 관심이 생겼어.'},
    cooking: {label:'요리를 해요', sample:"I've been trying new recipes lately.", sampleKo:'요즘 새로운 요리법을 시도하고 있어.', turns:[
      ['That sounds fun. What do you like to cook?','재미있겠다. 어떤 요리를 좋아해?', 'I enjoy making pasta.','파스타 만드는 걸 좋아해.'],
      ['Would you like to try a new recipe together?','같이 새로운 요리법을 시도해 볼래?', 'Sure, that sounds fun.','좋아, 재미있겠다.']
    ]}
  },
  'B2·직장·면접': {
    moreTime: {label:'시간이 더 필요해요', sample:"It's going well, but we may need more time.", sampleKo:'잘 진행되지만 시간이 더 필요할 수 있어요.'},
    smallerScope: {label:'기능 범위를 줄이자고 제안해요', sample:'We might need to narrow the scope to meet the deadline.', sampleKo:'기한을 맞추려면 범위를 줄여야 할 수도 있어요.', turns:[
      ['Which part could we move to a later release?','어떤 부분을 다음 출시로 미룰 수 있을까요?', 'The reporting feature could follow next week.','보고 기능은 다음 주에 추가할 수 있어요.'],
      ["Would that keep Friday's launch on schedule?",'그렇게 하면 금요일 출시는 예정대로 가능한가요?', 'Yes, provided the core features pass testing.','네, 핵심 기능이 테스트를 통과한다면요.']
    ]}
  },
  'B2·여행': {
    missedConnection: {label:'연결편을 놓칠까 걱정돼요', sample:"I'm worried I'll miss my connection.", sampleKo:'연결편을 놓칠까 걱정돼요.'},
    checkConnection: {label:'연결편 상황을 확인해요', sample:'Could you check my connecting flight?', sampleKo:'제 연결편을 확인해 주시겠어요?', turns:[
      ['Of course. Where are you connecting?','물론이죠. 어디에서 환승하시나요?', "I'm connecting in Chicago.",'시카고에서 환승해요.'],
      ['Your connection is delayed too. You may still make it.','연결편도 지연됐어요. 아직 탑승할 수 있을지도 몰라요.', "That's good to know. Which gate should I go to?",'알려 주셔서 다행이에요. 어느 탑승구로 가야 하나요?']
    ]}
  },
  'C1·학교·공부': {
    broad: {label:'주제가 너무 넓어요', sample:"It's interesting, but the scope feels too broad.", sampleKo:'흥미롭지만 범위가 너무 넓은 것 같아요.'},
    narrow: {label:'주제가 너무 좁아요', sample:'The topic may be too narrow to address the question.', sampleKo:'그 질문을 다루기에는 주제가 너무 좁을 수 있어요.', turns:[
      ['How could you broaden it without losing focus?','초점을 잃지 않으면서 어떻게 범위를 넓힐 수 있을까요?', 'I could compare two related groups rather than just one.','한 집단만 보지 않고 관련된 두 집단을 비교할 수 있어요.'],
      ['That could work. What would you need next?','좋을 것 같아요. 다음으로 무엇이 필요할까요?', "I'd appreciate recommendations for relevant sources.",'관련 자료를 추천해 주시면 감사하겠습니다.']
    ]}
  },
  'C1·여행': {
    flexible: {label:'일정을 유연하게 바꿀 수 있어요', sample:"It's fairly flexible. We're open to suggestions.", sampleKo:'꽤 유연해요. 추천해 주시면 좋겠어요.'},
    limited: {label:'한나절만 여유가 있어요', sample:'Most of our schedule is booked, but we have one free afternoon.', sampleKo:'대부분 일정이 정해져 있지만 오후 한 번은 비어 있어요.', turns:[
      ['Would you like to spend it exploring a neighborhood?','그 시간에 동네를 둘러보는 건 어떠세요?', 'Yes, somewhere walkable would be ideal.','네, 걸어서 다닐 수 있는 곳이면 좋겠어요.'],
      ['I can suggest a few options near your hotel.','호텔 근처의 장소를 몇 군데 추천해 드릴게요.', 'That would be great. Thank you.','그러면 좋겠어요. 고맙습니다.']
    ]}
  }
};
for (const [id, branches] of Object.entries(TASK_BRANCHES)) {
  const lesson = conversationFor(id);
  if (lesson && !lesson.branches) { lesson.branches = branches; lesson.branchOptional = true; }
}
