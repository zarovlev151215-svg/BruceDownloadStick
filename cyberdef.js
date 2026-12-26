var D = require("display");
var K = require("keyboard");
var A = require("audio");
var S = require("storage");

var BLK = D.color(0, 0, 0);
var WHT = D.color(255, 255, 255);
var GRID_BG = D.color(14, 18, 28);
var GRID_LN = D.color(28, 36, 52);
var ROAD = D.color(42, 46, 58);
var CYN = D.color(0, 215, 255);
var GLD = D.color(255, 210, 0);
var GRN = D.color(35, 225, 75);
var RED = D.color(235, 35, 35);
var PRP = D.color(185, 45, 230);

var SAVE_FILE = "/cdef_save.txt";
var GW = 12;
var GH = 6;
var CS = 20; // 12*20 = 240, 6*20 = 120 (+15 HUD сверху = 135)

// Путь врагов по клеткам [x, y]
var pathX = new Array(0, 1, 2, 2, 2, 3, 4, 5, 5, 5, 6, 7, 8, 9, 9, 9, 10, 11);
var pathY = new Array(1, 1, 1, 2, 3, 3, 3, 3, 2, 1, 1, 1, 1, 1, 2, 3, 3, 3);

// 0: пусто, 1: дорога, 2: башня
var grid = new Array(GW * GH);
var towers = new Array();
var enemies = new Array();
var beams = new Array();

var cx = 3, cy = 2; // Курсор
var buildType = 1; // 1:GUN($30), 2:ICE($45), 3:LASER($75)
var tNames = new Array("", "GUN", "ICE", "LASER");
var tCosts = new Array(0, 30, 45, 75);
var tCols = new Array(0, GLD, CYN, PRP);

var money = 90;
var baseHp = 10;
var wave = 1;
var bestWave = 1;
var toSpawn = 0;
var spawnTimer = 0;
var wavePause = 60;

function getG(x, y) {
  if (x < 0 || x >= GW || y < 0 || y >= GH) return 1;
  return grid[y * GW + x];
}

function setG(x, y, v) {
  if (x >= 0 && x < GW && y >= 0 && y < GH) grid[y * GW + x] = v;
}

function beep(f, d) {
  try { A.tone(f, d); } catch (e) {}
}

function loadBest() {
  if (!S) return;
  try {
    var r = S.read(SAVE_FILE);
    if (r) bestWave = parseInt(r, 10) || 1;
  } catch (e) {}
}

function saveBest() {
  if (!S) return;
  try {
    if (wave > bestWave) bestWave = wave;
    if (S.remove) try { S.remove(SAVE_FILE); } catch (e0) {}
    S.write(SAVE_FILE, String(bestWave));
  } catch (e) {}
}

function initMap() {
  for (var i = 0; i < GW * GH; i++) grid[i] = 0;
  for (var p = 0; p < pathX.length; p++) {
    setG(pathX[p], pathY[p], 1);
  }
  towers = new Array();
  enemies = new Array();
  beams = new Array();
  money = 90;
  baseHp = 10;
  wave = 1;
  toSpawn = 5;
  wavePause = 40;
  if (typeof Duktape !== "undefined") Duktape.gc();
}

function startNextWave() {
  wave++;
  saveBest();
  toSpawn = 4 + wave * 2;
  spawnTimer = 0;
  beep(580, 50);
}
function spawnEnemy() {
  var isBoss = (wave % 3 === 0 && toSpawn === 1);
  var maxHp = (18 + wave * 12) * (isBoss ? 3 : 1);
  var spd = isBoss ? 0.04 : Math.min(0.11, 0.055 + wave * 0.004);
  enemies.push({
    idx: 0,
    prog: 0,
    hp: maxHp,
    maxHp: maxHp,
    spd: spd,
    slow: 0,
    boss: isBoss
  });
}

function getEnemyPos(e) {
  var i = e.idx;
  if (i >= pathX.length - 1) {
    return { x: pathX[pathX.length - 1] * CS + 10, y: 15 + pathY[pathY.length - 1] * CS + 10 };
  }
  var x1 = pathX[i] * CS + 10;
  var y1 = 15 + pathY[i] * CS + 10;
  var x2 = pathX[i + 1] * CS + 10;
  var y2 = 15 + pathY[i + 1] * CS + 10;
  return {
    x: Math.floor(x1 + (x2 - x1) * e.prog),
    y: Math.floor(y1 + (y2 - y1) * e.prog)
  };
}

