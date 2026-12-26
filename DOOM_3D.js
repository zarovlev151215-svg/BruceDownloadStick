function now() { return Date.now(); }
var display = require("display");
var keyboard = require("keyboard");

var screenWidth = display.width();
var screenHeight = display.height();

// --- GAME CONSTANTS ---
var MAX_ENEMIES = 4;
var ENEMY_TYPES = [
  {color: display.color(255,0,0), speed: 0.03}, // Red, slow
  {color: display.color(0,0,255), speed: 0.06}  // Blue, fast
];
var PLAYER_BULLET_SPEED = 0.3;
var MAP_SIZE = 12;
var LEVEL = 1;
var SCORE = 0;
var HEALTH = 3;
var ENEMIES_LEFT = 0;
var EFFECT = null;
var EFFECT_TIME = 0;

// --- RANDOM MAP GENERATION ---
function randomMap() {
  var m = [];
  for (var y=0; y<MAP_SIZE; y++) {
    m[y] = [];
    for (var x=0; x<MAP_SIZE; x++) {
      if (y==0||y==MAP_SIZE-1||x==0||x==MAP_SIZE-1) m[y][x]=1;
      else if ((x%3==0 && y%2==0) || (x%4==1 && y%3==1 && Math.random()>0.5)) m[y][x]=1;
      else m[y][x] = (Math.random()>0.78)?1:0;
    }
  }
  m[1][1]=0; m[1][2]=0; m[2][1]=0;
  m[MAP_SIZE-2][MAP_SIZE-2]=0; m[MAP_SIZE-3][MAP_SIZE-2]=0; m[MAP_SIZE-2][MAP_SIZE-3]=0;
  return m;
}

// --- GAME STATE ---
var map = randomMap();
var mapWidth = map[0].length;
var mapHeight = map.length;
var posX = 1.5, posY = 1.5;
var dir = 0;
var fov = Math.PI/3;
var moveSpeed = 0.25;
var rotSpeed = Math.PI/12;
var playerBullets = [];
var enemyBullets = [];
var enemies = [];

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function shuffle(a){
  for(var i=a.length-1;i>0;i--){
    var j=Math.floor(Math.random()*(i+1));
    var t=a[i];a[i]=a[j];a[j]=t;
  }
}

function spawnEnemies(level) {
  enemies = [];
  var emptySpots = [];
  for (var y=1; y<mapHeight-1; y++) {
    for (var x=1; x<mapWidth-1; x++) {
      if (map[y][x]===0 && !(Math.abs(x+0.5-posX)<2 && Math.abs(y+0.5-posY)<2)) {
        emptySpots.push({x:x+0.5, y:y+0.5});
      }
    }
  }
  shuffle(emptySpots);
  var n = MAX_ENEMIES+level-1;
  var minDist = 2;
  for (var i=0; i<emptySpots.length && enemies.length<n; i++) {
    var spot = emptySpots[i];
    var tooClose = false;
    for (var j=0; j<enemies.length; j++) {
      var dx = enemies[j].x - spot.x;
      var dy = enemies[j].y - spot.y;
      if (Math.sqrt(dx*dx+dy*dy) < minDist) { tooClose = true; break; }
    }
    if (!tooClose) {
      var t = ENEMY_TYPES[enemies.length%ENEMY_TYPES.length];
      enemies.push({x:spot.x, y:spot.y, alive:true, color:t.color, speed:t.speed});
    }
  }
  ENEMIES_LEFT = enemies.length;
}

function resetGame() {
  map = randomMap();
  mapWidth = map[0].length;
  mapHeight = map.length;
  posX = 1.5; posY = 1.5; dir = 0;
  HEALTH = 3;
  LEVEL = 1;
  SCORE = 0;
  playerBullets = [];
  enemyBullets = [];
  spawnEnemies(LEVEL);
}

function nextLevel() {
  LEVEL++;
  map = randomMap();
  mapWidth = map[0].length;
  mapHeight = map.length;
  posX = 1.5; posY = 1.5; dir = 0;
  playerBullets = [];
  enemyBullets = [];
  spawnEnemies(LEVEL);
}

var menuOptions = ["FIRE", "GO", "LEFT", "RIGHT", "ESC"];
var menuSelected = 0;

function drawMenu() {
    var btnY = screenHeight-18;
    var btnW = Math.floor((screenWidth-20)/menuOptions.length);
    var btnH = 16;
    for (var i=0; i<menuOptions.length; i++) {
        var x = 10 + i*btnW;
        var renk = (i==menuSelected) ? display.color(255,255,0) : display.color(40,40,80);
        display.drawFillRect(x, btnY, btnW-4, btnH, renk);
        display.setTextColor((i==menuSelected) ? display.color(0,0,0) : display.color(255,255,255));
        display.drawString(menuOptions[i], x+4, btnY+3);
    }
}

