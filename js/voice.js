// 말풍선 대사를 읽어주는 남자 목소리. 대사마다 미리 만들어 둔 녹음(js/voices/*.js)을 이어서 틀어요
const VOICES = [['rounded', '목소리 1'], ['buttery', '목소리 2'], ['glassy', '목소리 3'], ['airy', '목소리 4'], ['', '끄기']];
const PACKS = {}, packIn = (n, p) => { PACKS[n] = p; };
function clipVoice() {
  if (!(window.AudioContext || window.webkitAudioContext)) return null;
  const loads = {}, bufs = new Map(); let cb = () => { }, live = [], run = 0;
  const load = n => loads[n] || (loads[n] = new Promise((ok, no) => { const e = document.createElement('script'); e.src = `js/voices/${n}.js`; e.onload = () => PACKS[n] ? ok(PACKS[n]) : no(new Error('pack')); e.onerror = () => { delete loads[n]; e.remove(); no(new Error('load')); }; document.head.append(e); }));
  const buf = (n, p, k) => { const id = n + k; if (bufs.has(id)) return bufs.get(id); if (bufs.size > 160) bufs.delete(bufs.keys().next().value); const b = atob(p[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const r = new Promise((ok, no) => { const q = Sound.ctx.decodeAudioData(u.buffer, ok, no); if (q && q.catch) q.catch(no); }); bufs.set(id, r); return r; };
  const num = (n, u) => { const o = [], h = Math.floor(n / 1000), a = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10; if (h) o.push('#k' + h); if (a) o.push('#h' + a); if (t) o.push('#t' + t); o.push('#' + u + n % 10); return o; };
  // 녹음에 없는 말(클로드가 새로 지어낸 답)은 재혁이 목소리로 웅얼웅얼
  const V = [0, 1, 0, 1, 4, 1, 4, 1, 8, 0, 1, 1, 8, 13, 4, 1, 20, 13, 18, 20, 20], O = { 1: 0, 4: 3, 8: 7, 10: 9, 13: 12, 14: 12, 15: 0, 16: 3, 17: 7 };
  const mumble = s => [...s.replace(/\d/g, d => '영일이삼사오육칠팔구'[d])].filter(c => /[가-힣]/.test(c)).slice(0, 26).map(c => { const x = c.charCodeAt(0) - 0xAC00, o = Math.floor(x / 588); return `@${o in O ? O[o] : o}_${V[Math.floor(x % 588 / 28)]}`; });
  const plan = (p, s) => { // [[조각들, 뒤에 쉬는 시간]]
    const out = [], K = t => t.replace(/[^가-힣A-Za-z0-9]/g, '');
    const one = (t, gap) => { const k = K(t).replace(/^7월16일$/, '칠월십육일'); if (!k) return; if (p[k]) return out.push([[k], gap, 1]); let m; if ((m = /^(?:오늘)(\d+)일째$/.exec(k)) && +m[1] < 4000) return out.push([['#오늘', ...num(+m[1], 'd')], gap, 1, .02]); if ((m = /^(\d+)일남았어$/.exec(k)) && +m[1] < 4000) return out.push([num(+m[1], 'n'), gap, 1, .01]); return false; };
    if (one(s, .1) !== false) return out;
    for (const t of s.split(/(?<=[.!?…])\s+/)) { if (one(t, .22) !== false) continue; const c = t.split(/,\s*/); if (c.length > 1 && c.every(x => p[K(x)])) { c.forEach(x => one(x, .12)); continue; } for (const w of t.split(/\s+/)) { const g = mumble(w); if (p[K(w)]) out.push([[K(w)], .06, 1]); else if (g.length) out.push([g, .07, 0]); } }
    return out;
  };
  return { onState(f) { cb = f; }, load, plan, stop() { run++; live.forEach(n => { try { n.stop(); } catch (e) { } }); live = []; cb({ state: 'idle' }); }, unlock() { Sound.init(); load(Voice.name || 'rounded').catch(() => { }); },
    async speak(text, o) {
      if (!Voice.unlocked) throw { code: 'locked' }; Sound.init(); if (!Sound.ctx) return; this.stop(); const id = run, pk = await load(o.voice); if (id !== run) return;
      const parts = plan(pk, text), L = await Promise.all(parts.map(async ([ks, gap, real, lap]) => [(await Promise.all(ks.filter(k => pk[k]).map(k => buf(o.voice, pk, k).catch(() => null)))).filter(Boolean), gap, real, lap])); if (id !== run) return;
      const ac = Sound.ctx; if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 400))]); if (id !== run) return; let at = ac.currentTime + .03; const t0 = at;
      for (const [bs, gap, real, lap] of L) { for (const b of bs) { const n = ac.createBufferSource(); n.buffer = b; n.connect(Sound.voiceOut); if (real) { n.start(at); at += b.duration - (lap || 0); } else { const d = Math.min(b.duration, .19); n.playbackRate.value = rand(.96, 1.06); n.start(at); n.stop(at + d); at += d * .72; } live.push(n); } at += gap; }
      if (at === t0) return; cb({ state: 'speaking' }); await new Promise(r => setTimeout(r, (at - ac.currentTime) * 1000)); if (id === run) { live = []; cb({ state: 'idle' }); }
    } };
}
const Voice = {
  t: null, name: 'rounded', busy: 0, token: 0, wait: 0, missed: null, speaking: false, unlocked: false, onReady: null,
  init() {
    const use = t => { this.t = t; if (!t) return; t.onState(({ state }) => { this.speaking = state === 'speaking'; }); this.onReady && this.onReady(); };
    use(clipVoice());
  },
  clean(s) { // 글자 그대로 읽으면 이상한 것들 다듬기
    return s.replace(/\([^)]*\)/g, '').replace(/([가-힣])([ㅏ-ㅣ]+)/g, (_, c, v) => c + '아'.repeat(Math.min(2, v.length))).replace(/[ㄱ-ㅎㅏ-ㅣ]+/g, ' ').replace(/[;~—"“”]+/g, ' ').replace(/^\s*(\d+)\.\s/, '$1번. ').replace(/([.!?…])\n+/g, '$1 ').replace(/\n+/g, '. ').replace(/\s+([.!?…,])/g, '$1').replace(/\s+/g, ' ').trim();
  },
  say(text, chat, as) {
    const now = performance.now(), s = this.clean(text); if (!this.t || !this.name || !Sound.on || document.hidden || now < this.wait || !/[가-힣A-Za-z0-9]/.test(s) || /^\d+!?$/.test(s)) return;
    if (!chat && this.busy === 2) return; const id = ++this.token; this.busy = chat ? 2 : 1; const o = { voice: as || this.name }; // 채팅 답을 읽는 중에는 혼잣말로 끊지 않아요
    this.t.speak(s, o).catch(e => { const c = e && e.code; if (c === 'rate_limited') this.wait = performance.now() + 30000; else if (c === 'not_granted') { this.t = null; this.onReady && this.onReady(); } else if (id === this.token && !this.unlocked) this.missed = [text, now]; }).then(() => { if (id === this.token) { this.busy = 0; this.speaking = false; } });
  },
  touch() { const first = !this.unlocked; this.unlocked = true; if (first) this.firstAt = performance.now(); const m = this.missed; this.missed = null; if (m && performance.now() - m[1] < 15000) this.say(m[0]); else if (first && this.t && this.t.unlock) this.t.unlock(); }, // 첫 터치 전에 못 읽은 인사
  stop() { this.token++; this.busy = 0; this.speaking = false; if (this.t) try { this.t.stop(); } catch (e) { } },
};
