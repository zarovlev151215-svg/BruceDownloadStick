var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),RED=D.color(225,25,25),GRN=D.color(35,215,65);
var CYN=D.color(0,215,255),GLD=D.color(255,210,0),ORG=D.color(255,115,10),PRP=D.color(185,45,230);
var SAVE_SD="/sd2_save.txt";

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

// Оружия: [Название, Урон, Скорострельность(пауза), Кол-во пулей, Цвет, Цена]
var GUNS=pTbl(
  "PULSE BLASTER,12,7,1,"+CYN+",0|" +
  "TWIN LASER,11,6,2,"+GRN+",250|" +
  "PLASMA CANNON,26,8,1,"+ORG+",650|" +
  "TRIPLE VULCAN,14,5,3,"+GLD+",1400|" +
  "RAILGUN X,55,10,1,"+PRP+",2800|" +
  "ANNIHILATOR,34,4,3,"+RED+",5500"
);

// Враги: [Имя, HP, Скорость, Очки/Кредиты, Цвет]
var ENM=pTbl(
  "SCOUT DRONE,18,3,15,"+GRN+"|" +
  "VIPER FIGHTER,32,4,25,"+CYN+"|" +
  "HEAVY CRUISER,65,2,45,"+ORG+"|" +
  "STEALTH BOMBER,45,5,40,"+PRP+"|" +
  "DREADNOUGHT BOSS,320,2,250,"+RED
);
// sv: 0=CREDITS, 1=CUR_GUN(0..5), 2=OWNED_MASK, 3=HULL_LV(0..5), 4=ENG_LV(0..5), 5=MISSION(0..49), 6=BEST_WAVE, 7=KILLS
var DEF_SD="100,0,1,0,0,0,0,0";
var sv=new Array(8);

function gS(i){return at(sv,i);}
function sS(i,v){sv[i]=v;}
function aS(i,d){sv[i]=at(sv,i)+d;}
function hasGun(idx){return(gS(2)&(1<<idx))!==0;}

function rstSD(){
  var p=DEF_SD.split(",");
  for(var i=0;i<8;i++)sv[i]=parseInt(at(p,i),10);
}
rstSD();

function wrSD(){
  var f=(typeof S!=="undefined"&&S.write)?S:(typeof fs!=="undefined"?fs:null);
  if(!f)return;
  try{if(f.remove)f.remove(SAVE_SD);f.write(SAVE_SD,sv.join(","));}catch(e){}
}

function ldSD(){
  var f=(typeof S!=="undefined"&&S.read)?S:(typeof fs!=="undefined"?fs:null);
  var t="";
  if(f){try{t=f.read(SAVE_SD);}catch(e){}}
  if(t&&t.length>5){
    var p=t.split(",");
    for(var i=0;i<Math.min(8,p.length);i++){
      var v=parseInt(at(p,i),10);
      if(!isNaN(v))sv[i]=v;
    }
  }else wrSD();
}
function drShip(x,y,col){
  D.drawFillTriangle(x+18,y+7,x,y,x,y+14,col);
  D.drawFillRect(x-3,y+4,4,6,ORG);
  D.drawFillRect(x+5,y+5,5,4,CYN);
}

function drSD2Banner(t){
  D.drawFillRect(6,4,228,30,BLK);
  D.drawRect(6,4,228,30,(t%4<2)?CYN:PRP);
  D.setTextSize(2);
  D.setTextColor((t%6<3)?CYN:WHT);drB("STAR DEFENDER",14,7);
  D.setTextColor((t%4<2)?GLD:RED);drB("II",198,7);
  D.setTextSize(1);D.setTextColor(ORG);drB("ORBITAL FLEET EDITION",54,24);
}

// 1. 5-секундная анимация космического боя
function introSD2(){
  D.fill(BLK);
  var sy=76,ey=76,bx=-1;
  for(var t=0;t<50;t++){
    D.fill(BLK);
    // Звёздный поток
    for(var s=0;s<12;s++){
      var sx=(240-((t*11+s*37)%240)),syy=38+(s*8);
      D.drawFillRect(sx,syy,2,2,s%2===0?WHT:CYN);
    }
    drSD2Banner(t);

    if(t<15){sy=76+(t%4-2);ey=76;}
    else if(t<30){
      sy=60+Math.floor(Math.sin(t*0.4)*18);
      ey=60-Math.floor(Math.sin(t*0.4)*18);
      if(t%4===0){bx=46;A.tone(520,25);}
    }else{
      sy=76;ey=76;
      if(t===30){bx=46;A.tone(820,80);}
    }

    if(bx>0){
      bx+=16;
      if(t>=30)D.drawFillRect(44,79,150,6,GLD);
      else D.drawFillRect(bx,sy+6,10,3,CYN);
      if(bx>195)bx=-1;
    }

    drShip(24,sy,GRN);
    // Вражеский дредноут справа
    D.drawFillRect(192,ey-4,26,22,RED);
    D.drawFillTriangle(182,ey+7,192,ey-4,192,ey+18,PRP);
    if(t>=35){
      D.drawCircle(202,ey+7,(t-34)*3,t%2===0?GLD:ORG);
      if(t===35)A.tone(180,140);
    }
    delay(100);
  }
}

