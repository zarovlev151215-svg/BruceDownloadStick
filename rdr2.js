var D = require("display");
var K = require("keyboard");
var A = require("audio");
var S = require("storage");

var BLK = D.color(0, 0, 0);
var WHT = D.color(255, 255, 255);
var SAND = D.color(185, 135, 70);
var ROCK = D.color(110, 75, 45);
var WATER = D.color(30, 105, 185);
var WOOD = D.color(120, 65, 30);
var RAIL = D.color(80, 80, 90);
var RED = D.color(220, 25, 25);
var DRED = D.color(130, 15, 15);
var GLD = D.color(255, 200, 0);
var GRN = D.color(40, 200, 70);
var CYN = D.color(0, 210, 255);
var PRP = D.color(185, 45, 230);

var SAVE_FILE = "/rdr2_save.txt";
var MW = 30;
var MH = 30;
var TS = 16;

var map = new Array(MW * MH);
var px = 6, py = 6;
var dir = 1;
var onHorse = true;
var horseLv = 1;
var horseNames = new Array("", "TENNESSEE", "TURKOMAN", "WHITE ARABIAN");

var hp = 100;
var money = 60;
var honor = 50;
var gunLv = 1;
var gunNames = new Array(
  "",
  "DERRINGER", "CATTLEMAN", "NAVY COLT", "PEACEMAKER", "SCHOFIELD",
  "LEMAT REV", "DOUBLE BAR", "SAWED-OFF", "PUMP SHOT", "LEVER SHOT",
  "VARMINT RIF", "CARBINE", "WINCHESTER", "SPRINGFIELD", "HENRY RIFLE",
  "ROLLING BLK", "SHARPS 74", "BUFFALO RIF", "ARTHUR GOLD", "GATLING GUN"
);
var gunDmg = new Array(
  0,
  20, 28, 36, 45, 55,
  65, 78, 92, 108, 125,
  142, 160, 180, 205, 230,
  260, 295, 335, 380, 450
);
var gunPrices = new Array(
  0,
  0, 40, 75, 110, 150,
  200, 260, 330, 410, 500,
  600, 720, 850, 1000, 1200,
  1450, 1750, 2100, 2500, 3200
);

var chapter = 1;
var bountiesDone = 0;
var tick = 0;

var trainX = 2, trainY = 18, trainGold = 150;
var mTargetX = 10, mTargetY = 18;
var mEnemies = new Array();
var bountyActive = false;
var bx = 22, by = 8, bhp = 100, bReward = 80;
var bullets = new Array();

function getT(x, y) {
  if (x < 0 || x >= MW || y < 0 || y >= MH) return 1;
  return map[y * MW + x];
}

function setT(x, y, v) {
  if (x >= 0 && x < MW && y >= 0 && y < MH) map[y * MW + x] = v;
}

function beep(f, d) {
  try { A.tone(f, d); } catch (e) {}
}

function wRel() {
  while (K.getSelPress() || K.getNextPress() || K.getPrevPress()) delay(20);
}

function showIntro() {
  D.fill(DRED);
  var lx = 92, ly = 14, lw = 56, lh = 56;
  D.drawFillRect(lx, ly, lw, lh, RED);
  D.drawRect(lx, ly, lw, lh, BLK);
  D.drawRect(lx + 2, ly + 2, lw - 4, lh - 4, WHT);

  D.setTextSize(4); D.setTextColor(WHT);
  D.drawString("S", lx + 13, ly + 13);
  D.setTextSize(2); D.setTextColor(GLD);
  D.drawString("*", lx + 36, ly + 34);

  D.setTextSize(1); D.setTextColor(WHT);
  D.drawString("STICKSTAR GAMES PRESENTS", 48, 82);
  D.setTextColor(GLD);
  D.drawString("ARTHUR MORGAN STORY (1899)", 44, 96);

  beep(220, 120); delay(130);
  beep(262, 120); delay(130);
  beep(330, 140); delay(150);
  beep(294, 320);
  delay(900);
}

