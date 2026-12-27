var D = require("display");
var K = require("keyboard");
var A = require("audio");
var S = require("storage");

var BLK = D.color(0, 0, 0);
var WHT = D.color(255, 255, 255);
var GRASS_D = D.color(22, 65, 32);
var GRASS_N = D.color(8, 16, 12);
var TREE = D.color(18, 120, 42);
var TRUNK = D.color(110, 65, 30);
var ROCK = D.color(115, 120, 130);
var BERRY = D.color(225, 35, 65);
var FIRE1 = D.color(255, 140, 0);
var FIRE2 = D.color(255, 225, 40);
var CYN = D.color(0, 210, 255);
var RED = D.color(230, 30, 30);
var GLD = D.color(255, 200, 0);

var SAVE_FILE = "/ember_save.txt";
var MW = 28;
var MH = 28;
var TS = 16;

// 0:поляна, 1:дерево, 2:камень, 3:куст с ягодами, 4:пустой куст, 5:костёр, 6:деревянный забор
var forest = new Array(MW * MH);
var cx = 14, cy = 14; // Координаты костра
var px = 14, py = 15;
var dir = 1;

var hp = 100;
var hunger = 100;
var warmth = 100;
var fireFuel = 80; // 0..100 запас огня в костре

var wood = 4;
var stone = 2;
var food = 3;
var axeLv = 1;
var torchTime = 0;

var day = 1;
var timeTick = 0;
var isNight = false;
var wolves = new Array();

function getF(x, y) {
  if (x < 0 || x >= MW || y < 0 || y >= MH) return 2;
  return forest[y * MW + x];
}

function setF(x, y, v) {
  if (x >= 0 && x < MW && y >= 0 && y < MH) forest[y * MW + x] = v;
}

function beep(f, d) {
  try { A.tone(f, d); } catch (e) {}
}

function wRel() {
  while (K.getSelPress() || K.getNextPress() || K.getPrevPress()) delay(20);
}

function genForest() {
  for (var y = 0; y < MH; y++) {
    for (var x = 0; x < MW; x++) {
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) {
        setF(x, y, 2);
      } else if (Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 2) {
        setF(x, y, 0); // Чистая поляна вокруг лагеря
      } else {
        var r = Math.random();
        if (r < 0.22) setF(x, y, 1);      // Дерево
        else if (r < 0.29) setF(x, y, 2); // Камень
        else if (r < 0.37) setF(x, y, 3); // Куст ягод
        else setF(x, y, 0);
      }
    }
  }
  setF(cx, cy, 5); // Костёр в центре
  if (typeof Duktape !== "undefined") Duktape.gc();
}

function saveEmber() {
  if (!S) return;
  try {
    var d = day + "|" + hp + "|" + hunger + "|" + fireFuel + "|" + wood + "|" + stone + "|" + food + "|" + axeLv;
    if (S.remove) try { S.remove(SAVE_FILE); } catch (e0) {}
    S.write(SAVE_FILE, d);
  } catch (e) {}
}

function loadEmber() {
  genForest();
  px = 14; py = 15; hp = 100; hunger = 100; warmth = 100; fireFuel = 80;
  wood = 4; stone = 2; food = 3; axeLv = 1; day = 1; isNight = false;

  if (S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        var p = raw.split("|");
        day = parseInt(p[0], 10) || 1;
        hp = parseInt(p[1], 10) || 100;
        hunger = parseInt(p[2], 10) || 100;
        fireFuel = parseInt(p[3], 10) || 80;
        wood = parseInt(p[4], 10) || 0;
        stone = parseInt(p[5], 10) || 0;
        food = parseInt(p[6], 10) || 0;
        axeLv = parseInt(p[7], 10) || 1;
      }
    } catch (e) {}
  }
}
function showTitle() {
  D.fill(BLK);
  D.drawRect(6, 6, 228, 123, FIRE1);
  D.setTextSize(2);
  D.setTextColor(FIRE2);
  D.drawString("EMBERWOOD", 66, 22);
  D.setTextSize(1);
  D.setTextColor(WHT);
  D.drawString("Keep the Campfire burning!", 42, 50);
  D.setTextColor(GLD);
  D.drawString("Chop trees, eat berries & survive", 24, 66);
  D.setTextColor(CYN);
  D.drawString("M5: Gather/Feed | HOLD M5: Craft", 26, 86);
  D.setTextColor(FIRE1);
  D.drawString("Press M5 to enter forest...", 42, 110);

  beep(262, 100); delay(110); beep(330, 100); delay(110); beep(392, 180);
  wRel();
  while (!K.getSelPress() && !K.getEscPress()) delay(30);
  wRel();
}

