var D = require("display");
var K = require("keyboard");
var A = require("audio");
var S = require("storage");

var BLK = D.color(0, 0, 0);
var WHT = D.color(255, 255, 255);
var ROAD = D.color(45, 48, 56);
var BLDG = D.color(22, 26, 42);
var BLDG_R = D.color(50, 65, 110);
var PARK = D.color(25, 130, 50);
var GLD = D.color(255, 210, 0);
var GRN = D.color(35, 225, 75);
var RED = D.color(235, 35, 35);
var CYN = D.color(0, 215, 255);

var SAVE_FILE = "/taxi_save.txt";
var MW = 24;
var MH = 24;
var TS = 16;

// 0: дорога, 1: здание, 2: парк, 3: заправка (GAS)
var city = new Array(MW * MH);
var tx = 3, ty = 7;
var dir = 1;
var cash = 30;
var trips = 0;
var fuel = 100;
var carLv = 1;
var carNames = new Array("OLD LADA", "YELLOW CAB", "TURBO SPORT", "CYBER TAXI");
var carCols = new Array(WHT, GLD, RED, CYN);

var jobState = 0;
var jx = 10, jy = 3;
var timer = 60;
var tick = 0;

var traffic = new Array();

function getC(x, y) {
  if (x < 0 || x >= MW || y < 0 || y >= MH) return 1;
  return city[y * MW + x];
}

function setC(x, y, v) {
  if (x >= 0 && x < MW && y >= 0 && y < MH) city[y * MW + x] = v;
}

function beep(f, d) {
  try { A.tone(f, d); } catch (e) {}
}

function buildCity() {
  for (var y = 0; y < MH; y++) {
    for (var x = 0; x < MW; x++) {
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) {
        setC(x, y, 1);
      } else if (x % 4 === 3 || y % 4 === 3) {
        setC(x, y, 0);
      } else {
        setC(x, y, ((x + y) % 5 === 0) ? 2 : 1);
      }
    }
  }
  // 4 заправки по всему городу
  setC(3, 3, 3);
  setC(15, 7, 3);
  setC(7, 15, 3);
  setC(19, 19, 3);

  traffic = new Array(
    { x: 7, y: 5, d: 2, c: CYN },
    { x: 11, y: 15, d: 0, c: RED },
    { x: 14, y: 7, d: 1, c: WHT },
    { x: 5, y: 19, d: 3, c: GRN }
  );

  if (typeof Duktape !== "undefined") Duktape.gc();
}

function newJob() {
  while (true) {
    var rx = 1 + Math.floor(Math.random() * (MW - 2));
    var ry = 1 + Math.floor(Math.random() * (MH - 2));
    if (getC(rx, ry) === 0 && (Math.abs(rx - tx) + Math.abs(ry - ty) > 6)) {
      jx = rx;
      jy = ry;
      break;
    }
  }
  timer = Math.max(25, 55 - trips * 2 + carLv * 4);
}

function saveTaxi() {
  if (!S) return;
  try {
    var s = cash + "|" + trips + "|" + carLv + "|" + Math.floor(fuel);
    if (S.remove) try { S.remove(SAVE_FILE); } catch (e0) {}
    S.write(SAVE_FILE, s);
  } catch (e) {}
}

function loadTaxi() {
  buildCity();
  if (S) {
    try {
      var raw = S.read(SAVE_FILE);
      if (raw && raw.indexOf("|") !== -1) {
        var p = raw.split("|");
        cash = parseInt(p[0], 10);
        if (isNaN(cash)) cash = 30;
        trips = parseInt(p[1], 10) || 0;
        carLv = parseInt(p[2], 10) || 1;
        fuel = parseInt(p[3], 10);
        if (isNaN(fuel) || fuel < 15) fuel = 100;
      }
    } catch (e) {}
  }
  tx = 3;
  ty = 7;
  newJob();
}
function getNavArrow() {
  var dx = jx - tx;
  var dy = jy - ty;
  if (Math.abs(dx) > Math.abs(dy)) return (dx > 0) ? ">" : "<";
  return (dy > 0) ? "v" : "^";
}

