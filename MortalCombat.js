var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),RED=D.color(220,20,20),GRN=D.color(35,215,65);
var CYN=D.color(0,215,255),GLD=D.color(255,210,0),ORG=D.color(255,110,10),PRP=D.color(180,40,220);
var PATH="/mk_save.txt",MAXL=250;

function at(a,i){return a[i];}

function pTbl(s){
  var r=s.split("|"),o=new Array(r.length);
  for(var i=0;i<r.length;i++){
    var c=at(r,i).split(",");
    for(var j=0;j<c.length;j++){
      var v=at(c,j);
      if(v!==""&&!isNaN(Number(v)))c[j]=Number(v);
    }
    o[i]=c;
  }
  return o;
}

var AR=[
  ["SUNSET TEMPLE",D.color(130,30,10),D.color(200,80,15),D.color(240,140,25),D.color(85,20,8),GLD],
  ["BLOOD MOON",D.color(20,15,45),D.color(45,25,85),D.color(80,35,110),D.color(15,10,30),RED],
  ["ACID FOREST",D.color(10,45,25),D.color(25,95,45),D.color(55,145,65),D.color(8,30,15),WHT],
  ["SHADOW THRONE",D.color(70,10,15),D.color(120,15,25),D.color(160,30,35),D.color(45,5,10),ORG]
];

var WPN=pTbl("FISTS,0,30,0|KATANA,3,38,150|TWIN SAI,5,35,350|NAGINATA,8,44,700");
var ARM=pTbl("CLOTH ROBE,0,0,0|LEATHER,20,12,150|NINJA MAIL,45,22,350|CYBER SUIT,70,32,750");
var PRM=pTbl("DRAGON BLADE,+16 DMG & LONG REACH,120,1|SHADOW ARMOR,+130 HP & 50% ARMOR,150,2|VAMPIRE RING,HEAL 20% ON EVERY HIT,90,4|UNLOCK GORO,PLAYABLE SHOKAN BOSS,120,8|UNLOCK KAHN,PLAYABLE EMPEROR BOSS,180,16|UNLOCK ONAGA,PLAYABLE DRAGON KING,250,32");
var DF=pTbl("EASY,9,0.40,0.15,0.05,0.8,60,0,45|MEDIUM,7,0.60,0.35,0.12,1.0,110,5,85|HARD,5,0.75,0.60,0.22,1.2,180,15,140|NIGHTMARE,3,0.90,0.85,0.35,1.4,300,30,230");
var DLY=pTbl("100,5,0,0|200,10,0,0|350,15,50,0|500,25,100,0|750,35,150,0|1000,50,200,0|1500,100,300,1");

var R=pTbl(
  "SCORPION,105,105,6,11|SUB-ZERO,110,100,5,11|LIU KANG,100,120,7,10|RAIDEN,115,110,6,12|JOHNNY CAGE,100,115,6,10|SONYA BLADE,95,120,7,10|" +
  "KANO,110,100,5,11|JAX,130,95,4,13|KITANA,95,120,7,10|MILEENA,95,120,7,11|REPTILE,100,115,7,10|ERMAC,110,110,5,12|" +
  "SMOKE,95,125,7,10|NOOB SAIBOT,105,115,6,11|RAIN,100,115,6,11|CYRAX,115,105,5,11|SEKTOR,115,105,5,12|KUNG LAO,100,120,7,10|" +
  "BARAKA,115,100,5,12|SHANG TSUNG,110,115,5,12|QUAN CHI,110,115,5,12|NIGHTWOLF,110,110,6,11|KABAL,100,130,8,10|STRYKER,105,105,5,10|" +
  "SINDEL,105,115,6,11|JADE,100,120,7,10|KENSHI,105,115,6,12|TAKEDA,100,120,7,11|CASSIE CAGE,100,115,6,10|ERRON BLACK,105,110,6,11|" +
  "KOTAL KAHN,135,95,4,13|D'VORAH,100,115,6,11|GERAS,140,90,4,13|GORO,155,90,3,14|SHAO KAHN,165,100,4,15|ONAGA,180,95,3,15"
);
var RC=[GLD,ORG,CYN,CYN,RED,RED,WHT,CYN,GRN,GRN,WHT,PRP,RED,RED,WHT,ORG,CYN,CYN,GLD,PRP,GRN,GRN,GRN,GRN,WHT,WHT,WHT,BLK,GLD,PRP,GRN,GLD,CYN,RED,WHT,CYN,GLD,ORG,GLD,ORG,GRN,GRN,GRN,GRN,RED,PRP,WHT,GLD,WHT,PRP,GRN,GRN,CYN,CYN,GLD,ORG,GRN,GRN,GLD,ORG,GLD,GLD,GLD,GRN,CYN,GLD,RED,ORG,RED,PRP,GLD,ORG];
var DEF_STR="0,0,100,15,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,0";
var sv=new Array(21);

function gS(i){return at(sv,i);}
function sS(i,v){sv[i]=v;}
function aS(i,d){sv[i]=at(sv,i)+d;}

function rstSv(){
  var p=DEF_STR.split(",");
  for(var i=0;i<21;i++)sv[i]=parseInt(at(p,i),10);
}
rstSv();

function getTodayNum(){return Math.floor(Date.now()/86400000);}
function canClaimDaily(){return getTodayNum()>gS(19);}
function hpB(b){return(gS(6)&b)!==0;}
function unl(i){return i===33?hpB(8):i===34?hpB(16):i===35?hpB(32):true;}

function rnk(l){
  return l>=250?"ONE BEING":l>=200?"ELDER GOD":l>=150?"DEMIGOD":l>=100?"GRANDMASTER":l>=75?"CHAMPION":l>=50?"SHADOW MASTER":l>=25?"WARRIOR":l>=10?"APPRENTICE":"NOVICE";
}
function ttl(l){
  return l>=250?"[MK OVERLORD]":l>=200?"[IMMORTAL]":l>=75?"[SHINOBI]":l>=10?"[INITIATE]":"[ROOKIE]";
}
function mls(l){
  return l===10?"TITLE: [INITIATE]!":l===25?"WPN: SHADOW KATANA!":l===50?"ARM: PHANTOM PLATE!":l===75?"TITLE: [SHINOBI]!":l===100?"WPN: SOUL REAVER!":l===150?"ARM: TITAN AEGIS!":l===200?"TITLE: [IMMORTAL]!":l===250?"MYTHIC GODSLAYER SET!":null;
}

