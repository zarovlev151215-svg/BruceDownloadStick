var D = require("display");
var K = require("keyboard");
var A = require("audio");
var S = require("storage");

var BLK = D.color(0, 0, 0);
var WHT = D.color(255, 255, 255);
var ROAD = D.color(42, 45, 54);
var WALL = D.color(24, 28, 44);
var ROOF = D.color(55, 75, 120);
var WATER = D.color(15, 70, 160);
var BRIDGE = D.color(120, 85, 45);
var GLD = D.color(255, 185, 0);
var YEL = D.color(255, 230, 40);
var GRN = D.color(35, 225, 75);
var RED = D.color(235, 35, 35);
var BLU = D.color(30, 120, 255);
var CYN = D.color(0, 215, 255);
var PRP = D.color(185, 45, 230);

var SAVE_FILE = "/sta2_save.txt";
var MW = 32;
var MH = 32;
var TS = 16;

var city = new Array(MW * MH);
var px = 5, py = 5;
var dir = 1;
var inCar = false;
var carColor = GLD;
var carHp = 100;

var hp = 100;
var money = 150;
var wanted = 0;
var gunLv = 1;
var gunNames = new Array("", "PISTOL", "SMG UZI", "SHOTGUN", "RPG-7");
var housesOwned = 0;
var tick = 0;

// Сюжет GTA 2 (1..7 миссий, 8 = пройден) и репутация банд
var mission = 1;
var repZ = 0, repL = 0, repY = 0; // Zaibatsu, Loonies, Yakuza
var mTargetX = 15, mTargetY = 5;
var mEnemies = new Array();

var cars = new Array();
var cops = new Array();
var bullets = new Array();
var peds = new Array();

function getM(x, y) {
  if (x < 0 || x >= MW || y < 0 || y >= MH) return 1;
  return city[y * MW + x];
}

function setM(x, y, v) {
  if (x >= 0 && x < MW && y >= 0 && y < MH) city[y * MW + x] = v;
}

function beep(f, d) {
  try { A.tone(f, d); } catch (e) {}
}

function wRel() {
  while (K.getSelPress() || K.getNextPress() || K.getPrevPress()) delay(20);
}

// --- ЗАСТАВКА В СТИЛЕ ROCKSTAR (S*) ---
function showIntroSplash() {
  D.fill(BLK);
  var lx = 92, ly = 18, lw = 56, lh = 56;
  D.drawFillRect(lx, ly, lw, lh, GLD);
  D.drawRect(lx, ly, lw, lh, WHT);
  D.drawRect(lx + 2, ly + 2, lw - 4, lh - 4, BLK);

  D.setTextSize(4);
  D.setTextColor(BLK);
  D.drawString("S", lx + 13, ly + 13);

  D.setTextSize(2);
  D.setTextColor(WHT);
  D.drawString("*", lx + 36, ly + 34);

  D.setTextSize(1);
  D.setTextColor(GLD);
  D.drawString("STICKSTAR GAMES PRESENTS", 48, 86);
  D.setTextColor(WHT);
  D.drawString("ANYWHERE CITY EDITION", 56, 100);

  beep(330, 90); delay(100);
  beep(440, 90); delay(100);
  beep(554, 110); delay(120);
  beep(659, 260);
  delay(1000);
}

