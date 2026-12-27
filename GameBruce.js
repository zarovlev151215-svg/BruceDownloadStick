var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage"),WIF=null;
try{WIF=require("wifi");}catch(e){}

var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(35,215,65),CYN=D.color(0,215,255);
var GLD=D.color(255,210,0),ORG=D.color(255,115,10),RED=D.color(225,25,25),PRP=D.color(185,45,230),DGR=D.color(24,28,36);

var BDIR="/BruceJS/Utilities/.backup/",SELF_F="/BruceJS/GameBruce.js";
var ST_F=BDIR+"installed.txt",CFG_F=BDIR+"os_cfg.txt",STAT_F=BDIR+"stats.txt",VER_F=BDIR+"vers.txt";
var LAST_ERR="CONNECT WIFI FIRST!",SLASH=String.fromCharCode(47);
var osCfg={sound:1,theme:0},THEMES=new Array(GLD,CYN,GRN,RED),T_NAMES=new Array("GOLD","CYBER CYAN","MATRIX GRN","BLOOD RED");

function at(a,i){return a[i];}
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}
function beep(f,d){if(osCfg.sound===1)A.tone(f,d);}
function tCol(){return at(THEMES,osCfg.theme);}
function getFS(){return(typeof S!=="undefined")?S:(typeof fs!=="undefined"?fs:null);}
function isWifiOn(){try{return WIF&&WIF.connected();}catch(e){return false;}}

var RAW_G=new Array(
  "GM5|GM5.js|GM5.js,/gm5_save.txt|4|20 official levels & 7 modes!|Cube, Ship, Ball, UFO & Spider!|27.12.2026|38 KB|ARCADE",
  "RED STICK REDEMPTION II (Super Hit)|rdr2.js|rdr2.js,/rdr2_save.txt|1|Arthur Morgan 1899 & 20 Guns!|6 Chapters, Dead Eye & Duels!|26.12.2026|15 KB|ACTION",
  "STICK THEFT AUTO II (Super Hit)|GTA2.js|GTA2.js,/sta2_save.txt|0|Bigger city, bridges & banks!|Rob banks, buy homes & cops!|26.12.2026|14 KB|ACTION",
  "RED STICK REDEMPTION (Hit)|rdr.js|rdr.js,/rdr_save.txt|1|Wild West open world & duels!|Hunt bounties, ride & rob trains!|26.12.2026|13 KB|ACTION",
  "STICK THEFT AUTO (Hit)|GTA.js|GTA.js,/sta_save.txt|0|Open-world crime city & cars.|Steal rides, guns & do jobs!|26.12.2026|15 KB|ACTION",
  "MORTAL COMBAT II (Hit)|MortalCombat.js|MortalCombat.js,/mk_save.txt|1|36 fighters, 75 story missions.|Fight bosses & upgrade skills!|25.12.2026|33 KB|ACTION",
  "DOOM (Hit)|DOOM_3D.js|DOOM_3D.js|2|3D raycasting FPS maze.|Find exit & blast monsters!|26.12.2026|14 KB|ACTION",
  "STICKCRAFT 2D|stickcraft.js|stickcraft.js,/sc2d_save.txt|3|2D sandbox mining & survival.|Dig gold, build & fight zombies!|26.12.2026|11 KB|SANDBOX",
  "STICK TAXI|sticktaxi.js|sticktaxi.js,/taxi_save.txt|0|Crazy city taxi, fuel & nitro.|Pick up fares & buy supercars!|26.12.2026|10 KB|RACING",
  "CYBER DEFENSE|cyberdef.js|cyberdef.js,/cdef_save.txt|4|Neon tower defense waves.|Build guns, ice & laser towers!|26.12.2026|9 KB|STRATEGY",
  "STAR DEFENDER II|shooter.js|shooter.js,/sd2_save.txt|4|50 space sectors & 6 weapons.|Destroy the Alien Mothership!|25.12.2026|17 KB|ACTION",
  "NEED FOR STICK II|NEED_FOR_STICK_II.js|NEED_FOR_STICK_II.js,/nfs2_save.txt|0|Night street racing & police.|Use Nitro & buy 6 supercars!|25.12.2026|14 KB|RACING",
  "FLAPPY BIRD II|Flappy_Bird_II.js|Flappy_Bird_II.js,/fb2_save.txt|3|Fly through laser towers.|Smash barriers with Shield!|25.12.2026|14 KB|ARCADE",
  "CRYPTO MINER|clicker.js|clicker.js,/clicker_save.txt|0|Build GPU farm & mine coins.|Prestige x2 & Crypto Pumps!|26.12.2026|9 KB|CLICKER",
  "SHADOW DUNGEON|dungeon.js|dungeon.js,/rpg_save.txt|5|Turn-based dark RPG dungeon.|Slay bosses & upgrade sword!|26.12.2026|3 KB|RPG",
  "NIGHT SHIFT 5|fnaf.js|fnaf.js|1|Survive in office till 6 AM.|Check lights & shut the doors!|26.12.2026|3 KB|HORROR",
  "NEON SNAKE DX|snake.js|snake.js,/snake_hi.txt|3|Classic neon arcade snake.|Eat gold fruits for 3x score!|26.12.2026|2 KB|ARCADE",
  "CYBER 2048|puzzle2048.js|puzzle2048.js|4|Slide & merge number tiles.|Reach the 2048 cyber block!|26.12.2026|3 KB|PUZZLE",
  "HACKER SIM|hacker.js|hacker.js,/hack_save.txt|3|Hack servers & steal Bitcoin.|Upgrade CPU & outrun FBI!|26.12.2026|3 KB|SIMULATOR"
);