function gWpn(){
  var wi=gS(4),lv=gS(12),w=at(WPN,wi),n=at(w,0),d=at(w,1),r=at(w,2),s=wi;
  if(hpB(1)&&16>d){n="DRAGON BLADE";d=16;r=46;s=4;}
  if(lv>=25&&12>d){n="SHADOW KATANA";d=12;r=42;s=5;}
  if(lv>=100&&22>d){n="SOUL REAVER";d=22;r=48;s=5;}
  if(lv>=250){n="GODSLAYER BLADE";d=35;r=50;s=5;}
  return[n,d,r,s];
}

function gArm(){
  var ai=gS(5),lv=gS(12),a=at(ARM,ai),n=at(a,0),h=at(a,1),df=at(a,2);
  if(hpB(2)&&130>h){n="SHADOW ARMOR";h=130;df=50;}
  if(lv>=50&&95>h){n="PHANTOM PLATE";h=95;df=38;}
  if(lv>=150&&180>h){n="TITAN AEGIS";h=180;df=60;}
  if(lv>=250){n="GODSLAYER ARMOR";h=260;df=70;}
  return[n,h,df];
}

// Максимально простое сохранение и загрузка (1 файл в корне памяти)
function ld(){
  var f=(typeof S!=="undefined"&&S.read)?S:(typeof fs!=="undefined"?fs:null);
  if(!f)return;
  var t="";
  try{t=f.read("/mk_save.txt");}catch(e){}
  if(t&&t.length>5){
    var p=t.split(",");
    for(var i=0;i<Math.min(21,p.length);i++){
      var v=parseInt(at(p,i),10);
      if(!isNaN(v))sv[i]=v;
    }
    if(gS(12)<1)sS(12,1);
    if(gS(12)>MAXL)sS(12,MAXL);
  }
}

function wr(){
  var f=(typeof S!=="undefined"&&S.write)?S:(typeof fs!=="undefined"?fs:null);
  if(!f)return;
  try{
    if(f.remove)f.remove("/mk_save.txt");
    f.write("/mk_save.txt",sv.join(","));
  }catch(e){}
}

function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

function drAr(ai){
  var a=at(AR,ai);
  D.drawFillRect(0,0,240,45,at(a,1));D.drawFillRect(0,45,240,45,at(a,2));D.drawFillRect(0,90,240,35,at(a,3));
  D.drawFillCircle(120,72,25,at(a,5));
  D.drawFillRect(14,62,24,63,at(a,4));D.drawFillRect(8,59,36,4,at(a,4));
  D.drawFillRect(198,68,24,57,at(a,4));D.drawFillRect(192,65,36,4,at(a,4));
  D.drawFillRect(0,125,240,10,BLK);
}

function clrZ(ai,x,y,w,h){
  var a=at(AR,ai),x2=Math.min(240,x+w),y2=Math.min(125,y+h);
  if(x<0)x=0;if(y<33)y=33;if(x>=x2||y>=y2)return;
  if(y<45)D.drawFillRect(x,y,x2-x,Math.min(45,y2)-y,at(a,1));
  if(y2>45&&y<90){var t2=Math.max(45,y);D.drawFillRect(x,t2,x2-x,Math.min(90,y2)-t2,at(a,2));}
  if(y2>90&&y<125){var t3=Math.max(90,y);D.drawFillRect(x,t3,x2-x,Math.min(125,y2)-t3,at(a,3));}
  if(x2>93&&x<147&&y<99&&y2>45)D.drawFillCircle(120,72,25,at(a,5));
  if(x<45&&y2>58){D.drawFillRect(14,62,24,63,at(a,4));D.drawFillRect(8,59,36,4,at(a,4));}
  if(x2>191&&y2>64){D.drawFillRect(198,68,24,57,at(a,4));D.drawFillRect(192,65,36,4,at(a,4));}
}

function drF(x,y,dir,ec,ws,st){
  D.drawFillCircle(x+9,y+6,5,BLK);
  D.drawFillRect(dir===1?x+11:x+5,y+5,2,2,ec);
  D.drawFillRect(x+5,y+12,8,17,BLK);
  D.drawFillRect(x+2,y+29,4,16,BLK);
  D.drawFillRect(x+12,y+29,4,16,BLK);
  if(st===2){D.drawFillRect(dir===1?x+14:x+1,y+10,4,18,CYN);}
  else if(st===1){
    var ax=dir===1?x+13:x-11;
    D.drawFillRect(ax,y+14,16,4,BLK);
    if(ws===5){D.drawFillRect(dir===1?ax+12:ax-20,y+12,20,4,PRP);D.drawFillRect(dir===1?ax+14:ax-18,y+13,16,2,GLD);}
    else if(ws===4){D.drawFillRect(dir===1?ax+12:ax-18,y+12,18,4,RED);D.drawFillRect(dir===1?ax+14:ax-16,y+13,14,2,GLD);}
    else if(ws===1)D.drawFillRect(dir===1?ax+14:ax-12,y+13,12,2,WHT);
    else if(ws===2)D.drawFillRect(dir===1?ax+14:ax-8,y+11,8,7,CYN);
    else if(ws===3)D.drawFillRect(dir===1?ax+10:ax-18,y+14,18,2,GLD);
  }else{
    D.drawFillRect(dir===1?x+12:x+2,y+14,4,8,BLK);
    if(ws===5)D.drawFillRect(dir===1?x+2:x+14,y+2,3,20,PRP);
    else if(ws===4)D.drawFillRect(dir===1?x+2:x+14,y+3,3,18,RED);
    else if(ws>0)D.drawFillRect(dir===1?x+2:x+14,y+5,2,16,WHT);
  }
}

function drSp(x,y,c){
  D.drawFillRect(x-4,y-4,3,3,c);D.drawFillRect(x+5,y-2,3,3,c);
  D.drawFillRect(x-2,y+6,3,3,c);D.drawFillRect(x+6,y+5,3,3,c);
}
function drMK2Banner(t){
  D.drawFillRect(6,4,228,30,BLK);
  D.drawRect(6,4,228,30,(t%4<2)?GLD:RED);
  D.setTextSize(2);
  D.setTextColor((t%6<3)?RED:ORG);drB("MORTAL COMBAT",16,7);
  D.setTextColor((t%4<2)?GLD:WHT);drB("II",198,7);
  D.setTextSize(1);D.setTextColor(CYN);drB("SHADOW TOURNAMENT II",58,24);
}

