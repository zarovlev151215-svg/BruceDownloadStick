function now() { return Date.now(); }
var display = require("display");
var keyboard = require("keyboard");

var screenWidth = display.width();
var screenHeight = display.height();
var viewHeight = screenHeight - 16; // Место сверху под HUD

// --- КОНСТАНТЫ И ЦВЕТА ---
var C_BLACK  = display.color(0, 0, 0);
var C_SKY    = display.color(15, 15, 35);
var C_FLOOR  = display.color(35, 25, 20);
var C_HUD_BG = display.color(20, 20, 20);
var C_YELLOW = display.color(255, 220, 0);
var C_RED    = display.color(230, 30, 30);
var C_BLUE   = display.color(40, 120, 255);
var C_GREEN  = display.color(0, 230, 80);
var C_WHITE  = display.color(255, 255, 255);
var C_GUN    = display.color(110, 110, 120);
var C_GUN_D  = display.color(60, 60, 70);

var MAX_ENEMIES = 4;
var ENEMY_TYPES = [
  {color: C_RED,  speed: 0.035, hp: 1},
  {color: C_BLUE, speed: 0.065, hp: 2}
];
var PLAYER_BULLET_SPEED = 0.45;
var MAP_SIZE = 12;
var LEVEL = 1;
var SCORE = 0;
var HEALTH = 5;
var ENEMIES_LEFT = 0;
var FLASH_COLOR = null;
var FLASH_UNTIL = 0;
var GUN_RECOIL = 0;

// --- ГЕНЕРАЦИЯ КАРТЫ ---
function randomMap() {
  var m = [];
  for (var y = 0; y < MAP_SIZE; y++) {
    m[y] = [];
    for (var x = 0; x < MAP_SIZE; x++) {
      if (y == 0 || y == MAP_SIZE - 1 || x == 0 || x == MAP_SIZE - 1) m[y][x] = 1;
      else if ((x % 3 == 0 && y % 2 == 0) || (x % 4 == 1 && y % 3 == 1 && Math.random() > 0.5)) m[y][x] = 1;
      else m[y][x] = (Math.random() > 0.80) ? 1 : 0;
    }
  }
  m[1][1] = 0; m[1][2] = 0; m[2][1] = 0; m[2][2] = 0;
  return m;
}

// --- СОСТОЯНИЕ ИГРЫ ---
var map = randomMap();
var mapWidth = map[0].length;
var mapHeight = map.length;
var posX = 1.5, posY = 1.5;
var dir = 0;
var fov = Math.PI / 3;
var moveSpeed = 0.22;
var rotSpeed = Math.PI / 10;
var playerBullets = [];
var enemies = [];
var needHudRedraw = true;

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function shuffle(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
}

function spawnEnemies(level) {
  enemies = [];
  var emptySpots = [];
  for (var y = 1; y < mapHeight - 1; y++) {
    for (var x = 1; x < mapWidth - 1; x++) {
      if (map[y][x] === 0 && !(Math.abs(x + 0.5 - posX) < 2.5 && Math.abs(y + 0.5 - posY) < 2.5)) {
        emptySpots.push({x: x + 0.5, y: y + 0.5});
      }
    }
  }
  shuffle(emptySpots);
  var n = MAX_ENEMIES + level - 1;
  for (var i = 0; i < emptySpots.length && enemies.length < n; i++) {
    var spot = emptySpots[i];
    var t = ENEMY_TYPES[enemies.length % ENEMY_TYPES.length];
    enemies.push({x: spot.x, y: spot.y, alive: true, color: t.color, speed: t.speed, hp: t.hp});
  }
  ENEMIES_LEFT = enemies.length;
}

function resetGame() {
  map = randomMap();
  mapWidth = map[0].length;
  mapHeight = map.length;
  posX = 1.5; posY = 1.5; dir = 0;
  HEALTH = 5;
  LEVEL = 1;
  SCORE = 0;
  playerBullets = [];
  spawnEnemies(LEVEL);
  needHudRedraw = true;
}