function render() {
  var camX = Math.max(0, Math.min(MW - 15, tx - 7));
  var camY = Math.max(0, Math.min(MH - 8, ty - 4));

  for (var vy = 0; vy < 8; vy++) {
    for (var vx = 0; vx < 15; vx++) {
      var wx = camX + vx;
      var wy = camY + vy;
      var sx = vx * TS;
      var sy = 15 + vy * 15;
      var t = getC(wx, wy);

      if (t === 0) {
        D.drawFillRect(sx, sy, TS, 15, ROAD);
        if ((wx + wy) % 2 === 0) D.drawFillRect(sx + 7, sy + 7, 2, 2, WHT);
      } else if (t === 1) {
        D.drawFillRect(sx, sy, TS, 15, BLDG);
        D.drawRect(sx + 1, sy + 1, TS - 2, 13, BLDG_R);
      } else if (t === 2) {
        D.drawFillRect(sx, sy, TS, 15, PARK);
      } else if (t === 3) {
        D.drawFillRect(sx, sy, TS, 15, CYN);
        D.drawRect(sx + 1, sy + 1, TS - 2, 13, BLK);
        D.setTextSize(1);
        D.setTextColor(BLK);
        D.drawString("F", sx + 5, sy + 4);
      }

      if (wx === jx && wy === jy) {
        var mCol = (jobState === 0) ? GRN : GLD;
        D.drawFillRect(sx + 2, sy + 2, TS - 4, 11, mCol);
        D.setTextSize(1);
        D.setTextColor(BLK);
        D.drawString(jobState === 0 ? "P" : "$", sx + 5, sy + 4);
      }
    }
  }

  for (var i = 0; i < traffic.length; i++) {
    var tr = traffic[i];
    var trx = (tr.x - camX) * TS;
    var tryY = 15 + (tr.y - camY) * 15;
    if (trx >= 0 && trx < 240 && tryY >= 15 && tryY < 135) {
      D.drawFillRect(trx + 3, tryY + 3, 10, 9, tr.c);
    }
  }

  var px = (tx - camX) * TS;
  var py = 15 + (ty - camY) * 15;
  var cCol = carCols[Math.min(3, carLv - 1)];
  D.drawFillRect(px + 2, py + 2, 12, 11, cCol);
  D.drawFillRect(px + 5, py + 5, 6, 5, BLK);
  if (dir === 0) D.drawFillRect(px + 3, py + 1, 10, 2, WHT);
  if (dir === 2) D.drawFillRect(px + 3, py + 12, 10, 2, RED);
  if (dir === 1) D.drawFillRect(px + 13, py + 3, 2, 9, WHT);
  if (dir === 3) D.drawFillRect(px + 1, py + 3, 2, 9, WHT);

  D.drawFillRect(0, 0, 240, 15, BLK);
  D.setTextSize(1);
  D.setTextColor(GLD);
  D.drawString("$" + cash, 3, 4);

  if (fuel <= 0) {
    D.setTextColor(RED);
    D.drawString("NO FUEL! HOLD M5", 52, 4);
  } else {
    D.setTextColor(jobState === 0 ? GRN : GLD);
    D.drawString((jobState === 0 ? "FIND:" : "DROP:") + getNavArrow(), 54, 4);
    D.setTextColor(fuel < 25 ? RED : CYN);
    D.drawString("F:" + Math.floor(fuel) + "%", 116, 4);
  }

  D.setTextColor(timer < 10 ? RED : WHT);
  D.drawString("T:" + timer, 184, 4);
}