function spawnWolves() {
  wolves = new Array();
  if (!isNight) return;
  var cnt = Math.min(5, 1 + Math.floor(day / 2));
  for (var i = 0; i < cnt; i++) {
    var wx = (i % 2 === 0) ? 3 : (MW - 4);
    var wy = 4 + i * 5;
    if (getF(wx, wy) === 0) wolves.push({ x: wx, y: wy, hp: 30 + day * 10 });
  }
}

function doAction() {
  var dx = (dir === 1) ? 1 : (dir === 3 ? -1 : 0);
  var dy = (dir === 2) ? 1 : (dir === 0 ? -1 : 0);
  var tx = px + dx;
  var ty = py + dy;

  // Удар по волку/тени
  for (var i = 0; i < wolves.length; i++) {
    var w = wolves[i];
    if (w.hp > 0 && Math.abs(w.x - px) <= 1 && Math.abs(w.y - py) <= 1) {
      w.hp -= (15 + axeLv * 12);
      w.x += dx;
      w.y += dy;
      beep(220, 40);
      if (w.hp <= 0) { food += 2; beep(680, 60); }
      return;
    }
  }

  var cell = getF(tx, ty);
  if (cell === 5) {
    // Подкинуть дров в костёр
    if (wood > 0 && fireFuel < 100) {
      wood--;
      fireFuel = Math.min(100, fireFuel + 30);
      beep(580, 50);
    } else {
      beep(150, 40);
    }
  } else if (cell === 1) {
    // Срубить дерево
    setF(tx, ty, 0);
    wood += (1 + Math.floor(axeLv / 2));
    beep(340, 35);
  } else if (cell === 2) {
    // Разбить камень
    setF(tx, ty, 0);
    stone += 1;
    beep(460, 35);
  } else if (cell === 3) {
    // Собрать ягоды
    setF(tx, ty, 4);
    food += 2;
    beep(640, 35);
  }
}

