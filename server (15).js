// 초식인 척: 온라인 게임 서버. `npm install` 뒤 `npm start`로 실행한다.
// 방과 게임은 메모리에만 있어서 서버가 다시 켜지면 진행 중인 방은 사라진다.
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const { WebSocketServer } = require("ws"), { hide } = require("./filter.js");
const CORE = fs.readFileSync(path.join(__dirname, "core.js"), "utf8");
const PORT = process.env.PORT || 3000, MAX_ROOMS = +process.env.MAX_ROOMS || 40, FAST = +process.env.FAST || 1;
const SKINS = 11, SIZES = [6, 8, 10], TICK = 50, SEND = 2; // 0.1초마다 화면을 보낸다

// 방마다 게임 규칙을 따로 하나씩 갖는다
const engine = () => new Function(CORE + `;return {ROLE,ST,BELL,hit,dist,los,sees,alive,newGame,step,meet,meetStep,nextTurn,speak,kill,skill,clean,land,finish,taskAt,slip,slipP,win,total,done,placeOf,scrap,
  get G(){return G},set ev(f){EV=f}}`)();
const rooms = new Map(), CH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => { let c; do c = Array.from({ length: 5 }, () => CH[crypto.randomInt(CH.length)]).join(""); while (rooms.has(c)); return c; };
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const BOTS = ["감자", "보리", "단추", "호두", "수수", "참깨", "두부", "장군", "삼월", "콩이", "모래", "구름"];
const tell = (m, o) => { if (m.ws?.readyState === 1 && m.ws.bufferedAmount < 2e5) m.ws.send(JSON.stringify(o)); };
const on = m => m.ws?.readyState === 1;

// ---------- 대기실 ----------
function lobbyMsg(r) { return { k: "lobby", code: r.code, name: r.name, open: r.open, size: r.size, host: r.host, cd: r.cd, who: r.members.map(m => ({ id: m.id, n: m.n, look: m.look, back: m.back })), chat: r.chat.slice(-40) }; }
const lobby = r => { for (const m of r.members) if (m.back) tell(m, { ...lobbyMsg(r), me: m.id }); };
const freeSkin = r => shuffle([...Array(SKINS).keys()].filter(i => !r.members.some(m => m.look === i)))[0];
function join(r, ws, name, look) {
  let n = hide(clean(name, 6)) || "손님", k = 2; const base = n.slice(0, 5), used = r.members.map(m => m.n); while (used.includes(n)) n = base + k++;
  const m = { id: ++r.seq, tok: crypto.randomBytes(16).toString("base64url"), n, look: Number.isInteger(look) && look >= 0 && look < SKINS && !r.members.some(x => x.look === look) ? look : freeSkin(r), ws, back: true, gone: 0, last: 0, seat: -1 };
  r.members.push(m); r.host ??= m.id; ws.r = r; ws.m = m; tell(m, { k: "in", code: r.code, tok: m.tok }); r.cd = 0; lobby(r); return m;
}
function drop(r, m, kicked) {
  r.members = r.members.filter(x => x !== m); if (r.phase !== "lobby" && m.seat >= 0 && r.e) { const p = r.e.G.P[m.seat]; p.bot = true; p.goal = null; p.way = []; }
  if (kicked) tell(m, { k: "out" }); if (m.ws) m.ws.r = m.ws.m = null; if (r.host === m.id) r.host = (r.members.find(on) || r.members[0])?.id; if (!r.members.length) rooms.delete(r.code); else { r.cd = 0; if (r.phase === "lobby") lobby(r); }
}

