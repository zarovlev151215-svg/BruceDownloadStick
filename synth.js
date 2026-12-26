var D=require("display"),K=require("keyboard"),A=require("audio");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,220,70),CYN=D.color(0,215,255),GLD=D.color(255,205,0),PRP=D.color(185,45,230);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var notes=["DO","RE","MI","FA","SOL","LA","SI","DO2"];
var baseFreq=[262,294,330,349,392,440,494,523];
var sel=0,oct=1,rd=true;

while(true){
  if(rd){
    D.fill(BLK);D.drawRect(2,2,236,131,PRP);D.setTextSize(1);
    D.setTextColor(PRP);drB("POCKET SYNTHESIZER",10,6);
    D.setTextColor(GLD);drB("OCT: x"+oct,182,6);
    D.drawLine(4,16,236,16,PRP);

    for(var i=0;i<8;i++){
      var x=8+i*28,y=26;
      if(i===sel){
        D.drawFillRect(x,y,25,76,GLD);
        D.setTextColor(BLK);drB(notes[i],x+3,84);
      }else{
        D.drawFillRect(x,y,25,76,WHT);
        D.drawRect(x,y,25,76,BLK);
        D.setTextColor(BLK);drB(notes[i],x+3,84);
      }
    }
    D.setTextColor(WHT);drB("TOP/BOT:Key | M5:Play | PWR:Exit",16,116);
    rd=false;
  }

  if(K.getNextPress()){sel=(sel+1)%8;rd=true;wRel();}
  if(K.getPrevPress()){sel=(sel+7)%8;rd=true;wRel();}
  if(K.getSelPress()){
    var f=baseFreq[sel]*oct;
    A.tone(f,160);
    D.drawFillRect(8+sel*28,26,25,76,CYN);
    delay(150);rd=true;wRel();
  }
  if(K.getEscPress()){wRel();break;}
  delay(25);
}