function introAnim(){
  drAr(0);
  var f1x=24,f2x=196,f1s=0,f2s=0,p1x=-1,p2x=-1;
  for(var t=0;t<50;t++){
    clrZ(0,f1x-18,76,66,49);clrZ(0,f2x-28,76,66,49);
    if(p1x>0)clrZ(0,p1x-14,88,28,16);
    if(p2x>0)clrZ(0,p2x-14,88,28,16);
    clrZ(0,96,74,48,42);

    if(t<12){f1x+=5;f2x-=5;f1s=0;f2s=0;}
    else if(t<18){f1s=(t%2===0)?1:0;f2s=2;if(t===13)A.tone(360,35);if(t===16)A.tone(440,35);}
    else if(t<24){f1s=2;f2s=(t%2===0)?1:0;if(t===19)A.tone(280,35);if(t===22)A.tone(320,35);}
    else if(t<31){f1x-=6;f2x+=6;f1s=0;f2s=0;}
    else{
      f1s=1;f2s=1;
      if(t===31){p1x=f1x+22;p2x=f2x-10;A.tone(560,70);}
      if(p1x>0&&p1x<116)p1x+=6;
      if(p2x>0&&p2x>124)p2x-=6;
    }

    drMK2Banner(t);
    var jy=(t>=24&&t<=30)?74:80;
    drF(f1x,jy,1,GLD,4,f1s);drF(f2x,jy,-1,CYN,5,f2s);
    if(t>=13&&t<=17){drSp(f2x,92,GLD);drSp(f2x-4,88,WHT);}
    if(t>=19&&t<=23){drSp(f1x+14,92,CYN);drSp(f1x+18,88,RED);}
    if(p1x>0){D.drawFillCircle(p1x,96,6,ORG);D.drawFillCircle(p1x-4,96,3,GLD);}
    if(p2x>0){D.drawFillCircle(p2x,96,6,CYN);D.drawFillCircle(p2x+4,96,3,WHT);}
    if(t>=41){
      D.drawCircle(120,96,(t-40)*3,(t%2===0)?GLD:RED);
      drSp(120,96,GLD);drSp(112,90,RED);drSp(128,102,CYN);
      if(t===41)A.tone(780,140);
    }
    delay(100);
  }
}

function loadScreen(){
  drAr(0);
  var msgs=["BOOTING MK II ENGINE...","LOADING 36 FIGHTERS...","SYNCING 75 MISSIONS...","KOMBAT READY!"];
  for(var i=0;i<=50;i++){
    var pct=Math.floor((i/50)*100),p=(i%6<3)?1:0;
    D.drawFillCircle(120,68,26,p?GLD:RED);D.drawFillCircle(120,68,22,BLK);
    D.drawCircle(120,68,18+p,ORG);
    D.drawFillCircle(120,64-p,8,p?RED:ORG);D.drawFillRect(114,62-p,12,11,p?RED:ORG);
    D.drawFillRect(122,60-p,8,4,GLD);D.drawFillRect(117,62-p,2,2,WHT);
    var spX=((i*9)%44)-22;
    D.drawFillRect(120+spX,42+(i%6),3,3,GLD);D.drawFillRect(120-spX,90-(i%6),3,3,RED);

    drMK2Banner(i);
    D.drawFillRect(14,99,212,30,BLK);D.drawRect(14,99,212,30,GLD);
    D.setTextSize(1);D.setTextColor(WHT);drB(at(msgs,Math.min(3,Math.floor(i/13))),22,103);
    D.setTextColor(GLD);drB(pct+"%",192,103);
    D.drawRect(21,115,198,9,WHT);D.drawFillRect(22,116,196,7,RED);
    D.drawFillRect(22,116,Math.floor((pct/100)*196),7,GRN);
    if(i===0)A.tone(240,60);if(i===25)A.tone(360,60);
    if(i===50){A.tone(540,80);delay(90);A.tone(720,150);}
    delay(100);
  }
}