var RAW_U=new Array(
  "WEATHER|weather.js|weather.js|4|Live weather forecast widget.|Shows temp, clock & my IP.|24.12.2026|13 KB|INFO",
  "FLASHLIGHT|Flashlight.js|Flashlight.js|6|Bright multi-color screen torch.|Max screen light in the dark.|25.12.2026|5 KB|INFO",
  "MUSIC PLAYER|player.js|player.js|5|Portable chiptune tone player.|Equalizer, timer & subtitles.|25.12.2026|11 KB|MEDIA",
  "GYRO LEVEL|level.js|level.js|4|Digital spirit level & tilt.|Uses built-in IMU sensor.|26.12.2026|2 KB|TOOLS",
  "STOPWATCH|stopwatch.js|stopwatch.js|0|Precision timer with 4 laps.|Tracks minutes, sec & ms.|26.12.2026|2 KB|TOOLS",
  "MINI CALC|calc.js|calc.js|4|Pocket 4-function calculator.|Add, sub, mul & divide.|26.12.2026|2 KB|TOOLS",
  "WIFI RADAR|wifiscan.js|wifiscan.js|3|Scan nearby Wi-Fi networks.|Shows SSID & signal strength.|26.12.2026|2 KB|INFO",
  "POCKET SYNTH|synth.js|synth.js|5|8-key chiptune synthesizer.|Play melodies on stick buzzer.|26.12.2026|2 KB|MEDIA"
);

var PAL=new Array(GLD,RED,ORG,GRN,CYN,PRP,WHT);
function parseItem(s){var p=s.split("|");p[3]=at(PAL,parseInt(p[3],10)||0);return p;}
var GAMES=new Array(),UTILS=new Array();
for(var i=0;i<RAW_G.length;i++)GAMES.push(parseItem(at(RAW_G,i)));
for(var i=0;i<RAW_U.length;i++)UTILS.push(parseItem(at(RAW_U,i)));
RAW_G=null;RAW_U=null;

function rwFile(p,val){
  var f=getFS();if(!f)return "";
  if(val===undefined){try{return f.read(p)||"";}catch(e){return "";}}
  try{if(f.remove)try{f.remove(p);}catch(e0){}f.write(p,val);}catch(e1){}
}

