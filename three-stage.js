/*
  3D stage for 代欣辰 works page.
  - Audio sphere adapted from andyanalog/3d-music-player (MIT, (c) 2025 Andy)
  - Ring gallery with reflective floor adapted from dgreenheck/threejs-image-gallery (MIT, (c) 2024 Daniel Greenheck)
*/
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const ACCENT = new THREE.Color('#E8C38A');
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function glOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (!glOK()) { document.documentElement.classList.add('no3d'); }

function inView(el, cb) { new IntersectionObserver(es => cb(es[0].isIntersecting), { rootMargin: '120px' }).observe(el); }

/* ============ 1. Audio reactive sphere ============ */
(function sphere() {
  const box = document.getElementById('stage3d'), cv = document.getElementById('sphere');
  if (!box || !cv || !glOK()) return;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.setPixelRatio(DPR);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
  camera.position.set(0, 0, 6.2);

  const geo = new THREE.IcosahedronGeometry(1.35, 24);
  const base = geo.attributes.position.array.slice();
  const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .16 }));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: ACCENT, size: .022, transparent: true, opacity: .9, sizeAttenuation: true }));
  const group = new THREE.Group(); group.add(wire); group.add(pts); scene.add(group);

  const ringGeo = new THREE.BufferGeometry(); const N = 128; const rp = new Float32Array(N * 3);
  ringGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const ring = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: .55 }));
  ring.rotation.x = Math.PI / 2.4; scene.add(ring);

  // audio routing (one MediaElementSource per element)
  let ctx = null, an = null, bass = null, data = null, bdata = null, current = null;
  const sources = new WeakMap();
  function ensureCtx() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .82; data = new Uint8Array(an.frequencyBinCount);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 150;
    bass = ctx.createAnalyser(); bass.fftSize = 512; bdata = new Uint8Array(bass.frequencyBinCount);
    an.connect(ctx.destination); an.connect(lp); lp.connect(bass);
  }
  // unlock the audio context inside the user's own tap/click (required by Safari / iOS / embedded previews)
  const unlock = e => { if (!e.target.closest || !e.target.closest('.al, .np, #music')) return; ensureCtx(); if (ctx && ctx.state !== 'running') { try { ctx.resume(); } catch (err) { } } };
  document.addEventListener('pointerdown', unlock, true); document.addEventListener('keydown', unlock, true);
  const title = document.getElementById('stageTitle'), sub = document.getElementById('stageSub');
  const mL = document.getElementById('mLow'), mM = document.getElementById('mMid'), mH = document.getElementById('mHigh');
  window.addEventListener('track', e => {
    const d = e.detail;
    if (d.on) {
      // Only hand the element to Web Audio once the context is really running.
      // If the browser keeps it suspended (no autoplay permission, embedded preview, Safari),
      // the song keeps playing straight through <audio> and the sphere uses a soft synthetic pulse.
      ensureCtx();
      const au = d.au;
      const route = () => { if (!ctx || ctx.state !== 'running' || sources.has(au) || au.paused) return; try { const s = ctx.createMediaElementSource(au); s.connect(an); sources.set(au, s); } catch (err) { } };
      if (ctx) { if (ctx.state === 'running') route(); else { const p = ctx.resume(); if (p && p.then) p.then(route).catch(() => { }); } }
      current = d.au; title.textContent = '正在播放 · ' + d.title;
      sub.textContent = '球体正在实时读取这首歌的频谱：低频推动体积，整体能量带动表面起伏。';
    } else if (current === d.au) { title.textContent = '已暂停 · ' + d.title; }
  });

  let level = { low: 0, mid: 0, high: 0, avg: 0 };
  function read(t) {
    const live = current && !current.paused && an && sources.has(current);
    if (live) {
      an.getByteFrequencyData(data); bass.getByteFrequencyData(bdata);
      let lo = 0, mi = 0, hi = 0, a = 0;
      for (let i = 0; i < 10; i++) lo += bdata[i]; lo /= 10 * 255;
      for (let i = 10; i < 60; i++) mi += data[i]; mi /= 50 * 255;
      for (let i = 60; i < 180; i++) hi += data[i]; hi /= 120 * 255;
      for (let i = 0; i < data.length; i++) a += data[i]; a /= data.length * 255;
      return { low: lo, mid: mi, high: hi, avg: a };
    }
    const k = current && !current.paused ? .5 : .12; // playing but not routed (file://) or idle
    return { low: k * (.5 + .5 * Math.sin(t * 2.1)), mid: k * (.5 + .5 * Math.sin(t * 1.3 + 1)), high: k * (.5 + .5 * Math.sin(t * 3.1 + 2)), avg: k * .6 };
  }

  const pos = geo.attributes.position, v = new THREE.Vector3();
  let visible = false; inView(box, s => visible = s);
  function resize() { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.x = w > 700 ? -.9 * 0 : 0; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);
  const t0 = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) return;
    const t = (now - t0) / 1000, r = read(t);
    for (const k in level) level[k] += (r[k] - level[k]) * .25;
    // displacement (Andy's bass-scale idea, extended to per-vertex ripples)
    for (let i = 0; i < pos.count; i++) {
      v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]).normalize();
      const n = Math.sin(v.x * 4 + t * 1.6) * Math.sin(v.y * 5 - t * 1.2) * Math.sin(v.z * 3 + t);
      const d = 1.35 * (1 + level.low * .55 + level.avg * .15) + n * (.06 + level.mid * .5 + level.high * .25);
      pos.setXYZ(i, v.x * d, v.y * d, v.z * d);
    }
    pos.needsUpdate = true;
    const rs = (reduce ? 0 : 1) * (.002 + level.low * .02);
    group.rotation.y += rs; group.rotation.x += rs * .4;
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, rr = 2.25 + (level.high * .5 + level.mid * .2) * Math.sin(a * 6 + t * 3); rp[i * 3] = Math.cos(a) * rr; rp[i * 3 + 1] = Math.sin(a) * rr; rp[i * 3 + 2] = 0; }
    ringGeo.attributes.position.needsUpdate = true; ring.rotation.z += .002;
    wire.material.opacity = .12 + level.avg * .35;
    mL.style.transform = 'scaleX(' + Math.max(.04, level.low) + ')'; mM.style.transform = 'scaleX(' + Math.max(.04, level.mid * 1.4) + ')'; mH.style.transform = 'scaleX(' + Math.max(.04, level.high * 2) + ')';
    renderer.render(scene, camera);
  })(t0);
})();

