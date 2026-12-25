var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),RED=D.color(225,25,25),GRN=D.color(35,215,65);
var CYN=D.color(0,215,255),GLD=D.color(255,210,0),ORG=D.color(255,115,10),PRP=D.color(185,45,230);
var SKY=D.color(12,24,48),DGR=D.color(30,35,45);

var SAVE_FB="/fb2_save.txt";
function at(a,i){return a[i];}
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

function pTbl(s){
  var r=s.split("|"),o=new Array(r.length);
  for(var i=0;i<r.length;i++){
    var c=at(r,i).split(",");
    for(var j=0;j<c.length;j++){var v=at(c,j);if(v!==""&&!isNaN(Number(v)))c[j]=Number(v);}
    o[i]=c;
  }
  return o;
}

// Дроны: [Название, Скорость_заряда_щита, Бонус_монет, Цвет, Цена]
var BIRDS=pTbl(
  "SPARROW-01,10,1,"+GLD+",0|" +
  "NEON FALCON,14,1,"+CYN+",200|" +
  "STEALTH OWL,18,2,"+PRP+",550|" +
  "CYBER HAWK,22,2,"+GRN+",1200|" +
  "SOLAR EAGLE,28,3,"+ORG+",2500|" +
  "PHOENIX X,35,4,"+RED+",5000"
);

// 4 мира: [Название, Цвет_неба, Цвет_башен]
var WORLDS=[
  ["NEON CITY",D.color(12,24,48),GRN],
  ["MARS CANYON",D.color(45,14,10),ORG],
  ["VOID SECTOR",D.color(15,10,30),PRP],
  ["SOLAR CORE",D.color(40,25,5),GLD]
];
// sv: 0=COINS, 1=CUR_BIRD(0..5), 2=OWNED_MASK, 3=BEST_SCORE, 4=WORLD(0..3), 5=MAGNET_LV(0..5)
var DEF_FB="50,0,1,0,0,0";
var sv=new Array(6);

function gS(i){return at(sv,i);}
function sS(i,v){sv[i]=v;}
function aS(i,d){sv[i]=at(sv,i)+d;}
function hasBird(i){return(gS(2)&(1<<i))!==0;}

function rstFB(){
  var p=DEF_FB.split(",");
  for(var i=0;i<6;i++)sv[i]=parseInt(at(p,i),10);
}
rstFB();

function wrFB(){
  var f=(typeof S!=="undefined"&&S.write)?S:(typeof fs!=="undefined"?fs:null);
  if(!f)return;
  try{if(f.remove)f.remove(SAVE_FB);f.write(SAVE_FB,sv.join(","));}catch(e){}
}

function ldFB(){
  var f=(typeof S!=="undefined"&&S.read)?S:(typeof fs!=="undefined"?fs:null);
  var t="";
  if(f){try{t=f.read(SAVE_FB);}catch(e){}}
  if(t&&t.length>4){
    var p=t.split(",");
    for(var i=0;i<Math.min(6,p.length);i++){
      var v=parseInt(at(p,i),10);
      if(!isNaN(v))sv[i]=v;
    }
  }else wrFB();
}
function drBird(x,y,col,flap,shield){
  if(shield)D.drawCircle(x+8,y+6,13,CYN);
  D.drawFillCircle(x+8,y+6,7,col);
  D.drawFillRect(x+13,y+4,5,4,ORG); // Клюв
  D.drawFillRect(x+10,y+3,2,2,BLK); // Глаз
  // Крыло
  var wy=flap?(y+7):(y+2);
  D.drawFillRect(x+2,wy,7,4,WHT);
}

function drFB2Banner(t){
  D.drawFillRect(6,4,228,30,BLK);
  D.drawRect(6,4,228,30,(t%4<2)?GLD:CYN);
  D.setTextSize(2);
  D.setTextColor((t%6<3)?GLD:WHT);drB("FLAPPY CYBER",18,7);
  D.setTextColor((t%4<2)?CYN:ORG);drB("II",196,7);
  D.setTextSize(1);D.setTextColor(GRN);drB("LASER TOWERS EDITION",56,24);
}

// 1. 5-секундная анимация полёта и разрушения лазера щитом
function introFB2(){
  var by=72,px=220,broken=false;
  for(var t=0;t<50;t++){
    D.fill(SKY);
    drFB2Banner(t);

    by=72+Math.floor(Math.sin(t*0.35)*14);
    px-=5;
    if(px<-20){px=230;broken=false;}

    // Лазерная башня
    if(!broken){
      D.drawFillRect(px,36,16,32,GRN);
      D.drawFillRect(px,94,16,41,GRN);
      D.drawFillRect(px+6,68,4,26,RED); // Лазерный луч посередине
    }else{
      D.drawFillRect(px,36,16,28,GRN);
      D.drawFillRect(px,98,16,37,GRN);
    }

    var shOn=(t>=20&&t<=38);
    if(shOn&&Math.abs(px-54)<12&&!broken){
      broken=true;A.tone(820,80);
    }
    if(t%5===0)A.tone(420,20);
    drBird(46,by,GLD,t%4<2,shOn);
    delay(100);
  }
}