// --- ЭКРАН ЗАГРУЗКИ GTA II ---
function showLoadingScreen() {
  D.fill(BLK);
  D.drawRect(4, 4, 232, 127, GLD);
  D.drawFillRect(8, 8, 224, 52, D.color(20, 24, 40));

  D.setTextSize(2);
  D.setTextColor(YEL);
  D.drawString("STICK THEFT", 54, 14);
  D.setTextColor(WHT);
  D.drawString("AUTO II", 78, 36);

  D.setTextSize(1);
  D.setTextColor(CYN);
  D.drawString("LOADING ANYWHERE CITY...", 48, 72);

  var tips = new Array(
    "Gangs: Zaibatsu, Loonies, Yakuza",
    "Tip: Paint car (P) to lose cops!",
    "Tip: Hold M5 for weapons & cars!"
  );
  var tip = tips[Math.floor(Math.random() * tips.length)];
  D.setTextColor(WHT);
  D.drawString(tip, 24, 88);

  D.drawRect(20, 106, 200, 10, WHT);
  for (var p = 1; p <= 25; p++) {
    D.drawFillRect(22, 108, Math.floor((p / 25) * 196), 6, GLD);
    delay(40);
  }
  delay(150);
}

// --- ГЛАВНОЕ МЕНЮ ---
function showMainMenu() {
  var hasSave = false;
  var saveInfo = "NEW STORY";
  if (S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        hasSave = true;
        var sp = raw.split("|");
        var ms = parseInt(sp[5], 10) || 1;
        saveInfo = "$" + sp[0] + " | MISSION " + (ms > 7 ? "DONE" : ms + "/7");
      }
    } catch (e) {}
  }

  var sel = 0;
  var rd = true;
  while (true) {
    if (rd) {
      D.fill(BLK);
      D.drawRect(3, 3, 234, 129, GLD);
      D.setTextSize(1);
      D.setTextColor(YEL);
      D.drawString("STICK THEFT AUTO II", 62, 10);
      D.setTextColor(CYN);
      D.drawString("SAVE: " + saveInfo, 52, 22);
      D.drawLine(8, 33, 232, 33, GLD);

      var items = new Array(
        hasSave ? "CONTINUE STORY" : "START STORY MODE",
        "NEW GAME (RESET)",
        "GANGS & CONTROLS",
        "EXIT TO STICK STORE"
      );

      for (var i = 0; i < 4; i++) {
        var y = 39 + i * 19;
        var col = (i === 3) ? RED : GLD;
        if (i === sel) {
          D.drawFillRect(16, y, 208, 16, col);
          D.setTextColor(i === 3 ? WHT : BLK);
          D.drawString("> " + items[i], 24, y + 4);
        } else {
          D.setTextColor(i === 3 ? RED : WHT);
          D.drawString("  " + items[i], 24, y + 4);
        }
      }

      D.setTextColor(WHT);
      D.drawString("TOP:Up | BOT:Down | M5:Select", 28, 120);
      rd = false;
    }

    if (K.getNextPress()) { sel = (sel + 1) % 4; beep(350, 20); rd = true; wRel(); }
    if (K.getPrevPress()) { sel = (sel + 3) % 4; beep(350, 20); rd = true; wRel(); }
    if (K.getEscPress()) { beep(240, 40); wRel(); return "EXIT"; }
    if (K.getSelPress()) {
      wRel();
      if (sel === 0) { beep(650, 50); return hasSave ? "LOAD" : "NEW"; }
      if (sel === 1) { beep(550, 50); return "NEW"; }
      if (sel === 2) {
        beep(480, 40);
        D.fill(BLK);
        D.drawRect(6, 6, 228, 123, CYN);
        D.setTextSize(1);
        D.setTextColor(YEL); D.drawString("ANYWHERE CITY SYNDICATES:", 14, 14);
        D.setTextColor(PRP); D.drawString("1. ZAIBATSU CORP (Downtown)", 14, 30);
        D.setTextColor(GRN); D.drawString("2. THE LOONIES (Residential)", 14, 44);
        D.setTextColor(BLU); D.drawString("3. YAKUZA CLAN (Industrial)", 14, 58);
        D.setTextColor(WHT); D.drawString("Follow [M] marker for missions!", 14, 76);
        D.setTextColor(GLD); D.drawString("HOLD M5: Hijack, Guns & Respect", 14, 90);
        D.setTextColor(CYN); D.drawString("Press M5 to return...", 54, 112);
        while (!K.getSelPress() && !K.getEscPress()) delay(30);
        wRel();
        rd = true;
      }
      if (sel === 3) { beep(240, 40); return "EXIT"; }
    }
    delay(30);
  }
}

