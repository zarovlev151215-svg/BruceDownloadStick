var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");

var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(40,220,70),CYN=D.color(0,215,255);
var GLD=D.color(255,195,0),ORG=D.color(255,110,15),RED=D.color(230,30,30),PRP=D.color(180,45,230);
var BLU=D.color(30,110,240),GRY=D.color(75,80,90),DGR=D.color(32,35,42),ROAD=D.color(48,52,60);

var SAVE_FILE="/sta_save.txt";
function at(a,i){return a[i];}
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var pData={
  money:250,
  respect:0,
  missions:0,
  gun:1,       // 0=Fist, 1=Pistol, 2=UZI, 3=RPG
  ammo:45,
  maxHp:100,
  armor:0
};

function loadSave(){
  try{
    var f=(typeof S!=="undefined")?S:(typeof fs!=="undefined"?fs:null);
    if(!f)return;
    var raw=f.read(SAVE_FILE);
    if(raw&&raw.indexOf("|")!==-1){
      var p=raw.split("|");
      pData.money=parseInt(p[0],10)||250;
      pData.respect=parseInt(p[1],10)||0;
      pData.missions=parseInt(p[2],10)||0;
      pData.gun=parseInt(p[3],10)||1;
      pData.ammo=parseInt(p[4],10)||45;
      pData.maxHp=parseInt(p[5],10)||100;
      pData.armor=parseInt(p[6],10)||0;
    }
  }catch(e){}
}

function writeSave(){
  try{
    var f=(typeof S!=="undefined")?S:(typeof fs!=="undefined"?fs:null);
    if(!f)return;
    var str=pData.money+"|"+pData.respect+"|"+pData.missions+"|"+pData.gun+"|"+pData.ammo+"|"+pData.maxHp+"|"+pData.armor;
    if(f.remove)try{f.remove(SAVE_FILE);}catch(e0){}
    f.write(SAVE_FILE,str);
  }catch(e){}
}

// Заставка в стиле Rockstar (золотой квадрат с буквой S + звезда)
function playIntro(){
  D.fill(BLK);
  // Анимация появления золотого логотипа
  for(var step=1;step<=10;step++){
    D.fill(BLK);
    var sz=step*5;
    var x0=120-Math.floor(sz/2),y0=42-Math.floor(sz/2);
    D.drawFillRect(x0,y0,sz,sz,GLD);
    D.drawRect(x0-2,y0-2,sz+4,sz+4,WHT);
    if(step>=6){
      D.setTextSize(3);D.setTextColor(BLK);
      drB("S",112,28);
      D.setTextSize(1);D.setTextColor(WHT);
      drB("*",135,44);
    }
    A.tone(220+step*45,25);
    delay(45);
  }
  D.setTextSize(1);D.setTextColor(GLD);
  drB("RAINBOWSKY GAMES PRESENTS",44,76);
  D.setTextSize(2);D.setTextColor(WHT);
  drB("STICK THEFT AUTO",24,94);
  A.tone(660,120);delay(150);A.tone(880,220);
  delay(1400);

  // Экран загрузки города
  D.fill(BLK);D.drawRect(6,6,228,123,GLD);D.setTextSize(1);
  D.setTextColor(GLD);drB("LOADING LIBERTY STICK CITY...",28,34);
  D.drawRect(24,58,192,12,WHT);
  var tips=["Tip: Hold M5 to steal cars!","Tip: Spray shop clears Wanted!","Tip: Answer ringing phones!","Tip: Destroy police cars for $$"];
  for(var l=1;l<=24;l++){
    var pct=Math.floor((l/24)*100);
    D.drawFillRect(26,60,Math.floor((l/24)*188),8,GLD);
    D.drawFillRect(104,76,40,10,BLK);
    D.setTextColor(CYN);drB(pct+"%",108,77);
    if(l%6===1){
      D.drawFillRect(16,96,208,12,BLK);
      D.setTextColor(WHT);drB(at(tips,Math.floor(l/6)%4),22,98);
    }
    delay(45);
  }
  delay(300);

  // Предыстория (Story Intro)
  D.fill(BLK);D.drawRect(4,4,232,127,ORG);D.setTextSize(1);
  D.setTextColor(GLD);drB("PROLOGUE: NEW ARRIVAL",50,12);
  D.drawLine(10,24,230,24,DGR);
  D.setTextColor(WHT);
  drB("You just arrived in Stick City",14,32);
  drB("with $250 and an old pistol.",14,44);
  D.setTextColor(CYN);
  drB("Local gangs run the streets,",14,60);
  drB("and cops shoot on sight.",14,72);
  D.setTextColor(GRN);
  drB("Steal rides, do phone jobs,",14,88);
  drB("and become the Boss of the City!",14,100);
  D.setTextColor(GLD);drB("[PRESS M5 TO ENTER CITY]",46,116);
  wRel();
  while(!K.getSelPress()&&!K.getNextPress()&&!K.getPrevPress()){delay(30);}
  A.tone(540,60);wRel();
}
// Карта города 32x32 тайла (каждый тайл 24x24 пикселя -> город 768x768)
// 0=Асфальт, 1=Здание красное, 2=Здание синее, 3=Парк/трава, 4=Гараж Pay'n'Spray, 5=Оружейная, 6=Телефон миссий
var MAP_SZ=32;
var TILE=24;
var cityMap=[];

