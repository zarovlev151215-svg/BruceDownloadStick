var I0=0,I1=1,I2=2,I3=3,I4=4;
var d=require("display"),k=require("keyboard");
var a=require("audio"),st=require("storage");
var W=d.width(),H=d.height(),GND=H-20,CEIL=24;
var BLK=d.color(0,0,0),WHT=d.color(255,255,255);
var GRN=d.color(0,255,0),RED=d.color(255,0,0);
var CYN=d.color(0,200,255),YEL=d.color(255,220,0);
var PRP=d.color(200,0,255),ORG=d.color(255,140,0);
var ICE=d.color(140,240,255),PNK=d.color(255,60,180);
var GRY=d.color(45,45,75);
var BGS=[BLK,d.color(0,18,45),d.color(28,0,48),
  d.color(45,0,12),d.color(0,32,28),d.color(38,22,0)];
var COLS=[GRN,YEL,CYN,ORG,PRP,RED,WHT,ICE,PNK,
  d.color(140,255,40),d.color(40,120,255),
  d.color(255,190,40),d.color(40,255,180),
  d.color(160,40,255),d.color(255,90,90),
  d.color(200,255,120)];
var COLN=["GREEN","YELLOW","CYAN","ORANGE","PURPLE",
  "RED","WHITE","ICE","PINK","LIME","BLUE","GOLD",
  "MINT","VIOLET","CORAL","NEON"];
var LVN=["1.Stereo Madness[E]","2.Back on Track[E]",
  "3.Polargeist[N]","4.Dry Out[N]",
  "5.Base After Base[H]","6.Can't Let Go[H]",
  "7.Jumper[Hd]","8.Time Machine[Hd]","9.Cycles[Hd]",
  "10.xStep[Ins]","11.Clutterfunk[Ins]",
  "12.Theory of Ev.[Ins]","13.Electroman Adv.[Ins]",
  "14.Clubstep[DEMON]","15.Electrodynamix[Ins]",
  "16.Hexagon Force[Ins]","17.Blast Processing[Hd]",
  "18.ToE 2[DEMON]","19.Geom. Dominator[Hd]",
  "20.Deadlocked[DEMON]","21.Fingerdash[Ins]"];
var LVC=[GRN,GRN,CYN,CYN,ORG,ORG,PNK,PNK,PNK,PRP,PRP,
  PRP,PRP,RED,PNK,CYN,PNK,RED,ORG,RED,PNK];
var SHN=["CUBE","SHIP","BALL","UFO","WAVE","ROBOT",
  "SPIDER","COLOR"];
var stt="MENU",mI=0,sI=0,shI=0,shT=0,acI=0,pr=false;
var lLv=0,snd=true,aRet=false,ezHb=false,bgOn=true;
var orbs=0,totO=0,bN=[],bP=[],cns=[],sk=[0,0,0,0,0,0,0];
var curC=0,cOwn=[],own=[[],[],[],[],[],[],[]];
for(var i=0;i<21;i++){bN[i]=0;bP[i]=0;cns[i]=0;}
for(var c0=0;c0<16;c0++)cOwn[c0]=(c0===0)?1:0;
for(var m=0;m<7;m++)
  for(var j=0;j<20;j++)own[m][j]=(j===0)?1:0;