function buildCity() {
  for (var y = 0; y < MH; y++) {
    for (var x = 0; x < MW; x++) {
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) {
        setM(x, y, 1);
      } else if (x === 16 || x === 17) {
        if (y === 5 || y === 15 || y === 25) setM(x, y, 3);
        else setM(x, y, 2);
      } else if (x % 5 === 0 || y % 5 === 0) {
        setM(x, y, 0);
      } else {
        setM(x, y, 1);
      }
    }
  }

  setM(5, 3, 4);
  setM(25, 15, 4);
  setM(10, 5, 5);
  setM(20, 25, 5);
  setM(15, 10, 6);
  setM(25, 5, 6);

  setM(5, 15, 7);
  setM(10, 25, 7);
  setM(25, 20, 7);

  cars = new Array(
    { x: 5, y: 8, d: 2, c: GLD, hp: 100 },
    { x: 10, y: 12, d: 0, c: CYN, hp: 100 },
    { x: 20, y: 7, d: 1, c: RED, hp: 100 },
    { x: 25, y: 22, d: 3, c: PRP, hp: 100 },
    { x: 12, y: 20, d: 1, c: WHT, hp: 100 }
  );

  peds = new Array(
    { x: 6, y: 5, alive: true },
    { x: 11, y: 10, alive: true },
    { x: 21, y: 15, alive: true },
    { x: 24, y: 25, alive: true },
    { x: 8, y: 25, alive: true }
  );

  cops = new Array();
  bullets = new Array();
  if (typeof Duktape !== "undefined") Duktape.gc();
}

function saveGTA2() {
  if (!S) return;
  try {
    var d = money + "|" + gunLv + "|" + housesOwned + "|" + px + "|" + py + "|" + mission + "|" + repZ + "|" + repL + "|" + repY;
    if (S.remove) try { S.remove(SAVE_FILE); } catch (e0) {}
    S.write(SAVE_FILE, d);
  } catch (e) {}
}

function showBriefing(gang, title, l1, l2, rew) {
  D.fill(BLK);
  D.drawRect(5, 5, 230, 125, YEL);
  D.setTextSize(1);
  D.setTextColor(GLD);
  D.drawString("CH." + mission + " [" + gang + "]", 12, 12);
  D.setTextColor(YEL);
  D.drawString(title, 12, 24);
  D.drawLine(10, 35, 230, 35, GLD);
  D.setTextColor(WHT);
  D.drawString(l1, 12, 43);
  D.setTextColor(CYN);
  D.drawString(l2, 12, 57);
  D.setTextColor(GRN);
  D.drawString("REWARD: " + rew, 12, 77);
  D.setTextColor(PRP);
  D.drawString("Go to purple [M] marker!", 12, 93);
  D.setTextColor(WHT);
  D.drawString("Press M5 to accept...", 56, 114);
  beep(520, 60); delay(80); beep(680, 90);
  wRel();
  while (!K.getSelPress() && !K.getEscPress()) delay(30);
  wRel();
}

