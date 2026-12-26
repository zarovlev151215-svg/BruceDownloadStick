var D = require("display");
var K = require("keyboard");
var A = require("audio");
var S = require("storage");

var BLK = D.color(0, 0, 0);
var WHT = D.color(255, 255, 255);
var SKY_D = D.color(60, 160, 240);
var SKY_N = D.color(12, 16, 36);
var DIRT = D.color(130, 80, 40);
var GRASS = D.color(40, 190, 60);
var STONE = D.color(110, 115, 125);
var GOLD = D.color(255, 210, 0);
var WOOD = D.color(160, 100, 45);
var LEAF = D.color(25, 140, 45);
var LAVA = D.color(240, 60, 15);
var RED = D.color(230, 30, 30);
var CYN = D.color(0, 220, 255);

var SAVE_FILE = "/sc2d_save.txt";
var MW = 36;
var MH = 18;
var BS = 12;

var world = new Array(MW * MH);
var px = 6, py = 6, face = 1;
var hp = 10, maxHp = 10;
var inv = new Array(0, 0, 0, 0, 0);
var swordLv = 1;
var mode = 0;
var modeNames = new Array("MINE/HIT", "BLD:DIRT", "BLD:STON", "BLD:WOOD");
var timeTick = 0;
var isNight = false;
var zombies = new Array();
var score = 0;

function getB(x, y) {
  if (x < 0 || x >= MW || y < 0 || y >= MH) return 3;
  return world[y * MW + x];
}

function setB(x, y, v) {
  if (x >= 0 && x < MW && y >= 0 && y < MH) {
    world[y * MW + x] = v;
  }
}

function beep(f, d) {
  try { A.tone(f, d); } catch (e) {}
}

function genWorld() {
  for (var y = 0; y < MH; y++) {
    for (var x = 0; x < MW; x++) {
      if (y < 7) setB(x, y, 0);
      else if (y === 7) setB(x, y, 1);
      else if (y < 10) setB(x, y, 2);
      else if (y === MH - 1) setB(x, y, 7);
      else {
        var r = Math.random();
        if (r > 0.86) setB(x, y, 4);
        else if (r < 0.08 && y > 12) setB(x, y, 0);
        else setB(x, y, 3);
      }
    }
  }

  // 1. Деревья
  var trees = new Array(2, 10, 25);
  for (var t = 0; t < trees.length; t++) {
    var tx = trees[t];
    setB(tx, 6, 5);
    setB(tx, 5, 5);
    setB(tx, 4, 6);
    setB(tx - 1, 4, 6);
    setB(tx + 1, 4, 6);
    setB(tx, 3, 6);
  }

  // 2. Деревня (2 домика с сундуками и факелами)
  var houses = new Array(13, 20);
  for (var h = 0; h < houses.length; h++) {
    var hx = houses[h];
    for (var cy = 2; cy <= 6; cy++) {
      for (var cx = hx; cx < hx + 5; cx++) setB(cx, cy, 0);
    }
    for (var fx = hx; fx < hx + 5; fx++) {
      setB(fx, 7, 8);
      setB(fx, 3, 8);
    }
    setB(hx + 1, 2, 8);
    setB(hx + 2, 2, 8);
    setB(hx + 3, 2, 8);
    setB(hx + 2, 6, 9);  // Сундук
    setB(hx + 3, 4, 10); // Факел
  }

  // 3. Каменная башня на краю
  var bx = 29;
  for (var by = 2; by <= 6; by++) {
    setB(bx, by, 11);
    setB(bx + 4, by, 11);
    setB(bx + 1, by, 0);
    setB(bx + 2, by, 0);
    setB(bx + 3, by, 0);
  }
  setB(bx, 1, 11);
  setB(bx + 2, 1, 11);
  setB(bx + 4, 1, 11);
  setB(bx + 2, 6, 9); // Сундук в башне

  // 4. Подземная шахта (y = 13)
  for (var mx = 8; mx < 26; mx++) {
    setB(mx, 13, 0);
    setB(mx, 12, 0);
    if (mx % 5 === 0) {
      setB(mx, 13, 5);
      setB(mx, 12, 5);
      setB(mx, 11, 8);
    }
  }
  setB(18, 13, 9); // Сундук в шахте

  px = 6;
  py = 6;
  if (typeof Duktape !== "undefined") Duktape.gc();
}

