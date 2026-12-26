var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(40,220,70),CYN=D.color(0,215,255);
var GLD=D.color(255,205,0),RED=D.color(230,30,30),PRP=D.color(185,45,230),DGR=D.color(30,34,42);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var pl={hp:100,maxHp:100,atk:12,gold:0,flr:1,pots:2};
try{
  var f=(typeof S!=="undefined")?S:fs;
  var sv=f.read("/rpg_save.txt");
  if(sv&&sv.indexOf("|")!==-1){
    var p=sv.split("|");
    pl.hp=parseInt(p[0],10)||100;pl.maxHp=parseInt(p[1],10)||100;
    pl.atk=parseInt(p[2],10)||12;pl.gold=parseInt(p[3],10)||0;
    pl.flr=parseInt(p[4],10)||1;pl.pots=parseInt(p[5],10)||2;
  }
}catch(e){}

function save(){
  try{
    var f=(typeof S!=="undefined")?S:fs;
    if(f.remove)try{f.remove("/rpg_save.txt");}catch(e0){}
    f.write("/rpg_save.txt",pl.hp+"|"+pl.maxHp+"|"+pl.atk+"|"+pl.gold+"|"+pl.flr+"|"+pl.pots);
  }catch(e){}
}

var mon={name:"SKELETON",hp:30,maxHp:30,atk:6,col:WHT};
var mNames=["SLIME","GOBLIN","SKELETON","DARK KNIGHT","DRAGON"];
var mCols=[GRN,CYN,WHT,PRP,RED];

function spawnMon(){
  var idx=(pl.flr-1)%5;
  var scale=1+Math.floor((pl.flr-1)/5)*0.6;
  mon.name=mNames[idx]+" Lv."+pl.flr;
  mon.maxHp=Math.floor((25+idx*18)*scale);
  mon.hp=mon.maxHp;
  mon.atk=Math.floor((5+idx*4)*scale);
  mon.col=mCols[idx];
}

spawnMon();
var sel=0,log="A monster blocks the path!",rd=true;

while(true){
  if(rd){
    D.fill(BLK);D.drawRect(2,2,236,131,PRP);D.setTextSize(1);
    D.setTextColor(GLD);drB("FLOOR "+pl.flr,10,6);
    D.setTextColor(GRN);drB("HP:"+pl.hp+"/"+pl.maxHp,74,6);
    D.setTextColor(GLD);drB("$"+pl.gold,174,6);
    D.drawLine(4,16,236,16,DGR);

    // Зона монстра
    D.drawRect(12,22,216,44,mon.col);
    D.setTextColor(mon.col);drB(mon.name,20,28);
    D.setTextColor(RED);drB("HP: "+mon.hp+" / "+mon.maxHp+" (ATK:"+mon.atk+")",20,42);
    D.setTextColor(CYN);drB(log,20,54);

    // Действия
    var opts=["ATTACK (DMG:"+pl.atk+")","HEAL POTION ("+pl.pots+")","UPGRADE SWORD ($"+(pl.atk*4)+")","EXIT & SAVE"];
    for(var i=0;i<4;i++){
      var y=70+i*12;
      if(i===sel){D.drawFillRect(12,y,216,11,GLD);D.setTextColor(BLK);drB("> "+opts[i],16,y+2);}
      else{D.setTextColor(i===3?RED:WHT);drB("  "+opts[i],16,y+2);}
    }
    rd=false;
  }

  if(K.getNextPress()){sel=(sel+1)%4;A.tone(330,15);rd=true;wRel();}
  if(K.getPrevPress()){sel=(sel+3)%4;A.tone(330,15);rd=true;wRel();}
  if(K.getEscPress()){save();wRel();break;}
  if(K.getSelPress()){
    wRel();
    if(sel===0){
      var dmg=pl.atk+Math.floor(Math.random()*5);
      mon.hp-=dmg;A.tone(520,30);
      if(mon.hp<=0){
        var rw=10+pl.flr*6;
        pl.gold+=rw;pl.flr++;
        if(pl.flr%3===0)pl.pots++;
        log="SLAIN! +$"+rw+" & Next Floor!";
        A.tone(760,80);spawnMon();save();
      }else{
        pl.hp-=mon.atk;
        log="Hit -"+dmg+"! Took -"+mon.atk+" dmg!";
        A.tone(180,40);
      }
    }else if(sel===1){
      if(pl.pots>0){
        pl.pots--;pl.hp=Math.min(pl.maxHp,pl.hp+45);
        log="Drank Potion! +45 HP";A.tone(660,50);
      }else{log="No potions left!";A.tone(140,60);}
    }else if(sel===2){
      var cost=pl.atk*4;
      if(pl.gold>=cost){
        pl.gold-=cost;pl.atk+=5;pl.maxHp+=10;pl.hp+=10;
        log="Sword & Armor Upgraded!";A.tone(720,60);save();
      }else{log="Need $"+cost+" gold!";A.tone(140,60);}
    }else{save();A.tone(240,40);break;}

    if(pl.hp<=0){
      D.fill(BLK);D.setTextSize(2);D.setTextColor(RED);drB("YOU DIED!",66,42);
      D.setTextSize(1);D.setTextColor(WHT);drB("Reached Floor "+pl.flr,72,72);
      A.tone(120,250);delay(1500);
      pl={hp:100,maxHp:100,atk:12,gold:0,flr:1,pots:2};save();break;
    }
    rd=true;
  }
  delay(25);
}