function setupMission() {
  mEnemies = new Array();
  if (mission === 1) {
    mTargetX = 10; mTargetY = 10;
    showBriefing("ZAIBATSU", "1. CORPORATE RIDE", "Steal any car and park", "at Zaibatsu HQ [M].", "+$200 & +Z Rep");
  } else if (mission === 2) {
    mTargetX = 15; mTargetY = 5;
    mEnemies.push({ x: 14, y: 5, hp: 50, col: GRN });
    mEnemies.push({ x: 15, y: 6, hp: 50, col: GRN });
    mEnemies.push({ x: 16, y: 5, hp: 60, col: GRN });
    showBriefing("ZAIBATSU", "2. LOONIE CLEANUP", "Eliminate 3 Loonie thugs", "blocking the West Bridge!", "+$350 & +Z Rep");
  } else if (mission === 3) {
    mTargetX = 15; mTargetY = 10;
    setM(15, 10, 6);
    showBriefing("LOONIES", "3. BANK CHAOS", "Elmo wants chaos! Rob the", "Bank [$] & lose 3* cops!", "+$500 & +L Rep");
  } else if (mission === 4) {
    mTargetX = 5; mTargetY = 15;
    showBriefing("LOONIES", "4. SAFEHOUSE TURF", "Buy any Safehouse [H]", "for $300 in Residential!", "+$450 & +L Rep");
  } else if (mission === 5) {
    mTargetX = 25; mTargetY = 10;
    mEnemies.push({ x: 24, y: 10, hp: 70, col: PRP });
    mEnemies.push({ x: 25, y: 9, hp: 70, col: PRP });
    mEnemies.push({ x: 26, y: 10, hp: 70, col: PRP });
    mEnemies.push({ x: 25, y: 11, hp: 80, col: PRP });
    showBriefing("YAKUZA", "5. YAKUZA REVENGE", "Cross to East Port & wipe", "out 4 Zaibatsu guards!", "+$650 & +Y Rep");
  } else if (mission === 6) {
    mTargetX = 25; mTargetY = 25;
    mEnemies.push({ x: 25, y: 25, hp: 220, col: GLD });
    showBriefing("YAKUZA", "6. ARMORED CONVOY", "Destroy the Zaibatsu", "Armored Van in South Port!", "+$900 & +Y Rep");
  } else if (mission === 7) {
    mTargetX = 20; mTargetY = 15;
    mEnemies.push({ x: 19, y: 15, hp: 240, col: PRP });
    mEnemies.push({ x: 20, y: 14, hp: 240, col: GRN });
    mEnemies.push({ x: 21, y: 15, hp: 260, col: BLU });
    showBriefing("FINAL CLIMAX", "7. ANYWHERE SHOWDOWN", "All 3 Gang Bosses want you", "dead! Defeat all 3 Bosses!", "+$3000 & KINGPIN");
  }
}

function completeMission() {
  var rewards = new Array(0, 200, 350, 500, 450, 650, 900, 3000);
  money += rewards[mission];
  if (mission <= 2) repZ += 50;
  else if (mission <= 4) { repL += 50; repZ = Math.max(0, repZ - 20); }
  else if (mission <= 6) { repY += 50; repZ = Math.max(0, repZ - 30); }
  else { repZ = 100; repL = 100; repY = 100; }

  D.fill(BLK);
  D.drawRect(10, 22, 220, 90, GRN);
  D.setTextSize(2);
  D.setTextColor(GLD);
  D.drawString("JOB COMPLETE!", 42, 32);
  D.setTextSize(1);
  D.setTextColor(GRN);
  D.drawString("Cash Reward: +$" + rewards[mission], 58, 60);
  D.setTextColor(CYN);
  D.drawString(mission === 7 ? "YOU RULE ANYWHERE CITY!" : "Respect increased!", 52, 76);
  D.setTextColor(WHT);
  D.drawString("Progress saved.", 74, 92);
  beep(523, 80); delay(90); beep(659, 80); delay(90); beep(784, 180);
  delay(1800);
  mission++;
  saveGTA2();
  if (mission <= 7) setupMission();
}

function initGTA2(isNew) {
  buildCity();
  px = 5; py = 5; dir = 1;
  inCar = false; hp = 100; wanted = 0;
  money = 150; gunLv = 1; housesOwned = 0;
  mission = 1; repZ = 0; repL = 0; repY = 0;

  if (!isNew && S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        var p = raw.split("|");
        money = parseInt(p[0], 10);
        if (isNaN(money)) money = 150;
        gunLv = parseInt(p[1], 10) || 1;
        housesOwned = parseInt(p[2], 10) || 0;
        px = parseInt(p[3], 10) || 5;
        py = parseInt(p[4], 10) || 5;
        mission = parseInt(p[5], 10) || 1;
        repZ = parseInt(p[6], 10) || 0;
        repL = parseInt(p[7], 10) || 0;
        repY = parseInt(p[8], 10) || 0;
      }
    } catch (e) {}
  }
  if (mission <= 7) setupMission();
}

