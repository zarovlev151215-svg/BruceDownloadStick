var wifi = require("wifi");
var display = require("display");
var btn = require("keyboard");
var dialog = require("dialog");

var W = display.width();
var H = display.height();
var MAX_COLS = 38;
var SLASH = String.fromCharCode(47);

var C_BG = display.color(12, 16, 28);
var C_HEADER = display.color(0, 110, 200);
var C_WHITE = display.color(255, 255, 255);
var C_GRAY = display.color(170, 180, 195);
var C_YELLOW = display.color(255, 210, 40);
var C_ORANGE = display.color(255, 140, 0);
var C_BLUE = display.color(80, 180, 255);
var C_CLOUD = display.color(210, 220, 235);
var C_DARK = display.color(130, 145, 165);

var items = [
    { name: "Weather: Yekaterinburg", target: "W:Yekaterinburg" },
    { name: "Weather: Moscow", target: "W:Moscow" },
    { name: "Weather: Sochi", target: "W:Sochi" },
    { name: "Weather: Ufa", target: "W:Ufa" },
    { name: "Search City...", target: "SEARCH" },
    { name: "Clock & Date", target: "CLOCK" },
    { name: "Check My IP", target: "IP" },
    { name: "Exit", target: "EXIT" }
];

function drawSun(cx, cy) {
    display.drawFillRect(cx - 10, cy - 10, 20, 20, C_YELLOW);
    display.drawFillRect(cx - 13, cy - 6, 26, 12, C_YELLOW);
    display.drawFillRect(cx - 6, cy - 13, 12, 26, C_YELLOW);
    display.drawRect(cx - 10, cy - 10, 20, 20, C_ORANGE);
    display.drawLine(cx, cy - 22, cx, cy - 16, C_YELLOW);
    display.drawLine(cx, cy + 16, cx, cy + 22, C_YELLOW);
    display.drawLine(cx - 22, cy, cx - 16, cy, C_YELLOW);
    display.drawLine(cx + 16, cy, cx + 22, cy, C_YELLOW);
    display.drawLine(cx - 16, cy - 16, cx - 12, cy - 12, C_YELLOW);
    display.drawLine(cx + 12, cy + 12, cx + 16, cy + 16, C_YELLOW);
    display.drawLine(cx - 16, cy + 16, cx - 12, cy + 12, C_YELLOW);
    display.drawLine(cx + 12, cy - 12, cx + 16, cy - 16, C_YELLOW);
}

function drawCloud(cx, cy, col) {
    display.drawFillRect(cx - 18, cy, 36, 12, col);
    display.drawFillRect(cx - 12, cy - 6, 24, 8, col);
    display.drawFillRect(cx - 6, cy - 10, 14, 6, col);
}

function drawWeatherIcon(desc, x, y) {
    var d = desc.toLowerCase();
    if (d.indexOf("sunny") !== -1 || d.indexOf("clear") !== -1) {
        drawSun(x + 30, y + 32);
    } else if (d.indexOf("partly") !== -1) {
        drawSun(x + 22, y + 24);
        drawCloud(x + 34, y + 36, C_CLOUD);
    } else if (d.indexOf("thunder") !== -1) {
        drawCloud(x + 30, y + 26, C_DARK);
        display.drawLine(x + 28, y + 38, x + 22, y + 48, C_YELLOW);
        display.drawLine(x + 22, y + 48, x + 31, y + 48, C_YELLOW);
        display.drawLine(x + 31, y + 48, x + 25, y + 58, C_YELLOW);
    } else if (d.indexOf("snow") !== -1 || d.indexOf("blizzard") !== -1 || d.indexOf("ice") !== -1) {
        drawCloud(x + 30, y + 26, C_CLOUD);
        display.drawLine(x + 18, y + 44, x + 24, y + 44, C_WHITE);
        display.drawLine(x + 21, y + 41, x + 21, y + 47, C_WHITE);
        display.drawLine(x + 34, y + 48, x + 40, y + 48, C_WHITE);
        display.drawLine(x + 37, y + 45, x + 37, y + 51, C_WHITE);
    } else if (d.indexOf("rain") !== -1 || d.indexOf("drizzle") !== -1 || d.indexOf("shower") !== -1) {
        drawCloud(x + 30, y + 26, C_DARK);
        for (var r = 0; r < 4; r++) {
            var rx = x + 18 + r * 8;
            display.drawLine(rx, y + 40, rx - 3, y + 50, C_BLUE);
        }
    } else if (d.indexOf("fog") !== -1 || d.indexOf("mist") !== -1) {
        drawCloud(x + 30, y + 24, C_GRAY);
        display.drawLine(x + 12, y + 42, x + 48, y + 42, C_GRAY);
        display.drawLine(x + 15, y + 49, x + 45, y + 49, C_GRAY);
    } else {
        drawCloud(x + 30, y + 32, C_CLOUD);
    }
}

