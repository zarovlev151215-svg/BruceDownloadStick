var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),RED=D.color(220,25,25),DRD=D.color(120,10,10);
var GRN=D.color(35,215,65),CYN=D.color(0,215,255),GLD=D.color(255,210,0),ORG=D.color(255,115,10);
var GRY=D.color(90,95,105),DGR=D.color(45,48,55),PRP=D.color(180,45,220);

var SAVE_DS="/ds2_save.txt";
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

// Оружия: [Имя, Урон, Дальность, Цвет, Цена]
var D_GUNS=pTbl(
  "PISTOL,16,7,"+CYN+",0|" +
  "SHOTGUN,38,5,"+GLD+",300|" +
  "PLASMA RIFLE,52,8,"+ORG+",850|" +
  "BFG-9000,130,9,"+GRN+",2200"
);

// Базовый шаблон карты 10x10 (1=стена, 2=красная стена, 0=проход)
var MAP_STR=
  "1111111111" +
  "1000010001" +
  "1011010101" +
  "1000000101" +
  "1110110001" +
  "1000100111" +
  "1010000001" +
  "1011101101" +
  "1000000001" +
  "2222222222";
// sv: 0=CREDITS, 1=CUR_GUN(0..3), 2=OWNED_MASK, 3=ARMOR_LV(0..5), 4=FLOOR(0..29), 5=KILLS
var DEF_DS="100,0,1,0,0,0";
var sv=new Array(6);

function gS(i){return at(sv,i);}
function sS(i,v){sv[i]=v;}
function aS(i,d){sv[i]=at(sv,i)+d;}
function hasDGun(i){return(gS(2)&(1<<i))!==0;}

function rstDS(){
  var p=DEF_DS.split(",");
  for(var i=0;i<6;i++)sv[i]=parseInt(at(p,i),10);
}
rstDS();

function wrDS(){
  var f=(typeof S!=="undefined"&&S.write)?S:(typeof fs!=="undefined"?fs:null);
  if(!f)return;
  try{if(f.remove)f.remove(SAVE_DS);f.write(SAVE_DS,sv.join(","));}catch(e){}
}

function ldDS(){
  var f=(typeof S!=="undefined"&&S.read)?S:(typeof fs!=="undefined"?fs:null);
  var t="";
  if(f){try{t=f.read(SAVE_DS);}catch(e){}}
  if(t&&t.length>4){
    var p=t.split(",");
    for(var i=0;i<Math.min(6,p.length);i++){
      var v=parseInt(at(p,i),10);
      if(!isNaN(v))sv[i]=v;
    }
  }else wrDS();
}
function drDS2Banner(t){
  D.drawFillRect(6,4,228,30,BLK);
  D.drawRect(6,4,228,30,(t%4<2)?RED:GLD);
  D.setTextSize(2);
  D.setTextColor((t%6<3)?RED:ORG);drB("DOOM STICK",28,7);
  D.setTextColor((t%4<2)?GLD:WHT);drB("II",184,7);
  D.setTextSize(1);D.setTextColor(CYN);drB("HELL ON MARS 3D",68,24);
}

// 1. 5-секундная анимация боя с демоном в 3D-коридоре
function introDS2(){
  for(var t=0;t<50;t++){
    D.fill(BLK);
    // Псевдо-3D перспектива коридора
    D.drawFillRect(0,34,240,46,DGR);
    D.drawFillRect(0,80,240,55,DRD);
    D.drawLine(0,34,90,65,GRY);D.drawLine(240,34,150,65,GRY);
    D.drawLine(0,135,90,95,RED);D.drawLine(240,135,150,95,RED);
    D.drawRect(90,65,60,30,RED);

    drDS2Banner(t);

    // Демон в центре коридора приближается
    var sz=12+Math.floor(t*0.35);
    var dx=120+Math.floor(Math.sin(t*0.3)*14);
    if(t<42){
      D.drawFillCircle(dx,80,sz,RED);
      D.drawFillRect(dx-sz+3,80-sz-5,4,6,GLD);
      D.drawFillRect(dx+sz-7,80-sz-5,4,6,GLD);
      D.drawFillRect(dx-6,80-3,4,4,GLD);D.drawFillRect(dx+2,80-3,4,4,GLD);
    }else{
      // Взрыв демона от BFG
      D.drawCircle(dx,80,(t-41)*6,GLD);
      D.drawCircle(dx,80,(t-41)*4,GRN);
      if(t===42)A.tone(160,150);
    }

    // Дробовик от первого лица снизу
    var recoil=(t%6===0||t>=40)?4:0;
    D.drawFillRect(112,102+recoil,16,33,GRY);
    D.drawFillRect(115,98+recoil,10,6,WHT);
    if(t%6===0||t===40){
      D.drawFillCircle(120,94,9,t>=40?GRN:GLD);
      A.tone(t>=40?720:280,45);
    }
    delay(100);
  }
}

