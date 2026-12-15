/* Reviewed, short learner responses for the existing 해외살이 scenes.
   For announcements or overheard speech, the goal explicitly introduces an
   imagined follow-up; it must not be presented as part of the original audio.
   An example is a scaffold, not the only correct response or a proficiency test. */
"use strict";
const IMMERSIVE_ABROAD_REPLIES = {
  arrive: [
    {goal:"수업이 시작되기 전 무엇을 할지 심사관에게 말해요.", answer:"I'll get settled before classes start.", answerKo:"수업이 시작되기 전에 정착할 거예요."},
    {goal:"직원에게 짐 찾는 곳을 다시 확인한다고 가정해요.", answer:"Is carousel sixteen past the restrooms?", answerKo:"16번 수하물 벨트는 화장실을 지나서 있나요?"},
    {goal:"필요한 물건을 산 뒤 영수증을 보관하겠다고 말해요.", answer:"I'll keep the receipts, thanks.", answerKo:"영수증을 보관할게요. 감사합니다."},
    {goal:"기사에게 일반 도로로 가자고 말해요.", answer:"Let's take the surface streets.", answerKo:"일반 도로로 가요."},
    {goal:"숙소에 들어간 뒤 호스트에게 문자하겠다고 답해요.", answer:"I'll text you once I'm inside.", answerKo:"들어가면 문자할게요."}
  ],
  cafe: [
    {goal:"원하는 음료 온도와 고를 수 있는 우유를 말해요.", answer:"Iced with almond milk, please.", answerKo:"아이스로, 아몬드 우유로 해 주세요."},
    {goal:"원하는 음료 크기를 골라 말해요.", answer:"I'll take a large, please.", answerKo:"라지로 할게요."},
    {goal:"앱이 있다고 가정하고 지금 적립하겠다고 말해요.", answer:"I'll scan my app now.", answerKo:"지금 앱을 찍을게요."},
    {goal:"일반 음료가 자기 것 같다고 말해요.", answer:"I think that's mine. It's regular.", answerKo:"제 것 같아요. 일반 음료예요."}
  ],
  neighbor: [
    {goal:"이웃에게 관리인에게 문자하겠다고 말해요.", answer:"I'll text the manager, thanks.", answerKo:"관리인에게 문자할게. 고마워."},
    {goal:"초대받은 모임에 갈 수 있는지 답해요.", answer:"I'll come by after eight.", answerKo:"여덟 시 넘어서 갈게."},
    {goal:"이웃에게 얼음을 가져갈 수 있다고 말해요.", answer:"I can bring some ice.", answerKo:"내가 얼음을 가져갈 수 있어."},
    {goal:"이웃에게 재활용은 다음 주까지 보관하겠다고 말해요.", answer:"I'll keep it until next week.", answerKo:"다음 주까지 보관할게."}
  ],
  pharmacy: [
    {goal:"다른 복용 약이 없다고 가정하고 약사에게 답해요.", answer:"I don't take any other medication.", answerKo:"다른 약은 복용하지 않아요."},
    {goal:"약사에게 음식과 함께 먹는지 다시 확인해요.", answer:"Should I take it with food?", answerKo:"음식과 함께 먹어야 하나요?"},
    {goal:"한 상자를 사기로 정하고 직원에게 말해요.", answer:"I'll take one box, thanks.", answerKo:"한 상자로 할게요. 감사합니다."},
    {goal:"직원에게 영수증을 보관하겠다고 말해요.", answer:"I'll keep the receipt, thanks.", answerKo:"영수증을 보관할게요. 감사합니다."}
  ],
  transit: [
    {goal:"방송을 들은 뒤 다른 승객에게 정차 여부를 확인한다고 가정해요.", answer:"Does this train skip Symphony?", answerKo:"이 열차는 심포니역에 서지 않나요?"},
    {goal:"옆 여행객에게 1번 승강장이 반대편이라고 답해요.", answer:"Yes, it's on the other side.", answerKo:"네, 반대편에 있어요."},
    {goal:"기사에게 완행 버스를 기다리겠다고 말해요.", answer:"I'll wait for the local.", answerKo:"완행을 기다릴게요."},
    {goal:"표지판이 보이면 줄을 당기겠다고 기사에게 말해요.", answer:"I'll pull the cord there.", answerKo:"거기서 줄을 당길게요."}
  ],
  firstday: [
    {goal:"바뀐 회의 시간과 층을 다시 확인해요.", answer:"Eleven thirty, fifth floor, right?", answerKo:"11시 반, 5층이 맞죠?"},
    {goal:"출입을 도와줄 동료에게 문자할 시간을 말해요.", answer:"I'll text you at eight forty-five.", answerKo:"8시 45분에 문자할게요."},
    {goal:"인사팀에 오늘 계좌 정보를 보내겠다고 말해요.", answer:"I'll send HR my bank details today.", answerKo:"오늘 인사팀에 계좌 정보를 보낼게요."},
    {goal:"동료에게 점심 약속 시간과 장소를 확인해요.", answer:"One o'clock, second-floor elevators, got it.", answerKo:"1시, 2층 엘리베이터 앞이군요. 알겠어요."},
    {goal:"자신은 초안 담당이 아니라는 설명에 답해요.", answer:"Got it, thanks for clarifying.", answerKo:"알겠습니다. 분명히 알려 주셔서 감사해요."}
  ],
  "beginner-a1": [
    {goal:"원하는 음료 온도를 말해요.", answer:"Iced, please.", answerKo:"아이스로 주세요."},
    {goal:"음료를 가져가겠다고 말해요.", answer:"To go, please.", answerKo:"포장해 주세요."},
    {goal:"어디에서 왔는지 말해요.", answer:"I'm from Korea.", answerKo:"한국에서 왔어요."}
  ],
  "beginner-a2": [
    {goal:"주말이 어땠는지 친구에게 말해요.", answer:"It was great, thanks.", answerKo:"정말 좋았어, 고마워."},
    {goal:"걸어서 갈 수 있는지 친구에게 답해요.", answer:"Yes, it's a short walk.", answerKo:"응, 걸어서 가까워."},
    {goal:"손님 입장에서 직원에게 카드 결제를 묻는다고 가정해요.", answer:"Can I pay by card?", answerKo:"카드로 계산해도 되나요?"}
  ],
  "advanced-c1": [
    {goal:"반론을 제기하려는 동료에게 의견을 물어요.", answer:"Of course, what's your concern?", answerKo:"물론이죠. 어떤 점이 걱정되세요?"},
    {goal:"빠듯한 일정에 대한 우려를 듣고 대안을 제안해요.", answer:"Let's discuss a more realistic deadline.", answerKo:"좀 더 현실적인 마감일을 논의해 봅시다."},
    {goal:"확정 전에 다른 사람의 의견을 듣자고 제안해요.", answer:"Let's hear everyone's thoughts first.", answerKo:"먼저 모두의 생각을 들어 봅시다."}
  ]
};