function pArr(s){
  var r=s.split(","),o=[];
  for(var i=0;i<r.length;i++)o.push(Number(r[i]));
  return o;
}
function save(){
  if(!st||typeof st.write!=="function")return;
  var o=(Number(orbs)||0)+","+(Number(totO)||0)+","+
    curC+","+sk.join(",")+","+bN.join(",")+","+
    bP.join(",")+","+cns.join(",")+","+cOwn.join(",");
  for(var m=0;m<7;m++)o+=","+own[m].join(",");
  try{st.write("/orbs7.txt",o+"\n");}catch(e){}
}
function load(){
  if(!st||typeof st.read!=="function")return;
  var r="";
  try{r=st.read("/orbs7.txt");}catch(e){return;}
  if(!r||r.length<20)return;
  var lines=r.split("\n"),last="";
  for(var k=lines.length-1;k>=0;k--){
    if(lines[k].length>20){last=lines[k];break;}
  }
  if(!last)return;
  var p=last.split(",");if(p.length<229)return;
  orbs=parseInt(p[I0],10)||0;
  totO=parseInt(p[I1],10)||0;
  curC=parseInt(p[I2],10)||0;
  for(var m=0;m<7;m++)sk[m]=parseInt(p[3+m],10)||0;
  for(var i=0;i<21;i++){
    bN[i]=parseInt(p[10+i],10)||0;
    bP[i]=parseInt(p[31+i],10)||0;
    cns[i]=parseInt(p[52+i],10)||0;
  }
  for(var c1=0;c1<16;c1++)cOwn[c1]=parseInt(p[73+c1],10)||0;
  var pos=89;
  for(var m2=0;m2<7;m2++)
    for(var j=0;j<20;j++)
      if(pos<p.length)own[m2][j]=parseInt(p[pos++],10)||0;
}
var MS=[
"262,0,330,0,392,0,494,0,440,0,392,0,330,0,294,0,"+
"247,0,294,0,349,0,440,0,392,0,330,0,294,0,0,0",
"330,0,330,392,440,0,392,330,294,0,294,330,392,0,"+
"330,0,330,0,330,392,440,0,494,440,392,330,294,330,330,0,0,0",
"392,0,392,494,587,0,494,392,330,0,330,392,494,0,"+
"440,0,392,0,392,494,587,659,587,494,440,392,330,392,392,0,0,0",
"440,0,523,659,587,0,523,440,392,0,494,587,523,0,"+
"440,0,349,0,440,523,659,587,523,494,440,494,523,659,440,0,0,0",
"330,330,494,0,440,0,392,330,294,294,440,0,392,0,"+
"330,294,262,262,392,0,349,0,330,294,330,392,440,494,523,0,0,0",
"392,440,494,0,523,494,440,392,330,392,440,0,494,"+
"440,392,330,294,330,392,440,494,523,587,0,659,587,523,494,440,392,392,0",
"330,494,440,392,330,0,294,392,440,523,494,440,"+
"392,0,330,0,349,523,494,440,392,0,330,440,494,587,523,494,440,392,330,0",
"523,0,523,659,587,523,494,0,440,0,440,587,523,"+
"494,440,0,392,0,392,523,494,440,392,349,330,392,440,494,523,659,523,0",
"330,392,494,659,587,494,392,330,294,349,440,587,"+
"523,440,349,294,262,330,392,523,494,392,330,262,294,392,440,494,587,659,659,0",
"392,392,587,494,440,392,330,0,349,349,523,440,"+
"392,349,294,0,330,392,440,494,523,587,659,0,587,523,494,440,392,330,392,0",
"440,523,659,523,440,659,587,523,392,494,587,494,"+
"392,587,523,494,349,440,523,440,349,523,494,440,330,392,440,494,523,587,659,0",
"330,330,659,330,587,330,523,494,330,330,659,330,"+
"587,330,494,440,294,294,587,294,523,294,494,440,330,392,440,494,523,587,659,0",
"440,523,587,659,587,523,440,392,440,523,659,784,"+
"659,587,523,440,349,440,523,587,523,440,392,349,392,494,587,659,587,494,440,0",
"392,587,523,494,392,587,659,587,349,523,494,440,"+
"349,523,587,523,330,494,440,392,330,494,523,494,294,330,392,440,494,587,659,0",
"247,247,494,247,466,247,440,392,247,247,587,247,"+
"523,247,494,466,220,220,440,220,415,220,392,349,247,294,330,392,440,466,494,0",
"330,659,494,659,587,659,523,494,330,659,494,659,"+
"784,659,587,523,294,587,440,587,523,587,494,440,330,392,440,494,523,587,659,0",
"392,494,587,784,659,587,494,392,349,440,523,659,"+
"587,523,440,349,330,440,494,659,587,494,440,330,392,440,494,587,659,784,880,0",
"220,0,220,440,392,330,294,262,220,0,220,523,494,"+
"440,392,330,196,0,196,392,349,330,294,247,220,262,294,330,392,440,494,0",
"330,494,659,587,523,494,440,392,330,523,784,659,"+
"587,523,494,440,294,440,587,523,494,440,392,349,330,494,659,784,880,784,659,0",
"262,330,392,523,494,392,330,262,294,392,440,587,"+
"523,440,392,294,330,440,523,659,587,523,440,330,392,494,587,784,880,784,659,0",
"523,440,392,294,330,440,523,659,587,523,440,330,392,494,587,784,880,784,659,0",
"220,220,440,220,523,220,494,440,220,220,587,220,523,220,494,466,"+
"196,196,392,196,466,196,440,392,220,262,330,440,523,587,659,0",
"330,0,659,494,523,0,659,494,294,0,587,440,494,0,587,440,"+
"262,0,523,392,440,0,523,392,294,330,392,440,494,587,659,0"
];
var LV=[
{s:4.2,b:0,d:"0,320,0,14,0,520,0,14,0,536,0,14,1,740,18,52,"+
"1,860,34,52,1,980,50,64,11,1035,88,12,0,1180,0,14,"+
"0,1196,0,14,1,1390,20,56,0,1475,0,14,1,1520,36,68,"+
"3,1740,0,12,1,1940,24,60,2,2140,26,60,1,2340,28,60,"+
"2,2540,24,60,1,2740,20,50,2,2740,20,50,23,2760,72,12,"+
"4,2960,0,12,0,3160,0,14,1,3340,18,54,1,3465,34,54,"+
"0,3650,0,14,0,3666,0,14,1,3860,20,60,0,4050,0,14,"+
"0,4066,0,14,5,4280,0,14"},
{s:4.4,b:1,d:"0,310,0,14,6,480,0,20,1,565,38,64,0,740,0,14,"+
"0,756,0,14,1,930,18,56,6,965,18,20,1,1060,52,70,"+
"11,1115,92,12,0,1250,0,14,6,1410,0,20,1,1500,40,60,"+
"0,1680,0,14,0,1696,0,14,3,1880,0,12,1,2070,28,58,"+
"2,2260,28,58,1,2450,22,54,2,2450,22,54,23,2470,74,12,"+
"1,2650,30,60,2,2840,26,60,4,3040,0,12,6,3230,0,20,"+
"1,3320,40,65,0,3510,0,14,0,3526,0,14,6,3700,0,20,"+
"1,3790,42,65,0,3980,0,14,5,4180,0,14"},
{s:4.5,b:2,d:"0,300,0,14,7,460,34,16,1,535,36,60,0,720,0,14,"+
"0,736,0,14,7,900,32,16,7,1010,54,16,1,1100,54,65,"+
"11,1150,94,12,0,1300,0,14,6,1460,0,20,7,1560,52,16,"+
"1,1650,52,65,3,1860,0,12,1,2040,30,55,2,2210,30,55,"+
"1,2380,24,50,2,2380,24,50,23,2400,74,12,1,2560,32,55,"+
"2,2730,28,55,4,2920,0,12,0,3110,0,14,0,3126,0,14,"+
"7,3290,34,16,1,3370,36,56,7,3510,56,16,1,3600,56,64,"+
"0,3800,0,14,0,3816,0,14,5,4020,0,14"},
{s:4.5,b:5,d:"0,300,0,14,1,460,20,56,0,630,0,14,8,800,0,12,"+
"10,980,0,14,2,1150,20,58,11,1170,18,12,10,1340,0,14,"+
"10,1356,0,14,9,1540,0,12,0,1720,0,14,7,1880,30,16,"+
"1,1995,28,60,3,2180,0,12,1,2360,28,55,2,2540,28,55,"+
"1,2720,24,50,2,2720,24,50,23,2740,74,12,4,2920,0,12,"+
"8,3100,0,12,10,3280,0,14,2,3450,22,60,9,3650,0,12,"+
"0,3830,0,14,0,3846,0,14,5,4060,0,14"},
{s:4.7,b:1,d:"0,290,0,14,0,306,0,14,7,470,34,16,1,560,34,54,"+
"6,690,0,20,1,780,62,60,11,830,96,12,0,960,0,14,"+
"8,1130,0,12,10,1320,0,14,2,1460,22,85,10,1660,0,14,"+
"9,1840,0,12,0,2010,0,14,7,2170,34,16,1,2315,30,60,"+
"3,2500,0,12,1,2680,32,55,2,2850,32,55,1,3020,26,50,"+
"2,3020,26,50,23,3040,74,12,1,3200,34,55,2,3370,30,55,"+
"4,3560,0,12,0,3750,0,14,0,3766,0,14,7,3930,34,16,"+
"1,4030,34,62,0,4220,0,14,0,4236,0,14,5,4440,0,14"},
{s:4.8,b:2,d:"0,290,0,14,1,460,22,52,7,590,42,16,1,680,44,58,"+
"8,850,0,12,10,1030,0,14,2,1180,24,75,11,1210,18,12,"+
"10,1380,0,14,9,1550,0,12,0,1730,0,14,0,1746,0,14,"+
"6,1920,0,20,1,2010,48,65,3,2210,0,12,1,2390,32,55,"+
"2,2560,32,55,1,2730,26,50,2,2730,26,50,23,2750,74,12,"+
"1,2910,36,55,2,3080,32,55,4,3270,0,12,8,3450,0,12,"+
"10,3630,0,14,2,3790,26,70,9,3980,0,12,0,4160,0,14,"+
"0,4176,0,14,5,4380,0,14"},
{s:4.9,b:4,d:"0,280,0,14,0,296,0,14,6,460,0,20,1,550,48,60,"+
"7,700,56,16,1,800,66,64,11,855,98,12,0,990,0,14,"+
"0,1006,0,14,7,1180,36,16,1,1280,38,56,6,1440,0,20,"+
"1,1535,66,62,8,1720,0,12,10,1900,0,14,2,2060,24,76,"+
"23,2090,2,12,10,2260,0,14,9,2440,0,12,3,2620,0,12,"+
"1,2800,34,55,2,2970,34,55,1,3140,28,50,2,3140,28,50,"+
"1,3320,36,55,2,3490,32,55,4,3680,0,12,0,3870,0,14,"+
"0,3886,0,14,7,4050,36,16,1,4150,40,62,0,4340,0,14,"+
"0,4356,0,14,5,4560,0,14"},
{s:4.8,b:5,d:"0,290,0,14,0,306,0,14,1,470,26,56,12,650,0,12,"+
"0,840,0,14,7,1010,36,16,1,1110,38,60,11,1160,78,12,"+
"13,1320,0,12,0,1510,0,14,0,1526,0,14,3,1710,0,12,"+
"1,1890,32,55,2,2060,32,55,1,2230,26,50,2,2230,26,50,"+
"23,2250,74,12,1,2410,36,55,2,2580,32,55,4,2770,0,12,"+
"12,2960,0,12,6,3150,0,20,1,3245,46,65,13,3450,0,12,"+
"0,3650,0,14,0,3661,0,14,0,3672,0,14,5,3900,0,14"},
{s:4.8,b:3,d:"0,290,0,14,1,460,26,56,14,640,0,12,0,830,0,14,"+
"10,1010,0,14,2,1180,26,75,11,1210,2,12,0,1390,0,14,"+
"10,1570,0,14,1,1750,28,75,4,1960,0,12,7,2140,36,16,"+
"1,2240,38,60,3,2430,0,12,1,2610,32,55,2,2780,32,55,"+
"1,2950,26,50,2,2950,26,50,23,2970,74,12,4,3150,0,12,"+
"14,3340,0,12,0,3530,0,14,10,3710,0,14,2,3880,26,75,"+
"4,4090,0,12,0,4280,0,14,0,4296,0,14,5,4520,0,14"},
{s:5.1,b:2,d:"0,280,0,14,0,296,0,14,7,460,36,16,1,560,38,56,"+
"14,740,0,12,0,920,0,14,10,1100,0,14,11,1115,2,12,"+
"2,1270,26,75,0,1460,0,14,4,1640,0,12,6,1810,0,20,"+
"1,1905,54,65,3,2100,0,12,1,2280,34,55,2,2450,34,55,"+
"1,2620,28,50,2,2620,28,50,23,2640,74,12,4,2820,0,12,"+
"12,3000,0,12,7,3180,36,16,1,3280,38,60,13,3470,0,12,"+
"14,3650,0,12,0,3840,0,14,10,4020,0,14,4,4200,0,12,"+
"0,4380,0,14,0,4396,0,14,5,4620,0,14"},
{s:5.2,b:1,d:"15,260,0,12,0,430,0,14,1,560,16,44,17,640,18,22,"+
"1,710,30,48,11,750,62,12,0,890,0,14,3,1060,0,12,"+
"17,1230,22,24,17,1390,64,24,17,1560,26,24,4,1740,0,12,"+
"14,1910,0,12,0,2080,0,14,17,2230,36,22,10,2380,0,14,"+
"2,2530,24,68,23,2560,2,12,4,2730,0,12,16,2900,0,12,"+
"6,3070,0,20,1,3170,48,60,17,3340,56,22,15,3510,0,12,"+
"0,3660,0,14,7,3780,26,16,1,3870,28,52,17,3960,42,22,"+
"0,4130,0,14,16,4290,0,12,0,4460,0,14,0,4476,0,14,5,4720,0,14"},
{s:4.9,b:4,d:"0,280,0,14,18,450,0,12,1,620,24,52,2,780,24,52,"+
"17,950,36,22,1,1120,34,54,11,1165,74,12,15,1310,0,12,"+
"2,1470,26,56,1,1640,26,56,16,1820,0,12,14,1990,0,12,"+
"0,2160,0,14,10,2330,0,14,2,2500,26,70,23,2530,2,12,"+
"4,2700,0,12,7,2880,34,16,1,2980,36,58,18,3160,0,12,"+
"17,3340,22,22,17,3510,62,22,4,3690,0,12,0,3870,0,14,"+
"0,3886,0,14,5,4120,0,14"},
{s:5.1,b:1,d:"0,280,0,14,1,450,24,52,20,580,34,26,1,680,38,54,"+
"11,725,78,12,7,850,34,16,1,950,36,56,18,1130,0,12,"+
"20,1310,44,28,17,1490,26,22,4,1670,0,12,15,1840,0,12,"+
"0,1990,0,14,1,2120,22,48,20,2250,30,26,14,2420,0,12,"+
"0,2590,0,14,10,2760,0,14,2,2930,26,72,23,2960,2,12,"+
"16,3120,0,12,3,3300,0,12,17,3470,22,22,17,3640,62,22,"+
"4,3820,0,12,0,4000,0,14,0,4016,0,14,5,4260,0,14"},
{s:5.4,b:3,d:"0,270,0,14,0,282,0,14,7,420,34,16,1,510,38,48,"+
"17,595,46,20,8,720,0,12,10,870,0,14,10,884,0,14,"+
"2,1010,24,62,11,1035,18,12,9,1170,0,12,3,1320,0,12,"+
"17,1470,18,22,17,1620,66,22,23,1625,2,12,17,1770,22,22,"+
"22,1920,2,12,15,2050,0,12,17,2190,24,18,17,2330,68,18,"+
"4,2480,0,12,18,2630,0,12,17,2780,32,22,1,2930,36,52,"+
"14,3090,0,12,0,3240,0,14,10,3390,0,14,2,3540,26,64,"+
"4,3700,0,12,16,3850,0,12,21,3980,1,12,0,4060,0,14,"+
"0,4073,0,14,7,4210,36,16,1,4300,40,56,0,4470,0,14,"+
"0,4482,0,14,0,4494,0,14,5,4740,0,14"},
{s:4.8,b:2,d:"0,280,0,14,1,450,24,54,24,620,0,12,0,820,0,14,"+
"7,1020,34,16,1,1140,38,60,11,1190,78,12,3,1390,0,12,"+
"17,1590,22,22,17,1790,62,22,25,1990,0,12,1,2220,28,70,"+
"23,2255,2,12,2,2480,28,75,26,2740,0,12,4,2930,0,12,"+
"18,3120,0,12,17,3310,34,22,4,3500,0,12,0,3690,0,14,"+
"0,3704,0,14,5,3980,0,14"},
{s:4.9,b:4,d:"0,280,0,14,7,440,34,16,1,540,36,58,27,720,0,12,"+
"1,920,22,60,2,1100,22,60,11,1135,34,12,17,1300,34,20,"+
"28,1480,0,12,3,1660,0,12,17,1840,24,22,17,2020,64,22,"+
"23,2025,2,12,4,2200,0,12,24,2380,0,12,0,2580,0,14,"+
"1,2760,30,68,26,2980,0,12,0,3160,0,14,0,3174,0,14,"+
"5,3420,0,14"},
{s:4.8,b:1,d:"0,280,0,14,1,450,24,52,29,620,0,12,1,800,28,70,"+
"2,960,28,70,11,990,38,12,1,1140,18,65,2,1300,38,65,"+
"1,1460,42,65,2,1620,16,65,23,1645,48,12,4,1800,0,12,"+
"18,1980,0,12,17,2160,36,22,4,2340,0,12,0,2520,0,14,"+
"0,2534,0,14,1,2700,26,56,0,2880,0,14,0,2894,0,14,"+
"5,3140,0,14"},
{s:5.3,b:2,d:"0,270,0,14,7,420,34,16,1,510,38,52,"+
"17,600,48,22,8,740,0,12,10,900,0,14,2,1050,24,64,"+
"11,1080,68,12,9,1220,0,12,3,1380,0,12,17,1540,22,22,"+
"17,1710,64,22,15,1880,0,12,29,2050,0,12,1,2220,28,70,"+
"23,2250,2,12,2,2400,28,70,16,2580,0,12,14,2740,0,12,"+
"27,2900,0,12,1,3080,22,60,2,3260,22,60,28,3440,0,12,"+
"18,3600,0,12,17,3780,34,22,4,3960,0,12,0,4140,0,14,"+
"0,4154,0,14,7,4300,36,16,1,4400,40,60,0,4580,0,14,"+
"0,4594,0,14,5,4840,0,14"},
{s:5.1,b:4,d:"0,280,0,14,30,450,0,12,1,620,26,58,"+
"1,780,52,62,11,830,90,12,0,980,0,14,7,1140,34,16,"+
"1,1250,36,60,17,1420,28,22,4,1600,0,12,3,1780,0,12,"+
"1,1960,28,60,2,2140,28,60,23,2170,74,12,30,2340,0,12,"+
"1,2520,24,55,1,2680,48,65,20,2840,24,45,18,3020,0,12,"+
"17,3200,36,22,29,3380,0,12,1,3560,26,65,2,3740,26,65,"+
"4,3920,0,12,0,4100,0,14,0,4114,0,14,5,4360,0,14"},
{s:5.5,b:3,d:"0,260,0,14,0,273,0,14,29,430,0,12,1,590,26,56,"+
"2,750,26,56,17,910,36,20,11,945,76,12,30,1100,0,12,"+
"1,1280,32,60,17,1450,48,22,3,1630,0,12,17,1810,22,22,"+
"17,1990,64,22,27,2170,0,12,1,2350,24,62,2,2530,24,62,"+
"23,2560,2,12,28,2720,0,12,29,2900,0,12,17,3080,34,22,"+
"4,3260,0,12,0,3440,0,14,0,3453,0,14,7,3610,36,16,"+
"1,3710,40,60,0,3890,0,14,0,3903,0,14,0,3916,0,14,"+
"5,4180,0,14"},
{s:5.2,b:1,d:"0,270,0,14,31,440,0,12,1,610,24,62,2,770,24,62,"+
"10,940,0,14,0,1110,0,14,11,1140,78,12,32,1290,34,68,"+
"0,1360,0,14,0,1374,0,14,30,1540,0,12,1,1720,38,60,"+
"32,1880,44,72,0,1960,0,14,31,2140,0,12,2,2320,24,65,"+
"1,2500,24,65,23,2530,74,12,3,2700,0,12,17,2880,26,22,"+
"17,3060,62,22,31,3240,0,12,10,3420,0,14,0,3600,0,14,"+
"4,3780,0,12,0,3960,0,14,0,3974,0,14,5,4240,0,14"}
];
var pY=GND-16,prY=pY,pY2=CEIL+2,prY2=pY2,prSz=16;
var vY=0,vY2=0,coy=0,coy2=0,jB=0,oU=false,thr=0;
var mode=0,grv=1,mir=false,prMir=false,mini=false;
var dual=false,prDual=false,spd=4.2,spdM=1,ovr=false;
var won=false,nI=0,muI=0,wX=0,prX=0,camY=0,prCamY=0;
var cpX=0,cpY=GND-16,cpY2=CEIL+2,cpM2=0,cpG=1;
var cpM=false,cpMn=false,cpD=false,cpS=1,cpH=false;
var c1=false,c2=false,fc=0,bgC=BLK,alphaOn=false;
var aL=[],aM=[],aE=4280,brk=[];

