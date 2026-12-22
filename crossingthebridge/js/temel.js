// Ortak yardımcılar, ayarlar, ışık ve model parçaları (diğer dosyalar bunları kullanır)
const $ = id => document.getElementById(id), T = THREE;
const TOUCH = matchMedia('(pointer:coarse)').matches, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) };
const store = { get(k) { try { return localStorage.getItem('ctb.' + k) } catch { return null } }, set(k, v) { try { localStorage.setItem('ctb.' + k, v) } catch { } } };

// ---------- AYARLAR (oyun hissini buradan değiştir) ----------
const CFG = {
  P: 1200,            // bir köprünün uzunluğu (m)
  D0: 60,             // koşunun başladığı nokta
  lane: 3.2, v0: 17, vMax: 36, vRamp: 2600,
  g: 38, jump: 13.4, airG: 25,       // airG: ipten sonra süzülme yerçekimi
  anchorH: 17, anchorAhead: 12, ropeLen: 13, thetaMax: .95, swingBoost: 1.3,
  ropeRefill: 3.2, tea: 6, magnet: 9
};
const P = CFG.P, D0 = CFG.D0, SEA = -42;
// Müzik köyünün paleti
const C = { mercan: '#ef7a5f', turkuaz: '#2f9c95', krem: '#f6e7c9', murekkep: '#3a3540', ten: '#e8ab7c', hardal: '#ffc857', ahsap: '#a8714a', koyuAhsap: '#6b4430', yaprak: '#5fae62', yanak: '#f08a78', beyaz: '#fbf4e6' };

const R = new T.WebGLRenderer({ canvas: $('c'), antialias: false });
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 3000);
scene.fog = new T.Fog(0xffffff, 130, 760);
const hemi = new T.HemisphereLight(0xffffff, 0x445566, .7), sun = new T.DirectionalLight(0xffffff, .9);
sun.castShadow = true; sun.shadow.mapSize.setScalar(TOUCH ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 60, bottom: -30, near: 1, far: 160 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; sun.shadow.radius = 3;
scene.add(hemi, sun, sun.target);
// Piksel art: sahne küçük çizilir, kontur + sınırlı renk + nokta dokusu eklenir, tuval bulanıklaşmadan büyütülür
let rows = 300; // düşük = daha iri piksel (Ayarlar > Piksel boyu)
const RT = new T.WebGLRenderTarget(4, 4, { samples: 4, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); RT.depthTexture = new T.DepthTexture(4, 4);
const post = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: RT.texture }, z: { value: RT.depthTexture }, r: { value: new T.Vector2(4, 4) } },
  vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform highp sampler2D a,z;uniform vec2 r;
  float L(vec2 q){float d=texture2D(z,q).x*2.-1.;return 2.*.1*3000./(3000.1-d*2999.9);}
  float B(vec2 p){p=mod(p,4.);vec2 h=floor(p/2.),l=mod(p,2.);float x=mod(l.x+l.y,2.)*2.+l.y,y=mod(h.x+h.y,2.)*2.+h.y;return (x*4.+y+.5)/16.-.5;}
  void main(){vec2 p=floor(gl_FragCoord.xy),q=(p+.5)/r,e=1./r;vec3 c=texture2D(a,q).rgb;float d=L(q);
  float n=max(max(L(q+vec2(e.x,0.)),L(q-vec2(e.x,0.))),max(L(q+vec2(0.,e.y)),L(q-vec2(0.,e.y))));
  if(d<110.&&n-d>.35+d*.09)c*=mix(.36,.85,d/110.);
  float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.2);c=(c-.5)*1.1+.49;
  c=floor(clamp(c,0.,1.)*13.+.5+B(p)*.85)/13.;gl_FragColor=vec4(c,1.);}` });
const pScene = new T.Scene(), pCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pq = new T.Mesh(new T.PlaneGeometry(2, 2), post); pq.frustumCulled = false; pScene.add(pq);
function res(w, h) { RT.setSize(w, h); post.uniforms.r.value.set(w, h); R.setPixelRatio(1); R.setSize(w, h, false) }
function paint(sc, cm) { R.setRenderTarget(RT); R.render(sc, cm); R.setRenderTarget(null); R.render(pScene, pCam) }
function size() { // her oyun pikseli ekranda tam sayıda cihaz pikseli kaplar
  const D = devicePixelRatio || 1, px = Math.max(1, Math.round(innerHeight * D / rows)) / D, w = Math.ceil(innerWidth / px), h = Math.ceil(innerHeight / px), c = R.domElement;
  res(w, h); c.style.width = w * px + 'px'; c.style.height = h * px + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix();
}
addEventListener('resize', size);

const LIT = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), GLOW = new T.MeshBasicMaterial({ vertexColors: true });
// yüzeylere küçük kare lekeler: düz oyuncak yüzeyi yerine piksel dokusu
LIT.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lp;').replace('#include <begin_vertex>', `#include <begin_vertex>
  lp=transformed;
  #ifdef USE_INSTANCING
  lp*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  #endif`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 lp;float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.55);}').replace('#include <color_fragment>', '#include <color_fragment>\nfloat dz=length(vViewPosition);diffuseColor.rgb*=1.+(hs(floor(lp*7.+.01))-.5)*.2*clamp(1.-dz/45.,0.,1.)+(hs(floor(lp*1.3+.01))-.5)*.08*clamp(1.-dz/200.,0.,1.);') };
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color(), UP = new T.Vector3(0, 1, 0);
// parça: [geometri, renk, x,y,z, rx,ry,rz, parlak?]  ya da  [geometri, renk, Matrix4]
function merge(parts) {
  const pos = [], nor = [], col = [];
  for (const [g0, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of parts) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(x.isMatrix4 ? x : _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(1, 1, 1)));
    _c.set(c); const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(_c.r, _c.g, _c.b) }
  }
  const g = new T.BufferGeometry();
  for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
  return g;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), ball = (r, n = 16) => new T.SphereGeometry(r, n, Math.max(8, n - 4)), cap = (r, l) => new T.CapsuleGeometry(r, Math.max(.01, l), 6, 14), cone = (r, h, n = 14) => new T.ConeGeometry(r, h, n), tor = (r, t, a = 6.2832) => new T.TorusGeometry(r, t, 10, 24, a);