function loadCfg(){
  var r=rwFile(CFG_F);
  if(r.indexOf("|")!==-1){var p=r.split("|");osCfg.sound=parseInt(p[0],10);if(isNaN(osCfg.sound))osCfg.sound=1;osCfg.theme=parseInt(p[1],10)||0;}
}

function getSt(){
  var t=rwFile(ST_F);if(t)return t;
  var l=new Array(),all=GAMES.concat(UTILS);
  for(var i=0;i<all.length;i++){var mf=at(at(all,i),1);if(rwFile(BDIR+mf).length>5)l.push(mf);}
  var r=l.join(",")||"NONE";rwFile(ST_F,r);return r;
}

function isInst(mf){return rwFile(BDIR+mf).length>5 && getSt().indexOf(mf)!==-1;}

function getVer(mf){
  var lns=rwFile(VER_F).split("\n");
  for(var i=0;i<lns.length;i++){var ln=at(lns,i).replace("\r","");if(ln.indexOf(mf+"=")==0)return ln.substring(mf.length+1);}
  return "";
}
function setVer(mf,v){
  var lns=rwFile(VER_F).split("\n"),out=new Array(),ok=false;
  for(var i=0;i<lns.length;i++){
    var ln=at(lns,i).replace("\r","");
    if(ln.indexOf("=")!==-1){if(ln.indexOf(mf+"=")==0){if(v)out.push(mf+"="+v);ok=true;}else out.push(ln);}
  }
  if(!ok&&v)out.push(mf+"="+v);
  rwFile(VER_F,out.join("\n"));
}
function hasUpdate(mf,dt){
  var sv=getVer(mf);if(!sv)return true;
  var len=rwFile(BDIR+mf).length;
  return sv!==(dt+"|"+len);
}

function addStat(mf){
  var lines=rwFile(STAT_F).split("\n"),out=new Array(),ok=false;
  for(var i=0;i<lines.length;i++){
    var ln=at(lines,i).replace("\r","");
    if(ln.indexOf(":")!==-1){var p=ln.split(":");if(p[0]===mf){out.push(mf+":"+(parseInt(p[1],10)+1));ok=true;}else out.push(ln);}
  }
  if(!ok)out.push(mf+":1");rwFile(STAT_F,out.join("\n"));
}

function uiMenu(title,rightTxt,labels,cols,hint,startSel){
  var sel=startSel||0,rd=true,tot=labels.length;
  while(true){
    var tc=tCol();
    if(rd){
      D.fill(BLK);D.drawRect(2,2,236,131,tc);D.setTextSize(1);
      D.setTextColor(tc);drB(title,10,6);
      D.setTextColor(WHT);drB(rightTxt||((sel+1)+"/"+tot),196,6);
      D.drawLine(4,16,236,16,tc);
      var vis=Math.min(4,tot),st=Math.max(0,Math.min(tot-vis,sel-1));
      for(var k=0;k<vis;k++){
        var idx=st+k,y=22+k*22,c=cols?at(cols,idx):tc,txt=at(labels,idx);
        if(idx===sel){D.drawFillRect(8,y,224,18,c);D.setTextColor(c===RED?WHT:BLK);drB("> "+txt,12,y+5);}
        else{D.setTextColor(c===RED?RED:WHT);drB("  "+txt,12,y+5);}
      }
      D.setTextColor(WHT);drB(hint||"TOP:Up | BOT:Down | M5:Select",24,120);
      rd=false;
    }
    if(K.getNextPress()){sel=(sel+1)%tot;beep(330,20);rd=true;wRel();}
    if(K.getPrevPress()){sel=(sel+tot-1)%tot;beep(330,20);rd=true;wRel();}
    if(K.getEscPress()){beep(250,35);wRel();return -1;}
    if(K.getSelPress()){beep(520,40);wRel();return sel;}
    delay(30);
  }
}
function delApp(name,fStr,withSaves){
  var f=getFS();if(!f)return;
  D.fill(BLK);D.drawRect(8,30,224,74,RED);D.setTextSize(1);
  D.setTextColor(RED);drB("DELETING "+name.substring(0,18),18,38);
  D.drawRect(18,72,204,10,WHT);
  for(var p=1;p<=15;p++){D.drawFillRect(20,74,Math.floor((p/15)*200),6,RED);delay(30);}
  var arr=fStr.split(","),stArr=getSt().split(","),nArr=new Array(),mf=at(arr,0);
  for(var k=0;k<stArr.length;k++){var it=at(stArr,k);if(it&&it!=="NONE"&&it!==mf)nArr.push(it);}
  rwFile(ST_F,nArr.join(",")||"NONE");
  setVer(mf,"");
  for(var i=0;i<arr.length;i++){
    var fn=at(arr,i);
    if(f.remove){try{if(fn.charAt(0)==="/"){if(withSaves)f.remove(fn);}else f.remove(BDIR+fn);}catch(e){}}
  }
}

