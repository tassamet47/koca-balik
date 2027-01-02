// Ortak liman: herkes aynı iskelede çalışır, ipe birlikte asılır. Kuranda kurallar yürür (kukla=0); konukta aynı sınıf yalnız gelen hâli yumuşatarak gösterir (kukla=1).
import { Liman, TUR, GUC, EFSANE, HIZ, INIS, LAZ, EN, TEZP } from './liman.js';
const lp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, r2 = v => Math.round(v * 100) / 100;
export const EKIP = .5, REIS = .12; // ipe asılan her fazladan kişi çekişe yüzde 50 güç katar; Koca Reis'e karşı yalnız yüzde 12, o yine vinç ister
export const kisalt = L => { const o = []; for (const s of L) { const n = o.length; if (n && o[n - 2] === s) o[n - 1]++; else o.push(s, 1); } return o; }, ac = o => { const L = []; for (let i = 0; i < o.length; i += 2) for (let j = 0; j < o[i + 1]; j++) L.push(o[i]); return L; };
export class Ortak extends Liman {
  constructor(S, R, id = 'h', kukla = 0) { super(S, R); this.kukla = kukla; this.P = [this.ben = this.su = { id, a: this.a, sirt: this.sirt, al: 0, ver: 0, ip: 0, as: 0 }]; this.vk = null; this.did = 0; this.onc = new Map(); this.onL = {}; if (kukla) { this.balik = []; this.mus = []; } }
  ekle(id) { let p = this.P.find(q => q.id === id); if (!p) this.P.push(p = { id, a: { x: 5 + Math.random() * 2.5, z: -1.5 + Math.random() * 2, yx: .8, yz: .8, hiz: 0, dus: 0 }, sirt: [], al: 0, ver: 0, ip: 0, as: 0 }); p.yok = 0; return p; }
  cikar(id) { const p = this.P.find(q => q.id === id); if (!p || p === this.ben) return; for (const s of p.sirt) this.yigin.push({ id: ++this.did, s, x: p.a.x + Math.random() - .5, y: 1, z: p.a.z + Math.random() - .5, vx: 0, vy: 0, vz: 0, a: Math.random() * 6, b: 0, yer: 0, t: 0 }); this.P.splice(this.P.indexOf(p), 1); }
  get var_() { return this.P.filter(p => !p.yok); } get ip() { return this.P.filter(p => p.ip && !p.yok).sort((a, b) => a.ip - b.ip); }
  get guc() { const n = !this.P ? 1 : this.cek ? this.ip.length : this.P.filter(p => !p.yok && this.bolgede(p.a)).length; return GUC[this.S.s.vinc] * (1 + EKIP * (Math.max(1, n) - 1)); }
  denizAdim(dt) { const P = this.P; this.P = null; try { super.denizAdim(dt); } finally { this.P = P; } }
  kul(p, f) { const o = this.su; if (p === o) return f(); const sak = q => { q.al = this.al; q.ver = this.ver; q.dolu = this.dolu; }, yuk = q => { this.su = q; this.a = q.a; this.sirt = q.sirt; this.al = q.al; this.ver = q.ver; this.dolu = q.dolu; }; sak(o); yuk(p); try { return f(); } finally { sak(p); yuk(o); } }
  de(t, o) { this.ol.push({ t, kim: this.su?.id, ...o }); }
  sec() { const s = this.S.s, g = s.vinc; if (!(this.P?.length > 1) || g > 4 || this.R() > .4) return super.sec(); s.vinc = g + 1; try { return super.sec(); } finally { s.vinc = g; } }
  adim(dt, gx, gz) {
    const S = this.S, ben = this.ben, g = Math.hypot(gx, gz); this.t += dt; S.sure += dt; if (g > 1) { gx /= g; gz /= g; } ben.as = +(g > .3 && gx / (g || 1) > .1);
    for (const p of this.P) if (p !== ben) { const a = p.a; a.dus = Math.max(0, a.dus - dt); if (p.ip || a.tx == null) continue; const k = 1 - Math.exp(-dt * 12); a.x = lp(a.x, a.tx, k); a.z = lp(a.z, a.tz, k); }
    const a = ben.a; if (a.dus > 0) { a.dus -= dt; gx = gz = 0; } if (!ben.ip) this.yuru(dt, gx, gz, g);
    if (this.kukla) return this.izle(dt);
    if (this.cek) this.cekis(dt); this.denizAdim(dt); this.penceAdim(dt); this.kesim(dt); this.yiginAdim(dt);
    for (const p of this.var_) { if (p !== ben) p.ver = Math.min(6, p.ver + dt * (44 + this.kap * .4)); const c = this.cek; if (!p.ip) this.cek = null; this.kul(p, () => super.topla(dt)); this.cek = c; }
    this.satis(dt); let pe = null; for (const p of this.var_) { const c = this.cek; if (!p.ip) this.cek = null; this.kul(p, () => super.pedler(dt)); this.cek = c; if (p === ben) pe = this.pedde; } this.pedde = pe; this.fokAdim(dt); this.tutsu(dt);
  }
  birak(...x) { for (const p of this.var_) if (!p.ip) this.kul(p, () => super.birak(...x)); }
  // pençeyi kıyıya ilk gelen kullanır; o ayrılınca sıra ötekine geçer
  vincci() { const v = this.P.find(p => p.id === this.vk); if (v && !v.yok && this.bolgede(v.a)) return v; const y = this.var_.find(p => this.bolgede(p.a)); this.vk = y?.id ?? null; return y; }
  penceAdim(dt) {
    const on = this.cek, v = this.pence.d === 'gez' || !this.P.some(p => p.id === this.vk) ? this.vincci() : this.P.find(p => p.id === this.vk), p = this.pence; if (p.d === 'in' && p.hb) { const b = this.balik.find(q => q.id === p.hb); if (b) { const k = cl(p.t / .4); p.x = lp(p.x, b.x, k); p.z = lp(p.z, b.z, k); } } else p.hb = 0; this.kul(v || this.ben, () => super.penceAdim(dt));
    if (this.cek && !on) { p.hb = 0; this.sira = 1; v.ip = 1; for (const q of this.var_) if (q !== v && this.bolgede(q.a)) q.ip = ++this.sira; this.ayar(); const c = this.cek; c.s = c.r <= .62 ? 99 : lp(1, 1.7, this.R()); const o = this.ol.findLast(e => e.t === 'tuttu'); o.r = c.r; o.ek = this.ip.map(q => q.id); }
  }
  ayar() { const c = this.cek; c.N = this.ip.length; c.r = this.zor(c.b.s, c.N); }
  zor(s, n) { return TUR[s].m / (GUC[this.S.s.vinc] * (1 + (s === EFSANE ? REIS : EKIP) * (Math.max(1, n) - 1))); }
  ipte(a) { const o = this.ip[0]; return !!o && (this.bolgede(a) || Math.hypot(a.x - o.a.x, a.z - o.a.z) < 2.8); }
  kap_(v) { return this.kukla ? this.iste() : this.kapP(this.ben, v); }
  // düğme: çekiş sürerken ipe katıl, değilse pençeyi bırak
  kapP(p, v) { if (this.cek) { if (p.ip || p.a.dus > 0 || !this.ipte(p.a)) return false; p.ip = ++this.sira; this.ayar(); this.kul(p, () => this.de('ipe', { ek: this.ip.map(q => q.id) })); return true; } if (this.vincci() !== p) return false; const q = this.pence, b = v && this.balik.find(e => e.id === v.h); if (v) { q.x = cl(v.x, -13, 0); q.z = cl(v.z, -11, 5); } q.hb = b && Math.hypot(b.x - q.x, b.z - q.z) < 3.5 ? b.id : 0; return this.kul(p, () => super.kap_()); }
  ipYeri(p, i, dt) { const c = this.cek, a = p.a, k = 1 - Math.exp(-dt * 9), bx = lp(2.2, 8, c.p), ix = bx + i * Math.min(1.35, (EN - .55 - bx) / Math.max(1, (c.N || 1) - 1)); a.hiz = Math.abs(c.v || 0) * 6; a.x = lp(a.x, Math.min(EN - .55, ix), k); a.z = lp(a.z, lp(cl(c.z, -7, 1), INIS.z, c.p), k); a.yx = -1; a.yz = 0; a.vx = a.vz = 0; a.tx = a.x; a.tz = a.z; }
  // sakinken hep birlikte asıl, çırpınınca herkes bıraksın. Tek kişi asılı kalsa bile halat gerilir.
  cekis(dt) {
    const c = this.cek, L = this.ip, T = TUR[c.b.s]; if (!L.length) { c.g = 1; L.push(this.ben); } else this.ayar(); const N = Math.max(1, L.length), n = L.filter(p => p.as).length, o = n / N, ek = this.ip.map(p => p.id), de = (t, x) => this.de(t, { s: c.b.s, ek, ...x }); c.n = n; c.t += dt; c.son += dt;
    if (c.t > c.s) { c.t = 0; if (c.d === 'sakin') { c.d = 'uyari'; c.s = .6; de('uyari'); } else if (c.d === 'uyari') { c.d = 'cirpin'; c.s = lp(.7, 1.15, this.R()) * cl(.75 + c.r * .25, .8, 1.3); de('cirpin'); } else { c.d = 'sakin'; c.s = c.r <= .62 ? 99 : lp(1.5, 2.3, this.R()) / cl(c.r, .8, 1.5); c.son = 0; c.hz = !n; de('duruldu'); } }
    if (c.d === 'sakin' && c.hz && c.son < .65 && n === N) { c.hz = 0; c.asil = N > 1 ? .42 : .3; de('asil', { hep: N }); } c.y = n > 0; c.asil = Math.max(0, c.asil - dt);
    const cir = c.d === 'cirpin', imk = c.r > 2.25, gec = cir && c.t < .22 ? .3 : 1; let v = 0; if (n) v = (cir ? .02 : .62 / (.55 + c.r)) * o + (c.asil > 0 ? .5 : 0); else if (cir) v = -.13 * c.r; if (imk) v = Math.min(v, .02); c.v = v; c.p = cl(c.p + v * dt * (T.m > 10 ? .62 : 1));
    const h = n ? (cir ? (1.1 + .65 * c.r) * (.35 + .65 * o) * gec * (this.S.tut.reduce((x, y) => x + y, 0) < 3 ? .5 : 1) : c.d === 'uyari' ? .12 : c.g > .3 * c.r ? -.3 : .5 * c.r) + (imk ? .5 : 0) : -1.3; if (c.g < 1) c.g = cl(c.g + h * dt); if (c.g > .72) c.temiz = 0;
    L.forEach((p, i) => this.ipYeri(p, i, dt)); const q = this.baligin(c), p = this.pence, bas = this.ol.length; p.x = q.x; p.z = q.z; p.y = q.y; this.cekSon(c, T, q, imk); if (!this.cek) { for (const p of L) { if (c.g >= 1) p.a.dus = .9; p.ip = 0; } for (const e of this.ol.slice(bas)) e.ek = ek; }
  }
  dilim(s, gen) { super.dilim(s, gen); this.yigin.at(-1).id = ++this.did; }
  // ---- kuran: hâli paketler
  paket() { const c = this.cek, S = this.S; return { p: S.para, od: S.od, ks: this.kasa, vk: this.vk, pn: [r2(this.pence.x), r2(this.pence.y), r2(this.pence.z), this.pence.d], c: c && { b: [c.b.id, c.b.s], p: +c.p.toFixed(4), g: r2(c.g), d: c.d, v: +c.v?.toFixed(3) || 0, x: r2(c.x), z: r2(c.z), y: +!!c.y, r: r2(c.r), n: c.n || 0, N: c.N || 1 }, b: this.balik.map(b => [b.id, b.s, r2(b.x), r2(b.z), b.y, r2(b.h), r2(b.k)]), r: this.ray.map(b => [b.id, b.s, b.n, r2(b.k), r2(b.z), r2(b.y), b.kes ? 1 : 0, r2(b.bi || 0), r2(b.vz || 0)]), m: this.mus.map(m => [m.id, r2(m.x), r2(m.z), m.n, m.al, m.on ? 1 : 0, m.git ? 1 : 0, m.c, m.h, m.el ?? -1]), k: this.kur.map(k => [k.id, r2(k.x), k.git ? 1 : 0, kisalt(k.s), k.n, k.al]), o: this.ozel && [this.ozel.id, this.ozel.s, this.ozel.n, this.ozel.al, r2(this.ozel.t), r2(this.ozel.x), r2(this.ozel.z), this.ozel.h ? 1 : 0, this.ozel.git ? 1 : 0], f: this.fok.map(f => [r2(f.x), r2(f.z), r2(f.yx), r2(f.yz), f.h ? 1 : 0, kisalt(f.s)]), P: this.var_.map(p => [p.id, r2(p.a.x), r2(p.a.z), r2(p.a.yx), r2(p.a.yz), r2(p.a.hiz), p.ip, p.as, r2(Math.max(0, p.a.dus))]) }; }
  // yerdeki dilimler ve istifler: yalnız değişen gider
  fark(hep) { const yeni = [], sil = [], cur = new Map(); for (const d of this.yigin) { d.id ||= ++this.did; cur.set(d.id, 1); if (hep || !this.onc.has(d.id)) yeni.push([d.id, d.s, r2(d.x), r2(d.y), r2(d.z), r2(d.vx || 0), r2(d.vy || 0), r2(d.vz || 0), r2(d.a), d.yer ? 1 : 0]); } if (!hep) { for (const k of this.onc.keys()) if (!cur.has(k)) sil.push(k); this.onc = cur; } const L = {}; for (const [k, l] of [['tez', this.tez], ['kt', this.kt], ['tg', this.tg], ['tc', this.tc], ...this.P.map(p => ['@' + p.id, p.sirt])]) { const j = kisalt(l), s = j.join(); if (hep || this.onL[k] !== s) { L[k] = j; if (!hep) this.onL[k] = s; } } return hep || yeni.length || sil.length || Object.keys(L).length ? { y: yeni, x: sil, L, h: hep ? 1 : 0 } : null; }
  // ---- konuk: gelen hâli işler
  farkAl(m) { let n = 0; if (m.h) this.yigin = []; if (m.x.length) { const s = new Set(m.x); this.yigin = this.yigin.filter(d => !s.has(d.id)); } for (const [id, s, x, y, z, vx, vy, vz, a, yer] of m.y) { this.yigin.push({ id, s, x, y, z, vx, vy, vz, a, b: 0, yer, t: yer ? 3 : 0 }); n++; } for (const k in m.L) { const l = ac(m.L[k]); if (k[0] === '@') { const p = this.P.find(q => q.id === k.slice(1)); if (p) p.sirt.splice(0, p.sirt.length, ...l); else (this.bekS ||= {})[k.slice(1)] = l; } else this[k] = l; } return m.h ? 0 : n; }
  al_(m) {
    const S = this.S, bul = (L, id) => L.find(q => q.id === id), yum = (o, x, z) => { if (o.x == null || Math.hypot(o.x - x, (o.z ?? z) - z) > 4) { o.x = x; o.z = z; } o.tx = x; o.tz = z; return o; }; S.para = m.p; S.od = m.od; this.kasa = m.ks; this.vk = m.vk; this.pn = m.pn; this.pence.d = m.pn[3];
    const L = []; for (const [id, x, z, yx, yz, hiz, ip, as, dus] of m.P) { let p = bul(this.P, id); if (!p) { p = { id, a: { dus: 0 }, sirt: this.bekS?.[id] || [], ip: 0 }; } p.yok = 0; if (p !== this.ben) { Object.assign(yum(p.a, x, z), { yx, yz, hiz, dus }); p.as = as; } p.ip = ip; L.push(p); } if (!L.includes(this.ben)) L.unshift(this.ben); this.P = L;
    if (!m.c) this.cek = null; else { const q = m.c, o = this.cek?.b.id === q.b[0] ? this.cek : { b: { id: q.b[0], s: q.b[1] }, p: q.p, g: q.g, t: 0 }; Object.assign(o, { hp: q.p, hg: q.g, d: q.d, v: q.v, x: q.x, z: q.z, y: q.y, r: q.r, n: q.n, N: q.N }); this.cek = o; }
    this.balik = m.b.map(([id, s, x, z, y, h, k]) => { const b = bul(this.balik, id) || { id, s, x, z, f: 0 }; if (Math.abs(b.z - z) > 1.5 || Math.abs(b.x - x) > .5) { b.x = x; b.z = z; } else b.z = lp(b.z, z, .25); return Object.assign(b, { y, h, k }); });
    this.ray = m.r.map(([id, s, n, k, z, y, kes, bi, vz]) => { const b = bul(this.ray, id) || { id, s, n, k, z, y, t: 0, bi }; return Object.assign(b, { hk: k, hz: z, hy: y, kes, hbi: bi, vz }); });
    this.mus = m.m.map(([id, x, z, n, al, on, git, c, h, el]) => Object.assign(yum(bul(this.mus, id) || { id }, x, z), { n, al, on, git, c, h, el: el < 0 ? null : el, yz: -1 })); this.kur = m.k.map(([id, x, git, s, n, al]) => Object.assign(yum(bul(this.kur, id) || { id }, x, 0), { git, s: ac(s), n, al }));
    this.ozel = m.o && Object.assign(yum(this.ozel?.id === m.o[0] ? this.ozel : { id: m.o[0] }, m.o[5], m.o[6]), { s: m.o[1], n: m.o[2], al: m.o[3], t: m.o[4], h: m.o[7], git: m.o[8] }); this.fok = m.f.map(([x, z, yx, yz, h, s], i) => Object.assign(yum(this.fok[i] || {}, x, z), { yx, yz, h, s: ac(s) }));
  }
  izle(dt) {
    const k = 1 - Math.exp(-dt * 12), c = this.cek, p = this.pence; for (const b of this.balik) { b.k = Math.max(0, b.k - dt); b.f += dt; b.z += b.y * b.h * (b.k > 0 ? 3.2 : 1) * dt; } for (const L of [this.mus, this.kur, this.fok, this.ozel ? [this.ozel] : []]) for (const o of L) { o.x = lp(o.x, o.tx, k); o.z = lp(o.z, o.tz, k); }
    for (const b of this.ray) { b.t += dt; b.k = lp(b.k, b.hk, k); b.z = lp(b.z, b.hz, k); b.y = lp(b.y, b.hy, k); if (b.y > .99) b.y = 1; b.bi = lp(b.bi || 0, b.hbi, k); if (b.bi > .985) b.bi = 1; }
    if (c) { c.t += dt; c.p = cl(lp(c.p + c.v * dt, c.hp, k * .5)); c.g = lp(c.g, c.hg, k); this.ip.forEach((q, i) => this.ipYeri(q, i, dt)); const q = this.baligin(c); p.x = q.x; p.y = q.y; p.z = q.z; this.hedef = null; }
    else { const ben = this.vk === this.ben.id && p.d === 'gez' && this.bolgede(); if (ben) this.kul(this.ben, () => super.penceAdim(dt)); else if (this.pn) { this.hedef = null; p.x = lp(p.x, this.pn[0], k); p.y = lp(p.y, this.pn[1], k); p.z = lp(p.z, this.pn[2], k); } }
    this.yiginAdim(dt); this.dolu = this.sirt.length >= this.kap;
  }
}
