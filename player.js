var display = require("display");
var btn = require("keyboard");
var dialog = require("dialog");
var audio = require("audio");

var W = display.width();
var H = display.height();

var C_BG = display.color(12, 16, 28);
var C_HEADER = display.color(140, 40, 200);
var C_WHITE = display.color(255, 255, 255);
var C_GRAY = display.color(160, 170, 185);
var C_CYAN = display.color(60, 220, 255);
var C_PINK = display.color(255, 70, 160);
var C_YELLOW = display.color(255, 215, 50);

var N = {
    _: 0,
    A3: 220, Bb3: 233, B3: 247,
    C4: 262, Cs4: 277, D4: 294, Ds4: 311, E4: 330, F4: 349, Fs4: 370, G4: 392, Gs4: 415, A4: 440, Bb4: 466, B4: 494,
    C5: 523, Cs5: 554, D5: 587, Ds5: 622, E5: 659, F5: 698, Fs5: 740, G5: 784, Gs5: 831, A5: 880
};

var tracks = [
    {
        name: "Vselennaya Beskonechna",
        notes: [
            // Riff x4 (си до соль ми соль ми си соль ми соль ми си соль ре соль ре си соль ре)
            [N.B4,180],[N.C5,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],[N.B4,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],
            [N.B4,180],[N.G4,180],[N.D4,180],[N.G4,180],[N.D4,180],[N.B4,180],[N.G4,180],[N.D4,260],[N._,160],

            [N.B4,180],[N.C5,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],[N.B4,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],
            [N.B4,180],[N.G4,180],[N.D4,180],[N.G4,180],[N.D4,180],[N.B4,180],[N.G4,180],[N.D4,260],[N._,160],

            [N.B4,180],[N.C5,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],[N.B4,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],
            [N.B4,180],[N.G4,180],[N.D4,180],[N.G4,180],[N.D4,180],[N.B4,180],[N.G4,180],[N.D4,260],[N._,160],

            [N.B4,180],[N.C5,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],[N.B4,180],[N.G4,180],[N.E4,180],[N.G4,180],[N.E4,180],
            [N.B4,180],[N.G4,180],[N.D4,180],[N.G4,180],[N.D4,180],[N.B4,180],[N.G4,180],[N.D4,260],[N._,240],

            // Pripev: си до соль(-1 октава) соль соль си до соль соль соль си до...
            [N.B4,220],[N.C5,220],[N.G3,240],[N.G4,200],[N.G4,240],[N._,140],
            [N.B4,220],[N.C5,220],[N.G4,200],[N.G4,200],[N.G4,240],[N._,140],
            [N.B4,220],[N.C5,220],[N.G4,200],[N.G4,200],[N.G4,240],[N._,140],
            [N.B4,220],[N.C5,220],[N.G4,200],[N.G4,200],[N.G4,240],[N._,140],
            [N.B4,240],[N.C5,550]
        ]
    },

    {
        name: "Pust Begut Neuklyuzhe",
        notes: [
            // 7 8 7. 0 2 3 0.
            [N.Fs4,200],[N.G4,200],[N.Fs4,260],[N._,160],
            [N.B3,200],[N.Cs4,200],[N.D4,200],[N.B3,320],[N._,160],
            // 7 8 7. 2 3 5 2.
            [N.Fs4,200],[N.G4,200],[N.Fs4,260],[N._,160],
            [N.Cs4,200],[N.D4,200],[N.E4,200],[N.Cs4,320],[N._,160],
            // 7 8 7/ 2 3 5. 7 8 7//
            [N.Fs4,200],[N.G4,200],[N.Fs4,280],[N._,320],
            [N.Cs4,200],[N.D4,200],[N.E4,280],[N._,160],
            [N.Fs4,200],[N.G4,200],[N.Fs4,340],[N._,520],
            // 12 13 12. 7 8 10 7.
            [N.B4,200],[N.C5,200],[N.B4,260],[N._,160],
            [N.Fs4,200],[N.G4,200],[N.A4,200],[N.Fs4,320],[N._,160],
            // 12 13 12. 5 7 8 12 10 8 12//
            [N.B4,200],[N.C5,200],[N.B4,260],[N._,160],
            [N.E4,200],[N.Fs4,200],[N.G4,200],[N.B4,200],[N.A4,200],[N.G4,200],[N.B4,420],[N._,520],

            // Pripev: 15 15 14 12 11 12. 14 14 12 10 9 10.
            [N.D5,340],[N.D5,200],[N.Cs5,200],[N.B4,200],[N.Bb4,200],[N.B4,360],[N._,160],
            [N.Cs5,200],[N.Cs5,200],[N.B4,200],[N.A4,200],[N.Gs4,200],[N.A4,360],[N._,160],
            // 17 17 15 14 12 14 15 14 12 10/ 14 7 15 14 12
            [N.E5,340],[N.E5,200],[N.D5,200],[N.Cs5,200],[N.B4,200],[N.Cs5,200],[N.D5,200],[N.Cs5,200],[N.B4,200],[N.A4,360],[N._,320],
            [N.Cs5,200],[N.Fs4,200],[N.D5,200],[N.Cs5,200],[N.B4,600]
        ]
    },

    {
        name: "Megalovania (Full)",
        notes: [
            [N.D4,105],[N.D4,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.C4,105],[N.C4,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.B3,105],[N.B3,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.Bb3,105],[N.Bb3,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.D4,105],[N.D4,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.C4,105],[N.C4,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.B3,105],[N.B3,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.Bb3,105],[N.Bb3,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.F4,160],[N.F4,160],[N.F4,160],[N.F4,210],[N.F4,105],[N.D4,210],[N.D4,320],
            [N.F4,160],[N.F4,160],[N.F4,160],[N.G4,210],[N.Gs4,210],[N.G4,105],[N.F4,105],[N.D4,105],[N.F4,105],[N.G4,260],
            [N.F4,160],[N.F4,160],[N.F4,160],[N.G4,210],[N.Gs4,210],[N.A4,210],[N.C5,210],[N.A4,320],
            [N.D5,210],[N.D5,210],[N.D5,105],[N.A4,105],[N.D5,105],[N.C5,420],
            [N.A4,160],[N.A4,160],[N.A4,160],[N.A4,210],[N.A4,105],[N.G4,210],[N.G4,320],
            [N.A4,160],[N.A4,160],[N.A4,160],[N.A4,210],[N.G4,210],[N.A4,210],[N.D5,210],[N.A4,210],[N.G4,320],
            [N.D5,210],[N.A4,210],[N.G4,210],[N.F4,210],[N.G4,210],[N.A4,210],[N.C5,210],[N.D5,260],
            [N.F5,210],[N.E5,210],[N.D5,210],[N.C5,210],[N.A4,210],[N.G4,210],[N.F4,210],[N.D4,450]
        ]
    },
    {
        name: "Gravity Falls",
        notes: [
            [N.D4,210],[N.E4,210],[N.F4,360],[N.A4,210],[N.G4,210],[N.A4,210],[N.E4,420],
            [N.D4,210],[N.E4,210],[N.F4,210],[N.E4,210],[N.F4,210],[N.A4,210],[N.G4,420],
            [N.D4,210],[N.E4,210],[N.F4,360],[N.A4,210],[N.G4,210],[N.A4,210],[N.C5,420],
            [N.D5,210],[N.C5,210],[N.B4,210],[N.A4,210],[N.G4,210],[N.A4,520]
        ]
    },
    {
        name: "Imperial March",
        notes: [
            [N.A4,340],[N.A4,340],[N.A4,340],[N.F4,240],[N.C5,110],
            [N.A4,340],[N.F4,240],[N.C5,110],[N.A4,620],
            [N.E5,340],[N.E5,340],[N.E5,340],[N.F5,240],[N.C5,110],
            [N.Gs4,340],[N.F4,240],[N.C5,110],[N.A4,620]
        ]
    }
];