function showMainMenu() {
  var hasSave = false;
  var info = "NEW (1899)";
  if (S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        hasSave = true;
        var p = raw.split("|");
        var ch = parseInt(p[7], 10) || 1;
        info = "$" + p[0] + " | CH." + (ch > 6 ? "DONE" : ch + "/6");
      }
    } catch (e) {}
  }

  var sel = 0, rd = true;
  while (true) {
    if (rd) {
      D.fill(BLK);
      D.drawRect(3, 3, 234, 129, RED);
      D.drawFillRect(6, 6, 228, 28, DRED);
      D.setTextSize(1);
      D.setTextColor(WHT);
      D.drawString("RED STICK REDEMPTION II", 50, 11);
      D.setTextColor(GLD);
      D.drawString("ARTHUR: " + info, 60, 23);

      var opts = new Array(
        hasSave ? "CONTINUE ARTHUR'S STORY" : "START STORY (1899)",
        "NEW GAME (RESET)",
        "VAN DER LINDE GUIDE",
        "EXIT TO STICK STORE"
      );

      for (var i = 0; i < 4; i++) {
        var y = 40 + i * 19;
        var c = (i === 3) ? DRED : RED;
        if (i === sel) {
          D.drawFillRect(16, y, 208, 16, c);
          D.setTextColor(WHT);
          D.drawString("> " + opts[i], 22, y + 4);
        } else {
          D.setTextColor(WHT);
          D.drawString("  " + opts[i], 22, y + 4);
        }
      }
      D.setTextColor(GLD);
      D.drawString("TOP:Up | BOT:Down | M5:Select", 28, 120);
      rd = false;
    }

    if (K.getNextPress()) { sel = (sel + 1) % 4; beep(300, 20); rd = true; wRel(); }
    if (K.getPrevPress()) { sel = (sel + 3) % 4; beep(300, 20); rd = true; wRel(); }
    if (K.getEscPress()) { beep(200, 40); wRel(); return "EXIT"; }
    if (K.getSelPress()) {
      wRel();
      if (sel === 0) { beep(500, 50); return hasSave ? "LOAD" : "NEW"; }
      if (sel === 1) { beep(450, 50); return "NEW"; }
      if (sel === 2) {
        D.fill(BLK); D.drawRect(6, 6, 228, 123, GLD); D.setTextSize(1);
        D.setTextColor(RED); D.drawString("ARTHUR MORGAN (1899):", 14, 14);
        D.setTextColor(WHT); D.drawString("Follow purple [M] for 6 Chapters!", 14, 30);
        D.setTextColor(GLD); D.drawString("[G] Gunsmith: 20 Guns Catalog", 14, 46);
        D.setTextColor(CYN); D.drawString("[B] Sheriff: Bounty Contracts", 14, 60);
        D.setTextColor(GRN); D.drawString("[S] Saloon ($15) | [H] Stable", 14, 74);
        D.setTextColor(WHT); D.drawString("M5: Dead Eye | HOLD M5: Camp", 14, 90);
        D.setTextColor(GLD); D.drawString("Press M5 to return...", 54, 112);
        while (!K.getSelPress() && !K.getEscPress()) delay(30);
        wRel(); rd = true;
      }
      if (sel === 3) { beep(200, 40); return "EXIT"; }
    }
    delay(30);
  }
}
function buildFrontier() {
  for (var y = 0; y < MH; y++) {
    for (var x = 0; x < MW; x++) {
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) {
        setT(x, y, 1);
      } else if (x === 14 || x === 15) {
        if (y === 7 || y === 22) setT(x, y, 3);
        else setT(x, y, 2);
      } else if (y === 18 && x !== 14 && x !== 15) {
        setT(x, y, 4);
      } else if ((x * 7 + y * 13) % 19 === 0 && x > 8 && y > 8) {
        setT(x, y, 1);
      } else {
        setT(x, y, 0);
      }
    }
  }
  setT(14, 18, 3);
  setT(15, 18, 3);

  setT(4, 4, 5);
  setT(8, 4, 6);
  setT(4, 8, 7);
  setT(8, 8, 8);
  setT(24, 12, 5);
  setT(24, 15, 7);

  bullets = new Array();
  trainX = 2; trainY = 18; trainGold = 150;
  if (typeof Duktape !== "undefined") Duktape.gc();
}