/* 선택한 대본만 재생한다. 답변 문자열을 해석해 선택하지 않는다.
   original은 기존 장면을 그대로 사용하고 other는 명시된 장면만 교체한다.
   새 대사는 녹음 음원이 없으면 브라우저 기기 음성으로 재생한다. */
const IMMERSIVE_ABROAD_BRANCHES = {
  cafe: {
    choices: [
      {id:"original", label:"아이스 아몬드 주문으로 계속"},
      {id:"other", label:"다른 주문 상황으로 계속"}
    ],
    replacements: {
      other: {
        1: {
          scene:{place:"카페 카운터",ctx:"다른 주문 상황이에요. 음료 크기를 고릅니다.",lines:[{who:"jamie",en:"What size would you like?",ko:"어떤 크기로 드릴까요?"}],q:"직원이 무엇을 물었나요?",keys:["size"],opts:[["원하는 음료 크기",true],["결제할 카드 종류","결제 방법이 아니라 크기를 묻고 있어요."]],tip:"What size would you like?는 원하는 크기를 묻는 말이에요."},
          reply:{goal:"원하는 음료 크기를 말해요.",answer:"A medium, please.",answerKo:"미디엄으로 주세요."}
        },
        3: {
          scene:{place:"픽업대",ctx:"다른 주문 상황이에요. 주문한 음료를 받습니다.",lines:[{who:"barista",en:"Your drink is ready.",ko:"주문하신 음료가 준비됐어요."}],q:"직원이 무슨 말을 했나요?",keys:["drink","ready"],opts:[["주문한 음료가 준비됐어요",true],["주문을 다시 해야 해요","주문한 음료가 준비됐다는 말이에요."]],tip:"Your drink is ready는 주문한 음료가 준비됐다는 뜻이에요."},
          reply:{goal:"음료를 받으며 감사 인사를 해요.",answer:"Thank you!",answerKo:"감사합니다!"}
        }
      }
    }
  }
};