function wifiGet(name,fStr,dtStr,isUpd){
  if(!isWifiOn()){LAST_ERR="CONNECT WIFI FIRST!";return false;}
  var f=getFS();if(!f){LAST_ERR="NO STORAGE";return false;}
  var mf=at(fStr.split(","),0),tp=BDIR+mf,ok=false,err="";
  D.fill(BLK);D.drawRect(8,24,224,86,CYN);D.setTextSize(1);
  D.setTextColor(GLD);drB((isUpd?"UPDATING ":"DOWNLOADING ")+name.substring(0,16),14,32);
  D.setTextColor(CYN);drB("Cloud: RainbowSky Store",14,46);D.drawRect(18,76,204,10,WHT);
  if(typeof Duktape!=="undefined")Duktape.gc();
  var url="http:"+SLASH+SLASH+"lingering-cell-f212.zarovlev-151215.workers.dev"+SLASH+mf;
  for(var a=0;a<3;a++){
    try{
      if(f.remove)try{f.remove(tp);}catch(e0){}
      var r=WIF.httpFetch(url,{method:"GET",headers:{"Connection":"close","User-Agent":"BruceStick"}});
      if(r&&r.body&&r.body.length>20&&r.body.indexOf("error code:")===-1&&r.body.indexOf("404:")!==0){f.write(tp,r.body);ok=true;}
      r=null;if(typeof Duktape!=="undefined")Duktape.gc();if(ok)break;
    }catch(e1){err=String(e1);}
    delay(350);
  }
  for(var p=1;p<=20;p++){
    D.drawFillRect(20,78,Math.floor((p/20)*200),6,isUpd?CYN:GRN);delay(35);
  }
  var savedCode=rwFile(tp);
  if(ok||savedCode.length>20){
    var st=getSt();if(st==="NONE"||!st)rwFile(ST_F,mf);else if(st.indexOf(mf)===-1)rwFile(ST_F,st+","+mf);
    setVer(mf,dtStr+"|"+savedCode.length);
    beep(680,70);return true;
  }
  LAST_ERR=err?err.substring(0,26):"CONN ERR (RETRY)";return false;
}