function saveRDR() {
  if (!S) return;
  try {
    var d = money + "|" + gunLv + "|" + horseLv + "|" + honor + "|" + bountiesDone + "|" + px + "|" + py + "|" + chapter;
    if (S.remove) try { S.remove(SAVE_FILE); } catch (e0) {}
    S.write(SAVE_FILE, d);
  } catch (e) {}
}

function showChapterScreen(title, sub, l1, l2, rew) {
  D.fill(BLK);
  D.drawRect(5, 5, 230, 125, RED);
  D.setTextSize(1);
  D.setTextColor(GLD);
  D.drawString("CHAPTER " + chapter + ": " + title, 12, 12);
  D.setTextColor(RED);
  D.drawString(sub, 12, 24);
  D.drawLine(10, 35, 230, 35, RED);
  D.setTextColor(WHT);
  D.drawString(l1, 12, 44);
  D.setTextColor(CYN);
  D.drawString(l2, 12, 58);
  D.setTextColor(GRN);
  D.drawString("REWARD: " + rew, 12, 78);
  D.setTextColor(PRP);
  D.drawString("Follow purple [M] marker!", 12, 94);
  D.setTextColor(WHT);
  D.drawString("Press M5 to ride...", 60, 114);
  beep(330, 70); delay(80); beep(440, 100);
  wRel();
  while (!K.getSelPress() && !K.getEscPress()) delay(30);
  wRel();
}

function setupChapter() {
  mEnemies = new Array();
  if (chapter === 1) {
    mTargetX = 10; mTargetY = 18;
    trainGold = 150;
    showChapterScreen("COLTER (1899)", "WHO THE HELL IS LEVITICUS?", "Dutch needs money! Rob the", "Cornwall Train on rails [M]!", "+$150");
  } else if (chapter === 2) {
    mTargetX = 11; mTargetY = 12;
    mEnemies.push({ x: 10, y: 12, hp: 55 });
    mEnemies.push({ x: 11, y: 11, hp: 55 });
    mEnemies.push({ x: 12, y: 12, hp: 65 });
    showChapterScreen("HORSESHOE", "PAYING A SOCIAL CALL", "Colm O'Driscoll's boys are", "near camp! Wipe out 3 thugs!", "+$250");
  } else if (chapter === 3) {
    mTargetX = 22; mTargetY = 24;
    mEnemies.push({ x: 21, y: 24, hp: 90 });
    mEnemies.push({ x: 23, y: 24, hp: 90 });
    mEnemies.push({ x: 22, y: 25, hp: 140 });
    showChapterScreen("CLEMENS POINT", "BLOOD FEUDS, ANCIENT", "Braithwaites took Jack!", "Storm South Manor & save him!", "+$450");
  } else if (chapter === 4) {
    mTargetX = 25; mTargetY = 10;
    mEnemies.push({ x: 24, y: 10, hp: 130 });
    mEnemies.push({ x: 26, y: 10, hp: 130 });
    mEnemies.push({ x: 25, y: 9, hp: 160 });
    showChapterScreen("SAINT DENIS", "BANKING, THE OLD ART", "Dutch's big bank heist in", "East City! Fight Pinkertons!", "+$750");
  } else if (chapter === 5) {
    mTargetX = 20; mTargetY = 6;
    mEnemies.push({ x: 19, y: 6, hp: 180 });
    mEnemies.push({ x: 21, y: 6, hp: 180 });
    mEnemies.push({ x: 20, y: 5, hp: 200 });
    mEnemies.push({ x: 20, y: 7, hp: 220 });
    showChapterScreen("BEAVER HOLLOW", "AGENT MILTON'S RAID", "Pinkertons found the cave!", "Defend the gang in North!", "+$1000");
  } else if (chapter === 6) {
    mTargetX = 26; mTargetY = 4;
    mEnemies.push({ x: 26, y: 4, hp: 400 });
    showChapterScreen("REDEMPTION", "ARTHUR'S LAST STAND", "Micah Bell is a rat! Ride", "to Ridge [M] for final Duel!", "+$2500 & LEGEND");
  }
}

