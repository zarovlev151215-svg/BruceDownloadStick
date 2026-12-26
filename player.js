var display = require("display");
var btn = require("keyboard");
var dialog = require("dialog");
var audio = require("audio");
var storage = null;
try { storage = require("storage"); } catch (e) {}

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
    G3: 196, A3: 220, Bb3: 233, B3: 247,
    C4: 262, Cs4: 277, D4: 294, Ds4: 311, E4: 330, F4: 349, Fs4: 370, G4: 392, Gs4: 415, A4: 440, Bb4: 466, B4: 494,
    C5: 523, Cs5: 554, D5: 587, Ds5: 622, E5: 659, F5: 698, Fs5: 740, G5: 784, Gs5: 831, A5: 880
};

var tracks = [
    {
        name: "Super Mario Bros",
        notes: [
            [N.E5,140,"[World 1-1 Theme]"],[N.E5,140],[N._,140],[N.E5,140],[N._,140],[N.C5,140],[N.E5,280],[N.G5,280],[N._,280],[N.G4,280],[N._,280],
            [N.C5,210,"It's-a me, Mario!"],[N._,140],[N.G4,210],[N._,140],[N.E4,210],[N._,140],[N.A4,210],[N.B4,210],[N.Bb4,140],[N.A4,210],
            [N.G4,180],[N.E5,180],[N.G5,180],[N.A5,210],[N.F5,140],[N.G5,140],[N._,140],[N.E5,210],[N.C5,140],[N.D5,140],[N.B4,210],[N._,140],
            [N.C5,210],[N._,140],[N.G4,210],[N._,140],[N.E4,210],[N._,140],[N.A4,210],[N.B4,210],[N.Bb4,140],[N.A4,210],
            [N.G4,180],[N.E5,180],[N.G5,180],[N.A5,210],[N.F5,140],[N.G5,140],[N._,140],[N.E5,210],[N.C5,140],[N.D5,140],[N.B4,280],[N._,200],
            [N.C4,140,"[Underground]"],[N.C5,140],[N.A3,140],[N.A4,140],[N.Bb3,140],[N.Bb4,140],[N._,280],
            [N.C4,140],[N.C5,140],[N.A3,140],[N.A4,140],[N.Bb3,140],[N.Bb4,140],[N._,350]
        ]
    },
    {
        name: "Tetris (Korobeiniki)",
        notes: [
            [N.E5,320,"[Tetris Type-A]"],[N.B4,160],[N.C5,160],[N.D5,320],[N.C5,160],[N.B4,160],
            [N.A4,320],[N.A4,160],[N.C5,160],[N.E5,320],[N.D5,160],[N.C5,160],
            [N.B4,480],[N.C5,160],[N.D5,320],[N.E5,320],
            [N.C5,320],[N.A4,320],[N.A4,320],[N._,160],
            [N.D5,320,"Line Clear!"],[N.F5,160],[N.A5,320],[N.G5,160],[N.F5,160],
            [N.E5,480],[N.C5,160],[N.E5,320],[N.D5,160],[N.C5,160],
            [N.B4,320],[N.B4,160],[N.C5,160],[N.D5,320],[N.E5,320],
            [N.C5,320],[N.A4,320],[N.A4,420]
        ]
    },
    {
        name: "Vselennaya Beskonechna",
        notes: [
            [N.B4,170,"[Intro Riff...]"],[N.C5,170],[N.G4,170],[N.E4,170],[N.G4,170],[N.E4,170],[N._,40],
            [N.B4,170],[N.G4,170],[N.E4,170],[N.G4,170],[N.E4,170],[N._,40],
            [N.B4,170],[N.G4,170],[N.D4,170],[N.G4,170],[N.D4,170],[N._,40],
            [N.B4,170],[N.G4,170],[N.D4,240],[N._,160],
            [N.B4,170],[N.C5,170],[N.G4,170],[N.E4,170],[N.G4,170],[N.E4,170],[N._,40],
            [N.B4,170],[N.G4,170],[N.E4,170],[N.G4,170],[N.E4,170],[N._,40],
            [N.B4,170],[N.G4,170],[N.D4,170],[N.G4,170],[N.D4,170],[N._,40],
            [N.B4,170],[N.G4,170],[N.D4,240],[N._,240],
            [N.B4,210,"Bog odinokii rebenok"],[N.C5,210],[N.G3,230],[N.G4,190],[N.G4,230],[N._,150],
            [N.B4,210,"Broshennyi vsemi v pustom"],[N.C5,210],[N.G4,190,"magazine igrushek..."],[N.G4,190],[N.G4,230],[N._,150],
            [N.B4,210,"Brodya sredi polok,"],[N.C5,210],[N.G4,190,"ubivaya vremya..."],[N.G4,190],[N.G4,230],[N._,150],
            [N.B4,210,"Ponimaya, chto vzroslym"],[N.C5,210],[N.G4,190,"ne nuzhen..."],[N.G4,190],[N.G4,230],[N._,150],
            [N.B4,240,"Vselennaya beskonechna?"],[N.C5,550]
        ]
    },
    {
        name: "Pust Begut Neuklyuzhe",
        notes: [
            [N.Fs4,200,"Pust begut neuklyuzhe"],[N.G4,200],[N.Fs4,260],[N._,160],
            [N.B3,200,"Peshekhody po luzham,"],[N.Cs4,200],[N.D4,200],[N.B3,320],[N._,160],
            [N.Fs4,200,"A voda po asfaltu"],[N.G4,200],[N.Fs4,260],[N._,160],
            [N.Cs4,200,"rekoi..."],[N.D4,200],[N.E4,200],[N.Cs4,320],[N._,160],
            [N.Fs4,200,"I ne yasno prokhozhim"],[N.G4,200],[N.Fs4,280],[N._,320],
            [N.Cs4,200,"V etot den nepogozhii,"],[N.D4,200],[N.E4,280],[N._,160],
            [N.Fs4,200,"Pochemu ya veselyi takoi!"],[N.G4,200],[N.Fs4,340],[N._,520],
            [N.D5,340,"A ya igrayu na garmoshke"],[N.D5,200],[N.Cs5,200],[N.B4,200],[N.Bb4,200],[N.B4,360],[N._,160],
            [N.Cs5,200,"U prokhozhikh na vidu..."],[N.Cs5,200],[N.B4,200],[N.A4,200],[N.Gs4,200],[N.A4,360],[N._,160],
            [N.E5,340,"K sozhaleniyu, den rozhdeniya"],[N.E5,200],[N.D5,200],[N.Cs5,200],[N.B4,200],[N.Cs5,200],[N.D5,200],[N.Cs5,200],[N.B4,200],[N.A4,360],[N._,320],
            [N.Cs5,200,"Tolko raz v godu!"],[N.Fs4,200],[N.D5,200],[N.Cs5,200],[N.B4,600]
        ]
    },
    {
        name: "Megalovania (Full)",
        notes: [
            [N.D4,105,"[Sans Battle Theme]"],[N.D4,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.C4,105],[N.C4,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.B3,105],[N.B3,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.Bb3,105],[N.Bb3,105],[N.D5,210],[N.A4,260],[N._,60],[N.Gs4,210],[N.G4,210],[N.F4,210],[N.D4,105],[N.F4,105],[N.G4,105],
            [N.F4,160],[N.F4,160],[N.F4,160],[N.F4,210],[N.F4,105],[N.D4,210],[N.D4,320],
            [N.F4,160],[N.F4,160],[N.F4,160],[N.G4,210],[N.Gs4,210],[N.G4,105],[N.F4,105],[N.D4,105],[N.F4,105],[N.G4,260],
            [N.F4,160],[N.F4,160],[N.F4,160],[N.G4,210],[N.Gs4,210],[N.A4,210],[N.C5,210],[N.A4,320],
            [N.D5,210],[N.D5,210],[N.D5,105],[N.A4,105],[N.D5,105],[N.C5,420]
        ]
    },
    {
        name: "Gravity Falls",
        notes: [
            [N.D4,210,"[Mystery Shack]"],[N.E4,210],[N.F4,360],[N.A4,210],[N.G4,210],[N.A4,210],[N.E4,420],
            [N.D4,210],[N.E4,210],[N.F4,210],[N.E4,210],[N.F4,210],[N.A4,210],[N.G4,420],
            [N.D4,210],[N.E4,210],[N.F4,360],[N.A4,210],[N.G4,210],[N.A4,210],[N.C5,420],
            [N.D5,210],[N.C5,210],[N.B4,210],[N.A4,210],[N.G4,210],[N.A4,520]
        ]
    },
    {
        name: "Imperial March",
        notes: [
            [N.A4,340,"[Darth Vader Theme]"],[N.A4,340],[N.A4,340],[N.F4,240],[N.C5,110],
            [N.A4,340],[N.F4,240],[N.C5,110],[N.A4,620],
            [N.E5,340],[N.E5,340],[N.E5,340],[N.F5,240],[N.C5,110],
            [N.Gs4,340],[N.F4,240],[N.C5,110],[N.A4,620]
        ]
    }
];