var GUNS=[
  ["FISTS",0,999,18,16,GRY],
  ["PISTOL",150,40,35,95,WHT],
  ["MICRO UZI",450,120,28,110,CYN],
  ["ROCKET RPG",1200,12,120,140,ORG]
];

function buildCity(){
  cityMap=[];
  for(var y=0;y<MAP_SZ;y++){
    var row=[];
    for(var x=0;x<MAP_SZ;x++){
      // Границы города — глухие стены
      if(x===0||y===0||x===MAP_SZ-1||y===MAP_SZ-1){
        row.push(2);
      }else if(x%4===0||y%4===0){
        // Сетка дорог каждые 4 тайла
        row.push(0);
      }else{
        // Кварталы внутри дорог
        var h=(x*7+y*13)%11;
        if(h===0||h===1)row.push(3); // Парк
        else if(h%2===0)row.push(1); // Здание 1
        else row.push(2);            // Здание 2
      }
    }
    cityMap.push(row);
  }
  // Специальные точки рядом с дорогами
  cityMap[3][4]=4;   // Pay'n'Spray Гараж (сброс розыска)
  cityMap[4][7]=5;   // Оружейный магазин Ammu-Nation
  cityMap[8][3]=6;   // Телефонная будка миссий #1
  cityMap[12][15]=6; // Телефонная будка миссий #2
  cityMap[20][8]=4;  // Второй гараж
  cityMap[16][23]=5; // Вторая оружейная
  cityMap[24][20]=6; // Телефонная будка миссий #3
}

function isWalkable(wx,wy,isCar){
  var tx=Math.floor(wx/TILE),ty=Math.floor(wy/TILE);
  if(tx<0||ty<0||tx>=MAP_SZ||ty>=MAP_SZ)return false;
  var t=cityMap[ty][tx];
  if(t===0||t===4||t===5||t===6)return true;
  if(t===3&&!isCar)return true; // Пешком можно по парку
  return false;
}

// Состояние игрока и сущностей
var pl={x:4*TILE+12,y:4*TILE+12,ang:0,hp:100,inCar:-1,wanted:0,wTimer:0,cd:0};
var cars=[];
var peds=[];
var bullets=[];
var mission={active:false,type:0,tx:0,ty:0,timer:0,reward:0,desc:""};
var msgText="",msgTimer=0;

function showMsg(txt,sec){
  msgText=txt;
  msgTimer=Math.floor(sec*20);
}