function initRDR(isNew) {
  buildFrontier();
  px = 6; py = 6; dir = 1; onHorse = true;
  hp = 100; money = 60; honor = 50; gunLv = 1; horseLv = 1; bountiesDone = 0;
  chapter = 1; bountyActive = false;

  if (!isNew && S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        var p = raw.split("|");
        money = parseInt(p[0], 10); if (isNaN(money)) money = 60;
        gunLv = parseInt(p[1], 10) || 1;
        horseLv = parseInt(p[2], 10) || 1;
        honor = parseInt(p[3], 10) || 50;
        bountiesDone = parseInt(p[4], 10) || 0;
        px = parseInt(p[5], 10) || 6;
        py = parseInt(p[6], 10) || 6;
        chapter = parseInt(p[7], 10) || 1;
      }
    } catch (e) {}
  }
  if (chapter <= 6) setupChapter();
}
function deadEyeShoot() {
  var barX = 0, barDir = 12, crit = false;
  D.drawFillRect(40, 52, 160, 30, BLK);
  D.drawRect(40, 52, 160, 30, RED);
  D.setTextSize(1); D.setTextColor(RED);
  D.drawString("DEAD EYE! PRESS M5!", 62, 56);

  wRel();
  for (var f = 0; f < 22; f++) {
    D.drawFillRect(46, 68, 148, 8, DRED);
    D.drawFillRect(104, 68, 32, 8, GLD);
    D.drawFillRect(46 + barX, 67, 4, 10, WHT);
    if (K.getSelPress()) {
      if (barX >= 56 && barX <= 90) crit = true;
      break;
    }
    barX += barDir;
    if (barX >= 144 || barX <= 0) barDir = -barDir;
    delay(25);
  }
  wRel();

  var dx = (dir === 1) ? 1 : (dir === 3 ? -1 : 0);
  var dy = (dir === 2) ? 1 : (dir === 0 ? -1 : 0);
  var dmg = gunDmg[gunLv] * (crit ? 2 : 1);
  bullets.push({ x: px + dx, y: py + dy, dx: dx, dy: dy, life: 8, dmg: dmg, crit: crit });
  beep(crit ? 880 : 480, 45);
}

function startWesternDuel(bossName, reward, isFinalMicah) {
  D.fill(BLK);
  D.drawRect(6, 6, 228, 123, RED);
  D.setTextSize(1); D.setTextColor(GLD);
  D.drawString(isFinalMicah ? "FINAL STANDOFF (1899)" : "HIGH NOON DUEL!", 56, 16);
  D.setTextColor(WHT);
  D.drawString("ARTHUR vs " + bossName, 58, 32);
  D.setTextColor(RED);
  D.drawString("WAIT FOR 'DRAW!' SIGNAL...", 42, 60);

  wRel();
  var waitMs = 1200 + Math.floor(Math.random() * 1500);
  var elapsed = 0;
  while (elapsed < waitMs) {
    if (K.getSelPress()) {
      D.fill(BLK); D.setTextColor(RED);
      D.drawString("TOO EARLY! SHOT IN CHEST!", 42, 60);
      beep(120, 250); delay(1400);
      hp -= 45;
      return false;
    }
    delay(30); elapsed += 30;
  }

  D.drawFillRect(30, 50, 180, 32, RED);
  D.setTextSize(2); D.setTextColor(GLD);
  D.drawString("DRAW! (M5)", 56, 58);
  beep(880, 60);

  var react = 0;
  var maxReact = isFinalMicah ? 480 : Math.max(400, 750 - bountiesDone * 35);
  while (react < maxReact) {
    if (K.getSelPress()) {
      wRel();
      money += reward;
      honor = Math.min(100, honor + 15);
      if (!isFinalMicah) bountiesDone++;
      saveRDR();
      D.fill(BLK); D.drawRect(10, 22, 220, 90, GRN);
      D.setTextSize(2); D.setTextColor(GLD);
      D.drawString(isFinalMicah ? "JOHN IS SAFE!" : "OUTLAW DOWN!", 42, 34);
      D.setTextSize(1); D.setTextColor(GRN);
      D.drawString("Reward: +$" + reward, 74, 64);
      if (isFinalMicah) {
        D.setTextColor(WHT);
        D.drawString("ARTHUR'S REDEMPTION COMPLETE!", 32, 82);
      }
      beep(650, 80); delay(90); beep(880, 180);
      delay(1800);
      return true;
    }
    delay(20); react += 20;
  }

  D.fill(BLK); D.setTextColor(RED); D.setTextSize(1);
  D.drawString("TOO SLOW! HE SHOT FIRST!", 46, 60);
  beep(120, 250); delay(1400);
  hp -= 50;
  return false;
}