function updateSelfOS(){
  if(!isWifiOn()){
    D.fill(BLK);D.drawRect(14,34,212,66,RED);D.setTextColor(RED);
    drB("CONNECT WIFI FIRST!",46,58);beep(140,150);delay(1100);return false;
  }
  var f=getFS();if(!f)return false;
  D.fill(BLK);D.drawRect(8,24,224,86,PRP);D.setTextSize(1);
  D.setTextColor(GLD);drB("UPDATING STICK STORE OS",14,32);
  D.setTextColor(CYN);drB("Fetching latest GameBruce.js",14,46);D.drawRect(18,76,204,10,WHT);
  if(typeof Duktape!=="undefined")Duktape.gc();

  var url="http:"+SLASH+SLASH+"lingering-cell-f212.zarovlev-151215.workers.dev"+SLASH+"GameBruce.js";
  var ok=false,err="";
  for(var a=0;a<3;a++){
    try{
      var r=WIF.httpFetch(url,{method:"GET",headers:{"Connection":"close","User-Agent":"BruceStick"}});
      if(r&&r.body&&r.body.length>500&&r.body.indexOf("STICK STORE OS")!==-1){
        if(f.remove)try{f.remove(SELF_F);}catch(e0){}
        f.write(SELF_F,r.body);
        if(f.remove)try{f.remove(BDIR+"GameBruce.js");}catch(e1){}
        f.write(BDIR+"GameBruce.js",r.body);
        ok=true;
      }
      r=null;if(typeof Duktape!=="undefined")Duktape.gc();if(ok)break;
    }catch(e2){err=String(e2);}
    delay(350);
  }
  for(var p=1;p<=20;p++){D.drawFillRect(20,78,Math.floor((p/20)*200),6,PRP);delay(35);}
  D.fill(BLK);D.drawRect(14,34,212,66,ok?GRN:RED);D.setTextColor(ok?GRN:RED);
  drB(ok?"OS UPDATED! REBOOTING...":(err?err.substring(0,25):"UPDATE FAILED"),24,58);
  beep(ok?800:140,180);delay(1200);
  return ok;
}

function updateAllApps(){
  if(!isWifiOn()){
    D.fill(BLK);D.drawRect(14,34,212,66,RED);D.setTextColor(RED);
    drB("CONNECT WIFI FIRST!",46,58);beep(140,150);delay(1100);return;
  }
  var all=GAMES.concat(UTILS),uCnt=0;
  for(var i=0;i<all.length;i++){
    var it=at(all,i),mf=at(it,1),dt=at(it,6);
    if(isInst(mf)&&hasUpdate(mf,dt)){
      if(wifiGet(at(it,0),at(it,2),dt,true))uCnt++;
    }
  }
  D.fill(BLK);D.drawRect(14,34,212,66,CYN);D.setTextColor(CYN);
  drB(uCnt>0?("UPDATED APPS: "+uCnt):"ALL APPS UP TO DATE!",42,58);beep(740,150);delay(1200);
}

function installAllHits(){
  if(!isWifiOn()){
    D.fill(BLK);D.drawRect(14,34,212,66,RED);D.setTextColor(RED);
    drB("CONNECT WIFI FIRST!",46,58);beep(140,150);delay(1100);return;
  }
  var okCnt=0;
  for(var i=0;i<GAMES.length;i++){
    var it=at(GAMES,i);
    if(at(it,0).indexOf("Hit)")!==-1 && !isInst(at(it,1))){
      if(wifiGet(at(it,0),at(it,2),at(it,6),false))okCnt++;
    }
  }
  D.fill(BLK);D.drawRect(14,34,212,66,GRN);D.setTextColor(GRN);
  drB("HITS INSTALLED: +"+okCnt,52,58);beep(740,150);delay(1200);
}