function initEntities(){
  cars=[];
  // Типы машин: 0=Спорткар(RED), 1=Такси(GLD), 2=Фургон(BLU), 3=Полиция(WHT/BLU)
  var cSpawns=[
    [4,6,0,0],[8,10,1,1],[12,6,2,2],[16,12,0,0],
    [20,16,1,1],[24,20,2,2],[8,22,0,0],[20,6,1,1],
    [12,18,3,3],[24,10,3,3]
  ];
  for(var i=0;i<cSpawns.length;i++){
    var s=at(cSpawns,i);
    var tp=s[2];
    var spd=(tp===0)?4.4:(tp===3?4.1:(tp===1?3.6:2.9));
    var mhp=(tp===2)?180:(tp===3?140:100);
    cars.push({
      x:s[0]*TILE+12,y:s[1]*TILE+12,ang:s[3]*1.57,
      type:tp,spd:spd,hp:mhp,maxHp:mhp,aiDir:s[3],aiTimer:30
    });
  }

  peds=[];
  for(var j=0;j<14;j++){
    var px=((j*3+4)%28)*TILE+12;
    var py=((j*5+4)%28)*TILE+12;
    peds.push({x:px,y:py,ang:0,hp:30,isCop:(j%4===0),timer:20});
  }
  bullets=[];
}

function openWeaponShop(){
  var sel=0,rd=true;
  while(true){
    if(rd){
      D.fill(BLK);D.drawRect(4,4,232,127,CYN);D.setTextSize(1);
      D.setTextColor(GLD);drB("AMMU-NATION SHOP",14,10);
      D.setTextColor(GRN);drB("$"+pData.money,182,10);
      D.drawLine(8,22,232,22,DGR);

      var items=[
        "1. PISTOL +40 AMMO ($150)",
        "2. MICRO UZI +120 ($450)",
        "3. ROCKET RPG +12 ($1200)",
        "4. BODY ARMOR +100 ($200)",
        "5. EXIT SHOP"
      ];
      for(var i=0;i<items.length;i++){
        var y=28+i*17;
        if(i===sel){
          D.drawFillRect(10,y,220,15,CYN);D.setTextColor(BLK);
          drB("> "+at(items,i),14,y+4);
        }else{
          D.setTextColor(i===4?RED:WHT);
          drB("  "+at(items,i),14,y+4);
        }
      }
      D.setTextColor(WHT);drB("TOP:Up | BOT:Down | M5:Buy",26,118);
      rd=false;
    }
    if(K.getNextPress()){sel=(sel+1)%5;A.tone(340,20);rd=true;wRel();}
    if(K.getPrevPress()){sel=(sel+4)%5;A.tone(340,20);rd=true;wRel();}
    if(K.getEscPress()){wRel();return;}
    if(K.getSelPress()){
      wRel();
      if(sel===4){A.tone(260,30);return;}
      var cost=(sel===0)?150:(sel===1?450:(sel===2?1200:200));
      if(pData.money>=cost){
        pData.money-=cost;
        if(sel<3){pData.gun=sel+1;pData.ammo+=at(at(GUNS,sel+1),2);}
        else{pData.armor=100;pl.hp=pData.maxHp;}
        writeSave();A.tone(750,80);showMsg("PURCHASED!",1.5);
      }else{
        A.tone(150,120);
      }
      rd=true;
    }
    delay(30);
  }
}
function startPhoneMission(){
  if(mission.active){
    showMsg("FINISH CURRENT JOB!",2);
    return;
  }
  var mType=(pData.missions)%3;
  mission.active=true;
  mission.type=mType;
  mission.timer=900; // 45 секунд (при 20 FPS)
  if(mType===0){
    mission.tx=24*TILE+12;mission.ty=24*TILE+12;
    mission.reward=300;
    mission.desc="DELIVER PACKAGE TO SE!";
  }else if(mType===1){
    mission.tx=8*TILE+12;mission.ty=24*TILE+12;
    mission.reward=450;
    mission.desc="STEAL & DRIVE TO SW!";
  }else{
    mission.tx=24*TILE+12;mission.ty=8*TILE+12;
    mission.reward=600;
    mission.desc="ESCAPE COPS TO NE!";
    pl.wanted=Math.max(pl.wanted,2);
  }
  A.tone(520,60);delay(60);A.tone(680,90);
  showMsg(mission.desc,3);
}