function loreScreen(){
  D.fill(BLK);D.drawRect(4,4,232,127,RED);D.drawRect(6,6,228,123,GLD);D.setTextSize(1);
  var lines=[
    [GLD,"1998. People make a revolution,",12],[GLD,"but without weapons.",23],
    [WHT,"In the Russian city of Kazan,",38],[WHT,"it was the exact same way.",49],
    [CYN,"And now, in the state of Montana,",64],[CYN,"we have the same thing.",75],
    [ORG,"There, they had street gangs.",90],[RED,"And here, we have Mortal Combat!",103]
  ];
  wRel();
  for(var i=0;i<lines.length;i++){
    var ln=at(lines,i);D.setTextColor(at(ln,0));drB(at(ln,1),12,at(ln,2));
    A.tone(280+i*35,30);
    for(var w=0;w<14;w++){
      if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){
        for(var j=i+1;j<lines.length;j++){var l2=at(lines,j);D.setTextColor(at(l2,0));drB(at(l2,1),12,at(l2,2));}
        i=lines.length;wRel();break;
      }
      delay(35);
    }
  }
  D.setTextColor(GRN);drB("Press M5 to Enter Arena...",45,117);
  while(true){
    if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){A.tone(600,80);wRel();return;}
    delay(30);
  }
}
function opDaily(){
  var td=getTodayNum(),av=(td>gS(19)),cl=false,di=gS(20);
  if(av){
    di=(gS(19)>0&&(td-gS(19)===1))?((gS(20)+1)%7):0;
    var rw=at(DLY,di);
    aS(2,at(rw,0));aS(3,at(rw,1));aS(14,at(rw,3));
    if(at(rw,2)>0&&gS(12)<MAXL){
      aS(13,at(rw,2));
      while(gS(13)>=gS(12)*100&&gS(12)<MAXL){aS(13,-(gS(12)*100));aS(12,1);aS(14,1);}
    }
    sS(19,td);sS(20,di);wr();cl=true;
    A.tone(520,100);delay(110);A.tone(780,180);
  }else A.tone(220,80);

  D.fill(BLK);D.drawRect(6,6,228,123,cl?GRN:GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB("DAILY REWARD (DAY "+(di+1)+"/7)",14,14);
  var cr=at(DLY,di);
  if(cl){
    D.setTextColor(GRN);drB("CLAIMED TODAY!",14,32);
    D.setTextColor(CYN);drB("+"+at(cr,0)+" COINS | +"+at(cr,1)+" GOLD",14,48);
    if(at(cr,2)>0||at(cr,3)>0){D.setTextColor(PRP);drB("BONUS: +"+at(cr,2)+" XP"+(at(cr,3)>0?" & +1 SP!":""),14,62);}
  }else{
    D.setTextColor(RED);drB("ALREADY CLAIMED TODAY!",14,34);
    D.setTextColor(WHT);drB("Come back tomorrow for Day "+(((di+1)%7)+1),14,52);
  }
  var nr=at(DLY,(di+1)%7);
  D.setTextColor(GLD);drB("NEXT DAY: +"+at(nr,0)+"C, +"+at(nr,1)+"G",14,84);
  D.setTextColor(WHT);drB("Press M5 or PWR to Exit",45,110);
  while(true){if(K.getSelPress()||K.getPrevPress()||K.getEscPress()){wRel();return;}delay(30);}
}

function opProf(){
  var pg=0,rd=true;
  while(true){
    if(rd){
      D.fill(BLK);D.setTextSize(1);var ws=gWpn(),as=gArm(),lv=gS(12);
      if(pg===0){
        D.setTextColor(GLD);drB("PROFILE (1/3)",8,6);
        D.setTextColor(WHT);drB("LEVEL: "+lv+" / "+MAXL,10,22);
        D.setTextColor(CYN);drB("RANK:  "+rnk(lv),10,35);
        D.setTextColor(GLD);drB("TITLE: "+ttl(lv),10,48);
        D.setTextColor(GRN);drB("WPN: "+at(ws,0)+" (+"+at(ws,1)+")",10,66);
        drB("ARM: "+at(as,0)+" (+"+at(as,1)+")",10,79);
        D.setTextColor(WHT);drB("WINS: "+gS(0)+"  LOSS: "+gS(1),10,96);
      }else if(pg===1){
        D.setTextColor(GLD);drB("LVL REWARDS (2/3)",8,6);
        D.setTextColor(lv>=10?GRN:WHT);drB("LV.10:  Title [INITIATE]",10,24);
        D.setTextColor(lv>=25?GRN:WHT);drB("LV.25:  Wpn SHADOW KATANA (+12)",10,42);
        D.setTextColor(lv>=50?GRN:WHT);drB("LV.50:  Arm PHANTOM PLATE (+95)",10,60);
        D.setTextColor(lv>=75?GRN:WHT);drB("LV.75:  Title [SHINOBI]",10,78);
        D.setTextColor(CYN);drB("Not sold in shop!",10,98);
      }else{
        D.setTextColor(GLD);drB("MYTHIC REWARDS (3/3)",8,6);
        D.setTextColor(lv>=100?GRN:WHT);drB("LV.100: Wpn SOUL REAVER (+22)",10,24);
        D.setTextColor(lv>=150?GRN:WHT);drB("LV.150: Arm TITAN AEGIS (+180)",10,42);
        D.setTextColor(lv>=200?GRN:WHT);drB("LV.200: Title [IMMORTAL]",10,60);
        D.setTextColor(lv>=250?GLD:PRP);drB("LV.250: GODSLAYER & OVERLORD",10,78);
      }
      D.setTextColor(WHT);drB("BOT:Page | PWR/M5:Exit",35,120);rd=false;
    }
    if(K.getNextPress()){pg=(pg+1)%3;A.tone(320,25);rd=true;wRel();}
    if(K.getPrevPress()||K.getEscPress()||K.getSelPress()){A.tone(250,40);wRel();return;}
    delay(30);
  }
}

function opSkl(){
  var s=0,rd=true,sn=["STRENGTH (+4% DMG)","VITALITY (+15 HP)","ENDURANCE (+12 ST)","CRITICAL (+4% CRT)"];
  while(true){
    if(rd){
      var lv=gS(12);D.fill(BLK);D.setTextSize(1);D.setTextColor(GLD);
      drB("LV."+lv+" ("+(lv>=MAXL?"MAX":gS(13)+"/"+(lv*100))+")",8,6);
      D.setTextColor(GRN);drB("SP:"+gS(14),190,6);
      for(var i=0;i<4;i++){
        var y=24+i*23;D.drawRect(8,y,224,19,i===s?GLD:PRP);
        D.setTextColor(i===s?GLD:WHT);drB(at(sn,i),14,y+5);
        D.setTextColor(CYN);drB("LV."+gS(15+i),192,y+5);
      }
      D.setTextColor(WHT);drB("BOT:Down | M5:Up | PWR:Exit",20,121);rd=false;
    }
    if(K.getNextPress()){s=(s+1)%4;A.tone(300,25);rd=true;wRel();}
    if(K.getPrevPress()||K.getEscPress()){A.tone(250,40);wRel();return;}
    if(K.getSelPress()){wRel();if(gS(14)>0){aS(14,-1);aS(15+s,1);wr();A.tone(680,100);rd=true;}else A.tone(110,80);}
    delay(30);
  }
}

function opShop(){
  var t=0,rd=true;
  while(true){
    if(rd){
      D.fill(BLK);D.setTextSize(1);
      D.setTextColor(WHT);drB("SHOP",6,6);D.setTextColor(CYN);drB("C:"+gS(2),65,6);D.setTextColor(GLD);drB("GOLD:"+gS(3),155,6);
      if(t<3){
        D.setTextColor(CYN);drB("[ COINS & BANK ] (1/3)",45,19);
        var wi=gS(4),wc=at(WPN,wi),wn=wi+1<WPN.length?at(WPN,wi+1):null;
        D.drawRect(6,31,228,26,t===0?CYN:PRP);D.setTextColor(WHT);drB("WPN: "+at(wc,0)+" (+"+at(wc,1)+")",12,34);
        D.setTextColor(wn?GRN:CYN);drB(wn?"UPG: "+at(wn,0)+" ["+at(wn,3)+" C]":"MAX COIN WPN!",12,46);
        var ai=gS(5),ac=at(ARM,ai),an=ai+1<ARM.length?at(ARM,ai+1):null;
        D.drawRect(6,60,228,26,t===1?CYN:PRP);D.setTextColor(WHT);drB("ARM: "+at(ac,0)+" (+"+at(ac,1)+" HP)",12,63);
        D.setTextColor(an?GRN:CYN);drB(an?"UPG: "+at(an,0)+" ["+at(an,3)+" C]":"MAX COIN ARM!",12,75);
        D.drawRect(6,89,228,26,t===2?GLD:PRP);D.setTextColor(GLD);drB("EXCHANGE: 500 C -> 15 GOLD",12,93);
        D.setTextColor(WHT);drB("Trade coins for Gold",12,104);
      }else{
        var off=t<6?0:3;D.setTextColor(GLD);drB("[ GOLD SHOP ] ("+(t<6?"2/3":"3/3")+")",40,19);
        for(var i=0;i<3;i++){
          var it=at(PRM,off+i),ow=hpB(at(it,3)),by=31+i*28;
          D.drawRect(6,by,228,25,t===off+i+3?GLD:PRP);D.setTextColor(WHT);drB(at(it,0),12,by+4);
          D.setTextColor(ow?GRN:GLD);drB(ow?"UNLOCKED":at(it,2)+" GOLD",162,by+4);
          D.setTextColor(CYN);drB(at(it,1),12,by+14);
        }
      }
      D.setTextColor(WHT);drB("BOT:Next | M5:Buy | PWR:Exit",25,122);rd=false;
    }
    if(K.getNextPress()){t=(t+1)%9;A.tone(320,25);rd=true;wRel();}
    if(K.getPrevPress()||K.getEscPress()){A.tone(250,40);wRel();return;}
    if(K.getSelPress()){
      wRel();
      if(t===0&&gS(4)+1<WPN.length){var nw=at(WPN,gS(4)+1);if(gS(2)>=at(nw,3)){aS(2,-at(nw,3));aS(4,1);wr();A.tone(600,110);rd=true;}else A.tone(110,90);}
      else if(t===1&&gS(5)+1<ARM.length){var na=at(ARM,gS(5)+1);if(gS(2)>=at(na,3)){aS(2,-at(na,3));aS(5,1);wr();A.tone(600,110);rd=true;}else A.tone(110,90);}
      else if(t===2){if(gS(2)>=500){aS(2,-500);aS(3,15);wr();A.tone(700,110);rd=true;}else A.tone(110,90);}
      else if(t>=3){var pi=at(PRM,t-3);if(!hpB(at(pi,3))&&gS(3)>=at(pi,2)){aS(3,-at(pi,2));sS(6,gS(6)|at(pi,3));wr();A.tone(750,140);rd=true;}else A.tone(110,90);}
    }
    delay(30);
  }
}
function pMenu(){
  D.drawFillRect(40,35,160,65,BLK);D.drawRect(40,35,160,65,GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB("PAUSED",100,43);D.setTextColor(WHT);drB("M5: Resume",75,62);D.setTextColor(RED);drB("PWR: Exit Menu",75,78);
  wRel();
  while(true){
    if(K.getSelPress()){wRel();return false;}
    if(K.getPrevPress()||K.getEscPress()){wRel();return true;}
    delay(30);
  }
}

function fight(i1,i2,lbl,arO,hpO,bHp){
  var f1=at(R,i1),f2=at(R,i2),df=at(DF,gS(8)),ec1=at(RC,i1*2),mc1=at(RC,i1*2+1),ec2=at(RC,i2*2),mc2=at(RC,i2*2+1);
  var ws=gWpn(),as=gArm(),ca=arO!==undefined?arO:gS(9);
  var vmp=hpB(4),mhp1=at(f1,1)+at(as,1)+gS(16)*15,ihp1=hpO!==undefined?Math.min(mhp1,hpO):mhp1;
  var mst1=at(f1,2)+gS(17)*12,tdef=Math.min(75,at(as,2))/100,strm=1+gS(15)*0.04,crtC=0.12+gS(18)*0.04;
  var mhp2=at(f2,1)+(bHp||0);

  var p1={x:38,y:80,hp:ihp1,mhp:mhp1,st:mst1,mst:mst1,rg:0,ox:38,s:0,at:0,m:"",mt:0,px:-1,ul:false};
  var p2={x:182,y:80,hp:mhp2,mhp:mhp2,st:at(f2,2),mst:at(f2,2),ox:182,s:0,at:0,ai:0,px:-1,sn:0};
  var clk=0,cw=0,ht=0,sw=false,rt=0,sx=-1,sy=-1,sc=GLD,st=0,bd=6+at(ws,1),bs=10;

  drAr(ca);
  function hud(){
    D.drawFillRect(0,0,240,32,BLK);D.setTextSize(1);
    D.setTextColor(WHT);drB(at(f1,0),6,2);
    D.drawFillRect(6,11,94,6,RED);D.drawFillRect(6,11,Math.max(0,Math.floor((p1.hp/p1.mhp)*94)),6,GRN);
    D.drawFillRect(6,19,94,4,BLK);D.drawFillRect(6,19,Math.max(0,Math.floor((p1.st/p1.mst)*94)),4,CYN);
    D.drawFillRect(6,25,94,4,BLK);D.drawFillRect(6,25,Math.max(0,Math.floor((p1.rg/100)*94)),4,p1.rg>=100?GLD:ORG);
    if(lbl){D.setTextColor(GLD);drB(lbl,105,11);}
    D.setTextColor(WHT);drB(at(f2,0),140,2);
    D.drawFillRect(140,11,94,6,RED);D.drawFillRect(140,11,Math.max(0,Math.floor((p2.hp/p2.mhp)*94)),6,GRN);
    D.drawFillRect(140,19,94,4,BLK);D.drawFillRect(140,19,Math.max(0,Math.floor((p2.st/p2.mst)*94)),4,CYN);
  }
  hud();

  while(p1.hp>0&&p2.hp>0){
    var fwdP=K.getNextPress(),backP=K.getPrevPress()||K.getEscPress();
    if(fwdP&&backP){if(pMenu())return -999;drAr(ca);hud();}
    clrZ(ca,p1.ox-18,p1.y,66,45);clrZ(ca,p2.ox-28,p2.y,66,45);
    if(p1.px>0)clrZ(ca,p1.px-16,p1.y+10,24,16);
    if(p2.px>0)clrZ(ca,p2.px-6,p2.y+12,20,12);
    if(st>0){clrZ(ca,sx-6,sy-6,18,18);st--;}
    p1.ox=p1.x;p2.ox=p2.x;

    rt++;
    if(rt>=5){
      rt=0;var ch=false,sr=4+Math.floor(gS(17)*0.5);
      if(p1.st<p1.mst){p1.st=Math.min(p1.mst,p1.st+sr);ch=true;}
      if(p2.st<p2.mst){p2.st=Math.min(p2.mst,p2.st+4);ch=true;}
      if(ch)hud();
    }

    if(fwdP&&p1.x<p2.x-22){p1.x+=at(f1,3);if(p1.at===0)p1.s=0;}
    else if(backP){if(p1.x>8)p1.x-=at(f1,3);if(p1.at===0)p1.s=2;}
    else if(p1.at===0)p1.s=0;

    var sn=K.getSelPress();
    if(sn){
      ht++;
      if(ht===11&&p1.px<0){
        if(p1.rg>=100){p1.rg=0;p1.ul=true;p1.px=p1.x+22;p1.s=1;p1.at=6;p1.m="RAGE ULTIMATE!";p1.mt=20;A.tone(880,130);hud();}
        else if(p1.st>=35){p1.st-=35;p1.ul=false;p1.px=p1.x+22;p1.s=1;p1.at=5;p1.m="SHADOW MAGIC!";p1.mt=15;A.tone(720,75);hud();}
        else{p1.m="NO STAMINA!";p1.mt=12;}
      }
    }else ht=0;

    if(sn&&!sw&&clk<3){
      var nh=clk+1,scost=bs*nh;
      if(p1.st>=scost){
        clk=nh;cw=9;p1.st-=scost;p1.s=1;p1.at=4;
        if(p2.x-p1.x<=at(ws,2)){
          var ic=Math.random()<crtC,dmg=Math.round((bd*clk)*(at(f1,4)/10)*strm*(ic?1.6:1));
          if(p2.s===2){dmg=Math.max(1,Math.round(dmg*0.3));sc=CYN;p1.m="BLOCKED (-"+dmg+")";}
          else{
            sc=ic?GLD:RED;p1.rg=Math.min(100,p1.rg+clk*8);
            if(clk===1)p1.m=(ic?"CRIT ":"HIT ")+"x1 (-"+dmg+")";
            if(clk===2)p1.m="DVOIKA x2 (-"+dmg+")";
            if(clk===3){p1.m="POCHTALION x3 (-"+dmg+")";p2.x=Math.min(212,p2.x+28);}
          }
          p2.hp-=dmg;
          if(vmp)p1.hp=Math.min(p1.mhp,p1.hp+Math.max(1,Math.round(dmg*0.2)));
          p1.mt=16;sx=p2.x;sy=p2.y+14;st=3;A.tone(180+clk*120,45);
        }else A.tone(130,25);
        hud();
      }else{p1.m="NO STAMINA!";p1.mt=12;A.tone(85,45);}
    }
    sw=sn;if(cw>0){cw--;if(cw===0)clk=0;}

    if(p1.px>0){
      p1.px+=p1.ul?14:11;D.drawFillCircle(p1.px,p1.y+16,p1.ul?7:4,p1.ul?GLD:mc1);
      if(p1.px>=p2.x){
        var md=Math.round((p1.ul?45:16)*(at(f1,4)/10)*strm);
        if(p2.s===2&&!p1.ul)md=Math.round(md*0.3);
        p2.hp-=md;if(p1.ul){p2.x=Math.min(215,p2.x+40);p2.sn=25;}
        if(vmp)p1.hp=Math.min(p1.mhp,p1.hp+Math.round(md*0.2));
        p1.px=-1;sx=p2.x;sy=p2.y+14;st=5;sc=p1.ul?GLD:mc1;A.tone(p1.ul?950:480,100);hud();
      }else if(p1.px>235)p1.px=-1;
    }

    if(p2.sn>0)p2.sn--;
    else{
      p2.ai++;
      if(p2.ai>=at(df,1)){
        p2.ai=0;var dst=p2.x-p1.x;
        if(p2.at===0)p2.s=0;
        if(dst>80&&p2.px<0&&p2.st>=35&&Math.random()<at(df,4)){p2.st-=35;p2.px=p2.x-10;p2.s=1;p2.at=4;A.tone(620,55);hud();}
        else if(dst>30)p2.x-=at(f2,3);
        else{
          if(p1.s===1&&Math.random()<at(df,3))p2.s=2;
          else if(Math.random()<at(df,2)){
            var ml=1;if(Math.random()<at(df,3)&&p2.st>=20)ml=2;if(Math.random()<at(df,3)*0.5&&p2.st>=30)ml=3;
            if(p2.st>=bs*ml){
              p2.st-=bs*ml;p2.s=1;p2.at=4;
              var bd2=Math.round((6*ml)*(at(f2,4)/10)*at(df,5)*(1-tdef));
              if(p1.s===2){bd2=Math.max(1,Math.round(bd2*0.2));p1.rg=Math.min(100,p1.rg+10);p1.m="BLOCK! (-"+bd2+")";p1.mt=14;sc=CYN;A.tone(800,30);}
              else{p1.rg=Math.min(100,p1.rg+15);sc=RED;if(ml===3)p1.x=Math.max(8,p1.x-22);A.tone(110+ml*40,40);}
              p1.hp-=bd2;sx=p1.x+14;sy=p1.y+14;st=3;hud();
            }
          }else if(p2.x<210)p2.x+=6;
        }
      }
    }

    if(p2.px>0){
      p2.px-=10;D.drawFillCircle(p2.px,p2.y+16,4,mc2);
      if(p2.px<=p1.x+14){
        var bmd=Math.round(14*at(df,5)*(1-tdef));if(p1.s===2)bmd=Math.round(bmd*0.2);
        p1.hp-=bmd;p1.rg=Math.min(100,p1.rg+12);p2.px=-1;sx=p1.x+14;sy=p1.y+14;st=4;sc=mc2;A.tone(260,75);hud();
      }else if(p2.px<5)p2.px=-1;
    }

    if(p1.mt>0){p1.mt--;clrZ(ca,55,35,130,12);if(p1.mt>0){D.setTextSize(1);D.setTextColor(BLK);drB(p1.m,66,37);}}
    drF(p1.x,p1.y,1,ec1,at(ws,3),p1.s);if(p1.at>0)p1.at--;
    drF(p2.x,p2.y,-1,ec2,i2%4,p2.s);if(p2.at>0)p2.at--;
    if(st>0)drSp(sx,sy,sc);
    delay(35);
  }
  return p1.hp>0?p1.hp:0;
}
function getStoryMission(mIdx){
  var mNum=mIdx+1,act=Math.floor(mIdx/15),isB=(mNum%5===0),hpAdd=act*18+(isB?25:0);
  var actNames=["ACT 1: TEMPLE SIEGE","ACT 2: ACID FOREST","ACT 3: BLOOD MOON","ACT 4: OUTWORLD WAR","ACT 5: DRAGON THRONE"];
  var actArenas="0,2,1,3,3".split(","),bossList="6,18,19,10,31,11,16,9,20,30,32,33,34,34,35".split(",");
  var enIdx=isB?parseInt(at(bossList,Math.floor(mNum/5)-1),10):((mIdx*7+act*3)%33);
  var arIdx=parseInt(at(actArenas,act),10);
  var d1=isB?("BOSS BATTLE #"+mNum+" OF 75!"):("MISSION #"+mNum+" OF 75");
  var d2=(mNum===75)?"DEFEAT ONAGA TO SAVE ALL REALMS!":(isB?"Defeat Act Guardian to advance!":"Clear the path to the next boss.");
  return[enIdx,arIdx,at(actNames,act),d1,d2,isB,hpAdd];
}

function mMenu(){
  var c=0,rd=true;
  while(true){
    var dR=canClaimDaily(),dfC=at(DF,gS(8)),arC=at(AR,gS(9)),cSt=Math.min(75,gS(10)+1);
    var it=[
      dR?"DAILY REWARD! [NEW]":"DAILY: CLAIMED","STORY ("+cSt+"/75)","TOURNAMENT (10)","SURVIVAL (BEST:"+gS(11)+")",
      "VERSUS (1 VS 1)","PROFILE & RANKS","SKILLS (SP:"+gS(14)+")","ARMORY & GOLD SHOP",
      "DIFF: "+at(dfC,0),"ARENA: "+at(arC,0),"RESET TXT SAVE","EXIT TO BRUCE"
    ];
    if(rd){
      drAr(gS(9));D.drawFillRect(0,0,240,22,BLK);D.setTextSize(1);
      D.setTextColor(GRN);drB("LV."+gS(12),6,6);D.setTextColor(CYN);drB("C:"+gS(2),56,6);
      D.setTextColor(GLD);drB("G:"+gS(3)+" "+ttl(gS(12)),112,6);
      var st=Math.max(0,Math.min(it.length-5,c-2));
      for(var k=0;k<5;k++){
        var i=st+k,y=26+k*21,col=(i===11)?RED:(i===0&&dR)?GRN:GLD;
        if(i===c){D.drawFillRect(14,y,212,18,BLK);D.drawRect(14,y,212,18,col);D.setTextColor(col);drB("> "+at(it,i),22,y+5);}
        else{D.setTextColor((i===11)?RED:(i===0&&dR)?GRN:BLK);drB("  "+at(it,i),22,y+5);}
      }
      rd=false;
    }
    if(K.getNextPress()){c=(c+1)%it.length;A.tone(300,25);rd=true;wRel();}
    if(K.getPrevPress()){c=(c-1+it.length)%it.length;A.tone(300,25);rd=true;wRel();}
    if(K.getSelPress()){
      A.tone(550,60);wRel();
      if(c===0){opDaily();rd=true;}if(c===1)return"STORY";if(c===2)return"TOURN";if(c===3)return"SURV";if(c===4)return"VS";
      if(c===5){opProf();if(typeof Duktape!=="undefined")Duktape.gc();rd=true;}
      if(c===6){opSkl();if(typeof Duktape!=="undefined")Duktape.gc();rd=true;}
      if(c===7){opShop();if(typeof Duktape!=="undefined")Duktape.gc();rd=true;}
      if(c===8){sS(8,(gS(8)+1)%DF.length);wr();rd=true;}
      if(c===9){sS(9,(gS(9)+1)%AR.length);wr();rd=true;}
      if(c===10){rstSv();wr();rd=true;}if(c===11)return"EXIT";
    }
    delay(30);
  }
}
function cutSc(mIdx){
  var ch=getStoryMission(mIdx),en=at(R,at(ch,0)),isB=at(ch,5),tHp=at(en,1)+at(ch,6);
  D.fill(BLK);D.drawRect(6,6,228,123,isB?RED:GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB(at(ch,2),14,15);D.setTextColor(isB?RED:CYN);drB(at(ch,3),14,33);
  D.setTextColor(WHT);drB(at(ch,4),14,48);
  D.setTextColor(isB?RED:ORG);drB((isB?"BOSS: ":"ENEMY: ")+at(en,0)+" (HP:"+tHp+")",14,74);
  D.setTextColor(CYN);drB("M5: Fight | PWR: Menu",55,108);wRel();
  while(true){
    if(K.getSelPress()){A.tone(500,70);wRel();return true;}
    if(K.getPrevPress()||K.getEscPress()){A.tone(250,40);wRel();return false;}
    delay(30);
  }
}

function pckF(tit,def,isB){
  var idx=def||0,rd=true;
  while(true){
    if(rd){
      drAr(gS(9));D.drawFillRect(0,0,240,22,BLK);D.setTextSize(1);
      D.setTextColor(GLD);drB(tit,8,7);drB((idx+1)+"/"+R.length,198,7);
      var f=at(R,idx),ok=isB?true:unl(idx),ws=gWpn(),as=gArm(),thp=at(f,1)+(isB?0:(at(as,1)+gS(16)*15));
      D.drawFillRect(72,28,162,82,BLK);D.drawRect(72,28,162,82,ok?GLD:RED);
      D.setTextSize(2);D.setTextColor(ok?WHT:RED);drB(at(f,0),78,33);D.setTextSize(1);
      if(ok){
        D.setTextColor(GRN);drB("HP:"+thp+" ST:"+(at(f,2)+(isB?0:gS(17)*12)),78,56);
        D.setTextColor(CYN);drB("SPD:"+at(f,3)+" PWR:x"+(at(f,4)/10),78,70);
        D.setTextColor(GLD);drB(isB?"OPPONENT":at(ws,0),78,86);
      }else{D.setTextColor(RED);drB("LOCKED BOSS!",78,58);D.setTextColor(GLD);drB("Buy in GOLD SHOP",78,74);}
      drF(26,78,1,at(RC,idx*2),isB?0:at(ws,3),1);
      D.setTextColor(WHT);drB("BOT:Next | PWR:Prev | M5:Pick",24,126);rd=false;
    }
    if(K.getNextPress()){idx=(idx+1)%R.length;A.tone(280,25);rd=true;wRel();}
    if(K.getPrevPress()){idx=(idx-1+R.length)%R.length;A.tone(280,25);rd=true;wRel();}
    if(K.getEscPress()){A.tone(250,40);wRel();return -1;}
    if(K.getSelPress()){if(isB||unl(idx)){A.tone(650,80);wRel();return idx;}else{A.tone(100,110);wRel();}}
    delay(30);
  }
}

function resSc(won,onm,bc,bg,inf){
  D.fill(BLK);D.setTextSize(2);
  if(won){
    aS(0,1);var df=at(DF,gS(8)),ec=at(df,6)+(bc||0),eg=at(df,7)+(bg||0),ex=at(df,8)+Math.floor((bc||0)*0.5);
    aS(2,ec);aS(3,eg);var uT=null,lu=false;
    if(gS(12)<MAXL){
      aS(13,ex);
      while(gS(13)>=gS(12)*100&&gS(12)<MAXL){aS(13,-(gS(12)*100));aS(12,1);aS(14,1);lu=true;var mt=mls(gS(12));if(mt)uT=mt;}
      if(gS(12)>=MAXL)sS(13,0);
    }
    wr();
    D.setTextColor(GLD);drB("VICTORY!",18,8);D.setTextColor(RED);drB("FATALITY",18,28);
    D.setTextSize(1);D.setTextColor(CYN);drB("+"+ec+" C | +"+eg+" G | +"+ex+" XP",18,52);
    if(uT){D.setTextColor(PRP);drB("UNLOCKED: "+uT,18,67);}
    else if(lu){D.setTextColor(GRN);drB("LEVEL UP -> LV."+gS(12)+" ("+rnk(gS(12))+")",18,67);}
    else{D.setTextColor(GRN);drB("LV."+gS(12)+" ["+rnk(gS(12))+"]",18,67);}
    if(inf){D.setTextColor(GLD);drB(inf,18,83);}
    D.setTextColor(WHT);drB("SAVED TO /mk_save.txt",18,106);
    A.tone(440,120);delay(130);A.tone(660,200);
  }else{
    aS(1,1);wr();
    D.setTextColor(RED);drB("DEFEATED",18,22);D.setTextSize(1);D.setTextColor(WHT);drB(onm+" WINS THE FIGHT",18,52);
    if(inf){D.setTextColor(GLD);drB(inf,18,70);}
    D.setTextColor(CYN);drB("SAVED TO /mk_save.txt",18,92);A.tone(170,280);
  }
  delay(2300);
}
var TOURN_STR="4,5,6,10,18,1,0,33,34,35";

function runMode(md,p1){
  if(md==="VS"){
    var p2=pckF("OPPONENT",(p1+1)%R.length,true);
    if(p2===-1)return;
    var rh=fight(p1,p2,"VS");
    if(rh!==-999)resSc(rh>0,at(at(R,p2),0),0,0,null);
  }else if(md==="TOURN"){
    var tw=TOURN_STR.split(",");
    for(var s=0;s<tw.length;s++){
      var bi=parseInt(at(tw,s),10),th=fight(p1,bi,(s+1)+"/10");
      if(th===-999)break;
      if(th>0)resSc(true,at(at(R,bi),0),(s+1)*30,s===9?100:10+s*2,s===9?"CHAMPION!":"NEXT: "+(s+2)+"/10");
      else{resSc(false,at(at(R,bi),0),0,0,"STAGE "+(s+1));break;}
    }
  }else if(md==="STORY"){
    if(gS(10)>=75)sS(10,0);
    while(gS(10)<75){
      var mIdx=gS(10),cd=getStoryMission(mIdx);
      if(!cutSc(mIdx))break;
      var sh=fight(p1,at(cd,0),(mIdx+1)+"/75",at(cd,1),undefined,at(cd,6));
      if(sh===-999)break;
      if(sh>0){
        var isF=(mIdx===74),isB=at(cd,5);aS(10,1);wr();
        resSc(true,at(at(R,at(cd,0)),0),(mIdx+1)*15,isF?500:(isB?50:3),isF?"ALL 75 MISSIONS DONE!":("MISSION "+(mIdx+1)+"/75 CLEARED!"));
      }else{resSc(false,at(at(R,at(cd,0)),0),0,0,"FAILED MISSION "+(mIdx+1)+"/75");break;}
    }
  }else if(md==="SURV"){
    var wv=1,as=gArm(),f1d=at(R,p1),mhp=at(f1d,1)+at(as,1)+gS(16)*15,chp=mhp;
    while(chp>0){
      var rb=Math.floor(Math.random()*R.length);if(rb===p1)rb=(rb+1)%R.length;
      var suh=fight(p1,rb,"WAVE "+wv,(wv-1)%AR.length,chp);
      if(suh===-999)break;
      if(suh>0){
        var hl=Math.max(10,Math.floor(mhp*0.2));chp=Math.min(mhp,suh+hl);
        var nr=false;if(wv>gS(11)){sS(11,wv);nr=true;}
        resSc(true,at(at(R,rb),0),wv*25,wv%3===0?10:2,(nr?"NEW RECORD! ":"")+"HP+"+hl+" -> W"+(wv+1));
        wv++;
      }else{resSc(false,at(at(R,rb),0),0,0,"SURVIVED "+(wv-1)+" WAVES");break;}
    }
  }
}
var MODS = [
  "mk_1_data.js",
  "mk_2_save.js",
  "mk_3_gfx.js",
  "mk_4_intro.js",
  "mk_5_menus.js",
  "mk_6_fight.js",
  "mk_7_menu.js",
  "mk_8_pick.js",
  "mk_9_modes.js"
];

for (var i = 0; i < MODS.length; i++) {
  require(MODS[i]);
  if (typeof Duktape !== "undefined") Duktape.gc();
}

ld();
introAnim();
if (typeof Duktape !== "undefined") Duktape.gc();
loadScreen();
loreScreen();
if (typeof Duktape !== "undefined") Duktape.gc();

while (true) {
  var md = mMenu();
  if (md === "EXIT") {
    wr();
    D.fill(BLK);
    D.setTextSize(2); D.setTextColor(GLD); drB("SAVED!", 75, 45);
    D.setTextSize(1); D.setTextColor(WHT); drB("Exiting to Bruce...", 58, 75);
    A.tone(300, 80); delay(500);
    break;
  }

  if (!unl(gS(7))) sS(7, 0);
  var p1 = pckF("YOUR FIGHTER", gS(7), false);
  if (p1 === -1) continue;
  sS(7, p1);
  wr();

  runMode(md, p1);
  if (typeof Duktape !== "undefined") Duktape.gc();
}