function appCard(it){
  var nm=at(it,0),mf=at(it,1),af=at(it,2),col=at(it,3),d1=at(it,4),d2=at(it,5),dt=at(it,6),sz=at(it,7),gn=at(it,8);
  var btn=0,pg=0,rd=true;
  while(true){
    var inst=isInst(mf),upd=inst?hasUpdate(mf,dt):false;
    var maxB=inst?(upd?5:4):3;
    if(btn>=maxB)btn=0;
    if(rd){
      D.fill(BLK);D.drawRect(4,4,232,127,col);D.setTextSize(1);
      D.setTextColor(col);drB(nm.substring(0,28),10,14);D.setTextColor(GLD);drB("PG "+(pg+1)+"/2",194,14);
      if(pg===0){
        D.setTextColor(inst?GRN:RED);
        drB((inst?(upd?"UPDATE AVAILABLE":"LATEST INSTALLED"):"NOT INSTALLED")+" ("+sz+")",12,34);
        D.drawLine(8,46,232,46,DGR);D.setTextColor(WHT);drB(d1,12,52);D.setTextColor(CYN);drB(d2,12,65);
      }else{
        D.setTextColor(CYN);drB("GENRE: "+gn,12,34);D.drawLine(8,45,232,45,DGR);
        D.setTextColor(WHT);drB("Date: "+dt+" | Size: "+sz,12,52);D.setTextColor(PRP);drB("Dev: RainbowSky",12,66);
      }
      D.drawLine(8,80,232,80,DGR);
      var bTxt,bCol,bW;
      if(!inst){
        bTxt=new Array("INSTALL ("+sz+")",pg===0?"INFO>":"<DESC","BACK");
        bCol=new Array(CYN,GLD,WHT);bW=new Array(102,60,54);
      }else if(upd){
        bTxt=new Array("PLAY","UPD","DEL",pg===0?"INFO>":"<DESC","BACK");
        bCol=new Array(GRN,CYN,RED,GLD,WHT);bW=new Array(42,38,38,48,47);
      }else{
        bTxt=new Array("PLAY","DEL",pg===0?"INFO>":"<DESC","BACK");
        bCol=new Array(GRN,RED,GLD,WHT);bW=new Array(52,52,56,52);
      }
      var bx=8;
      for(var i=0;i<maxB;i++){
        var c=at(bCol,i),w=at(bW,i);
        if(i===btn){D.drawFillRect(bx,88,w,22,c);D.setTextColor(c===RED?WHT:BLK);}
        else{D.drawRect(bx,88,w,22,c);D.setTextColor(c);}
        drB(at(bTxt,i),bx+6,95);bx+=w+4;
      }
      D.setTextColor(WHT);drB("TOP:Prev | BOT:Next | M5:Select",20,118);rd=false;
    }
    if(K.getNextPress()){btn=(btn+1)%maxB;beep(350,20);rd=true;wRel();}
    if(K.getPrevPress()){btn=(btn+maxB-1)%maxB;beep(350,20);rd=true;wRel();}
    if(K.getEscPress()){beep(250,35);wRel();return "";}
    if(K.getSelPress()){
      wRel();
      var act=at(bTxt,btn);
      if(act.indexOf("INSTALL")===0){
        var ok=wifiGet(nm,af,dt,false);
        D.fill(BLK);D.drawRect(14,34,212,66,ok?GRN:RED);D.setTextColor(ok?GRN:RED);
        drB(ok?"INSTALLED LATEST!":LAST_ERR,22,52);beep(ok?720:140,150);delay(900);btn=0;rd=true;
      }else if(act==="PLAY"){
        beep(650,70);addStat(mf);return BDIR+mf;
      }else if(act==="UPD"){
        var okU=wifiGet(nm,af,dt,true);
        D.fill(BLK);D.drawRect(14,34,212,66,okU?CYN:RED);D.setTextColor(okU?CYN:RED);
        drB(okU?"UPDATED TO LATEST!":LAST_ERR,28,52);beep(okU?760:140,150);delay(900);btn=0;rd=true;
      }else if(act==="DEL"){
        var dm=uiMenu("DELETE "+nm.substring(0,15),"",new Array("KEEP SAVES (ONLY APP)","DELETE WITH SAVES","CANCEL"),new Array(GLD,RED,GRN),"",0);
        if(dm===0||dm===1){delApp(nm,af,dm===1);btn=0;}rd=true;
      }else if(act==="INFO>"||act==="<DESC"){
        pg=(pg+1)%2;beep(480,30);rd=true;
      }else{beep(250,35);return "";}
    }
    delay(30);
  }
}

