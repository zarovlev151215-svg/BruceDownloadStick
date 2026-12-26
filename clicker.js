var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");

var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,220,70),CYN=D.color(0,215,255);
var GLD=D.color(255,205,0),ORG=D.color(255,115,15),RED=D.color(230,30,30),PRP=D.color(185,45,230);
var DGR=D.color(24,28,36),YLW=D.color(255,245,100),GRY=D.color(85,90,100);

var SAVE_FILE="/clicker_save.txt";
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var coins=0;
var totalCoins=0;
var perClick=1;
var perSec=0;
var mult=1;
var lvl=[0,0,0,0,0];

// [Название, Базовая_цена, +Клик, +Авто/сек, Цвет]
var UPG_NAME=["USB MINER","GTX 1060 RIG","RTX 4090 FARM","ASIC MINER","QUANTUM NODE"];
var UPG_BASE=[15,50,250,900,3500];
var UPG_CLK=[1,0,12,0,75];
var UPG_SEC=[0,3,0,25,100];
var UPG_COL=[CYN,GRN,ORG,PRP,GLD];

function fmtNum(n){
  n=Math.floor(n);
  if(n>=1000000000)return (n/1000000000).toFixed(2)+"B";
  if(n>=1000000)return (n/1000000).toFixed(2)+"M";
  if(n>=10000)return (n/1000).toFixed(1)+"K";
  return String(n);
}

function getPrice(idx){
  var p=UPG_BASE[idx];
  var lv=lvl[idx];
  for(var i=0;i<lv;i++){
    p=Math.floor(p*1.42);
  }
  return p;
}

function getPrestigeReq(){
  return 10000*mult;
}

function loadGame(){
  try{
    var f=(typeof S!=="undefined")?S:(typeof fs!=="undefined"?fs:null);
    if(!f)return;
    var raw=f.read(SAVE_FILE);
    if(raw&&raw.indexOf("|")!==-1){
      var p=raw.split("|");
      coins=parseFloat(p[0])||0;
      totalCoins=parseFloat(p[1])||0;
      perClick=parseInt(p[2],10)||1;
      perSec=parseInt(p[3],10)||0;
      mult=parseInt(p[4],10)||1;
      if(p[5]){
        var ls=p[5].split(",");
        for(var i=0;i<5;i++)lvl[i]=parseInt(ls[i],10)||0;
      }
    }
  }catch(e){}
}

function saveGame(){
  try{
    var f=(typeof S!=="undefined")?S:(typeof fs!=="undefined"?fs:null);
    if(!f)return;
    var data=Math.floor(coins)+"|"+Math.floor(totalCoins)+"|"+perClick+"|"+perSec+"|"+mult+"|"+lvl.join(",");
    if(f.remove)try{f.remove(SAVE_FILE);}catch(e0){}
    f.write(SAVE_FILE,data);
  }catch(e){}
}

function drawMineFrame(){
  D.fill(BLK);
  D.drawRect(2,2,236,131,GLD);
  D.drawFillRect(2,2,236,16,GLD);
  D.setTextSize(1);D.setTextColor(BLK);
  drB("CRYPTO MINER TYCOON",10,6);
  drB("x"+mult,204,6);

  D.drawLine(6,44,234,44,DGR);
  D.drawRect(12,104,216,6,GRY);
  D.setTextColor(WHT);
  drB("M5:MINE | BOT:SHOP | TOP:EXIT",16,118);
}

