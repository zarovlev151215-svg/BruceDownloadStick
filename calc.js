var D=require("display"),K=require("keyboard"),A=require("audio");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,220,70),CYN=D.color(0,215,255),GLD=D.color(255,205,0),RED=D.color(230,30,30),DGR=D.color(30,34,42);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var keys=["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"];
var sel=0,disp="0",prev=0,op="",fresh=true,rd=true;

while(true){
  if(rd){
    D.fill(BLK);D.drawRect(2,2,236,131,CYN);
    D.drawFillRect(10,8,220,24,DGR);
    D.setTextSize(2);D.setTextColor(GRN);
    drB(disp.substring(0,15),16,13);

    D.setTextSize(1);
    for(var i=0;i<16;i++){
      var r=Math.floor(i/4),c=i%4;
      var x=10+c*56,y=38+r*19;
      var k=keys[i];
      var col=(k==="C")?RED:((k==="=")?GRN:((k==="+"||k==="-"||k==="*"||k==="/")?GLD:CYN));
      if(i===sel){D.drawFillRect(x,y,52,16,col);D.setTextColor(BLK);drB(k,x+22,y+4);}
      else{D.drawRect(x,y,52,16,col);D.setTextColor(col);drB(k,x+22,y+4);}
    }
    D.setTextColor(WHT);drB("TOP/BOT:Move | M5:Press | PWR:Exit",14,118);
    rd=false;
  }

  if(K.getNextPress()){sel=(sel+1)%16;A.tone(340,15);rd=true;wRel();}
  if(K.getPrevPress()){sel=(sel+15)%16;A.tone(340,15);rd=true;wRel();}
  if(K.getEscPress()){wRel();break;}
  if(K.getSelPress()){
    wRel();
    var ch=keys[sel];
    A.tone(520,20);
    if(ch==="C"){disp="0";prev=0;op="";fresh=true;}
    else if(ch==="+"||ch==="-"||ch==="*"||ch==="/"){prev=parseFloat(disp)||0;op=ch;fresh=true;}
    else if(ch==="="){
      var cur=parseFloat(disp)||0,res=cur;
      if(op==="+")res=prev+cur;
      else if(op==="-")res=prev-cur;
      else if(op==="*")res=prev*cur;
      else if(op==="/")res=(cur!==0)?(prev/cur):0;
      disp=String(Math.round(res*1000)/1000);op="";fresh=true;
    }else{
      if(fresh||disp==="0"){disp=ch;fresh=false;}
      else if(disp.length<12)disp+=ch;
    }
    rd=true;
  }
  delay(25);
}