function browseList(base,title,flt){
  var list=new Array(),sel=0;
  for(var i=0;i<base.length;i++){
    var it=at(base,i),nm=at(it,0);
    if(flt==="ALL"||flt==="SIZE"||(flt==="INST"&&isInst(at(it,1)))||(flt==="HIT"&&nm.indexOf("Hit)")!==-1)||(flt.indexOf("CH:")===0&&nm.charAt(0)===flt.charAt(3))||at(it,8)===flt)list.push(it);
  }
  if(flt==="SIZE"){
    list.sort(function(a,b){return (parseInt(at(a,7),10)||0)-(parseInt(at(b,7),10)||0);});
  }
  while(true){
    var lbl=new Array(),col=new Array(),tc=tCol();
    for(var j=0;j<list.length;j++){
      var it=at(list,j),nm=at(it,0);if(nm.length>20)nm=nm.substring(0,19)+"..";
      lbl.push(nm+" "+(isInst(at(it,1))?"[OK]":at(it,7)));col.push(tc);
    }
    lbl.push("< BACK");col.push(RED);
    sel=uiMenu(title,"",lbl,col,"TOP:Up | BOT:Down | M5:Open",sel);
    if(sel===-1||sel===list.length)return "";
    var run=appCard(at(list,sel));if(run!=="")return run;
  }
}

function showStats(){
  var f=getFS(),used=0,inst=0,all=GAMES.concat(UTILS);
  for(var i=0;i<all.length;i++){var mf=at(at(all,i),1),c=rwFile(BDIR+mf);if(c.length>5){used+=Math.ceil(c.length/1024);if(isInst(mf))inst++;}}
  var tot=1024;try{if(f&&f.info){var inf=f.info();if(inf&&inf.total)tot=Math.floor(inf.total/1024);}}catch(e){}
  var lns=rwFile(STAT_F).split("\n"),tCnt=0,bNm="NONE",bCt=0;
  for(var k=0;k<lns.length;k++){
    var ln=at(lns,k).replace("\r","");
    if(ln.indexOf(":")!==-1){var p=ln.split(":"),ct=parseInt(p[1],10)||0;tCnt+=ct;if(ct>bCt){bCt=ct;bNm=p[0];}}
  }
  for(var j=0;j<all.length;j++)if(at(at(all,j),1)===bNm){bNm=at(at(all,j),0);break;}
  D.fill(BLK);D.drawRect(4,4,232,127,CYN);D.setTextSize(1);
  D.setTextColor(CYN);drB("STORAGE & LAUNCH STATS",14,10);D.drawLine(8,22,232,22,DGR);
  D.setTextColor(WHT);drB("Apps: "+inst+"/"+all.length+" | WiFi: "+(isWifiOn()?"ON":"OFF"),12,28);
  D.setTextColor(ORG);drB("Disk Used: ~"+used+" / "+tot+" KB",12,41);
  D.setTextColor(GLD);drB("Total Launches: "+tCnt,12,54);
  D.setTextColor(GRN);drB("Top: "+bNm.substring(0,18)+" ("+bCt+"x)",12,67);
  D.drawRect(14,84,212,8,WHT);var bw=Math.min(208,Math.floor((used/Math.max(1,tot))*208));if(bw>0)D.drawFillRect(16,86,bw,4,ORG);
  D.setTextColor(WHT);drB("PRESS ANY KEY TO BACK",44,114);
  wRel();while(!K.getSelPress()&&!K.getNextPress()&&!K.getPrevPress()&&!K.getEscPress())delay(30);wRel();
}

