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

var SAVE_FILE = "/rdr_save.txt";
var MW = 30;
var MH = 30;
var TS = 16;

// 0:прерия, 1:скала, 2:вода, 3:мост, 4:ж/д пути, 5:салун(S), 6:оружейная(G), 7:шериф/контракты(B), 8:конюшня(H)
var map = new Array(MW * MH);
var px = 6, py = 6;
var dir = 1; // 0:вверх, 1:вправо, 2:вниз, 3:влево
var onHorse = true;
var horseLv = 1; // 1:Мустанг, 2:Арабский скакун, 3:Чёрный жеребец
var horseNames = new Array("", "MUSTANG", "ARABIAN", "DARK STEED");

var hp = 100;
var money = 50;
var honor = 50; // 0..100 (честь ковбоя)
var gunLv = 1;  // 1:Револьвер, 2:Винчестер, 3:Обрез
var gunNames = new Array("", "REVOLVER", "WINCHESTER", "SAWED-OFF");
var bountiesDone = 0;
var tick = 0;

// Поезд с золотом и бандиты
var trainX = 2, trainY = 18;
var trainGold = 150;
var bountyActive = false;
var bx = 22, by = 8, bhp = 100, bReward = 80;
var bullets = new Array();
var outlaws = new Array();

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

// --- ЗАСТАВКА STICKSTAR (RDR STYLE) ---
function showIntro() {
  D.fill(DRED);
  var lx = 92, ly = 16, lw = 56, lh = 56;
  D.drawFillRect(lx, ly, lw, lh, RED);
  D.drawRect(lx, ly, lw, lh, BLK);
  D.drawRect(lx + 2, ly + 2, lw - 4, lh - 4, WHT);

  D.setTextSize(4);
  D.setTextColor(WHT);
  D.drawString("S", lx + 13, ly + 13);

  D.setTextSize(2);
  D.setTextColor(GLD);
  D.drawString("*", lx + 36, ly + 34);

  D.setTextSize(1);
  D.setTextColor(WHT);
  D.drawString("STICKSTAR WESTERN", 66, 84);
  D.setTextColor(GLD);
  D.drawString("OUTLAWS FOR LIFE", 70, 98);

  beep(220, 120); delay(130);
  beep(262, 120); delay(130);
  beep(330, 140); delay(150);
  beep(294, 320);
  delay(900);
}

// --- ГЛАВНОЕ МЕНЮ RDR ---
function showMainMenu() {
  var hasSave = false;
  var info = "NEW COWBOY";
  if (S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        hasSave = true;
        var p = raw.split("|");
        info = "$" + p[0] + " | BOUNTIES: " + p[4];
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
      D.drawString("RED STICK REDEMPTION", 56, 11);
      D.setTextColor(GLD);
      D.drawString("SAVE: " + info, 62, 23);

      var opts = new Array(
        hasSave ? "CONTINUE STORY" : "START NEW GAME",
        "NEW GAME (RESET)",
        "WESTERN GUIDE & DUELS",
        "EXIT TO STICK STORE"
      );

      for (var i = 0; i < 4; i++) {
        var y = 40 + i * 19;
        var c = (i === 3) ? DRED : RED;
        if (i === sel) {
          D.drawFillRect(16, y, 208, 16, c);
          D.setTextColor(WHT);
          D.drawString("> " + opts[i], 24, y + 4);
        } else {
          D.setTextColor(WHT);
          D.drawString("  " + opts[i], 24, y + 4);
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
        D.setTextColor(RED); D.drawString("FRONTIER SURVIVAL GUIDE:", 14, 14);
        D.setTextColor(WHT); D.drawString("TOP/BOT: Turn | M5: Dead Eye Shot", 14, 30);
        D.setTextColor(WHT); D.drawString("HOLD M5: Horse, Guns & Camp", 14, 44);
        D.setTextColor(GLD); D.drawString("[B] Sheriff: Hunt Outlaws (+$$$)", 14, 60);
        D.setTextColor(GRN); D.drawString("[S] Saloon: Heal HP ($15)", 14, 74);
        D.setTextColor(CYN); D.drawString("Rob Train on Rails for Gold!", 14, 88);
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
        // Река через прерию с 2 деревянными мостами
        if (y === 7 || y === 22) setT(x, y, 3);
        else setT(x, y, 2);
      } else if (y === 18 && x !== 14 && x !== 15) {
        setT(x, y, 4); // Железная дорога
      } else if ((x * 7 + y * 13) % 19 === 0 && x > 8 && y > 8) {
        setT(x, y, 1); // Скалы и каньоны
      } else {
        setT(x, y, 0);
      }
    }
  }
  setT(14, 18, 3);
  setT(15, 18, 3);

  // Городок Валентайн (левая верхняя часть)
  setT(4, 4, 5);   // Салун (S)
  setT(8, 4, 6);   // Оружейная (G)
  setT(4, 8, 7);   // Офис Шерифа - контракты (B)
  setT(8, 8, 8);   // Конюшня (H)

  // Второй форпост на востоке
  setT(24, 12, 5); // Салун
  setT(24, 15, 7); // Доска розыска

  outlaws = new Array(
    { x: 11, y: 12, hp: 40 },
    { x: 20, y: 6, hp: 40 },
    { x: 25, y: 24, hp: 50 },
    { x: 7, y: 25, hp: 40 }
  );

  bullets = new Array();
  trainX = 2; trainY = 18; trainGold = 150;
  if (typeof Duktape !== "undefined") Duktape.gc();
}

