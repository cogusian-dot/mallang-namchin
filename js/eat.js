// 먹는 손과 먹는 동작. 손가락이 있는 손 3종: chop(젓가락질) pinch(집기) hold(피자 받쳐 들기)
// 손 좌표는 "화면에서 본 방향" 기준이고, 왼쪽 손(재혁이의 오른손)이 안쪽(+x)을 향해요
const TIP = V(.6, -.07, .02), PIN = V(.235, -.005, .01);
function buildHands(C) {
  const sk = C.mat.skin, F = (g, p, r = .034) => tube(g, sk, p, r, 12, 9), steel = M('#D3D8DF', { r: .25, m: .6, nb: 1 });
  const stick = (g, a, b) => { const A = V(...a), B = V(...b), m = add(g, new THREE.CylinderGeometry(.0105, .019, A.distanceTo(B), 10), steel); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize()); return m; };
  for (const k of ['L', 'R']) {
    const a = C.arm[k], rig = a.rig = { mitt: grp(a.end) }; a.end.children.filter(c => c !== rig.mitt && c !== a.cuff).forEach(c => rig.mitt.add(c)); a.gq = new THREE.Quaternion(); a.gt = new THREE.Quaternion(); a.grip = '';
    const mk = (n, f) => { const g = rig[n] = grp(a.end); if (k === 'R') g.scale.x = -1; f(g); g.visible = false; };
    mk('chop', g => {
      ell(g, sk, .108, .1, .082, -.015, .005, 0); ell(g, sk, .06, .075, .06, .035, .035, .03);
      F(g, [[.02, .06, .045], [.09, .098, .07], [.155, .072, .062], [.2, .03, .035]]); F(g, [[.03, .02, .062], [.105, .045, .088], [.17, .018, .07], [.212, -.018, .03]]);
      F(g, [[.025, -.025, .06], [.095, -.018, .088], [.145, -.048, .062], [.15, -.066, .018]]); F(g, [[.01, -.062, .05], [.065, -.068, .075], [.1, -.09, .045], [.09, -.098, .01]], .03);
      F(g, [[-.04, .06, -.02], [.03, .1, -.025], [.11, .082, -.015], [.175, .035, .0]], .037);
      stick(g, [.6, -.082, .02], [-.13, .118, .0]); const up = g.up = grp(g, .12, .07, .01); stick(up, [.48, -.13, .01], [-.24, .09, .0]);
      g.tip = grp(g, TIP.x, TIP.y, TIP.z); });
    mk('pinch', g => {
      ell(g, sk, .105, .095, .085, -.02, .01, 0); ell(g, sk, .06, .07, .06, .035, .02, .02);
      F(g, [[.02, .055, .025], [.1, .105, .045], [.185, .1, .045], [.235, .062, .035]]); F(g, [[.025, .05, -.02], [.105, .112, -.015], [.19, .106, -.015], [.24, .066, -.015]]);
      F(g, [[.02, .02, .055], [.09, .035, .085], [.135, .01, .07], [.12, -.02, .04]], .032); F(g, [[.01, -.03, .055], [.07, -.03, .08], [.11, -.05, .055], [.09, -.065, .025]], .029);
      F(g, [[-.02, -.05, .02], [.06, -.098, .03], [.15, -.1, .02], [.21, -.07, .01]], .038); g.tip = grp(g, PIN.x, PIN.y, PIN.z); });
    mk('hold', g => { // 조각의 옆 모서리를 잡아요: 엄지는 위, 네 손가락은 밑
      ell(g, sk, .085, .075, .11, -.06, -.01, 0); F(g, [[-.07, .035, .05], [-.01, .078, .05], [.06, .078, .03], [.105, .062, .015]], .037);
      for (let i = 0; i < 4; i++) F(g, [[-.06, -.03, .075 - i * .052], [.0, -.062, .08 - i * .055], [.075, -.06, .078 - i * .054], [.13, -.045, .07 - i * .05]], .031); });
  }
  C.open = 0; C.openT = 0;
}
const qE = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const handMixin = {
  grip(k, n, q) { const a = this.arm[k]; if (!n || n === 'mitt') { a.grip = ''; } else { if (!a.grip) a.gq.copy(a.end.quaternion); a.grip = n; if (q) a.gt.copy(q); } for (const r in a.rig) a.rig[r].visible = r === (a.grip || 'mitt'); },
  ungrip() { this.grip('L'); this.grip('R'); this.openT = 0; },
  tipTo(k, p, q) { const a = this.arm[k], o = a.grip === 'chop' ? TIP : PIN; if (q) a.gt.copy(q); this.handW(k, p.clone().sub(o.clone().multiplyScalar(this.kk || K).applyQuaternion(a.gt))); },
  mouthW(z = .8, x = 0, y = -.27) { return this.skull.localToWorld(V(x, y, z)); },
};
Object.assign(Character.prototype, handMixin);
// ── 한 입씩 줄어드는 음식 ──
function bitten(stage) { // 피자 조각: 뾰족한 끝부터 이빨 자국대로 사라져요. 0 그대로 ~ 3 테두리만
  const g = grp(), w = TAU / 6 * .94, R = .53, cut = [0, .17, .32, .45][stage], a0 = PI / 2 - w / 2, a1 = PI / 2 + w / 2, at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const edge = (sh, d) => { if (!stage) return sh.lineTo(0, .03 - d); const n = stage + 1; for (let i = 0; i < n; i++) { const b = a1 - (a1 - a0) * (i + 1) / n, m = a1 - (a1 - a0) * (i + .5) / n; sh.quadraticCurveTo(...at(m, cut + .095 - d), ...at(b, cut - d + (i % 2 ? .012 : 0))); } };
  const layer = (d, h, y, mt) => { const sh = new THREE.Shape(); sh.moveTo(...at(a0, stage ? cut - d : .03)); sh.absarc(0, 0, R, a0, a1); if (stage) sh.lineTo(...at(a1, cut - d)); edge(sh, d); const e = add(g, new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 10 }), mt, 0, y, 0); e.rotation.x = -PI / 2; };
  layer(.022, .022, 0, M('#E9BE85')); layer(0, .018, .028, M('#FFCB57', { r: .4 }));
  const pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + w * i / 8; pts.push([Math.cos(a) * .55, .03, -Math.sin(a) * .55]); } tube(g, M('#D9974E'), pts, .05, 14, 8);
  for (const [x, z] of [[0, -.24], [-.1, -.4], [.11, -.42]]) if (Math.hypot(x, z) > cut + (stage ? .09 : 0)) puck(g, M('#D8503C'), .06, .025, x, .062, z, .01); if (stage < 2) ell(g, M('#6FAE55'), .035, .012, .02, .05, .06, -.33); return g;
}
function boneIn(stage) { // 닭다리: 0 그대로, 1 한 입, 2 뼈만. 뼈 쪽을 잡아요
  const g = grp(), m = M('#D9893B', { b: .05 }), w = M('#F7DDBB', { b: .04 }), b = M('#FFF4E0'); cyl(g, b, .026, .026, .3, -.12, 0, 0, 10).rotation.z = PI / 2; ell(g, b, .042, .042, .042, -.27, .025, 0); ell(g, b, .042, .042, .042, -.27, -.025, 0);
  if (stage === 0) { ell(g, m, .17, .13, .13, .1, 0, 0); ell(g, m, .11, .09, .09, -.03, 0, 0); }
  if (stage === 1) { ell(g, m, .1, .1, .1, -.03, 0, 0); ell(g, m, .08, .11, .115, .035, -.012, 0); for (const [y, z] of [[.045, .035], [-.04, .04], [.0, -.045]]) ell(g, w, .05, .05, .05, .085, y, z); }
  if (stage === 2) { ell(g, w, .06, .036, .036, -.03, 0, 0); ell(g, b, .045, .05, .05, .05, 0, 0); } return g;
}
function cake(stage) { const g = grp(), t = M('#F0623C', { r: .3 }), L = stage ? .12 : .27; tube(g, t, [[-.06, .004, 0], [L * .45, .006, .004], [L, -.012, 0]], .054, 12, 10); if (stage) { const e = ell(g, M('#FFF1E2'), .016, .047, .047, L + .046, -.012, 0); e.castShadow = false; } return g; }
function strands() { // 위쪽 끝이 원점, 아래로 1만큼
  const g = grp(), m = M('#8C6A55'); for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * .026, z = (Math.floor(i / 3) - 1) * .022, w = rand(-.016, .016), c = new THREE.CatmullRomCurve3([V(x, .03, z), V(x * 1.3 + w, -.3, z), V(x * 1.7 - w, -.65, z * 1.4), V(x * 2.2 + w, -rand(.92, 1), z * 1.6)]); add(g, new THREE.TubeGeometry(c, 14, .017, 6), m); } return g;
}
const clearG = g => { while (g.children.length) g.remove(g.children[0]); };
// ── 음식별 동작 ──
const Eat = {
  * chew(t = 1.1, big = 1) { Sound.pop && C.boing(1.2); C.expr('happy', 'chew', { puff: big, blush: .55 }); let c = 0; yield* wait(t, e => { C.face.puff = big * .75 + Math.sin(e * 17) * .35; C.T.hZ = Math.sin(e * 8.5) * .05; if (Math.floor(e * 5) > c) { c++; Sound.chew(); } }); C.T.hZ = 0; },
  // 젓가락: 집을 때는 끝이 아래로, 먹을 때는 입 쪽으로 눕혀요
  DOWN: () => qE(.2, -.15, -.62), EAT: () => qE(.1, .5, .42),
  * noodle(cx, tz, parts, talk) {
    const D = this.DOWN(), E = this.EAT(), bowl = V(cx + .02, .86, tz - .04); C.grip('L', 'chop', D); C.handW('R', V(cx + .6, .78, tz - .1)); C.arm.R.gt.copy(qE(0, 0, 0)); C.handK = 10;
    for (let i = 0; i < 4; i++) {
      C.expr('open', 'smile'); C.T.lean = .12; C.T.hX = .14; C.openT = 1; C.tipTo('L', bowl.clone().add(V(-.05, .24, 0)), D); yield* wait(.45); C.tipTo('L', bowl.clone().add(V(0, -.06, 0))); yield* wait(.28);
      yield* wait(.5, e => { C.openT = .45 + .35 * Math.sin(e * 18); C.tipTo('L', bowl.clone().add(V(Math.sin(e * 13) * .05, -.05, Math.cos(e * 13) * .03))); }); C.openT = .22; // 면을 휘휘 풀어서
      piece = strands(); const tip = C.arm.L.rig.chop.tip, wp = V(); scene.add(piece); piece.scale.set(1, .05, 1); if (parts[parts.length - 1 - i]) parts[parts.length - 1 - i].visible = false; Sound.pop();
      const hang = (f, sw) => { tip.getWorldPosition(wp); piece.position.copy(wp); piece.rotation.z = sw; piece.scale.y = Math.max(.02, f); };
      yield* wait(.75, e => { const u = Math.min(1, e / .6); C.tipTo('L', bowl.clone().add(V(0, -.04 + u * .5, 0))); hang(Math.min(.52, wp.y - .76), Math.sin(e * 14) * .05 * u); });
      C.expr('open', 'open'); C.T.lean = .15; C.T.hX = .04; let m; yield* wait(.5, e => { m = C.mouthW(.86); C.tipTo('L', m, E); hang(Math.min(.52, Math.max(.3, wp.y - .74)), Math.sin(e * 12) * .05); });
      C.expr('happy', 'o', { blush: .5 }); Sound.slurp(); let s = 0; yield* wait(1.05, e => { m = C.mouthW(.86); C.tipTo('L', m.add(V(-.02, -.05 + Math.sin(e * 22) * .008, .01)), E); if (e > .5 && !s) { s = 1; Sound.slurp(); } tip.getWorldPosition(wp); const p = C.mouthW(.77); piece.position.copy(p); piece.rotation.z = Math.sin(e * 24) * .09; piece.scale.y = Math.max(.02, .52 * (1 - e / 1) ** .8); C.face.puff = e * .8; });
      scene.remove(piece); piece = null; C.openT = 0; C.T.lean = .1; C.T.hX = 0; C.tipTo('L', V(cx - .3, 1.08, tz - .05), qE(.2, -.1, -.35)); yield* this.chew(.95); if (i === 1) talk();
    } },
  * tteok(cx, tz, parts, talk) {
    const D = this.DOWN(), E = this.EAT(); C.grip('L', 'chop', D); C.handW('R', V(cx + .66, .62, tz - .3)); C.handK = 10; const hold = C.arm.L.rig.chop.tip;
    for (let i = 0; i < 4; i++) {
      const at = V(cx - .3 + ((i * 2) % 5) * .16, .7, tz - .02), src = parts[(i * 2) % 5]; C.expr('open', 'smile'); C.T.lean = .12; C.T.hX = .14; C.openT = 1; C.tipTo('L', at.clone().add(V(-.04, .24, 0)), D); yield* wait(.45); C.tipTo('L', at); yield* wait(.3); C.openT = .5; yield* wait(.14);
      src.visible = false; piece = grp(hold); piece.rotation.z = .15; piece.add(cake(0)); Sound.pop(); yield* wait(.4, e => C.tipTo('L', at.clone().add(V(0, .3 * Math.min(1, e / .3), 0))));
      for (const b of [0, 1]) { // 긴 떡은 두 입에 나눠서
        C.expr('open', 'open', { big: 1.15 }); C.T.lean = .14; C.T.hX = .04; yield* wait(.5, () => C.tipTo('L', C.mouthW(b ? .84 : 1.0, b ? -.08 : -.19), E)); yield* wait(.14, () => C.tipTo('L', C.mouthW(b ? .7 : .84, b ? -.02 : -.12), E));
        Sound.chew(); clearG(piece); if (!b) piece.add(cake(1)); C.expr('happy', 'chew', { puff: .8, blush: .55 }); C.tipTo('L', C.mouthW(1.05, -.42, -.5), qE(.15, .3, .3)); C.T.lean = .08; yield* this.chew(b ? .85 : .6, b ? 1 : .8); }
      C.arm.L.rig.chop.tip.remove(piece); piece = null; if (i === 1) talk();
    } },
  * sushi(cx, tz, parts, talk) {
    const D = qE(-.1, .1, -1.15), E = qE(.35, 1.0, .45); C.grip('L', 'pinch', D); C.handW('R', V(cx + .62, .62, tz - .34)); C.handK = 11; const hold = C.arm.L.rig.pinch.tip;
    for (let i = 0; i < 5; i++) {
      const src = parts[i], at = src.getWorldPosition(V()).add(V(0, .1, 0)); C.expr('open', 'smile'); C.T.lean = .12; C.T.hX = .14; C.tipTo('L', at.clone().add(V(-.03, .24, 0)), D); yield* wait(.42); C.tipTo('L', at); yield* wait(.32);
      src.visible = false; piece = grp(hold); const n = nigiri(...SUSHI[i]); n.rotation.set(0, PI / 2, 0); n.position.set(.06, -.085, 0); n.scale.setScalar(.92); piece.add(n); Sound.pop(); yield* wait(.3, e => C.tipTo('L', at.clone().add(V(0, .28 * Math.min(1, e / .22), 0))));
      C.expr('open', 'open', { big: 1.55, brow: .6 }); C.T.lean = .12; C.T.hX = -.05; yield* wait(.45, () => C.tipTo('L', C.mouthW(1.06, -.05, -.29), E)); // 아~
      C.handK = 20; yield* wait(.2, e => { C.tipTo('L', C.mouthW(1.06 - e * 1.5, -.03, -.29), E); }); piece.parent.remove(piece); piece = null; C.handK = 11; // 한입에 쏙
      C.expr('happy', 'chew', { puff: 1.5, blush: .6 }); C.boing(2.2); Sound.chew(); yield* wait(.16); C.tipTo('L', V(cx - .4, .95, tz - .02), qE(.1, .3, -.2)); C.T.lean = .06; C.T.hX = 0; yield* this.chew(1.05, 1.5); if (i === 1) talk();
    } },
  * pizza(cx, tz, parts, talk) {
    C.handK = 22; const X = V(1, 0, 0), q0 = new THREE.Quaternion();
    for (const [j, id] of [3, 2].entries()) {
      const src = parts[id], yaw = id === 3 ? PI : PI * 2 / 3; const pose = { p: V(cx, .53, tz), q: qE(0, yaw, 0) }, put = (p, q, k = 1) => { pose.p.lerp(p, k); pose.q.slerp(q, k); place(); };
      const place = () => { if (piece) { piece.position.copy(pose.p); piece.quaternion.copy(pose.q); } for (const s of [-1, 1]) { const h = s < 0 ? 'L' : 'R'; C.handW(h, V(-s * .275, .015, -.47).applyQuaternion(pose.q).add(pose.p)); C.arm[h].gt.copy(pose.q).multiply(FLIP); } };
      C.expr('open', 'smile'); C.T.lean = .32; C.T.hX = -.02; C.grip('L', 'hold'); C.grip('R', 'hold'); C.handK = 10; place(); yield* wait(.6);
      src.visible = false; piece = bitten(0); scene.add(piece); place(); Sound.pop(); C.handK = 26;
      const tilt = a => qE(-a, PI, 0), away = () => C.mouthW(.98, 0, -.4), atM = d => C.mouthW(.8, 0, -.29).add(V(0, d * .43, -d * .9)); // 끝이 입을 향하게
      yield* wait(.6, (e, dt) => { put(away().add(V(0, -.02, .08)), tilt(.7), 1 - Math.exp(-8 * dt)); C.T.lean = .16; C.T.hX = .04; });
      for (let b = 1; b <= 4; b++) {
        const eaten = [0, 0, .17, .32, .45][b]; C.expr('open', 'open', { big: 1.3 }); yield* wait(.42, (e, dt) => put(atM(eaten + .06), tilt(.45), 1 - Math.exp(-13 * dt))); C.T.hX = .12; yield* wait(.1); // 앙
        scene.remove(piece); piece = b < 4 ? bitten(b) : null; piece && scene.add(piece); place(); Sound.chew(); C.boing(1.6); C.expr('happy', 'chew', { puff: .9, blush: .55 }); C.T.hX = 0;
        const ch = b < 3 ? add(scene, CYL, M('#FFD877', { r: .35 })) : null; try { // 치즈 쭈욱
          yield* wait(.6, (e, dt) => { put(away().add(V(0, [0, .1, .19, .26, 0][b], -[0, .1, .2, .28, 0][b])), tilt(.78), 1 - Math.exp(-7 * dt)); if (ch) { const a = C.mouthW(.78), z = V(0, .04, -(b === 1 ? .22 : .37)).applyQuaternion(pose.q).add(pose.p); bone(ch, a, z, Math.max(.002, .02 * (1 - e / .55))); } });
        } finally { ch && scene.remove(ch); }
        if (b === 4) { C.ungrip(); C.handK = 12; C.hands(-.4, .5, .42); } yield* this.chew(b === 4 ? .9 : .55, .9); if (j === 0 && b === 1) talk();
      }
    } },
  * chicken(cx, tz, parts, talk) {
    const D = qE(0, .2, -.9), E = qE(.1, .55, .4); C.grip('L', 'pinch', D); C.handW('R', V(cx + .62, .62, tz - .3)); C.handK = 11; const hold = C.arm.L.rig.pinch.tip;
    for (let i = 0; i < 3; i++) {
      const src = parts[parts.length - 1 - i], at = src.getWorldPosition(V()).add(V(-.12, .06, 0)); C.expr('open', 'smile'); C.T.lean = .12; C.T.hX = .14; C.tipTo('L', at.clone().add(V(-.03, .2, 0)), D); yield* wait(.4); C.tipTo('L', at); yield* wait(.3);
      src.visible = false; piece = grp(hold); piece.position.x = .1; piece.add(boneIn(0)); piece.children[0].position.x = .12; Sound.pop(); yield* wait(.3, e => C.tipTo('L', at.clone().add(V(0, .3 * Math.min(1, e / .22), 0))));
      for (const b of [1, 2]) { C.expr('open', 'open', { big: 1.35 }); C.T.lean = .12; C.T.hX = .04; const x = b === 1 ? -.36 : -.24; yield* wait(.45, () => C.tipTo('L', C.mouthW(1.12, x, -.42), E)); yield* wait(.13, () => C.tipTo('L', C.mouthW(1.0, x + .05, -.4), E)); clearG(piece); piece.add(boneIn(b)); piece.children[0].position.x = .12; Sound.chew(); C.boing(1.6); C.expr('happy', 'chew', { puff: 1, blush: .55 }); C.tipTo('L', C.mouthW(1.05, -.6, -.6), qE(.1, .3, .25)); yield* this.chew(.85, 1); if (!i && b === 1) talk(); }
      hold.remove(piece); piece = null;
    } },
};
const FLIP = new THREE.Quaternion();
const SUSHI = [['#FF9A66', 1], ['#E8505B', 0], ['#FFE07A', 2], ['#FF9A66', 1], ['#FFC0A8', 3], ['#E8505B', 0]];