loadCfg();
var tab=0;
while(true){
  var runPath="",allApps=GAMES.concat(UTILS),instCnt=0;
  for(var i=0;i<allApps.length;i++)if(isInst(at(at(allApps,i),1)))instCnt++;
  tab=uiMenu("STICK STORE OS v4.0","v4.0",new Array("MY LIBRARY ("+instCnt+")","GAME STORE","UTILITIES","SETTINGS","EXIT OS"),new Array(GRN,tCol(),CYN,PRP,RED),"",tab);
  if(tab===-1||tab===4)break;
  if(tab===0)runPath=browseList(allApps,"MY LIBRARY","INST");
  else if(tab===1){
    var gs=new Array("RAND","SEARCH","SIZE","ALL","HIT","ACTION","SANDBOX","RACING","STRATEGY","ARCADE","CLICKER","RPG","HORROR","PUZZLE","SIMULATOR","BACK");
    var gl=new Array("RANDOM GAME (ROULETTE)","SEARCH BY LETTER (A-Z)","SORT BY SIZE (2-38 KB)","ALL GAMES (19)","HIT GAMES (6)","ACTION / SHOOTER","SANDBOX / CRAFT","RACING / TAXI","STRATEGY / TD","ARCADE (GM5)","CLICKER / TYCOON","RPG / DUNGEON","HORROR / SURVIVAL","PUZZLE / LOGIC","SIMULATOR","< BACK");
    var gSel=0;
    while(true){
      var gc=new Array();for(var x=0;x<gl.length;x++)gc.push(x<3?CYN:(x===gl.length-1?RED:tCol()));
      gSel=uiMenu("SELECT GENRE","",gl,gc,"",gSel);
      if(gSel===-1||gSel===gl.length-1)break;
      if(gSel===0){
        var rIdx=Math.floor(Math.random()*GAMES.length);
        runPath=appCard(at(GAMES,rIdx));
      }else if(gSel===1){
        var lts=new Array();for(var a=0;a<GAMES.length;a++){var ch=at(at(GAMES,a),0).charAt(0);if(lts.indexOf(ch)===-1)lts.push(ch);}
        lts.sort();var ll=new Array(),lc=new Array();
        for(var b=0;b<lts.length;b++){ll.push("LETTER ["+at(lts,b)+"]");lc.push(tCol());}ll.push("< BACK");lc.push(RED);
        var ls=uiMenu("SEARCH A-Z","",ll,lc,"",0);
        if(ls>=0&&ls<lts.length)runPath=browseList(GAMES,"LETTER ["+at(lts,ls)+"]","CH:"+at(lts,ls));
      }else runPath=browseList(GAMES,at(gl,gSel),at(gs,gSel));
      if(runPath!=="")break;
    }
  }else if(tab===2){
    var us=new Array("ALL","TOOLS","INFO","MEDIA","BACK"),ul=new Array("ALL UTILITIES (8)","TOOLS & CALC","INFO & WIFI","MEDIA & SYNTH","< BACK"),uSel=0;
    while(true){
      uSel=uiMenu("UTILITIES","",ul,new Array(tCol(),tCol(),tCol(),tCol(),RED),"",uSel);
      if(uSel===-1||uSel===4)break;
      runPath=browseList(UTILS,at(ul,uSel),at(us,uSel));if(runPath!=="")break;
    }
  }else if(tab===3){
    var sSel=0;
    while(true){
      sSel=uiMenu("OS SETTINGS","v4.0",new Array("1. UPDATE STICK STORE OS","2. UPDATE ALL INSTALLED","3. INSTALL ALL HITS (6)","4. STORAGE & LAUNCH STATS","5. SOUND: "+(osCfg.sound?"ON":"OFF"),"6. THEME: "+at(T_NAMES,osCfg.theme),"7. RESET OS CACHE & STATS","< BACK"),new Array(PRP,CYN,GRN,tCol(),tCol(),tCol(),ORG,RED),"",sSel);
      if(sSel===-1||sSel===7)break;
      if(sSel===0){if(updateSelfOS()){runPath=SELF_F;break;}}
      else if(sSel===1)updateAllApps();
      else if(sSel===2)installAllHits();
      else if(sSel===3)showStats();
      else if(sSel===4){osCfg.sound=osCfg.sound?0:1;rwFile(CFG_F,osCfg.sound+"|"+osCfg.theme);}
      else if(sSel===5){osCfg.theme=(osCfg.theme+1)%4;rwFile(CFG_F,osCfg.sound+"|"+osCfg.theme);}
      else if(sSel===6){rwFile(STAT_F,"");rwFile(VER_F,"");beep(500,50);}
    }
  }
  if(runPath!==""){
    D.fill(BLK);D.setTextColor(tCol());drB("LOADING...",90,60);
    var code=rwFile(runPath);if(typeof Duktape!=="undefined")Duktape.gc();delay(120);
    if(code.length>5){var fn=new Function(code);fn();}
    code=null;if(typeof Duktape!=="undefined")Duktape.gc();wRel();beep(440,60);delay(120);
  }
}