function openCraftMenu() {
  var sel = 0;
  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, FIRE1);
    D.setTextSize(1);
    D.setTextColor(FIRE2);
    D.drawString("SURVIVAL | W:" + wood + " S:" + stone + " F:" + food + " | DAY " + day, 12, 12);

    var opts = new Array(
      "1. EAT BERRIES (+35 HUNGER) [" + food + "]",
      "2. CRAFT TORCH (2 Wood + 1 Stone)",
      "3. UPGRADE AXE (4 Wood + 3 Stone) [Lv." + axeLv + "]",
      "4. BUILD BARRICADE (2 Wood)",
      "5. SAVE & EXIT TO STORE"
    );

    for (var i = 0; i < 5; i++) {
      var y = 26 + i * 19;
      if (i === sel) {
        D.drawFillRect(12, y, 216, 16, FIRE1);
        D.setTextColor(BLK);
      } else {
        D.setTextColor(WHT);
      }
      D.drawString(opts[i], 15, y + 4);
    }

    wRel();
    while (true) {
      if (K.getNextPress()) { sel = (sel + 1) % 5; beep(340, 20); break; }
      if (K.getPrevPress()) { sel = (sel + 4) % 5; beep(340, 20); break; }
      if (K.getEscPress()) { beep(240, 35); wRel(); return false; }
      if (K.getSelPress()) {
        if (sel === 0 && food > 0) {
          food--; hunger = Math.min(100, hunger + 35); hp = Math.min(100, hp + 10); beep(650, 45); break;
        }
        if (sel === 1 && wood >= 2 && stone >= 1) {
          wood -= 2; stone -= 1; torchTime = 160; beep(720, 55); break;
        }
        if (sel === 2 && wood >= 4 && stone >= 3) {
          wood -= 4; stone -= 3; axeLv++; beep(800, 65); break;
        }
        if (sel === 3 && wood >= 2) {
          var dx = (dir === 1) ? 1 : (dir === 3 ? -1 : 0);
          var dy = (dir === 2) ? 1 : (dir === 0 ? -1 : 0);
          if (getF(px + dx, py + dy) === 0) {
            wood -= 2; setF(px + dx, py + dy, 6); beep(520, 40); return false;
          }
        }
        if (sel === 4) { saveEmber(); beep(300, 50); return true; }
        beep(140, 50);
        break;
      }
      delay(25);
    }
  }
}
function render() {
  var camX = Math.max(0, Math.min(MW - 15, px - 7));
  var camY = Math.max(0, Math.min(MH - 8, py - 4));
  var lightRad = (fireFuel > 0) ? (2 + Math.floor(fireFuel / 22)) : 0;

  for (var vy = 0; vy < 8; vy++) {
    for (var vx = 0; vx < 15; vx++) {
      var wx = camX + vx;
      var wy = camY + vy;
      var sx = vx * TS;
      var sy = 15 + vy * 15;

      // Проверка освещённости ночью (от костра или от факела в руке)
      var dFire = Math.abs(wx - cx) + Math.abs(wy - cy);
      var dTorch = (torchTime > 0) ? (Math.abs(wx - px) + Math.abs(wy - py)) : 99;
      var lit = (!isNight) || (dFire <= lightRad) || (dTorch <= 3);

      if (!lit) {
        D.drawFillRect(sx, sy, TS, 15, BLK);
        continue;
      }

      var t = getF(wx, wy);
      D.drawFillRect(sx, sy, TS, 15, isNight ? GRASS_N : GRASS_D);

      if (t === 1) {
        D.drawFillRect(sx + 6, sy + 9, 4, 6, TRUNK);
        D.drawFillRect(sx + 2, sy + 2, 12, 8, TREE);
      } else if (t === 2) {
        D.drawFillRect(sx + 2, sy + 3, 12, 10, ROCK);
      } else if (t === 3) {
        D.drawFillRect(sx + 3, sy + 4, 10, 9, TREE);
        D.drawFillRect(sx + 5, sy + 6, 2, 2, BERRY);
        D.drawFillRect(sx + 9, sy + 8, 2, 2, BERRY);
      } else if (t === 4) {
        D.drawFillRect(sx + 3, sy + 4, 10, 9, TREE);
      } else if (t === 5) {
        if (fireFuel > 0) {
          D.drawFillRect(sx + 3, sy + 3, 10, 10, (timeTick % 4 < 2) ? FIRE1 : FIRE2);
          D.drawFillRect(sx + 6, sy + 6, 4, 4, RED);
        } else {
          D.drawFillRect(sx + 4, sy + 5, 8, 6, ROCK);
        }
      } else if (t === 6) {
        D.drawFillRect(sx + 1, sy + 2, 14, 11, TRUNK);
        D.drawRect(sx + 1, sy + 2, 14, 11, GLD);
      }
    }
  }

  // Волки / лесные тени
  for (var i = 0; i < wolves.length; i++) {
    var w = wolves[i];
    if (w.hp <= 0) continue;
    var wx = (w.x - camX) * TS;
    var wy = 15 + (w.y - camY) * 15;
    if (wx >= 0 && wx < 240 && wy >= 15 && wy < 135) {
      D.drawFillRect(wx + 3, wy + 4, 10, 8, ROCK);
      D.drawFillRect(wx + 4, wy + 5, 2, 2, RED);
      D.drawFillRect(wx + 9, wy + 5, 2, 2, RED);
    }
  }

  // Выживший игрок
  var spx = (px - camX) * TS;
  var spy = 15 + (py - camY) * 15;
  D.drawFillRect(spx + 4, spy + 3, 8, 9, CYN);
  if (torchTime > 0) {
    D.drawFillRect(spx + 11, spy + 4, 3, 5, FIRE2);
  }

  // Верхняя панель HUD
  D.drawFillRect(0, 0, 240, 15, BLK);
  D.setTextSize(1);
  D.setTextColor(RED);
  D.drawString("HP:" + Math.floor(hp), 2, 4);
  D.setTextColor(GLD);
  D.drawString("F:" + Math.floor(hunger), 44, 4);
  D.setTextColor(FIRE1);
  D.drawString("FIRE:" + Math.floor(fireFuel) + "%", 88, 4);
  D.setTextColor(isNight ? PRP : GRN);
  D.drawString("D:" + day + (isNight ? "N" : "D"), 158, 4);
  D.setTextColor(WHT);
  D.drawString("W:" + wood, 198, 4);
}