function saveGame() {
  if (!S) return;
  try {
    var data = px + "|" + py + "|" + hp + "|" + swordLv + "|" + score + "|" + inv.join(",");
    if (S.remove) try { S.remove(SAVE_FILE); } catch (e0) {}
    S.write(SAVE_FILE, data);
  } catch (e) {}
}

function loadGame() {
  genWorld();
  if (!S) return;
  try {
    var raw = S.read(SAVE_FILE);
    if (raw && raw.indexOf("|") !== -1) {
      var p = raw.split("|");
      px = parseInt(p[0], 10) || 6;
      py = parseInt(p[1], 10) || 6;
      hp = parseInt(p[2], 10) || 10;
      swordLv = parseInt(p[3], 10) || 1;
      score = parseInt(p[4], 10) || 0;
      var iv = p[5].split(",");
      for (var i = 0; i < 5; i++) inv[i] = parseInt(iv[i], 10) || 0;
      setB(px, py, 0);
    }
  } catch (e) {}
}

function isSolid(x, y) {
  var b = getB(x, y);
  return (b === 1 || b === 2 || b === 3 || b === 4 || b === 8 || b === 11);
}
function spawnZombies() {
  zombies = new Array();
  if (!isNight) return;
  for (var i = 0; i < 3; i++) {
    var zx = (px + 8 + i * 7) % (MW - 2) + 1;
    zombies.push({ x: zx, y: 6, hp: 3 });
  }
}

function drawBlock(b, sx, sy, skyCol) {
  if (b === 0) {
    D.drawFillRect(sx, sy, BS, BS, skyCol);
  } else if (b === 1) {
    D.drawFillRect(sx, sy, BS, 4, GRASS);
    D.drawFillRect(sx, sy + 4, BS, BS - 4, DIRT);
  } else if (b === 2) {
    D.drawFillRect(sx, sy, BS, BS, DIRT);
  } else if (b === 3) {
    D.drawFillRect(sx, sy, BS, BS, STONE);
    D.drawRect(sx, sy, BS, BS, BLK);
  } else if (b === 4) {
    D.drawFillRect(sx, sy, BS, BS, STONE);
    D.drawFillRect(sx + 3, sy + 3, 6, 6, GOLD);
  } else if (b === 5) {
    D.drawFillRect(sx, sy, BS, BS, skyCol);
    D.drawFillRect(sx + 3, sy, 6, BS, WOOD);
  } else if (b === 6) {
    D.drawFillRect(sx, sy, BS, BS, LEAF);
  } else if (b === 7) {
    D.drawFillRect(sx, sy, BS, BS, LAVA);
  } else if (b === 8) {
    D.drawFillRect(sx, sy, BS, BS, WOOD);
    D.drawRect(sx, sy, BS, BS, DIRT);
  } else if (b === 9) {
    D.drawFillRect(sx, sy, BS, BS, skyCol);
    D.drawFillRect(sx + 1, sy + 3, 10, 9, DIRT);
    D.drawRect(sx + 1, sy + 3, 10, 9, GOLD);
    D.drawFillRect(sx + 5, sy + 6, 2, 3, GOLD);
  } else if (b === 10) {
    D.drawFillRect(sx, sy, BS, BS, skyCol);
    D.drawFillRect(sx + 5, sy + 4, 2, 8, WOOD);
    D.drawFillRect(sx + 4, sy + 2, 4, 3, GOLD);
  } else if (b === 11) {
    D.drawFillRect(sx, sy, BS, BS, STONE);
    D.drawRect(sx, sy, BS, BS, WHT);
  }
}