function drawMineStats(pressed,popTxt,pumpLeft){
  D.drawFillRect(6,20,228,22,BLK);
  D.setTextSize(2);D.setTextColor(GRN);
  drB("$"+fmtNum(coins),10,22);

  D.setTextSize(1);D.setTextColor(CYN);
  var effMult=mult*(pumpLeft>0?3:1);
  drB("+"+fmtNum(perClick*effMult)+"/clk",144,20);
  D.setTextColor(ORG);
  drB("+"+fmtNum(perSec*mult)+"/sec",144,31);

  // Зона монеты и статуса Pump
  D.drawFillRect(10,46,220,56,BLK);

  if(pumpLeft>0){
    D.setTextSize(1);D.setTextColor(YLW);
    drB("PUMP x3!",12,52);
    D.setTextColor(RED);
    drB(pumpLeft+"s",12,64);
  }

  var r=pressed?21:25;
  var cCol=(pumpLeft>0)?YLW:GLD;
  D.drawFillCircle(120,74,r,cCol);
  D.drawCircle(120,74,r+2,WHT);
  D.drawCircle(120,74,r-4,ORG);
  D.setTextSize(2);D.setTextColor(BLK);
  drB("B",115,67);

  if(popTxt!==""){
    D.setTextSize(1);D.setTextColor(YLW);
    drB(popTxt,154,54);
  }

  // Прогресс-бар до Престижа
  var req=getPrestigeReq();
  var fillW=Math.min(214,Math.floor((coins/req)*214));
  D.drawFillRect(13,105,214,4,BLK);
  if(fillW>0){
    D.drawFillRect(13,105,fillW,4,PRP);
  }
}

function drawShopScreen(sel){
  D.fill(BLK);
  D.drawRect(2,2,236,131,CYN);
  D.setTextSize(1);
  D.setTextColor(CYN);drB("UPGRADE SHOP",10,6);
  D.setTextColor(GRN);drB("$"+fmtNum(coins),152,6);
  D.drawLine(4,16,236,16,CYN);

  var totalItems=7; // 0..4 = апгрейды, 5 = Prestige, 6 = Back
  var start=sel-1;
  if(start<0)start=0;
  if(start>3)start=3;

  for(var k=0;k<4;k++){
    var i=start+k;
    var y=21+k*23;
    if(i<5){
      var pr=getPrice(i);
      var can=(coins>=pr);
      var col=can?UPG_COL[i]:GRY;
      var bonus=(UPG_CLK[i]>0)?("+"+UPG_CLK[i]+"/clk"):("+"+UPG_SEC[i]+"/sec");
      if(i===sel){
        D.drawFillRect(8,y,224,20,col);
        D.setTextColor(BLK);
        drB("> "+UPG_NAME[i]+" [Lv."+lvl[i]+"]",12,y+2);
        drB("$"+fmtNum(pr)+" ("+bonus+")",12,y+11);
      }else{
        D.setTextColor(can?WHT:GRY);
        drB("  "+UPG_NAME[i]+" [Lv."+lvl[i]+"]",12,y+2);
        D.setTextColor(can?GRN:RED);
        drB("$"+fmtNum(pr),168,y+6);
      }
    }else if(i===5){
      var req=getPrestigeReq();
      var canP=(coins>=req);
      if(i===sel){
        D.drawFillRect(8,y,224,20,canP?PRP:GRY);
        D.setTextColor(WHT);
        drB("> PRESTIGE REBOOT (x"+(mult*2)+")",12,y+2);
        drB("Need: $"+fmtNum(req),12,y+11);
      }else{
        D.setTextColor(canP?PRP:GRY);
        drB("  PRESTIGE (x"+(mult*2)+")",12,y+6);
      }
    }else{
      if(i===sel){
        D.drawFillRect(8,y,224,20,RED);
        D.setTextColor(WHT);
        drB("> < BACK TO MINING",12,y+6);
      }else{
        D.setTextColor(RED);
        drB("  < BACK TO MINING",12,y+6);
      }
    }
  }
  D.setTextColor(WHT);
  drB("TOP:Up | BOT:Down | M5:Buy",26,118);
}

// Заставка запуска
D.fill(BLK);D.drawRect(6,6,228,123,GLD);D.setTextSize(2);
D.setTextColor(GLD);drB("CRYPTO MINER",36,30);
D.setTextSize(1);D.setTextColor(CYN);drB("TYCOON EDITION",68,54);
D.setTextColor(PRP);drB("BY RAINBOWSKY",72,72);
D.setTextColor(GRN);drB("TAP M5 TO BUILD YOUR EMPIRE!",30,96);
A.tone(540,70);delay(70);A.tone(760,110);delay(950);