function tryLoadJsonFile(path) {
    if (!storage || typeof storage.read !== "function") return false;
    try {
        var raw = storage.read(path);
        if (!raw || raw.length < 10) return false;
        var sIdx = raw.indexOf("{");
        var eIdx = raw.lastIndexOf("}");
        if (sIdx === -1 || eIdx === -1) return false;
        var cleanJson = raw.substring(sIdx, eIdx + 1);
        var parsed = JSON.parse(cleanJson);
        if (parsed && parsed.name && parsed.notes && parsed.notes.length > 0) {
            for (var k = 0; k < tracks.length; k++) {
                if (tracks[k].name === parsed.name) return true;
            }
            tracks.push(parsed);
            return true;
        }
    } catch (e) {}
    return false;
}

function saveImportedPath(path) {
    if (!storage || typeof storage.write !== "function") return;
    try {
        if (typeof storage.mkdir === "function") storage.mkdir("/music");
        var old = "";
        try { old = storage.read("/music/paths.txt") || ""; } catch (e0) {}
        if (old.indexOf(path) === -1) {
            var next = old ? (old + "\n" + path) : path;
            if (typeof storage.remove === "function") try { storage.remove("/music/paths.txt"); } catch (e1) {}
            storage.write("/music/paths.txt", next);
        }
    } catch (e2) {}
}