function nextLevel() {
  LEVEL++;
  HEALTH = Math.min(5, HEALTH + 1);
  map = randomMap();
  mapWidth = map[0].length;
  mapHeight = map.length;
  posX = 1.5; posY = 1.5; dir = 0;
  playerBullets = [];
  spawnEnemies(LEVEL);
  needHudRedraw = true;
}

// --- ОТРИСОВКА БЕЗ МЕРЦАНИЯ ---
function drawHUD() {
  display.drawFillRect(0, 0, screenWidth, 15, C_HUD_BG);
  display.setTextSize(1);
  display.setTextColor(C_YELLOW);
  display.drawString("HP:" + HEALTH + " SC:" + SCORE + " LV:" + LEVEL, 4, 4);
  display.setTextColor(C_RED);
  display.drawString("E:" + ENEMIES_LEFT, screenWidth - 36, 4);
  needHudRedraw = false;
}

function drawWeaponAndCrosshair() {
  var cx = Math.floor(screenWidth / 2);
  var cy = 16 + Math.floor(viewHeight / 2);

  // Прицел
  display.drawLine(cx - 4, cy, cx + 4, cy, C_GREEN);
  display.drawLine(cx, cy - 4, cx, cy + 4, C_GREEN);

  // Оружие внизу по центру
  var recoilY = (GUN_RECOIL > 0) ? 5 : 0;
  if (GUN_RECOIL > 0) GUN_RECOIL--;
  var gx = cx - 10;
  var gy = screenHeight - 22 + recoilY;
  display.drawFillRect(gx + 6, gy - 6, 8, 8, C_GUN_D);
  display.drawFillRect(gx, gy, 20, 22 - recoilY, C_GUN);
  if (recoilY > 0) {
    display.drawFillRect(cx - 5, gy - 12, 10, 6, C_YELLOW); // Вспышка выстрела
  }
}
function drawScene() {
  var topOffset = 16;
  var halfView = Math.floor(viewHeight / 2);
  var isFlashing = (FLASH_COLOR !== null && now() < FLASH_UNTIL);

  var wallDistances = [];
  var stepX = 3; // Оптимальная ширина полосы для 60 FPS без лагов

  for (var x = 0; x < screenWidth; x += stepX) {
    var rayAngle = (dir - fov / 2) + (x / screenWidth) * fov;
    var rayX = Math.cos(rayAngle);
    var rayY = Math.sin(rayAngle);
    var distance = 0;
    var hit = false;

    while (!hit && distance < 14) {
      distance += 0.12;
      var testX = Math.floor(posX + rayX * distance);
      var testY = Math.floor(posY + rayY * distance);
      if (testX < 0 || testX >= mapWidth || testY < 0 || testY >= mapHeight) {
        hit = true; distance = 14;
      } else if (map[testY][testX] > 0) {
        hit = true;
      }
    }
    wallDistances.push(distance);

    var wallHeight = Math.floor(viewHeight / (distance + 0.15));
    if (wallHeight > viewHeight) wallHeight = viewHeight;

    var wallTop = topOffset + halfView - Math.floor(wallHeight / 2);
    var wallBottom = wallTop + wallHeight;

    // 1. Рисуем потолок (вместо очистки всего экрана!)
    if (wallTop > topOffset) {
      display.drawFillRect(x, topOffset, stepX, wallTop - topOffset, isFlashing ? FLASH_COLOR : C_SKY);
    }

    // 2. Рисуем стену с затенением от расстояния
    var shade = Math.max(45, Math.min(220, Math.floor(230 - distance * 16)));
    var wallCol = display.color(shade, shade, Math.floor(shade * 0.95));
    display.drawFillRect(x, wallTop, stepX, wallHeight, wallCol);

    // 3. Рисуем пол
    if (wallBottom < screenHeight) {
      display.drawFillRect(x, wallBottom, stepX, screenHeight - wallBottom, isFlashing ? FLASH_COLOR : C_FLOOR);
    }
  }

  // Сортируем врагов от дальних к ближним
  enemies.sort(function(a, b) {
    var da = (a.x - posX) * (a.x - posX) + (a.y - posY) * (a.y - posY);
    var db = (b.x - posX) * (b.x - posX) + (b.y - posY) * (b.y - posY);
    return db - da;
  });

  // Отрисовка врагов
  for (var i = 0; i < enemies.length; i++) {
    if (!enemies[i].alive) continue;
    var dx = enemies[i].x - posX;
    var dy = enemies[i].y - posY;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var angle = normalizeAngle(Math.atan2(dy, dx) - dir);

    if (dist > 0.25 && Math.abs(angle) < fov * 0.6) {
      var sx = Math.floor((0.5 + Math.tan(angle) / Math.tan(fov / 2) / 2) * screenWidth);
      var size = Math.floor(viewHeight * 0.65 / dist);
      if (size > viewHeight - 8) size = viewHeight - 8;
      if (size < 8) size = 8;

      var sy = topOffset + halfView - Math.floor(size / 2);
      var rayIdx = Math.floor(sx / stepX);

      if (rayIdx >= 0 && rayIdx < wallDistances.length && dist < wallDistances[rayIdx]) {
        // Тело монстра
        display.drawFillRect(sx - Math.floor(size / 2), sy, size, size, enemies[i].color);
        // Глаза монстра
        var eyeSize = Math.max(2, Math.floor(size / 5));
        display.drawFillRect(sx - Math.floor(size / 4), sy + Math.floor(size / 4), eyeSize, eyeSize, C_YELLOW);
        display.drawFillRect(sx + Math.floor(size / 8), sy + Math.floor(size / 4), eyeSize, eyeSize, C_YELLOW);
      }
    }
  }

  // Пули игрока
  for (var j = 0; j < playerBullets.length; j++) {
    if (!playerBullets[j].alive) continue;
    var bdx = playerBullets[j].x - posX;
    var bdy = playerBullets[j].y - posY;
    var bdist = Math.sqrt(bdx * bdx + bdy * bdy);
    var bangle = normalizeAngle(Math.atan2(bdy, bdx) - dir);
    if (bdist > 0.2 && Math.abs(bangle) < fov / 2) {
      var bsx = Math.floor((0.5 + Math.tan(bangle) / Math.tan(fov / 2) / 2) * screenWidth);
      var bsy = topOffset + halfView;
      var brayIdx = Math.floor(bsx / stepX);
      if (brayIdx >= 0 && brayIdx < wallDistances.length && bdist < wallDistances[brayIdx]) {
        display.drawFillRect(bsx - 2, bsy - 2, 5, 5, C_YELLOW);
      }
    }
  }

  // Мини-карта в правом верхнем углу под HUD
  var mm = 3;
  var mmX = screenWidth - mapWidth * mm - 3;
  var mmY = 18;
  for (var my = 0; my < mapHeight; my++) {
    for (var mx = 0; mx < mapWidth; mx++) {
      display.drawFillRect(mmX + mx * mm, mmY + my * mm, mm, mm, map[my][mx] == 1 ? C_GUN : C_BLACK);
    }
  }
  display.drawFillRect(mmX + Math.floor(posX * mm) - 1, mmY + Math.floor(posY * mm) - 1, 3, 3, C_GREEN);
  for (var k = 0; k < enemies.length; k++) {
    if (enemies[k].alive) {
      display.drawFillRect(mmX + Math.floor(enemies[k].x * mm) - 1, mmY + Math.floor(enemies[k].y * mm) - 1, 2, 2, enemies[k].color);
    }
  }

  drawWeaponAndCrosshair();
  if (needHudRedraw) drawHUD();
}

