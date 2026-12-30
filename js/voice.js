// 말풍선 대사를 읽어주는 목소리. 지원하지 않는 곳에서는 조용히 글자만 나와요
const VOICES = [['rounded', '목소리 1'], ['buttery', '목소리 2'], ['glassy', '목소리 3'], ['airy', '목소리 4'], ['', '끄기']];
const Voice = {
  t: null, name: 'rounded', busy: 0, token: 0, wait: 0, missed: null, speaking: false, onTalk: null, onReady: null,
  init() { if (window.claude && claude.use) claude.use('tts').then(t => { this.t = t; if (!t) return; t.onState(({ state }) => { this.speaking = state === 'speaking'; }); this.onReady && this.onReady(); }).catch(() => { }); },
  clean(s) { // 글자 그대로 읽으면 이상한 것들 다듬기
    return s.replace(/\([^)]*\)/g, '').replace(/([가-힣])([ㅏ-ㅣ]+)/g, (_, c, v) => c + '아'.repeat(Math.min(2, v.length))).replace(/[ㄱ-ㅎㅏ-ㅣ]+/g, ' ').replace(/[;~—"“”]+/g, ' ').replace(/^\s*(\d+)\.\s/, '$1번. ').replace(/([.!?…])\n+/g, '$1 ').replace(/\n+/g, '. ').replace(/\s+([.!?…,])/g, '$1').replace(/\s+/g, ' ').trim();
  },
  say(text, chat) {
    const now = performance.now(), s = this.clean(text); if (!this.t || !this.name || !Sound.on || document.hidden || now < this.wait || !/[가-힣A-Za-z0-9]/.test(s) || /^\d+!?$/.test(s)) return;
    if (!chat && this.busy === 2) return; const id = ++this.token; this.busy = chat ? 2 : 1; const o = { voice: this.name }; if (!chat) o.language = 'ko'; // 채팅 답을 읽는 중에는 혼잣말로 끊지 않아요
    this.t.speak(s, o).catch(e => { const c = e && e.code; if (c === 'rate_limited') this.wait = performance.now() + 30000; else if (c === 'not_granted') { this.t = null; this.onReady && this.onReady(); } else if (id === this.token && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) this.missed = [text, now]; }).then(() => { if (id === this.token) { this.busy = 0; this.speaking = false; } });
  },
  touch() { const m = this.missed; this.missed = null; if (m && performance.now() - m[1] < 6000) this.say(m[0]); }, // 첫 터치 전에 못 읽은 인사
  stop() { this.token++; this.busy = 0; this.speaking = false; if (this.t) try { this.t.stop(); } catch (e) { } },
};