function updateGame() {
  beams = new Array();

  if (wavePause > 0) {
    wavePause--;
    return;
  }

  if (toSpawn > 0) {
    spawnTimer--;
    if (spawnTimer <= 0) {
      spawnEnemy();
      toSpawn--;
      spawnTimer = Math.max(12, 26 - wave);
    }
  }

  // Движение врагов
  var aliveCount = 0;
  for (var i = 0; i < enemies.length; i++) {
    var e = enemies[i];
    if (e.hp <= 0) continue;
    aliveCount++;

    var curSpd = e.spd;
    if (e.slow > 0) {
      curSpd *= 0.45;
      e.slow--;
    }
    e.prog += curSpd;
    if (e.prog >= 1.0) {
      e.prog -= 1.0;
      e.idx++;
      if (e.idx >= pathX.length - 1) {
        e.hp = 0;
        baseHp -= (e.boss ? 3 : 1);
        beep(120, 90);
      }
    }
  }

  // Стрельба башен
  for (var t = 0; t < towers.length; t++) {
    var tw = towers[t];
    if (tw.cd > 0) { tw.cd--; continue; }

    var tx = tw.x * CS + 10;
    var ty = 15 + tw.y * CS + 10;
    var range = (tw.type === 3) ? 68 : ((tw.type === 2) ? 48 : 54);
    var bestTarget = null;
    var maxProgress = -1;

    for (var j = 0; j < enemies.length; j++) {
      var en = enemies[j];
      if (en.hp <= 0) continue;
      var pos = getEnemyPos(en);
      var dx = pos.x - tx;
      var dy = pos.y - ty;
      if (dx * dx + dy * dy <= range * range) {
        var scoreP = en.idx + en.prog;
        if (scoreP > maxProgress) {
          maxProgress = scoreP;
          bestTarget = en;
        }
      }
    }

    if (bestTarget) {
      var tPos = getEnemyPos(bestTarget);
      var dmg = (tw.type === 3 ? 14 : (tw.type === 2 ? 4 : 7)) * tw.lv;
      bestTarget.hp -= dmg;
      if (tw.type === 2) bestTarget.slow = 35;
      tw.cd = (tw.type === 3) ? 18 : ((tw.type === 2) ? 14 : 9);
      beams.push({ x1: tx, y1: ty, x2: tPos.x, y2: tPos.y, c: tCols[tw.type] });

      if (bestTarget.hp <= 0) {
        money += bestTarget.boss ? 35 : 10;
        beep(720, 20);
      }
    }
  }

  if (toSpawn === 0 && aliveCount === 0) {
    money += 25;
    wavePause = 45;
    startNextWave();
  }
}

function render() {
  for (var y = 0; y < GH; y++) {
    for (var x = 0; x < GW; x++) {
      var sx = x * CS;
      var sy = 15 + y * CS;
      var cell = getG(x, y);
      if (cell === 1) {
        D.drawFillRect(sx, sy, CS, CS, ROAD);
      } else {
        D.drawFillRect(sx, sy, CS, CS, GRID_BG);
        D.drawRect(sx, sy, CS, CS, GRID_LN);
      }
    }
  }

  // База CORE на финише
  var bx = pathX[pathX.length - 1] * CS;
  var by = 15 + pathY[pathY.length - 1] * CS;
  D.drawFillRect(bx + 2, by + 2, 16, 16, GRN);
  D.drawRect(bx + 5, by + 5, 10, 10, BLK);

  // Башни
  for (var t = 0; t < towers.length; t++) {
    var tw = towers[t];
    var tx = tw.x * CS;
    var ty = 15 + tw.y * CS;
    D.drawFillRect(tx + 3, ty + 3, 14, 14, tCols[tw.type]);
    D.setTextSize(1);
    D.setTextColor(BLK);
    D.drawString(String(tw.lv), tx + 7, ty + 6);
  }

  // Враги
  for (var i = 0; i < enemies.length; i++) {
    var e = enemies[i];
    if (e.hp <= 0) continue;
    var pos = getEnemyPos(e);
    var sz = e.boss ? 12 : 8;
    var col = e.slow > 0 ? CYN : (e.boss ? PRP : RED);
    D.drawFillRect(pos.x - sz / 2, pos.y - sz / 2, sz, sz, col);
    // Полоска HP над врагом
    var hpW = Math.max(1, Math.floor((e.hp / e.maxHp) * sz));
    D.drawFillRect(pos.x - sz / 2, pos.y - sz / 2 - 3, hpW, 2, GRN);
  }

  // Лазеры/выстрелы
  for (var b = 0; b < beams.length; b++) {
    var bm = beams[b];
    D.drawLine(bm.x1, bm.y1, bm.x2, bm.y2, bm.c);
  }

  // Курсор
  D.drawRect(cx * CS, 15 + cy * CS, CS, CS, WHT);
  D.drawRect(cx * CS + 1, 16 + cy * CS, CS - 2, CS - 2, tCols[buildType]);

  // HUD
  D.drawFillRect(0, 0, 240, 15, BLK);
  D.setTextSize(1);
  D.setTextColor(GRN);
  D.drawString("HP:" + baseHp, 3, 4);
  D.setTextColor(GLD);
  D.drawString("$" + money, 48, 4);
  D.setTextColor(tCols[buildType]);
  D.drawString(tNames[buildType] + ":$" + tCosts[buildType], 92, 4);
  D.setTextColor(WHT);
  D.drawString("W:" + wave, 196, 4);
}

