var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),RED=D.color(225,25,25),GRN=D.color(35,215,65);
var CYN=D.color(0,215,255),GLD=D.color(255,210,0),ORG=D.color(255,115,10),PRP=D.color(185,45,230);
var GRY=D.color(65,70,80),DGR=D.color(30,32,38),BLU=D.color(30,90,240);

var SAVE_NFS="/nfs2_save.txt";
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

// Машины: [Название, Скорость, Манёвренность, Запас Нитро, Цвет, Цена]
var CARS=pTbl(
  "CIVIC TURBO,7,4,60,"+CYN+",0|" +
  "SKYLINE R34,9,5,80,"+BLU+",400|" +
  "SUPRA MK4,11,5,100,"+ORG+",1100|" +
  "MUSTANG GT,12,6,120,"+RED+",2400|" +
  "LAMBO DIABLO,14,7,150,"+GLD+",4800|" +
  "HYPERION X,16,8,200,"+PRP+",9000"
);

// 4 полосы движения по оси Y: 32, 56, 80, 104
var LANES=[32,56,80,104];
// sv: 0=CASH, 1=CUR_CAR(0..5), 2=OWNED_MASK, 3=TRACK(0..29), 4=BEST_DIST, 5=COPS_DODGED
var DEF_NFS="150,0,1,0,0,0";
var sv=new Array(6);

function gS(i){return at(sv,i);}
function sS(i,v){sv[i]=v;}
function aS(i,d){sv[i]=at(sv,i)+d;}
function hasCar(i){return(gS(2)&(1<<i))!==0;}

function rstNFS(){
  var p=DEF_NFS.split(",");
  for(var i=0;i<6;i++)sv[i]=parseInt(at(p,i),10);
}
rstNFS();

function wrNFS(){
  var f=(typeof S!=="undefined"&&S.write)?S:(typeof fs!=="undefined"?fs:null);
  if(!f)return;
  try{if(f.remove)f.remove(SAVE_NFS);f.write(SAVE_NFS,sv.join(","));}catch(e){}
}

function ldNFS(){
  var f=(typeof S!=="undefined"&&S.read)?S:(typeof fs!=="undefined"?fs:null);
  var t="";
  if(f){try{t=f.read(SAVE_NFS);}catch(e){}}
  if(t&&t.length>4){
    var p=t.split(",");
    for(var i=0;i<Math.min(6,p.length);i++){
      var v=parseInt(at(p,i),10);
      if(!isNaN(v))sv[i]=v;
    }
  }else wrNFS();
}
function drCar(x,y,col,isCop,t){
  D.drawFillRect(x,y,26,14,col);
  D.drawFillRect(x+5,y+2,14,10,BLK);
  D.drawFillRect(x+23,y+2,3,3,GLD);
  D.drawFillRect(x+23,y+9,3,3,GLD);
  D.drawFillRect(x,y+2,2,3,RED);
  D.drawFillRect(x,y+9,2,3,RED);
  if(isCop){
    D.drawFillRect(x+10,y+4,4,6,(t%4<2)?RED:BLU);
  }
}

function drNFS2Banner(t){
  D.drawFillRect(6,4,228,30,BLK);
  D.drawRect(6,4,228,30,(t%4<2)?CYN:ORG);
  D.setTextSize(2);
  D.setTextColor((t%6<3)?ORG:WHT);drB("NEED FOR STICK",12,7);
  D.setTextColor((t%4<2)?CYN:GLD);drB("II",202,7);
  D.setTextSize(1);D.setTextColor(GRN);drB("UNDERGROUND PURSUIT",58,24);
}

// 1. 5-секундная анимация ночной погони от полиции
function introNFS2(){
  var cx=120,px=30,cy=76,py=76;
  for(var t=0;t<50;t++){
    D.fill(DGR);
    // Дорожная разметка
    for(var m=0;m<7;m++){
      var mx=240-((t*16+m*40)%260);
      D.drawFillRect(mx,68,20,3,WHT);
      D.drawFillRect(mx,96,20,3,WHT);
    }
    drNFS2Banner(t);

    if(t<20){cy=60;py=60;px+=2;}
    else if(t<35){cy=84;py=60;px+=1;}
    else{
      // Включение НИТРО и отрыв от полиции
      cy=84;cx+=5;
      D.drawFillRect(cx-18,cy+3,18,8,CYN);
      D.drawFillRect(cx-12,cy+5,12,4,WHT);
      if(t===35)A.tone(780,120);
    }
    if(t%5===0)A.tone(t%10===0?580:440,30);

    drCar(px,py,WHT,true,t);
    drCar(cx,cy,GLD,false,t);
    delay(100);
  }
}

