/* 단원과 같은 목적을 연습하는 독립된 짧은 해외 생활 장면.
   이어지는 단원은 다른 인물과 상황으로 시작한다. */
"use strict";
const IMMERSIVE_UNIT_INTROS = [
  {
    id:"unit-b2-home-leak",lvl:"B2",t:"집 수리 방문 시간 확인",
    cast:{maintenance:{name:"관리 직원",v:"am_puck"}},
    scenes:[{
      place:"아파트",ctx:"한 아파트의 관리 직원과 수리 방문을 조율해요. 이어지는 단원은 다른 집의 상황이에요.",
      lines:[{who:"maintenance",en:"Hi, this is maintenance. We can check the leak tomorrow afternoon. Will you be home?",ko:"안녕하세요, 관리실입니다. 내일 오후에 누수를 확인할 수 있어요. 집에 계실까요?"}],
      q:"관리 직원은 무엇을 확인하고 있나요?",keys:["leak","tomorrow afternoon"],
      opts:[["내일 오후에 집에 있는지",true],["오늘 수리를 마쳤는지","직원은 내일 오후에 집에 있을지 물었어요."]],
      tip:"Will you be home?은 집에 있을지 묻는 말이에요."
    }],
    replies:[{goal:"내일 오후에 집에 있을 수 있는지 답해요.",answer:"Yes, I'll be home.",answerKo:"네, 집에 있을게요."}]
  },
  {
    id:"unit-b2-travel-connection",lvl:"B2",t:"연결편 문의할 곳 찾기",
    cast:{agent:{name:"공항 직원",v:"af_sarah"}},
    scenes:[{
      place:"공항",ctx:"한 공항에서 연결편을 문의하는 상황이에요. 이어지는 단원은 다른 항공편 상황이에요.",
      lines:[{who:"agent",en:"Your first flight is delayed. Please check with the transfer desk about your next flight.",ko:"첫 항공편이 지연됐어요. 다음 항공편에 대해서는 환승 데스크에 확인해 주세요."}],
      q:"다음 항공편에 대해 어디에 확인해야 하나요?",keys:["delayed","transfer desk"],
      opts:[["환승 데스크",true],["수하물 찾는 곳","직원은 환승 데스크에 확인하라고 했어요."]],
      tip:"transfer desk는 환승과 연결편을 문의하는 곳이에요."
    }],
    replies:[{goal:"직원에게 환승 데스크의 위치를 물어요.",answer:"Where is the transfer desk?",answerKo:"환승 데스크는 어디에 있나요?"}]
  }
];
