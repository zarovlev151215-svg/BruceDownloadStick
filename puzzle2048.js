var D=require("display"),K=require("keyboard"),A=require("audio");
var BLK=D.color(0,0,0),WHT=D.color(255,255,255),GRN=D.color(40,220,70),CYN=D.color(0,215,255);
var GLD=D.color(255,205,0),ORG=D.color(255,115,15),RED=D.color(230,30,30),PRP=D.color(185,45,230),DGR=D.color(30,34,42);
function drB(t,x,y){D.drawString(t,x,y);D.drawString(t,x+1,y);}
function wRel(){while(K.getSelPress()||K.getNextPress()||K.getPrevPress())delay(20);}

var g=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
var score=0,dirIdx=0;
var dNames=["RIGHT >","DOWN v","LEFT <","UP ^"];

function addTile(){
  var emp=[];
  for(var r=0;r<4;r++)for(var c=0;c<4;c++)if(g[r][c]===0)emp.push([r,c]);
  if(emp.length>0){
    var p=emp[Math.floor(Math.random()*emp.length)];
    g[p[0]][p[1]]=(Math.random()<0.85)?2:4;
  }
}

function slideRow(row){
  var arr=[];
  for(var i=0;i<4;i++)if(row[i]!==0)arr.push(row[i]);
  for(var j=0;j<arr.length-1;j++){
    if(arr[j]===arr[j+1]){
      arr[j]*=2;score+=arr[j];arr.splice(j+1,1);
    }
  }
  while(arr.length<4)arr.push(0);
  return arr;
}

function moveGrid(d){
  var moved=false;
  for(var i=0;i<4;i++){
    var line=[];
    for(var j=0;j<4;j++){
      if(d===0)line.push(g[i][3-j]);
      else if(d===2)line.push(g[i][j]);
      else if(d===1)line.push(g[3-j][i]);
      else line.push(g[j][i]);
    }
    var res=slideRow(line);
    for(var k=0;k<4;k++){
      var val=res[k];
      if(d===0){if(g[i][3-k]!==val)moved=true;g[i][3-k]=val;}
      else if(d===2){if(g[i][k]!==val)moved=true;g[i][k]=val;}
      else if(d===1){if(g[3-k][i]!==val)moved=true;g[3-k][i]=val;}
      else{if(g[k][i]!==val)moved=true;g[k][i]=val;}
    }
  }
  if(moved)addTile();
  return moved;
}

function tileCol(v){
  if(v===0)return DGR;if(v===2)return WHT;if(v===4)return CYN;
  if(v===8)return GRN;if(v===16)return GLD;if(v===32)return ORG;
  if(v>=64)return RED;return PRP;
}

addTile();addTile();
var rd=true;

while(true){
  if(rd){
    D.fill(BLK);D.drawRect(2,2,236,131,CYN);D.setTextSize(1);
    D.setTextColor(GLD);drB("CYBER 2048",10,6);
    D.setTextColor(GRN);drB("SCORE: "+score,145,6);

    for(var r=0;r<4;r++){
      for(var c=0;c<4;c++){
        var v=g[r][c];
        var x=10+c*34,y=20+r*27;
        D.drawFillRect(x,y,31,24,tileCol(v));
        if(v>0){
          D.setTextColor(BLK);
          drB(String(v),x+(v<10?12:(v<100?9:(v<1000?6:3))),y+8);
        }
      }
    }

    D.drawRect(152,26,80,34,GLD);
    D.setTextColor(WHT);drB("DIR:",160,31);
    D.setTextColor(GLD);drB(dNames[dirIdx],160,45);

    D.setTextColor(CYN);drB("TOP/BOT:Dir",154,72);
    D.setTextColor(GRN);drB("M5:Move",154,86);
    D.setTextColor(RED);drB("PWR:Exit",154,100);
    rd=false;
  }

  if(K.getNextPress()){dirIdx=(dirIdx+1)%4;A.tone(340,15);rd=true;wRel();}
  if(K.getPrevPress()){dirIdx=(dirIdx+3)%4;A.tone(340,15);rd=true;wRel();}
  if(K.getEscPress()){wRel();break;}
  if(K.getSelPress()){
    wRel();
    if(moveGrid(dirIdx))A.tone(560,25);
    else A.tone(160,40);
    rd=true;
  }
  delay(25);
}