function fmtSec(ms) {
    var sec = Math.floor(ms / 1000);
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}
function drawPlayer(title, step, total, freq, isPaused, curMs, totalMs) {
    display.fill(C_BG);
    display.drawFillRect(0, 0, W, 16, isPaused ? C_YELLOW : C_HEADER);
    display.setTextSize(1);
    display.setTextColor(isPaused ? C_BG : C_WHITE);
    display.drawString((isPaused ? "PAUSED: " : "PLAY: ") + title.substring(0, 24), 6, 4);

    var bars = 10;
    var barW = 16;
    var baseH = (freq > 0 && !isPaused) ? Math.min(50, Math.floor((freq - 180) / 10)) : 4;
    if (baseH < 6) baseH = 6;

    for (var b = 0; b < bars; b++) {
        var wave = Math.abs(((step + b * 3) % 7) - 3) * 6;
        var h = (freq > 0 && !isPaused) ? Math.max(6, baseH - wave) : 4;
        var x = 16 + b * 21;
        var y = 78 - h;
        var col = (b % 2 === 0) ? C_CYAN : C_PINK;
        display.drawFillRect(x, y, barW, h, col);
    }

    var progW = Math.floor(((step + 1) / total) * (W - 24));
    display.drawRect(12, 86, W - 24, 7, C_GRAY);
    display.drawFillRect(12, 86, progW, 7, C_YELLOW);

    display.setTextColor(C_WHITE);
    display.drawString(fmtSec(curMs) + " / " + fmtSec(totalMs), 12, 98);

    display.setTextColor(C_GRAY);
    display.drawString("M5:Pause | Next:Skip | Esc:Menu", 12, 116);
}