// 2. 5-секундная загрузка NEED FOR STICK II
function loadNFS2(){
  var msgs=["TUNING TURBO BOOST...","LOADING 6 SUPERCARS...","MAPPING 30 HIGHWAYS...","READY TO RACE!"];
  for(var i=0;i<=50;i++){
    var pct=Math.floor((i/50)*100),p=(i%6<3)?1:0;
    D.fill(BLK);
    drNFS2Banner(i);

    // Спидометр в центре
    D.drawCircle(120,68,24+p,CYN);
    D.drawCircle(120,68,20,ORG);
    var ang=-2.4+(pct/100)*3.8;
    D.drawLine(120,68,120+Math.floor(Math.cos(ang)*18),68+Math.floor(Math.sin(ang)*18),RED);

    D.drawFillRect(14,99,212,30,BLK);D.drawRect(14,99,212,30,CYN);
    D.setTextSize(1);D.setTextColor(WHT);drB(at(msgs,Math.min(3,Math.floor(i/13))),22,103);
    D.setTextColor(GLD);drB(pct+"%",192,103);
    D.drawRect(21,115,198,9,WHT);D.drawFillRect(22,116,196,7,RED);
    D.drawFillRect(22,116,Math.floor((pct/100)*196),7,GRN);

    if(i===0)A.tone(240,60);if(i===25)A.tone(360,60);
    if(i===50){A.tone(540,80);delay(90);A.tone(760,150);}
    delay(100);
  }
}

// 3. Предыстория гонок
function loreNFS2(){
  D.fill(BLK);D.drawRect(4,4,232,127,CYN);D.setTextSize(1);
  var lns=[
    [GLD,"MIDNIGHT CITY - BLACKLIST.",14],
    [WHT,"Illegal street racers rule",30],
    [WHT,"the 30 coastal highways.",42],
    [CYN,"Outrun the police cruisers,",58],
    [CYN,"dodge the heavy traffic,",70],
    [ORG,"and earn cash to buy the",86],
    [RED,"fastest Hyperion supercar!",98]
  ];
  wRel();
  for(var i=0;i<lns.length;i++){
    var l=at(lns,i);D.setTextColor(at(l,0));drB(at(l,1),14,at(l,2));
    A.tone(290+i*30,25);
    for(var w=0;w<12;w++){
      if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){
        for(var j=i+1;j<lns.length;j++){var l2=at(lns,j);D.setTextColor(at(l2,0));drB(at(l2,1),14,at(l2,2));}
        i=lns.length;wRel();break;
      }
      delay(35);
    }
  }
  D.setTextColor(GRN);drB("Press M5 to Hit the Gas...",44,116);
  while(true){if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){A.tone(640,80);wRel();return;}delay(30);}
}
function garageShop(){
  var c=0,rd=true;
  while(true){
    if(rd){
      D.fill(BLK);D.setTextSize(1);
      D.setTextColor(GLD);drB("UNDERGROUND GARAGE",8,6);
      D.setTextColor(GRN);drB("$"+gS(0),175,6);
      D.drawLine(4,16,236,16,CYN);

      var cr=at(CARS,c),ow=hasCar(c),eq=(gS(1)===c);
      D.drawRect(8,22,224,72,eq?GRN:(ow?CYN:GLD));
      D.setTextSize(2);D.setTextColor(at(cr,4));drB(at(cr,0),14,27);
      D.setTextSize(1);D.setTextColor(WHT);
      drB("SPD:"+at(cr,1)+"  HND:"+at(cr,2)+"  NITRO:"+at(cr,3),14,50);
      drCar(185,52,at(cr,4),false,0);
      D.setTextColor(eq?GRN:(ow?CYN:GLD));
      drB(eq?"[ SELECTED ]":(ow?"[ OWNED - M5 DRIVE ]":"PRICE: $"+at(cr,5)),14,72);

      D.setTextColor(WHT);drB("BOT:Next | M5:Buy/Drive | PWR:Exit",14,116);
      rd=false;
    }
    if(K.getNextPress()){c=(c+1)%6;A.tone(320,20);rd=true;wRel();}
    if(K.getPrevPress()||K.getEscPress()){A.tone(250,40);wRel();return;}
    if(K.getSelPress()){
      wRel();
      var car=at(CARS,c);
      if(hasCar(c)){sS(1,c);wrNFS();A.tone(620,80);rd=true;}
      else if(gS(0)>=at(car,5)){aS(0,-at(car,5));sS(2,gS(2)|(1<<c));sS(1,c);wrNFS();A.tone(760,120);rd=true;}
      else A.tone(110,90);
    }
    delay(30);
  }
}