function openGunShop() {
  var gSel = gunLv - 1;
  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, GLD);
    D.setTextSize(1); D.setTextColor(GLD);
    D.drawString("GUNSMITH (20) | $" + money, 14, 12);
    D.drawLine(8, 23, 232, 23, GLD);

    var vis = 4;
    var st = Math.max(0, Math.min(20 - vis, gSel - 1));
    for (var k = 0; k < vis; k++) {
      var idx = st + k;
      var lv = idx + 1;
      var y = 28 + k * 20;
      var owned = (lv <= gunLv);
      var label = lv + "." + gunNames[lv] + " [" + gunDmg[lv] + "D]";
      var priceTxt = owned ? "OWNED" : ("$" + gunPrices[lv]);

      if (idx === gSel) {
        D.drawFillRect(10, y, 220, 17, owned ? GRN : GLD);
        D.setTextColor(BLK);
        D.drawString("> " + label, 13, y + 5);
        D.drawString(priceTxt, 178, y + 5);
      } else {
        D.setTextColor(owned ? GRN : WHT);
        D.drawString("  " + label, 13, y + 5);
        D.setTextColor(owned ? GRN : CYN);
        D.drawString(priceTxt, 178, y + 5);
      }
    }
    D.setTextColor(WHT);
    D.drawString("TOP/BOT:List | M5:Buy | ESC:Back", 18, 118);

    wRel();
    while (true) {
      if (K.getNextPress()) { gSel = (gSel + 1) % 20; beep(320, 15); break; }
      if (K.getPrevPress()) { gSel = (gSel + 19) % 20; beep(320, 15); break; }
      if (K.getEscPress()) { beep(240, 35); wRel(); return; }
      if (K.getSelPress()) {
        var pickLv = gSel + 1;
        if (pickLv > gunLv && money >= gunPrices[pickLv]) {
          money -= gunPrices[pickLv];
          gunLv = pickLv;
          saveRDR();
          beep(780, 60);
        } else if (pickLv <= gunLv) {
          beep(450, 30);
        } else {
          beep(140, 50);
        }
        break;
      }
      delay(25);
    }
  }
}

function openCampMenu() {
  var sel = 0;
  var horsePrices = new Array(0, 120, 300);

  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, RED);
    D.setTextSize(1); D.setTextColor(GLD);
    D.drawString("DUTCH'S CAMP | $" + money + " | CH." + (chapter > 6 ? "6" : chapter), 12, 12);

    var hOpt = onHorse ? "1. DISMOUNT HORSE" : "1. WHISTLE (" + horseNames[horseLv] + ")";
    var stOpt = (horseLv < 3) ? ("3. BUY " + horseNames[horseLv + 1] + " ($" + horsePrices[horseLv] + ")") : "3. WHITE ARABIAN OWNED";

    var opts = new Array(
      hOpt,
      "2. GUNSMITH CATALOG (20 GUNS)",
      stOpt,
      "4. CHAPTER BRIEFING & RESUME",
      "5. SAVE & EXIT TO MENU"
    );

    for (var i = 0; i < 5; i++) {
      var y = 26 + i * 19;
      if (i === sel) {
        D.drawFillRect(12, y, 216, 16, RED);
        D.setTextColor(WHT);
      } else {
        D.setTextColor(WHT);
      }
      D.drawString(opts[i], 16, y + 4);
    }

    wRel();
    while (true) {
      if (K.getNextPress()) { sel = (sel + 1) % 5; beep(320, 20); break; }
      if (K.getPrevPress()) { sel = (sel + 4) % 5; beep(320, 20); break; }
      if (K.getEscPress()) { beep(240, 35); wRel(); return false; }
      if (K.getSelPress()) {
        if (sel === 0) { onHorse = !onHorse; beep(520, 40); return false; }
        if (sel === 1) { beep(550, 40); openGunShop(); break; }
        if (sel === 2 && horseLv < 3 && money >= horsePrices[horseLv]) {
          money -= horsePrices[horseLv]; horseLv++; onHorse = true; beep(750, 60); break;
        }
        if (sel === 3) {
          saveRDR();
          if (chapter <= 6) setupChapter();
          return false;
        }
        if (sel === 4) { saveRDR(); beep(250, 50); return true; }
        beep(140, 50);
        break;
      }
      delay(25);
    }
  }
}
function completeChapter() {
  var rewards = new Array(0, 150, 250, 450, 750, 1000, 2500);
  money += rewards[chapter];
  honor = Math.min(100, honor + 10);

  D.fill(BLK);
  D.drawRect(10, 22, 220, 90, GRN);
  D.setTextSize(2); D.setTextColor(GLD);
  D.drawString("CHAPTER PASSED!", 28, 32);
  D.setTextSize(1); D.setTextColor(GRN);
  D.drawString("Gang Share: +$" + rewards[chapter], 64, 62);
  D.setTextColor(WHT);
  D.drawString("Progress saved.", 74, 82);
  beep(523, 80); delay(90); beep(659, 80); delay(90); beep(784, 180);
  delay(1600);

  chapter++;
  saveRDR();
  if (chapter <= 6) setupChapter();
}