function openGarage() {
  var sel = 0;
  var prices = new Array(0, 150, 400, 900);
  while (true) {
    D.fill(BLK);
    D.drawRect(6, 6, 228, 123, GLD);
    D.setTextSize(1);
    D.setTextColor(GLD);
    D.drawString("GARAGE | $" + cash + " | FUEL: " + Math.floor(fuel) + "%", 14, 12);

    var nextCar = (carLv < 4) ? ("BUY " + carNames[carLv] + " ($" + prices[carLv] + ")") : "MAX CAR UNLOCKED!";
    var fuelOpt = (cash >= 20) ? "1. FULL REFUEL ($20)" : "1. EMERGENCY FUEL (+25% FREE)";
    var opts = new Array(
      fuelOpt,
      "2. " + nextCar,
      "3. SAVE & RESUME",
      "4. SAVE & EXIT TO OS"
    );

    for (var i = 0; i < 4; i++) {
      var y = 30 + i * 21;
      if (i === sel) {
        D.drawFillRect(12, y, 216, 17, GLD);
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
        if (sel === 0 && fuel < 100) {
          if (cash >= 20) { cash -= 20; fuel = 100; }
          else { fuel = Math.min(100, fuel + 25); }
          beep(650, 50); break;
        }
        if (sel === 1 && carLv < 4 && cash >= prices[carLv]) {
          cash -= prices[carLv]; carLv++; beep(800, 70); break;
        }
        if (sel === 2) { saveTaxi(); beep(600, 40); return false; }
        if (sel === 3) { saveTaxi(); beep(300, 50); return true; }
        beep(150, 60);
        break;
      }
      delay(25);
    }
  }
}

function stepCar(isNitro) {
  if (fuel <= 0) return;

  var dx = 0, dy = 0;
  if (dir === 0) dy = -1;
  else if (dir === 1) dx = 1;
  else if (dir === 2) dy = 1;
  else if (dir === 3) dx = -1;

  var nx = tx + dx;
  var ny = ty + dy;
  var cell = getC(nx, ny);

  if (cell === 1 || cell === 2) {
    dir = (dir + 2) % 4;
    timer = Math.max(1, timer - 2);
    beep(130, 50);
    return;
  }

  tx = nx;
  ty = ny;
  fuel = Math.max(0, fuel - (isNitro ? 2.2 : 0.6));

  // Заправка на станции F
  if (cell === 3 && fuel < 100) {
    if (cash >= 5) {
      cash -= 5;
      fuel = Math.min(100, fuel + 30);
    } else {
      fuel = Math.min(100, fuel + 15);
    }
    beep(620, 35);
  }

  // Посадка / Высадка
  if (tx === jx && ty === jy) {
    if (jobState === 0) {
      jobState = 1;
      newJob();
      beep(620, 60);
    } else {
      var reward = 45 + timer * 2 + carLv * 15;
      cash += reward;
      trips++;
      jobState = 0;
      newJob();
      saveTaxi();
      beep(880, 90);
    }
  }
}

function updateTraffic() {
  for (var i = 0; i < traffic.length; i++) {
    var tr = traffic[i];
    var dx = (tr.d === 1) ? 1 : (tr.d === 3 ? -1 : 0);
    var dy = (tr.d === 2) ? 1 : (tr.d === 0 ? -1 : 0);
    if (getC(tr.x + dx, tr.y + dy) === 1 || getC(tr.x + dx, tr.y + dy) === 2) {
      tr.d = (tr.d + 1) % 4;
    } else {
      tr.x += dx;
      tr.y += dy;
    }
    if (tr.x === tx && tr.y === ty) {
      cash = Math.max(0, cash - 15);
      timer = Math.max(1, timer - 3);
      beep(110, 90);
    }
  }
}

loadTaxi();
D.fill(BLK);

while (true) {
  if (K.getNextPress()) { dir = (dir + 1) % 4; beep(360, 15); }
  if (K.getPrevPress()) { dir = (dir + 3) % 4; beep(360, 15); }
  if (K.getEscPress()) {
    if (openGarage()) break;
  }
  if (K.getSelPress()) {
    delay(220);
    if (K.getSelPress()) {
      if (openGarage()) break;
    } else if (fuel > 2) {
      stepCar(true);
      beep(520, 25);
    }
  }

  tick++;
  var speedDiv = Math.max(3, 7 - carLv);

  if (tick % speedDiv === 0 && fuel > 0) {
    stepCar(false);
  }
  if (tick % 8 === 0) {
    updateTraffic();
  }
  if (tick % 20 === 0) {
    timer--;
    if (timer <= 0) {
      D.fill(BLK);
      D.setTextSize(2);
      D.setTextColor(RED);
      D.drawString("TIME UP!", 72, 45);
      D.setTextSize(1);
      D.setTextColor(GLD);
      D.drawString("Trips: " + trips + " | Cash: $" + cash, 52, 75);
      beep(120, 300);
      delay(2000);
      jobState = 0;
      newJob();
    }
  }

  render();
  delay(45);
}