// 2. 5-секундная загрузка STAR DEFENDER II
function loadSD2(){
  var msgs=["BOOTING STAR ENGINE...","ARMING 6 WEAPONS...","SCANNING 50 SECTORS...","FLEET READY!"];
  for(var i=0;i<=50;i++){
    var pct=Math.floor((i/50)*100),p=(i%6<3)?1:0;
    D.fill(BLK);
    drSD2Banner(i);

    D.drawCircle(120,66,22+p,CYN);
    D.drawCircle(120,66,17,PRP);
    drShip(110,59-p,GRN);

    D.drawFillRect(14,99,212,30,BLK);D.drawRect(14,99,212,30,CYN);
    D.setTextSize(1);D.setTextColor(WHT);drB(at(msgs,Math.min(3,Math.floor(i/13))),22,103);
    D.setTextColor(GLD);drB(pct+"%",192,103);
    D.drawRect(21,115,198,9,WHT);D.drawFillRect(22,116,196,7,RED);
    D.drawFillRect(22,116,Math.floor((pct/100)*196),7,GRN);

    if(i===0)A.tone(260,60);if(i===25)A.tone(390,60);
    if(i===50){A.tone(580,80);delay(90);A.tone(780,150);}
    delay(100);
  }
}

// 3. Сюжетная предыстория
function loreSD2(){
  D.fill(BLK);D.drawRect(4,4,232,127,CYN);D.setTextSize(1);
  var lns=[
    [GLD,"YEAR 2099. THE SOLAR SYSTEM",14],
    [WHT,"Alien Armada broke through",30],
    [WHT,"the outer defense ring.",42],
    [CYN,"You are the last pilot of",58],
    [CYN,"the Star Defender II squadron.",70],
    [RED,"Clear 50 sectors & destroy",86],
    [ORG,"the Alien Mothership!",98]
  ];
  wRel();
  for(var i=0;i<lns.length;i++){
    var l=at(lns,i);D.setTextColor(at(l,0));drB(at(l,1),14,at(l,2));
    A.tone(300+i*30,25);
    for(var w=0;w<12;w++){
      if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){
        for(var j=i+1;j<lns.length;j++){var l2=at(lns,j);D.setTextColor(at(l2,0));drB(at(l2,1),14,at(l2,2));}
        i=lns.length;wRel();break;
      }
      delay(35);
    }
  }
  D.setTextColor(GRN);drB("Press M5 to Launch...",52,116);
  while(true){if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){A.tone(620,80);wRel();return;}delay(30);}
}
function hangarShop(){
  var c=0,rd=true;
  while(true){
    if(rd){
      D.fill(BLK);D.setTextSize(1);
      D.setTextColor(GLD);drB("HANGAR & ARMORY",8,6);
      D.setTextColor(CYN);drB("CR:"+gS(0),165,6);
      D.drawLine(4,16,236,16,CYN);

      if(c<6){
        var g=at(GUNS,c),ow=hasGun(c),eq=(gS(1)===c);
        D.drawRect(8,22,224,68,eq?GRN:(ow?CYN:GLD));
        D.setTextSize(2);D.setTextColor(at(g,4));drB(at(g,0),14,28);
        D.setTextSize(1);D.setTextColor(WHT);
        drB("DMG: "+at(g,1)+" x"+at(g,3)+"  |  SPD: "+(12-at(g,2)),14,52);
        D.setTextColor(eq?GRN:(ow?CYN:GLD));
        drB(eq?"[ EQUIPPED ]":(ow?"[ OWNED - M5 EQUIP ]":"PRICE: "+at(g,5)+" CR"),14,70);
        D.setTextColor(ORG);drB("WEAPON "+(c+1)+"/6",165,70);
      }else if(c===6){
        var hCost=(gS(3)+1)*300;
        D.drawRect(8,22,224,68,GRN);D.setTextSize(2);D.setTextColor(GRN);drB("TITAN HULL",14,28);
        D.setTextSize(1);D.setTextColor(WHT);drB("LEVEL: "+gS(3)+"/5 (HP: "+(100+gS(3)*35)+")",14,52);
        D.setTextColor(GLD);drB(gS(3)>=5?"MAX HULL LEVEL!":"UPGRADE: "+hCost+" CR",14,70);
      }else{
        var eCost=(gS(4)+1)*250;
        D.drawRect(8,22,224,68,CYN);D.setTextSize(2);D.setTextColor(CYN);drB("ION ENGINE",14,28);
        D.setTextSize(1);D.setTextColor(WHT);drB("LEVEL: "+gS(4)+"/5 (SPEED +"+gS(4)+")",14,52);
        D.setTextColor(GLD);drB(gS(4)>=5?"MAX ENGINE LEVEL!":"UPGRADE: "+eCost+" CR",14,70);
      }
      D.setTextColor(WHT);drB("BOT:Next | M5:Buy/Equip | PWR:Exit",14,116);
      rd=false;
    }
    if(K.getNextPress()){c=(c+1)%8;A.tone(320,20);rd=true;wRel();}
    if(K.getPrevPress()||K.getEscPress()){A.tone(250,40);wRel();return;}
    if(K.getSelPress()){
      wRel();
      if(c<6){
        var gn=at(GUNS,c);
        if(hasGun(c)){sS(1,c);wrSD();A.tone(600,80);rd=true;}
        else if(gS(0)>=at(gn,5)){aS(0,-at(gn,5));sS(2,gS(2)|(1<<c));sS(1,c);wrSD();A.tone(750,120);rd=true;}
        else A.tone(110,90);
      }else if(c===6&&gS(3)<5){
        var hc=(gS(3)+1)*300;
        if(gS(0)>=hc){aS(0,-hc);aS(3,1);wrSD();A.tone(700,110);rd=true;}else A.tone(110,90);
      }else if(c===7&&gS(4)<5){
        var ec=(gS(4)+1)*250;
        if(gS(0)>=ec){aS(0,-ec);aS(4,1);wrSD();A.tone(700,110);rd=true;}else A.tone(110,90);
      }
    }
    delay(30);
  }
}