function spawnCop() {
  if (cops.length >= wanted) return;
  var cx = (px + 8 < MW - 2) ? (px + 8) : (px - 8);
  var cy = (py + 6 < MH - 2) ? (py + 6) : (py - 6);
  if (getM(cx, cy) === 0) {
    cops.push({ x: cx, y: cy, hp: 40 + wanted * 15 });
  }
}

function fireWeapon() {
  var dx = (dir === 1) ? 1 : (dir === 3 ? -1 : 0);
  var dy = (dir === 2) ? 1 : (dir === 0 ? -1 : 0);
  bullets.push({ x: px + dx, y: py + dy, dx: dx, dy: dy, life: 7, dmg: gunLv * 25 });
  beep(gunLv === 4 ? 140 : 650, 25);
}

function openCityMenu() {
  var sel = 0;
  var gunPrices = new Array(0, 120, 300, 650);
  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, GLD);
    D.setTextSize(1);
    D.setTextColor(GLD);
    D.drawString("REP Z:" + repZ + " L:" + repL + " Y:" + repY + " | $" + money, 12, 12);

    var nextGun = (gunLv < 4) ? ("BUY " + gunNames[gunLv + 1] + " ($" + gunPrices[gunLv] + ")") : "MAX WEAPON UNLOCKED";
    var carOpt = inCar ? "1. EXIT CAR (ON FOOT)" : "1. HIJACK NEAREST CAR";
    var opts = new Array(
      carOpt,
      "2. " + nextGun,
      "3. BRIBE COPS ($" + (wanted * 50) + ")",
      "4. MISSION INFO & RESUME",
      "5. SAVE & EXIT TO MENU"
    );

    for (var i = 0; i < 5; i++) {
      var y = 26 + i * 19;
      if (i === sel) {
        D.drawFillRect(12, y, 216, 16, GLD);
        D.setTextColor(BLK);
      } else {
        D.setTextColor(WHT);
      }
      D.drawString(opts[i], 16, y + 4);
    }

    wRel();
    while (true) {
      if (K.getNextPress()) { sel = (sel + 1) % 5; beep(350, 20); break; }
      if (K.getPrevPress()) { sel = (sel + 4) % 5; beep(350, 20); break; }
      if (K.getSelPress()) {
        if (sel === 0) {
          if (inCar) {
            inCar = false;
            cars.push({ x: px, y: py, d: dir, c: carColor, hp: carHp });
            beep(300, 30);
          } else {
            for (var c = 0; c < cars.length; c++) {
              if (Math.abs(cars[c].x - px) <= 1 && Math.abs(cars[c].y - py) <= 1) {
                inCar = true;
                carColor = cars[c].c;
                carHp = cars[c].hp;
                px = cars[c].x;
                py = cars[c].y;
                cars.splice(c, 1);
                if (wanted < 1) wanted = 1;
                beep(550, 50);
                break;
              }
            }
          }
          return false;
        }
        if (sel === 1 && gunLv < 4 && money >= gunPrices[gunLv]) {
          money -= gunPrices[gunLv]; gunLv++; beep(780, 60); break;
        }
        if (sel === 2 && wanted > 0 && money >= wanted * 50) {
          money -= wanted * 50; wanted = 0; cops = new Array(); beep(650, 60); break;
        }
        if (sel === 3) {
          saveGTA2();
          if (mission <= 7) setupMission();
          return false;
        }
        if (sel === 4) { saveGTA2(); beep(300, 50); return true; }
        beep(140, 50);
        break;
      }
      delay(25);
    }
  }
}