function addWanted(stars){
  pl.wanted=Math.min(5,pl.wanted+stars);
  pl.wTimer=400;
}

function fireWeapon(){
  if(pl.cd>0)return;
  var g=at(GUNS,pData.gun);
  if(pData.gun>0&&pData.ammo<=0){
    pData.gun=0;
    g=at(GUNS,0);
  }
  if(pData.gun>0)pData.ammo--;
  pl.cd=(pData.gun===2)?4:10;

  var bx=pl.x+Math.cos(pl.ang)*10;
  var by=pl.y+Math.sin(pl.ang)*10;
  bullets.push({
    x:bx,y:by,
    vx:Math.cos(pl.ang)*8.5,
    vy:Math.sin(pl.ang)*8.5,
    dmg:g[3],life:Math.floor(g[4]/8),
    isRpg:(pData.gun===3)
  });
  A.tone(pData.gun===3?160:(pData.gun===2?520:380),25);
  if(pData.gun>0)addWanted(0.25);
}

function toggleVehicle(){
  if(pl.inCar!==-1){
    // Выход из машины
    var c=at(cars,pl.inCar);
    pl.x=c.x-Math.sin(c.ang)*14;
    pl.y=c.y+Math.cos(c.ang)*14;
    if(!isWalkable(pl.x,pl.y,false)){pl.x=c.x;pl.y=c.y;}
    pl.inCar=-1;
    A.tone(300,40);
    showMsg("ON FOOT",1);
    return;
  }
  // Поиск ближайшей машины для угона
  var best=-1,bestD=28;
  for(var i=0;i<cars.length;i++){
    var car=at(cars,i);
    if(car.hp<=0)continue;
    var d=Math.hypot(car.x-pl.x,car.y-pl.y);
    if(d<bestD){bestD=d;best=i;}
  }
  if(best!==-1){
    pl.inCar=best;
    var stolen=at(cars,best);
    pl.ang=stolen.ang;
    A.tone(480,50);delay(40);A.tone(620,60);
    if(stolen.type===3){
      addWanted(2);
      showMsg("COP CAR STOLEN! +2*",2);
    }else{
      addWanted(0.5);
      var cNames=["SPORTS CAR","YELLOW CAB","HEAVY VAN","POLICE CRUISER"];
      showMsg("STOLE "+at(cNames,stolen.type),1.5);
    }
  }
}