// 2. 5-секундная загрузка FLAPPY CYBER II
function loadFB2(){
  var msgs=["CHARGING JET WINGS...","CALIBRATING SHIELD...","LOADING 6 CYBER BIRDS...","READY TO FLY!"];
  for(var i=0;i<=50;i++){
    var pct=Math.floor((i/50)*100),p=(i%6<3)?1:0;
    D.fill(BLK);
    drFB2Banner(i);

    D.drawCircle(120,67,22+p,GLD);
    drBird(111,61-p,CYN,i%4<2,true);

    D.drawFillRect(14,99,212,30,BLK);D.drawRect(14,99,212,30,GLD);
    D.setTextSize(1);D.setTextColor(WHT);drB(at(msgs,Math.min(3,Math.floor(i/13))),22,103);
    D.setTextColor(GLD);drB(pct+"%",192,103);
    D.drawRect(21,115,198,9,WHT);D.drawFillRect(22,116,196,7,RED);
    D.drawFillRect(22,116,Math.floor((pct/100)*196),7,GRN);

    if(i===0)A.tone(260,60);if(i===25)A.tone(380,60);
    if(i===50){A.tone(560,80);delay(90);A.tone(780,150);}
    delay(100);
  }
}

// 3. Предыстория Flappy Cyber II
function loreFB2(){
  D.fill(BLK);D.drawRect(4,4,232,127,GLD);D.setTextSize(1);
  var lns=[
    [GLD,"NEO-TOKYO SKYLINE - 2112.",14],
    [WHT,"AI defense grids locked the",30],
    [WHT,"upper atmosphere with lasers.",42],
    [CYN,"Pilot your cyber-bird through",58],
    [CYN,"the moving laser towers,",70],
    [ORG,"collect gold energy orbs &",86],
    [GRN,"smash barriers with Shield!",98]
  ];
  wRel();
  for(var i=0;i<lns.length;i++){
    var l=at(lns,i);D.setTextColor(at(l,0));drB(at(l,1),14,at(l,2));
    A.tone(310+i*30,25);
    for(var w=0;w<12;w++){
      if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){
        for(var j=i+1;j<lns.length;j++){var l2=at(lns,j);D.setTextColor(at(l2,0));drB(at(l2,1),14,at(l2,2));}
        i=lns.length;wRel();break;
      }
      delay(35);
    }
  }
  D.setTextColor(GRN);drB("Press M5 to Take Off...",48,116);
  while(true){if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){A.tone(640,80);wRel();return;}delay(30);}
}
function birdShop(){
  var c=0,rd=true;
  while(true){
    if(rd){
      D.fill(BLK);D.setTextSize(1);
      D.setTextColor(GLD);drB("CYBER AVIARY",8,6);
      D.setTextColor(CYN);drB("COINS:"+gS(0),155,6);
      D.drawLine(4,16,236,16,GLD);

      if(c<6){
        var b=at(BIRDS,c),ow=hasBird(c),eq=(gS(1)===c);
        D.drawRect(8,22,224,72,eq?GRN:(ow?CYN:GLD));
        D.setTextSize(2);D.setTextColor(at(b,3));drB(at(b,0),14,27);
        D.setTextSize(1);D.setTextColor(WHT);
        drB("SHIELD REGEN: +"+at(b,1)+"  |  COINS x"+at(b,2),14,50);
        drBird(192,52,at(b,3),true,true);
        D.setTextColor(eq?GRN:(ow?CYN:GLD));
        drB(eq?"[ EQUIPPED ]":(ow?"[ OWNED - M5 FLY ]":"PRICE: "+at(b,4)+" C"),14,72);
      }else{
        var mCost=(gS(5)+1)*200;
        D.drawRect(8,22,224,72,CYN);D.setTextSize(2);D.setTextColor(CYN);drB("COIN MAGNET",14,27);
        D.setTextSize(1);D.setTextColor(WHT);drB("LEVEL: "+gS(5)+"/5 (PULL RANGE +"+(gS(5)*8)+"px)",14,50);
        D.setTextColor(GLD);drB(gS(5)>=5?"MAX MAGNET LEVEL!":"UPGRADE: "+mCost+" C",14,72);
      }
      D.setTextColor(WHT);drB("BOT:Next | M5:Buy/Fly | PWR:Exit",16,116);
      rd=false;
    }
    if(K.getNextPress()){c=(c+1)%7;A.tone(320,20);rd=true;wRel();}
    if(K.getPrevPress()||K.getEscPress()){A.tone(250,40);wRel();return;}
    if(K.getSelPress()){
      wRel();
      if(c<6){
        var bd=at(BIRDS,c);
        if(hasBird(c)){sS(1,c);wrFB();A.tone(620,80);rd=true;}
        else if(gS(0)>=at(bd,4)){aS(0,-at(bd,4));sS(2,gS(2)|(1<<c));sS(1,c);wrFB();A.tone(760,120);rd=true;}
        else A.tone(110,90);
      }else if(gS(5)<5){
        var mc=(gS(5)+1)*200;
        if(gS(0)>=mc){aS(0,-mc);aS(5,1);wrFB();A.tone(700,110);rd=true;}else A.tone(110,90);
      }
    }
    delay(30);
  }
}