// 2. 5-секундная загрузка DOOM STICK II
function loadDS2(){
  var msgs=["BUILDING 3D RAYCASTER...","SPAWNING HELL DEMONS...","LOADING 30 FLOORS...","RIP AND TEAR!"];
  for(var i=0;i<=50;i++){
    var pct=Math.floor((i/50)*100),p=(i%6<3)?1:0;
    D.fill(BLK);
    drDS2Banner(i);

    // Пентаграмма / Ядро реактора в центре
    D.drawCircle(120,67,23+p,RED);
    D.drawCircle(120,67,18,GLD);
    D.drawTriangle(120,47,103,77,137,77,p?RED:ORG);
    D.drawTriangle(120,87,103,57,137,57,p?GLD:RED);

    D.drawFillRect(14,99,212,30,BLK);D.drawRect(14,99,212,30,RED);
    D.setTextSize(1);D.setTextColor(WHT);drB(at(msgs,Math.min(3,Math.floor(i/13))),22,103);
    D.setTextColor(GLD);drB(pct+"%",192,103);
    D.drawRect(21,115,198,9,WHT);D.drawFillRect(22,116,196,7,DRD);
    D.drawFillRect(22,116,Math.floor((pct/100)*196),7,GRN);

    if(i===0)A.tone(220,60);if(i===25)A.tone(330,60);
    if(i===50){A.tone(440,80);delay(90);A.tone(660,150);}
    delay(100);
  }
}

// 3. Предыстория DOOM STICK II
function loreDS2(){
  D.fill(BLK);D.drawRect(4,4,232,127,RED);D.setTextSize(1);
  var lns=[
    [GLD,"MARS BASE PHOBOS - SECTOR 7.",14],
    [WHT,"A portal to Hell opened inside",30],
    [WHT,"the secret UAC laboratory.",42],
    [CYN,"You are the lone Space Marine",58],
    [CYN,"trapped on the 30-floor base.",70],
    [RED,"Clear every floor and destroy",86],
    [ORG,"the Cyberdemon Lord!",98]
  ];
  wRel();
  for(var i=0;i<lns.length;i++){
    var l=at(lns,i);D.setTextColor(at(l,0));drB(at(l,1),14,at(l,2));
    A.tone(260+i*30,25);
    for(var w=0;w<12;w++){
      if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){
        for(var j=i+1;j<lns.length;j++){var l2=at(lns,j);D.setTextColor(at(l2,0));drB(at(l2,1),14,at(l2,2));}
        i=lns.length;wRel();break;
      }
      delay(35);
    }
  }
  D.setTextColor(GRN);drB("Press M5 to Enter Base...",46,116);
  while(true){if(K.getSelPress()||K.getNextPress()||K.getPrevPress()){A.tone(600,80);wRel();return;}delay(30);}
}
function armoryDS2(){
  var c=0,rd=true;
  while(true){
    if(rd){
      D.fill(BLK);D.setTextSize(1);
      D.setTextColor(GLD);drB("UAC ARMORY",8,6);
      D.setTextColor(CYN);drB("CR:"+gS(0),165,6);
      D.drawLine(4,16,236,16,RED);

      if(c<4){
        var g=at(D_GUNS,c),ow=hasDGun(c),eq=(gS(1)===c);
        D.drawRect(8,22,224,68,eq?GRN:(ow?CYN:GLD));
        D.setTextSize(2);D.setTextColor(at(g,3));drB(at(g,0),14,28);
        D.setTextSize(1);D.setTextColor(WHT);
        drB("DAMAGE: "+at(g,1)+"  |  RANGE: "+at(g,2)+"m",14,52);
        D.setTextColor(eq?GRN:(ow?CYN:GLD));
        drB(eq?"[ EQUIPPED ]":(ow?"[ OWNED - M5 EQUIP ]":"PRICE: "+at(g,4)+" CR"),14,70);
      }else{
        var aCost=(gS(3)+1)*250;
        D.drawRect(8,22,224,68,GRN);D.setTextSize(2);D.setTextColor(GRN);drB("MARINE ARMOR",14,28);
        D.setTextSize(1);D.setTextColor(WHT);drB("LEVEL: "+gS(3)+"/5 (MAX HP: "+(100+gS(3)*30)+")",14,52);
        D.setTextColor(GLD);drB(gS(3)>=5?"MAX ARMOR!":"UPGRADE: "+aCost+" CR",14,70);
      }
      D.setTextColor(WHT);drB("BOT:Next | M5:Buy/Equip | PWR:Exit",14,116);
      rd=false;
    }
    if(K.getNextPress()){c=(c+1)%5;A.tone(320,20);rd=true;wRel();}
    if(K.getPrevPress()||K.getEscPress()){A.tone(250,40);wRel();return;}
    if(K.getSelPress()){
      wRel();
      if(c<4){
        var gn=at(D_GUNS,c);
        if(hasDGun(c)){sS(1,c);wrDS();A.tone(600,80);rd=true;}
        else if(gS(0)>=at(gn,4)){aS(0,-at(gn,4));sS(2,gS(2)|(1<<c));sS(1,c);wrDS();A.tone(750,120);rd=true;}
        else A.tone(110,90);
      }else if(gS(3)<5){
        var ac=(gS(3)+1)*250;
        if(gS(0)>=ac){aS(0,-ac);aS(3,1);wrDS();A.tone(700,110);rd=true;}else A.tone(110,90);
      }
    }
    delay(30);
  }
}

