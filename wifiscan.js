var D=require("display"),K=require("keyboard"),A=require("audio");
var WIF=null;try{WIF=require("wifi");}catch(e){}
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,220,70),CYN=D.color(0,215,255),GLD=D.color(255,205,0),RED=D.color(230,30,30);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var nets=[],scroll=0,rd=true;

function doScan(){
  D.fill(BLK);D.drawRect(2,2,236,131,CYN);D.setTextSize(1);
  D.setTextColor(GLD);drB("SCANNING WI-FI NETWORKS...",38,58);
  A.tone(540,40);
  nets=[];
  try{
    if(WIF&&typeof WIF.scan==="function"){
      var res=WIF.scan();
      if(res&&res.length)nets=res;
    }
  }catch(e){}
  scroll=0;rd=true;
}

doScan();
while(true){
  if(rd){
    D.fill(BLK);D.drawRect(2,2,236,131,CYN);D.setTextSize(1);
    D.setTextColor(CYN);drB("WIFI RADAR ("+nets.length+")",10,6);
    D.setTextColor(GLD);drB("M5:RESCAN",172,6);
    D.drawLine(4,16,236,16,CYN);

    if(nets.length===0){
      D.setTextColor(RED);drB("No networks found or API busy.",24,58);
    }else{
      for(var k=0;k<4;k++){
        var i=scroll+k;
        if(i>=nets.length)break;
        var n=nets[i],y=22+k*22;
        var ssid=(n.ssid||n.SSID||"HIDDEN").substring(0,18);
        var rssi=n.rssi||n.RSSI||-70;
        var col=(rssi>-60)?GRN:((rssi>-78)?GLD:RED);
        D.drawRect(8,y,224,18,col);
        D.setTextColor(WHT);drB(ssid,14,y+5);
        D.setTextColor(col);drB(rssi+"dB",176,y+5);
      }
    }
    D.setTextColor(WHT);drB("TOP/BOT:Scroll | M5:Scan | PWR:Exit",12,118);
    rd=false;
  }

  if(K.getNextPress()){if(scroll+4<nets.length)scroll++;A.tone(320,15);rd=true;wRel();}
  if(K.getPrevPress()){if(scroll>0)scroll--;A.tone(320,15);rd=true;wRel();}
  if(K.getSelPress()){wRel();doScan();}
  if(K.getEscPress()){wRel();break;}
  delay(30);
}