function canMove(nx, ny) {
  var pad = 0.2;
  return map[Math.floor(ny - pad)][Math.floor(nx - pad)] == 0 &&
         map[Math.floor(ny + pad)][Math.floor(nx + pad)] == 0 &&
         map[Math.floor(ny - pad)][Math.floor(nx + pad)] == 0 &&
         map[Math.floor(ny + pad)][Math.floor(nx - pad)] == 0;
}

function fire() {
  GUN_RECOIL = 2;
  playerBullets.push({
    x: posX, y: posY,
    dx: Math.cos(dir), dy: Math.sin(dir),
    alive: true, created: now()
  });
}

function updateBullets() {
  var t = now();
  for (var i = 0; i < playerBullets.length; i++) {
    var b = playerBullets[i];
    if (!b.alive) continue;
    if (t - b.created > 2000) { b.alive = false; continue; }
    b.x += b.dx * PLAYER_BULLET_SPEED;
    b.y += b.dy * PLAYER_BULLET_SPEED;

    var mx = Math.floor(b.x), my = Math.floor(b.y);
    if (mx < 0 || mx >= mapWidth || my < 0 || my >= mapHeight || map[my][mx] > 0) {
      b.alive = false;
      continue;
    }

    for (var j = 0; j < enemies.length; j++) {
      var e = enemies[j];
      if (!e.alive) continue;
      if (Math.abs(b.x - e.x) < 0.45 && Math.abs(b.y - e.y) < 0.45) {
        b.alive = false;
        e.hp--;
        FLASH_COLOR = C_WHITE; FLASH_UNTIL = now() + 60;
        if (e.hp <= 0) {
          e.alive = false;
          SCORE += 100;
          ENEMIES_LEFT--;
          needHudRedraw = true;
        }
        break;
      }
    }
  }
}

