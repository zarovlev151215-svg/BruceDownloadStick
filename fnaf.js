var D=require("display"),K=require("keyboard"),A=require("audio");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(40,220,70),CYN=D.color(0,215,255);
var GLD=D.color(255,205,0),RED=D.color(230,30,30),PRP=D.color(185,45,230),GRY=D.color(75,80,90);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var pwr=100,hour=0,tick=0;
var lDoor=false,rDoor=false,light=0; // light: 0=off, 1=left, 2=right
var monL=0,monR=0; // 0=far, 1=hall, 2=at door!

D.fill(BLK);D.drawRect(6,6,228,123,RED);D.setTextSize(2);
D.setTextColor(RED);drB("NIGHT SHIFT 5",42,30);
D.setTextSize(1);D.setTextColor(WHT);drB("Survive until 6 AM!",62,62);
D.setTextColor(GLD);drB("TOP:LeftDoor | BOT:RightDoor | M5:Light",6,94);
delay(1800);

while(true){
  tick++;
  // Расход энергии
  var drain=0.06+(lDoor?0.12:0)+(rDoor?0.12:0)+(light>0?0.08:0);
  pwr-=drain;

  // Смена часа каждые 180 тиков (~9 сек)
  if(tick%180===0){
    hour++;
    A.tone(520,60);
    if(hour>=6){
      D.fill(BLK);D.setTextSize(3);D.setTextColor(GLD);drB("6:00 AM",58,44);
      D.setTextSize(1);D.setTextColor(GRN);drB("YOU SURVIVED THE NIGHT!",48,84);
      A.tone(660,120);delay(120);A.tone(880,250);delay(2000);break;
    }
  }

  // ИИ монстров
  if(tick%45===0){
    if(Math.random()<0.45+hour*0.06){
      if(monL<2)monL++;
      else if(!lDoor){pwr=-1;} // Скример!
      else{monL=0;A.tone(200,40);} // Стук в закрытую дверь
    }
    if(Math.random()<0.45+hour*0.06){
      if(monR<2)monR++;
      else if(!rDoor){pwr=-1;}
      else{monR=0;A.tone(200,40);}
    }
  }

  if(pwr<=0){
    D.fill(RED);D.setTextSize(3);D.setTextColor(BLK);drB("GOT YOU!",48,48);
    A.tone(110,400);delay(1600);break;
  }

  // Отрисовка офиса
  D.fill(BLK);D.drawRect(2,2,236,131,GRY);D.setTextSize(1);
  D.setTextColor(WHT);drB((hour===0?"12":hour)+":00 AM",10,6);
  D.setTextColor(pwr>25?GRN:RED);drB("POWER: "+Math.ceil(pwr)+"%",150,6);

  // Левая дверь
  D.drawRect(14,24,74,84,lDoor?RED:GRY);
  if(lDoor){D.drawFillRect(16,26,70,80,RED);D.setTextColor(WHT);drB("CLOSED",30,60);}
  else if(light===1){
    D.drawFillRect(16,26,70,80,GLD);D.setTextColor(BLK);
    drB(monL===2?"MONSTER!":(monL===1?"SHADOW":"CLEAR"),22,60);
  }else{D.setTextColor(GRY);drB("DARK",38,60);}

  // Центр (монитор)
  D.drawRect(94,34,52,64,CYN);
  D.setTextColor(CYN);drB("OFFICE",102,46);
  drB("CAM OK",102,64);

  // Правая дверь
  D.drawRect(152,24,74,84,rDoor?RED:GRY);
  if(rDoor){D.drawFillRect(154,26,70,80,RED);D.setTextColor(WHT);drB("CLOSED",168,60);}
  else if(light===2){
    D.drawFillRect(154,26,70,80,GLD);D.setTextColor(BLK);
    drB(monR===2?"MONSTER!":(monR===1?"SHADOW":"CLEAR"),160,60);
  }else{D.setTextColor(GRY);drB("DARK",176,60);}

  D.setTextColor(WHT);drB("TOP:L-Door | BOT:R-Door | M5:Light",10,118);

  if(K.getPrevPress()){lDoor=!lDoor;light=0;A.tone(280,25);wRel();}
  if(K.getNextPress()){rDoor=!rDoor;light=0;A.tone(280,25);wRel();}
  if(K.getSelPress()){light=(light+1)%3;A.tone(480,15);wRel();}
  if(K.getEscPress()){wRel();break;}

  delay(50);
}