const el3 = (r, a, b, c, n = 18) => ball(r, n).scale(a, b, c); // yassı/uzun küre
function rod(a, b, r, c, r2 = r) { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B); return [cyl(r2, r, L, 7), c, new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).normalize()), new T.Vector3(1, 1, 1))] }
function model(parts, shadow = true) {
  const lit = parts.filter(p => !p[8]), gl = parts.filter(p => p[8]);
  const a = lit.length && merge(lit), b = gl.length && merge(gl);
  return () => { const g = new T.Group(); if (a) { const m = new T.Mesh(a, LIT); m.castShadow = m.receiveShadow = shadow; g.add(m) } if (b) g.add(new T.Mesh(b, GLOW)); return g };
}
// yandan profil [uzunluk, yükseklik] → genişliğe doğru yuvarlatılmış gövde (+uzunluk → -z)
function prof(pts, w, bv = .1) {
  const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
  const g = new T.ExtrudeGeometry(s, { depth: w - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 4 });
  g.translate(0, 0, -(w - 2 * bv) / 2); g.rotateY(Math.PI / 2); return g;
}
const rbox = (w, h, d, bv = .12) => { const b = Math.min(bv, w / 2.2, h / 2.2, d / 2.2); return prof([[-d / 2 + b, -h / 2 + b], [d / 2 - b, -h / 2 + b], [d / 2 - b, h / 2 - b], [-d / 2 + b, h / 2 - b]], w, b) };
function textPlane(w, h, bg, fg, lines) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = fg; x.lineWidth = 14; x.strokeRect(20, 20, c.width - 40, c.height - 40);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((l, i) => { let f = c.height / (lines.length + .5); do { x.font = `400 ${f}px "Jersey 10",Impact,sans-serif`; f *= .94 } while (x.measureText(l).width > 900); x.fillText(l, 512, c.height * (i + .82) / (lines.length + .5)) });
  const t = new T.CanvasTexture(c); t.anisotropy = 8;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }));
}
const inst = (g, n, mat = LIT) => { const m = new T.InstancedMesh(g, mat, n); m.frustumCulled = false; m.receiveShadow = mat === LIT; if (mat !== LIT) { m.setColorAt(0, _c.set('#fff')); m.instanceColor.array.fill(1) } m.count = 0; scene.add(m); return m };
const mk = (g, x, y, z, par) => { const m = new T.Mesh(g, LIT); m.castShadow = true; m.position.set(x, y, z); par.add(m); return m };
let clock = 0, state = 'load';