function nfs2Menu(){
  var c=0,rd=true;
  while(true){
    var trk=Math.min(30,gS(3)+1),cCur=at(CARS,gS(1));
    var it=[
      "CAREER RACE ("+trk+"/30)",
      "ENDLESS HIGHWAY (BEST:"+gS(4)+"m)",
      "GARAGE & CARS",
      "RESET SAVE DATA",
      "EXIT TO BRUCE"
    ];
    if(rd){
      D.fill(BLK);D.drawRect(2,2,236,131,ORG);D.setTextSize(1);
      D.setTextColor(GRN);drB("$"+gS(0),8,6);
      D.setTextColor(CYN);drB("COPS:"+gS(5),76,6);
      D.setTextColor(at(cCur,4));drB(at(cCur,0),142,6);
      D.drawLine(4,16,236,16,ORG);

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
      if(c===0)return"RACE";
      if(c===1)return"ENDLESS";
      if(c===2){garageShop();rd=true;}
      if(c===3){rstNFS();wrNFS();rd=true;}
      if(c===4)return"EXIT";
    }
    delay(30);
  }
}
function racePause(){
  D.drawFillRect(45,38,150,60,BLK);D.drawRect(45,38,150,60,GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB("RACE PAUSED",86,46);
  D.setTextColor(WHT);drB("M5: Resume | PWR: Quit",54,70);wRel();
  while(true){
    if(K.getSelPress()){wRel();return false;}
    if(K.getPrevPress()||K.getEscPress()){wRel();return true;}
    delay(30);
  }
}

function playNFS2(mode,tIdx){
  var car=at(CARS,gS(1)),baseSpd=at(car,1),hnd=at(car,2),maxNtr=at(car,3),cCol=at(car,4);
  var py=56,targetY=56,lane=1,nitro=maxNtr,nActive=false;
  var dist=0,goalDist=900+tIdx*250,cashEarn=0,cops=0,tick=0,sw=false;

  // Встречные/попутные машины: [x, lane(0..3), speed, type(0=traffic,1=cop)]
  // Бонусы: [x, lane(0..3), type(0=cash,1=nitro)]
  var trf=[],bons=[];
  var spawnT=0;

  while(true){
    var dn=K.getNextPress(),up=K.getPrevPress()||K.getEscPress(),bt=K.getSelPress();
    if(dn&&up){if(racePause())return;}

    if(!sw){
      if(dn&&lane<3){lane++;targetY=at(LANES,lane);A.tone(280,15);}
      if(up&&lane>0){lane--;targetY=at(LANES,lane);A.tone(280,15);}
    }
    sw=(dn||up);

    // Плавное перестроение по полосам
    if(py<targetY)py=Math.min(targetY,py+hnd+2);
    if(py>targetY)py=Math.max(targetY,py-hnd-2);

    // Управление НИТРО
    if(bt&&nitro>5){nActive=true;nitro-=2;if(tick%3===0)A.tone(680,15);}
    else{nActive=false;if(nitro<maxNtr&&tick%2===0)nitro++;}

    var curSpd=baseSpd+(nActive?7:0)+Math.floor(tIdx/6);
    dist+=Math.floor(curSpd*0.6);
    tick++;

    // Спавн трафика, полиции и бонусов
    spawnT++;
    var spawnLim=Math.max(11,24-Math.floor(tIdx/3)-(nActive?4:0));
    if(spawnT>=spawnLim){
      spawnT=0;
      var ln=Math.floor(Math.random()*4);
      var isCop=(Math.random()<(0.25+tIdx*0.01));
      var tSpd=isCop?(curSpd-2):(Math.max(3,curSpd-4));
      trf.push([245,ln,tSpd,isCop?1:0]);
      if(Math.random()<0.45){
        var bln=(ln+2)%4;
        bons.push([255,bln,Math.random()<0.6?0:1]);
      }
    }

    // Отрисовка ночного шоссе (4 полосы)
    D.fill(DGR);
    D.drawFillRect(0,22,240,3,GLD);
    D.drawFillRect(0,124,240,3,GLD);
    for(var l=1;l<=3;l++){
      var ly=24+l*24;
      for(var d=0;d<7;d++){
        var dx=240-((tick*curSpd+d*40)%260);
        D.drawFillRect(dx,ly,18,2,GRY);
      }
    }

    // Верхний HUD
    D.drawFillRect(0,0,240,21,BLK);D.setTextSize(1);
    D.setTextColor(CYN);drB("NITRO",6,3);
    D.drawRect(6,12,64,6,WHT);D.drawFillRect(7,13,Math.floor((nitro/maxNtr)*62),4,nActive?GLD:CYN);
    D.setTextColor(GLD);
    drB(mode==="RACE"?("TRK "+(tIdx+1)+" "+Math.min(100,Math.floor((dist/goalDist)*100))+"%"):(dist+"m"),82,7);
    D.setTextColor(GRN);drB("+$"+cashEarn,184,7);

    // Бонусы на дороге
    for(var bi=bons.length-1;bi>=0;bi--){
      var bn=at(bons,bi),by=at(LANES,at(bn,1))+7;
      bn[0]-=curSpd;
      D.drawFillCircle(at(bn,0),by,5,at(bn,2)===0?GRN:CYN);
      if(Math.abs(at(bn,0)-32)<16&&Math.abs(by-(py+7))<12){
        if(at(bn,2)===0)cashEarn+=25;else nitro=Math.min(maxNtr,nitro+45);
        A.tone(780,35);bons.splice(bi,1);
      }else if(at(bn,0)<-10)bons.splice(bi,1);
    }

    // Трафик и полицейские
    for(var ti=trf.length-1;ti>=0;ti--){
      var tr=at(trf,ti),ty=at(LANES,at(tr,1)),isC=(at(tr,3)===1);
      tr[0]-=at(tr,2);
      drCar(at(tr,0),ty,isC?WHT:GRY,isC,tick);
      if(isC&&tick%6===0)A.tone(tick%12===0?620:460,15);

      if(Math.abs(at(tr,0)-20)<22&&Math.abs(ty-py)<11){
        if(nActive){
          // Под НИТРО тараним машину и получаем бонус!
          cashEarn+=40;if(isC)cops++;A.tone(200,50);trf.splice(ti,1);
        }else{
          // Авария!
          aS(0,Math.floor(cashEarn*0.5));aS(5,cops);
          if(dist>gS(4))sS(4,dist);wrNFS();
          D.fill(BLK);D.drawRect(10,16,220,102,RED);D.setTextSize(2);
          D.setTextColor(RED);drB("WRECKED!",56,28);
          D.setTextSize(1);D.setTextColor(GRN);drB("EARNED: +$"+Math.floor(cashEarn*0.5),52,64);
          D.setTextColor(WHT);drB("DISTANCE: "+dist+"m",64,84);
          A.tone(130,280);delay(2000);return;
        }
      }else if(at(tr,0)<-30){
        if(isC)cops++;
        trf.splice(ti,1);
      }
    }

    // Машина игрока и пламя нитро
    if(nActive){D.drawFillRect(4,py+3,16,8,CYN);D.drawFillRect(8,py+5,12,4,WHT);}
    drCar(20,py,cCol,false,tick);

    // Финиш трассы в режиме Карьеры
    if(mode==="RACE"&&dist>=goalDist){
      var winBon=(tIdx+1)*60;
      aS(0,cashEarn+winBon);aS(5,cops);if(gS(3)<30)aS(3,1);wrNFS();
      D.fill(BLK);D.drawRect(10,16,220,102,GRN);D.setTextSize(2);
      D.setTextColor(GLD);drB("1ST PLACE!",48,28);
      D.setTextSize(1);D.setTextColor(GRN);drB("PRIZE: +$"+(cashEarn+winBon),56,62);
      D.setTextColor(WHT);drB("SAVED TO /nfs2_save.txt",38,84);
      A.tone(520,100);delay(110);A.tone(820,200);delay(2000);return;
    }

    delay(33);
  }
}
var NFS_MODS=["nfs2_1_data.js","nfs2_2_save.js","nfs2_3_intro.js","nfs2_4_garage.js","nfs2_5_race.js"];
for(var i=0;i<NFS_MODS.length;i++){
  require(NFS_MODS[i]);
  if(typeof Duktape!=="undefined")Duktape.gc();
}

ldNFS();
introNFS2();
if(typeof Duktape!=="undefined")Duktape.gc();
loadNFS2();
loreNFS2();
if(typeof Duktape!=="undefined")Duktape.gc();

while(true){
  var md=nfs2Menu();
  if(md==="EXIT"){
    wrNFS();D.fill(BLK);D.setTextSize(2);D.setTextColor(GLD);drB("SAVED!",75,45);
    D.setTextSize(1);D.setTextColor(WHT);drB("Exiting to Bruce...",58,75);
    A.tone(300,80);delay(500);break;
  }
  playNFS2(md,gS(3));
  if(typeof Duktape!=="undefined")Duktape.gc();
}
