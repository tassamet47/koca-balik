// Koca Balık çekirdeği: görüntüden bağımsız. Kıyı x=0, deniz x<0, iskele x>0. Olaylar D.ol dizisine düşer.
export const TUR = [ // m ağırlık, n dilim, v dilim fiyatı, L boy, d kıyıdan uzaklık, h hız
  { ad: 'Somon', m: 1, n: 28, v: 1, L: 3.1, d: [3, 6.5], h: 1.5 },
  { ad: 'Palamut', m: 1.8, n: 40, v: 1.5, L: 3.8, d: [3.5, 8.5], h: 1.9 },
  { ad: 'Orkinos', m: 3.1, n: 64, v: 2, L: 4.8, d: [5, 11], h: 1.8 },
  { ad: 'Kılıç balığı', m: 5, n: 92, v: 3, L: 6, d: [6, 12], h: 2.4 },
  { ad: 'Ay balığı', m: 8, n: 140, v: 4, L: 5.2, d: [7, 12], h: .8 },
  { ad: 'Altın orkinos', m: 2.6, n: 60, v: 11, L: 4.6, d: [8, 12], h: 2.9 },
  { ad: 'Koca Reis', m: 14, n: 640, v: 9.8, L: 9, d: [11, 12], h: .7 }];
export const ALTIN = 5, EFSANE = 6, TUTSU = 7, GUC = [1, 1.8, 3, 4.7, 7.2, 11.5], KAP = [40, 76, 130, 200, 300], HIZ = [5.2, 6.1, 7], KES = [24, 42, 70, 120];
export const PAD = {
  vinc: { ad: 'Vinç', x: 7.3, z: -.6, f: [45, 190, 620, 1900, 5200] }, sepet: { ad: 'Sepet', x: 7.4, z: -7.4, f: [60, 240, 800, 2400] }, lazer: { ad: 'Lazer', x: 8.2, z: 3.6, f: [130, 560, 2100] },
  cizme: { ad: 'Çizme', x: 9.7, z: -7.4, f: [170, 900] }, kurye: { ad: 'Kurye', x: 7.6, z: 7, f: [260] }, fok: { ad: 'Yardımcı fok', x: 1.5, z: 8, f: [420, 1700] }, iskele: { ad: 'Tütsühane', x: 4.7, z: -7.6, f: [1100] } };