loadGame();

var screen=0; // 0 = Майнинг, 1 = Магазин
var shopSel=0;
var anim=0;
var popTxt="";
var lastSec=Date.now();
var saveSec=0;
var pumpTimer=0;
var nextPump=25;

drawMineFrame();
drawMineStats(false,"",0);

while(true){
  var now=Date.now();

  // Таймер 1 раз в секунду (автодоход, события Pump и автосохранение)
  if(now-lastSec>=1000){
    lastSec=now;
    if(perSec>0){
      var autoGain=perSec*mult;
      coins+=autoGain;
      totalCoins+=autoGain;
      if(screen===0)drawMineStats(anim>0,popTxt,pumpTimer);
    }

    if(pumpTimer>0){
      pumpTimer--;
      if(screen===0)drawMineStats(anim>0,popTxt,pumpTimer);
    }else{
      nextPump--;
      if(nextPump<=0){
        pumpTimer=8;
        nextPump=25;
        A.tone(660,50);delay(40);A.tone(880,70);
        if(screen===0)drawMineStats(anim>0,"PUMP x3!",pumpTimer);
      }
    }

    saveSec++;
    if(saveSec>=15){
      saveGame();
      saveSec=0;
    }
  }

  if(screen===0){
    // ЭКРАН 0: МАЙНИНГ
    if(anim>0){
      anim--;
      if(anim===0){
        popTxt="";
        drawMineStats(false,"",pumpTimer);
      }
    }

    if(K.getSelPress()){
      var cMult=mult*(pumpTimer>0?3:1);
      var earned=perClick*cMult;
      coins+=earned;
      totalCoins+=earned;
      anim=3;
      popTxt="+$"+fmtNum(earned);
      drawMineStats(true,popTxt,pumpTimer);
      A.tone(pumpTimer>0?740:540,18);
      wRel();
    }

    if(K.getNextPress()){
      A.tone(420,30);wRel();
      screen=1;
      shopSel=0;
      drawShopScreen(shopSel);
    }

    if(K.getPrevPress()||K.getEscPress()){
      saveGame();
      A.tone(240,50);wRel();
      break;
    }
  }else{
    // ЭКРАН 1: МАГАЗИН АПГРЕЙДОВ
    if(K.getNextPress()){
      shopSel=(shopSel+1)%7;
      A.tone(330,20);
      drawShopScreen(shopSel);
      wRel();
    }

    if(K.getPrevPress()){
      shopSel=(shopSel+6)%7;
      A.tone(330,20);
      drawShopScreen(shopSel);
      wRel();
    }

    if(K.getEscPress()){
      wRel();
      screen=0;
      drawMineFrame();
      drawMineStats(false,"",pumpTimer);
    }

    if(K.getSelPress()){
      wRel();
      if(shopSel<5){
        var cost=getPrice(shopSel);
        if(coins>=cost){
          coins-=cost;
          lvl[shopSel]++;
          perClick+=UPG_CLK[shopSel];
          perSec+=UPG_SEC[shopSel];
          saveGame();
          A.tone(680,60);
        }else{
          A.tone(150,90);
        }
        drawShopScreen(shopSel);
      }else if(shopSel===5){
        var req=getPrestigeReq();
        if(coins>=req){
          mult*=2;
          coins=0;
          perClick=1;
          perSec=0;
          lvl=[0,0,0,0,0];
          saveGame();
          A.tone(520,70);delay(60);A.tone(880,140);
          screen=0;
          drawMineFrame();
          drawMineStats(false,"PRESTIGE!",pumpTimer);
        }else{
          A.tone(150,90);
          drawShopScreen(shopSel);
        }
      }else{
        A.tone(260,30);
        screen=0;
        drawMineFrame();
        drawMineStats(false,"",pumpTimer);
      }
    }
  }

  delay(25);
}