function startBountyContract() {
  var names = new Array("BILLY MIDNIGHT", "BLACK BELLE", "FLACO HERNANDEZ", "EMMET GRANGER");
  var bName = names[bountiesDone % names.length];
  bReward = 90 + bountiesDone * 35;

  D.fill(BLK);
  D.drawRect(8, 12, 224, 110, GLD);
  D.setTextSize(1);
  D.setTextColor(RED); D.drawString("WANTED DEAD OR ALIVE", 56, 20);
  D.setTextColor(GLD); D.drawString("TARGET: " + bName, 54, 38);
  D.setTextColor(GRN); D.drawString("REWARD: $" + bReward, 76, 54);
  D.setTextColor(CYN); D.drawString("M5: Hunt  |  BOT: Instant Duel", 28, 92);

  wRel();
  while (true) {
    if (K.getSelPress()) {
      wRel();
      bountyActive = true;
      bx = (px < 15) ? 23 : 6;
      by = (py < 15) ? 24 : 6;
      bhp = 80 + bountiesDone * 30;
      beep(620, 50);
      return;
    }
    if (K.getNextPress() || K.getPrevPress()) {
      wRel();
      startWesternDuel(bName, bReward, false);
      return;
    }
    delay(30);
  }
}

function handleLocation() {
  var t = getT(px, py);
  if (t === 5) {
    if (hp < 100 && money >= 15) { money -= 15; hp = 100; beep(650, 50); }
  } else if (t === 6) {
    if (hp < 100 && money >= 20) { money -= 20; hp = 100; }
    openGunShop();
  } else if (t === 7) {
    if (!bountyActive) startBountyContract();
  } else if (t === 8) {
    if (!onHorse) { onHorse = true; beep(580, 40); }
  }

  if (trainGold > 0 && Math.abs(px - trainX) <= 1 && Math.abs(py - trainY) <= 1) {
    money += trainGold;
    trainGold = 0;
    honor = Math.max(0, honor - 10);
    beep(880, 110);
    if (chapter === 1) completeChapter();
  }

  if (chapter === 6 && Math.abs(px - mTargetX) <= 1 && Math.abs(py - mTargetY) <= 1) {
    if (startWesternDuel("MICAH BELL", 2500, true)) {
      chapter = 7;
      mEnemies = new Array();
      saveRDR();
    }
  }
}

function stepCowboy() {
  var dx = (dir === 1) ? 1 : (dir === 3 ? -1 : 0);
  var dy = (dir === 2) ? 1 : (dir === 0 ? -1 : 0);
  var nx = px + dx;
  var ny = py + dy;
  var t = getT(nx, ny);

  if (t === 1 || t === 2) {
    beep(130, 20);
    return;
  }

  px = nx;
  py = ny;
  handleLocation();
}