function updateEnemies() {
  for (var i = 0; i < enemies.length; i++) {
    var e = enemies[i];
    if (!e.alive) continue;
    var dx = posX - e.x;
    var dy = posY - e.y;
    var dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.55) {
      HEALTH--;
      e.alive = false;
      ENEMIES_LEFT--;
      needHudRedraw = true;
      FLASH_COLOR = C_RED; FLASH_UNTIL = now() + 180;
      if (HEALTH <= 0) return false;
    } else if (dist < 7) {
      var vx = (dx / dist) * e.speed;
      var vy = (dy / dist) * e.speed;
      if (canMove(e.x + vx, e.y)) e.x += vx;
      if (canMove(e.x, e.y + vy)) e.y += vy;
    }
  }
  return true;
}

function showScreen(title, sub1, sub2, color) {
  display.fill(C_BLACK);
  display.setTextColor(color);
  display.setTextSize(2);
  display.drawString(title, 18, 25);
  display.setTextSize(1);
  display.setTextColor(C_WHITE);
  display.drawString(sub1, 18, 65);
  display.setTextColor(C_YELLOW);
  display.drawString(sub2, 18, 85);
}

function mainLoop() {
  var lastPrevTime = 0;
  drawHUD();
  while (true) {
    // OK / Главная кнопка = Огонь
    if (keyboard.getSelPress()) {
      fire();
    }
    // Next / Нижняя кнопка = Идти вперёд
    if (keyboard.getNextPress()) {
      var nx = posX + Math.cos(dir) * moveSpeed;
      var ny = posY + Math.sin(dir) * moveSpeed;
      if (canMove(nx, ny)) { posX = nx; posY = ny; }
    }
    // Prev / Боковая кнопка: 1 нажатие = вправо, двойное быстрое = влево
    if (keyboard.getPrevPress()) {
      var t = now();
      if (t - lastPrevTime < 320) {
        dir = normalizeAngle(dir - rotSpeed * 2.2); // Компенсируем первый поворот и крутим влево
      } else {
        dir = normalizeAngle(dir + rotSpeed);
      }
      lastPrevTime = t;
    }

    updateBullets();
    if (!updateEnemies()) {
      showScreen("GAME OVER", "Score: " + SCORE, "Press OK to restart", C_RED);
      delay(800);
      while (!keyboard.getSelPress()) delay(30);
      return;
    }

    if (ENEMIES_LEFT <= 0) {
      showScreen("LEVEL CLEAR!", "Next Level: " + (LEVEL + 1), "Get Ready...", C_GREEN);
      delay(1200);
      nextLevel();
      drawHUD();
    }

    drawScene();
    delay(15);
  }
}

while (true) {
  showScreen("DOOM 3D", "OK:Fire  Next:Go", "Prev:Right (2x:Left)", C_GREEN);
  while (!keyboard.getSelPress()) delay(30);
  delay(200);
  resetGame();
  mainLoop();
}