/* ============ 2. Ring gallery of storyboard frames ============ */
(function gallery() {
  const box = document.getElementById('gallery3d'), cv = document.getElementById('ring');
  if (!box || !cv || !glOK()) return;
  const SH = {
    '73737': { name: '荒原', cuts: [0, 3.83, 7.83, 12.04, 17, 19.75], t: ['大远景 · 荒原独立', '近景 · 低头', '近景 · 回望', '大特写 · 闭眼', '中景 · 转身', '大远景 · 奔向远方'] },
    '747': { name: '钟楼', cuts: [0, 4.04, 7.54, 10.54, 13.04, 16.54], t: ['中景 · 钟下读信', '特写 · 按在胸前', '中景 · 钟的阴影', '近景 · 抬眼', '中景 · 留下信', '仰拍 · 敲钟'] }
  };
  const items = [];
  for (const id of ['73737', '747']) SH[id].t.forEach((t, i) => items.push({ id, i, film: SH[id].name, title: t, at: SH[id].cuts[i], img: 'assets/img/shot-' + id + '-' + (i + 1) + '.jpg' }));
  const count = items.length;

  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.6;
  renderer.setClearColor(0x000000, 1);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x000000, 6, 13);
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 100); camera.position.set(0, .25, 0);
  const root = new THREE.Object3D(); scene.add(root);
  const loader = new THREE.TextureLoader();
  const R = 6.2, W = 2.9, H = W / 2.33;
  const frames = [];
  items.forEach((it, k) => {
    const node = new THREE.Object3D(); node.rotation.y = -2 * Math.PI * (k / count);
    const border = new THREE.Mesh(new THREE.BoxGeometry(W + .12, H + .12, .01), new THREE.MeshStandardMaterial({ color: 0x272727 }));
    border.position.z = -R; node.add(border);
    const tex = loader.load(it.img); tex.colorSpace = THREE.SRGBColorSpace;
    const art = new THREE.Mesh(new THREE.BoxGeometry(W, H, .02), new THREE.MeshStandardMaterial({ map: tex }));
    art.position.z = -R + .01; art.userData.k = k; node.add(art); frames.push(art);
    root.add(node);
  });
  scene.add(new THREE.AmbientLight(0xffffff, .35));
  const spot = new THREE.SpotLight(0xfff1dc, 90, 12, .55, .9); spot.position.set(0, 4, 0); spot.target.position.set(0, .6, -R); scene.add(spot); scene.add(spot.target);
  const mirror = new Reflector(new THREE.CircleGeometry(30, 64), { color: 0x3a3a3a, textureWidth: 1024, textureHeight: 1024 });
  mirror.position.y = -H / 2 - .32; mirror.rotation.x = -Math.PI / 2; scene.add(mirror);

  let idx = 0, target = 0, anim = null, auto = !reduce;
  const capFilm = document.getElementById('gFilm'), capT = document.getElementById('gTitle'), cap = capT.parentElement;
  function caption() { const it = items[idx]; cap.style.opacity = 0; setTimeout(() => { capFilm.textContent = it.film + ' · 镜头 ' + String(it.i + 1).padStart(2, '0'); capT.textContent = it.title; cap.style.opacity = 1; }, 160); }
  function goTo(k) {
    idx = (k % count + count) % count;
    const want = 2 * Math.PI * idx / count; let from = root.rotation.y;
    let delta = ((want - from) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
    anim = { from, to: from + delta, t0: performance.now(), d: reduce ? 1 : 900 }; caption();
  }
  document.getElementById('gPrev').onclick = () => { auto = false; goTo(idx - 1); };
  document.getElementById('gNext').onclick = () => { auto = false; goTo(idx + 1); };

  // drag to rotate
  let down = null, moved = 0;
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, r: root.rotation.y }; moved = 0; anim = null; auto = false; cv.classList.add('drag'); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx)); root.rotation.y = down.r + dx * .004; });
  cv.addEventListener('pointerup', e => {
    cv.classList.remove('drag');
    if (down && moved < 6) pick(e); else if (down) { const k = Math.round(root.rotation.y / (2 * Math.PI / count)); goTo(k); }
    down = null;
  });
  const ray = new THREE.Raycaster(), m = new THREE.Vector2();
  function pick(e) {
    const r = cv.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width * 2 - 1; m.y = -(e.clientY - r.top) / r.height * 2 + 1;
    ray.setFromCamera(m, camera); const hit = ray.intersectObjects(frames)[0];
    if (!hit) return; const k = hit.object.userData.k;
    if (k !== idx) { goTo(k); return; }
    const it = items[k], film = document.querySelector('.film[data-film="' + it.id + '"]'), v = film && film.querySelector('video');
    if (!v) return; if (window.lenis) window.lenis.scrollTo(film, { offset: -innerHeight * .2 }); else film.scrollIntoView({ block: 'center' });
    v.currentTime = it.at + .05; v.play().catch(() => { });
  }

  let visible = false; inView(box, s => visible = s);
  function resize() { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 640 ? 72 : 55; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize); caption();
  let lastAuto = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) return;
    if (anim) { const p = Math.min(1, (now - anim.t0) / anim.d); root.rotation.y = anim.from + (anim.to - anim.from) * easeIO(p); if (p >= 1) anim = null; }
    else if (auto && now - lastAuto > 3800) { lastAuto = now; goTo(idx + 1); }
    frames.forEach((f, k) => { const on = k === idx; const s = f.scale.x + ((on ? 1.06 : 1) - f.scale.x) * .12; f.scale.set(s, s, 1); });
    renderer.render(scene, camera);
  })(performance.now());
})();
