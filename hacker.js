var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,220,70),CYN=D.color(0,215,255);
var GLD=D.color(255,205,0),RED=D.color(230,30,30),PRP=D.color(185,45,230),DGR=D.color(24,36,28);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var btc=0,cpu=1,vpn=1;
try{
  var f=(typeof S!=="undefined")?S:fs;
  var r=f.read("/hack_save.txt");
  if(r&&r.indexOf("|")!==-1){
    var p=r.split("|");btc=parseInt(p[0],10)||0;cpu=parseInt(p[1],10)||1;vpn=parseInt(p[2],10)||1;
  }
}catch(e){}
function saveH(){try{var f=(typeof S!=="undefined")?S:fs;if(f.remove)try{f.remove("/hack_save.txt");}catch(e0){}f.write("/hack_save.txt",btc+"|"+cpu+"|"+vpn);}catch(e){}}

function runHack(target,diff,reward){
  D.fill(BLK);D.drawRect(4,4,232,127,GRN);D.setTextSize(1);
  D.setTextColor(GRN);drB("HACKING: "+target,12,12);
  D.setTextColor(CYN);drB("TAP M5 FAST TO BYPASS FIREWALL!",12,26);
  D.drawRect(14,50,212,14,WHT);
  D.drawRect(14,82,212,14,RED);

  var prog=0,trace=0;
  var traceSpd=Math.max(0.4,(diff*0.7)-(vpn*0.18));

  while(true){
    trace+=traceSpd;
    if(K.getSelPress()){
      prog+=3.5+(cpu*1.8);
      A.tone(520+Math.floor(prog*3),12);
      wRel();
    }
    if(K.getEscPress()){wRel();return false;}

    D.drawFillRect(16,52,Math.min(208,Math.floor((prog/100)*208)),10,GRN);
    D.drawFillRect(16,84,Math.min(208,Math.floor((trace/100)*208)),10,RED);
    D.setTextColor(WHT);drB("DECRYPT",16,39);
    D.setTextColor(RED);drB("FBI TRACE",16,71);

    if(prog>=100){
      btc+=reward;saveH();
      D.fill(BLK);D.setTextSize(2);D.setTextColor(GRN);drB("ACCESS GRANTED!",24,42);
      D.setTextSize(1);D.setTextColor(GLD);drB("STOLEN: +"+reward+" BTC",64,74);
      A.tone(780,120);delay(1200);return true;
    }
    if(trace>=100){
      var fine=Math.min(btc,Math.floor(reward/2));btc-=fine;saveH();
      D.fill(BLK);D.setTextSize(2);D.setTextColor(RED);drB("TRACED BY FBI!",28,42);
      D.setTextSize(1);D.setTextColor(WHT);drB("VPN BURNED: -"+fine+" BTC",54,74);
      A.tone(130,250);delay(1200);return false;
    }
    delay(45);
  }
}

var sel=0,rd=true;
while(true){
  if(rd){
    D.fill(BLK);D.drawRect(2,2,236,131,GRN);D.setTextSize(1);
    D.setTextColor(GRN);drB("DARKNET TERMINAL",10,6);
    D.setTextColor(GLD);drB("BTC: "+btc,164,6);
    D.drawLine(4,16,236,16,DGR);

    var menu=[
      "1. HACK SCHOOL WIFI (+25 BTC)",
      "2. HACK CITY BANK (+120 BTC)",
      "3. HACK PENTAGON (+500 BTC)",
      "4. UPGRADE CPU Lv."+cpu+" ("+(cpu*40)+" BTC)",
      "5. UPGRADE VPN Lv."+vpn+" ("+(vpn*35)+" BTC)",
      "6. EXIT TERMINAL"
    ];
    var vis=4,st=Math.max(0,Math.min(2,sel-1));
    for(var k=0;k<vis;k++){
      var i=st+k,y=22+k*22;
      if(i===sel){D.drawFillRect(8,y,224,18,i===5?RED:GRN);D.setTextColor(i===5?WHT:BLK);drB("> "+menu[i],12,y+5);}
      else{D.setTextColor(i===5?RED:WHT);drB("  "+menu[i],12,y+5);}
    }
    D.setTextColor(CYN);drB("TOP:Up | BOT:Down | M5:Run",28,118);
    rd=false;
  }

  if(K.getNextPress()){sel=(sel+1)%6;A.tone(330,15);rd=true;wRel();}
  if(K.getPrevPress()){sel=(sel+5)%6;A.tone(330,15);rd=true;wRel();}
  if(K.getEscPress()){saveH();wRel();break;}
  if(K.getSelPress()){
    wRel();
    if(sel===0)runHack("SCHOOL SERVER",1,25);
    else if(sel===1)runHack("CITY BANK MAIN",2,120);
    else if(sel===2)runHack("PENTAGON CORE",4,500);
    else if(sel===3){
      var c1=cpu*40;if(btc>=c1){btc-=c1;cpu++;saveH();A.tone(700,50);}else A.tone(140,80);
    }else if(sel===4){
      var c2=vpn*35;if(btc>=c2){btc-=c2;vpn++;saveH();A.tone(700,50);}else A.tone(140,80);
    }else{saveH();break;}
    rd=true;
  }
  delay(25);
}