function render() {
  var skyCol = isNight ? SKY_N : SKY_D;
  var camX = Math.max(0, Math.min(MW - 20, px - 10));
  var camY = Math.max(0, Math.min(MH - 10, py - 5));

  for (var vy = 0; vy < 10; vy++) {
    for (var vx = 0; vx < 20; vx++) {
      drawBlock(getB(camX + vx, camY + vy), vx * BS, 15 + vy * BS, skyCol);
    }
  }

  for (var i = 0; i < zombies.length; i++) {
    var z = zombies[i];
    if (z.hp <= 0) continue;
    var zx = (z.x - camX) * BS;
    var zy = 15 + (z.y - camY) * BS;
    if (zx >= 0 && zx < 240 && zy >= 15 && zy < 135) {
      D.drawFillRect(zx + 2, zy + 1, 8, 11, GRASS);
      D.drawFillRect(zx + 3, zy + 3, 2, 2, RED);
      D.drawFillRect(zx + 7, zy + 3, 2, 2, RED);
    }
  }

  var spx = (px - camX) * BS;
  var spy = 15 + (py - camY) * BS;
  D.drawFillRect(spx + 2, spy + 1, 8, 11, CYN);
  D.drawFillRect(spx + (face > 0 ? 7 : 3), spy + 3, 2, 2, WHT);
  D.drawFillRect(spx + (face > 0 ? 10 : 0), spy + 5, 2, 5, (swordLv > 1) ? GOLD : WHT);

  D.drawFillRect(0, 0, 240, 15, BLK);
  D.setTextSize(1);
  D.setTextColor(RED);
  D.drawString("HP:" + hp, 3, 4);
  D.setTextColor(GOLD);
  D.drawString("G:" + inv[3] + " W:" + inv[2], 46, 4);
  D.setTextColor(isNight ? CYN : GRASS);
  D.drawString(modeNames[mode], 122, 4);
  D.setTextColor(WHT);
  D.drawString("SC:" + score, 184, 4);
}

function openCraftMenu() {
  var sel = 0;
  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, GOLD);
    D.setTextSize(1);
    D.setTextColor(GOLD);
    D.drawString("CRAFT (D:" + inv[0] + " S:" + inv[1] + " W:" + inv[2] + " G:" + inv[3] + ")", 12, 12);

    var opts = new Array(
      "1. MODE: " + modeNames[mode],
      "2. GOLD SWORD (5 Gold) [Lv." + swordLv + "]",
      "3. HEAL +5 HP (3 Wood + 2 Dirt)",
      "4. SAVE & CONTINUE",
      "5. SAVE & EXIT TO OS"
    );

    for (var i = 0; i < 5; i++) {
      var y = 28 + i * 18;
      if (i === sel) {
        D.drawFillRect(12, y, 216, 15, GOLD);
        D.setTextColor(BLK);
      } else {
        D.setTextColor(WHT);
      }
      D.drawString(opts[i], 16, y + 4);
    }

    while (K.getSelPress() || K.getNextPress() || K.getPrevPress()) delay(20);
    while (true) {
      if (K.getNextPress()) { sel = (sel + 1) % 5; beep(350, 20); break; }
      if (K.getPrevPress()) { sel = (sel + 4) % 5; beep(350, 20); break; }
      if (K.getSelPress()) {
        if (sel === 0) { mode = (mode + 1) % 4; beep(500, 30); break; }
        if (sel === 1 && inv[3] >= 5) { inv[3] -= 5; swordLv++; beep(750, 60); break; }
        if (sel === 2 && inv[2] >= 3 && inv[0] >= 2) { inv[2] -= 3; inv[0] -= 2; hp = Math.min(maxHp, hp + 5); beep(650, 60); break; }
        if (sel === 3) { saveGame(); beep(600, 40); return false; }
        if (sel === 4) { saveGame(); beep(300, 50); return true; }
        beep(150, 60);
        break;
      }
      delay(25);
    }
  }
}