function loadCustomTracks() {
    if (!storage) return;
    var checkList = [
        "/music/chorus.json",
        "/chorus.json",
        "/BruceJS/chorus.json",
        "/music/song.json",
        "/song.json"
    ];
    for (var c = 1; c <= 20; c++) {
        checkList.push("/music/custom_" + c + ".json");
    }
    try {
        var saved = storage.read("/music/paths.txt");
        if (saved) {
            var lines = saved.split("\n");
            for (var l = 0; l < lines.length; l++) {
                var p = lines[l].replace("\r", "");
                if (p.length > 2) checkList.push(p);
            }
        }
    } catch (e0) {}

    for (var i = 0; i < checkList.length; i++) {
        tryLoadJsonFile(checkList[i]);
    }

    if (typeof storage.readdir === "function") {
        var dirs = ["/music", "/BruceJS", "/"];
        for (var d = 0; d < dirs.length; d++) {
            try {
                var files = storage.readdir(dirs[d]);
                if (files && files.length) {
                    for (var f = 0; f < files.length; f++) {
                        var fn = String(files[f]);
                        if (fn.indexOf(".json") !== -1) {
                            var fullP = (fn.charAt(0) === "/") ? fn : ((dirs[d] === "/" ? "/" : dirs[d] + "/") + fn);
                            tryLoadJsonFile(fullP);
                        }
                    }
                }
            } catch (e1) {}
        }
    }
}