function fb2Menu(){
  var c=0,rd=true;
  while(true){
    var wCur=at(WORLDS,gS(4)),bCur=at(BIRDS,gS(1));
    var it=[
      "START FLIGHT (BEST:"+gS(3)+")",
      "WORLD: "+at(wCur,0),
      "CYBER AVIARY & MAGNET",
      "RESET SAVE DATA",
      "EXIT TO BRUCE"
    ];
    if(rd){
      D.fill(BLK);D.drawRect(2,2,236,131,GLD);D.setTextSize(1);
      D.setTextColor(GLD);drB("C:"+gS(0),8,6);
      D.setTextColor(CYN);drB("BEST:"+gS(3),68,6);
      D.setTextColor(at(bCur,3));drB(at(bCur,0),142,6);
      D.drawLine(4,16,236,16,GLD);

      for(var i=0;i<5;i++){
        var y=22+i*21,col=(i===4)?RED:GLD;
        if(i===c){D.drawFillRect(12,y,216,18,col);D.setTextColor(BLK);drB("> "+at(it,i),18,y+5);}
        else{D.setTextColor(i===4?RED:WHT);drB("  "+at(it,i),18,y+5);}
      }
      rd=false;
    }
    if(K.getNextPress()){c=(c+1)%5;A.tone(300,20);rd=true;wRel();}
    if(K.getPrevPress()){c=(c+4)%5;A.tone(300,20);rd=true;wRel();}
    if(K.getSelPress()){
      A.tone(550,50);wRel();
      if(c===0)return"FLY";
      if(c===1){sS(4,(gS(4)+1)%4);wrFB();rd=true;}
      if(c===2){birdShop();rd=true;}
      if(c===3){rstFB();wrFB();rd=true;}
      if(c===4)return"EXIT";
    }
    delay(30);
  }
}
function fbPause(){
  D.drawFillRect(45,38,150,60,BLK);D.drawRect(45,38,150,60,GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB("FLIGHT PAUSED",80,46);
  D.setTextColor(WHT);drB("M5: Resume | PWR: Quit",54,70);wRel();
  while(true){
    if(K.getSelPress()){wRel();return false;}
    if(K.getPrevPress()||K.getEscPress()){wRel();return true;}
    delay(30);
  }
}

function playFB2(){
  var brd=at(BIRDS,gS(1)),shReg=at(brd,1),cMult=at(brd,2),bCol=at(brd,3);
  var wld=at(WORLDS,gS(4)),bgCol=at(wld,1),pCol=at(wld,2);
  var magRng=16+gS(5)*8;

  var py=64,vy=0,score=0,coins=0,shieldEn=100,shTimer=0,sw=false,tick=0;
  // Башни: [x, gapY, gapH, passed, broken, dirY]
  // Монеты: [x, y]
  var pipes=[],orbs=[];

  function spawnPipe(startX){
    var gapH=Math.max(38,54-Math.floor(score/4));
    var gapY=32+Math.floor(Math.random()*(92-gapH));
    var mv=(score>=8&&Math.random()<0.4)?(Math.random()<0.5?1:-1):0;
    pipes.push([startX,gapY,gapH,false,false,mv]);
    orbs.push([startX+8,gapY+Math.floor(gapH/2)]);
  }
  spawnPipe(190);
  spawnPipe(315);

  while(true){
    var flapBtn=K.getSelPress()||K.getNextPress();
    var shBtn=K.getPrevPress()||K.getEscPress();

    if(K.getNextPress()&&shBtn){if(fbPause())return;}

    // Взмах крыльями
    if(flapBtn&&!sw){
      vy=-5.2;A.tone(460,22);
    }
    sw=flapBtn;

    // Активация щита кнопкой PWR
    if(shBtn&&shieldEn>=100&&shTimer===0){
      shieldEn=0;shTimer=55;A.tone(820,90);
    }
    if(shTimer>0)shTimer--;

    // Физика гравитации
    vy+=0.48;
    if(vy>6.5)vy=6.5;
    py+=vy;
    if(py<20){py=20;vy=0;}

    var spd=3+Math.min(4,Math.floor(score/10));
    tick++;

    D.fill(bgCol);

    // Монеты и магнит
    for(var oi=orbs.length-1;oi>=0;oi--){
      var ob=at(orbs,oi);
      ob[0]-=spd;
      var dx=44-at(ob,0),dy=(py+6)-at(ob,1);
      var d=Math.sqrt(dx*dx+dy*dy);
      if(d<magRng&&d>1){ob[0]+=Math.floor((dx/d)*5);ob[1]+=Math.floor((dy/d)*5);}
      D.drawFillCircle(at(ob,0),at(ob,1),4,GLD);
      if(d<13){
        coins+=cMult;shieldEn=Math.min(100,shieldEn+shReg);
        A.tone(760,25);orbs.splice(oi,1);
      }else if(at(ob,0)<-10)orbs.splice(oi,1);
    }

    // Движение и отрисовка лазерных башен
    for(var pi=pipes.length-1;pi>=0;pi--){
      var p=at(pipes,pi);
      p[0]-=spd;
      if(at(p,5)!==0&&!at(p,4)){
        p[1]+=at(p,5);
        if(at(p,1)<26||at(p,1)+at(p,2)>124)p[5]=-at(p,5);
      }

      var px=at(p,0),gy=at(p,1),gh=at(p,2),brk=at(p,4);
      if(!brk){
        D.drawFillRect(px,19,18,gy-19,pCol);
        D.drawFillRect(px-2,gy-4,22,4,WHT);
        D.drawFillRect(px,gy+gh,18,135-(gy+gh),pCol);
        D.drawFillRect(px-2,gy+gh,22,4,WHT);
      }else{
        D.drawFillRect(px,19,18,Math.max(4,gy-26),pCol);
        D.drawFillRect(px,gy+gh+7,18,Math.max(4,128-(gy+gh)),pCol);
      }

      // Начисление очка за пролёт
      if(!at(p,3)&&px+18<38){
        p[3]=true;score++;shieldEn=Math.min(100,shieldEn+8);
        A.tone(600,20);
      }

      // Проверка столкновения с башней
      if(!brk&&px<52&&px+18>38){
        if(py+2<gy||py+11>gy+gh){
          if(shTimer>0){
            // Пробиваем башню щитом!
            p[4]=true;coins+=5;A.tone(220,70);
          }else{
            py=135; // Падение
          }
        }
      }

      if(px<-25){
        pipes.splice(pi,1);
        spawnPipe(245);
      }
    }

    // Отрисовка кибер-птицы
    drBird(36,Math.floor(py),bCol,vy<0,shTimer>0);

    // Верхний HUD
    D.drawFillRect(0,0,240,18,BLK);D.setTextSize(1);
    D.setTextColor(CYN);drB("SHLD",6,5);
    D.drawRect(36,5,54,7,WHT);D.drawFillRect(37,6,Math.floor((shieldEn/100)*52),5,shieldEn>=100?GLD:CYN);
    D.setTextColor(WHT);drB("SCORE:"+score,104,5);
    D.setTextColor(GLD);drB("+"+coins+"C",186,5);

    // Конец раунда при падении на землю или ударе
    if(py>=123){
      aS(0,coins);
      var newRec=false;
      if(score>gS(3)){sS(3,score);newRec=true;}
      wrFB();
      D.fill(BLK);D.drawRect(10,16,220,102,newRec?GLD:RED);D.setTextSize(2);
      D.setTextColor(newRec?GLD:RED);drB(newRec?"NEW RECORD!":"CRASHED!",42,28);
      D.setTextSize(1);D.setTextColor(WHT);drB("SCORE: "+score+"  |  BEST: "+gS(3),44,62);
      D.setTextColor(GLD);drB("COINS EARNED: +"+coins,54,82);
      A.tone(150,260);delay(2000);return;
    }

    delay(32);
  }
}
var FB_MODS=["fb2_1_data.js","fb2_2_save.js","fb2_3_intro.js","fb2_4_hangar.js","fb2_5_game.js"];
for(var i=0;i<FB_MODS.length;i++){
  require(FB_MODS[i]);
  if(typeof Duktape!=="undefined")Duktape.gc();
}

ldFB();
introFB2();
if(typeof Duktape!=="undefined")Duktape.gc();
loadFB2();
loreFB2();
if(typeof Duktape!=="undefined")Duktape.gc();

while(true){
  var md=fb2Menu();
  if(md==="EXIT"){
    wrFB();D.fill(BLK);D.setTextSize(2);D.setTextColor(GLD);drB("SAVED!",75,45);
    D.setTextSize(1);D.setTextColor(WHT);drB("Exiting to Bruce...",58,75);
    A.tone(300,80);delay(500);break;
  }
  playFB2();
  if(typeof Duktape!=="undefined")Duktape.gc();
}