function buildOrUpgrade() {
  var cell = getG(cx, cy);
  if (cell === 1) {
    beep(130, 50);
    return;
  }
  if (cell === 0) {
    var cost = tCosts[buildType];
    if (money >= cost) {
      money -= cost;
      setG(cx, cy, 2);
      towers.push({ x: cx, y: cy, type: buildType, lv: 1, cd: 0 });
      beep(620, 40);
    } else {
      beep(140, 50);
    }
  } else if (cell === 2) {
    for (var i = 0; i < towers.length; i++) {
      var tw = towers[i];
      if (tw.x === cx && tw.y === cy) {
        var upgCost = tCosts[tw.type] * tw.lv;
        if (tw.lv < 3 && money >= upgCost) {
          money -= upgCost;
          tw.lv++;
          beep(820, 60);
        } else {
          beep(140, 50);
        }
        break;
      }
    }
  }
}

function openTacMenu() {
  var sel = 0;
  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, CYN);
    D.setTextSize(1);
    D.setTextColor(CYN);
    D.drawString("CYBER DEFENSE | BEST WAVE: " + bestWave, 14, 12);

    var opts = new Array(
      "1. TOWER: " + tNames[buildType] + " ($" + tCosts[buildType] + ")",
      "2. CALL NEXT WAVE NOW (+$15)",
      "3. RESUME BATTLE",
      "4. SAVE & EXIT TO OS"
    );

    for (var i = 0; i < 4; i++) {
      var y = 30 + i * 21;
      if (i === sel) {
        D.drawFillRect(12, y, 216, 17, CYN);
        D.setTextColor(BLK);
      } else {
        D.setTextColor(WHT);
      }
      D.drawString(opts[i], 16, y + 5);
    }

    while (K.getSelPress() || K.getNextPress() || K.getPrevPress()) delay(20);
    while (true) {
      if (K.getNextPress()) { sel = (sel + 1) % 4; beep(350, 20); break; }
      if (K.getPrevPress()) { sel = (sel + 3) % 4; beep(350, 20); break; }
      if (K.getSelPress()) {
        if (sel === 0) { buildType = (buildType % 3) + 1; beep(520, 30); break; }
        if (sel === 1) { money += 15; wavePause = 0; beep(650, 40); return false; }
        if (sel === 2) { beep(500, 30); return false; }
        if (sel === 3) { saveBest(); beep(300, 50); return true; }
      }
      delay(25);
    }
  }
}

loadBest();
initMap();
D.fill(BLK);

while (true) {
  if (K.getNextPress()) {
    cx++;
    if (cx >= GW) { cx = 0; cy = (cy + 1) % GH; }
    beep(340, 12);
  }
  if (K.getPrevPress()) {
    cx--;
    if (cx < 0) { cx = GW - 1; cy = (cy + GH - 1) % GH; }
    beep(340, 12);
  }
  if (K.getEscPress()) {
    if (openTacMenu()) break;
  }
  if (K.getSelPress()) {
    delay(220);
    if (K.getSelPress()) {
      if (openTacMenu()) break;
    } else {
      buildOrUpgrade();
    }
  }

  updateGame();

  if (baseHp <= 0) {
    saveBest();
    D.fill(BLK);
    D.setTextSize(2);
    D.setTextColor(RED);
    D.drawString("CORE BREACHED!", 36, 42);
    D.setTextSize(1);
    D.setTextColor(GLD);
    D.drawString("Wave: " + wave + " | Best: " + bestWave, 55, 74);
    beep(110, 350);
    delay(2200);
    initMap();
  }

  render();
  delay(45);
}