function drawFrame(title, footer) {
    display.fill(C_BG);
    display.drawFillRect(0, 0, W, 15, C_HEADER);
    display.setTextSize(1);
    display.setTextColor(C_WHITE);
    display.drawString(title.substring(0, MAX_COLS), 4, 4);

    display.drawFillRect(0, H - 13, W, 13, display.color(25, 30, 45));
    display.setTextColor(C_GRAY);
    display.drawString(footer.substring(0, MAX_COLS), 4, H - 10);
}

function formatField(s) {
    var mapped = s
        .replace(/\u2191/g, "S ")
        .replace(/\u2197/g, "SW ")
        .replace(/\u2192/g, "W ")
        .replace(/\u2198/g, "NW ")
        .replace(/\u2193/g, "N ")
        .replace(/\u2199/g, "NE ")
        .replace(/\u2190/g, "E ")
        .replace(/\u2196/g, "SE ")
        .replace(/\u00b0/g, "");
    var out = "";
    for (var i = 0; i < mapped.length; i++) {
        var c = mapped.charCodeAt(i);
        if (c >= 32 && c <= 126) out += mapped.charAt(i);
    }
    return out.trim();
}

function pad2(n) {
    return (n < 10 ? "0" : "") + n;
}
function makeUrl(domain, path) {
    return "http:" + SLASH + SLASH + domain + SLASH + path;
}

function showWeather(city) {
    var cleanCity = String(city).replace(/[^a-zA-Z0-9+,.-]/g, "");
    if (!cleanCity) return;
    var titleCity = cleanCity.charAt(0).toUpperCase() + cleanCity.slice(1).replace(/\+/g, " ");

    while (true) {
        if (!wifi.connected()) {
            dialog.error("Connect WiFi first!");
            return;
        }

        drawFrame("Weather: " + titleCity, "Loading...");
        display.setTextColor(C_WHITE);
        display.drawString("Fetching weather...", 12, 35);

        var url = makeUrl("wttr.in", cleanCity + "?format=%C|%t|%f|%w|%h|%S|%s&m");
        var res = wifi.httpFetch(url, { method: "GET" });
        if (!res || !res.body) {
            dialog.error("No weather response");
            return;
        }

        var body = res.body.trim();
        if (body.indexOf("Sorry") === 0 || body.indexOf("<") === 0) {
            dialog.error("Server busy, try again");
            return;
        }

        var p = body.split("|");
        if (p.length < 7) {
            dialog.error("Not found: " + cleanCity);
            return;
        }

        var desc = formatField(p[0]);
        var temp = formatField(p[1]);
        var feels = formatField(p[2]);
        var windRaw = formatField(p[3]);
        var hum = formatField(p[4]);
        var sunrise = formatField(p[5]).substring(0, 5);
        var sunset = formatField(p[6]).substring(0, 5);

        var num = parseFloat(windRaw.replace(/[^0-9.]/g, ""));
        var wind = windRaw;
        if (!isNaN(num)) {
            wind = windRaw + " (" + (num / 3.6).toFixed(1) + "m/s)";
        }

        drawFrame("Weather: " + titleCity, "Next:Reload | Esc:Back");
        drawWeatherIcon(desc, 4, 20);

        display.setTextSize(3);
        display.setTextColor(C_WHITE);
        display.drawString(temp, 76, 22);

        display.setTextSize(1);
        display.setTextColor(C_YELLOW);
        display.drawString(desc.substring(0, 24), 76, 52);

        display.setTextColor(C_GRAY);
        display.drawString("Feels:" + feels + " Hum:" + hum, 76, 66);

        display.setTextColor(C_BLUE);
        display.drawString("Wind: " + wind, 8, 86);

        display.setTextColor(C_ORANGE);
        display.drawString("Rise: " + sunrise + " | Set: " + sunset, 8, 102);

        var reload = false;
        while (true) {
            if (btn.getNextPress() || btn.getSelPress()) {
                reload = true;
                break;
            }
            if (btn.getEscPress() || btn.getPrevPress()) {
                return;
            }
            delay(50);
        }
        if (!reload) return;
    }
}