function render() {
  var camX = Math.max(0, Math.min(MW - 15, px - 7));
  var camY = Math.max(0, Math.min(MH - 8, py - 4));

  for (var vy = 0; vy < 8; vy++) {
    for (var vx = 0; vx < 15; vx++) {
      var wx = camX + vx;
      var wy = camY + vy;
      var sx = vx * TS;
      var sy = 15 + vy * 15;
      var t = getT(wx, wy);

      if (t === 0) {
        D.drawFillRect(sx, sy, TS, 15, SAND);
        if ((wx * 3 + wy * 5) % 11 === 0) D.drawFillRect(sx + 6, sy + 5, 3, 5, GRN);
      } else if (t === 1) {
        D.drawFillRect(sx, sy, TS, 15, ROCK);
        D.drawRect(sx + 1, sy + 1, TS - 2, 13, BLK);
      } else if (t === 2) {
        D.drawFillRect(sx, sy, TS, 15, WATER);
      } else if (t === 3) {
        D.drawFillRect(sx, sy, TS, 15, WOOD);
      } else if (t === 4) {
        D.drawFillRect(sx, sy, TS, 15, SAND);
        D.drawFillRect(sx, sy + 5, TS, 5, RAIL);
      } else {
        D.drawFillRect(sx, sy, TS, 15, SAND);
        var bCol = (t === 5) ? GRN : ((t === 6) ? RED : ((t === 7) ? GLD : CYN));
        var bTxt = (t === 5) ? "S" : ((t === 6) ? "G" : ((t === 7) ? "B" : "H"));
        D.drawFillRect(sx + 2, sy + 2, 12, 11, bCol);
        D.setTextSize(1); D.setTextColor(BLK);
        D.drawString(bTxt, sx + 5, sy + 4);
      }
    }
  }

  if (chapter <= 6) {
    var mx = (mTargetX - camX) * TS;
    var my = 15 + (mTargetY - camY) * TS;
    if (mx >= 0 && mx < 240 && my >= 15 && my < 135) {
      D.drawFillRect(mx + 2, my + 2, 12, 11, PRP);
      D.setTextSize(1); D.setTextColor(WHT);
      D.drawString("M", mx + 5, my + 4);
    }
    for (var me = 0; me < mEnemies.length; me++) {
      if (mEnemies[me].hp <= 0) continue;
      var ex = (mEnemies[me].x - camX) * TS;
      var ey = 15 + (mEnemies[me].y - camY) * TS;
      if (ex >= 0 && ex < 240 && ey >= 15 && ey < 135) {
        D.drawFillRect(ex + 3, ey + 3, 10, 9, DRED);
        D.drawRect(ex + 2, ey + 2, 12, 11, GLD);
      }
    }
  }

  var trx = (trainX - camX) * TS;
  var tryY = 15 + (trainY - camY) * 15;
  if (trx >= 0 && trx < 240 && tryY >= 15 && tryY < 135) {
    D.drawFillRect(trx + 1, tryY + 2, 14, 11, trainGold > 0 ? GLD : BLK);
    D.drawRect(trx + 1, tryY + 2, 14, 11, RED);
  }

  if (bountyActive) {
    var btx = (bx - camX) * TS;
    var bty = 15 + (by - camY) * 15;
    if (btx >= 0 && btx < 240 && bty >= 15 && bty < 135) {
      D.drawFillRect(btx + 2, bty + 2, 12, 11, RED);
      D.setTextSize(1); D.setTextColor(GLD);
      D.drawString("!", btx + 5, bty + 4);
    }
  }

  for (var b = 0; b < bullets.length; b++) {
    var bl = bullets[b];
    var blx = (bl.x - camX) * TS;
    var bly = 15 + (bl.y - camY) * 15;
    if (blx >= 0 && blx < 240 && bly >= 15 && bly < 135) {
      D.drawFillRect(blx + 6, bly + 6, 4, 4, bl.crit ? RED : GLD);
    }
  }

  var spx = (px - camX) * TS;
  var spy = 15 + (py - camY) * 15;
  if (onHorse) {
    var hCol = (horseLv === 3) ? WHT : ((horseLv === 2) ? GLD : ROCK);
    D.drawFillRect(spx + 2, spy + 3, 12, 10, hCol);
    D.drawFillRect(spx + 5, spy + 1, 6, 6, CYN);
  } else {
    D.drawFillRect(spx + 4, spy + 3, 8, 9, CYN);
    D.drawFillRect(spx + 3, spy + 2, 10, 2, ROCK);
  }

  D.drawFillRect(0, 0, 240, 15, BLK);
  D.setTextSize(1);
  D.setTextColor(RED);
  D.drawString("HP:" + hp, 3, 4);
  D.setTextColor(GLD);
  D.drawString("$" + money, 48, 4);
  D.setTextColor(PRP);
  D.drawString(chapter <= 6 ? ("CH:" + chapter + "/6") : "LEGEND", 102, 4);
  D.setTextColor(WHT);
  D.drawString("G:" + gunLv + "/20", 174, 4);
}