loadCustomTracks();
function addCustomMusic() {
    var names = [
        "My Beat 1", "My Beat 2", "Cyber Melody",
        "Boss Theme", "Chill Synth", "Cancel"
    ];
    var trName = dialog.choice(names);
    if (!trName || trName === "Cancel") return;

    var noteList = [
        "C4 (Do)", "D4 (Re)", "E4 (Mi)", "F4 (Fa)", "G4 (Sol)", "A4 (La)", "B4 (Si)",
        "C5 (Do+)", "D5 (Re+)", "E5 (Mi+)", "F5 (Fa+)", "G5 (Sol+)", "A5 (La+)",
        "Pause (_)", "Save & Finish", "Cancel"
    ];
    var noteFreqs = [
        N.C4, N.D4, N.E4, N.F4, N.G4, N.A4, N.B4,
        N.C5, N.D5, N.E5, N.F5, N.G5, N.A5, 0
    ];

    var newNotes = [];
    while (true) {
        var pick = dialog.choice(noteList);
        if (!pick || pick === "Cancel") return;
        if (pick === "Save & Finish") {
            if (newNotes.length === 0) return;
            break;
        }

        var idx = noteList.indexOf(pick);
        var freq = noteFreqs[idx];

        var durPick = dialog.choice(["Fast (150ms)", "Normal (250ms)", "Long (450ms)"]);
        var dur = 250;
        if (durPick && durPick.indexOf("150") !== -1) dur = 150;
        if (durPick && durPick.indexOf("450") !== -1) dur = 450;

        if (freq > 0 && audio && typeof audio.tone === "function") {
            audio.tone(freq, dur);
            delay(dur);
            audio.tone(0, 0);
        }

        if (newNotes.length === 0) {
            newNotes.push([freq, dur, "[Custom Track]"]);
        } else {
            newNotes.push([freq, dur]);
        }
    }

    var newTrack = { name: trName, notes: newNotes };
    tracks.push(newTrack);

    if (storage && typeof storage.write === "function") {
        try {
            if (typeof storage.mkdir === "function") storage.mkdir("/music");
            var fn = "/music/custom_" + tracks.length + ".json";
            storage.write(fn, JSON.stringify(newTrack));
            saveImportedPath(fn);
        } catch (e) {}
    }

    display.fill(C_BG);
    display.setTextSize(1);
    display.setTextColor(C_YELLOW);
    display.drawString("SAVED: " + trName, 20, 50);
    display.setTextColor(C_CYAN);
    display.drawString("Notes: " + newNotes.length, 20, 68);
    delay(1100);
}

function importJsonFromBrowser() {
    if (typeof dialog.pickFile !== "function") {
        display.fill(C_BG);
        display.setTextSize(1);
        display.setTextColor(C_PINK);
        display.drawString("File picker not supported", 20, 55);
        delay(1000);
        return;
    }
    var fpath = dialog.pickFile("/");
    if (!fpath) return;
    if (fpath.charAt(0) !== "/") fpath = "/" + fpath;

    if (tryLoadJsonFile(fpath)) {
        saveImportedPath(fpath);
        display.fill(C_BG);
        display.setTextSize(1);
        display.setTextColor(C_YELLOW);
        display.drawString("IMPORTED OK!", 20, 50);
        display.setTextColor(C_CYAN);
        display.drawString(fpath.substring(0, 32), 20, 68);
        delay(1100);
    } else {
        display.fill(C_BG);
        display.setTextSize(1);
        display.setTextColor(C_PINK);
        display.drawString("ERROR: BAD JSON FILE", 20, 50);
        display.setTextColor(C_GRAY);
        display.drawString(fpath.substring(0, 32), 20, 68);
        delay(1200);
    }
}