function playTrack(idx) {
    var tr = tracks[idx];
    var total = tr.notes.length;

    var totalMs = 0;
    for (var k = 0; k < total; k++) {
        totalMs += tr.notes[k][1];
    }

    var curMs = 0;

    for (var i = 0; i < total; i++) {
        var freq = tr.notes[i][0];
        var dur = tr.notes[i][1];

        drawPlayer(tr.name, i, total, freq, false, curMs, totalMs);

        var soundDur = (freq > 0) ? Math.floor(dur * 0.78) : 0;
        var gapDur = dur - soundDur;

        if (soundDur > 0 && audio && typeof audio.tone === "function") {
            audio.tone(freq, soundDur);
        }

        var slices = Math.max(1, Math.floor(soundDur / 25));
        for (var s = 0; s < slices; s++) {
            if (btn.getSelPress()) {
                drawPlayer(tr.name, i, total, 0, true, curMs, totalMs);
                delay(200);
                while (true) {
                    if (btn.getSelPress()) {
                        drawPlayer(tr.name, i, total, freq, false, curMs, totalMs);
                        delay(150);
                        break;
                    }
                    if (btn.getNextPress()) return "NEXT";
                    if (btn.getEscPress() || btn.getPrevPress()) return "STOP";
                    delay(40);
                }
            }
            if (btn.getNextPress()) return "NEXT";
            if (btn.getEscPress() || btn.getPrevPress()) return "STOP";
            delay(25);
        }

        if (gapDur > 0) {
            drawPlayer(tr.name, i, total, 0, false, curMs, totalMs);
            var gapSlices = Math.max(1, Math.floor(gapDur / 25));
            for (var g = 0; g < gapSlices; g++) {
                if (btn.getNextPress()) return "NEXT";
                if (btn.getEscPress() || btn.getPrevPress()) return "STOP";
                delay(25);
            }
        }

        curMs += dur;
    }
    return "NEXT";
}

while (true) {
    var menu = [];
    for (var i = 0; i < tracks.length; i++) {
        var ms = 0;
        for (var m = 0; m < tracks[i].notes.length; m++) ms += tracks[i].notes[m][1];
        menu.push((i + 1) + ". " + tracks[i].name + " [" + fmtSec(ms) + "]");
    }
    menu.push("Exit Player");

    var picked = dialog.choice(menu);
    if (!picked || picked === "Exit Player") break;

    var startIdx = 0;
    for (var j = 0; j < tracks.length; j++) {
        if (picked.indexOf(tracks[j].name) !== -1) {
            startIdx = j;
            break;
        }
    }

    var cur = startIdx;
    while (true) {
        var action = playTrack(cur);
        if (action === "STOP") break;
        cur = (cur + 1) % tracks.length;
    }
}
