var D=require("display"),K=require("keyboard"),A=require("audio"),S=require("storage");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(40,220,70),CYN=D.color(0,215,255);
var GLD=D.color(255,205,0),RED=D.color(230,30,30),DGR=D.color(25,28,35);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var hi=0;
try{var f=(typeof S!=="undefined")?S:fs;hi=parseInt(f.read("/snake_hi.txt"),10)||0;}catch(e){}
function saveHi(v){try{var f=(typeof S!=="undefined")?S:fs;if(f.remove)try{f.remove("/snake_hi.txt");}catch(e0){}f.write("/snake_hi.txt",String(v));}catch(e){}}

// Сетка 28x14 клеток по 8x8 px (смещение x=8, y=18)
var snk=[{x:14,y:7},{x:13,y:7},{x:12,y:7}];
var dir=0; // 0=R, 1=D, 2=L, 3=U
var food={x:20,y:7,gold:false};
var score=0;

function spawnFood(){
  food.x=Math.floor(Math.random()*28);
  food.y=Math.floor(Math.random()*14);
  food.gold=(Math.random()<0.25);
}

D.fill(BLK);D.drawRect(2,2,236,131,GRN);D.setTextSize(1);
D.setTextColor(GRN);drB("NEON SNAKE DX",8,5);
D.setTextColor(GLD);drB("BEST: "+hi,166,5);
D.drawRect(6,16,228,116,CYN);

while(true){
  if(K.getPrevPress()){dir=(dir+3)%4;A.tone(360,15);wRel();}
  if(K.getNextPress()){dir=(dir+1)%4;A.tone(360,15);wRel();}
  if(K.getEscPress()){wRel();break;}

  var head={x:snk[0].x,y:snk[0].y};
  if(dir===0)head.x++;
  else if(dir===1)head.y++;
  else if(dir===2)head.x--;
  else head.y--;

  // Телепорт через стены
  if(head.x<0)head.x=27;if(head.x>27)head.x=0;
  if(head.y<0)head.y=13;if(head.y>13)head.y=0;

  // Столкновение с собой
  var dead=false;
  for(var i=0;i<snk.length;i++){
    if(snk[i].x===head.x&&snk[i].y===head.y)dead=true;
  }
  if(dead){
    if(score>hi){hi=score;saveHi(hi);}
    D.fill(BLK);D.setTextSize(2);D.setTextColor(RED);drB("GAME OVER",62,42);
    D.setTextSize(1);D.setTextColor(WHT);drB("SCORE: "+score+" | BEST: "+hi,58,72);
    A.tone(140,250);delay(1600);break;
  }

  snk.unshift(head);
  if(head.x===food.x&&head.y===food.y){
    score+=food.gold?30:10;
    A.tone(food.gold?820:580,35);
    D.drawFillRect(95,4,65,10,BLK);
    D.setTextColor(WHT);drB("PTS:"+score,96,5);
    spawnFood();
  }else{
    var tail=snk.pop();
    D.drawFillRect(8+tail.x*8,18+tail.y*8,7,7,BLK);
  }

  // Еда
  D.drawFillRect(8+food.x*8,18+food.y*8,7,7,food.gold?GLD:RED);
  // Голова и тело
  D.drawFillRect(8+head.x*8,18+head.y*8,7,7,CYN);
  if(snk.length>1)D.drawFillRect(8+snk[1].x*8,18+snk[1].y*8,7,7,GRN);

  delay(Math.max(55,125-Math.floor(score/15)));
}