function fmtSec(ms) {
    var sec = Math.floor(ms / 1000);
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

function drawHeader(title, isPaused) {
    display.drawFillRect(0, 0, W, 16, isPaused ? C_YELLOW : C_HEADER);
    display.setTextSize(1);
    display.setTextColor(isPaused ? C_BG : C_WHITE);
    display.drawString((isPaused ? "PAUSED: " : "PLAY: ") + title.substring(0, 24), 6, 4);
}

function drawSubtitle(text) {
    display.drawFillRect(0, 74, W, 14, C_BG);
    if (!text) return;
    display.setTextSize(1);
    display.setTextColor(C_CYAN);
    var clean = text.substring(0, 36);
    var x = Math.max(6, Math.floor((W - clean.length * 6) / 2));
    display.drawString(clean, x, 77);
}

function initPlayerScreen(title) {
    display.fill(C_BG);
    drawHeader(title, false);
    display.drawRect(12, 92, W - 24, 6, C_GRAY);
    display.setTextSize(1);
    display.setTextColor(C_GRAY);
    display.drawString("M5:Pause | Next:Skip | Prev:Stop", 8, 120);
}

function updatePlayerDynamic(step, total, freq, isPaused, curMs, totalMs) {
    display.drawFillRect(12, 20, W - 24, 50, C_BG);

    var bars = 10;
    var barW = 16;
    var baseH = (freq > 0 && !isPaused) ? Math.min(44, Math.floor((freq - 180) / 11)) : 4;
    if (baseH < 5) baseH = 5;

    for (var b = 0; b < bars; b++) {
        var wave = Math.abs(((step + b * 3) % 7) - 3) * 5;
        var h = (freq > 0 && !isPaused) ? Math.max(5, baseH - wave) : 4;
        var x = 16 + b * 21;
        var y = 68 - h;
        var col = (b % 2 === 0) ? C_CYAN : C_PINK;
        display.drawFillRect(x, y, barW, h, col);
    }

    var progW = Math.floor(((step + 1) / total) * (W - 26));
    if (progW > 0) {
        display.drawFillRect(13, 93, progW, 4, C_YELLOW);
    }

    display.drawFillRect(12, 102, 110, 10, C_BG);
    display.setTextSize(1);
    display.setTextColor(C_WHITE);
    display.drawString(fmtSec(curMs) + " / " + fmtSec(totalMs), 12, 103);
}

function stopTone() {
    if (audio && typeof audio.tone === "function") {
        audio.tone(0, 0);
    }
}

function checkStopOrSkip() {
    if (btn.getNextPress()) { stopTone(); return "NEXT"; }
    if (btn.getPrevPress() || btn.getEscPress()) { stopTone(); return "STOP"; }
    return null;
}

function playTrack(idx) {
    var tr = tracks[idx];
    var total = tr.notes.length;

    var totalMs = 0;
    for (var k = 0; k < total; k++) {
        totalMs += tr.notes[k][1];
    }

    var curMs = 0;
    var curSub = "";
    initPlayerScreen(tr.name);

    for (var i = 0; i < total; i++) {
        var freq = tr.notes[i][0];
        var dur = tr.notes[i][1];
        var sub = tr.notes[i][2];

        if (typeof sub === "string" && sub !== curSub) {
            curSub = sub;
            drawSubtitle(curSub);
        }

        updatePlayerDynamic(i, total, freq, false, curMs, totalMs);

        var soundDur = (freq > 0) ? Math.floor(dur * 0.72) : 0;
        var gapDur = dur - soundDur;

        if (soundDur > 0 && audio && typeof audio.tone === "function") {
            audio.tone(freq, soundDur);
        }

        var slices = Math.max(1, Math.floor(soundDur / 20));
        for (var s = 0; s < slices; s++) {
            if (btn.getSelPress()) {
                stopTone();
                drawHeader(tr.name, true);
                updatePlayerDynamic(i, total, 0, true, curMs, totalMs);
                delay(200);
                while (true) {
                    if (btn.getSelPress()) {
                        drawHeader(tr.name, false);
                        delay(150);
                        break;
                    }
                    var pAct = checkStopOrSkip();
                    if (pAct) return pAct;
                    delay(40);
                }
            }
            var act = checkStopOrSkip();
            if (act) return act;
            delay(20);
        }

        stopTone();

        if (gapDur > 0) {
            var gapSlices = Math.max(1, Math.floor(gapDur / 20));
            for (var g = 0; g < gapSlices; g++) {
                var gAct = checkStopOrSkip();
                if (gAct) return gAct;
                delay(20);
            }
        }

        curMs += dur;
    }
    stopTone();
    return "NEXT";
}

while (true) {
    var menu = [];
    for (var i = 0; i < tracks.length; i++) {
        var ms = 0;
        for (var m = 0; m < tracks[i].notes.length; m++) {
            ms += tracks[i].notes[m][1];
        }
        menu.push((i + 1) + ". " + tracks[i].name + " [" + fmtSec(ms) + "]");
    }
    menu.push("+ Add Music");
    menu.push("Import JSON File");
    menu.push("Exit Player");

    var picked = dialog.choice(menu);
    if (!picked || picked === "Exit Player") break;

    if (picked === "+ Add Music") {
        addCustomMusic();
        continue;
    }

    if (picked === "Import JSON File") {
        importJsonFromBrowser();
        continue;
    }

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