function handleTileEvents() {
  var tile = getM(px, py);
  if (tile === 4) {
    if (hp < 100 && money >= 20) { money -= 20; hp = 100; beep(680, 40); }
  } else if (tile === 5) {
    if ((wanted > 0 || carHp < 100) && money >= 40) {
      money -= 40;
      wanted = 0;
      carHp = 100;
      carColor = (carColor === GLD) ? CYN : GLD;
      cops = new Array();
      beep(820, 70);
    }
  } else if (tile === 6) {
    money += 250;
    wanted = Math.min(5, wanted + 3);
    setM(px, py, 0);
    beep(900, 100);
  } else if (tile === 7) {
    var hBit = (px < 10) ? 1 : ((px < 20) ? 2 : 4);
    if ((housesOwned & hBit) === 0 && money >= 300) {
      money -= 300;
      housesOwned |= hBit;
      saveGTA2();
      beep(850, 90);
    } else if ((housesOwned & hBit) !== 0) {
      hp = 100;
      wanted = 0;
      cops = new Array();
    }
  }
}

function stepMove() {
  var dx = (dir === 1) ? 1 : (dir === 3 ? -1 : 0);
  var dy = (dir === 2) ? 1 : (dir === 0 ? -1 : 0);
  var nx = px + dx;
  var ny = py + dy;
  var t = getM(nx, ny);

  if (t === 1 || t === 2) {
    if (inCar) {
      carHp -= 8;
      beep(130, 30);
      if (carHp <= 0) {
        inCar = false;
        hp -= 25;
        beep(100, 120);
      }
    }
    return;
  }

  px = nx;
  py = ny;

  if (inCar) {
    for (var p = 0; p < peds.length; p++) {
      if (peds[p].alive && peds[p].x === px && peds[p].y === py) {
        peds[p].alive = false;
        money += 35;
        wanted = Math.min(5, wanted + 1);
        beep(480, 40);
      }
    }
  }

  handleTileEvents();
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
      var t = getM(wx, wy);

      if (t === 0) {
        D.drawFillRect(sx, sy, TS, 15, ROAD);
      } else if (t === 1) {
        D.drawFillRect(sx, sy, TS, 15, WALL);
        D.drawRect(sx + 1, sy + 1, TS - 2, 13, ROOF);
      } else if (t === 2) {
        D.drawFillRect(sx, sy, TS, 15, WATER);
      } else if (t === 3) {
        D.drawFillRect(sx, sy, TS, 15, BRIDGE);
      } else {
        D.drawFillRect(sx, sy, TS, 15, ROAD);
        var icCol = (t === 4) ? RED : ((t === 5) ? CYN : ((t === 6) ? GLD : GRN));
        var icTxt = (t === 4) ? "G" : ((t === 5) ? "P" : ((t === 6) ? "$" : "H"));
        D.drawFillRect(sx + 2, sy + 2, 12, 11, icCol);
        D.setTextSize(1);
        D.setTextColor(BLK);
        D.drawString(icTxt, sx + 5, sy + 4);
      }
    }
  }

  // Маркер сюжетной миссии [M] и враги банд
  if (mission <= 7) {
    var mx = (mTargetX - camX) * TS;
    var my = 15 + (mTargetY - camY) * TS;
    if (mx >= 0 && mx < 240 && my >= 15 && my < 135) {
      D.drawFillRect(mx + 2, my + 2, 12, 11, PRP);
      D.setTextSize(1);
      D.setTextColor(WHT);
      D.drawString("M", mx + 5, my + 4);
    }
    for (var me = 0; me < mEnemies.length; me++) {
      if (mEnemies[me].hp <= 0) continue;
      var ex = (mEnemies[me].x - camX) * TS;
      var ey = 15 + (mEnemies[me].y - camY) * TS;
      if (ex >= 0 && ex < 240 && ey >= 15 && ey < 135) {
        D.drawFillRect(ex + 2, ey + 2, 12, 11, mEnemies[me].col);
        D.drawRect(ex + 2, ey + 2, 12, 11, RED);
      }
    }
  }

  for (var p = 0; p < peds.length; p++) {
    if (!peds[p].alive) continue;
    var pex = (peds[p].x - camX) * TS;
    var pey = 15 + (peds[p].y - camY) * TS;
    if (pex >= 0 && pex < 240 && pey >= 15 && pey < 135) {
      D.drawFillRect(pex + 5, pey + 4, 6, 7, WHT);
    }
  }

  for (var c = 0; c < cars.length; c++) {
    var cr = cars[c];
    var crx = (cr.x - camX) * TS;
    var cry = 15 + (cr.y - camY) * TS;
    if (crx >= 0 && crx < 240 && cry >= 15 && cry < 135) {
      D.drawFillRect(crx + 2, cry + 2, 12, 11, cr.c);
    }
  }

  for (var k = 0; k < cops.length; k++) {
    var cp = cops[k];
    var cpx = (cp.x - camX) * TS;
    var cpy = 15 + (cp.y - camY) * TS;
    if (cpx >= 0 && cpx < 240 && cpy >= 15 && cpy < 135) {
      D.drawFillRect(cpx + 2, cpy + 2, 12, 11, WHT);
      D.drawFillRect(cpx + 4, cpy + 5, 4, 4, (tick % 4 < 2) ? RED : BLU);
      D.drawFillRect(cpx + 8, cpy + 5, 4, 4, (tick % 4 < 2) ? BLU : RED);
    }
  }

  for (var b = 0; b < bullets.length; b++) {
    var bl = bullets[b];
    var blx = (bl.x - camX) * TS;
    var bly = 15 + (bl.y - camY) * TS;
    if (blx >= 0 && blx < 240 && bly >= 15 && bly < 135) {
      D.drawFillRect(blx + 6, bly + 6, 4, 4, GLD);
    }
  }

  var spx = (px - camX) * TS;
  var spy = 15 + (py - camY) * TS;
  if (inCar) {
    D.drawFillRect(spx + 2, spy + 2, 12, 11, carColor);
    D.drawRect(spx + 2, spy + 2, 12, 11, WHT);
  } else {
    D.drawFillRect(spx + 4, spy + 3, 8, 9, GRN);
    var gx = spx + 7 + ((dir === 1) ? 4 : (dir === 3 ? -4 : 0));
    var gy = spy + 7 + ((dir === 2) ? 4 : (dir === 0 ? -4 : 0));
    D.drawFillRect(gx, gy, 3, 3, GLD);
  }

  D.drawFillRect(0, 0, 240, 15, BLK);
  D.setTextSize(1);
  D.setTextColor(GRN);
  D.drawString("HP:" + (inCar ? carHp : hp), 3, 4);
  D.setTextColor(GLD);
  D.drawString("$" + money, 50, 4);
  D.setTextColor(PRP);
  D.drawString(mission <= 7 ? ("M:" + mission + "/7") : "KING", 104, 4);
  D.setTextColor(wanted > 0 ? RED : CYN);
  var stars = "";
  for (var s = 0; s < wanted; s++) stars += "*";
  D.drawString(wanted > 0 ? ("W:" + stars) : (inCar ? "CAR" : gunNames[gunLv]), 158, 4);
}