function saveRDR() {
  if (!S) return;
  try {
    var d = money + "|" + gunLv + "|" + horseLv + "|" + honor + "|" + bountiesDone + "|" + px + "|" + py;
    if (S.remove) try { S.remove(SAVE_FILE); } catch (e0) {}
    S.write(SAVE_FILE, d);
  } catch (e) {}
}

function initRDR(isNew) {
  buildFrontier();
  px = 6; py = 6; dir = 1; onHorse = true;
  hp = 100; money = 50; honor = 50; gunLv = 1; horseLv = 1; bountiesDone = 0;
  bountyActive = false;

  if (!isNew && S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        var p = raw.split("|");
        money = parseInt(p[0], 10); if (isNaN(money)) money = 50;
        gunLv = parseInt(p[1], 10) || 1;
        horseLv = parseInt(p[2], 10) || 1;
        honor = parseInt(p[3], 10) || 50;
        bountiesDone = parseInt(p[4], 10) || 0;
        px = parseInt(p[5], 10) || 6;
        py = parseInt(p[6], 10) || 6;
      }
    } catch (e) {}
  }
}

// --- РЕЖИМ DEAD EYE (МЕТКИЙ ГЛАЗ) ---
function deadEyeShoot() {
  var barX = 0;
  var barDir = 12;
  var crit = false;

  D.drawFillRect(40, 52, 160, 30, BLK);
  D.drawRect(40, 52, 160, 30, RED);
  D.setTextSize(1);
  D.setTextColor(RED);
  D.drawString("DEAD EYE! PRESS M5!", 62, 56);

  wRel();
  for (var f = 0; f < 22; f++) {
    D.drawFillRect(46, 68, 148, 8, DRED);
    D.drawFillRect(104, 68, 32, 8, GLD); // Золотая зона хедшота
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
  var dmg = (25 + gunLv * 20) * (crit ? 2 : 1);
  bullets.push({ x: px + dx, y: py + dy, dx: dx, dy: dy, life: 8, dmg: dmg, crit: crit });
  beep(crit ? 880 : 480, 45);
}

// --- ЗАПАДНАЯ ДУЭЛЬ 1 НА 1 ---
function startWesternDuel(bossName, reward) {
  D.fill(BLK);
  D.drawRect(6, 6, 228, 123, RED);
  D.setTextSize(1);
  D.setTextColor(GLD);
  D.drawString("HIGH NOON DUEL!", 72, 16);
  D.setTextColor(WHT);
  D.drawString("VS " + bossName, 76, 32);
  D.setTextColor(RED);
  D.drawString("WAIT FOR 'DRAW!' SIGNAL...", 42, 60);

  wRel();
  var waitMs = 1200 + Math.floor(Math.random() * 1600);
  var elapsed = 0;
  while (elapsed < waitMs) {
    if (K.getSelPress()) {
      // Выстрелил раньше сигнала — поражение!
      D.fill(BLK); D.setTextColor(RED);
      D.drawString("TOO EARLY! YOU LOST DUEL!", 42, 60);
      beep(120, 250); delay(1400);
      hp -= 40;
      return;
    }
    delay(30); elapsed += 30;
  }

  D.drawFillRect(30, 50, 180, 32, RED);
  D.setTextSize(2);
  D.setTextColor(GLD);
  D.drawString("DRAW! (M5)", 56, 58);
  beep(880, 60);

  var react = 0;
  var maxReact = Math.max(380, 750 - bountiesDone * 40);
  while (react < maxReact) {
    if (K.getSelPress()) {
      wRel();
      money += reward;
      bountiesDone++;
      honor = Math.min(100, honor + 10);
      saveRDR();
      D.fill(BLK); D.drawRect(10, 25, 220, 85, GRN);
      D.setTextSize(2); D.setTextColor(GLD);
      D.drawString("OUTLAW DOWN!", 46, 38);
      D.setTextSize(1); D.setTextColor(GRN);
      D.drawString("Bounty Paid: +$" + reward, 58, 68);
      beep(650, 80); delay(90); beep(880, 150);
      delay(1600);
      return;
    }
    delay(20); react += 20;
  }

  D.fill(BLK); D.setTextColor(RED); D.setTextSize(1);
  D.drawString("TOO SLOW! HE SHOT FIRST!", 46, 60);
  beep(120, 250); delay(1400);
  hp -= 45;
}

function openCampMenu() {
  var sel = 0;
  var gunPrices = new Array(0, 100, 250);
  var horsePrices = new Array(0, 120, 300);

  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, RED);
    D.setTextSize(1);
    D.setTextColor(GLD);
    D.drawString("COWBOY CAMP | $" + money + " | HONOR:" + honor, 12, 12);

    var hOpt = onHorse ? "1. DISMOUNT HORSE" : "1. WHISTLE HORSE (" + horseNames[horseLv] + ")";
    var gOpt = (gunLv < 3) ? ("2. BUY " + gunNames[gunLv + 1] + " ($" + gunPrices[gunLv] + ")") : "2. MAX GUN UNLOCKED";
    var stOpt = (horseLv < 3) ? ("3. BUY " + horseNames[horseLv + 1] + " ($" + horsePrices[horseLv] + ")") : "3. BEST STEED OWNED";

    var opts = new Array(
      hOpt,
      gOpt,
      stOpt,
      "4. SAVE & RESUME",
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
      if (K.getSelPress()) {
        if (sel === 0) { onHorse = !onHorse; beep(520, 40); return false; }
        if (sel === 1 && gunLv < 3 && money >= gunPrices[gunLv]) {
          money -= gunPrices[gunLv]; gunLv++; beep(750, 60); break;
        }
        if (sel === 2 && horseLv < 3 && money >= horsePrices[horseLv]) {
          money -= horsePrices[horseLv]; horseLv++; onHorse = true; beep(750, 60); break;
        }
        if (sel === 3) { saveRDR(); beep(600, 40); return false; }
        if (sel === 4) { saveRDR(); beep(250, 50); return true; }
        beep(140, 50);
        break;
      }
      delay(25);
    }
  }
}