function doAction() {
  var tx = px + face;
  var ty = py;
  for (var i = 0; i < zombies.length; i++) {
    var z = zombies[i];
    if (z.hp > 0 && Math.abs(z.x - px) <= 1 && Math.abs(z.y - py) <= 1) {
      z.hp -= swordLv;
      z.x += face * 2;
      beep(240, 40);
      if (z.hp <= 0) { score += 50; inv[3]++; beep(680, 60); }
      return;
    }
  }

  if (mode === 0) {
    if (tx >= 0 && tx < MW && getB(tx, ty) === 0 && ty + 1 < MH && getB(tx, ty + 1) !== 0) ty++;
    if (tx >= 0 && tx < MW && ty >= 0 && ty < MH) {
      var b = getB(tx, ty);
      if (b === 9) {
        setB(tx, ty, 0);
        inv[3] += 3;
        inv[2] += 4;
        hp = Math.min(maxHp, hp + 3);
        score += 150;
        beep(880, 80);
      }
      else if (b === 1 || b === 2) { inv[0]++; setB(tx, ty, 0); score += 5; beep(300, 25); }
      else if (b === 3 || b === 11) { inv[1]++; setB(tx, ty, 0); score += 10; beep(420, 30); }
      else if (b === 4) { inv[3]++; setB(tx, ty, 0); score += 30; beep(800, 45); }
      else if (b === 5 || b === 6 || b === 8) { inv[2]++; setB(tx, ty, 0); score += 5; beep(340, 25); }
    }
  } else {
    if (tx >= 0 && tx < MW && getB(tx, ty) === 0) {
      if (mode === 1 && inv[0] > 0) { setB(tx, ty, 2); inv[0]--; beep(450, 25); }
      else if (mode === 2 && inv[1] > 0) { setB(tx, ty, 3); inv[1]--; beep(450, 25); }
      else if (mode === 3 && inv[2] > 0) { setB(tx, ty, 5); inv[2]--; beep(450, 25); }
    }
  }
}

loadGame();
D.fill(BLK);

while (true) {
  if (!isSolid(px, py + 1)) {
    py++;
    if (py >= MH - 1 || getB(px, py) === 7) { hp = 0; }
  }

  if (K.getNextPress()) {
    face = 1;
    if (!isSolid(px + 1, py)) px++;
    else if (!isSolid(px + 1, py - 1) && !isSolid(px, py - 1)) { px++; py--; }
  }
  if (K.getPrevPress()) {
    face = -1;
    if (!isSolid(px - 1, py)) px--;
    else if (!isSolid(px - 1, py - 1) && !isSolid(px, py - 1)) { px--; py--; }
  }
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
  if (timeTick > 220) {
    timeTick = 0;
    isNight = !isNight;
    if (isNight) spawnZombies();
    else zombies = new Array();
  }

  if (isNight && timeTick % 6 === 0) {
    for (var z = 0; z < zombies.length; z++) {
      var zb = zombies[z];
      if (zb.hp <= 0) continue;
      if (!isSolid(zb.x, zb.y + 1)) zb.y++;
      var dirZ = (px > zb.x) ? 1 : -1;
      if (!isSolid(zb.x + dirZ, zb.y)) zb.x += dirZ;
      else if (!isSolid(zb.x + dirZ, zb.y - 1)) { zb.x += dirZ; zb.y--; }

      if (Math.abs(zb.x - px) <= 1 && Math.abs(zb.y - py) <= 1) {
        hp--;
        beep(130, 80);
      }
    }
  }

  if (hp <= 0) {
    D.fill(BLK);
    D.setTextSize(2);
    D.setTextColor(RED);
    D.drawString("YOU DIED!", 65, 45);
    D.setTextSize(1);
    D.setTextColor(GOLD);
    D.drawString("Score: " + score + " | Restarting...", 55, 75);
    beep(120, 300);
    delay(2000);
    hp = 10;
    px = 6;
    py = 6;
    isNight = false;
    zombies = new Array();
  }

  render();
  delay(45);
}
