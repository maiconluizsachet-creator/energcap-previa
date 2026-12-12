/* ENERGCAP · marca 3D do topo (Three.js)
   O "E" do logo extrudado (âmbar em cima, aço embaixo), girando devagar, seguindo o mouse,
   com anel de corrente elétrica e partículas orbitando. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('energy3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
try { init(); } catch (e) { console.warn('3D indisponível', e); canvas.remove(); }

function shapeFrom(pts) { // pontos no sistema do SVG (0..100, y para baixo)
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x - 52, 50 - y) : s.moveTo(x - 52, 50 - y)));
  s.closePath(); return s;
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 600);
  cam.position.set(0, 0, 260);

  const amber = new THREE.MeshStandardMaterial({ color: 0xffb81c, metalness: .85, roughness: .22, emissive: 0x5a3a00, emissiveIntensity: .35 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 1, roughness: .2 });
  const opts = { depth: 16, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.6, bevelSegments: 3 };
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom([[12, 8], [92, 8], [83, 27], [35, 27], [35, 41], [66, 41], [58, 55], [12, 55]]), opts), amber);
  const bot = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom([[12, 57], [57, 57], [52, 66], [35, 66], [35, 73], [86, 73], [77, 92], [12, 92]]), opts), steel);
  const logo = new THREE.Group(); logo.add(top, bot);
  logo.children.forEach(m => m.position.z = -8);

  // anel de cobre (bobina) e partículas de corrente
  const coil = new THREE.Mesh(new THREE.TorusGeometry(78, 1.6, 12, 160), new THREE.MeshStandardMaterial({ color: 0xd9822b, metalness: 1, roughness: .3 }));
  const coil2 = new THREE.Mesh(new THREE.TorusGeometry(92, .8, 8, 160), new THREE.MeshBasicMaterial({ color: 0xffb81c, transparent: true, opacity: .35 }));
  coil.rotation.x = coil2.rotation.x = Math.PI / 2.4;
  const N = 140, pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) seeds.push({ a: Math.random() * Math.PI * 2, r: 70 + Math.random() * 34, s: .4 + Math.random() * 1.2, y: (Math.random() - .5) * 18 });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,245,200,1)'); r.addColorStop(.3, 'rgba(255,200,60,.8)'); r.addColorStop(1, 'rgba(255,184,28,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 7, map: sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  const orbit = new THREE.Group(); orbit.add(coil, coil2, pts); orbit.rotation.x = Math.PI / 2.4 - Math.PI / 2;

  const rig = new THREE.Group(); rig.add(logo, orbit); scene.add(rig);
  scene.add(new THREE.AmbientLight(0xffffff, .25));
  const key = new THREE.DirectionalLight(0xfff1cc, 2.4); key.position.set(60, 80, 120); scene.add(key);
  const rim = new THREE.PointLight(0xffb81c, 2600, 400); rim.position.set(-80, -60, 80); scene.add(rim);
  const cold = new THREE.PointLight(0x7fd8ff, 900, 400); cold.position.set(90, -40, 60); scene.add(cold);

  let w = 0, h = 0;
  function size() {
    w = canvas.clientWidth; h = canvas.clientHeight; renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    const mobile = w < 900;
    rig.position.set(mobile ? 34 : (w / h > 1.5 ? 66 : 52), mobile ? -44 : 6, 0);
    rig.scale.setScalar(mobile ? .34 : .56);
  }
  size(); addEventListener('resize', size);

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const clock = new THREE.Clock(); let T = 0;
  (function loop() {
    const dt = Math.min(.05, clock.getDelta());
    if (scrollY < innerHeight * 1.3) {
      T += reduce ? 0 : dt;
      const scr = scrollY * .003;
      tx += (mx - tx) * .05; ty += (my - ty) * .05;
      logo.rotation.y = Math.sin(T * .5) * .45 + tx * .9 + scr;
      logo.rotation.x = ty * .5;
      logo.position.y = Math.sin(T * 1.2) * 3;
      orbit.rotation.z = T * .25;
      seeds.forEach((p, i) => { p.a += p.s * dt; pos[i * 3] = Math.cos(p.a) * p.r; pos[i * 3 + 1] = p.y + Math.sin(p.a * 3) * 2; pos[i * 3 + 2] = Math.sin(p.a) * p.r; });
      pg.attributes.position.needsUpdate = true;
      amber.emissiveIntensity = .3 + Math.max(0, Math.sin(T * 7) * Math.sin(T * 2.3)) * .5; // pisca como energia
      renderer.render(scene, cam);
    }
    requestAnimationFrame(loop);
  })();
}