function stepPlayer() {
  var dx = (dir === 1) ? 1 : (dir === 3 ? -1 : 0);
  var dy = (dir === 2) ? 1 : (dir === 0 ? -1 : 0);
  var nx = px + dx;
  var ny = py + dy;
  if (getF(nx, ny) === 0) {
    px = nx;
    py = ny;
  }
}

loadEmber();
showTitle();
D.fill(BLK);

while (true) {
  if (K.getNextPress()) { dir = (dir + 1) % 4; stepPlayer(); beep(300, 12); }
  if (K.getPrevPress()) { dir = (dir + 3) % 4; stepPlayer(); beep(300, 12); }
  if (K.getEscPress()) {
    if (openCraftMenu()) break;
  }
  if (K.getSelPress()) {
    delay(220);
    if (K.getSelPress()) {
      if (openCraftMenu()) break;
    } else {
      doAction();
    }
  }

  timeTick++;
  if (torchTime > 0) torchTime--;

  // Смена дня и ночи
  if (timeTick > 260) {
    timeTick = 0;
    isNight = !isNight;
    if (isNight) {
      spawnWolves();
      beep(160, 120);
    } else {
      day++;
      wolves = new Array();
      // Отрастают ягоды на кустах
      for (var i = 0; i < MW * MH; i++) if (forest[i] === 4 && Math.random() > 0.4) forest[i] = 3;
      saveEmber();
      beep(620, 100);
    }
  }

  // Расход костра, голода и тепла
  if (timeTick % 12 === 0) {
    if (fireFuel > 0) fireFuel = Math.max(0, fireFuel - 1);
    hunger = Math.max(0, hunger - 0.6);

    var nearFire = (Math.abs(px - cx) + Math.abs(py - cy) <= 3 && fireFuel > 0);
    if (isNight && !nearFire && torchTime <= 0) {
      hp -= 1.5; // Замерзаем в темноте!
    } else if (nearFire && hunger > 40 && hp < 100) {
      hp = Math.min(100, hp + 0.5);
    }
    if (hunger <= 0) hp -= 1;
  }

  // ИИ ночных волков
  if (isNight && timeTick % 8 === 0) {
    for (var w = 0; w < wolves.length; w++) {
      var wl = wolves[w];
      if (wl.hp <= 0) continue;
      // Волки боятся яркого костра
      var wDistFire = Math.abs(wl.x - cx) + Math.abs(wl.y - cy);
      if (fireFuel > 20 && wDistFire <= 3) continue;

      var wdx = (px > wl.x) ? 1 : (px < wl.x ? -1 : 0);
      var wdy = (py > wl.y) ? 1 : (py < wl.y ? -1 : 0);
      if (wdx !== 0 && getF(wl.x + wdx, wl.y) === 0) wl.x += wdx;
      else if (wdy !== 0 && getF(wl.x, wl.y + wdy) === 0) wl.y += wdy;

      if (Math.abs(wl.x - px) <= 1 && Math.abs(wl.y - py) <= 1) {
        hp -= 8;
        beep(130, 50);
      }
    }
  }

  if (hp <= 0) {
    D.fill(BLK);
    D.setTextSize(2); D.setTextColor(RED);
    D.drawString("FROZEN / LOST!", 38, 42);
    D.setTextSize(1); D.setTextColor(GLD);
    D.drawString("Survived: " + day + " Days", 68, 74);
    beep(110, 350); delay(2200);
    if (S && S.remove) try { S.remove(SAVE_FILE); } catch (e) {}
    loadEmber();
  }

  render();
  delay(45);
}