// ---------- 게임 ----------
// 각자 화면에서는 자기가 0번이 되도록 번호를 돌려서 보낸다
const N = r => r.e.G.P.length, to = (r, m, id) => id < 0 ? id : (id - m.seat + N(r)) % N(r), from = (r, m, id) => (id + m.seat) % N(r);
function start(r) {
  const e = r.e = engine(), used = r.members.map(m => m.n), names = shuffle(BOTS.filter(n => !used.includes(n))), looks = shuffle([...Array(SKINS).keys()].filter(i => !r.members.some(m => m.look === i)));
  const who = shuffle([...r.members.map(m => ({ m, n: m.n, look: m.look })), ...Array.from({ length: r.size - r.members.length }, () => ({ n: names.pop(), look: looks.pop() }))]);
  e.ev = (k, a, b) => event(r, k, a, b); e.newGame(r.size, "any", who.map(({ n, look }) => ({ n, look })));
  who.forEach(({ m }, i) => { e.G.P[i].bot = !m; if (m) { m.seat = i; m.back = false; m.pos = 0; } });
  r.cd = 0; phase(r, "role", 3.2);
}
function phase(r, p, sec) { r.phase = p; r.until = Date.now() + sec * 1000 / FAST; const G = r.e.G;
  if (p === "meal") { let end = 0; r.meal = { t: 0, ev: e2(r).map(p => ({ p, k: 0 })) }; for (const m of r.members) { const q = G.P[m.seat]; if (!q) continue; m.food = food(q); end = Math.max(end, m.food.end); } r.meal.end = Math.max(14.4, end); r.until = Date.now() + r.meal.end * 1000 / FAST; }
  for (const m of r.members) sync(r, m); }