function ds2Menu(){
  var c=0,rd=true;
  while(true){
    var fl=Math.min(30,gS(4)+1),gCur=at(D_GUNS,gS(1));
    var it=[
      "ENTER FLOOR ("+fl+"/30)",
      "UAC ARMORY & WEAPONS",
      "RESET SAVE DATA",
      "EXIT TO BRUCE"
    ];
    if(rd){
      D.fill(BLK);D.drawRect(2,2,236,131,RED);D.setTextSize(1);
      D.setTextColor(GLD);drB("CR:"+gS(0),8,6);
      D.setTextColor(GRN);drB("KILLS:"+gS(5),78,6);
      D.setTextColor(at(gCur,3));drB(at(gCur,0),144,6);
      D.drawLine(4,16,236,16,RED);

      for(var i=0;i<4;i++){
        var y=26+i*24,col=(i===3)?RED:GLD;
        if(i===c){D.drawFillRect(12,y,216,20,col);D.setTextColor(BLK);drB("> "+at(it,i),18,y+6);}
        else{D.setTextColor(i===3?RED:WHT);drB("  "+at(it,i),18,y+6);}
      }
      rd=false;
    }
    if(K.getNextPress()){c=(c+1)%4;A.tone(300,20);rd=true;wRel();}
    if(K.getPrevPress()){c=(c+3)%4;A.tone(300,20);rd=true;wRel();}
    if(K.getSelPress()){
      A.tone(550,50);wRel();
      if(c===0)return"PLAY";
      if(c===1){armoryDS2();rd=true;}
      if(c===2){rstDS();wrDS();rd=true;}
      if(c===3)return"EXIT";
    }
    delay(30);
  }
}