function startBountyContract() {
  var names = new Array("BILLY THE STICK", "BLACK BART", "JESSE STICK", "RED HARLOW");
  var bName = names[bountiesDone % names.length];
  bReward = 90 + bountiesDone * 35;

  D.fill(BLK);
  D.drawRect(8, 12, 224, 110, GLD);
  D.setTextSize(1);
  D.setTextColor(RED); D.drawString("WANTED DEAD OR ALIVE", 56, 20);
  D.setTextColor(GLD); D.drawString("TARGET: " + bName, 54, 38);
  D.setTextColor(GRN); D.drawString("REWARD: $" + bReward, 76, 54);
  D.setTextColor(WHT); D.drawString("Ride to [!] or press M5 for Duel!", 22, 76);
  D.setTextColor(CYN); D.drawString("M5: Hunt  |  BOT: Instant Duel", 28, 98);

  wRel();
  while (true) {
    if (K.getSelPress()) {
      wRel();
      bountyActive = true;
      bx = (px < 15) ? 23 : 6;
      by = (py < 15) ? 24 : 6;
      bhp = 80 + bountiesDone * 25;
      beep(620, 50);
      return;
    }
    if (K.getNextPress() || K.getPrevPress()) {
      wRel();
      startWesternDuel(bName, bReward);
      return;
    }
    delay(30);
  }
}