function playGTA2() {
  D.fill(BLK);
  while (true) {
    if (K.getNextPress()) { dir = (dir + 1) % 4; beep(340, 15); }
    if (K.getPrevPress()) { dir = (dir + 3) % 4; beep(340, 15); }
    if (K.getEscPress()) {
      if (openCityMenu()) return;
    }
    if (K.getSelPress()) {
      delay(220);
      if (K.getSelPress()) {
        if (openCityMenu()) return;
      } else {
        if (inCar) stepMove();
        else fireWeapon();
      }
    }

    tick++;
    var moveStep = inCar ? 4 : 7;
    if (tick % moveStep === 0) {
      stepMove();
    }

    for (var b = bullets.length - 1; b >= 0; b--) {
      var bl = bullets[b];
      bl.x += bl.dx;
      bl.y += bl.dy;
      bl.life--;
      if (bl.life <= 0 || getM(bl.x, bl.y) === 1) {
        bullets.splice(b, 1);
        continue;
      }
      var hit = false;
      for (var c = cops.length - 1; c >= 0; c--) {
        if (cops[c].x === bl.x && cops[c].y === bl.y) {
          cops[c].hp -= bl.dmg;
          bullets.splice(b, 1);
          hit = true;
          if (cops[c].hp <= 0) {
            cops.splice(c, 1);
            money += 60;
            beep(750, 45);
          }
          break;
        }
      }
      if (!hit) {
        for (var me = mEnemies.length - 1; me >= 0; me--) {
          if (mEnemies[me].hp > 0 && mEnemies[me].x === bl.x && mEnemies[me].y === bl.y) {
            mEnemies[me].hp -= bl.dmg;
            bullets.splice(b, 1);
            beep(600, 30);
            break;
          }
        }
      }
    }

    if (wanted > 0 && tick % 12 === 0) {
      spawnCop();
      for (var k = 0; k < cops.length; k++) {
        var cp = cops[k];
        var cdx = (px > cp.x) ? 1 : (px < cp.x ? -1 : 0);
        var cdy = (py > cp.y) ? 1 : (py < cp.y ? -1 : 0);
        if (cdx !== 0 && getM(cp.x + cdx, cp.y) !== 1 && getM(cp.x + cdx, cp.y) !== 2) cp.x += cdx;
        else if (cdy !== 0 && getM(cp.x, cp.y + cdy) !== 1 && getM(cp.x, cp.y + cdy) !== 2) cp.y += cdy;

        if (Math.abs(cp.x - px) <= 1 && Math.abs(cp.y - py) <= 1) {
          if (inCar) carHp -= 10;
          else hp -= 12;
          beep(140, 40);
        }
      }
    }

    // Проверка выполнения сюжетных миссий
    if (mission === 1 && inCar && px === mTargetX && py === mTargetY) {
      completeMission();
    } else if (mission === 2 || mission === 5 || mission === 6 || mission === 7) {
      var aliveE = 0;
      for (var m = 0; m < mEnemies.length; m++) if (mEnemies[m].hp > 0) aliveE++;
      if (aliveE === 0) completeMission();
    } else if (mission === 3 && getM(15, 10) === 0 && wanted === 0) {
      completeMission();
    } else if (mission === 4 && housesOwned > 0) {
      completeMission();
    }

    if (housesOwned > 0 && tick % 250 === 0) {
      var cnt = ((housesOwned & 1) ? 1 : 0) + ((housesOwned & 2) ? 1 : 0) + ((housesOwned & 4) ? 1 : 0);
      money += cnt * 40;
    }

    if (hp <= 0) {
      D.fill(BLK);
      D.setTextSize(2);
      D.setTextColor(RED);
      D.drawString("WASTED!", 76, 45);
      D.setTextSize(1);
      D.setTextColor(GLD);
      D.drawString("Hospital bill: -$50", 64, 75);
      beep(110, 350);
      delay(2000);
      money = Math.max(0, money - 50);
      hp = 100;
      inCar = false;
      wanted = 0;
      cops = new Array();
      px = 5;
      py = 5;
    }

    render();
    delay(45);
  }
}

showIntroSplash();
while (true) {
  var choice = showMainMenu();
  if (choice === "EXIT") break;
  showLoadingScreen();
  initGTA2(choice === "NEW");
  playGTA2();
}