function updateWorld(nitro){
  if(pl.cd>0)pl.cd--;
  if(msgTimer>0)msgTimer--;

  // Снижение уровня розыска со временем, если не нарушать
  if(pl.wanted>0){
    pl.wTimer--;
    if(pl.wTimer<=0){
      pl.wanted=Math.max(0,Math.floor(pl.wanted)-1);
      pl.wTimer=350;
    }
  }

  // Движение игрока (в машине или пешком)
  if(pl.inCar!==-1){
    var myCar=at(cars,pl.inCar);
    var spd=myCar.spd*(nitro?1.45:1.0);
    var nx=myCar.x+Math.cos(myCar.ang)*spd;
    var ny=myCar.y+Math.sin(myCar.ang)*spd;
    if(isWalkable(nx,ny,true)){
      myCar.x=nx;myCar.y=ny;
    }else{
      myCar.hp-=2;
      A.tone(120,20);
    }
    pl.x=myCar.x;pl.y=myCar.y;pl.ang=myCar.ang;
    if(myCar.hp<=0){
      pl.inCar=-1;pl.hp-=35;
      A.tone(90,180);
      showMsg("CAR WRECKED!",2);
    }
  }else{
    var walkSpd=2.3;
    var wx=pl.x+Math.cos(pl.ang)*walkSpd;
    var wy=pl.y+Math.sin(pl.ang)*walkSpd;
    if(isWalkable(wx,wy,false)){pl.x=wx;pl.y=wy;}
  }

  // Проверка спец-тайлов под игроком (Гараж, Магазин, Телефон)
  var ptx=Math.floor(pl.x/TILE),pty=Math.floor(pl.y/TILE);
  if(ptx>=0&&pty>=0&&ptx<MAP_SZ&&pty<MAP_SZ){
    var tileHere=cityMap[pty][ptx];
    if(tileHere===4&&pl.inCar!==-1){
      var rc=at(cars,pl.inCar);
      if(pl.wanted>0||rc.hp<rc.maxHp){
        if(pData.money>=100){
          pData.money-=100;pl.wanted=0;rc.hp=rc.maxHp;
          writeSave();A.tone(720,90);
          showMsg("PAY'N'SPRAY: CLEAN! -$100",2);
        }else{
          showMsg("NEED $100 FOR SPRAY!",1.5);
        }
      }
    }else if(tileHere===5&&pl.inCar===-1){
      openWeaponShop();
      pl.y+=14;
    }else if(tileHere===6&&!mission.active){
      startPhoneMission();
    }
  }

  // Проверка выполнения миссии
  if(mission.active){
    mission.timer--;
    if(Math.hypot(pl.x-mission.tx,pl.y-mission.ty)<24){
      mission.active=false;
      pData.money+=mission.reward;
      pData.respect+=10;
      pData.missions++;
      pl.wanted=0;
      writeSave();
      A.tone(580,70);delay(60);A.tone(860,140);
      showMsg("MISSION PASSED! +$"+mission.reward,3);
    }else if(mission.timer<=0){
      mission.active=false;
      A.tone(140,160);
      showMsg("MISSION FAILED: TIME UP!",2.5);
    }
  }

  // Обновление трафика и полицейских машин
  for(var i=0;i<cars.length;i++){
    if(i===pl.inCar)continue;
    var c=at(cars,i);
    if(c.hp<=0){
      // Респавн взорванной машины вдалеке
      if(Math.hypot(c.x-pl.x,c.y-pl.y)>180){c.hp=c.maxHp;}
      continue;
    }
    if(c.type===3&&pl.wanted>=1){
      // Полицейская погоня за игроком
      var angToPl=Math.atan2(pl.y-c.y,pl.x-c.x);
      c.ang=angToPl;
      var cx=c.x+Math.cos(c.ang)*(c.spd*0.85);
      var cy=c.y+Math.sin(c.ang)*(c.spd*0.85);
      if(isWalkable(cx,cy,true)){c.x=cx;c.y=cy;}
      if(Math.hypot(c.x-pl.x,c.y-pl.y)<18){
        if(pl.inCar!==-1)at(cars,pl.inCar).hp-=1;
        else pl.hp-=1;
      }
    }else{
      // Обычный городской трафик
      c.aiTimer--;
      var tx=c.x+Math.cos(c.ang)*(c.spd*0.55);
      var ty=c.y+Math.sin(c.ang)*(c.spd*0.55);
      if(isWalkable(tx,ty,true)&&c.aiTimer>0){
        c.x=tx;c.y=ty;
      }else{
        c.aiDir=(c.aiDir+1)%4;
        c.ang=c.aiDir*1.5708;
        c.aiTimer=35+(i*7)%30;
      }
    }
  }

  // Пешеходы и копы
  for(var j=0;j<peds.length;j++){
    var pd=at(peds,j);
    if(pd.hp<=0){
      if(Math.hypot(pd.x-pl.x,pd.y-pl.y)>160)pd.hp=30;
      continue;
    }
    // Если игрок на машине сбил пешехода
    if(pl.inCar!==-1&&Math.hypot(pd.x-pl.x,pd.y-pl.y)<12){
      pd.hp=0;pData.money+=15;addWanted(pd.isCop?1.5:0.5);
      A.tone(200,30);
      continue;
    }
    pd.timer--;
    if(pd.isCop&&pl.wanted>=1&&Math.hypot(pd.x-pl.x,pd.y-pl.y)<130){
      pd.ang=Math.atan2(pl.y-pd.y,pl.x-pd.x);
      if(Math.hypot(pd.x-pl.x,pd.y-pl.y)<22&&pl.inCar===-1)pl.hp-=1;
    }else if(pd.timer<=0){
      pd.ang=((j+pl.cd)%4)*1.5708;
      pd.timer=25;
    }
    var npx=pd.x+Math.cos(pd.ang)*1.1;
    var npy=pd.y+Math.sin(pd.ang)*1.1;
    if(isWalkable(npx,npy,false)){pd.x=npx;pd.y=npy;}
  }

  // Пули и взрывы
  for(var b=bullets.length-1;b>=0;b--){
    var bl=at(bullets,b);
    bl.x+=bl.vx;bl.y+=bl.vy;bl.life--;
    var hit=false;
    if(!isWalkable(bl.x,bl.y,false))hit=true;
    for(var p=0;p<peds.length;p++){
      var tgt=at(peds,p);
      if(tgt.hp>0&&Math.hypot(bl.x-tgt.x,bl.y-tgt.y)<10){
        tgt.hp-=bl.dmg;hit=true;
        if(tgt.hp<=0){pData.money+=25;addWanted(tgt.isCop?1.5:0.5);}
      }
    }
    for(var ci=0;ci<cars.length;ci++){
      if(ci===pl.inCar)continue;
      var cTgt=at(cars,ci);
      if(cTgt.hp>0&&Math.hypot(bl.x-cTgt.x,bl.y-cTgt.y)<14){
        cTgt.hp-=bl.dmg;hit=true;
        if(cTgt.hp<=0){pData.money+=75;addWanted(1);A.tone(110,120);}
      }
    }
    if(hit||bl.life<=0)bullets.splice(b,1);
  }
}
function renderCity(frame){
  var camX=Math.floor(pl.x-120);
  var camY=Math.floor(pl.y-67);

  var startTx=Math.max(0,Math.floor(camX/TILE));
  var endTx=Math.min(MAP_SZ-1,Math.floor((camX+240)/TILE)+1);
  var startTy=Math.max(0,Math.floor(camY/TILE));
  var endTy=Math.min(MAP_SZ-1,Math.floor((camY+135)/TILE)+1);

  for(var ty=startTy;ty<=endTy;ty++){
    for(var tx=startTx;tx<=endTx;tx++){
      var t=cityMap[ty][tx];
      var sx=tx*TILE-camX,sy=ty*TILE-camY;
      if(t===0){
        D.drawFillRect(sx,sy,TILE,TILE,ROAD);
        if(tx%4===0&&ty%4===0){
          D.drawRect(sx+2,sy+2,TILE-4,TILE-4,GRY);
        }else if(tx%4===0){
          D.drawLine(sx+12,sy+4,sx+12,sy+20,WHT);
        }else{
          D.drawLine(sx+4,sy+12,sx+20,sy+12,WHT);
        }
      }else if(t===1){
        D.drawFillRect(sx,sy,TILE,TILE,RED);
        D.drawRect(sx+2,sy+2,TILE-4,TILE-4,ORG);
      }else if(t===2){
        D.drawFillRect(sx,sy,TILE,TILE,DGR);
        D.drawRect(sx+1,sy+1,TILE-2,TILE-2,CYN);
      }else if(t===3){
        D.drawFillRect(sx,sy,TILE,TILE,GRN);
      }else if(t===4){
        D.drawFillRect(sx,sy,TILE,TILE,PRP);
        D.setTextSize(1);D.setTextColor(WHT);drB("FIX",sx+3,sy+8);
      }else if(t===5){
        D.drawFillRect(sx,sy,TILE,TILE,BLU);
        D.setTextSize(1);D.setTextColor(GLD);drB("GUN",sx+3,sy+8);
      }else if(t===6){
        D.drawFillRect(sx,sy,TILE,TILE,GLD);
        D.setTextSize(1);D.setTextColor(BLK);drB("TEL",sx+3,sy+8);
      }
    }
  }

  if(mission.active){
    var mx=Math.floor(mission.tx-camX),my=Math.floor(mission.ty-camY);
    if(mx>0&&mx<240&&my>0&&my<135){
      D.drawRect(mx-8,my-8,16,16,(frame%4<2)?GLD:RED);
    }else{
      var aM=Math.atan2(mission.ty-pl.y,mission.tx-pl.x);
      var rx=120+Math.floor(Math.cos(aM)*105);
      var ry=67+Math.floor(Math.sin(aM)*52);
      D.drawFillRect(rx-3,ry-3,6,6,GLD);
    }
  }

  for(var j=0;j<peds.length;j++){
    var pd=at(peds,j);
    if(pd.hp<=0)continue;
    var px=Math.floor(pd.x-camX),py=Math.floor(pd.y-camY);
    if(px>-10&&px<250&&py>-10&&py<145){
      D.drawFillRect(px-2,py-2,5,5,pd.isCop?BLU:ORG);
    }
  }

  for(var i=0;i<cars.length;i++){
    var c=at(cars,i);
    if(c.hp<=0)continue;
    var cx=Math.floor(c.x-camX),cy=Math.floor(c.y-camY);
    if(cx>-20&&cx<260&&cy>-20&&cy<155){
      var col=(c.type===0)?RED:(c.type===1?GLD:(c.type===2?BLU:WHT));
      var horiz=(Math.abs(Math.cos(c.ang))>0.7);
      var cw=horiz?16:10,ch=horiz?10:16;
      D.drawFillRect(cx-Math.floor(cw/2),cy-Math.floor(ch/2),cw,ch,col);
      D.drawRect(cx-Math.floor(cw/2),cy-Math.floor(ch/2),cw,ch,BLK);
      if(c.type===3){
        D.drawFillRect(cx-2,cy-2,4,4,(frame%4<2)?RED:BLU);
      }
    }
  }

  if(pl.inCar===-1){
    D.drawFillRect(117,64,6,6,GRN);
    D.drawLine(120,67,120+Math.floor(Math.cos(pl.ang)*8),67+Math.floor(Math.sin(pl.ang)*8),WHT);
  }

  for(var b=0;b<bullets.length;b++){
    var bl=at(bullets,b);
    var bx=Math.floor(bl.x-camX),by=Math.floor(bl.y-camY);
    D.drawFillRect(bx-1,by-1,3,3,bl.isRpg?ORG:GLD);
  }

  D.drawFillRect(0,0,240,13,BLK);
  D.setTextSize(1);
  D.setTextColor(GRN);drB("$"+pData.money,4,3);
  D.setTextColor(RED);drB("HP:"+pl.hp,62,3);

  var gName=at(at(GUNS,pData.gun),0);
  D.setTextColor(CYN);drB(gName+(pData.gun>0?":"+pData.ammo:""),112,3);

  var stars=Math.floor(pl.wanted);
  if(stars>0){
    var stStr="";
    for(var s=0;s<stars;s++)stStr+="*";
    D.setTextColor((frame%4<2)?GLD:RED);
    drB(stStr,198,3);
  }

  if(mission.active){
    D.drawFillRect(0,123,240,12,BLK);
    D.setTextColor(GLD);drB("TIME:"+Math.ceil(mission.timer/20)+"s | "+mission.desc,4,125);
  }else if(msgTimer>0){
    D.drawFillRect(0,123,240,12,BLK);
    D.setTextColor(WHT);drB(msgText,8,125);
  }
}
function startGameLoop(){
  buildCity();
  initEntities();
  pl.x=4*TILE+12;pl.y=4*TILE+12;pl.hp=pData.maxHp;pl.inCar=-1;pl.wanted=0;
  mission.active=false;
  showMsg("HOLD M5:CAR | SHORT M5:FIRE",3);

  var frame=0;
  var holdTicks=0;

  while(true){
    frame++;
    if(K.getEscPress()){
      writeSave();
      wRel();
      return;
    }

    // Поворот влево (TOP) и вправо (BOT)
    if(K.getPrevPress()){
      pl.ang-=0.24;
    }
    if(K.getNextPress()){
      pl.ang+=0.24;
    }

    // Обработка кнопки M5: короткое нажатие = выстрел, удержание = вход/выход из машины
    var nitro=false;
    if(K.getSelPress()){
      holdTicks++;
      if(pl.inCar!==-1&&holdTicks<10)nitro=true;
      if(holdTicks===10){
        toggleVehicle();
      }
    }else{
      if(holdTicks>0&&holdTicks<10){
        fireWeapon();
      }
      holdTicks=0;
    }

    // Звук полицейской сирены при розыске
    if(pl.wanted>=1&&frame%16===0){
      A.tone((frame%32===0)?680:520,30);
    }

    updateWorld(nitro);
    renderCity(frame);

    // Проверка смерти персонажа (WASTED)
    if(pl.hp<=0){
      var fine=Math.min(pData.money,100);
      pData.money-=fine;
      writeSave();
      D.fill(BLK);D.drawRect(14,26,212,82,RED);
      D.setTextSize(3);D.setTextColor(RED);drB("WASTED!",56,38);
      D.setTextSize(1);D.setTextColor(WHT);drB("HOSPITAL BILL: -$"+fine,60,74);
      D.setTextColor(GLD);drB("PRESS M5 TO CONTINUE",54,92);
      A.tone(180,180);delay(160);A.tone(110,300);
      wRel();
      while(!K.getSelPress()&&!K.getNextPress()&&!K.getPrevPress()){delay(30);}
      wRel();
      return;
    }

    delay(45);
  }
}

