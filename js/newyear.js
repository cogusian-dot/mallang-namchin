// 연말·새해 인사와, 1월 1일 00:00에 방 불 끄고 케이크 초 켜는 장면
const NOW = () => new Date(Date.now() + (window.__off || 0));
const YE = [['채랭아 올해 고생 많았어', 'love'], ['오늘이 올해 마지막 날이야', 'explain'], ['올해 제일 잘한 일\n채현이 만난 거', 'love'], ['이따 12시에\n같이 촛불 끄자', 'cheer'], ['채랭아 올해 고생 많았어. 올해 제일 잘한 일은 너 만난 거야. 내년에도 옆에 있을게. 사랑해.', 'love']];
const NYL = [['채랭아 새해 복 많이 받아', 'love'], ['새해 첫날부터 채랭이 보니까 좋네', 'giggle'], ['올해도 말랑하자 채랭아', 'giggle'], ['올해는 편입 꼭 붙을게', 'proud'], ['해피뉴이어 채랭아', 'cheer']];
const NY_ON = false; // 새해 이벤트·연말/새해 인사 스위치
const season = () => { if (!NY_ON) return null; const d = NOW(), m = d.getMonth(), n = d.getDate(); return m === 11 && n >= 30 ? (n === 31 ? YE : [YE[0], YE[2]]) : m === 0 && n <= 3 ? NYL : null; };
const GLYPH = { 0: [[.5, 1], [.1, .8], [.08, .3], [.5, 0], [.92, .3], [.9, .8], [.5, 1]], 1: [[.2, .78], [.55, 1], [.55, .5], [.55, 0]], 2: [[.08, .76], [.3, .99], [.78, .95], [.86, .62], [.45, .28], [.08, .02], [.5, .0], [.94, .02]], 3: [[.1, .9], [.6, 1], [.85, .75], [.45, .54], [.9, .3], [.6, 0], [.08, .1]], 4: [[.7, 0], [.7, 1], [.05, .3], [.95, .3]], 5: [[.9, 1], [.2, .98], [.15, .56], [.7, .6], [.88, .25], [.5, 0], [.08, .1]], 6: [[.8, .95], [.3, .75], [.1, .3], [.5, 0], [.88, .28], [.5, .55], [.15, .35]], 7: [[.06, .96], [.5, .98], [.92, .97], [.62, .5], [.4, 0]], 8: [[.5, .54], [.15, .78], [.5, 1], [.85, .78], [.5, .54], [.1, .25], [.5, 0], [.9, .25], [.5, .54]], 9: [[.85, .65], [.5, .45], [.12, .72], [.5, 1], [.88, .7], [.75, .3], [.4, 0]] };
const flameMat = [['#FFB02E', .92], ['#FFF9DC', 1]].map(([c, o]) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false }));
function flameG(p, s = 1) { const g = grp(p), a = add(g, SPH, flameMat[0], 0, .045 * s, 0, false), b = add(g, SPH, flameMat[1], 0, .034 * s, .026 * s, false); a.scale.set(.034 * s, .068 * s, .034 * s); b.scale.set(.018 * s, .038 * s, .018 * s); a.receiveShadow = b.receiveShadow = false; g.visible = false; return g; }
function cakeModel(Y) {
  const g = grp(), cream = M('#FFF3E2'), pink = M('#F7A8B8'), red = M('#E8434F', { r: .35 }); puck(g, M('#FFFFFF', { r: .4 }), .64, .05, 0, .02, 0, .02); puck(g, cream, .52, .22, 0, .15, 0, .05); puck(g, pink, .535, .07, 0, .245, 0, .034);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ell(g, pink, .06, .055 + (i % 3) * .018, .035, Math.cos(a) * .512, .2 - (i % 3) * .012, Math.sin(a) * .512); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .17, x = Math.cos(a) * .41, z = Math.sin(a) * .41; ell(g, cream, .066, .035, .066, x, .285, z); if (z < .2) { ell(g, red, .046, .056, .046, x, .335, z); ell(g, M('#6FAE55'), .026, .008, .026, x, .387, z); } }
  const col = ['#FF7F9E', '#5BB8F0', '#FFC23C', '#8E7BF0'], fl = []; [...String(Y)].forEach((d, i) => { const W = .165, H = .235, x0 = (i - 1.5) * .218 - W / 2, top = GLYPH[d].reduce((a, b) => b[1] > a[1] ? b : a); tube(g, M(col[i], { r: .45 }), GLYPH[d].map(([x, y]) => [x0 + x * W, .315 + y * H, .1]), .026, 40, 9); const wx = x0 + top[0] * W; cyl(g, '#4A3A30', .007, .007, .05, wx, .315 + H + .042, .1, 8); const f = flameG(g, 1.55); f.position.set(wx, .315 + H + .062, .1); fl.push(f); }); g.flames = fl; return g;
}
let ny = null, nyDark = 0, nyDarkT = 0; // ny: 장면이 진행 중일 때 상태
const GLOW0 = { c: new THREE.Color('#FFD9B0'), p: V(3.1, 2.1, -1.5) };
function stepNY(dt) {
  nyDark = damp(nyDark, nyDarkT, 3.2, dt); if (nyDark > .005) { const k = 1 - nyDark * .84; for (const l of [hemi, sun, fill, lamp]) l.intensity *= k; }
  RM.led.visible = nyDark < .25;
  if (!ny) { if ($('#count').textContent || $('#blow').classList.contains('on')) { $('#count').textContent = ''; $('#blow').classList.remove('on'); } return; }
  let n = 0; for (const f of ny.flames) if (f.visible) { n++; const s = f.s ?? 1, t = C.time * 9 + f.position.x * 30; f.scale.set(s, s * (1 + Math.sin(t) * .1 + Math.sin(t * 2.3) * .06), s); f.rotation.x = (ny.blow || 0) * -.9 + 0; f.rotation.z = Math.sin(t * .7) * .08; }
  glow.color.set('#FFAE5C'); glow.position.copy(ny.at).add(V(0, .85, .25)); glow.distance = 6; glow.intensity = damp(glow.intensity, n * .62 * (1 + Math.sin(C.time * 11) * .05 + Math.sin(C.time * 17) * .04), 12, dt);
}
function endNY() { if (!ny) return; ny = null; nyDarkT = 0; glow.intensity = 0; glow.color.copy(GLOW0.c); glow.position.copy(GLOW0.p); glow.distance = 4; }
const ny1 = y => new Date(y, 0, 1).getTime();
function checkNY() { if (!NY_ON) return; // 1초마다: 자정 30초 전이거나, 새해 첫날 처음 열었을 때
  if (ny || (act && act.key === 'newyear') || (pending && pending[3] === 'newyear')) return; const d = NOW(), Y = d.getFullYear();
  if (d.getMonth() === 11 && d.getDate() === 31 && S.ny < Y + 1 && ny1(Y + 1) - d < 32e3) startNY(Y + 1, ny1(Y + 1), false); else if (d.getMonth() === 0 && d.getDate() === 1 && S.ny < Y) startNY(Y, 0, false);
}
const startNY = (Y, at, pre) => { closePops(); if (sheet.classList.contains('on')) closeSheet(); $('#dock').classList.remove('chatting'); focus = 0; panX = 0; const was = visiting(); keepG = was; if (was) { act.gen.return(); act = null; } keepG = false; run('newyear', A.newyear(Y, at, pre), false, 'newyear'); visitBtn(); };
const previewNY = () => { const d = NOW(), Y = d.getFullYear() + (d.getMonth() > 5 ? 1 : 0); startNY(Y, d.getTime() + 9e3, true); };
const song = [[392, 1], [523, 1.5], [523, .5], [523, 1], [659, 1], [587, 1.5], [523, .5], [587, 1], [659, 1], [523, 1.5], [523, .5], [659, 1], [784, 1], [880, 2.4]]; // 올드 랭 사인
A.newyear = function* (Y, at, pre) {
  const cx = 0, tz = 1.4, hx = -.7, gx = .72, g = guest(); try {
    const here = visiting(); if (!here) { g.root.position.set(3.1, 0, .9); g.posture = 'floor'; asG(() => { C.reset(true); C.expr('happy', 'open', { blush: .7 }); }); g.root.visible = true; Sound.ding(); }
    yield* both((function* () { if (posture !== 'floor' || Math.hypot(root.position.x - hx, root.position.z - .2) > .1) yield* walk(hx, .2, 2.8); yield* turn(.2, .2); })(), (function* () { if (Math.hypot(root.position.x - gx, root.position.z - .2) > .1) yield* walk(gx, .2, 2.6); yield* turn(-.2, .2); if (!here) { say('재혁아 나 왔당!!', 1.6); yield* wait(1.3, e => vpose('cheer', e)); root.position.y = 0; } })()); RM.table.position.set(cx, 0, tz); RM.table.visible = true; RM.table.scale.setScalar(.01); Sound.pop(); food = cakeModel(Y); food.position.set(cx, .458, tz); food.scale.setScalar(.01); scene.add(food);
    ny = { flames: food.flames, at: food.position.clone(), blow: 0, two: true }; asG(() => { C.reset(); }); sit('floor'); C.T.hy = .62; C.hands(-.45, .7, .3); C.expr('happy', 'grin', { blush: .6 }); say(at ? '곧 새해다\n같이 세자' : '채랭아 새해야\n같이 촛불 끄자', 4);
    yield* wait(1.1, e => { const s = Math.min(1, e * 4), b = s + Math.sin(s * PI) * .25; RM.table.scale.setScalar(b * .88); food.scale.setScalar(Math.min(1, Math.max(.01, (e - .15) * 4))); });
    // 카운트다운: 진짜 시계에 맞춰요
    let shown = 99; const cnt = $('#count'); while (at && at - NOW() > 0) { const s = Math.ceil((at - NOW()) / 1000); if (s !== shown) { shown = s; if (s <= 10) { cnt.textContent = s; cnt.classList.remove('pop'); void cnt.offsetWidth; cnt.classList.add('pop'); Sound.pluck(s <= 3 ? 784 : 523); C.boing(1.4); if (s === 3) say('셋!', 1); if (s === 2) say('둘!', 1); if (s === 1) say('하나!', 1); } } const w = Math.sin(C.time * 6); C.hands(-.55, .85 + w * .08, .3, .55, .85 - w * .08, .3); C.T.hZ = w * .05; yield; } cnt.textContent = '';
    // 불 끄고 초에 불붙이기
    Sound.snap(); dimT = 1; nyDarkT = 1; C.expr('open', 'o', { blush: .5 }); C.T.hZ = 0; C.hands(-.4, .5, .4); yield* wait(1.1); say('초에 불 붙일게', 2.4); C.expr('open', 'smile', { blush: .5 });
    const Q = qE(.3, -.1, -.5), wick = f => food.localToWorld(f.position.clone()); C.handK = 10; C.grip('L', 'pinch', Q); piece = grp(C.arm.L.rig.pinch.tip); const st = cyl(piece, M('#E8C79A'), .009, .009, .24, .09, 0, 0, 8); st.rotation.z = PI / 2; const mf = flameG(piece, 1.1); mf.position.set(.21, 0, 0); mf.rotation.z = .5; mf.visible = true; C.T.lean = .1; C.T.hX = .1; Sound.huff();
    const end = V(.21, 0, 0).multiplyScalar(K).applyQuaternion(Q); for (const [i, f] of ny.flames.entries()) { const w = wick(f); yield* wait(i ? .38 : .7, () => C.tipTo('L', w.clone().sub(end).add(V(0, .05, .05)), Q)); yield* wait(.2, () => C.tipTo('L', w.clone().sub(end), Q)); f.visible = true; f.s = .1; Sound.pluck([523, 587, 659, 784][i] || 784); yield* wait(.14, e => { f.s = Math.min(1, .1 + e * 7); }); f.s = 1; }
    C.arm.L.rig.pinch.tip.remove(piece); piece = null; C.ungrip(); C.handK = 14; C.T.lean = 0; C.T.hX = 0;
    // 노래, 소원
    C.expr('happy', 'smile', { blush: .75 }); let k = 0, nt = 0; yield* wait(song.reduce((a, b) => a + b[1], 0) * .42, e => { if (k < song.length && e >= nt) { Sound.pluck(song[k][0]); Sound.pluck(song[k][0] / 2); nt += song[k++][1] * .42; } const w = Math.sin(e * 3.7); C.T.sway = w * .07; C.T.hZ = -w * .1; const c = Math.abs(Math.sin(e * 3.7)); C.hands(-.08 - c * .2, .72, .5, .08 + c * .2, .72, .5); });
    C.T.sway = C.T.hZ = 0; say('소원 빌자\n눈 감아', 3); C.expr('sleep', 'smile', { blush: .7 }); C.T.hX = .12; yield* wait(3.2, () => C.hands(-.07, .74, .5, .07, .74, .5));
    C.T.hX = 0; C.expr('open', 'smile', { blush: .7 }); say('다 빌었어?\n같이 불자', 6); ny.go = false; $('#blow').classList.add('on'); let said = 0; yield* wait(25, e => { C.hands(-.42, .5, .42); C.T.hZ = Math.sin(e * 2) * .05; if (e > 11 && !said) { said = 1; say('채랭아 얼른 불어', 4); } if (ny.go) throwDone(); }); doneFlag = false; $('#blow').classList.remove('on');
    // 후~
    C.T.hZ = 0; C.expr('squeeze', 'open', { blush: .6 }); C.T.lean = -.1; C.T.hX = -.1; C.hands(-.4, .5, .3); yield* wait(.5); C.expr('happy', 'o', { puff: 1, blush: .7 }); C.T.lean = .2; C.T.hX = .08; say('후우~', 1.6); Sound.blow();
    let out = 0; yield* wait(1.2, e => { ny.blow = Math.min(1, e * 3); const o = [1, 2, 0, 3]; if (out < 4 && e > .4 + out * .19) { const f = ny.flames[o[out++]], p = wick(f); f.visible = false; for (let i = 0; i < 2; i++) fx('puff', p.clone(), V(rand(-.12, .12), .5, .15), 1.3, { s: .35, sway: .3 }); } });
    ny.flames.forEach(f => { f.visible = false; }); if (!pre) { S.ny = Y; save(); } C.expr('open', 'o'); C.T.lean = 0; C.T.hX = 0; yield* wait(1.1);
    // 불 켜고 새해 인사
    Sound.snap(); dimT = 0; nyDarkT = 0; $('#flash').classList.remove('on'); C.expr('happy', 'grin', { blush: .95 }); C.boing(4); Sound.tada(); say('채랭아\n새해 복 많이 받아!!', 4.2); let b = 0; yield* wait(4.4, e => { if (e > b) { b += .55; burst(pick(['star', 'heart']), 9, V(cx + rand(-1.1, 1.1), rand(2, 2.9), .7), 2); if (b < 3) Sound.pop(); } const h = Math.abs(Math.sin(e * 6)); C.hands(-.66, 1.15 + h * .12, .2); C.T.hy = .62 + h * .06; C.T.hZ = Math.sin(e * 6) * .08; });
    C.T.hZ = 0; C.T.hy = .62; C.expr('happy', 'smile', { blush: .95 }); say('작년에 제일 잘한 일은 너 만난 거야. 올해도 옆에 꼭 붙어 있을게. 사랑해 채현아.', 9); Sound.love(); burst('heart', 12, headTop(.4), 1.8); gain({ happy: 20 }, 20); yield* wait(9, e => { C.hands(-.62, .9 + Math.sin(e * 5) * .06, .42, .62, .9 - Math.sin(e * 5) * .06, .42); C.T.hZ = Math.sin(e * 2.4) * .09; });
    asG(() => say('나두 사랑해\n올해두 내꺼얌', 3.4)); yield* wait(3.2, e => { C.T.hZ = Math.sin(e * 4) * .08; }); ny.two = false; endNY(); RM.table.visible = false; scene.remove(food); food = null; asG(() => C.reset()); C.reset(); yield* cuddle(true); yield* leave();
  } finally { endNY(); hideG(); lastVisit = C.time; setTimeout(visitBtn); $('#count').textContent = ''; $('#blow').classList.remove('on'); }
};
$('#blow').onclick = () => { Sound.init(); if (ny) ny.go = true; };
setInterval(() => { if (!document.hidden && !window.__pause) checkNY(); }, 1000);