const SART = { vinc: s => 1, sepet: s => s.vinc > 0, lazer: s => s.vinc > 0 && s.sepet > 0, kurye: s => s.lazer > 0, cizme: s => s.kurye > 0, fok: s => s.kurye > 0 && s.vinc > 1, iskele: s => s.fok > 0 && s.vinc > 2 };
export const BOLGE = { x0: .3, x1: 3.1, z0: -8.4, z1: 1.8 }, INIS = { x: 4.8, z: -3 }, LAZ = { x: 4.8, z: 6, r: 2.7 }, ORTA = -3.3, VINC = { x: .1, z: -7.4 }, TEZ = { x: 10.2, z: -2 }, TEZP = { x: 8.9, z: -2 }, PARA_A = { x: 9.3, z: -4.7 }, OZEL = { x: 10, z: 1.8 }, KUR = { x: 7.6, z: 8.2 }, KURP = { x: 7.6, z: 7 }, PARA_B = { x: 10, z: 6.6 }, TUT = { x: 8.6, z: -12.6 }, TUTG = { x: 6.2, z: -11.4 }, TUTC = { x: 6.2, z: -13.8 }, EN = 11, ON = 9;
const lp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const YENI = () => ({ v: 1, para: 0, s: { vinc: 0, sepet: 0, lazer: 0, cizme: 0, kurye: 0, fok: 0, iskele: 0 }, od: {}, tut: [0, 0, 0, 0, 0, 0, 0], kac: 0, sure: 0, son: 0, ders: 0 });
export class Liman {
  constructor(S = YENI(), R = Math.random) {
    this.S = S; this.R = R; this.ol = []; this.t = 0; this.a = { x: 6, z: -1, yx: .8, yz: .8, hiz: 0, dus: 0 }; this.sirt = []; this.yigin = []; this.ray = []; this.kes = null; this.balik = []; this.pence = { d: 'gez', x: -6, y: 2.6, z: -3, t: 0 }; this.cek = null; this.tez = []; this.kt = []; this.tg = []; this.tc = []; this.tt = 0; this.kasa = [0, 0]; this.mus = []; this.kur = []; this.ozel = null; this.ozT = 45; this.musT = 0; this.kurT = 0; this.fok = []; this.id = 1; this.al = 0; this.ver = 0; this.odeT = 0; this.bekle = 0;
    for (let i = 0; i < 9; i++) this.dogur(lp(-16, 10, this.R())); this.efsane(); for (let i = 0; i < 3; i++) this.gelM(i);
  }
  get guc() { return GUC[this.S.s.vinc]; } get kap() { return KAP[this.S.s.sepet]; } get z0() { return this.S.s.iskele ? -16 : -9; }
  de(t, o) { this.ol.push({ t, ...o }); }
  // hangi balıklar gezsin: gücün altı, dengi ve bir üstü
  sec() { const g = this.S.s.vinc, r = this.R(); if (g > 0 && r < .035 + g * .005 && !this.balik.some(b => b.s === ALTIN)) return ALTIN; const L = [[0, 0, 0, 1], [0, 1, 1, 2], [1, 2, 2, 3], [2, 2, 3, 3, 4], [2, 3, 3, 4, 4], [3, 3, 4, 4]][g]; return L[this.R() * L.length | 0]; }
  dogur(z) { const s = this.sec(), T = TUR[s], y = this.R() < .5 ? 1 : -1; this.balik.push({ id: this.id++, s, x: -lp(T.d[0], T.d[1], this.R()), z: z ?? (y > 0 ? -21 : 15), y, h: T.h * lp(.8, 1.2, this.R()), f: this.R() * 6, k: 0 }); }
  efsane() { if (!this.balik.some(b => b.s === EFSANE)) this.balik.push({ id: this.id++, s: EFSANE, x: -11.2, z: -20, y: 1, h: .75, f: 0, k: 0 }); }
  bolgede(a = this.a) { return a.x >= BOLGE.x0 - .3 && a.x <= BOLGE.x1 && a.z >= BOLGE.z0 && a.z <= BOLGE.z1; }
  nisan() { const a = this.a; return { x: -lp(12, 3, cl((a.x - .4) / 2.5)), z: ORTA + (a.z - ORTA) * 1.25 }; }
  altta(x, z, dt) { let e = null, m = 9; for (const b of this.balik) { const T = TUR[b.s], bz = b.z + b.y * b.h * dt, d = Math.hypot((b.x - x), Math.max(0, Math.abs(bz - z) - T.L * .36)); if (d < .95 && d < m) { m = d; e = b; } } return e; }
  // düğme: pençeyi bırak
  kap_() { const p = this.pence; if (this.cek || p.d !== 'gez' || !this.bolgede() || this.a.dus > 0) return false; if (this.ray.length >= 3) { this.de('raydolu'); return false; } p.d = 'in'; p.t = 0; this.de('in'); return true; }
  adim(dt, gx, gz) { // gx,gz: dünya yönünde istek
    this.t += dt; const S = this.S, a = this.a; S.sure += dt; const g = Math.hypot(gx, gz); if (g > 1) { gx /= g; gz /= g; }
    if (a.dus > 0) { a.dus -= dt; gx = gz = 0; }
    if (this.cek) this.cekis(dt, gx, gz, g); else this.yuru(dt, gx, gz, g);
    this.denizAdim(dt); this.penceAdim(dt); this.kesim(dt); this.yiginAdim(dt); this.topla(dt); this.satis(dt); this.pedler(dt); this.fokAdim(dt); this.tutsu(dt);
  }
  yuru(dt, gx, gz, g) { const S = this.S, a = this.a, yuk = this.sirt.length / this.kap, h = HIZ[S.s.cizme] * (1 - .1 * yuk), k = 1 - Math.exp(-dt * 13); a.vx = lp(a.vx || 0, gx * h, k); a.vz = lp(a.vz || 0, gz * h, k); a.x += a.vx * dt; a.z += a.vz * dt; a.hiz = Math.hypot(a.vx, a.vz); if (g > .1) { a.yx = gx; a.yz = gz; } this.carp(a); }
  carp(a) { a.x = cl(a.x, .35, EN - .55); a.z = cl(a.z, this.z0 + .5, ON - .5); const it = (x, z, r) => { const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz) || 1e-3; if (d < r) { a.x = x + dx / d * r; a.z = z + dz / d * r; } }, ku = (x, z, w, h) => { const dx = a.x - x, dz = a.z - z, ox = w - Math.abs(dx), oz = h - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) a.x += Math.sign(dx) * ox; else a.z += Math.sign(dz) * oz; } }; it(VINC.x, VINC.z, 1); ku(TEZ.x + .2, TEZ.z, .85, 1.5); if (this.S.s.kurye) ku(KUR.x, KUR.z + .2, 1.5, .8); if (this.S.s.iskele) ku(TUT.x, TUT.z, 1.7, 1.7); a.x = cl(a.x, .35, EN - .55); a.z = cl(a.z, this.z0 + .5, ON - .5); }
  denizAdim(dt) { for (let i = this.balik.length - 1; i >= 0; i--) { const b = this.balik[i]; b.k = Math.max(0, b.k - dt); b.f += dt; b.z += b.y * b.h * (b.k > 0 ? 3.2 : 1) * dt; if (b.s === EFSANE && this.guc > 7 && (b.y > 0 ? b.z > 3 : b.z < -11)) { b.y = -b.y; continue; } if (b.y > 0 ? b.z > 17 : b.z < -23) { if (b.s === EFSANE) b.y = -b.y; else { this.balik.splice(i, 1); this.dogur(); } } } }
  penceAdim(dt) {
    const p = this.pence, n = this.nisan(); p.t += dt; this.hedef = null;
    if (p.d === 'gez') { const v = this.bolgede() ? n : { x: -4.5, z: ORTA }; const k = 1 - Math.exp(-dt * 7); p.x = lp(p.x, v.x, k); p.z = lp(p.z, v.z, k); p.y = lp(p.y, 2.6, k); if (this.bolgede()) this.hedef = this.altta(p.x, p.z, .42); }
    else if (p.d === 'in') { p.y = lp(2.6, -.1, cl(p.t / .4) ** 2); if (p.t >= .4) { const b = this.altta(p.x, p.z, 0); this.de('su', { x: p.x, z: p.z, s: b?.s ?? -1 }); if (b) { this.balik.splice(this.balik.indexOf(b), 1); if (b.s !== EFSANE) this.dogur(); const r = TUR[b.s].m / this.guc; this.cek = { b, r, p: 0, g: 0, x: p.x, z: p.z, d: 'sakin', t: 0, s: r <= .62 ? 99 : lp(1, 1.7, this.R()), temiz: 1, y: 0, asil: 0, son: 9 }; p.d = 'cek'; this.a.x = Math.min(this.a.x, 3); this.de('tuttu', { s: b.s, r }); } else { p.d = 'kalk'; p.t = 0; for (const q of this.balik) if (Math.hypot(q.x - p.x, q.z - p.z) < 5 && q.s !== EFSANE) q.k = 1.1; } } }
    else if (p.d === 'kalk') { p.y = lp(p.y, 2.6, 1 - Math.exp(-dt * 6)); if (p.t > .45) p.d = 'gez'; }
  }
  // halat: sakinken asıl, çırpınınca bırak. Çırpınma biter bitmez asılmak fazladan çeker.
  cekis(dt, gx, gz, g) {
    const c = this.cek, a = this.a, T = TUR[c.b.s], asil = g > .3 && (gx / (g || 1)) > .1, imk = c.r > 2.25; c.t += dt; c.son += dt;
    if (c.t > c.s) { c.t = 0; if (c.d === 'sakin') { c.d = 'uyari'; c.s = .42; this.de('uyari', { s: c.b.s }); } else if (c.d === 'uyari') { c.d = 'cirpin'; c.s = lp(.7, 1.15, this.R()) * cl(.75 + c.r * .25, .8, 1.3); this.de('cirpin', { s: c.b.s }); } else { c.d = 'sakin'; c.s = lp(1.5, 2.3, this.R()) / cl(c.r, .8, 1.5); c.son = 0; c.hz = !asil; this.de('duruldu'); } }
    if (asil && !c.y && c.d === 'sakin' && c.son < .45 && c.hz) { c.hz = 0; c.asil = .3; this.de('asil', { s: c.b.s }); } c.y = asil; c.asil = Math.max(0, c.asil - dt);
    const cir = c.d === 'cirpin'; let v = 0; if (asil) v = (cir ? .02 : .62 / (.55 + c.r)) + (c.asil > 0 ? .5 : 0); else if (cir) v = -.13 * c.r; if (imk) v = Math.min(v, .02); c.p = cl(c.p + v * dt * (T.m > 10 ? .62 : 1));
    const h = asil ? (cir ? (1.1 + .65 * c.r) * (this.S.tut.reduce((x, y) => x + y, 0) < 3 ? .5 : 1) : c.d === 'uyari' ? .12 : c.g > .3 * c.r ? -.3 : .5 * c.r) + (imk ? .5 : 0) : -1.3; c.g = cl(c.g + h * dt); if (c.g > .72) c.temiz = 0;
    c.v = v; const hx = lp(2.2, 8, c.p), k = 1 - Math.exp(-dt * 9); a.hiz = Math.abs(v) * 6; a.x = lp(a.x, hx, k); a.z = lp(a.z, lp(cl(c.z, -7, 1), INIS.z, c.p), k); a.yx = -1; a.yz = 0; a.vx = a.vz = 0;
    const p = this.pence, q = this.baligin(c); p.x = q.x; p.z = q.z; p.y = q.y; this.cekSon(c, T, q, imk);
  }
  cekSon(c, T, q, imk) {
    const p = this.pence, a = this.a; if (c.g >= 1) { this.cek = null; a.dus = .9; p.d = 'kalk'; p.t = 0; this.S.kac++; this.de('koptu', { s: c.b.s, x: q.x, z: q.z, imk }); const b = c.b; b.k = 2.5; b.x = -lp(...TUR[b.s].d, this.R()); b.z = c.z; this.balik.push(b); if (b.s !== EFSANE) { const i = this.balik.findIndex(o => o !== b && o.s !== EFSANE); if (i >= 0 && this.balik.length > 11) this.balik.splice(i, 1); } return; }
    if (c.p >= 1) { this.cek = null; p.d = 'kalk'; p.t = 0; this.S.tut[c.b.s]++; const n = Math.round(T.n * (c.temiz ? 1.25 : 1)); this.ray.push({ id: c.b.id, s: c.b.s, n, k: 0, z: INIS.z, y: 0, t: 0 }); this.de('karada', { s: c.b.s, temiz: c.temiz, n, ilk: this.S.tut[c.b.s] === 1 }); }
  }
  baligin(c) { const p = c.p, k = cl(p / .55), y = p < .5 ? 0 : cl((p - .5) / .3); return { x: p < .55 ? lp(c.x, -.9, k) : lp(-.9, INIS.x, (p - .55) / .45), z: lp(c.z, INIS.z, cl(p * 1.2)), y: y * (1.3 + Math.sin(cl((p - .5) / .5) * Math.PI) * 1.2) }; }
  kesim(dt) {
    const S = this.S; let on = LAZ.z; for (const [i, b] of this.ray.entries()) { b.t += dt; if (b.t < .5) { b.y = b.t / .5; continue; } b.y = 1; const T = TUR[b.s], h = LAZ.z - i * 2.3 - (i ? .4 : 0); b.vz = cl((h - b.z) * 4, 0, 5.5); b.z += b.vz * dt; }
    const b = this.ray[0]; if (b && b.y === 1 && LAZ.z - b.z < .06) { if (!b.kes) { b.kes = 1; b.k = 0; b.x = 0; this.de('kesbas', { s: b.s }); } const h = KES[S.s.lazer] * (b.s === EFSANE ? 1.5 : 1); b.bi = cl((b.bi || 0) + dt / .55); if (b.bi < 1) return; const e = b.k; b.k = Math.min(b.n, b.k + h * dt); for (let i = Math.floor(e); i < Math.floor(b.k); i++) this.dilim(b.s, b.s === EFSANE); if (b.k >= b.n) { this.ray.shift(); this.de('kesbit', { s: b.s, n: b.n }); if (b.s === EFSANE) { this.S.son++; this.de('efsane'); this.efsT = 120; } } }
    if (this.efsT > 0 && (this.efsT -= dt) <= 0) this.efsane();
  }
  dilim(s, gen) { const R = this.R, a = R() * 6.283, v = gen ? lp(1, 7.5, R()) : lp(.6, 3.7, R() ** .7); this.yigin.push({ s, x: LAZ.x, y: 1.5, z: LAZ.z, vx: Math.cos(a) * v, vy: lp(2, gen ? 7.5 : 4.5, R()), vz: Math.sin(a) * v, a: R() * 6, b: 0, yer: 0, t: 0 }); this.de('dilim', { s }); if (this.yigin.length > 760) this.yigin.splice(0, 1); }
  yiginAdim(dt) { // ucuz yığılma: yere inen dilim, hücresindeki öbeğin üstüne konur, tepe dikleşirse yana kayar
    const H = this.H ||= new Map(); H.clear(); const an = (x, z) => (Math.round(x / .5) + 200) * 1000 + Math.round(z / .5) + 200; for (const d of this.yigin) if (d.yer) { const k = an(d.x, d.z); d.kat = H.get(k) || 0; H.set(k, d.kat + 1); const y = .07 + d.kat * .14; if (d.y > y) { d.vy -= 22 * dt; d.y = Math.max(y, d.y + d.vy * dt); if (d.y === y) d.vy = 0; } }
    for (const d of this.yigin) { d.t += dt; if (d.yer) continue; d.vy -= 17 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.b += dt * 7; if (d.x < .4 || d.x > EN - .4) { d.vx *= -.4; d.x = cl(d.x, .4, EN - .4); } if (d.z > ON - .4 || d.z < this.z0 + .4) { d.vz *= -.4; d.z = cl(d.z, this.z0 + .4, ON - .4); } if (d.vy < 0) { const k = H.get(an(d.x, d.z)) || 0, y = .07 + k * .14; if (d.y <= y) { if (k > 6 && d.t < 3) { const a = this.R() * 6.28; d.vx = Math.cos(a) * 1.8; d.vz = Math.sin(a) * 1.8; d.vy = 1.2; d.y = y; } else { d.y = y; d.yer = 1; d.vy = 0; H.set(an(d.x, d.z), k + 1); } } } }
  }
  topla(dt) {
    if (this.cek) return; const a = this.a, S = this.S; this.al = Math.min(5, this.al + dt * (48 + this.kap * .4)); this.dolu = this.sirt.length >= this.kap;
    if (this.al >= 1 && !this.dolu && this.yigin.length) { const L = []; for (const d of this.yigin) if (d.yer || d.t > .8) { const u = Math.hypot(d.x - a.x, d.z - a.z); if (u < 1.35) L.push([u - d.y * .5, d]); } L.sort((p, q) => p[0] - q[0]); for (const [, d] of L) { if (this.al < 1 || this.sirt.length >= this.kap) break; this.al--; this.yigin.splice(this.yigin.indexOf(d), 1); this.sirt.push(d.s); this.de('al', { s: d.s, x: d.x, y: d.y, z: d.z, i: this.sirt.length }); } if (this.sirt.length >= this.kap) this.de('doldu'); }
    if (this.tc.length && uz(a, TUTC) < 1.3 && this.al >= 1 && this.sirt.length < this.kap) { this.al--; this.sirt.push(this.tc.pop()); this.de('al', { s: this.sirt.at(-1), x: TUTC.x, y: 1, z: TUTC.z, i: this.sirt.length }); }
    for (let i = 0; i < 2; i++) { const P = i ? PARA_B : PARA_A; if (this.kasa[i] > 0 && uz(a, P) < 1.25) { const m = Math.min(this.kasa[i], Math.max(1, Math.ceil(this.kasa[i] * dt * 5), Math.round(dt * 60))); this.kasa[i] -= m; S.para += m; this.de('para', { m, i }); } }
  }
  birak(P, L, kap, yer, ist) { if (uz(this.a, P) > 1.25 || !this.sirt.length || L.length >= kap || this.ver < 1) return; while (this.ver >= 1 && this.sirt.length && L.length < kap) { let i = this.sirt.length - 1; if (ist) { while (i >= 0 && !ist(this.sirt[i])) i--; if (i < 0) return; } this.ver--; const s = this.sirt.splice(i, 1)[0]; L.push(s); this.de('ver', { s, yer, i: this.sirt.length, n: L.length }); } }
  fiyat(s) { return TUR[s % TUTSU].v * (s >= TUTSU ? 2.2 : 1); }
  gelM(i) { this.mus.push({ id: this.id++, x: 13.5 + i * .3, z: 7 + i * 1.2, n: 4 + (this.R() * (6 + this.S.s.vinc * 3.4) | 0), al: 0, t: 0, d: 0, c: this.R() * 5 | 0, tut: 0 }); }
  satis(dt) {
    const S = this.S; this.ver = Math.min(6, this.ver + dt * (44 + this.kap * .4)); this.birak(TEZP, this.tez, 120, 'tez'); if (S.s.kurye) this.birak(KURP, this.kt, 170, 'kur'); if (S.s.iskele) this.birak(TUTG, this.tg, 150, 'tut', s => s < TUTSU);
    // penguen kuyruğu
    this.musT += dt; if (this.mus.filter(m => !m.git).length < 5 && this.musT > 1.1) { this.musT = 0; this.gelM(0); } let i = 0;
    for (let j = this.mus.length - 1; j >= 0; j--) if (this.mus[j].git && this.mus[j].z < -16) this.mus.splice(j, 1);
    for (const m of this.mus) { m.t += dt; if (m.git) { m.z -= 3.4 * dt; m.x = lp(m.x, 14.4, dt * 2); m.yz = -1; m.h = 1; continue; } const hx = 12.35 + (i ? .15 : 0), hz = TEZ.z + i * 1.25, dx = hx - m.x, dz = hz - m.z, d = Math.hypot(dx, dz), v = Math.min(3.6 * dt, d); m.h = d > .05 ? 1 : 0; if (d > .01) { m.x += dx / d * v; m.z += dz / d * v; } m.on = i === 0 && d < .1; if (m.on && this.tez.length) { m.bek = (m.bek || 0) + dt * (18 + S.s.vinc * 9); while (m.bek >= 1 && this.tez.length && m.al < m.n) { m.bek--; const s = this.tez.pop(); m.al++; m.tut += this.fiyat(s); m.el = s; this.de('sat', { s, x: m.x, z: m.z, yer: 0 }); } if (m.al >= m.n) { m.git = 1; this.ode(0, m.tut, m); } } i++; }
    // kurye mors
    if (S.s.kurye) { this.kurT -= dt; if (this.kur.filter(k => !k.git).length < 2 && this.kurT <= 0) { this.kurT = 2.5; this.kur.push({ id: this.id++, x: 24, n: 30 + (this.R() * (16 + S.s.vinc * 24) | 0), al: 0, tut: 0, s: [] }); } let q = 0; for (let j = this.kur.length - 1; j >= 0; j--) if (this.kur[j].x < -13) this.kur.splice(j, 1); for (const k of this.kur) { if (k.git) { k.git += dt; k.v = lp(k.v || 0, 9, dt * 1.6); k.x -= k.v * dt; continue; } const hx = KUR.x + q * 4.6; k.v = cl((k.x - hx) * 2.4, 0, 8); k.x -= k.v * dt; if (!q && k.x - hx < .1 && this.kt.length) { k.bek = (k.bek || 0) + dt * (45 + S.s.vinc * 16); while (k.bek >= 1 && this.kt.length && k.al < k.n) { k.bek--; const s = this.kt.pop(); k.al++; k.s.push(s); k.tut += this.fiyat(s) * 1.4; this.de('sat', { s, x: k.x, z: 11, yer: 1 }); } if (k.al >= k.n) { k.git = .01; this.ode(1, k.tut, k); } } q++; } }
    // özel müşteri: belli bir balığı ister, iki kat öder
    if (!this.ozel) { if (S.s.sepet && (this.ozT -= dt) <= 0) { const g = S.s.vinc, s = Math.min(4, Math.max(0, g - 1 + (this.R() * 2 | 0))); this.ozel = { id: this.id++, s, n: Math.min(70, Math.round(TUR[s].n * .7)), al: 0, t: 75, x: 13.4, z: 9, tut: 0 }; this.de('ozel', { s }); } }
    else { const o = this.ozel; if (o.git) { o.git += dt; o.x += 3 * dt; if (o.git > 2) { this.ozel = null; this.ozT = 35 + this.R() * 20; } } else { const hx = 12.3, hz = OZEL.z, dx = hx - o.x, dz = hz - o.z, d = Math.hypot(dx, dz), v = Math.min(4 * dt, d); o.h = d > .05; if (d > .01) { o.x += dx / d * v; o.z += dz / d * v; } else { o.t -= dt; const L = { length: o.al, push: s => { o.al++; o.tut += this.fiyat(s) * 2; } }; this.birak(OZEL, L, o.n, 'oz', s => s % TUTSU === o.s); if (o.al >= o.n) { o.git = .01; S.para += Math.round(o.tut); this.de('ozbit', { m: Math.round(o.tut) }); } else if (o.t <= 0) { o.git = .01; if (o.tut) { S.para += Math.round(o.tut / 2); } this.de('ozgitti'); } } } }
  }
  ode(i, m, k) { m = Math.round(m); this.kasa[i] += m; this.de('ode', { i, m, x: k.x, z: k.z ?? 11 }); }
  acik(k) { const n = this.S.s[k]; return n < PAD[k].f.length && SART[k](this.S.s); }
  fiyati(k) { return PAD[k].f[this.S.s[k]]; }
  pedler(dt) { const S = this.S; this.pedde = null; if (this.cek) return; for (const k in PAD) if (this.acik(k) && uz(this.a, PAD[k]) < .95) { this.pedde = k; if (this.a.hiz > 2.2) break; const f = this.fiyati(k), o = S.od[k] || 0, m = Math.min(S.para, f - o, Math.max(1, Math.ceil(f * dt / .9))); if (m > 0) { S.para -= m; S.od[k] = o + m; this.odT = (this.odT || 0) + dt; if (this.odT > .035) { this.odT = 0; this.de('odeme', { k, d: S.od[k] / f }); } if (S.od[k] >= f) { S.od[k] = 0; S.s[k]++; this.de('yukselt', { k, n: S.s[k] }); } } break; } }
  // yardımcı fok: yığından alır, boş tezgâha götürür
  fokAdim(dt) { while (this.fok.length < this.S.s.fok) this.fok.push({ x: 2, z: 7.5, s: [], t: 0, yx: 1, yz: 0 }); for (const f of this.fok) { let h; f.t += dt; const kap = 24 + this.S.s.sepet * 7; if (!f.git) { h = LAZ; const u = uz(f, LAZ); if (u < 2.2 && this.yigin.length) { h = this.yigin[0]; f.b = (f.b || 0) + dt * 26; while (f.b >= 1) { f.b--; const i = this.yigin.findIndex(d => d.yer && Math.hypot(d.x - f.x, d.z - f.z) < 1.5); if (i < 0) break; const d = this.yigin.splice(i, 1)[0]; f.s.push(d.s); } } if (f.s.length >= kap || (f.s.length && f.t > 6)) { f.git = this.S.s.kurye && this.kt.length < this.tez.length ? 2 : 1; } } else { h = f.git === 2 ? KURP : TEZP; const L = f.git === 2 ? this.kt : this.tez; if (uz(f, h) < .7) { f.b = (f.b || 0) + dt * 34; while (f.b >= 1 && f.s.length && L.length < 120) { f.b--; const s = f.s.pop(); L.push(s); this.de('fokver', { s, x: f.x, z: f.z, yer: f.git === 2 ? 'kur' : 'tez', n: L.length }); } if (!f.s.length) { f.git = 0; f.t = 0; } } } const dx = h.x - f.x, dz = h.z - f.z, d = Math.hypot(dx, dz); f.h = d > .4; if (f.h) { const v = Math.min(4.2 * dt, d); f.yx = lp(f.yx, dx / d, dt * 8); f.yz = lp(f.yz, dz / d, dt * 8); f.x += dx / d * v; f.z += dz / d * v; } } }
  tutsu(dt) { if (!this.S.s.iskele || !this.tg.length || this.tc.length >= 150) return; if ((this.tt += dt) > .1) { this.tt = 0; this.tc.push(this.tg.shift() + TUTSU); this.de('tuttu2'); } }
}