function dsPause(){
  D.drawFillRect(45,38,150,60,BLK);D.drawRect(45,38,150,60,GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB("GAME PAUSED",86,46);
  D.setTextColor(WHT);drB("M5: Resume | PWR: Quit",54,70);wRel();
  while(true){
    if(K.getSelPress()){wRel();return false;}
    if(K.getPrevPress()||K.getEscPress()){wRel();return true;}
    delay(30);
  }
}

function playFloor3D(flIdx){
  var gn=at(D_GUNS,gS(1)),gDmg=at(gn,1),gRng=at(gn,2),gCol=at(gn,3);
  var mhp=100+gS(3)*30,hp=mhp,isBoss=((flIdx+1)%5===0);

  var px=1.5,py=1.5,pa=0.0;
  var spots=[[3.5,1.5],[7.5,1.5],[4.5,3.5],[8.5,4.5],[2.5,6.5],[6.5,6.5],[4.5,8.5],[8.5,8.5]];
  var eCnt=isBoss?3:Math.min(8,3+Math.floor(flIdx/4));
  var enms=[];
  for(var i=0;i<eCnt;i++){
    var sp=at(spots,i%spots.length);
    var bFlag=(isBoss&&i===eCnt-1);
    var ehp=bFlag?(180+flIdx*18):(28+flIdx*4);
    enms.push([at(sp,0),at(sp,1),ehp,ehp,bFlag]);
  }

  var recoil=0,flash=0,holdT=0,msg="",msgT=0,aimDist=99;
  function isWall(x,y){
    var ix=Math.floor(x),iy=Math.floor(y);
    if(ix<0||ix>=10||iy<0||iy>=10)return 1;
    return parseInt(MAP_STR.charAt(iy*10+ix),10);
  }

  while(hp>0&&enms.length>0){
    var rt=K.getNextPress(),lt=K.getPrevPress()||K.getEscPress(),act=K.getSelPress();
    if(rt&&lt){if(dsPause())return;}
    if(rt)pa+=0.15;
    if(lt)pa-=0.15;

    // Автоматическое движение вперёд с плавным скольжением вдоль стен
    if(aimDist>1.3){
      var spd=0.11;
      var nx=px+Math.cos(pa)*spd,ny=py+Math.sin(pa)*spd;
      if(isWall(nx,py)===0)px=nx;
      if(isWall(px,ny)===0)py=ny;
    }

    // Стрельба по нажатию или удержанию M5
    var shootNow=false;
    if(act){
      holdT++;
      if(holdT===1||holdT%6===0)shootNow=true;
    }else holdT=0;

    // 1. Потолок и пол
    D.drawFillRect(0,18,240,58,DGR);
    D.drawFillRect(0,76,240,59,DRD);

    // 2. Raycasting стен
    var zBuf=new Array(40);
    for(var r=0;r<40;r++){
      var rayA=(pa-0.52)+(r/40)*1.04;
      var rx=Math.cos(rayA),ry=Math.sin(rayA),dist=0.1,hit=0;
      while(hit===0&&dist<11){
        dist+=0.18;
        hit=isWall(px+rx*dist,py+ry*dist);
      }
      var perp=dist*Math.cos(rayA-pa);
      zBuf[r]=perp;
      var lineH=Math.min(116,Math.floor(110/Math.max(0.2,perp)));
      var yTop=76-Math.floor(lineH/2);
      var wCol=(hit===2)?(perp<4?RED:DRD):(perp<3.5?WHT:(perp<6.5?GRY:DGR));
      D.drawFillRect(r*6,yTop,6,lineH,wCol);
    }

    // 3. Отрисовка и ИИ демонов
    var aimTarget=-1;
    aimDist=99;
    for(var ei=enms.length-1;ei>=0;ei--){
      var e=at(enms,ei),dx=at(e,0)-px,dy=at(e,1)-py;
      var d=Math.sqrt(dx*dx+dy*dy);
      if(d>1.1&&d<7.5){
        var ex=at(e,0)-(dx/d)*0.05,ey=at(e,1)-(dy/d)*0.05;
        if(isWall(ex,ey)===0){e[0]=ex;e[1]=ey;}
      }else if(d<=1.1&&Math.random()<0.18){
        hp-=at(e,4)?14:7;A.tone(110,40);
      }

      var ang=Math.atan2(dy,dx)-pa;
      while(ang<-3.14)ang+=6.28;while(ang>3.14)ang-=6.28;
      if(Math.abs(ang)<0.6&&d>0.3){
        var sx=Math.floor((0.5+(ang/1.04))*240);
        var colIdx=Math.floor(sx/6);
        if(colIdx>=0&&colIdx<40&&d<at(zBuf,colIdx)){
          var sprH=Math.min(96,Math.floor(85/d));
          var sprW=Math.floor(sprH*0.7);
          var sy=76-Math.floor(sprH/2);
          var eCol=at(e,4)?PRP:RED;
          D.drawFillRect(sx-Math.floor(sprW/2),sy,sprW,sprH,eCol);
          D.drawFillRect(sx-Math.floor(sprW/3),sy-4,3,5,GLD);
          D.drawFillRect(sx+Math.floor(sprW/3)-3,sy-4,3,5,GLD);
          D.drawFillRect(sx-4,sy+Math.floor(sprH/4),3,3,GLD);
          D.drawFillRect(sx+2,sy+Math.floor(sprH/4),3,3,GLD);

          if(Math.abs(sx-120)<26&&d<=gRng&&d<aimDist){aimTarget=ei;aimDist=d;}
        }
      }
    }

    // 4. Выстрел
    if(shootNow){
      recoil=6;flash=2;A.tone(gS(1)===3?780:260,35);
      if(aimTarget!==-1){
        var tgt=at(enms,aimTarget);
        tgt[2]-=gDmg;
        if(at(tgt,2)<=0){
          var rw=at(tgt,4)?150:25;
          aS(0,rw);aS(5,1);msg="DEMON SLAIN +"+rw+"CR";msgT=14;
          enms.splice(aimTarget,1);A.tone(150,70);
        }
      }
    }

    // 5. Оружие в руках и прицел
    if(recoil>0)recoil--;
    D.drawLine(114,76,126,76,aimTarget!==-1?RED:GRN);
    D.drawLine(120,70,120,82,aimTarget!==-1?RED:GRN);
    if(flash>0){flash--;D.drawFillCircle(120,96,12,gCol);}
    D.drawFillRect(110,104+recoil,20,31,gCol);
    D.drawFillRect(114,98+recoil,12,8,WHT);

    // 6. Верхний HUD
    D.drawFillRect(0,0,240,18,BLK);D.setTextSize(1);
    D.setTextColor(hp<35?RED:GRN);drB("HP:"+Math.max(0,hp),6,5);
    D.setTextColor(GLD);drB("FL:"+(flIdx+1)+"/30",72,5);
    D.setTextColor(RED);drB("DEMONS:"+enms.length,148,5);
    if(msgT>0){msgT--;D.setTextColor(GLD);drB(msg,55,22);}

    delay(40);
  }

  if(hp>0){
    var fBon=(flIdx+1)*35+(isBoss?250:0);
    aS(0,fBon);if(gS(4)<30)aS(4,1);wrDS();
    D.fill(BLK);D.drawRect(10,16,220,102,GRN);D.setTextSize(2);
    D.setTextColor(GLD);drB("FLOOR CLEARED!",22,28);
    D.setTextSize(1);D.setTextColor(CYN);drB("BONUS: +"+fBon+" CREDITS",44,62);
    D.setTextColor(WHT);drB("SAVED TO /ds2_save.txt",42,84);
    A.tone(520,100);delay(110);A.tone(820,200);delay(2000);
  }else{
    wrDS();
    D.fill(BLK);D.drawRect(10,16,220,102,RED);D.setTextSize(2);
    D.setTextColor(RED);drB("YOU DIED",58,28);
    D.setTextSize(1);D.setTextColor(GLD);drB("UPGRADE GUNS IN ARMORY",36,68);
    A.tone(140,280);delay(2000);
  }
}

var DS_MODS=["ds2_1_data.js","ds2_2_save.js","ds2_3_intro.js","ds2_4_menu.js","ds2_5_3d.js"];
for(var i=0;i<DS_MODS.length;i++){
  require(DS_MODS[i]);
  if(typeof Duktape!=="undefined")Duktape.gc();
}

ldDS();
introDS2();
if(typeof Duktape!=="undefined")Duktape.gc();
loadDS2();
loreDS2();
if(typeof Duktape!=="undefined")Duktape.gc();

while(true){
  var md=ds2Menu();
  if(md==="EXIT"){
    wrDS();D.fill(BLK);D.setTextSize(2);D.setTextColor(GLD);drB("SAVED!",75,45);
    D.setTextSize(1);D.setTextColor(WHT);drB("Exiting to Bruce...",58,75);
    A.tone(300,80);delay(500);break;
  }
  playFloor3D(gS(4));
  if(typeof Duktape!=="undefined")Duktape.gc();
}