function drawScene() {
    if (EFFECT && now()-EFFECT_TIME<150) {
      display.fill(EFFECT);
    } else {
      display.fill(display.color(0,0,0));
    }

    var wallDistances = [];
    for (var x = 0; x < screenWidth; x+=2) {
        var rayAngle = (dir - fov/2) + (x / screenWidth) * fov;
        var rayX = Math.cos(rayAngle);
        var rayY = Math.sin(rayAngle);
        var distance = 0;
        var hit = 0;
        var testX, testY;
        while (!hit && distance < 16) {
            distance += 0.08;
            testX = Math.floor(posX + rayX * distance);
            testY = Math.floor(posY + rayY * distance);
            if (testX < 0 || testX >= mapWidth || testY < 0 || testY >= mapHeight) {
                hit = 1; distance = 16;
            } else if (map[testY][testX] > 0) {
                hit = 1;
            }
        }
        wallDistances.push(distance);
        var wallHeight = Math.floor(screenHeight / (distance+0.1));
        var startY = Math.floor((screenHeight - wallHeight) / 2);
        var endY = startY + wallHeight;
        var col = display.color(80,80,80);
        if (distance < 2) col = display.color(200,200,200);
        else if (distance < 4) col = display.color(150,150,150);
        else if (distance < 8) col = display.color(100,100,100);
        display.drawLine(x, startY, x, endY, col);
    }
    // Enemies
    for (var i=0; i<enemies.length; i++) {
      if (!enemies[i].alive) continue;
      var dx = enemies[i].x - posX;
      var dy = enemies[i].y - posY;
      var dist = Math.sqrt(dx*dx+dy*dy);
      var angle = normalizeAngle(Math.atan2(dy, dx) - dir);
      if (dist > 0.2 && Math.abs(angle) < fov/2) {
        var sx = Math.floor((0.5 + Math.tan(angle)/Math.tan(fov/2)/2) * screenWidth);
        var size = Math.floor(50/dist);
        if (size > 40) size = 40;
        if (size < 8) size = 8;
        var sy = Math.floor(screenHeight/2 - size/2);
        var rayIdx = Math.floor(sx/2);
        if (rayIdx >= 0 && rayIdx < wallDistances.length && dist < wallDistances[rayIdx]) {
          display.drawFillRect(sx-size/2, sy, size, size, enemies[i].color);
        }
      }
    }

    // Player bullets
    for (var j=0; j<playerBullets.length; j++) {
      if (!playerBullets[j].alive) continue;
      var dx = playerBullets[j].x - posX;
      var dy = playerBullets[j].y - posY;
      var dist = Math.sqrt(dx*dx+dy*dy);
      var angle = normalizeAngle(Math.atan2(dy, dx) - dir);
      if (dist > 0.2 && Math.abs(angle) < fov/2) {
        var sx = Math.floor((0.5 + Math.tan(angle)/Math.tan(fov/2)/2) * screenWidth);
        var size = 6;
        var sy = Math.floor(screenHeight/2 - size/2);
        var rayIdx = Math.floor(sx/2);
        if (rayIdx >= 0 && rayIdx < wallDistances.length && dist < wallDistances[rayIdx]) {
          display.drawFillRect(sx-size/2, sy, size, size, display.color(255,255,0));
        }
      }
    }

    // Minimap
    var mm = 4;
    var mmW = mapWidth*mm;
    var mmX = screenWidth-mmW-4;
    var mmY = 22;
    for (var my=0; my<mapHeight; my++) {
      for (var mx=0; mx<mapWidth; mx++) {
        var renk = map[my][mx]==1 ? display.color(100,100,100) : display.color(30,30,30);
        display.drawFillRect(mmX+mx*mm, mmY+my*mm, mm, mm, renk);
      }
    }

    // Player on minimap
    var px = mmX+posX*mm;
    var py = mmY+posY*mm;
    var ax = px + Math.cos(dir)*5;
    var ay = py + Math.sin(dir)*5;
    display.drawFillRect(px-1, py-1, 3, 3, display.color(0,255,0));
    display.drawLine(px, py, ax, ay, display.color(0,255,0));

    // Enemies on minimap
    for (var i=0; i<enemies.length; i++) {
      if (enemies[i].alive) display.drawFillRect(mmX+enemies[i].x*mm-2, mmY+enemies[i].y*mm-2, 4, 4, enemies[i].color);
    }

    // HUD
    display.setTextColor(display.color(255,255,0));
    display.setTextSize(1);
    display.drawString("HP:"+HEALTH+" SC:"+SCORE+" LV:"+LEVEL, 5, 2);
    display.setTextColor(display.color(0,255,255));
    display.drawString("ENEMIES: "+ENEMIES_LEFT, 5, 13);
    drawMenu();
}

function canMove(nx, ny) {
    var mx = Math.floor(nx);
    var my = Math.floor(ny);
    if (mx < 0 || mx >= mapWidth || my < 0 || my >= mapHeight) return false;
    return map[my][mx] == 0;
}