// Старт игры
loadSave();
playIntro();

var mSel=0,mRd=true;
while(true){
  if(mRd){
    D.fill(BLK);D.drawRect(2,2,236,131,GLD);D.setTextSize(1);
    D.setTextColor(GLD);drB("STICK THEFT AUTO",58,8);
    D.setTextColor(GRN);drB("$"+pData.money+" | JOBS:"+pData.missions,56,20);
    D.drawLine(6,31,234,31,DGR);

    var mOpts=["1. PLAY LIBERTY CITY","2. WEAPON & ARMOR SHOP","3. RESET SAVE DATA","4. EXIT TO OS"];
    for(var i=0;i<mOpts.length;i++){
      var y=38+i*19;
      if(i===mSel){
        D.drawFillRect(12,y,216,16,i===3?RED:GLD);
        D.setTextColor(i===3?WHT:BLK);
        drB("> "+at(mOpts,i),18,y+4);
      }else{
        D.setTextColor(i===3?RED:WHT);
        drB("  "+at(mOpts,i),18,y+4);
      }
    }
    D.setTextColor(CYN);drB("TOP:Up | BOT:Down | M5:Select",24,119);
    mRd=false;
  }

  if(K.getNextPress()){mSel=(mSel+1)%4;A.tone(340,20);mRd=true;wRel();}
  if(K.getPrevPress()){mSel=(mSel+3)%4;A.tone(340,20);mRd=true;wRel();}
  if(K.getEscPress()){wRel();break;}
  if(K.getSelPress()){
    wRel();
    if(mSel===0){
      A.tone(600,60);
      startGameLoop();
      mRd=true;
    }else if(mSel===1){
      A.tone(520,40);
      openWeaponShop();
      mRd=true;
    }else if(mSel===2){
      pData={money:250,respect:0,missions:0,gun:1,ammo:45,maxHp:100,armor:0};
      writeSave();
      A.tone(220,100);
      D.fill(BLK);D.setTextColor(RED);drB("SAVE DATA RESET!",68,60);delay(800);
      mRd=true;
    }else{
      A.tone(240,50);
      break;
    }
  }
  delay(30);
}