function handleLocation() {
  var t = getT(px, py);
  if (t === 5) {
    // Салун: лечение
    if (hp < 100 && money >= 15) {
      money -= 15; hp = 100; beep(650, 50);
    }
  } else if (t === 6) {
    // Оружейная: пополнение HP и +10 бонус
    if (hp < 100 && money >= 20) {
      money -= 20; hp = 100; beep(680, 50);
    }
  } else if (t === 7) {
    // Офис шерифа: взять контракт
    if (!bountyActive) startBountyContract();
  } else if (t === 8) {
    // Конюшня: призыв лошади
    if (!onHorse) { onHorse = true; beep(580, 40); }
  }

  // Ограбление поезда на путях!
  if (trainGold > 0 && Math.abs(px - trainX) <= 1 && Math.abs(py - trainY) <= 1) {
    money += trainGold;
    trainGold = 0;
    honor = Math.max(0, honor - 15);
    beep(880, 110);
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
        if ((wx * 3 + wy * 5) % 11 === 0) D.drawFillRect(sx + 6, sy + 5, 3, 5, GRN); // Кактус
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
        D.setTextSize(1);
        D.setTextColor(BLK);
        D.drawString(bTxt, sx + 5, sy + 4);
      }
    }
  }

  // Поезд на рельсах
  var trx = (trainX - camX) * TS;
  var tryY = 15 + (trainY - camY) * 15;
  if (trx >= 0 && trx < 240 && tryY >= 15 && tryY < 135) {
    D.drawFillRect(trx + 1, tryY + 2, 14, 11, trainGold > 0 ? GLD : BLK);
    D.drawRect(trx + 1, tryY + 2, 14, 11, RED);
  }

  // Цель контракта [!]
  if (bountyActive) {
    var btx = (bx - camX) * TS;
    var bty = 15 + (by - camY) * 15;
    if (btx >= 0 && btx < 240 && bty >= 15 && bty < 135) {
      D.drawFillRect(btx + 2, bty + 2, 12, 11, RED);
      D.setTextSize(1); D.setTextColor(GLD);
      D.drawString("!", btx + 5, bty + 4);
    }
  }

  // Дикие бандиты
  for (var o = 0; o < outlaws.length; o++) {
    if (outlaws[o].hp <= 0) continue;
    var ox = (outlaws[o].x - camX) * TS;
    var oy = 15 + (outlaws[o].y - camY) * 15;
    if (ox >= 0 && ox < 240 && oy >= 15 && oy < 135) {
      D.drawFillRect(ox + 4, oy + 3, 8, 9, DRED);
    }
  }

  // Пули
  for (var b = 0; b < bullets.length; b++) {
    var bl = bullets[b];
    var blx = (bl.x - camX) * TS;
    var bly = 15 + (bl.y - camY) * 15;
    if (blx >= 0 && blx < 240 && bly >= 15 && bly < 135) {
      D.drawFillRect(blx + 6, bly + 6, 4, 4, bl.crit ? RED : GLD);
    }
  }

  // Ковбой (на коне или пешком)
  var spx = (px - camX) * TS;
  var spy = 15 + (py - camY) * 15;
  if (onHorse) {
    var hCol = (horseLv === 3) ? BLK : ((horseLv === 2) ? WHT : ROCK);
    D.drawFillRect(spx + 2, spy + 3, 12, 10, hCol);
    D.drawFillRect(spx + 5, spy + 1, 6, 6, RED); // Шляпа ковбоя
  } else {
    D.drawFillRect(spx + 4, spy + 3, 8, 9, RED);
    D.drawFillRect(spx + 3, spy + 2, 10, 2, ROCK);
  }

  // HUD
  D.drawFillRect(0, 0, 240, 15, BLK);
  D.setTextSize(1);
  D.setTextColor(RED);
  D.drawString("HP:" + hp, 3, 4);
  D.setTextColor(GLD);
  D.drawString("$" + money, 50, 4);
  D.setTextColor(bountyActive ? RED : CYN);
  D.drawString(bountyActive ? "HUNT[!]" : ("HNR:" + honor), 102, 4);
  D.setTextColor(WHT);
  D.drawString(gunNames[gunLv], 172, 4);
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

    // Движение поезда
    if (tick % 10 === 0) {
      trainX = (trainX + 1) % (MW - 2);
      if (trainX < 2) { trainX = 2; trainGold = 150; }
    }

    // Полёты пуль и попадания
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
      for (var o = outlaws.length - 1; o >= 0; o--) {
        if (outlaws[o].hp > 0 && outlaws[o].x === bl.x && outlaws[o].y === bl.y) {
          outlaws[o].hp -= bl.dmg;
          bullets.splice(b, 1);
          if (outlaws[o].hp <= 0) {
            money += 35;
            honor = Math.min(100, honor + 5);
            beep(720, 50);
          }
          break;
        }
      }
    }

    // Стрельба бандитов по игроку
    if (tick % 16 === 0) {
      if (bountyActive && Math.abs(bx - px) <= 3 && Math.abs(by - py) <= 3) {
        hp -= 10; beep(140, 35);
      }
      for (var o = 0; o < outlaws.length; o++) {
        if (outlaws[o].hp > 0 && Math.abs(outlaws[o].x - px) <= 2 && Math.abs(outlaws[o].y - py) <= 2) {
          hp -= 8; beep(140, 35);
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
