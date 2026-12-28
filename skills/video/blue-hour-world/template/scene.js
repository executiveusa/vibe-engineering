// Blue hour world: a small, procedural night boulevard. Every shape is code, so
// there are no downloaded models and nothing to license but three.js (MIT).
// URL options: ?sign=NAME &art=art/a.png,art/b.png &shot=0|1 &capture=1
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const q = new URLSearchParams(location.search);
const SIGN = (q.get('sign') || 'YAPPYVERSE').slice(0, 24);
// Only same-folder files: the scene never fetches art from another site.
const ART = (q.get('art') || '').split(',').filter((p) => /^art\/[\w.-]+$/.test(p));
const capture = q.has('capture');
// ?preset=vegas: a 2056 fight-night strip for the fight-video recipe.
const vegas = q.get('preset') === 'vegas';
if (capture) document.body.classList.add('capture');

let seed = 1111; // same seed, same city
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = (a) => a[Math.floor(rnd() * a.length)];

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: capture });
renderer.setPixelRatio(capture ? 1 : Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x131a33, 0.0026);
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.5, 2000);

// Sky: warm horizon under deep blue. This gradient is most of the look.
scene.add(
  new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      vertexShader:
        'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; void main(){ float h=max(normalize(p).y,0.);
      vec3 c=mix(vec3(.42,.13,.045),vec3(.035,.085,.17),smoothstep(0.,.075,h));
      c=mix(c,vec3(.004,.008,.028),smoothstep(.07,.45,h)); gl_FragColor=vec4(c,1.); }`,
    }),
  ),
);
scene.add(new THREE.HemisphereLight(0x4a5a9a, 0x2a1420, 1.1));

const glow = (color, strength = 2) => {
  const m = new THREE.MeshBasicMaterial({ color });
  m.color.multiplyScalar(strength); // above 1 is what bloom picks up
  return m;
};
const box = (w, h, d, mat, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  scene.add(m);
  return m;
};
const canvasTexture = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const windows = (base, lit) =>
  canvasTexture(128, 256, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let y = 6; y < h - 4; y += 9)
      for (let x = 5; x < w - 4; x += 8) {
        g.fillStyle = rnd() < 0.42 ? lit : '#0b0f1c';
        g.globalAlpha = 0.45 + rnd() * 0.55;
        g.fillRect(x, y, 4, 5);
      }
  });
const facades = [
  windows('#1b2036', '#ffd9a0'),
  windows('#2a1a2e', '#ffc27a'),
  windows('#141c30', '#bcd4ff'),
  windows('#33222a', '#ffb46b'),
];
const washes = [0x000000, 0x000000, 0x5b2a86, 0x8a5a10, 0x7a1f45];
const building = (x, z, w, h, d) => {
  const tex = pick(facades).clone();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1, Math.round(w / 12)), Math.max(1, Math.round(h / 28)));
  const m = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.9,
    roughness: 0.8,
  });
  box(w, h, d, m, x, h / 2, z);
  const wash = pick(washes);
  if (wash)
    for (const [bw, bd, ox, oz] of [
      [w, 0.4, 0, d / 2],
      [w, 0.4, 0, -d / 2],
      [0.4, d, w / 2, 0],
      [0.4, d, -w / 2, 0],
    ])
      box(bw + 0.4, 0.7, bd, glow(wash, 4), x + ox, h, z + oz); // roof edge light
};

// Ground and boulevard. The road is glossy so it reads as warm and busy.
box(
  900,
  1,
  1100,
  new THREE.MeshStandardMaterial({ color: 0x0a0c14, roughness: 1 }),
  0,
  -0.55,
  -300,
);
box(
  26,
  0.1,
  900,
  new THREE.MeshStandardMaterial({ color: 0x14161f, roughness: 0.28, metalness: 0.55 }),
  0,
  0,
  -330,
);
for (let z = 110; z > -700; z -= 9)
  for (const x of [-6, 6]) box(0.18, 0.05, 3.5, glow(0x8a8a9a, 0.6), x, 0.08, z);
for (let z = 40; z > -640; z -= 26)
  for (const side of [-1, 1]) {
    // The right-hand near block stays open so the hero screens can be seen.
    if (side < 0 ? z < -20 : z < -150)
      building(
        side * (34 + rnd() * 14),
        z - rnd() * 8,
        16 + rnd() * 14,
        14 + rnd() * 46,
        14 + rnd() * 10,
      );
    if (side < 0 || z < -150)
      building(side * (80 + rnd() * 90), z, 18 + rnd() * 20, 8 + rnd() * 40, 18);
    if (z < -60 && rnd() < 0.8)
      box(
        0.4,
        1.5 + rnd() * 3,
        2 + rnd() * 3,
        glow(pick([0xff2d55, 0xffb020, 0x36d9ff, 0xd14bff]), 1.3),
        side * 19,
        5 + rnd() * 7,
        z,
      );
  }
// Small far lights to the horizon.
const dots = new Float32Array(2600 * 3);
for (let i = 0; i < 2600; i++)
  dots.set([(rnd() - 0.5) * 1200, rnd() * 4, -150 - rnd() * 650], i * 3);
const dotGeo = new THREE.BufferGeometry();
dotGeo.setAttribute('position', new THREE.BufferAttribute(dots, 3));
scene.add(
  new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: 0xffc38a, size: 1.4, fog: false })),
);
for (let i = 0; i < 26; i++) {
  // mountain silhouette
  const m = new THREE.Mesh(
    new THREE.ConeGeometry(70 + rnd() * 60, 24 + rnd() * 26, 5),
    new THREE.MeshBasicMaterial({ color: 0x0b0d18, fog: false }),
  );
  m.position.set(-700 + i * 56, 8, -760 - rnd() * 40);
  scene.add(m);
}

// Landmarks: a lit lattice tower, a neon wheel and a striped balloon.
const gold = glow(0xffa726, 1.7);
for (let i = 0; i < 22; i++) {
  const s = 17 * Math.pow(1 - i / 23, 1.7) + 0.8;
  box(s, 0.45, s, gold, 17, 3 + i * 4, -300);
}
for (const sx of [-1, 1])
  for (const sz of [-1, 1]) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(17 + sx * 9, 0, -300 + sz * 9),
      new THREE.Vector3(17 + sx * 2, 30, -300 + sz * 2),
      new THREE.Vector3(17, 92, -300),
    );
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.45, 5), gold));
  }
const wheel = new THREE.Group();
wheel.add(new THREE.Mesh(new THREE.TorusGeometry(26, 0.7, 8, 72), glow(0xc04bff, 2.4)));
for (let i = 0; i < 14; i++) {
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.2, 52, 0.2), glow(0x6a3a9a, 1));
  spoke.rotation.z = (i / 14) * Math.PI;
  wheel.add(spoke);
}
wheel.position.set(-95, 34, -330);
scene.add(wheel);
const balloon = new THREE.Mesh(
  new THREE.SphereGeometry(8, 32, 20),
  new THREE.MeshBasicMaterial({
    map: canvasTexture(256, 128, (g) => {
      g.fillStyle = '#0d2a7a';
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#8fd8ff';
      for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 3, 128);
      g.fillStyle = '#ffb020';
      g.fillRect(0, 44, 256, 8);
      g.fillRect(0, 80, 256, 8);
    }),
  }),
);
balloon.material.color.multiplyScalar(1.5);
balloon.position.set(-19, 24, -95);
scene.add(balloon);
box(1.2, 18, 1.2, glow(0x2b7fff, 1.5), -19, 8, -95);

// Signs carry real letters drawn by code, so names are always spelled right.
const sign = (text, w, color, x, y, z) => {
  const tex = canvasTexture(1024, 192, (g) => {
    g.font = 'bold 120px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = color;
    g.shadowBlur = 24;
    g.fillStyle = color;
    g.fillText(text, 512, 100, 980);
    g.fillText(text, 512, 100, 980);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, w * 0.1875),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false }),
  );
  m.material.color.multiplyScalar(2.2);
  m.position.set(x, y, z);
  scene.add(m);
  return m;
};

// Big screens: your own art, or a plain gradient when none is given.
const loader = new THREE.TextureLoader();
const panels = [];
const screen = (i, w, x, y, z, ry) => {
  const h = w * 0.6;
  const mat = new THREE.MeshBasicMaterial({
    map: canvasTexture(320, 192, (g) => {
      const grad = g.createLinearGradient(0, 0, 320, 192);
      grad.addColorStop(0, '#ff4fa3');
      grad.addColorStop(1, '#3b2bbd');
      g.fillStyle = grad;
      g.fillRect(0, 0, 320, 192);
    }),
  });
  mat.color.setScalar(0.92);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  panel.position.set(x, y, z);
  panel.rotation.y = ry;
  scene.add(panel);
  panels.push(panel);
  const frame = box(w + 0.8, h + 0.8, 0.5, glow(0xff5fc8, 1.4), x, y, z);
  frame.rotation.y = ry;
  frame.translateZ(-0.4);
  if (ART.length)
    loader.load(ART[i % ART.length], (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      const a = t.image.width / t.image.height;
      panel.scale.set(a > w / h ? 1 : a / (w / h), a > w / h ? w / h / a : 1, 1);
      mat.map = t;
      mat.needsUpdate = true;
      loaded++;
    });
};
let loaded = 0;

// Skyline hero: a hotel block with the name and the first picture.
building(46, -110, 40, 36, 14);
if (vegas) {
  sign(SIGN, 34, '#ffb020', 44, 33, -102.6);
  sign('LAS VEGAS 2056', 46, '#ff3fa0', 0, 27, -200);
  sign('FIGHT NIGHT', 18, '#ff5fa8', -24, 17, -120).rotation.y = 0.5;
} else {
  sign(SIGN, 34, '#ff3355', 44, 33, -102.6);
  screen(0, 30, 44, 18, -102.5, 0);
  // Street heroes.
  screen(0, 14, 17.5, 12.5, -12, -0.42);
  screen(1, 10, 27, 11, 1, -0.9);
  screen(2, 8, -19.5, 11, -28, 0.75);
}
building(30, -24, 14, 22, 14);
building(-36, -6, 20, 24, 30);
sign(SIGN, 20, '#ffd27a', -15, 19, -14).rotation.y = 0.75;
sign(SIGN, 16, '#ff5fa8', 17.5, 18.2, -12).rotation.y = -0.42;

// Pools.
for (const [x, z] of [
  [34, -48],
  [44, -66],
])
  box(17, 0.3, 6, glow(0x20e6d8, 1.1), x, 0.2, z).rotation.y = -0.35;

// Balcony with a lit balustrade, the near layer that sells depth.
const stone = new THREE.MeshStandardMaterial({
  color: 0xcdb59a,
  roughness: 0.75,
  emissive: 0x4a2a14,
  emissiveIntensity: 0.55,
});
const baluster = new THREE.LatheGeometry(
  [
    [0.14, 0],
    [0.14, 0.12],
    [0.07, 0.2],
    [0.19, 0.55],
    [0.07, 1.0],
    [0.13, 1.15],
    [0.13, 1.25],
  ].map(([x, y]) => new THREE.Vector2(x, y)),
  10,
);
box(50, 0.5, 6, new THREE.MeshStandardMaterial({ color: 0x8a6f66, roughness: 0.5 }), 0, 4.55, 33);
for (let x = -24; x <= 24; x += 0.62) {
  const b = new THREE.Mesh(baluster, stone);
  b.position.set(x, 4.8, 30);
  scene.add(b);
}
box(50, 0.22, 0.6, stone, 0, 6.14, 30);
box(50, 0.07, 0.1, glow(0xffc27a, 1.8), 0, 5.99, 30.34);
for (let x = -16; x <= 16; x += 8) box(1, 1.8, 0.9, stone, x, 5.6, 30);
// Footbridge.
box(34, 1.4, 4, stone, 0, 8, -52);
box(34, 0.18, 0.2, glow(0xffc27a, 2), 0, 8.9, -50);

// Palms.
const leaf = new THREE.MeshStandardMaterial({
  color: 0x24402c,
  side: THREE.DoubleSide,
  emissive: 0x2a2410,
});
const palm = (x, z, h) => {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.38, h, 8),
    new THREE.MeshStandardMaterial({ color: 0x4a3326, emissive: 0x1c0e08 }),
  );
  trunk.position.set(x, h / 2, z);
  scene.add(trunk);
  for (let i = 0; i < 11; i++) {
    const g = new THREE.PlaneGeometry(4.6, 0.9, 10, 1);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const u = (p.getX(k) + 2.3) / 4.6;
      p.setY(k, p.getY(k) * (1 - u * 0.85) * (k % 2 ? 1 : 0.35));
      p.setZ(k, p.getY(k));
      p.setY(k, p.getZ(k) + Math.sin(u * 2.5) * 1.1 - u * u * 1.3);
    }
    g.translate(2.3, 0, 0);
    g.computeVertexNormals();
    const f = new THREE.Mesh(g, leaf);
    f.position.set(x, h, z);
    f.rotation.y = (i / 11) * Math.PI * 2;
    f.rotation.x = (rnd() - 0.5) * 0.5;
    scene.add(f);
  }
};
palm(-12, 14, 14);
palm(14.5, -24, 12);
palm(-15, -34, 11);
for (let z = -70; z > -260; z -= 22) {
  palm(-15.5, z, 9 + rnd() * 3);
  palm(15.5, z - 8, 9 + rnd() * 3);
}

// Traffic: head lights one way, tail lights the other.
const cars = Array.from({ length: 90 }, (_, i) => {
  const dir = i % 2 ? 1 : -1;
  const car = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.8, 3.6),
    new THREE.MeshStandardMaterial({
      color: pick([0x20242e, 0xbfc3cc, 0x5a1620, 0xd8a010]),
      roughness: 0.3,
      metalness: 0.6,
    }),
  );
  body.position.y = 0.7;
  car.add(body);
  for (const x of [-0.6, 0.6]) {
    const l = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 8, 6),
      dir > 0 ? glow(0xfff0d0, 4) : glow(0xff1a1a, 4),
    );
    l.position.set(x, 0.75, dir * 1.82);
    car.add(l);
  }
  car.userData = { x: -dir * pick([3, 9]), z0: rnd() * 420, dir, v: 7 + rnd() * 3 };
  scene.add(car);
  return car;
});

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.62, 0.55, 0.9));
composer.addPass(new OutputPass());

// Two slow camera moves. Drag to look around.
const shots = [
  { from: [-34, 62, 70], to: [-26, 56, 52], look: [16, 16, -100] },
  { from: [-3, 8.9, 45], to: [0, 8.6, 40], look: [1, 9.6, -20] },
];
// Portrait moves for the fight video (0 arrival, 1 street, 2 tower).
if (vegas)
  shots.splice(
    0,
    shots.length,
    { from: [-46, 92, 130], to: [-22, 54, 46], look: [10, 14, -130] },
    { from: [0, 4.2, 22], to: [0, 4.6, -18], look: [0, 9, -120] },
    { from: [6, 16, -130], to: [10, 30, -170], look: [17, 46, -300] },
  );

let shot = q.get('shot') === '1' ? 1 : 0,
  start = 0,
  yaw = 0,
  pitch = 0,
  drag = null,
  focus = null,
  moved = 0;
const draw = (t, clock = t) => {
  const s = shots[shot],
    k = Math.min(t / 8, 1),
    e = k * k * (3 - 2 * k);
  camera.position.fromArray(s.from).lerp(new THREE.Vector3().fromArray(s.to), e);
  camera.lookAt(...s.look);
  if (focus) {
    // click a screen to walk up to it
    camera.position.copy(
      focus.localToWorld(new THREE.Vector3(0, 0, focus.geometry.parameters.width * 1.25)),
    );
    camera.lookAt(focus.position);
  }
  camera.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), yaw);
  camera.rotateX(pitch);
  for (const c of cars) {
    const u = c.userData;
    c.position.set(u.x, 0, ((((u.z0 + u.dir * u.v * clock) % 420) + 420) % 420) - 380);
  }
  composer.render();
};
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});
for (const b of document.querySelectorAll('[data-shot]'))
  b.onclick = () => {
    shot = +b.dataset.shot;
    focus = null;
    yaw = pitch = 0;
    start = performance.now();
  };
const ray = new THREE.Raycaster();
renderer.domElement.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY];
  moved = 0;
};
addEventListener('pointerup', (e) => {
  if (drag && moved < 6 && e.target === renderer.domElement) {
    ray.setFromCamera(
      new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2),
      camera,
    );
    focus = focus ? null : ray.intersectObjects(panels)[0]?.object || null;
    yaw = pitch = 0;
  }
  drag = null;
});
addEventListener('pointermove', (e) => {
  if (!drag) return;
  moved += Math.abs(e.clientX - drag[0]) + Math.abs(e.clientY - drag[1]);
  yaw = THREE.MathUtils.clamp(yaw + (e.clientX - drag[0]) * 0.002, -0.7, 0.7);
  pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag[1]) * 0.002, -0.35, 0.35);
  drag = [e.clientX, e.clientY];
});

if (capture) {
  // The capture script drives time, so a slow machine still gives a smooth clip.
  window.renderAt = (i, t) => {
    shot = i;
    draw(t);
  };
  window.ready = () => loaded >= (ART.length && !vegas ? 4 : 0);
} else renderer.setAnimationLoop((now) => draw((now - start) / 1000, now / 1000));
