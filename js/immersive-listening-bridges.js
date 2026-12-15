/* 장면 원문을 대체하지 않는 짧은 듣기 발판. 각 문장은 기존 대사의
   일부 의미만 요약하며, 원문보다 쉬운 표현으로 다시 들을 수 있다. */
"use strict";
const IMMERSIVE_LISTENING_BRIDGES = {
  arrive: [
    {en:"Your classes start in March. You can't work off campus before then.",ko:"수업은 3월에 시작해요. 그전에는 학교 밖에서 일할 수 없어요."},
    {en:"The bags from Seoul are at carousel sixteen. It's past the restrooms.",ko:"서울에서 온 짐은 16번 수하물 벨트로 나와요. 화장실을 지나서 있어요."},
    {en:"Your bag didn't leave Incheon. It will probably arrive tomorrow.",ko:"가방은 인천에서 출발하지 못했어요. 아마 내일 도착할 거예요."},
    {en:"The freeway is very busy. We can take the surface streets.",ko:"고속도로가 매우 막혀 있어요. 일반 도로로 갈 수 있어요."},
    {en:"Reverse the last four digits of your phone number. Your unit is 3B.",ko:"전화번호 끝 네 자리를 거꾸로 누르세요. 숙소 호수는 3B예요."}
  ],
  cafe: [
    {en:"We ran out of oat milk. Would you like your latte hot or iced?",ko:"오트 우유가 다 떨어졌어요. 라떼는 따뜻하게 드릴까요, 아이스로 드릴까요?"},
    {en:"The medium and large iced drinks have about the same amount of coffee. Which size would you like?",ko:"아이스 음료는 미디엄과 라지의 커피 양이 거의 같아요. 어떤 크기로 드릴까요?"},
    {en:"If you have our app, scan it before you pay. Today you get double stars.",ko:"저희 앱이 있으면 계산하기 전에 찍어 주세요. 오늘은 별이 두 배로 적립돼요."},
    {en:"The large iced almond latte is regular, not decaf.",ko:"라지 아이스 아몬드 라떼는 디카페인이 아니라 일반이에요."}
  ]
};
