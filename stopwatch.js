var D=require("display"),K=require("keyboard"),A=require("audio");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,220,70),CYN=D.color(0,215,255),GLD=D.color(255,205,0),RED=D.color(230,30,30);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

function fmt(ms){
  var m=Math.floor(ms/60000);
  var s=Math.floor((ms%60000)/1000);
  var c=Math.floor((ms%1000)/10);
  return (m<10?"0":"")+m+":"+(s<10?"0":"")+s+"."+(c<10?"0":"")+c;
}

var run=false,el=0,st=0,laps=[],rd=true;
D.fill(BLK);D.drawRect(2,2,236,131,GLD);D.setTextSize(1);
D.setTextColor(GLD);drB("PRO STOPWATCH",76,6);
D.drawLine(4,16,236,16,GLD);
D.setTextColor(WHT);drB("M5:Start/Stop | BOT:Lap | TOP:Exit",12,118);

while(true){
  var cur=run?(el+(Date.now()-st)):el;
  if(run||rd){
    D.drawFillRect(16,22,208,28,BLK);
    D.setTextSize(3);D.setTextColor(run?GRN:CYN);
    drB(fmt(cur),34,25);

    D.drawFillRect(16,54,208,58,BLK);
    D.setTextSize(1);
    for(var i=0;i<laps.length;i++){
      D.setTextColor(i===0?GLD:WHT);
      drB("LAP "+(laps.length-i)+": "+laps[i],24,56+i*14);
    }
    rd=false;
  }

  if(K.getSelPress()){
    if(!run){st=Date.now();run=true;A.tone(660,30);}
    else{el+=Date.now()-st;run=false;A.tone(420,30);}
    rd=true;wRel();
  }
  if(K.getNextPress()){
    if(run){
      laps.unshift(fmt(cur));
      if(laps.length>4)laps.pop();
      A.tone(780,25);
    }else{el=0;laps=[];A.tone(260,40);}
    rd=true;wRel();
  }
  if(K.getPrevPress()||K.getEscPress()){wRel();break;}
  delay(35);
}