function dPlAt(m,px,py,mn,id,c){
  var s=mn?9:16;
  if(m===0){
    d.drawFillRect(px,py,s,s,c);
    if(mn){d.drawFillRect(px+2,py+2,2,2,BLK);
      d.drawFillRect(px+5,py+2,2,2,BLK);return;}
    var t=id%5,g=Math.floor(id/5);
    if(g===0){
      d.drawFillRect(px+3,py+3,3,3,BLK);
      d.drawFillRect(px+10,py+3,3,3,BLK);
      if(t===1)d.drawFillRect(px+3,py+10,10,2,BLK);
      else if(t===2)d.drawFillRect(px+5,py+9,6,4,BLK);
      else if(t===3){d.drawFillRect(px+3,py+9,2,2,BLK);
        d.drawFillRect(px+11,py+9,2,2,BLK);
        d.drawFillRect(px+4,py+11,8,2,BLK);}
      else if(t===4)d.drawFillRect(px+2,py+10,12,3,WHT);
    }else if(g===1){
      d.drawFillRect(px+2,py+2,12,12,BLK);
      if(t===0)d.drawFillRect(px+4,py+4,8,8,c);
      else if(t===1)d.drawFillRect(px+6,py+2,4,12,c);
      else if(t===2)d.drawFillRect(px+2,py+6,12,4,c);
      else if(t===3){d.drawFillRect(px+4,py+4,3,3,WHT);
        d.drawFillRect(px+9,py+4,3,3,WHT);}
      else d.drawFillRect(px+5,py+5,6,6,WHT);
    }else if(g===2){
      d.drawFillRect(px+2,py+4,12,3,BLK);
      d.drawFillRect(px+4,py+5,8,1,t%2?RED:WHT);
      if(t>=2)d.drawFillRect(px+3,py+10,10,3,BLK);
      if(t===4)d.drawFillRect(px+6,py+10,4,3,WHT);
    }else{
      d.drawFillRect(px+6,py+2,4,12,BLK);
      d.drawFillRect(px+2,py+6,12,4,BLK);
      if(t===1||t===3)d.drawFillRect(px+5,py+5,6,6,c);
      if(t>=2)d.drawFillRect(px+2,py+2,3,3,BLK);
      if(t===4)d.drawFillRect(px+11,py+11,3,3,BLK);
    }
  }else if(m===1){
    d.drawFillRect(px,py+4,s+2,s-8,c);
    d.drawFillRect(px+3,py+1,s-6,4,c);
    if(mn)return;
    var u=id%4,v=Math.floor(id/4);
    d.drawFillRect(px+5,py+2,4,3,v%2?WHT:BLK);
    if(u===1)d.drawFillRect(px+2,py+7,14,2,BLK);
    else if(u===2)d.drawFillRect(px+13,py+6,5,4,BLK);
    else if(u===3)d.drawFillRect(px+1,py+5,4,6,WHT);
    if(v>=2)d.drawFillRect(px+6,py+6,6,3,v===3?RED:BLK);
  }else if(m===2){
    d.drawFillRect(px+2,py,s-4,s,c);
    d.drawFillRect(px,py+2,s,s-4,c);
    if(mn){d.drawFillRect(px+3,py+3,3,3,BLK);return;}
    var b0=id%4,b1=Math.floor(id/4);
    if(b0===0)d.drawFillRect(px+4,py+4,8,8,BLK);
    else if(b0===1){d.drawFillRect(px+6,py+2,4,12,BLK);
      d.drawFillRect(px+2,py+6,12,4,BLK);}
    else if(b0===2){d.drawFillRect(px+3,py+3,4,4,BLK);
      d.drawFillRect(px+9,py+9,4,4,BLK);}
    else{d.drawFillRect(px+3,py+4,10,3,BLK);
      d.drawFillRect(px+3,py+9,10,3,BLK);}
    if(b1>=1)d.drawFillRect(px+6,py+6,4,4,b1%2?WHT:c);
  }else if(m===3){
    d.drawFillRect(px+3,py,s-6,5,c);
    d.drawFillRect(px,py+5,s,s-7,c);
    if(mn)return;
    var f0=id%4,f1=Math.floor(id/4);
    d.drawFillRect(px+5,py+2,5,3,f1%2?WHT:BLK);
    if(f0===1){d.drawFillRect(px+2,py+7,3,3,BLK);
      d.drawFillRect(px+11,py+7,3,3,BLK);}
    else if(f0===2)d.drawFillRect(px+2,py+7,12,2,BLK);
    else if(f0===3){d.drawFillRect(px+3,py+7,2,3,WHT);
      d.drawFillRect(px+7,py+7,2,3,WHT);
      d.drawFillRect(px+11,py+7,2,3,WHT);}
    if(f1>=2)d.drawFillRect(px+1,py+10,14,2,RED);
  }else if(m===4){
    var up=(vY<0);
    if(mn){
      d.drawFillRect(px,py+(up?5:1),3,3,c);
      d.drawFillRect(px+3,py+(up?3:3),3,3,c);
      d.drawFillRect(px+6,py+(up?1:5),3,3,c);
      return;
    }
    var w0=id%4,w1=Math.floor(id/4);
    if(up){
      d.drawFillRect(px,py+9,6,6,c);
      d.drawFillRect(px+5,py+5,6,6,c);
      d.drawFillRect(px+10,py+1,6,6,c);
      if(w0===1||w0===3)d.drawFillRect(px+6,py+6,4,4,WHT);
      if(w1>=1)d.drawFillRect(px+2,py+10,3,3,BLK);
    }else{
      d.drawFillRect(px,py+1,6,6,c);
      d.drawFillRect(px+5,py+5,6,6,c);
      d.drawFillRect(px+10,py+9,6,6,c);
      if(w0===1||w0===3)d.drawFillRect(px+6,py+6,4,4,WHT);
      if(w1>=1)d.drawFillRect(px+2,py+3,3,3,BLK);
    }
   }else if(m===5){
    var bh=mn?6:11,lh=mn?3:5;
    d.drawFillRect(px+1,py,s-2,bh,c);
    d.drawFillRect(px+2,py+bh,3,lh,c);
    d.drawFillRect(px+s-5,py+bh,3,lh,c);
    if(mn)return;
    var r0=id%4,r1=Math.floor(id/4);
    d.drawFillRect(px+3,py+3,10,3,BLK);
    d.drawFillRect(px+4,py+4,8,1,r1%2?RED:WHT);
    if(r0===1)d.drawFillRect(px+6,py-2,4,2,c);
    else if(r0===2)d.drawFillRect(px+4,py+7,8,2,BLK);
    else if(r0===3)d.drawFillRect(px+2,py+7,12,2,WHT);
  }else{
    var bh2=mn?5:9,lh2=mn?4:7;
    d.drawFillRect(px+2,py,s-4,bh2,c);
    d.drawFillRect(px+1,py+bh2,2,lh2,c);
    d.drawFillRect(px+5,py+bh2,2,lh2,c);
    d.drawFillRect(px+s-7,py+bh2,2,lh2,c);
    d.drawFillRect(px+s-3,py+bh2,2,lh2,c);
    if(!mn)d.drawFillRect(px+4,py+2,s-8,3,id%2?RED:WHT);
  }
}
function dM(){
  d.fill(BLK);d.setTextColor(YEL);d.setTextSize(2);
  d.drawString("GEOMETRY M5",22,6);
  d.setTextColor(CYN);d.setTextSize(1);
  d.drawString("v16",210,10);
  var list=LVN.concat(["Mode: "+(pr?"PRACTICE":"NORMAL"),
    "Shop (120+Colors)","Achievements","Stats","Settings"]);
  var top=mI>3?mI-3:0;
  for(var r=0;r<4;r++){
    var x=top+r,y=30+r*21,ac=(mI===x);
    var c=ac?(x<19?LVC[x]:YEL):WHT;
    if(ac){d.drawLine(4,y-2,236,y-2,c);
      d.drawLine(4,y+14,236,y+14,c);}
    d.setTextColor(c);
    var suf=x<19?" "+bN[x]+"%"+
      (cns[x]===2?"**":(cns[x]===1?"*":"")):"";
    d.drawString((ac?">":" ")+list[x]+suf,6,y+2);
  }
  d.setTextColor(WHT);
  d.drawString("B = Next | M5 = Select",46,120);
}
function dShop(){
  var isC=(shT===6),maxIt=isC?16:20;
  d.fill(BLK);d.setTextColor(YEL);d.setTextSize(2);
  d.drawString(SHN[shT]+" SHOP",10,6);
  d.setTextColor(CYN);d.setTextSize(1);
  d.drawString("Orbs:"+orbs,155,10);
  var top=shI>3?shI-3:0;
  for(var r=0;r<4;r++){
    var x=top+r,y=30+r*21,ac=(shI===x);
    var c=x<maxIt?(ac?(isC?COLS[x]:COLS[curC]):WHT):
      (ac?YEL:WHT);
    if(ac){d.drawLine(8,y-2,184,y-2,c);
      d.drawLine(8,y+14,184,y+14,c);}
    d.setTextColor(c);
    var prc=x*(isC?90:85);
    var st2="";
    if(x<maxIt){
      if(isC)st2=curC===x?"[ON]":(cOwn[x]?"[OWN]":
        "["+prc+"]");
      else st2=sk[shT]===x?"[ON]":(own[shT][x]?"[OWN]":
        (x===1?"[100%]":"["+prc+"]"));
    }
    var lb=x<maxIt?(isC?COLN[x]+" "+st2:
      SHN[shT]+" #"+(x+1)+" "+st2):
      (x===maxIt?"Next Tab ->":"< Back to Menu");
    d.drawString((ac?"> ":"  ")+lb,10,y+2);
  }
  if(shI<maxIt){
    if(isC)d.drawFillRect(200,48,20,20,COLS[shI]);
    else dPlAt(shT,202,50,false,shI,COLS[curC]);
  }
  d.setTextColor(WHT);
  d.drawString("B = Next | M5 = Buy/Equip",38,120);
}
function dSet(){
  d.fill(BLK);d.setTextColor(CYN);d.setTextSize(2);
  d.drawString("SETTINGS",54,6);d.setTextSize(1);
  var op=["Sound: "+(snd?"ON":"OFF"),
    "Auto-Retry: "+(aRet?"ON":"OFF"),
    "Hitbox: "+(ezHb?"EASY":"NORMAL"),
    "BG Color: "+(bgOn?"ON":"OFF"),"< Back to Menu"];
  var top=sI>3?sI-3:0;
  for(var r=0;r<4;r++){
    var x=top+r,y=30+r*21,ac=(sI===x),c=ac?YEL:WHT;
    if(ac){d.drawLine(12,y-2,228,y-2,c);
      d.drawLine(12,y+14,228,y+14,c);}
    d.setTextColor(c);
    d.drawString((ac?"> ":"  ")+op[x],18,y+2);
  }
  d.setTextColor(WHT);
  d.drawString("B = Next | M5 = Change",46,120);
}
function dP(){
  var p=Math.min(100,Math.max(0,Math.floor((wX/aE)*100)));
  d.drawFillRect(8,6,224,12,bgC);
  d.drawLine(8,8,178,8,WHT);d.drawLine(8,15,178,15,WHT);
  d.drawLine(8,8,8,15,WHT);d.drawLine(178,8,178,15,WHT);
  var w=Math.floor((p/100)*168);
  var bc=pr?CYN:(mir?ORG:(grv<0?PRP:COLS[curC]));
  if(w>0)d.drawFillRect(9,9,w,6,bc);
  d.setTextColor(WHT);d.setTextSize(1);
  d.drawString(p+"%",186,8);
}
function dI(t,sx,cy,hp,wp,m,cS,cB,cP,cPd){
  var ix=Math.floor(m?(W-sx-wp):sx);
  if(ix+wp<-10||ix>W+10)return;
  if(alphaOn&&cS!==bgC&&(t===0||t===10)&&sx<95){
    d.drawFillRect(ix+5,GND+cy-6,4,3,GRY);return;
  }
  if(t===0){
    d.drawFillRect(ix,GND+cy-6,14,6,cS);
    d.drawFillRect(ix+3,GND+cy-12,8,6,cS);
    d.drawFillRect(ix+5,GND+cy-18,4,6,cS);
  }else if(t===1)d.drawFillRect(ix,GND+cy-hp,wp,hp,cB);
  else if(t===2)d.drawFillRect(ix,CEIL+cy+1,wp,hp,cB);
  else if((t>=3&&t<=5)||(t>=8&&t<=9)||(t>=12&&t<=16)||
    t===18||(t>=24&&t<=30))
    d.drawFillRect(ix,CEIL+cy+4,wp,GND-CEIL-8,cP);
  else if(t===6)d.drawFillRect(ix,GND+cy-hp-5,wp,5,cPd);
  else if(t===7){
    var oy=GND+cy-hp-14;
    d.drawFillRect(ix+2,oy,12,14,cPd);
    d.drawFillRect(ix,oy+2,16,10,cPd);
  }else if(t===10){
    d.drawFillRect(ix,CEIL+cy+1,14,6,cS);
    d.drawFillRect(ix+3,CEIL+cy+7,8,6,cS);
    d.drawFillRect(ix+5,CEIL+cy+13,4,6,cS);
  }else if((t===11&&!c1)||(t===23&&!c2)){
    var c0=GND+cy-hp-12;
    d.drawFillRect(ix+2,c0,8,12,cPd);
    d.drawFillRect(ix,c0+2,12,8,cPd);
  }else if(t===17){
    var sy=GND+cy-hp-wp,sp=(fc%4<2)?2:0;
    d.drawFillRect(ix+2,sy+2,wp-4,wp-4,cS);
    d.drawFillRect(ix+sp,sy+4,wp-sp*2,wp-8,cS);
    d.drawFillRect(ix+4,sy+sp,wp-8,wp-sp*2,cS);
  }else if(t===20){
    d.drawFillRect(ix,GND+cy-hp,wp,hp,cPd);
    d.drawLine(ix,GND+cy-hp,ix+wp,GND+cy,bgC);
    d.drawLine(ix+wp,GND+cy-hp,ix,GND+cy,bgC);
  }
}
function iSc(){
  d.fill(bgC);
  if(GND+camY<H)d.drawLine(0,GND+camY,W,GND+camY,WHT);
  if(mode>0||grv<0||dual)
    d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);
  dP();
}
function sCp(){
  cpX=wX;cpY=pY;cpY2=pY2;cpM2=mode;cpG=grv;cpM=mir;
  cpMn=mini;cpD=dual;cpS=spdM;cpH=true;
}
function lCp(){
  wX=cpX;prX=cpX;pY=cpY;prY=cpY;pY2=cpY2;prY2=cpY2;
  vY=0;vY2=0;coy=4;coy2=4;jB=0;thr=0;oU=false;
  mode=cpM2;grv=cpG;mir=cpM;prMir=cpM;mini=cpMn;
  dual=cpD;prDual=cpD;spdM=cpS;prSz=mini?9:16;
  camY=0;prCamY=0;iSc();
}
function sLv(n){
  lLv=n;var L=LV[n];spd=L.s;bgC=bgOn?BGS[L.b]:BLK;
  aL=pArr(L.d);aM=pArr(MS[n+1]);
  aE=aL[aL.length-3];alphaOn=false;spdM=1;
  brk=new Array(aL.length);pY=GND-16;prY=pY;
  pY2=CEIL+2;prY2=pY2;prSz=16;vY=0;vY2=0;coy=4;
  coy2=4;jB=0;thr=0;oU=false;mode=0;grv=1;mir=false;
  prMir=false;mini=false;dual=false;prDual=false;
  wX=0;prX=0;camY=0;prCamY=0;nI=0;ovr=false;won=false;
  cpH=false;c1=false;c2=false;if(pr)sCp();
  stt="PLAY";iSc();
}
load();dM();var mF=0,M0=pArr(MS[I0]);
while(true){
  var cl=k.getSelPress(),nx=k.getNextPress();
  if(k.getEscPress())break;
  if(stt==="MENU"){
    if(nx){mI=(mI+1)%26;if(snd)a.tone(520,30,true);
      dM();delay(120);}
    if(cl){
      if(mI<21){sLv(mI);delay(150);}
      else if(mI===21){pr=!pr;dM();delay(150);}
      else if(mI===22){stt="SHOP";shT=0;shI=0;
        dShop();delay(150);}
      else if(mI===23){stt="ACH";acI=0;delay(150);}
      else if(mI===24){stt="STAT";delay(150);}
      else{stt="SET";sI=0;dSet();delay(150);}
    }
    mF++;if(snd&&mF%8===0){
      var mf=M0[muI];if(mf>0)a.tone(mf,75,true);
      muI=(muI+1)%M0.length;
    }
    delay(25);continue;
  }
  if(stt==="ACH"){
    d.fill(BLK);d.setTextColor(ORG);d.setTextSize(2);
    d.drawString("ACHIEVEMENTS",34,6);d.setTextSize(1);
    if(nx){acI=(acI+1)%19;delay(120);}
    if(cl){stt="MENU";dM();delay(150);continue;}
    var top=acI>3?acI-3:0;
    for(var r=0;r<4;r++){
      var x=top+r,y=30+r*21,dn=bN[x]===100;
      d.setTextColor(dn?GRN:(acI===x?YEL:WHT));
      d.drawString((acI===x?">":" ")+LVN[x]+
        (dn?" [OK]":" [LOCK]"),6,y+2);
    }
    delay(25);continue;
  }
  if(stt==="STAT"){
    d.fill(BLK);d.setTextColor(CYN);d.setTextSize(2);
    d.drawString("STATISTICS",44,6);d.setTextSize(1);
    var cc=0,lc=0;
    for(var i=0;i<19;i++){cc+=cns[i];if(bN[i]===100)lc++;}
    d.setTextColor(YEL);d.drawString("Orbs: "+orbs,20,36);
    d.setTextColor(GRN);d.drawString("Total: "+totO,20,54);
    d.setTextColor(ORG);d.drawString("Coins: "+cc+"/38",20,72);
    d.setTextColor(CYN);d.drawString("Levels: "+lc+"/19",20,90);
    if(cl||nx){stt="MENU";dM();delay(150);}
    delay(25);continue;
  }
  if(stt==="SHOP"){
    var isC=(shT===6),maxIt=isC?16:20;
    if(nx){shI=(shI+1)%(maxIt+2);dShop();delay(120);}
    if(cl){
      if(shI===maxIt+1){stt="MENU";dM();delay(150);continue;}
      else if(shI===maxIt){shT=(shT+1)%7;shI=0;}
      else if(isC){
        if(cOwn[shI]){curC=shI;save();}
        else if(orbs>=shI*90){
          orbs-=shI*90;cOwn[shI]=1;curC=shI;save();
        }
      }else{
        if(own[shT][shI]){sk[shT]=shI;save();}
        else if(shI!==1&&orbs>=shI*85){
          orbs-=shI*85;own[shT][shI]=1;sk[shT]=shI;save();
        }
      }
      dShop();delay(150);
    }
    delay(25);continue;
  }
  if(stt==="SET"){
    if(nx){sI=(sI+1)%5;dSet();delay(120);}
    if(cl){
      if(sI===0)snd=!snd;else if(sI===1)aRet=!aRet;
      else if(sI===2)ezHb=!ezHb;else if(sI===3)bgOn=!bgOn;
      else{stt="MENU";dM();delay(150);continue;}
      dSet();delay(150);
    }
    delay(25);continue;
  }
  if(ovr||won){
    if(cl){sLv(lLv);delay(200);}
    else if(nx){stt="MENU";muI=0;dM();delay(200);}
    delay(30);continue;
  }
  if(pr&&nx){sCp();if(snd)a.tone(950,35,true);}
  var sz=mini?9:16;prY=Math.floor(pY);prY2=Math.floor(pY2);
  prX=wX;prCamY=camY;prMir=mir;prDual=dual;prSz=sz;
  if(mode===0){
    if(cl){jB=8;oU=false;}
    if(jB>0&&(coy>0||(dual&&coy2>0))){
      if(coy>0){vY=(mini?-8.8:-10.8)*grv;coy=0;}
      if(dual&&coy2>0){vY2=(mini?8.8:10.8)*grv;coy2=0;}
      jB=0;
    }
    if(jB>0)jB--;vY+=0.98*grv;if(dual)vY2-=0.98*grv;
  }else if(mode===1){
    if(cl)thr=9;
    if(thr>0){vY-=0.55;if(vY<-3.0)vY=-3.0;
      if(dual){vY2+=0.55;if(vY2>3.0)vY2=3.0;}thr--;}
    else{vY+=0.28;if(vY>3.0)vY=3.0;
      if(dual){vY2-=0.28;if(vY2<-3.0)vY2=-3.0;}}
  }else if(mode===2){
    if(cl){jB=6;oU=false;}
    if(jB>0&&coy>0){grv=-grv;vY=3.5*grv;coy=0;jB=0;}
    if(jB>0)jB--;vY+=0.85*grv;
  }else if(mode===3){
    if(cl){vY=(mini?-7.2:-8.8)*grv;
      if(dual)vY2=(mini?7.2:8.8)*grv;}
    vY+=0.85*grv;if(dual)vY2-=0.85*grv;
  }else if(mode===4){
    if(cl)thr=16;
    var wSpd=spd*spdM;
    if(thr>0){
      vY=-wSpd*grv;if(dual)vY2=wSpd*grv;thr--;
    }else{
      vY=wSpd*grv;if(dual)vY2=-wSpd*grv;
    }
  }else if(mode===5){
    if(cl){oU=false;
      if(coy>0||(dual&&coy2>0)){
        if(coy>0){vY=(mini?-6.6:-8.0)*grv;coy=0;}
        if(dual&&coy2>0){vY2=(mini?6.6:8.0)*grv;coy2=0;}
        thr=23;
      }
    }
    if(thr>0){
      if(cl||thr>19){
        vY-=(mini?1.06:1.24)*grv;
        if(grv>0&&vY<-8.6)vY=-8.6;
        if(grv<0&&vY>8.6)vY=8.6;
        if(dual){vY2+=(mini?1.06:1.24)*grv;}
        thr--;
      }else thr=0;
    }
    vY+=0.95*grv;if(dual)vY2-=0.95*grv;
  }else{
    if(cl&&coy>0){
      grv=-grv;pY=(grv<0)?(CEIL+1):(GND-sz);
      vY=0;coy=0;if(snd)a.tone(840,35,true);
    }
    vY+=1.1*grv;
  }
  if(typeof dashT!=="undefined"&&dashT>0){
    if(cl||dashT>10){vY=0;if(dual)vY2=0;dashT--;}
    else dashT=0;
  }
  var oB=pY+sz,oT=pY,oB2=pY2+sz,oT2=pY2;
  pY+=vY;if(coy>0)coy--;if(dual){pY2+=vY2;if(coy2>0)coy2--;}
  if(grv>0&&pY>=GND-sz){pY=GND-sz;vY=0;coy=4;}
  if(grv<0&&pY<=CEIL+1){pY=CEIL+1;vY=0;coy=4;}
  if(dual){
    if(grv>0&&pY2<=CEIL+1){pY2=CEIL+1;vY2=0;coy2=4;}
    if(grv<0&&pY2>=GND-sz){pY2=GND-sz;vY2=0;coy2=4;}
  }
  if((mode===0||mode===5)&&grv>0&&pY<-55){
    pY=-55;if(vY<0)vY=0;
  }
  if(!dual&&(mode===0||mode===5)&&grv<0&&pY>GND-sz)ovr=true;
  if((mode===1||mode===3||mode===4)&&pY<=CEIL+1)
    {pY=CEIL+1;vY=0;}
  if(mode===4&&pY>=GND-sz){pY=GND-sz;vY=0;}
  var tCam=(!dual&&pY<50)?Math.floor(50-pY):0;
  if(tCam>85)tCam=85;
  if(camY<tCam)camY+=Math.ceil((tCam-camY)*0.35);
  else if(camY>tCam)camY-=Math.ceil((camY-tCam)*0.35);
  wX+=spd*spdM;var ln=aL.length,pad=ezHb?2:0,pR=30+sz;
  for(var i=0;i<ln;i+=4){
    var t=aL[i],sx=aL[i+1]-wX,hp=aL[i+2],wp=aL[i+3];
    if(sx+wp<-10||sx>W+10||(t===20&&brk[i]))continue;
    if(t===0&&((pR-3-pad>sx+4&&33+pad<sx+10&&
      pY+sz-1-pad>GND-13)||(dual&&pR-3-pad>sx+4&&
      33+pad<sx+10&&pY2+sz-1-pad>GND-13)))ovr=true;
    else if(t===1&&pR-1>sx+1&&31<sx+wp-1){
      var bT=GND-hp;
      if(grv>0&&oB<=bT+7&&pY+sz>=bT&&vY>=0)
        {pY=bT-sz;vY=0;coy=4;}
      else if(pY+sz>bT+7)ovr=true;
      if(dual){
        if(grv<0&&oB2<=bT+7&&pY2+sz>=bT&&vY2>=0)
          {pY2=bT-sz;vY2=0;coy2=4;}
        else if(pY2+sz>bT+7)ovr=true;
      }
    }else if(t===2&&pR-1>sx+1&&31<sx+wp-1){
      var cB=CEIL+1+hp;
      if(oT>=cB-7&&pY<=cB&&vY<=0)
        {pY=cB;vY=0;if(grv<0)coy=4;}
      else if(pY<cB-7)ovr=true;
      if(dual){
        if(oT2>=cB-7&&pY2<=cB&&vY2<=0)
          {pY2=cB;vY2=0;coy2=4;}
        else if(pY2<cB-7)ovr=true;
      }
    }else if(t===3&&mode!==1&&pR>sx&&30<sx+wp){
      mode=1;grv=1;vY=0;thr=5;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);if(pr)sCp();
    }else if(t===4&&mode!==0&&pR>sx&&30<sx+wp){
      mode=0;grv=1;vY=0;thr=0;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,bgC);if(pr)sCp();
    }else if(t===5&&pR>=sx)won=true;
    else if(t===6&&mode!==1&&grv>0){
      var pY3=GND-hp-5;
      if(pR-1>sx&&31<sx+wp&&pY+sz>=pY3&&pY<pY3+6){
        vY=-13.6;coy=0;jB=0;if(snd)a.tone(880,40,true);
      }
    }else if(t===7&&mode!==1&&!oU&&(jB>0||(mode===5&&cl))){
      var oY=GND-hp-14;
      if(pR+2>sx-6&&28<sx+wp+6&&pY+sz+2>oY-6&&
        pY-2<oY+20){
        if(mode===2)grv=-grv;
        vY=(mini?-10.8:-12.6)*grv;jB=0;coy=0;oU=true;
        if(snd)a.tone(920,40,true);
      }
    }else if(t===8&&mode!==1&&grv>0&&pR>sx&&30<sx+wp){
      grv=-1;vY=-3;coy=0;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);if(pr)sCp();
    }else if(t===9&&mode!==1&&grv<0&&pR>sx&&30<sx+wp){
      grv=1;vY=3;coy=0;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,bgC);if(pr)sCp();
    }else if(t===10&&((pR-3-pad>sx+4&&33+pad<sx+10&&
      pY+1+pad<CEIL+14)||(dual&&pR-3-pad>sx+4&&
      33+pad<sx+10&&pY2+1+pad<CEIL+14)))ovr=true;
    else if(t===11&&!c1){
      var cY=GND-hp-12;
      if(pR>sx&&30<sx+wp&&((pY+sz>cY&&pY<cY+12)||
        (dual&&pY2+sz>cY&&pY2<cY+12))){
        c1=true;dI(11,sx,camY,hp,wp,mir,bgC,bgC,bgC,bgC);
        if(snd)a.tone(1046,60,true);
      }
    }else if((t===12&&!mir||t===13&&mir)&&pR>sx&&30<sx+wp){
      mir=!mir;iSc();if(pr)sCp();
    }else if(t===14&&mode!==2&&pR>sx&&30<sx+wp){
      mode=2;vY=0;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);if(pr)sCp();
    }else if((t===15&&!mini||t===16&&mini)&&
      pR>sx&&30<sx+wp){mini=!mini;pY+=mini?7:-7;if(pr)sCp();}
    else if(t===17){
      var sy=GND-hp-wp;
      if((pR-2-pad>sx+2&&32+pad<sx+wp-2&&
        pY+sz-2-pad>sy+2&&pY+2+pad<sy+wp-2)||
        (dual&&pR-2-pad>sx+2&&32+pad<sx+wp-2&&
        pY2+sz-2-pad>sy+2&&pY2+2+pad<sy+wp-2))ovr=true;
    }else if(t===18&&mode!==3&&pR>sx&&30<sx+wp){
      mode=3;grv=1;vY=0;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);if(pr)sCp();
    }else if(t===20&&pR-1>sx+1&&31<sx+wp-1&&
      pY+sz>=GND-hp&&pY<=GND){
      brk[i]=1;dI(20,sx,camY,hp,wp,mir,bgC,bgC,bgC,bgC);
    }else if(t===21&&pR>sx&&30<sx+wp)alphaOn=(hp>0);
    else if(t===22&&pR>sx&&30<sx+wp&&bgOn){
      var nc=BGS[hp]||BGS[I4];
      if(bgC!==nc){bgC=nc;iSc();}
    }else if(t===23&&!c2){
      var cY2=GND-hp-12;
      if(pR>sx&&30<sx+wp&&((pY+sz>cY2&&pY<cY2+12)||
        (dual&&pY2+sz>cY2&&pY2<cY2+12))){
        c2=true;dI(23,sx,camY,hp,wp,mir,bgC,bgC,bgC,bgC);
        if(snd)a.tone(1175,60,true);
      }
    }else if((t>=24&&t<=26)&&pR>sx&&30<sx+wp){
      var ns=t===24?1.35:(t===25?1.65:1);
      if(spdM!==ns){spdM=ns;if(pr)sCp();}
    }else if((t===27&&!dual||t===28&&dual)&&
      pR>sx&&30<sx+wp){
      dual=!dual;if(dual){pY2=CEIL+2;vY2=0;coy2=4;
        d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);}
      else iSc();if(pr)sCp();
    }else if(t===29&&mode!==4&&pR>sx&&30<sx+wp){
      mode=4;grv=1;vY=0;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);if(pr)sCp();
    }else if(t===30&&mode!==5&&pR>sx&&30<sx+wp){
      mode=5;grv=1;vY=0;thr=0;
      d.drawLine(0,CEIL+camY,W,CEIL+camY,bgC);if(pr)sCp();
    }
  }
  var pct=Math.min(100,Math.max(0,Math.floor((wX/aE)*100)));
  if(ovr&&pr&&cpH){
    if(pct>bP[lLv]){bP[lLv]=pct;save();}
    ovr=false;if(snd)a.tone(220,90,true);lCp();
    delay(120);continue;
  }
  if(ovr){
    if(!pr&&pct>bN[lLv]){orbs+=pct-bN[lLv];
      totO+=pct-bN[lLv];bN[lLv]=pct;save();}
    if(snd)a.tone(180,180,true);
    if(aRet){delay(180);sLv(lLv);continue;}
    d.fill(BLK);d.setTextColor(WHT);d.setTextSize(2);
    d.drawString("GAME OVER",45,20);d.setTextSize(1);
    d.drawString("Progress: "+pct+"% | Orbs: "+orbs,32,56);
    d.drawString("M5 = Retry | B = Menu",48,88);
    delay(250);continue;
  }
  if(won){
    if(!pr){
      if(bN[lLv]<100){orbs+=100-bN[lLv]+150;
        totO+=100-bN[lLv]+150;}
      bN[lLv]=100;var nc=(c1?1:0)+(c2?1:0);
      if(nc>cns[lLv])cns[lLv]=nc;
      own[lLv%6][I1]=1;save();
    }
    d.fill(BLK);d.setTextColor(pr?CYN:GRN);
    d.setTextSize(2);
    d.drawString(pr?"PRACTICE DONE!":"100% COMPLETE!",20,18);
    d.setTextColor(YEL);d.setTextSize(1);
    d.drawString("Orbs: "+orbs+" | Coins: "+cns[lLv]+"/2",42,56);
    d.setTextColor(WHT);
    d.drawString("M5 = Again | B = Menu",48,88);
    delay(250);continue;
  }
  if(prCamY!==camY){
    if(GND+prCamY<H)d.drawLine(0,GND+prCamY,W,GND+prCamY,bgC);
    if(mode>0||grv<0||dual)
      d.drawLine(0,CEIL+prCamY,W,CEIL+prCamY,bgC);
  }
  if(GND+camY<H)d.drawLine(0,GND+camY,W,GND+camY,WHT);
  if(mode>0||grv<0||dual)
    d.drawLine(0,CEIL+camY,W,CEIL+camY,WHT);
  var pCol=mir?ORG:(grv<0?PRP:COLS[curC]);
   d.drawFillRect(prMir?(W-32-prSz):30,
    prY+prCamY,prSz+2,prSz+2,bgC);
  if(prDual)d.drawFillRect(prMir?(W-32-prSz):30,
    prY2+prCamY,prSz+2,prSz,bgC);
  var px=mir?(mode===1?W-48:W-30-sz):30;
  dPlAt(mode,px,Math.floor(pY)+camY,mini,sk[mode],pCol);
  if(dual)dPlAt(mode,px,Math.floor(pY2)+camY,mini,sk[mode],ORG);
  for(var j=0;j<ln;j+=4){
    var oT2=aL[j],ox=aL[j+1]-prX,nx2=aL[j+1]-wX;
    var h2=aL[j+2],ow=aL[j+3];
    if(ox+ow>=-15&&ox<=W+15)
      dI(oT2,ox,prCamY,h2,ow,prMir,bgC,bgC,bgC,bgC);
    if(nx2+ow>=-15&&nx2<=W+15&&!(oT2===20&&brk[j])){
      var pc=(oT2===3||oT2===8||oT2===12||oT2===14||
        oT2===27)?(oT2===12||oT2===27?ORG:
        (oT2===14?RED:YEL)):((oT2===15||oT2===25||
        oT2===29)?PNK:((oT2===16||oT2===24)?GRN:
        ((oT2===18||oT2===30)?ICE:((oT2===4||oT2===9||
        oT2===13||oT2===26||oT2===28)?CYN:PRP))));
      dI(oT2,nx2,camY,h2,ow,mir,RED,CYN,pc,YEL);
    }
  }
  fc++;if(pr&&mode!==1&&coy>0&&fc%70===0)sCp();
  var stp=spdM>1.4?3:(spdM>1.1?4:6);
  if(snd&&fc%stp===0){
    var fq=aM[nI];
    if(fq>0)a.tone(mode===1?fq*2:
      (mini?Math.floor(fq*1.25):fq),45,true);
    nI=(nI+1)%aM.length;
  }
  if(camY>0||prCamY>0||fc%5===0)dP();delay(25);
}