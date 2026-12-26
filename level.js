var D=require("display"),K=require("keyboard"),A=require("audio");
var IMU=null;try{IMU=require("imu");}catch(e){}
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,220,70),CYN=D.color(0,215,255),GLD=D.color(255,205,0),RED=D.color(230,30,30);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

D.fill(BLK);D.drawRect(2,2,236,131,CYN);D.setTextSize(1);
D.setTextColor(CYN);drB("DIGITAL GYRO LEVEL",58,6);
D.drawCircle(120,68,42,WHT);
D.drawLine(72,68,168,68,CYN);
D.drawLine(120,20,120,116,CYN);
D.setTextColor(WHT);drB("TOP/BOT/M5:Exit",74,118);

var ox=120,oy=68,beepCd=0;
while(true){
  if(K.getSelPress()||K.getNextPress()||K.getPrevPress()||K.getEscPress()){wRel();break;}
  var ax=0,ay=0;
  if(IMU&&IMU.getAccel){
    var a=IMU.getAccel();
    ax=a.x||0;ay=a.y||0;
  }
  var bx=120+Math.max(-34,Math.min(34,Math.floor(ay*45)));
  var by=68+Math.max(-34,Math.min(34,Math.floor(ax*45)));
  var flat=(Math.abs(ax)<0.06&&Math.abs(ay)<0.06);

  D.drawFillCircle(ox,oy,7,BLK);
  D.drawLine(72,68,168,68,CYN);
  D.drawLine(120,20,120,116,CYN);
  D.drawCircle(120,68,12,flat?GRN:WHT);
  D.drawFillCircle(bx,by,6,flat?GRN:GLD);
  ox=bx;oy=by;

  D.drawFillRect(8,22,64,26,BLK);
  D.setTextColor(WHT);drB("X:"+Math.floor(ax*90)+"d",10,24);
  drB("Y:"+Math.floor(ay*90)+"d",10,36);

  if(flat&&beepCd<=0){A.tone(880,25);beepCd=25;}
  if(beepCd>0)beepCd--;
  delay(45);
}