function sd2Menu(){
  var c=0,rd=true;
  while(true){
    var mNum=Math.min(50,gS(5)+1),gCur=at(GUNS,gS(1));
    var it=[
      "STORY MISSION ("+mNum+"/50)",
      "ENDLESS SURVIVAL (BEST:"+gS(6)+")",
      "HANGAR & WEAPONS",
      "RESET SAVE DATA",
      "EXIT TO BRUCE"
    ];
    if(rd){
      D.fill(BLK);D.drawRect(2,2,236,131,CYN);D.setTextSize(1);
      D.setTextColor(GLD);drB("CR:"+gS(0),8,6);
      D.setTextColor(GRN);drB("KILLS:"+gS(7),82,6);
      D.setTextColor(at(gCur,4));drB(at(gCur,0),142,6);
      D.drawLine(4,16,236,16,CYN);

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
      if(c===0)return"STORY";
      if(c===1)return"SURV";
      if(c===2){hangarShop();rd=true;}
      if(c===3){rstSD();wrSD();rd=true;}
      if(c===4)return"EXIT";
    }
    delay(30);
  }
}
function battlePause(){
  D.drawFillRect(45,38,150,60,BLK);D.drawRect(45,38,150,60,GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB("GAME PAUSED",86,46);
  D.setTextColor(WHT);drB("M5: Resume | PWR: Quit",54,70);wRel();
  while(true){
    if(K.getSelPress()){wRel();return false;}
    if(K.getPrevPress()||K.getEscPress()){wRel();return true;}
    delay(30);
  }
}

function playSD2(mode,mIdx){
  var g=at(GUNS,gS(1)),dmg=at(g,1),cdMax=at(g,2),cnt=at(g,3),bCol=at(g,4);
  var mhp=100+gS(3)*35,hp=mhp,spd=4+gS(4),py=68,cd=0,nova=0,ht=0;
  var isBoss=(mode==="STORY"&&((mIdx+1)%5===0));
  var targetKills=isBoss?1:(10+Math.floor(mIdx/2));
  var kills=0,crEarn=0,wave=1;

  // Массивы объектов: пули игрока, враги, пули врагов, бонусы
  var bul=[],enm=[],ebul=[],bon=[];
  var spawnT=0,bossSpawned=false;

  while(hp>0){
    var dn=K.getNextPress(),up=K.getPrevPress()||K.getEscPress();
    if(dn&&up){if(battlePause())return;}
    if(dn&&py<114)py+=spd;
    if(up&&py>22)py-=spd;

    var fire=K.getSelPress();
    if(fire){
      ht++;
      if(ht===14&&nova>=100){
        nova=0;A.tone(920,140);
        D.fill(BLK);D.drawFillRect(30,py+2,210,12,GLD);D.drawFillRect(30,py+5,210,6,WHT);
        for(var k=enm.length-1;k>=0;k--){
          var e0=at(enm,k);
          if(Math.abs(at(e0,1)-py)<28){
            e0[2]-=180;
            if(at(e0,2)<=0){crEarn+=at(e0,4);kills++;enm.splice(k,1);}
          }
        }
        delay(80);
      }
    }else ht=0;

    if(cd>0)cd--;
    if(fire&&cd===0){
      cd=cdMax;A.tone(420,18);
      if(cnt===1)bul.push([32,py+6,dmg]);
      else if(cnt===2){bul.push([32,py+2,dmg]);bul.push([32,py+10,dmg]);}
      else{bul.push([32,py+6,dmg]);bul.push([30,py+1,dmg]);bul.push([30,py+11,dmg]);}
    }

    // Спавн врагов или Босса
    spawnT++;
    if(isBoss&&!bossSpawned){
      bossSpawned=true;
      var bHp=280+mIdx*22;
      enm.push([195,60,bHp,bHp,250,4,1]); // [x,y,hp,mhp,cr,type,dirY]
    }else if(!isBoss&&spawnT>=Math.max(12,28-Math.floor(mIdx/3))){
      spawnT=0;
      var et=Math.min(3,Math.floor(Math.random()*(1+mIdx/10+wave/3)));
      var ed=at(ENM,et),ehp=at(ed,1)+mIdx*2+(wave-1)*8;
      enm.push([232,24+Math.floor(Math.random()*88),ehp,ehp,at(ed,3),et,Math.random()<0.5?1:-1]);
    }

    D.fill(BLK);
    // HUD сверху
    D.drawFillRect(0,0,240,18,BLK);D.setTextSize(1);
    D.drawFillRect(4,4,68,5,RED);D.drawFillRect(4,4,Math.max(0,Math.floor((hp/mhp)*68)),5,GRN);
    D.drawFillRect(4,11,68,4,BLK);D.drawFillRect(4,11,Math.floor((nova/100)*68),4,nova>=100?GLD:CYN);
    D.setTextColor(GLD);
    drB(mode==="STORY"?("M"+(mIdx+1)+" "+kills+"/"+targetKills):("W"+wave+" K:"+kills),80,5);
    D.setTextColor(CYN);drB("+"+crEarn,185,5);
    D.drawLine(0,18,240,18,CYN);

    // Корабль игрока
    drShip(12,py,GRN);

    // Пули игрока
    for(var i=bul.length-1;i>=0;i--){
      var b=at(bul,i);b[0]+=11;
      D.drawFillRect(at(b,0),at(b,1),7,3,bCol);
      if(at(b,0)>240)bul.splice(i,1);
    }

    // Бонусы (аптечка / кредиты)
    for(var bi=bon.length-1;bi>=0;bi--){
      var bn=at(bon,bi);bn[0]-=3;
      D.drawFillCircle(at(bn,0),at(bn,1),4,at(bn,2)===0?GRN:GLD);
      if(Math.abs(at(bn,0)-20)<12&&Math.abs(at(bn,1)-(py+7))<14){
        if(at(bn,2)===0)hp=Math.min(mhp,hp+30);else crEarn+=25;
        A.tone(760,40);bon.splice(bi,1);
      }else if(at(bn,0)<0)bon.splice(bi,1);
    }

    // Враги и столкновения
    for(var ei=enm.length-1;ei>=0;ei--){
      var e=at(enm,ei),etp=at(e,5),ed2=at(ENM,etp);
      if(etp===4){
        e[1]+=at(e,6)*2;if(at(e,1)<26||at(e,1)>102)e[6]=-at(e,6);
        if(Math.random()<0.12)ebul.push([at(e,0)-6,at(e,1)+8]);
        D.drawFillRect(at(e,0),at(e,1)-6,24,24,RED);
        D.drawFillTriangle(at(e,0)-10,at(e,1)+6,at(e,0),at(e,1)-6,at(e,0),at(e,1)+18,PRP);
        D.drawFillRect(60,21,Math.max(0,Math.floor((at(e,2)/at(e,3))*120)),3,RED);
      }else{
        e[0]-=at(ed2,2);
        if(Math.random()<0.03)ebul.push([at(e,0)-4,at(e,1)+5]);
        D.drawFillTriangle(at(e,0),at(e,1)+6,at(e,0)+14,at(e,1),at(e,0)+14,at(e,1)+12,at(ed2,4));
      }

      // Проверка попаданий пуль игрока
      for(var bj=bul.length-1;bj>=0;bj--){
        var b2=at(bul,bj),hitH=(etp===4)?18:11;
        if(Math.abs(at(b2,0)-at(e,0))<14&&Math.abs(at(b2,1)-(at(e,1)+6))<hitH){
          e[2]-=at(b2,2);bul.splice(bj,1);
          if(at(e,2)<=0){
            crEarn+=at(e,4);kills++;nova=Math.min(100,nova+12);A.tone(220,35);
            if(Math.random()<0.22)bon.push([at(e,0),at(e,1)+6,Math.random()<0.5?0:1]);
            enm.splice(ei,1);break;
          }
        }
      }
      if(!at(enm,ei))continue;
      if(at(e,0)<26&&Math.abs(at(e,1)-py)<14){hp-=25;enm.splice(ei,1);A.tone(110,80);}
      else if(at(e,0)<-15)enm.splice(ei,1);
    }

    // Вражеские выстрелы
    for(var eb=ebul.length-1;eb>=0;eb--){
      var p=at(ebul,eb);p[0]-=7;
      D.drawFillRect(at(p,0),at(p,1),5,2,RED);
      if(Math.abs(at(p,0)-18)<10&&Math.abs(at(p,1)-(py+7))<10){hp-=14;ebul.splice(eb,1);A.tone(130,50);}
      else if(at(p,0)<0)ebul.splice(eb,1);
    }

    // Проверка победы в миссии / перехода волны
    if(mode==="STORY"&&kills>=targetKills){
      var mBon=(mIdx+1)*20+(isBoss?200:0);
      aS(0,crEarn+mBon);aS(7,kills);if(gS(5)<50)aS(5,1);wrSD();
      D.fill(BLK);D.drawRect(10,16,220,102,GRN);D.setTextSize(2);
      D.setTextColor(GLD);drB("SECTOR CLEAR!",26,28);
      D.setTextSize(1);D.setTextColor(CYN);drB("REWARD: +"+(crEarn+mBon)+" CREDITS",34,62);
      D.setTextColor(WHT);drB("SAVED TO /sd2_save.txt",42,84);
      A.tone(520,100);delay(110);A.tone(820,200);delay(2000);
      return;
    }else if(mode==="SURV"&&kills>=wave*12){
      wave++;if(wave>gS(6))sS(6,wave);
    }

    delay(33);
  }

  // Экран поражения
  aS(0,Math.floor(crEarn*0.5));aS(7,kills);wrSD();
  D.fill(BLK);D.drawRect(10,16,220,102,RED);D.setTextSize(2);
  D.setTextColor(RED);drB("SHIP DESTROYED",22,28);
  D.setTextSize(1);D.setTextColor(GLD);drB("SALVAGED: +"+Math.floor(crEarn*0.5)+" CR",46,64);
  D.setTextColor(WHT);drB("KILLS: "+kills,86,84);
  A.tone(150,260);delay(2000);
}
var SD_MODS=["sd2_1_data.js","sd2_2_save.js","sd2_3_intro.js","sd2_4_hangar.js","sd2_5_battle.js"];
for(var i=0;i<SD_MODS.length;i++){
  require(SD_MODS[i]);
  if(typeof Duktape!=="undefined")Duktape.gc();
}

ldSD();
introSD2();
if(typeof Duktape!=="undefined")Duktape.gc();
loadSD2();
loreSD2();
if(typeof Duktape!=="undefined")Duktape.gc();

while(true){
  var md=sd2Menu();
  if(md==="EXIT"){
    wrSD();D.fill(BLK);D.setTextSize(2);D.setTextColor(GLD);drB("SAVED!",75,45);
    D.setTextSize(1);D.setTextColor(WHT);drB("Exiting to Bruce...",58,75);
    A.tone(300,80);delay(500);break;
  }
  playSD2(md,gS(5));
  if(typeof Duktape!=="undefined")Duktape.gc();
}