function searchCity() {
    if (!wifi.connected()) {
        dialog.error("Connect WiFi first!");
        return;
    }

    var query = "";
    if (dialog && typeof dialog.prompt === "function") {
        query = dialog.prompt("City (English):", 40, "Ufa");
    }
    if (!query) return;

    var clean = String(query).trim().replace(/ /g, "+").replace(/[^a-zA-Z0-9+,.-]/g, "");
    if (clean.length < 2) {
        dialog.error("Too short");
        return;
    }
    showWeather(clean);
}

function showClock() {
    while (true) {
        var hh = 0, mm = 0, ss = 0;
        var synced = false;

        if (wifi.connected()) {
            drawFrame("Clock Sync", "Loading...");
            display.setTextColor(C_WHITE);
            display.drawString("Syncing time (UTC+5)...", 12, 35);

            var tUrl = makeUrl("wttr.in", "Yekaterinburg?format=%T");
            var res = wifi.httpFetch(tUrl, { method: "GET" });

            if (res && res.body) {
                var tParts = res.body.trim().substring(0, 8).split(":");
                if (tParts.length === 3) {
                    hh = parseInt(tParts[0], 10);
                    mm = parseInt(tParts[1], 10);
                    ss = parseInt(tParts[2], 10);
                    if (!isNaN(hh) && !isNaN(mm) && !isNaN(ss)) synced = true;
                }
            }
        }

        var resync = false;

        while (true) {
            drawFrame(synced ? "Yekaterinburg Time" : "Timer (No WiFi)", "Next:Sync | Esc:Back");

            display.setTextSize(4);
            display.setTextColor(C_WHITE);
            display.drawString(pad2(hh) + ":" + pad2(mm), 18, 32);

            display.setTextSize(2);
            display.setTextColor(C_YELLOW);
            display.drawString(":" + pad2(ss), 152, 46);

            display.setTextSize(1);
            display.setTextColor(C_BLUE);
            display.drawString("25.12.2026 (Friday)", 18, 78);

            display.setTextColor(C_GRAY);
            display.drawString("UTC+5 | M5StickC Plus2", 18, 94);

            for (var step = 0; step < 20; step++) {
                if (btn.getNextPress() || btn.getSelPress()) {
                    resync = true;
                    break;
                }
                if (btn.getEscPress() || btn.getPrevPress()) {
                    return;
                }
                delay(50);
            }

            if (resync) break;

            ss++;
            if (ss >= 60) { ss = 0; mm++; }
            if (mm >= 60) { mm = 0; hh++; }
            if (hh >= 24) { hh = 0; }
        }
    }
}

function showIp() {
    while (true) {
        if (!wifi.connected()) {
            dialog.error("Connect WiFi first!");
            return;
        }

        drawFrame("IP & Provider", "Loading...");
        display.setTextColor(C_WHITE);
        display.drawString("Checking network info...", 12, 35);

        var ipUrl = makeUrl("ip-api.com", "line/?fields=query,city,isp");
        var res = wifi.httpFetch(ipUrl, { method: "GET" });

        if (!res || !res.body) {
            dialog.error("No IP response");
            return;
        }

        var lines = res.body.trim().split("\n");
        var myIp = lines[0] ? lines[0].trim() : "Unknown";
        var myCity = lines[1] ? lines[1].trim() : "";
        var myIsp = lines[2] ? lines[2].trim() : "";

        drawFrame("Network Info", "Next:Reload | Esc:Back");

        display.setTextSize(2);
        display.setTextColor(C_WHITE);
        display.drawString(myIp, 8, 22);

        display.setTextSize(1);
        display.setTextColor(C_YELLOW);
        display.drawString("Loc: " + myCity, 8, 52);

        display.setTextColor(C_BLUE);
        display.drawString("ISP: " + myIsp.substring(0, 32), 8, 70);

        var reload = false;
        while (true) {
            if (btn.getNextPress() || btn.getSelPress()) {
                reload = true;
                break;
            }
            if (btn.getEscPress() || btn.getPrevPress()) {
                return;
            }
            delay(50);
        }
        if (!reload) return;
    }
}

while (true) {
    var names = [];
    for (var i = 0; i < items.length; i++) {
        names.push(items[i].name);
    }

    var picked = dialog.choice(names);
    if (picked === null || picked === undefined || picked === "" || picked === "Exit") {
        break;
    }

    var t = "";
    for (var j = 0; j < items.length; j++) {
        if (items[j].name === picked || j === picked) {
            t = items[j].target;
            break;
        }
    }

    if (!t || t === "EXIT") {
        break;
    }
    if (t === "CLOCK") {
        showClock();
    } else if (t === "SEARCH") {
        searchCity();
    } else if (t === "IP") {
        showIp();
    } else if (t.indexOf("W:") === 0) {
        showWeather(t.substring(2));
    }
}