const e2 = r => r.e.alive().filter(p => p.bot);
function food(q) { const W = q.team === "W", live = q.alive, hu = q.killer ? q.hun / 100 : W ? .45 : 0, n = live ? W ? 10 + Math.round(hu * 4) : 10 : 0, nt = []; let t = 2.6; for (let i = 0; i < n; i++) { nt.push(+t.toFixed(2)); t += W ? .72 + Math.random() * (.95 - hu * .25) : 1.2; } return { nt, end: t + .6 }; }
// 장면이 바뀔 때 필요한 것 전부
function sync(r, m) {
  const e = r.e, G = e.G, me = G.P[m.seat]; if (!me || m.back) return; const over = r.phase === "over", mate = p => p === me || over || me.team === "W" && p.team === "W", M = G.M, T = i => to(r, m, i);
  const P = []; for (const p of G.P) P[T(p.id)] = { n: p.n, look: p.look, alive: r.phase === "play" ? (me.alive && p !== me ? !r.known.includes(p.id) : p.alive) : p.alive, ...(mate(p) ? { role: p.role, team: p.team, killer: p.killer } : {}), ...(over ? { ate: p.ate } : {}) };
  tell(m, { k: "scene", ph: r.phase, code: r.code, day: G.day, over: G.over, P, me: { x: me.x, y: me.y, tasks: me.tasks.map(t => [t.s, t.done]), bell: me.bell, hun: me.hun, gave: Object.keys(me.gave).map(i => T(+i)) }, food: r.phase === "meal" ? { ...m.food, end: r.meal.end } : null, left: Math.max(0, r.until - Date.now()) / 1000,
    M: M ? { by: T(M.by), body: M.body ? { id: T(M.body.id), x: M.body.x, y: M.body.y } : null, place: M.place, t: M.t, len: M.len, hold: r.phase === "hold", chat: M.chat.map(c => ({ i: T(c.i), x: c.x })), v: votes(r, m), res: M.res ? { c: Object.fromEntries(Object.entries(M.res.c).map(([k, n]) => [T(+k), n])), out: T(M.res.out), drag: T(M.res.drag) } : null } : null });
}
const votes = (r, m) => Object.fromEntries(Object.entries(r.e.G.M.votes).map(([i, v]) => [to(r, m, +i), +i === m.seat ? to(r, m, v) : -9]));
const talk = r => { const M = r.e.G.M; for (const m of r.members) if (!m.back) tell(m, { k: "chat", chat: M.chat.map(c => ({ i: to(r, m, c.i), x: c.x })), v: votes(r, m), t: M.t, len: M.len }); };
// 사건은 알아도 되는 사람에게만 보낸다
function event(r, k, a, b) {
  const e = r.e, G = e.G; if (k === "chat") return void (r.talk = true); if (k === "meet") { r.known = G.P.filter(p => !p.alive).map(p => p.id); return phase(r, "hold", 2.1); }
  if (k === "result") { r.known = G.P.filter(p => !p.alive).map(p => p.id); return phase(r, "result", 4.4); } if (k === "over") return void (r.ending = true);
  for (const m of r.members) { const me = G.P[m.seat]; if (!me || m.back) continue; const T = p => p?.id === undefined ? p : to(r, m, p.id), see = p => p === me || !me.alive || e.sees(me, p), say = (x, y) => tell(m, { k: "ev", e: k, a: x, b: y });
    if (k === "die") { const by = b >= 0 ? G.P[b] : null; if (a === me) say(0, by ? T(by) : b); else if (by === me) say(T(a), 0); else if (me.alive && (me.role === "wol" || b === -2 && me.team === "W")) say(T(a), by ? T(by) : b); if (me.role === "wol") tell(m, { k: "ate", ate: G.ate.map(o => ({ id: to(r, m, o.id), x: o.x, y: o.y, by: to(r, m, o.by) })) }); }
    else if (k === "block") { if (a === me || b === me || see(a)) say(T(a), see(b) || a === me ? T(b) : -1); }
    else if (k === "curse") { say(a); tell(m, { k: "tasks", tasks: me.tasks.map(t => [t.s, t.done]) }); } else if (k === "dark" || k === "cry") say(see(a) ? T(a) : -1);
    else if (k === "roar") { if (a === me || see(a) || me.froz > 0) say(T(a)); } else if (k === "rumble") { if (me.alive && (a === me || e.dist(a, me) < 240)) say(T(a)); }
    else if (k === "fly" || k === "hide" || k === "task" || k === "hungry") { if (a === me) say(0, typeof b === "number" ? b : undefined); }
    else if (k === "clean") { if (a === me || see(a)) tell(m, { k: "ev", e: k, a: T(a), b: { id: to(r, m, b.id), x: b.x, y: b.y } }); } else if (k === "slip") say(T(a), b); else if (k === "shield") { if (b === me || !me.alive) say(T(a), T(b)); } }
}
// 보이는 것만 담은 화면
function snap(r, m) {
  const e = r.e, G = e.G, me = G.P[m.seat]; if (!me || m.back) return; const f = n => Math.round(n), P = [];
  for (const p of G.P) { if (p === me) continue; if (me.alive ? !p.alive || !e.sees(me, p) : false) continue; P.push([to(r, m, p.id), f(p.x), f(p.y), p.dir, p.mvT > Date.now() || p.bot && p.mv > 0 ? 1 : 0, (p.fly > 0 ? 1 : 0) | (p.curl > 0 ? 2 : 0) | (p.hide > 0 ? 4 : 0) | (p.froz > 0 ? 8 : 0) | (p.hun >= 85 ? 16 : 0) | (!me.alive && p.shield ? 32 : 0) | (!me.alive && !p.alive ? 64 : 0)]); }
  tell(m, { k: "s", tt: +G.tt.toFixed(1), dk: +G.dark.toFixed(1), cry: G.cry, pr: f(e.done() / Math.max(1, e.total()) * 100), me: [me.cd, me.sk, me.cl, me.hun, me.dash, me.curl, me.hide, me.fly, me.froz, me.stv].map(x => +x.toFixed(2)), P, b: G.bodies.filter(b => !me.alive || e.sees(me, b)).map(b => [to(r, m, b.id), f(b.x), f(b.y)]), f: G.fe.filter(x => !me.alive || e.dist(x, me) < 420 && e.sees(me, x)).map(x => [f(x.x), f(x.y), +x.a.toFixed(2), +(G.t - x.t).toFixed(1), x.id]) });
}
const warp = (r, m) => { const p = r.e.G.P[m.seat]; m.pos = Date.now(); tell(m, { k: "tp", x: p.x, y: p.y }); };
function tick(r) {
  const now = Date.now(); r.n = (r.n || 0) + 1;
  for (const m of [...r.members]) if (!on(m)) { m.gone ||= now; if (now - m.gone > (r.phase === "lobby" ? 12000 : 90000)) drop(r, m); }
  if (!r.members.some(on)) { r.empty ||= now; if (now - r.empty > 120000) rooms.delete(r.code); } else r.empty = 0;
  if (r.phase === "lobby") {
    const full = r.members.length + r.fill >= r.size && r.members.every(m => m.back && on(m)); if (full && !r.cd) { r.cd = 5; r.at = now; lobby(r); } else if (!full && r.cd) { r.cd = 0; lobby(r); }
    if (r.cd) { const left = 5 - Math.floor((now - r.at) * FAST / 1000); if (left <= 0) start(r); else if (left !== r.cd) { r.cd = left; lobby(r); } } return;
  }
  const e = r.e, G = e.G, dt = TICK / 1000 * FAST;
  for (const m of r.members) { const p = G.P[m.seat]; if (p) { const b = !on(m); if (b !== p.bot) { p.bot = b; p.goal = null; p.way = []; p.vx = p.vy = 0; } } }
  if (r.phase === "role") { if (now > r.until) phase(r, "meal"); }
  else if (r.phase === "meal") { r.meal.t += dt; for (const q of r.meal.ev) { if (r.meal.t >= 2.4 + q.k * 1.2 + (q.p.id % 5) * .13 && q.k < 9) { q.k++; if (q.p.alive && Math.random() < e.slipP(q.p)) e.slip(q.p); } } if (now > r.until) phase(r, "play", 0); }
  else if (r.phase === "play") { const fly = r.members.map(m => G.P[m.seat]?.fly > 0); e.step(dt); r.members.forEach((m, i) => { if (fly[i] && !(G.P[m.seat].fly > 0)) warp(r, m); }); if (r.phase === "play" && !r.ending && r.n % SEND === 0) for (const m of r.members) snap(r, m); }
  else if (r.phase === "hold") { if (now > r.until) phase(r, "meet", 0); }
  else if (r.phase === "meet") { e.meetStep(dt); if (r.talk && r.phase === "meet") { r.talk = false; talk(r); } }
  else if (r.phase === "result") { if (now > r.until) { e.nextTurn(); if (!r.ending) phase(r, "news", 3); } }
  else if (r.phase === "news") { if (now > r.until) phase(r, "meal"); }
  else if (r.phase === "over") { if (now > r.until || r.members.every(m => m.back)) { r.phase = "lobby"; r.e = null; r.fill = 0; r.chat = []; for (const m of r.members) { m.back = true; m.seat = -1; } r.cd = 0; lobby(r); } }
  if (r.ending) { r.ending = false; phase(r, "over", 60); }
}
setInterval(() => { for (const r of [...rooms.values()]) try { tick(r); } catch (e) { console.error("방 오류", r.code, e); for (const m of r.members) tell(m, { k: "out", why: "게임에 문제가 생겨 방을 닫았어요." }); rooms.delete(r.code); } }, TICK);