function fire() {
  playerBullets.push({
    x: posX,
    y: posY,
    dx: Math.cos(dir),
    dy: Math.sin(dir),
    alive: true,
    created: now()
  });
}

function updateBullets() {
  var t = now();
  var active = false;
  for (var i=0; i<playerBullets.length; i++) {
    if (!playerBullets[i].alive) continue;
    active = true;
    if (t - playerBullets[i].created > 3000) { playerBullets[i].alive = false; continue; }
    playerBullets[i].x += playerBullets[i].dx*PLAYER_BULLET_SPEED;
    playerBullets[i].y += playerBullets[i].dy*PLAYER_BULLET_SPEED;
    if (!canMove(playerBullets[i].x, playerBullets[i].y)) {
      playerBullets[i].alive = false;
      EFFECT = display.color(255,255,255); EFFECT_TIME = now();
      continue;
    }
    for (var j=0; j<enemies.length; j++) {
      if (!enemies[j].alive) continue;
      var dx = playerBullets[i].x - enemies[j].x;
      var dy = playerBullets[i].y - enemies[j].y;
      if (Math.abs(dx)<0.4 && Math.abs(dy)<0.4) {
        enemies[j].alive = false;
        playerBullets[i].alive = false;
        SCORE += 100;
        ENEMIES_LEFT--;
        EFFECT = display.color(255,0,0); EFFECT_TIME = now();
        break;
      }
    }
  }
  return active;
}

function updateEnemies() {
  var moved = false;
  for (var i=0; i<enemies.length; i++) {
    if (!enemies[i].alive) continue;
    var dx = posX - enemies[i].x;
    var dy = posY - enemies[i].y;
    var dist = Math.sqrt(dx*dx+dy*dy);
    if (dist < 0.5) {
      HEALTH--;
      enemies[i].alive = false;
      ENEMIES_LEFT--;
      EFFECT = display.color(255,0,0); EFFECT_TIME = now();
      moved = true;
      if (HEALTH <= 0) { gameOver(); return true; }
    } else if (dist < 6) {
      var step = enemies[i].speed;
      var ex = enemies[i].x + (dx>0 ? step : -step);
      var ey = enemies[i].y + (dy>0 ? step : -step);
      if (canMove(ex, enemies[i].y)) { enemies[i].x = ex; moved = true; }
      if (canMove(enemies[i].x, ey)) { enemies[i].y = ey; moved = true; }
    }
  }
  return moved;
}

function gameOver() {
  display.fill(display.color(0,0,0));
  display.setTextColor(display.color(255,0,0));
  display.setTextSize(2);
  display.drawString("Game Over!", 30, screenHeight/2-10);
  display.setTextSize(1);
  display.setTextColor(display.color(255,255,0));
  display.drawString("Score: "+SCORE, 40, screenHeight/2+20);
  delay(3000);
  resetGame();
}

function mainMenu() {
  display.fill(display.color(0,0,0));
  display.setTextColor(display.color(0,255,0));
  display.setTextSize(2);
  display.drawString("DOOM MINI 3D", 20, 30);
  display.setTextSize(1);
  display.setTextColor(display.color(255,255,0));
  display.drawString("Press OK/A to Start", 30, 70);
  display.setTextColor(display.color(200,200,200));
  display.drawString("Use menu below to play", 20, 100);
  while (true) {
    if (keyboard.getSelPress()) { delay(200); break; }
    delay(20);
  }
}

function mainLoop() {
  while (true) {
    var action = null;
    if (keyboard.getNextPress()) { menuSelected = (menuSelected + 1) % menuOptions.length; delay(60); }
    if (keyboard.getPrevPress()) { menuSelected = (menuSelected - 1 + menuOptions.length) % menuOptions.length; delay(60); }
    if (keyboard.getSelPress()) { action = menuOptions[menuSelected]; delay(40); }

    if (action == "FIRE") { fire(); }
    else if (action == "GO") {
      var nx = posX + Math.cos(dir) * moveSpeed;
      var ny = posY + Math.sin(dir) * moveSpeed;
      if (canMove(nx, ny)) { posX = nx; posY = ny; }
    } else if (action == "LEFT") {
      dir = normalizeAngle(dir - rotSpeed);
    } else if (action == "RIGHT") {
      dir = normalizeAngle(dir + rotSpeed);
    } else if (action == "ESC") {
      display.fill(display.color(0,0,0));
      display.setTextColor(display.color(255,0,0));
      display.setTextSize(2);
      display.drawString("Byee!", 30, screenHeight/2-10);
      delay(1500);
      return;
    }

    updateBullets();
    updateEnemies();
    if (ENEMIES_LEFT<=0) { nextLevel(); }
    drawScene();
    delay(30);
  }
}

function game() {
  while (true) {
    mainMenu();
    resetGame();
    drawScene();
    var result = mainLoop();
    if (result === undefined) break;
  }
}

game();
