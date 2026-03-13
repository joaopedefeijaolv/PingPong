// ─── AUTO-VERIFICAÇÃO DE DEPENDÊNCIAS ────────────────────────────────────────
(function checkDependencies() {
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
try {
require.resolve("haxball.js");
console.log("[INIT] ✅ haxball.js encontrado.");
} catch (e) {
console.warn("[INIT] ⚠  haxball.js não encontrado. Instalando...");
try {
execSync("npm install haxball.js", { stdio: "inherit" });
console.log("[INIT] ✅ haxball.js instalado com sucesso!");
} catch (err) {
console.error("[INIT] ❌ Falha ao instalar haxball.js:", err.message);
process.exit(1);
}
}
const headlessPath = path.join(__dirname, "headless.js");
if (!fs.existsSync(headlessPath)) console.warn("[INIT] ℹ  headless.js não encontrado.");
else console.log("[INIT] ✅ headless.js encontrado.");
})();

const haxballJSImport = require("haxball.js");
const HBInitFn = haxballJSImport.default || haxballJSImport;

HBInitFn().then((HBInit) => {

// ═══════════════════════════════════════════════════════════════════════════
//  SISTEMA DE STATS & CARGOS
// ═══════════════════════════════════════════════════════════════════════════
const fs   = require("fs");
const path = require("path");

var STATS_FILE  = path.join(__dirname, "hsa_pp_stats.json");
var CARGOS_FILE = path.join(__dirname, "hsa_pp_cargos.json");
var OWNER_NAME  = "jp mantega";

var ELO_WIN  =  8;
var ELO_LOSS = -5;

var RANKS = [
{ min: 0,   max: 100,      emoji: "🟤" },
{ min: 101, max: 200,      emoji: "⚪️" },
{ min: 201, max: 300,      emoji: "🟡" },
{ min: 301, max: 400,      emoji: "🟠" },
{ min: 401, max: 500,      emoji: "🔴" },
{ min: 501, max: 600,      emoji: "⭐️" },
{ min: 601, max: 800,      emoji: "🌎" },
{ min: 801, max: Infinity, emoji: "🌐" }
];

var CARGO_LIST  = ["player", "vip", "mod", "admin", "gerente", "dono"];
var CARGO_EMOJI = { player: "✅️", vip: "💎", mod: "🦺", admin: "👔", gerente: "⚖️", dono: "👑" };
var CARGO_COLOR = { player: 0xFFFFFF, vip: 0x61ddff, mod: 0x90EE90, admin: 0xFF9999, gerente: 0xFF6666, dono: 0xCC2222 };

function statsLoad()       { try { return JSON.parse(fs.readFileSync(STATS_FILE,  "utf8")); } catch(e) { return {}; } }
function statsSave(d)      { try { fs.writeFileSync(STATS_FILE,  JSON.stringify(d, null, 2), "utf8"); } catch(e) { console.error("[STATS]",  e.message); } }
function statsGet(u)       { return statsLoad()[u] || null; }
function statsSet(u, data) { var d = statsLoad(); d[u] = data; statsSave(d); }
function cargosLoad()      { try { return JSON.parse(fs.readFileSync(CARGOS_FILE, "utf8")); } catch(e) { return {}; } }
function cargosSave(d)     { try { fs.writeFileSync(CARGOS_FILE, JSON.stringify(d, null, 2), "utf8"); } catch(e) { console.error("[CARGOS]", e.message); } }

var loggedIn    = {};
var loginTimers = {};

function getRankEmoji(elo) {
for (var i = RANKS.length - 1; i >= 0; i--)
if (elo >= RANKS[i].min) return RANKS[i].emoji;
return "🟤";
}
function getCargo(username) {
if (!username) return null;
if (username === OWNER_NAME) return "dono";
var db = cargosLoad();
return db[username] || (statsGet(username) ? "player" : null);
}
function setCargo(username, cargo) { var db = cargosLoad(); db[username] = cargo; cargosSave(db); }
function getLoggedUsername(playerId) { return loggedIn[playerId] || null; }
function getPrefix(playerId) {
var u = getLoggedUsername(playerId);
if (!u) return "[🐁]";
var s = statsGet(u);
var elo = s ? (s.elo || 0) : 0;
var cargo = getCargo(u);
var ce = (cargo && cargo !== "player") ? "[" + CARGO_EMOJI[cargo] + "]" : "[✅️]";
return ce + "[" + getRankEmoji(elo) + "]";
}
function getChatColor(playerId) {
var u = getLoggedUsername(playerId);
if (!u) return 0xFFFFFF;
var cargo = getCargo(u);
return cargo ? (CARGO_COLOR[cargo] || 0xFFFFFF) : 0xFFFFFF;
}
function is1v1() {
var pl = room.getPlayerList();
return pl.filter(function(p) { return p.team === 1; }).length === 1 &&
pl.filter(function(p) { return p.team === 2; }).length === 1;
}
function eloAddResult(winnerTeam) {
if (!is1v1()) return;
room.getPlayerList().filter(function(p) { return p.team !== 0; }).forEach(function(p) {
var u = getLoggedUsername(p.id); if (!u) return;
var s = statsGet(u);            if (!s) return;
if (!s.elo) s.elo = 0;
var prevElo = s.elo;
var won = p.team === winnerTeam;
s.elo = Math.max(0, s.elo + (won ? ELO_WIN : ELO_LOSS));
if (won) s.vitorias = (s.vitorias || 0) + 1;
else     s.derrotas = (s.derrotas || 0) + 1;
statsSet(u, s);
var diff = s.elo - prevElo;
var sign = diff >= 0 ? "+" : "";
sleep(1500).then(function() {
whisper("📊 Elo: " + prevElo + " → " + s.elo + " (" + sign + diff + ") | Rank: " + getRankEmoji(s.elo), p.id, diff >= 0 ? 0x00FF88 : 0xFF4444, "bold");
});
});
}
function statsOnPlayerJoin(player) {
var db = statsLoad();
if (db[player.name]) {
whisper("⚠️ O nome '" + player.name + "' está registrado. Digite !login {senha} em 12s ou será kickado.", player.id, 0xFF4444, "bold", 0);
loginTimers[player.id] = setTimeout(function() {
if (!loggedIn[player.id])
room.kickPlayer(player.id, "Você não fez login na conta '" + player.name + "'. Use !login {senha}.", false);
}, 12000);
}
}
function statsOnPlayerLeave(player) {
if (loginTimers[player.id]) { clearTimeout(loginTimers[player.id]); delete loginTimers[player.id]; }
delete loggedIn[player.id];
}

// ═══════════════════════════════════════════════════════════════════════════
//  CONFIG
// ═══════════════════════════════════════════════════════════════════════════
var superAdminCode = "jpq";
var TTPractice = false;
var TTplayersThatTouchedTheBall = new Set();
var roomName = "🏓 | HSA | x1 | PingPong | 🌎";
var roomPassword = null;
var maxPlayers = 28;
var roomPublic = true;
var token = "thr1.AAAAAGmztiu_7sIKCAzFNw.M5rK4QY4pU0";
var roomLink = "";
var map = "TT";
var superAdmins = [];
var bloquear_comando = [];
var conns = [];
var playerConn = [];
var WebHookURL = "";
var report = '';
const webhookURL = "https://discord.com/api/webhooks/1482033831388123148/Y0NVu8cbjERdudi8ona82Zd9iAo4kcefwlpCG19zTazrNUKlmtIQkzsrVdoKt82bjqwG";
const especial = ["", "", ""];
var specQueue = [];
var maxTeamLimit = 1;
var game = null;

var room = HBInit({
roomName: roomName,
password: roomPassword,
maxPlayers: maxPlayers,
public: roomPublic,
geo: { code: "br", lat: -23.511, lon: -46.63 },
noPlayer: true,
token: token
});

// ═══════════════════════════════════════════════════════════════════════════
//  GAME CLASS
// ═══════════════════════════════════════════════════════════════════════════
class Game {
constructor() {
this.ticks = 0; this.redScore = 0; this.blueScore = 0;
this.scoreLimit; this.time = 0; this.ballRadius;
this.serve = "red"; this.lastBounce = "null"; this.pointScored = false;
this.lastAction = "null"; this.netTouch = false; this.dragBall = 0; this.draggerId = -1;
}
scorePoint(team) {
if (TTPractice == true) return false;
this.pointScored = true;
if (team == "red")       room.setDiscProperties(1, { xspeed:  1 });
else if (team == "blue") room.setDiscProperties(1, { xspeed: -1 });
}
}

room.setCustomStadium(getMap());
room.setScoreLimit(0);
room.setTimeLimit(0);
room.setTeamsLock(true);

room.onRoomLink = function(url) {
roomLink = url;
console.log(roomLink);
setInterval(function() {
announce("💬 Entre no nosso Discord: https://discord.gg/89qv96xfF", null, 0x7289DA, "bold", 0);
}, 2 * 60 * 1000);
};

room.onStadiumChange = function(newStadiumName, byPlayer) {
if (byPlayer != null) map = "custom";
else map = "TT";
};

function autoPlacePlayer(player) {
var red  = room.getPlayerList().filter(function(p) { return p.team == 1; });
var blue = room.getPlayerList().filter(function(p) { return p.team == 2; });
if (red.length < maxTeamLimit && red.length <= blue.length) {
room.setPlayerTeam(player.id, 1);
} else if (blue.length < maxTeamLimit) {
room.setPlayerTeam(player.id, 2);
} else {
if (!specQueue.includes(player.id)) {
specQueue.push(player.id);
whisper("⏳ Você está na fila de espera! Posição: " + specQueue.length, player.id, 0xFFDB58, "bold", 0);
}
}
}

function checkAutoStart() {
var inGame = room.getPlayerList().filter(function(p) { return p.team != 0; });
if (inGame.length >= 1 && room.getScores() == null) room.startGame();
}

// ═══════════════════════════════════════════════════════════════════════════
//  EVENTOS
// ═══════════════════════════════════════════════════════════════════════════
room.onPlayerJoin = function(player) {
console.log(player.name + " entrou na sala");
console.log(new Date().getHours() + ":" + new Date().getMinutes() + ":" + new Date().getSeconds() + " ➡ " + player.name + " [" + player.id + "] (auth: " + player.auth + " | conn: " + player.conn + ")");

var conn = player.conn;  
var ipv4 = conn.match(/.{1,2}/g).map(function(v) { return String.fromCharCode(parseInt(v, 16)); }).join('');  
sendAnnouncementToDiscord("```🏓 " + player.name + " entrou\nconn: " + player.conn + "\nauth: " + player.auth + "\nIPV4: " + ipv4 + "\nData: " + getDateInfo() + "```");  

multiplas_abas(player);  
statsOnPlayerJoin(player);  

whisper("🌎   Bem-vindo(a) a HaxSports Arena 🌎   ", player.id, 0x61ddff, "bold", 0);  
whisper("🏓  PING PONG 🏓   ", player.id, 0x61ddff, "bold", 0);  
whisper("—> Nosso Discord: https://discord.gg/89qv96xfF <—   ", player.id, 0x61e7ff, "bold", 0);  
whisper("📝 !registrar {senha} para criar conta  |  !login {senha} se já tem conta", player.id, 0xaaaaaa, "small", 0);  
whisper("🌎  Digite !ajuda para ver os comandos disponíveis  🌎", player.id, 0x61e7ff, "bold", 0);  

sleep(300).then(function() {  
    autoPlacePlayer(player);  
    sleep(200).then(function() { checkAutoStart(); });  
});

};

room.onPlayerLeave = function(player) {
console.log(player.name + " left the room");
statsOnPlayerLeave(player);

var qi = specQueue.indexOf(player.id);  
if (qi > -1) {  
    specQueue.splice(qi, 1);  
    specQueue.forEach(function(id, idx) {  
        var p = room.getPlayer(id);  
        if (p) whisper("⏳ Fila de espera - Posição: " + (idx + 1), id, 0xFFDB58, "normal", 0);  
    });  
}  

let index = superAdmins.indexOf(player.id);  
if (index > -1) sleep(100).then(function() { superAdmins.splice(index, 1); });  

if (player.team != 0) {  
    sleep(500).then(function() {  
        pullNextFromQueue(player.team);  
        sleep(200).then(function() {  
            var inGame = room.getPlayerList().filter(function(p) { return p.team != 0; });  
            if (inGame.length == 0 && room.getScores() != null) room.stopGame();  
            else checkAutoStart();  
        });  
    });  
}

};

function pullNextFromQueue(teamNum) {
if (specQueue.length == 0) return;
var teamPlayers = room.getPlayerList().filter(function(p) { return p.team == teamNum; });
if (teamPlayers.length >= maxTeamLimit) return;
var nextId = null;
while (specQueue.length > 0) {
var candidateId = specQueue.shift();
if (room.getPlayer(candidateId)) { nextId = candidateId; break; }
}
if (nextId) {
var nextPlayer = room.getPlayer(nextId);
room.setPlayerTeam(nextId, teamNum);
announce("🎮 " + nextPlayer.name + " entrou no jogo! Fila restante: " + specQueue.length, null, 0x00FF00, "bold", 1);
specQueue.forEach(function(id, idx) {
var p = room.getPlayer(id);
if (p) whisper("⏳ Fila de espera - Posição: " + (idx + 1), id, 0xFFDB58, "normal", 0);
});
}
}

room.onPlayerAdminChange = function(changedPlayer, byPlayer) {
if (byPlayer != null) {
if (changedPlayer.id != byPlayer.id && superAdmins.indexOf(changedPlayer.id) > -1) {
room.kickPlayer(byPlayer.id, "You cannot remove a Super Admin", false);
room.setPlayerAdmin(changedPlayer.id, true);
} else if (changedPlayer.admin == false) {
let index = superAdmins.indexOf(changedPlayer.id);
if (index > -1) superAdmins.splice(index, 1);
}
}
};

room.onGameStart = function(byPlayer) {

room.startRecording(); // ← ADICIONE ESTA LINHA

if (map == "TT") {
game = new Game();
var redPlayers = room.getPlayerList().filter(function(p) { return p.team == 1; });
if (redPlayers[0] == undefined) {
game.serve = "blue";
room.setDiscProperties(0, { xspeed: 0, yspeed: 0, x: 300, y: 0 });
room.setDiscProperties(3, { xspeed: 0, yspeed: 0, x: 300, y: 6 });
}
}
};

room.onGameStop = function(byPlayer) { game = null; };

room.onPlayerKicked = function(kickedPlayer, reason, ban, byPlayer) {
if (superAdmins.indexOf(kickedPlayer.id) > -1) {
room.kickPlayer(byPlayer.id, "You cannot kick/ban a Super Admin", false);
room.clearBans();
}
};

room.onPlayerTeamChange = function(changedPlayer, byPlayer) {
if (byPlayer != null && changedPlayer.team != 0) {
var teamPlayers = room.getPlayerList().filter(function(p) { return p.team == changedPlayer.team && p.id != changedPlayer.id; });
if (teamPlayers.length >= maxTeamLimit) {
room.setPlayerTeam(changedPlayer.id, 0);
whisper("❌ Este time já está cheio!", changedPlayer.id, 0xFF4444, "bold", 1);
return;
}
var qi = specQueue.indexOf(changedPlayer.id);
if (qi > -1) specQueue.splice(qi, 1);
}
sleep(100).then(function() { checkAutoStart(); });
};

// ═══════════════════════════════════════════════════════════════════════════
//  CHAT
// ═══════════════════════════════════════════════════════════════════════════
room.onPlayerChat = function(player, message) {
console.log(player.name + ": " + message);

// CHAT DE TIME  
if (message.startsWith("t ")) {  
    var teamMsg = message.substring(2).trim();  
    var labels  = { 0: "[Spec]", 1: "[🔴]", 2: "[🔵]" };  
    var label   = labels[player.team] || "[?]";  
    var color   = getChatColor(player.id);  
    var prefix  = getPrefix(player.id);  
    room.getPlayerList().filter(function(p) { return p.team === player.team; }).forEach(function(tp) {  
        room.sendAnnouncement(label + " " + prefix + " " + player.name + ": " + teamMsg, tp.id, color, "normal", 1);  
    });  
    return false;  
}  

// PM  
if (message.startsWith("@@")) {  
    message = message.substr(1).trim();  
    let args = message.split(/(?<=^\S+)\s/);  
    if (args.length > 1) {  
        var pmMsg = args[1];  
        var pmSent = false;  
        room.getPlayerList().forEach(function(pmPlayer) {  
            if (pmPlayer.name === args[0] || pmPlayer.name === args[0].replace(/_/g, ' ')) {  
                whisper("[PM > " + pmPlayer.name + "] " + player.name + ": " + pmMsg, player.id, 0xff20ff, "normal", 1);  
                whisper("[PM] " + player.name + ": " + pmMsg, pmPlayer.id, 0xff20ff, "normal", 1);  
                pmSent = true;  
            }  
        });  
        if (!pmSent) whisper("Não foi possível achar o jogador '" + args[0] + "'", player.id, 0xff20ff, "normal", 1);  
    }  
    return false;  
}  

// CHAT NORMAL — prefix + cargo color  
if (!message.startsWith("!")) {  
    var prefix = getPrefix(player.id);  
    var color  = getChatColor(player.id);  
    room.sendAnnouncement(prefix + " " + player.name + ": " + message, null, color, "normal", 0);  
    return false;  
}  

// COMANDOS  
var fullCmd = message.substring(1);  
var args = fullCmd.split(" ");  
var cmd  = args[0];  

// ── STATS: REGISTRAR ─────────────────────────────────────────────────  
if (cmd === "registrar") {  
    if (!args[1]) { whisper("Uso: !registrar {senha}", player.id, 0xFF8800); return false; }  
    var db = statsLoad();  
    if (db[player.name]) { whisper("❌ Nome já registrado. Use !login {senha}.", player.id, 0xFF4444); return false; }  
    statsSet(player.name, { senha: args[1], vitorias: 0, derrotas: 0, elo: 0 });  
    loggedIn[player.id] = player.name;  
    if (loginTimers[player.id]) { clearTimeout(loginTimers[player.id]); delete loginTimers[player.id]; }  
    whisper("✅ Conta criada! Stats contam apenas em partidas 1v1.", player.id, 0x00FF88, "bold");  
    return false;  
}  

// ── STATS: LOGIN ─────────────────────────────────────────────────────  
if (cmd === "login") {  
    if (!args[1]) { whisper("Uso: !login {senha}", player.id, 0xFF8800); return false; }  
    var s = statsGet(player.name);  
    if (!s)                  { whisper("❌ Conta não encontrada. Use !registrar {senha}.", player.id, 0xFF4444); return false; }  
    if (s.senha !== args[1]) { whisper("❌ Senha incorreta.", player.id, 0xFF4444); return false; }  
    loggedIn[player.id] = player.name;  
    if (loginTimers[player.id]) { clearTimeout(loginTimers[player.id]); delete loginTimers[player.id]; }  
    var cargo = getCargo(player.name);  
    var elo   = s.elo || 0;  
    whisper("✅ Login feito! Cargo: " + CARGO_EMOJI[cargo] + "  Rank: " + getRankEmoji(elo) + " (" + elo + " elo)", player.id, 0x00FF88, "bold");  
    if (player.name === OWNER_NAME) {  
        room.setPlayerAdmin(player.id, true);  
        if (!superAdmins.includes(player.id)) superAdmins.push(player.id);  
        whisper("👑 Admin ativado automaticamente.", player.id, 0xFFD700, "bold");  
    }  
    return false;  
}  

// ── STATS: STATS ─────────────────────────────────────────────────────  
if (cmd === "stats") {  
    if (!getLoggedUsername(player.id)) { whisper("❌ Faça login para ver stats.", player.id, 0xFF4444); return false; }  
    var targetName = args.length > 1 ? args.slice(1).join(" ") : getLoggedUsername(player.id);  
    var s = statsGet(targetName);  
    if (!s) { whisper("❌ Conta '" + targetName + "' não encontrada.", player.id, 0xFF8800); return false; }  
    var elo   = s.elo || 0;  
    var vit   = s.vitorias || 0;  
    var der   = s.derrotas || 0;  
    var ratio = der === 0 ? (vit > 0 ? "∞" : "-") : (vit / der).toFixed(2);  
    var cargo = getCargo(targetName);  
    whisper("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", player.id, 0xFFD700, "bold");  
    whisper("📊 " + targetName + "  " + CARGO_EMOJI[cargo] + "  " + getRankEmoji(elo) + " (" + elo + " elo)", player.id, 0xFFD700, "bold");  
    whisper("🏆 Vitórias: " + vit + "  💀 Derrotas: " + der + "  📈 V/D: " + ratio, player.id, 0xFFFFFF);  
    whisper("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", player.id, 0xFFD700, "bold");  
    return false;  
}  

// ── STATS: RANK ──────────────────────────────────────────────────────  
if (cmd === "rank") {  
    if (!getLoggedUsername(player.id)) { whisper("❌ Faça login para ver o ranking.", player.id, 0xFF4444); return false; }  
    whisper("━━━ TABELA DE RANKS ━━━", player.id, 0xFFD700, "bold");  
    RANKS.forEach(function(r) {  
        var label = r.max === Infinity ? r.min + "+ elo" : r.min + " ~ " + r.max + " elo";  
        whisper(r.emoji + "  " + label, player.id, 0xFFFFFF, "small");  
    });  
    return false;  
}  

// ── STATS: CARGO ─────────────────────────────────────────────────────  
if (cmd === "cargo") {  
    var sender = getLoggedUsername(player.id);  
    if (sender !== OWNER_NAME) { whisper("❌ Apenas o dono pode usar !cargo.", player.id, 0xFF4444); return false; }  
    if (args.length < 3) { whisper("Uso: !cargo {nome} {cargo}  | cargos: vip, mod, admin, gerente, dono", player.id, 0xFF8800); return false; }  
    var targetUser = args[1];  
    var novoCargo  = args[2].toLowerCase();  
    if (!CARGO_LIST.includes(novoCargo)) { whisper("❌ Cargo inválido.", player.id, 0xFF8800); return false; }  
    if (!statsGet(targetUser)) { whisper("❌ Conta '" + targetUser + "' não encontrada.", player.id, 0xFF4444); return false; }  
    setCargo(targetUser, novoCargo);  
    announce("👑 " + targetUser + " recebeu o cargo " + CARGO_EMOJI[novoCargo] + " " + novoCargo, null, 0xFFD700);  
    var onlineTarget = room.getPlayerList().find(function(p) { return getLoggedUsername(p.id) === targetUser; });  
    if (onlineTarget) whisper("✨ Você recebeu o cargo " + CARGO_EMOJI[novoCargo] + " " + novoCargo + "!", onlineTarget.id, 0xFFD700, "bold");  
    return false;  
}  

// ── ADMIN / STAFF ────────────────────────────────────────────────────  
if (cmd == "admin" && args.length == 2) {  
    if (args[1] == superAdminCode) {  
        room.setPlayerAdmin(player.id, true);  
        if (superAdmins.indexOf(player.id) === -1) superAdmins.push(player.id);  
        announce(player.name + " é um membro do Staff!", null, 0xFFD700);  
    } else whisper("Senha incorreta.", player.id);  
    return false;  
}  
if (cmd == "clearbans") {  
    if (player.admin) { room.clearBans(); announce("Os banimentos foram limpos " + player.name); }  
    else whisper("Admin only command", player.id);  
    return false;  
}  
if (cmd == "swap" && player.admin) {  
    var players = room.getPlayerList().filter(function(p) { return p.id != 0; });  
    if (players.length == 0) return false;  
    players.forEach(function(p) {  
        if (p.team == 1) room.setPlayerTeam(p.id, 2);  
        if (p.team == 2) room.setPlayerTeam(p.id, 1);  
    });  
    announce("🔄 As equipes foram trocadas");  
    return false;  
}  
if (cmd == "setpassword" && player.admin) {  
    if (superAdmins.indexOf(player.id) > -1) { room.setPassword(args[1]); announce("A senha foi trocada pelo " + player.name); }  
    else whisper("Apenas membros do Staff podem trocar a senha", player.id);  
    return false;  
}  
if (cmd == "clearpassword" && player.admin) {  
    if (superAdmins.indexOf(player.id) > -1) { room.setPassword(null); announce("A senha foi retirada pelo " + player.name); }  
    else whisper("Apenas membros do Staff podem retirar a senha", player.id);  
    return false;  
}  
if (cmd == "tt" && player.admin) {  
    if (room.getScores() == null) room.setCustomStadium(getMap());  
    else whisper("Não é possível mudar o mapa durante o jogo em andamento", player.id);  
    return false;  
}  
if (cmd == "treino" && player.admin) {  
    TTPractice = !TTPractice;  
    announce("O modo de treino foi " + (TTPractice ? "ativado" : "desativado") + " pelo " + player.name);  
    return false;  
}  
if (cmd == "rr" && player.admin) { room.stopGame(); room.startGame(); return false; }  
if (cmd == "calladmin") {  
    if (!bloquear_comando.includes(player.name)) {  
        room.sendAnnouncement("Denúncia enviada com sucesso.", player.id, 0x00FF00);  
        bloquear_comando.push(player.name);  
        var rep = fullCmd.substring(9);  
        setTimeout(function() {  
            var i = bloquear_comando.indexOf(player.name);  
            if (i > -1) bloquear_comando.splice(i, 1);  
        }, 60000);  
        if (WebHookURL) {  
            fetch(WebHookURL, { method: "POST", headers: { "Content-type": "application/json" },  
                body: JSON.stringify({ username: "Denúncias", content: "```" + player.name + " usou !calladmin\nMotivo: " + rep + "\nData: " + dataehora() + "```" })  
            }).catch(function(err) { console.error("[CALLADMIN]", err); });  
        }  
    } else announce("Você já chamou um admin, aguarde 60 segundos.", player.id, 0xFF0000);  
    return false;  
}  
if (cmd == "rv") { room.setPlayerAvatar(player.id, ""); announce("Você está sem avatar agora!", player.id, 0x00FF00, "normal", 2); return false; }  
if (cmd == "fila") {  
    if (specQueue.length == 0) {  
        whisper("📋 Fila de espera vazia.", player.id, 0xFFDB58, "normal", 0);  
    } else {  
        var msg = "📋 Fila (" + specQueue.length + "): ";  
        specQueue.forEach(function(id, idx) { var p = room.getPlayer(id); if (p) msg += (idx+1) + "º " + p.name + "  "; });  
        whisper(msg, player.id, 0xFFDB58, "normal", 0);  
    }  
    return false;  
}  
if (cmd == "iniciar" && player.admin) { room.startGame();  announce("Partida iniciada por " + player.name + "!", null, 0x00FF00, "normal", 2); return false; }  
if (cmd == "parar"   && player.admin) { room.stopGame();   announce("Partida terminada por " + player.name + "!", null, 0xFF0000, "normal", 2); return false; }  
if (cmd == "normal"  && player.admin) { room.setPlayerDiscProperties(player.id, { radius: 15, invMass: 20/30 }); return false; }  
if (cmd == "formiga"  && especial.includes(player.name)) { room.setPlayerDiscProperties(player.id, { radius: 1, invMass: 20/30 }); return false; }  
if (cmd == "fantasma" && especial.includes(player.name)) { room.setPlayerDiscProperties(player.id, { radius: 0, invMass: 20/30 }); return false; }  
if (cmd == "discord") {  
    announce("                                        ░█▀▀▄ ▀█▀ ░█▀▀▀█ ░█▀▀█ ░█▀▀▀█ ░█▀▀█ ░█▀▀▄ ", player.id, 0x9250FD, "normal", 2);  
    announce("                                        ░█░░█ ░█░ ░▀▀▀▄▄ ░█░░░ ░█░░░█ ░█▄▄▀ ░█░░█ ", player.id, 0x8466FD, "normal", 1);  
    announce("                                        ░█▄▄▀ ▄█▄ ░█▄▄▄█ ░█▄▄█ ░█▄▄▄█ ░█░░█ ░█▄▄▀ ", player.id, 0x7B73FD, "normal", 2);  
    announce("                                        💬 Discord Link: ➡ https://discord.gg/89qv96xfF ⬅", player.id, 0xF6FF43, "normal", 1);  
    return false;  
}  
if (cmd == "DISCORD" && player.admin) {  
    announce("                                        ░█▀▀▄ ▀█▀ ░█▀▀▀█ ░█▀▀█ ░█▀▀▀█ ░█▀▀█ ░█▀▀▄ ", null, 0x9250FD, "normal", 2);  
    announce("                                        ░█░░█ ░█░ ░▀▀▀▄▄ ░█░░░ ░█░░░█ ░█▄▄▀ ░█░░█ ", null, 0x8466FD, "normal", 1);  
    announce("                                        ░█▄▄▀ ▄█▄ ░█▄▄▄█ ░█▄▄█ ░█▄▄▄█ ░█░░█ ░█▄▄▀ ", null, 0x7B73FD, "normal", 2);  
    announce("                                        💬 Discord Link: ➡ https://discord.gg/89qv96xfF ⬅", null, 0xF6FF43, "normal", 1);  
    return false;  
}  
if (cmd == "DISCORD2" && player.admin) {  
    announce("staff " + player.name + ":        💬 Discord Link: ➡ https://discord.gg/89qv96xfF  ⬅", null, 0x00FF00, "normal", 2);  
    return false;  
}  
if (cmd == "bb") { room.kickPlayer(player.id, "Bye", false); return false; }  
if (cmd == "super") {  
    var names = superAdmins.map(function(id) { var p = room.getPlayer(id); return p ? p.name : null; }).filter(Boolean).join(", ");  
    whisper(names ? "Super Admins: " + names : "Não temos membros do Staff na sala", player.id);  
    return false;  
}  
if (cmd == "ajuda") {  
    whisper("[COMANDOS]: !registrar !login !stats !rank !cargo | !discord !rv !fila !super !bb | t [msg] | @@nome msg", player.id, 0xFFDB58, "normal", 2);  
    if (player.admin) whisper("[ADMIN]: !rr !swap !treino !iniciar !parar !calladmin !clearbans !setpassword !clearpassword !DISCORD !admin <senha>", player.id, 0xFFDB58, "normal", 2);  
    return false;  
}  

return false;

};

// ═══════════════════════════════════════════════════════════════════════════
//  GOL — elo só conta em 1v1
// ═══════════════════════════════════════════════════════════════════════════
room.onTeamGoal = function(team) {
if (map == "TT") {
if (team == 1) announce(game.serve != "null" ? "🔴 Ponto do Red! [Jogada Inválida]" : "🔴 Ponto do Red!");
if (team == 2) announce(game.serve != "null" ? "🔵 Ponto do Blue! [Jogada Inválida]" : "🔵 Ponto do Blue!");

var scores = room.getScores();  
    var winner = null;  

    if (scores.blue === 5 && scores.red < 4 || scores.blue > 5 && scores.blue - scores.red === 2) {  
        announce("🔵 Blue venceu o set pelo placar de " + scores.blue + "-" + scores.red + "!");  
        announce("🌎 HSA | PingPong 🏓");  
        winner = 2;  
    } else if (scores.red === 5 && scores.blue < 4 || scores.red > 5 && scores.red - scores.blue === 2) {  
        announce("🔴 Red venceu o set pelo placar de " + scores.red + "-" + scores.blue + "!");  
        announce("🌎 HSA | PingPong 🏓");  
        winner = 1;  
    }  

    if (winner !== null) {  
        eloAddResult(winner);  
        handleSetEnd(winner === 1 ? "blue" : "red");  
    }  
}

};

function handleSetEnd(loserColor) {
var loserTeamNum = loserColor == "red" ? 1 : 2;
setTimeout(function() {
room.stopGame();
var losers = room.getPlayerList().filter(function(p) { return p.team == loserTeamNum; });
losers.forEach(function(p) {
room.setPlayerTeam(p.id, 0);
if (!specQueue.includes(p.id)) specQueue.push(p.id);
whisper("⏳ Você perdeu e foi para a fila. Posição: " + (specQueue.indexOf(p.id) + 1), p.id, 0xFF8800, "bold", 1);
});

var nextId = null;  
    while (specQueue.length > 0) {  
        var candidateId = specQueue[0];  
        if (room.getPlayer(candidateId)) { nextId = specQueue.shift(); break; }  
        specQueue.shift();  
    }  

    if (nextId) {  
        var nextPlayer = room.getPlayer(nextId);  
        room.setPlayerTeam(nextId, loserTeamNum);  
        announce("🎮 " + nextPlayer.name + " entrou no lugar do time " + (loserColor == "red" ? "🔴 Red" : "🔵 Blue") + "!", null, 0x00FF00, "bold", 1);  
        specQueue.forEach(function(id, idx) { var p = room.getPlayer(id); if (p) whisper("⏳ Fila de espera - Posição: " + (idx+1), id, 0xFFDB58, "normal", 0); });  
    } else if (losers.length > 0) {  
        losers.forEach(function(p) {  
            var pl = room.getPlayer(p.id);  
            if (pl) {  
                room.setPlayerTeam(p.id, loserTeamNum);  
                var qi = specQueue.indexOf(p.id);  
                if (qi > -1) specQueue.splice(qi, 1);  
            }  
        });  
    }  
    setTimeout(function() { checkAutoStart(); }, 1000);  
}, 2000);

}

// ═══════════════════════════════════════════════════════════════════════════
//  FÍSICA PING PONG (original intacto)
// ═══════════════════════════════════════════════════════════════════════════
room.onPositionsReset = function() {
if (map == "TT" && game != null) {
game.pointScored = false; game.lastBounce = "null"; game.lastAction = "null"; game.netTouch = false;
if ((room.getScores().red + room.getScores().blue < 20 && Math.floor((room.getScores().red + room.getScores().blue) / 2) % 2 == 0) ||
(room.getScores().red + room.getScores().blue > 19 && (room.getScores().red + room.getScores().blue) % 2 == 0)) {
game.serve = "red";
} else game.serve = "blue";
var redPlayers  = room.getPlayerList().filter(function(p) { return p.team == 1; });
var bluePlayers = room.getPlayerList().filter(function(p) { return p.team == 2; });
if (redPlayers[0]  == undefined) game.serve = "blue";
if (bluePlayers[0] == undefined) game.serve = "red";
if (game.serve == "blue") {
room.setDiscProperties(0, { xspeed: 0, yspeed: 0, x: 300, y: 0 });
room.setDiscProperties(3, { xspeed: 0, yspeed: 0, x: 300, y: 6 });
}
}
};

room.onGameTick = function() {
if (map == "TT" && game != null) { updateGameStatus(); handleNetTouch(); tableTennisRef(); }
};

room.onPlayerBallKick = function(player) {
if (map == "TT" && game != null) {
if (game.serve != null) room.setDiscProperties(3, { x: 0, y: 250 });
game.dragBall = 0;
if (game.pointScored == false) {
if (game.serve == "red") {
if (player.team == 1) game.lastAction = "redKick";
if (player.team == 2) { game.scorePoint("red"); game.lastAction = "blueKick"; }
} else if (game.serve == "blue") {
if (player.team == 1) { game.scorePoint("blue"); game.lastAction = "redKick"; }
if (player.team == 2) game.lastAction = "blueKick";
} else {
if (player.team == 1) {
if (game.lastAction == "redKick" || game.lastAction == "blueKick" || game.lastAction == "blueTouch" || game.lastAction == "redTouch") game.scorePoint("blue");
game.lastAction = "redKick";
}
if (player.team == 2) {
if (game.lastAction == "blueKick" || game.lastAction == "redKick" || game.lastAction == "blueTouch" || game.lastAction == "redTouch") game.scorePoint("red");
game.lastAction = "blueKick";
}
}
}
}
};

room.onGamePause   = function() { var s = room.getScores(); if (s) room.sendAnnouncement("𝙅𝙊𝙂𝙊 𝙁𝙊𝙄 𝙋𝘼𝙐𝙎𝘼𝘿𝙊! 𝙋𝙇𝘼𝘾𝘼𝙍 𝙀𝘿: " + s.red + " 𝙀 𝘽𝙇𝙐𝙀 𝘾𝙊𝙈: " + s.blue, null, 0xFFFF00, "normal", 2); };
room.onGameUnpause = function() { room.sendAnnouncement("𝙊 𝙅𝙊𝙂𝙊 𝙁𝙊𝙄 𝘿𝙀𝙎𝙋𝘼𝙐𝙎𝘼𝘿𝙊!", null, 0xFFFF00, "normal", 2); };
room.onTeamVictory = function(scores) { sendDiscordWebhook(scores); room.sendAnnouncement("A gravação da partida foi enviada para o discord."); };

function tableTennisRef() {
if (game == null) return;
if (game.serve == "null") {
var closestDistance = 10000; var closestId = 0;
var sideTeam = room.getBallPosition().x < 0 ? 1 : 2;
var players = room.getPlayerList().filter(function(p) { return p.team == sideTeam; });
players.forEach(function(player) {
var d = pointDistance({ x: player.position.x, y: player.position.y }, room.getBallPosition());
if (d < closestDistance) { closestDistance = d; closestId = player.id; }
});
if (room.getPlayer(closestId) != null) {
if (room.getPlayer(closestId).position.y < room.getBallPosition().y - 6) {
if (room.getDiscProperties(0).invMass < 11) room.setDiscProperties(0, { invMass: 11.5 });
} else {
if (room.getDiscProperties(0).invMass > 11) room.setDiscProperties(0, { invMass: 10 });
}
}
} else {
if (room.getDiscProperties(0).invMass > 11) room.setDiscProperties(0, { invMass: 10 });
}

var TTplayers = room.getPlayerList();  
var TTballPosition = room.getBallPosition();  
var TTballRadius = game.ballRadius;  
var TTtriggerDistance = TTballRadius + 30 + 0.01;  

for (var i = 0; i < TTplayers.length; i++) {  
    var TTplayer = TTplayers[i];  
    if (TTplayer.position == null) continue;  
    var TTdistanceToBall = pointDistance(TTplayer.position, TTballPosition);  
    var TThadTouchedTheBall = TTplayersThatTouchedTheBall.has(TTplayer.id);  
    if (TTdistanceToBall < TTtriggerDistance) {  
        if (game.pointScored == false) {  
            if (game.serve == "null") { game.dragBall++; game.draggerId = TTplayer.id; }  
            else room.setDiscProperties(3, { x: 0, y: 250 });  
            if (TTplayer.team == 1) {  
                if (game.lastAction == "redBounce" && game.serve == "red") game.scorePoint("blue");  
                else if (game.lastAction == "redKick" && room.getBallPosition().x > -250 && game.serve == "red") resetRedServe();  
                else if (game.lastAction == "blueBounce" && game.serve == "blue") game.scorePoint(room.getBallPosition().x > -260 ? "blue" : "red");  
                else if ((game.lastAction == "redKick" || game.lastAction == "redTouch") && game.serve != "red") game.scorePoint("blue");  
                else if (((game.lastAction == "blueKick" || game.lastAction == "blueTouch") || game.serve == "blue") && game.serve != "red") game.scorePoint(room.getBallPosition().x > -260 ? "blue" : "red");  
            }  
            if (TTplayer.team == 2) {  
                if (game.lastAction == "blueBounce" && game.serve == "blue") game.scorePoint("red");  
                else if (game.lastAction == "blueKick" && room.getBallPosition().x < 250 && game.serve == "blue") resetBlueServe();  
                else if (game.lastAction == "redBounce" && game.serve == "red") game.scorePoint(room.getBallPosition().x < 260 ? "red" : "blue");  
                else if ((game.lastAction == "blueKick" || game.lastAction == "blueTouch") && game.serve != "blue") game.scorePoint("red");  
                else if (((game.lastAction == "redKick" || game.lastAction == "redTouch") || game.serve == "red") && game.serve != "blue") game.scorePoint(room.getBallPosition().x < 260 ? "red" : "blue");  
            }  
        }  
    }  
    if (!TThadTouchedTheBall) {  
        if (TTdistanceToBall < TTtriggerDistance) TTplayersThatTouchedTheBall.add(TTplayer.id);  
    } else {  
        if (TTdistanceToBall > TTtriggerDistance + 4) {  
            TTplayersThatTouchedTheBall.delete(TTplayer.id);  
            if (TTplayer.team == 1 && game.serve == "null") game.lastAction = "redTouch";  
            if (TTplayer.team == 2 && game.serve == "null") game.lastAction = "blueTouch";  
        }  
    }  
}  

if (game.pointScored == false) {  
    var TTdistanceToEdge = pointDistance({ x: 250, y: 80 }, room.getBallPosition());  
    var TTEdgetriggerDistance = TTballRadius + 0.01;  
    var edgeBounce = TTdistanceToEdge < TTEdgetriggerDistance;  
    TTdistanceToEdge = pointDistance({ x: -250, y: 80 }, room.getBallPosition());  
    if (TTdistanceToEdge < TTEdgetriggerDistance) edgeBounce = true;  
    if (room.getBallPosition().y == 74 || edgeBounce) {  
        if (game.serve != "null") {  
            if (game.serve == "red") {  
                if (room.getBallPosition().x > 0) {  
                    if (game.lastAction == "redBounce") {  
                        if (game.netTouch) { announce("Rede! Saque novamente!"); resetRedServe(); return false; }  
                        else game.serve = "null";  
                    } else game.scorePoint("blue");  
                }  
                if (room.getBallPosition().x < 0) {  
                    if (game.lastAction == "null") { resetRedServe(); return false; }  
                    else if (game.lastAction != "redKick") game.scorePoint("blue");  
                }  
            }  
            if (game.serve == "blue") {  
                if (room.getBallPosition().x < 0) {  
                    if (game.lastAction == "blueBounce") {  
                        if (game.netTouch) { announce("Rede! Saque novamente!"); resetBlueServe(); return false; }  
                        else game.serve = "null";  
                    } else game.scorePoint("red");  
                }  
                if (room.getBallPosition().x > 0) {  
                    if (game.lastAction == "null") { resetBlueServe(); return false; }  
                    else if (game.lastAction != "blueKick") game.scorePoint("red");  
                }  
            }  
        }  
        if (game.serve == "null") {  
            if (room.getBallPosition().x > 0 && (game.lastAction == "blueKick" || game.lastAction == "blueTouch")) game.scorePoint("red");  
            if (room.getBallPosition().x < 0 && (game.lastAction == "redKick" || game.lastAction == "redTouch")) game.scorePoint("blue");  
        }  
        if (room.getBallPosition().x < 0) {  
            game.lastAction = "redBounce";  
            if (game.lastBounce != "red") game.lastBounce = "red";  
            else game.scorePoint("blue");  
        }  
        if (room.getBallPosition().x > 0) {  
            game.lastAction = "blueBounce";  
            if (game.lastBounce != "blue") game.lastBounce = "blue";  
            else game.scorePoint("red");  
        }  
    }  
    if (room.getBallPosition().y == 179) {  
        if (game.lastAction == "redKick"  || game.lastAction == "redTouch"  || game.lastAction == "redBounce")  game.scorePoint("blue");  
        if (game.lastAction == "blueKick" || game.lastAction == "blueTouch" || game.lastAction == "blueBounce") game.scorePoint("red");  
        if (game.serve == "red"  && game.lastAction == "null") resetRedServe();  
        if (game.serve == "blue" && game.lastAction == "null") resetBlueServe();  
    }  
    if (game.dragBall == 20 && game.serve == "null") {  
        var dragger = room.getPlayer(game.draggerId);  
        if (dragger) {  
            if (dragger.team == 1) game.scorePoint("blue");  
            if (dragger.team == 2) game.scorePoint("red");  
        }  
    }  
}

}

function resetRedServe() {
if (TTPractice) return false;
room.setDiscProperties(0, { xspeed: 0, yspeed: 0, x: -300, y: 0 });
room.setDiscProperties(3, { xspeed: 0, yspeed: 0, x: -300, y: 6 });
var players = room.getPlayerList().filter(function(p) { return p.team == 1; });
if (players[0] != undefined) room.setPlayerDiscProperties(players[0].id, { xspeed: 0, yspeed: 0, x: -300, y: 50 });
game.netTouch = false; game.lastAction = "null"; game.lastBounce = "null"; game.dragBall = 0;
}

function resetBlueServe() {
if (TTPractice) return false;
room.setDiscProperties(0, { xspeed: 0, yspeed: 0, x: 300, y: 0 });
room.setDiscProperties(3, { xspeed: 0, yspeed: 0, x: 300, y: 6 });
var players = room.getPlayerList().filter(function(p) { return p.team == 2; });
if (players[0] != undefined) room.setPlayerDiscProperties(players[0].id, { xspeed: 0, yspeed: 0, x: 300, y: 50 });
game.netTouch = false; game.lastAction = "null"; game.lastBounce = "null"; game.dragBall = 0;
}

function handleNetTouch() {
if (game == null) return;
var netPosition  = { x: room.getDiscProperties(2).x, y: room.getDiscProperties(2).y };
var ballPosition = room.getBallPosition();
var distanceToNet = pointDistance(netPosition, ballPosition);
if (distanceToNet < game.ballRadius + 1 + 0.01 || (ballPosition.x >= -11 && ballPosition.x <= 11 && ballPosition.y >= 47)) {
if (!game.pointScored) game.netTouch = true;
}
}

function updateGameStatus() {
if (game == null) return;
game.time = Math.floor(room.getScores().time);
game.ballRadius = room.getDiscProperties(0).radius;
}

// ═══════════════════════════════════════════════════════════════════════════
//  UTILITÁRIOS
// ═══════════════════════════════════════════════════════════════════════════
function announce(msg, targetId, color, style, sound) {
if (color == null) color = 0xFFFD82;
if (style == null) style = "bold";
if (sound == null) sound = 0;
room.sendAnnouncement(msg, targetId, color, style, sound);
console.log("Announce: " + msg);
}
function whisper(msg, targetId, color, style, sound) {
if (color == null) color = 0x66C7FF;
if (style == null) style = "normal";
if (sound == null) sound = 0;
room.sendAnnouncement(msg, targetId, color, style, sound);
if (room.getPlayer(targetId) != null) console.log("Whisper -> " + room.getPlayer(targetId).name + ": " + msg);
}
function pointDistance(p1, p2) {
var d1 = p1.x - p2.x, d2 = p1.y - p2.y;
return Math.sqrt(d1 * d1 + d2 * d2);
}
function sleep(time) { return new Promise(function(resolve) { setTimeout(resolve, time); }); }
function multiplas_abas(player) {
conns.push([player.id, player.name, player.auth, player.conn]);
playerConn[player.id] = player.conn;
if (room.getPlayerList().filter(function(p) { return playerConn[p.id] == player.conn; }).length > 1)
room.kickPlayer(room.getPlayerList().filter(function(p) { return playerConn[p.id] == player.conn; })[1].id, "Você já está nessa sala em outra aba, feche a outra aba.", false);
}
function sendAnnouncementToDiscord(message) {
var logURL = "";
if (!logURL) return;
fetch(logURL, { method: "POST", headers: { "Content-type": "application/json" },
body: JSON.stringify({ username: "CameraMan", content: message })
}).catch(function(err) { console.error("[DISCORD LOG ERROR]", err); });
}
function sendDiscordWebhook(scores) {
if (!webhookURL) return;
try {
const recording = room.stopRecording();
if (!recording) return;
const form = new FormData();
form.append("arquivo", new Blob([recording], { type: "text/plain" }), "HBReplay.hbr2");
fetch(webhookURL, { method: "POST", body: form }).catch(function(err) { console.error("[REPLAY WEBHOOK ERROR]", err); });
} catch (err) { console.error("[SEND REPLAY ERROR]", err); }
}
function getDateInfo() {
let data = new Date(),
dia = data.getDate().toString().padStart(2, '0'),
mes = (data.getMonth() + 1).toString().padStart(2, '0'),
ano = data.getFullYear(),
horas = data.getHours().toString().padStart(2, '0'),
minutos = data.getMinutes().toString().padStart(2, '0'),
segundos = data.getSeconds().toString().padStart(2, '0');
return `${dia} do ${mes} de ${ano}, às ${horas}:${minutos}:${segundos}`;
}
function dataehora() {
let data = new Date(),
dia = data.getDate().toString().padStart(2, '0'),
mes = (data.getMonth() + 1).toString().padStart(2, '0'),
ano = data.getFullYear(),
horas = data.getHours().toString().padStart(2, '0'),
minutos = data.getMinutes().toString().padStart(2, '0'),
segundos = data.getSeconds().toString().padStart(2, '0');
return `${dia}/${mes} de ${ano}, às ${horas}:${minutos} e ${segundos} segundos`;
}
function getMap() {
    var map = `{"name":"HSA Ping Pong","canBeStored": false,"width":480,"height":200,"cameraWidth":0,"cameraHeight":0,"maxViewWidth":0,"cameraFollow":"ball","spawnDistance":280,"redSpawnPoints":[[-300,50],[-420,50]],"blueSpawnPoints":[[300,50],[420,50]],"canBeStored":false,"kickOffReset":"full","bg":{"color":"454C5E","height":200,"width":480,"cornerRadius":0,"kickOffRadius":0},"traits":{"ballArea":{"vis":false,"bCoef":1,"cMask":["ball"]},"goalPost":{"radius":8,"invMass":0,"bCoef":0.5},"goalNet":{"vis":true,"bCoef":0.1,"cMask":["ball"]},"kickOffBarrier":{"vis":false,"bCoef":0.1,"cGroup":["redKO","blueKO"],"cMask":["red","blue"]}},"vertexes":[{"x":-250,"y":82.5,"cMask":["ball"],"color":"000000","bias":0},{"x":250,"y":82.5,"cMask":["ball"],"color":"000000","bias":0},{"x":-250,"y":84,"cMask":["ball"],"color":"000000","bias":0},{"x":250,"y":84,"cMask":["ball"],"color":"000000","bias":0},{"x":-250,"y":80,"bCoef":1,"cMask":["ball"],"color":"2EA0E4","bias":10},{"x":250,"y":80,"bCoef":1,"cMask":["ball"],"color":"2EA0E4","bias":10},{"x":-250,"y":85.5,"cMask":["ball"],"color":"000000","bias":0},{"x":250,"y":85.5,"cMask":["ball"],"color":"000000","bias":0},{"x":-250,"y":87,"cMask":["ball"],"color":"000000","bias":0},{"x":250,"y":87,"cMask":["ball"],"color":"000000","bias":0},{"x":0,"y":50,"bCoef":0.1,"cMask":["ball","red","blue"],"bias":0},{"x":0,"y":93,"bCoef":0.1,"cMask":["ball","red","blue"],"bias":0},{"x":220,"y":85,"cMask":["c3"],"bias":0},{"x":220,"y":184,"cMask":["c3"],"bias":0},{"x":-220,"y":85,"cMask":["c3"],"bias":0},{"x":-220,"y":184,"cMask":["c3"],"bias":0},{"x":-218,"y":85,"cMask":["c3"]},{"x":-218,"y":184,"cMask":["c3"]},{"x":-216,"y":85,"cMask":["c3"]},{"x":-216,"y":184,"cMask":["c3"]},{"x":218,"y":85,"cMask":["c3"]},{"x":218,"y":184,"cMask":["c3"]},{"x":216,"y":85,"cMask":["c3"]},{"x":216,"y":184,"cMask":["c3"]},{"x":90,"y":85,"cMask":["ball"]},{"x":90,"y":160,"cMask":["c3"]},{"x":-90,"y":85,"cMask":["ball"]},{"x":-90,"y":160,"cMask":["c3"]},{"x":-92,"y":85,"cMask":["c3"]},{"x":-92,"y":160,"cMask":["c3"]},{"x":-88,"y":85,"cMask":["c3"]},{"x":-88,"y":160,"cMask":["c3"]},{"x":92,"y":85,"cMask":["c3"]},{"x":92,"y":160,"cMask":["c3"]},{"x":88,"y":85,"cMask":["c3"]},{"x":88,"y":160,"cMask":["c3"]},{"x":40,"y":160,"cMask":["c3"]},{"x":140,"y":160,"cMask":["c3"]},{"x":-40,"y":160,"cMask":["c3"]},{"x":-140,"y":160,"cMask":["c3"]},{"x":-40,"y":162,"cMask":["c3"]},{"x":-140,"y":162,"cMask":["c3"]},{"x":-40,"y":164,"cMask":["c3"]},{"x":-140,"y":164,"cMask":["c3"]},{"x":40,"y":162,"cMask":["c3"]},{"x":140,"y":162,"cMask":["c3"]},{"x":40,"y":164,"cMask":["c3"]},{"x":140,"y":164,"cMask":["c3"]},{"x":-135,"y":162,"cMask":["c3"]},{"x":-135,"y":174,"cMask":["c3"]},{"x":135,"y":162,"cMask":["c3"]},{"x":135,"y":174,"cMask":["c3"]},{"x":45,"y":162,"cMask":["c3"]},{"x":45,"y":174,"cMask":["c3"]},{"x":-45,"y":162,"cMask":["c3"]},{"x":-45,"y":174,"cMask":["c3"]},{"x":-580,"y":185,"cMask":["ball","red","blue"],"color":"ffffff","bias":20},{"x":580,"y":185,"cMask":["ball","red","blue"],"color":"ffffff","bias":20},{"x":-580,"y":187,"cMask":["ball","red","blue"],"color":"ffffff"},{"x":580,"y":187,"cMask":["ball","red","blue"],"color":"ffffff"},{"x":5,"y":53,"bCoef":0.1,"cMask":["ball","red","blue"],"bias":5,"vis":false},{"x":5,"y":85,"bCoef":0.1,"cMask":["ball","red","blue"],"bias":5,"vis":false},{"x":-5,"y":53,"bCoef":0.1,"cMask":["ball","red","blue"],"bias":-5,"vis":false},{"x":-5,"y":85,"bCoef":0.1,"cMask":["ball","red","blue"],"bias":-5,"vis":false},{"x":-250,"y":89,"cMask":["ball"],"color":"000000","bias":0},{"x":250,"y":89,"cMask":["ball"],"color":"000000","bias":0},{"x":0,"y":220,"bCoef":0,"cMask":["red","blue"],"vis":false},{"x":0,"y":-200,"bCoef":0,"cMask":["red","blue"],"vis":false},{"x":250,"y":89,"bCoef":1,"cMask":["ball"],"bias":20},{"x":250,"y":110,"bCoef":1,"cMask":["ball"],"bias":20},{"x":220,"y":110,"bCoef":1,"cMask":["ball"]},{"x":-250,"y":110,"bCoef":1,"cMask":["ball"],"bias":20},{"x":-250,"y":89,"bCoef":1,"cMask":["ball"],"bias":20}],"segments":[{"v0":0,"v1":1,"color":"18181A","cMask":["ball"],"bias":0,"y":82.5},{"v0":2,"v1":3,"color":"18181A","cMask":["ball"],"bias":0,"y":84},{"v0":4,"v1":5,"color":"2EA0E4","bCoef":1,"cMask":["ball"],"bias":10},{"v0":6,"v1":7,"color":"18181A","cMask":["ball"],"bias":0,"y":85.5},{"v0":8,"v1":9,"color":"18181A","cMask":["ball"],"bias":0,"y":87},{"v0":10,"v1":11,"color":"18181A","bCoef":0.1,"cMask":["ball","red","blue"],"bias":0,"x":0},{"v0":12,"v1":13,"color":"18181A","cMask":["c3"],"bias":0,"x":220},{"v0":14,"v1":15,"color":"18181A","cMask":["c3"],"bias":0,"x":-220},{"v0":16,"v1":17,"color":"18181A","cMask":["c3"],"bias":0,"x":-218},{"v0":18,"v1":19,"color":"18181A","cMask":["c3"],"bias":0,"x":-216},{"v0":20,"v1":21,"color":"18181A","cMask":["c3"],"bias":0,"x":218},{"v0":22,"v1":23,"color":"18181A","cMask":["c3"],"bias":0,"x":216},{"v0":24,"v1":25,"color":"18181A","cMask":["c3"],"bias":0,"x":90},{"v0":26,"v1":27,"color":"18181A","cMask":["c3"],"bias":0,"x":-90},{"v0":28,"v1":29,"color":"18181A","cMask":["c3"],"bias":0,"x":-92},{"v0":30,"v1":31,"color":"18181A","cMask":["c3"],"bias":0,"x":-88},{"v0":32,"v1":33,"color":"18181A","cMask":["c3"],"bias":0,"x":92},{"v0":34,"v1":35,"color":"18181A","cMask":["c3"],"bias":0,"x":88},{"v0":36,"v1":37,"color":"18181A","cMask":["c3"],"bias":0},{"v0":39,"v1":38,"color":"18181A","cMask":["c3"],"bias":0},{"v0":41,"v1":40,"color":"18181A","cMask":["c3"],"bias":0,"y":162},{"v0":43,"v1":42,"color":"18181A","cMask":["c3"],"bias":0,"y":164},{"v0":44,"v1":45,"color":"18181A","cMask":["c3"],"bias":0,"y":162},{"v0":46,"v1":47,"color":"18181A","cMask":["c3"],"bias":0,"y":164},{"v0":48,"v1":49,"color":"18181A","cMask":["c3"],"bias":0,"x":-135},{"v0":50,"v1":51,"color":"18181A","cMask":["c3"],"bias":0,"x":135},{"v0":52,"v1":53,"color":"18181A","cMask":["c3"],"bias":0,"x":45},{"v0":54,"v1":55,"color":"18181A","cMask":["c3"],"bias":0,"x":-45},{"v0":56,"v1":57,"color":"ffffff","cMask":["ball","red","blue"],"bias":20,"y":185},{"v0":58,"v1":59,"color":"ffffff","cMask":["ball","red","blue"],"bias":0,"y":187},{"v0":60,"v1":61,"vis":false,"color":"18181A","bCoef":0.1,"cMask":["ball","red","blue"],"bias":5,"x":5},{"v0":62,"v1":63,"vis":false,"color":"18181A","bCoef":0.1,"cMask":["ball","red","blue"],"bias":-5,"x":-5},{"v0":64,"v1":65,"color":"18181A","cMask":["ball"],"bias":0,"y":89},{"v0":66,"v1":67,"vis":false,"bCoef":0,"cMask":["red","blue"]},{"v0":68,"v1":69,"vis":false,"color":"2EA0E4","bCoef":1,"cMask":["ball"],"bias":20},{"v0":71,"v1":72,"vis":false,"color":"2EA0E4","bCoef":1,"cMask":["ball"],"bias":20},{"v0":69,"v1":71,"vis":false,"color":"2EA0E4","bCoef":1,"cMask":["ball"],"bias":20}],"goals":[{"p0":[-5,300],"p1":[-5,320],"team":"red"},{"p0":[5,300],"p1":[5,320],"team":"blue"}],"discs":[{"radius":6,"invMass":10,"pos":[-300,0],"bCoef":0.95,"cMask":["all"],"cGroup":["ball","kick","score"],"damping":0.985,"gravity":[0,0.18]},{"radius":0,"invMass":1,"pos":[0,310],"color":"000000","cMask":["c2"],"cGroup":["score"],"damping":0.99},{"radius":1,"invMass":0,"pos":[0,50],"color":"000000","bCoef":0.1,"cMask":["ball","red","blue"]},{"radius":0,"invMass":0,"pos":[-300,6],"bCoef":0,"cMask":["ball"]},{"radius":6,"invMass":0,"pos":[-135,177],"color":"18181A","cMask":["c3"],"damping":0},{"radius":6,"invMass":0,"pos":[135,177],"color":"18181A","cMask":["c3"],"damping":0},{"radius":6,"invMass":0,"pos":[45,177],"color":"18181A","cMask":["c3"],"damping":0},{"radius":6,"invMass":0,"pos":[-45,177],"color":"18181A","cMask":["c3"],"damping":0}],"planes":[{"normal":[0,-1],"dist":-185,"cMask":["ball","red","blue"],"_data":{"extremes":{"normal":[0,-1],"dist":-185,"canvas_rect":[-971,-380,972,380],"a":[-971,185],"b":[972,185]}}},{"normal":[0,1],"dist":-200,"bCoef":0,"cMask":["red","blue"],"_data":{"extremes":{"normal":[0,1],"dist":-200,"canvas_rect":[-971,-380,972,380],"a":[-971,-200],"b":[972,-200]}}},{"normal":[-1,0],"dist":-580,"bCoef":1,"cMask":["ball"],"_data":{"extremes":{"normal":[-1,0],"dist":-580,"canvas_rect":[-971,-380,972,380],"a":[580,-380],"b":[580,380]}}},{"normal":[1,0],"dist":-580,"bCoef":1,"cMask":["ball"],"_data":{"extremes":{"normal":[1,0],"dist":-580,"canvas_rect":[-971,-380,972,380],"a":[-580,-380],"b":[-580,380]}}}],"joints":[],"playerPhysics":{"radius":30,"bCoef":0.1,"kickingAcceleration":0.5,"acceleration":0.3,"damping":0.9,"kickStrength":1.1,"invMass":0.001,"kickingDamping":0.9},"ballPhysics":"disc0"}`;
    return map;
}

}).catch(function(err) {
    console.error("[FATAL] Falha ao inicializar haxball.js:", err);
    process.exit(1);
});