// ---------- 받은 것 처리 ----------
const list = () => [...rooms.values()].filter(r => r.open && r.members.some(on)).slice(0, 60).map(r => ({ code: r.code, name: r.name, n: r.members.length, size: r.size, play: r.phase !== "lobby" })).sort((a, b) => a.play - b.play || b.n / b.size - a.n / a.size);
const act = {
  move(r, m, d) { const p = r.e.G.P[m.seat], e = r.e; if (r.phase !== "play" || !p) return; const x = +d.x, y = +d.y, now = Date.now(); if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const gap = Math.min(.6, (now - (m.pos || now)) / 1000), sp = 178 * (p.dash > 0 ? p.role === "chi" ? 1.9 : 1.65 : 1) * (p.alive ? p.role === "slo" ? .82 : 1 : 1.25) * (p.fly > 0 ? 1.45 : 1) * FAST, D = Math.hypot(x - p.x, y - p.y), still = p.curl > 0 || p.froz > 0 || p.role === "slo" && p.hide > 0;
    if (D > (still ? 14 : sp * gap * 1.35 + 26) || p.alive && !(p.fly > 0) && e.hit(x, y, 11)) return warp(r, m); m.pos = now; if (D > .5) { p.mvT = now + 220; if (Math.abs(x - p.x) > .5) p.dir = x < p.x ? -1 : 1; } p.x = Math.max(20, Math.min(2796, x)); p.y = Math.max(20, Math.min(1916, y)); },
  act(r, m, d) { const e = r.e, G = e.G, p = G.P[m.seat]; if (r.phase !== "play" || !p || p.froz > 0) return;
    if (d.a === "k" && p.killer) { if (e.kill(p, 105) && !r.ending) warp(r, m); } else if (d.a === "s") { const x = p.x, y = p.y; if (e.skill(p) && (p.x !== x || p.y !== y)) warp(r, m); } else if (d.a === "c") e.clean(p);
    else if (d.a === "m" && p.alive && p.fly <= 0) { const b = G.bodies.find(b => e.dist(b, p) < 135 && e.los(b, p)); if (b) e.meet(p, b); else if (p.bell && e.dist(p, e.BELL) < 125 && G.tt > 10) { p.bell = 0; e.meet(p, null); } } },
  done(r, m, d) { const e = r.e, p = e.G.P[m.seat], now = Date.now(); if (r.phase !== "play" || !p || p.team !== "A") return; const t = p.tasks[d.i]; if (!t || t.done || e.dist(e.ST[t.s], p) > 110 || now - (m.did || 0) < 1000) return; m.did = now; e.finish(p, t); },
  slip(r, m) { const p = r.e.G.P[m.seat], now = Date.now(); if (r.phase !== "meal" || !p?.alive || now - (m.sl || 0) < 250) return; m.sl = now; r.e.slip(p); },
  vote(r, m, d) { const G = r.e.G, M = G.M, p = G.P[m.seat]; if (r.phase !== "meet" || !p?.alive || M.votes[p.id] !== undefined || !Number.isInteger(d.v)) return; const v = d.v < 0 ? -1 : from(r, m, d.v); if (v >= 0 && !G.P[v]?.alive) return; M.votes[p.id] = v; r.talk = true; },
  say(r, m, d) { const now = Date.now(); if (now - m.last < 700) return; let x = hide(clean(d.x, 80)); if (!x) return; m.last = now;
    if (r.phase === "lobby") { r.chat.push({ n: m.n, x }); if (r.chat.length > 60) r.chat.shift(); return lobby(r); }
    const G = r.e.G; if (r.phase !== "meet" || !G.P[m.seat]?.alive) return; const o = {}; if (["where", "sus", "saw", "meal", "ok"].includes(d.o) && Number.isInteger(d.t)) { const t = from(r, m, d.t), n = G.P[t]; if (!n?.alive || t === m.seat) return; o.k = d.o; o.t = t; } r.e.speak(x, o, m.seat); if (G.M.chat.length > 200) G.M.chat.shift(); r.talk = true; },
  sniff(r, m, d) { const G = r.e.G, M = G.M, p = G.P[m.seat]; if (r.phase !== "meet" || p?.role !== "dog" || !p.alive || !Number.isInteger(d.v)) return; M.sn ??= {}; if (M.sn[m.seat] !== undefined) return; const t = from(r, m, d.v); if (!G.P[t] || t === m.seat) return; M.sn[m.seat] = t; tell(m, { k: "sniff", v: d.v, log: G.P[t].log.map(l => [l.x, l.y].map(Math.round)), b: G.bodies.map(b => [Math.round(b.x), Math.round(b.y)]) }); },
  skin(r, m, d) { if (r.phase !== "lobby" || !Number.isInteger(d.v) || d.v < 0 || d.v >= SKINS || r.members.some(x => x.look === d.v)) return; m.look = d.v; lobby(r); },
  fill(r, m) { if (r.phase === "lobby" && r.host === m.id && !r.cd) { r.fill = r.size - r.members.length; } },
  kick(r, m, d) { if (r.phase === "lobby" && r.host === m.id) { const x = r.members.find(x => x.id === d.id); if (x && x !== m) drop(r, x, true); } },
  back(r, m) { if (r.phase === "over") { m.back = true; tell(m, { ...lobbyMsg(r), me: m.id, wait: true }); } },
  leave(r, m) { drop(r, m); },
};
const make = new Map(); setInterval(() => make.clear(), 60000).unref();
const often = (ws, k, max) => { const n = (make.get(k + ws.ip) || 0) + 1; make.set(k + ws.ip, n); return n > max; };
function got(ws, d) {
  if (d.k === "list") return ws.send(JSON.stringify({ k: "list", rooms: list() })); const err = x => ws.send(JSON.stringify({ k: "err", x }));
  if (d.k === "create" || d.k === "join" || d.k === "resume") { if (ws.m) { if (on(ws.m) && ws.m.ws === ws) drop(ws.r, ws.m); }
    if (d.k === "create") { if (often(ws, "c", 12) || rooms.size >= MAX_ROOMS) return err("지금은 방을 만들 수 없어요. 잠시 뒤에 다시 해 주세요."); const size = SIZES.includes(d.size) ? d.size : 8, r = { code: newCode(), open: d.open !== false, size, members: [], seq: 0, host: null, phase: "lobby", fill: 0, cd: 0, chat: [], known: [] }; r.name = hide(clean(d.room, 14)) || `${hide(clean(d.name, 6)) || "손님"}의 농장`; rooms.set(r.code, r); return void join(r, ws, d.name, d.look); }
    if (often(ws, "j", 60)) return err("너무 자주 시도했어요. 잠시 뒤에 다시 해 주세요."); const r = rooms.get(clean(d.code, 5).toUpperCase());
    if (d.k === "resume") { const m = r?.members.find(m => m.tok === d.tok); if (!m) return ws.send(JSON.stringify({ k: "out", quiet: true })); if (m.ws && m.ws !== ws) { m.ws.m = m.ws.r = null; m.ws.close(); } m.ws = ws; m.gone = 0; ws.r = r; ws.m = m; m.pos = 0; if (m.back) lobby(r); else { sync(r, m); } return; }
    if (!r) return err("그런 방이 없어요. 코드를 확인해 주세요."); if (r.phase !== "lobby") return err("이미 게임 중이에요. 끝나면 들어올 수 있어요."); if (r.members.length >= r.size) return err("방이 꽉 찼어요."); r.fill = 0; return void join(r, ws, d.name, d.look); }
  if (ws.r && ws.m && Object.hasOwn(act, d.k)) act[d.k](ws.r, ws.m, d);
}
const HEAD = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY", "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' ws: wss:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
// 스킨 그림은 sprites.json 하나에 모두 들어 있다
const PICS = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, "sprites.json"), "utf8"))).map(([n, b]) => ["/s/" + n, Buffer.from(b, "base64")]));
const srv = http.createServer((q, s) => { const u = q.url.split("?")[0], end = (c, t, d, m) => { s.writeHead(c, { ...HEAD, "Content-Type": t, "Cache-Control": m }); s.end(d); };
  if (q.method === "GET" && Object.hasOwn(PICS, u)) return end(200, "image/webp", PICS[u], "public, max-age=86400");
  if (q.method === "GET" && (u === "/" || u === "/index.html")) return fs.readFile(path.join(__dirname, "index.html"), (e, d) => end(e ? 500 : 200, "text/html; charset=utf-8", e ? "index.html 파일이 없습니다." : d, "no-cache"));
  end(404, "text/plain; charset=utf-8", "없는 주소입니다.", "no-store"); });
const wss = new WebSocketServer({ server: srv, path: "/ws", maxPayload: 1024, verifyClient: i => { try { return !i.origin || new URL(i.origin).host === i.req.headers.host; } catch { return false; } } });
wss.on("connection", (ws, q) => { ws.ip = String(q.headers["x-forwarded-for"] || q.socket.remoteAddress).split(",")[0].trim(); ws.ok = true; let n = 0, t = Date.now(); ws.on("pong", () => ws.ok = true); ws.on("error", () => {});
  ws.on("message", b => { const now = Date.now(); if (now - t > 1000) { t = now; n = 0; } if (++n > 60) return; let d; try { d = JSON.parse(b); } catch { return; } if (!d || typeof d !== "object") return; try { got(ws, d); } catch (e) { console.error("메시지 오류", d.k, e); } });
  ws.on("close", () => { if (ws.m && ws.m.ws === ws) { ws.m.ws = null; if (ws.r?.phase === "lobby") lobby(ws.r); } }); });
setInterval(() => { for (const ws of wss.clients) { if (!ws.ok) { ws.terminate(); continue; } ws.ok = false; ws.ping(); } }, 20000);
srv.listen(PORT, () => console.log("게임 서버 시작: 포트 " + PORT));