function playRDR() {
  D.fill(BLK);
  while (true) {
    if (K.getNextPress()) { dir = (dir + 1) % 4; beep(320, 15); }
    if (K.getPrevPress()) { dir = (dir + 3) % 4; beep(320, 15); }
    if (K.getEscPress()) {
      if (openCampMenu()) return;
    }
    if (K.getSelPress()) {
      delay(220);
      if (K.getSelPress()) {
        if (openCampMenu()) return;
      } else {
        deadEyeShoot();
      }
    }

    tick++;
    var moveSpd = onHorse ? Math.max(3, 6 - horseLv) : 8;
    if (tick % moveSpd === 0) {
      stepCowboy();
    }

    if (tick % 10 === 0) {
      trainX = (trainX + 1) % (MW - 2);
      if (trainX < 2) { trainX = 2; trainGold = 150; }
    }

    for (var b = bullets.length - 1; b >= 0; b--) {
      var bl = bullets[b];
      bl.x += bl.dx;
      bl.y += bl.dy;
      bl.life--;
      if (bl.life <= 0 || getT(bl.x, bl.y) === 1) {
        bullets.splice(b, 1);
        continue;
      }
      if (bountyActive && bl.x === bx && bl.y === by) {
        bhp -= bl.dmg;
        bullets.splice(b, 1);
        if (bhp <= 0) {
          bountyActive = false;
          money += bReward;
          bountiesDone++;
          honor = Math.min(100, honor + 10);
          saveRDR();
          beep(820, 120);
        }
        continue;
      }
      for (var me = mEnemies.length - 1; me >= 0; me--) {
        if (mEnemies[me].hp > 0 && mEnemies[me].x === bl.x && mEnemies[me].y === bl.y) {
          mEnemies[me].hp -= bl.dmg;
          bullets.splice(b, 1);
          beep(700, 40);
          break;
        }
      }
    }

    if (chapter >= 2 && chapter <= 5) {
      var leftE = 0;
      for (var i = 0; i < mEnemies.length; i++) if (mEnemies[i].hp > 0) leftE++;
      if (leftE === 0) completeChapter();
    }

    if (tick % 16 === 0) {
      if (bountyActive && Math.abs(bx - px) <= 3 && Math.abs(by - py) <= 3) {
        hp -= 10; beep(140, 35);
      }
      for (var m = 0; m < mEnemies.length; m++) {
        if (mEnemies[m].hp > 0 && Math.abs(mEnemies[m].x - px) <= 3 && Math.abs(mEnemies[m].y - py) <= 3) {
          hp -= 10; beep(140, 35);
        }
      }
    }

    if (hp <= 0) {
      D.fill(BLK);
      D.setTextSize(2); D.setTextColor(RED);
      D.drawString("DEAD!", 92, 45);
      D.setTextSize(1); D.setTextColor(GLD);
      D.drawString("Doctor fee: -$25", 72, 75);
      beep(110, 350); delay(2000);
      money = Math.max(0, money - 25);
      hp = 100; px = 6; py = 6;
    }

    render();
    delay(45);
  }
}

showIntro();
while (true) {
  var c = showMainMenu();
  if (c === "EXIT") break;
  initRDR(c === "NEW");
  playRDR();
}
