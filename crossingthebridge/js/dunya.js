// ---------- KÖPRÜLER VE ŞEHİRLER ----------
// Yeni köprü eklemek için STAGES'e satır, BRIDGE ve LAND içine çizim fonksiyonu ekle.
const susH = (top, low, a = P / 6) => d => { const b = P - a; return d < a ? low + (top - low) * (d / a) ** 1.7 : d > b ? low + (top - low) * ((P - d) / a) ** 1.7 : low + (top - low) * ((d - P / 2) / (b - P / 2)) ** 2 };
const STAGES = [
  { id: 'istanbul', city: 'İstanbul', bridge: 'Boğaziçi Köprüsü', signs: ['Beşiktaş  Ortaköy', 'Boğaziçi Köprüsü'], loot: 'simit', lootName: 'simit', H: susH(52, 14), cable: '#d8d2c8', tower: '#cfc8bf', road: '#6d6670', led: .35,
    pal: { n: 0, top: '#39458c', mid: '#e8748a', hor: '#ffc583', sun: '#fff1c4', key: '#ffd0a0', kI: .85, sky: '#ffc9c4', gnd: '#6a5a80', hI: .58, sea: '#1d5a78', sea2: '#3f8f9a', far: '#c9809a', near: '#7d4a78', sy: .1, fn: 130, ff: 780 },
    cars: ['taxi', 'taxi', 'red', 'white', 'blue', 'green'], vans: ['dolmus', 'minibus'], buses: ['iett', 'metro', 'mor'], moto: 'moto', low: 'low', special: ['tezgah'],
    boss: 'DEV GORİL', bird: 'DEV MARTI', wind: 'LODOS GELİYOR! TUTUN!', dust: ['#fff', '#dfe8ee', '#c9b98a', '#7fa060'], houses: { wall: ['#f3e6cf', '#eeb8a2', '#f3d59a', '#b9d4d2', '#e08a72', '#f1cdb4'], roof: ['#d2694c', '#c95d44', '#dd7c58'], h: [6, 14] }, trees: ['round', 'round', 'erguvan', 'servi'], hill: 44, sky: 'cami',
    mus: { e: .172, n: 9, root: 293.66, dr: 'D.T.D.TtT', sc: [0, 1, 4, 5, 7, 8, 10, 12, 13], mel: ['0.1.2.321', '2.3.4.343', '4.5.4.321', '2.1.0.0..', '4.6.7.654', '5.4.3.432', '3.2.1.234', '2.1.0.0.0'], w: 'sawtooth' } },
  { id: 'sf', city: 'San Francisco', bridge: 'Golden Gate', signs: ['San Francisco', 'Golden Gate Bridge'], loot: 'donut', lootName: 'donut', H: susH(66, 14), cable: '#e0563f', tower: '#e0563f', road: '#75717a', led: 0,
    pal: { n: 0, top: '#2f7cc4', mid: '#94c6e0', hor: '#e6e9e4', sun: '#fffbe8', key: '#fff0d6', kI: .9, sky: '#e4eef4', gnd: '#6f7f72', hI: .58, sea: '#176a84', sea2: '#4fa9a6', far: '#b4c9cc', near: '#6f978c', sy: .3, fn: 70, ff: 560 },
    cars: ['mint', 'orange', 'pink', 'blue', 'white'], vans: ['camper', 'camper2'], buses: ['tram', 'tram', 'metro'], moto: 'bike', low: 'low', special: ['seal', 'seal'],
    boss: 'DEV AHTAPOT', bird: 'DEV PELİKAN', wind: 'OKYANUS RÜZGÂRI! TUTUN!', dust: ['#fff', '#eef4f6', '#dbe8ea'], houses: { wall: ['#f7c9c0', '#bfe0d6', '#f6e3a8', '#c9cdea', '#f6e7c9', '#a8d2e0'], roof: ['#8f7f86', '#a8867a', '#7f8d96'], h: [8, 15] }, trees: ['cam', 'round', 'cam'], hill: 62, sky: 'tepe',
    mus: { e: .15, n: 8, root: 329.6, dr: 'D.TtD.T.', sc: [0, 2, 4, 7, 9, 12, 14, 16, 19], mel: ['0.2.3.2.', '4.3.2.0.', '3.4.5.4.', '3.2.0...', '5.5.4.3.', '4.3.2.3.', '2.3.2.1.', '0.0.0...'], w: 'square' } },
  { id: 'londra', city: 'Londra', bridge: 'Tower Bridge', signs: ['City of London', 'Tower Bridge'], loot: 'biskuvi', lootName: 'bisküvi', H: d => { const e = Math.min(d, P - d); return e > 490 ? 31 : 12 + 28 * (e / 490) ** 2.2 }, cable: '#5fb0d6', tower: '#dccfb4', road: '#6f6d78', led: 0,
    pal: { n: .1, top: '#4c5a86', mid: '#9a9cb8', hor: '#e6c8ae', sun: '#fff0d2', key: '#ffdcb8', kI: .72, sky: '#d2d3e4', gnd: '#6b6a7c', hI: .6, sea: '#35606c', sea2: '#6c9488', far: '#9a93ac', near: '#635c7c', sy: .16, fn: 110, ff: 700 },
    cars: ['cab', 'cab', 'mini', 'minig', 'white'], vans: ['mail'], buses: ['dd'], moto: 'bike', low: 'low', special: ['phone', 'muhafiz'],
    boss: 'DEV NÖBETÇİ', bird: 'DEV KUZGUN', wind: 'YAĞMUR FIRTINASI! TUTUN!', dust: ['#bcd8ea', '#9fc2dc', '#dcebf4'], houses: { wall: ['#c98a6c', '#b5735a', '#e6d3b4', '#d9b48f', '#efe3cc'], roof: ['#6f6a78', '#7f7886', '#5f6673'], h: [9, 17] }, trees: ['round', 'round', 'cinar'], hill: 14, sky: 'gotik',
    mus: { e: .15, n: 12, root: 293.66, dr: 'D.tT.tD.tT.t', sc: [0, 2, 4, 5, 7, 9, 11, 12, 14], mel: ['0.24.24.2...', '4.57.54.2...', '7.75.42.4...', '2.12.10.....', '4.44.57.5...', '4.42.12.4...', '5.54.22.1...', '0.00.0......'], w: 'triangle' } },
  { id: 'newyork', city: 'New York', bridge: 'Brooklyn Köprüsü', signs: ['Manhattan', 'Brooklyn Bridge'], loot: 'pizza', lootName: 'pizza', H: susH(47, 14), cable: '#b9a58f', tower: '#c79f7c', road: '#5d5a6c', led: .5,
    pal: { n: 1, top: '#060a22', mid: '#262a62', hor: '#8a5488', sun: '#e9efff', key: '#a9b4ff', kI: .5, sky: '#8f97e0', gnd: '#3a355f', hI: .66, sea: '#0c2548', sea2: '#1f4f70', far: '#3d356f', near: '#1a1a44', sy: .3, fn: 130, ff: 780 },
    cars: ['nycab', 'nycab', 'nycab', 'police', 'red', 'white'], vans: ['ups'], buses: ['school', 'mta'], moto: 'bike', low: 'low', special: ['hotdog', 'musluk'],
    boss: 'ÖZGÜRLÜK HEYKELİ CANLANDI', bird: 'DEV GÜVERCİN', wind: 'KAR FIRTINASI! TUTUN!', dust: ['#fff', '#fff', '#e4ecff'], houses: { wall: ['#8a6a78', '#6f6a92', '#b0786a', '#7c86a8', '#a08a90', '#5f6288'], roof: ['#57506e', '#6b5f7c'], h: [18, 62], flat: 1 }, trees: ['round', 'cinar'], hill: 6, sky: 'gokdelen',
    mus: { e: .165, n: 8, root: 261.6, dr: 'D.tTtDtT', sc: [0, 3, 5, 6, 7, 10, 12, 15, 17], mel: ['0.12.3.4', '.4.56...', '6.54.3.2', '1.0.....', '4.45.6.5', '4.32.1.2', '6.6.5.43', '1.0.0...'], w: 'square' } },
  { id: 'sidney', city: 'Sidney', bridge: 'Harbour Köprüsü', signs: ['Circular Quay', 'Harbour Bridge'], loot: 'bumerang', lootName: 'bumerang', H: d => d < 240 || d > 960 ? 0 : 8 + 58 * (1 - ((d - 600) / 360) ** 2), cable: '#8b98a3', tower: '#e0c9a4', road: '#7b747c', led: 0,
    pal: { n: 0, top: '#1f74d0', mid: '#6fc0ee', hor: '#d8f0ee', sun: '#ffffff', key: '#fff3d6', kI: .95, sky: '#e4f4ff', gnd: '#857c64', hI: .6, sea: '#0f7896', sea2: '#4fc6bc', far: '#86b8c0', near: '#4f8c74', sy: .4, fn: 170, ff: 900 },
    cars: ['ute', 'ute', 'blue', 'white', 'mint'], vans: ['camper', 'camper2'], buses: ['syd'], moto: 'roo', low: 'low', special: ['croc', 'croc'],
    boss: 'DEV KANGURU', bird: 'DEV KAKADU', wind: 'KUM FIRTINASI! TUTUN!', dust: ['#e8b878', '#f3d29a', '#d99a5c'], houses: { wall: ['#f6e7c9', '#f3c9a0', '#cfe3e0', '#eab49a', '#fff3dc'], roof: ['#d2694c', '#c98a5a', '#e0836a'], h: [6, 13], towers: 22 }, trees: ['palmiye', 'palmiye', 'round'], hill: 22, sky: 'gokdelen2',
    mus: { e: .16, n: 8, root: 220, dr: 'D.D.T.Dt', sc: [0, 2, 5, 7, 9, 12, 14, 17, 19], mel: ['0...3.2.', '3.4.3...', '5.4.3.2.', '0.......', '5.5.6.5.', '4.3.4...', '3.2.0.2.', '0.......'], w: 'sawtooth', drone: 1 } },
  { id: 'tokyo', city: 'Tokyo', bridge: 'Gökkuşağı Köprüsü', signs: ['東京  Tokyo', 'Rainbow Bridge'], loot: 'susi', lootName: 'suşi', H: susH(56, 14), cable: '#f7f1ea', tower: '#f7f1ea', road: '#6a6578', led: 1,
    pal: { n: .65, top: '#1c1c5c', mid: '#8a4a9c', hor: '#ff9aa8', sun: '#fff0ea', key: '#ffb8c8', kI: .66, sky: '#d8aee4', gnd: '#50447c', hI: .62, sea: '#1f3f78', sea2: '#4f7fa4', far: '#84549a', near: '#472f70', sy: .14, fn: 130, ff: 780 },
    cars: ['jtaxi', 'kei', 'kei', 'white', 'pink'], vans: ['truck'], buses: ['jr'], moto: 'moto', low: 'torii', special: ['sumo'],
    boss: 'DEV KERTENKELE', bird: 'DEV TURNA', wind: 'SAKURA FIRTINASI! TUTUN!', dust: ['#ffb7c9', '#ffd3dd', '#ff9db6'], houses: { wall: ['#f6e7d9', '#c9c3dc', '#e8b9b4', '#a9b4d4', '#f0d4c0'], roof: ['#4f5a7a', '#5f6a8a', '#46506c'], h: [7, 18], towers: 40 }, trees: ['sakura', 'sakura', 'sakura', 'cam'], hill: 20, sky: 'pagoda',
    mus: { e: .17, n: 8, root: 293.66, dr: 'D..tT..t', sc: [0, 1, 5, 7, 8, 12, 13, 17, 19], mel: ['4...3.2.', '3...4...', '5.6.5.4.', '3.......', '5...4.3.', '2.3.2.1.', '0.1.2.3.', '2.......'], w: 'triangle' } }
];
let startStage = 0; // koşunun başladığı köprü
const stageNo = d => Math.max(0, Math.floor((d + 38) / P)), ST = d => STAGES[(startStage + stageNo(d)) % STAGES.length];
const local = d => ((d % P) + P) % P;

// ---------- GÖK, DENİZ, BULUT ----------
const cur = {}; for (const k in STAGES[0].pal) cur[k] = typeof STAGES[0].pal[k] === 'string' ? new T.Color(STAGES[0].pal[k]) : STAGES[0].pal[k];
const U = { top: { value: cur.top }, mid: { value: cur.mid }, hor: { value: cur.hor }, sunC: { value: cur.sun }, sea: { value: cur.sea }, sea2: { value: cur.sea2 }, sunD: { value: new T.Vector3() }, t: { value: 0 }, night: { value: 0 }, eye: { value: cam.position }, seg: { value: 0 } };
const world = new T.Group(); scene.add(world);
const dome = new T.Mesh(new T.SphereGeometry(2000, 32, 20), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 top,mid,hor,sunC,sunD;uniform float night,t;varying vec3 p;
  float h(vec2 a){return fract(sin(dot(a,vec2(12.9,78.2)))*43758.5);}
  float ns(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.2,y));c=mix(c,top,smoothstep(.12,.62,y));
  float s=max(dot(d,sunD),0.);c+=sunC*(pow(s,900.)*1.5+pow(s,14.)*.22*(1.-night*.6));c=mix(c,sunC,smoothstep(.9982,.9988,s));
  vec2 q=d.xz/(y+.12);float cl=ns(q*vec2(1.1,3.)+t*.01)*.6+ns(q*vec2(2.7,7.))*.4;c=mix(c,mix(hor,sunC,.4),smoothstep(.55,.85,cl)*.5*smoothstep(.02,.15,y)*(1.-night*.8));
  vec2 g=floor(d.xz/(y+.3)*90.);c+=step(.992,h(g))*night*smoothstep(.08,.3,y)*.8;gl_FragColor=vec4(c,1.);}`}));
const sea = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.ShaderMaterial({
  uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}',
  // dalgalı, güneşi yansıtan deniz; kıyıda açık renk ve köpük
  fragmentShader: `uniform vec3 sea,sea2,hor,mid,sunC,sunD,eye;uniform float t,night,seg;varying vec3 w;
  void main(){vec3 v=w-eye;float D=length(v);v/=D;vec2 p=vec2(w.x,-mod(-w.z,12000.));float f=1./(1.+D*.004),dl=-p.y-seg,e=min(dl,${P}.-dl);
  vec2 n=vec2(sin(p.x*.13+t*.9+sin(p.y*.07))+.6*sin(p.y*.31-t*1.3+p.x*.2),sin(p.y*.11-t*.7+sin(p.x*.09))+.6*sin(p.x*.37+t*1.1-p.y*.23))*f;
  vec3 N=normalize(vec3(n.x*.09,1.,n.y*.09));float fr=pow(1.-max(dot(-v,N),0.),3.);
  float sh=(e-131.-n.x*4.)/34.;vec3 b=mix(sea2,sea,smoothstep(0.,1.6,sh));
  vec3 c=mix(b,mix(hor,mid,.4),clamp(fr*.7,0.,1.));c+=b*.35*(n.x+n.y)*.4;
  float s=max(dot(reflect(v,N),sunD),0.);c+=sunC*(pow(s,60.)*.55+pow(s,400.));
  float ln=sh*34.-sin(t*.7+p.x*.03)*1.5+.5;c=mix(c,vec3(1.),smoothstep(1.5,.5,abs(ln-1.))*.7*(1.-night*.4));
  c=mix(c,hor,smoothstep(250.,1000.,D)*.92);gl_FragColor=vec4(c,1.);}`}));
sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; world.add(dome, sea);
const cloudM = new T.MeshLambertMaterial({ fog: false }), clouds = new T.Group(); clouds.visible = false; world.add(clouds); // bulutlar gökyüzü boyasında
for (let i = 0; i < 13; i++) { const a = [], n = 5 + i % 3; for (let k = 0; k < n; k++) { const r = 26 - Math.abs(k - (n - 1) / 2) * 7 + rnd(4); a.push([el3(r, 1.15, .72, .8, 14), '#fff', (k - (n - 1) / 2) * 27, r * .3, rnd(-6, 6)]) } const m = new T.Mesh(merge(a), cloudM), u = -1.35 + i * .225; m.position.set(Math.sin(u) * 1150, 190 + (i * 97 % 210), -Math.cos(u) * 1150); m.lookAt(0, m.position.y, 0); m.scale.setScalar(rnd(.7, 1.25)); clouds.add(m) }
function skyTex(kind, near) { // ufuktaki şehir silueti
  const c = document.createElement('canvas'); c.width = 4096; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; let seed = kind.length * 7 + (near ? 3 : 1); const rn = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed % 10000) / 10000 * (b - a) }; for (let i = 0; i < 5; i++) rn(0, 1);
  const amp = kind === 'tepe' ? 2.2 : kind === 'cami' ? 1 : .45, hill = i => 40 + (near ? 14 : 44) + (Math.sin(i / 4096 * 6.283 * 3) * 12 + Math.sin(i / 4096 * 6.283 * 7 + 1) * 9 + Math.sin(i / 4096 * 6.283 * 17) * 4) * amp;
  x.beginPath(); x.moveTo(0, 256); for (let i = 0; i <= 4096; i += 8) x.lineTo(i, 256 - hill(i)); x.lineTo(4096, 256); x.fill();
  const r = (a, b, w, h, q = 2) => { x.beginPath(); x.roundRect(a, b, w, h, q); x.fill() }, dome2 = (a, b, q) => { x.beginPath(); x.arc(a, b, q, Math.PI, 0); x.fill() }, tri = (a, b, w, h) => { x.beginPath(); x.moveTo(a - w, b); x.lineTo(a, b - h); x.lineTo(a + w, b); x.fill() };
  const tall = kind.startsWith('gokdelen') || kind === 'pagoda' && !near;
  for (let i = 0; i < (tall ? 330 : 430); i++) { const X = rn(0, 4080), h = tall && (near ? i % 3 === 0 : 1) ? rn(14, near ? 58 : 80) : rn(4, 14); r(X, 256 - hill(X) - h, rn(7, 16), h + 16) }
  if (near && kind === 'cami') for (let k = 0; k < 9; k++) { const X = 200 + k * 450 + rn(0, 120), y = 256 - hill(X) + 6, s = rn(.8, 1.25); r(X - 26 * s, y - 16 * s, 52 * s, 20 * s); dome2(X, y - 16 * s, 19 * s); dome2(X - 19 * s, y - 9 * s, 11 * s); dome2(X + 19 * s, y - 9 * s, 11 * s); for (const q of [-34, 34, -44, 44].slice(0, k % 2 ? 2 : 4)) { r(X + q * s - 1.5, y - 52 * s, 3, 60 * s); tri(X + q * s, y - 51 * s, 2.6, 14) } }
  if (near && kind === 'gotik') for (let k = 0; k < 16; k++) { const X = 120 + k * 250 + rn(0, 90), y = 256 - hill(X) + 4, h = rn(26, 46); r(X - 6, y - h, 12, h); tri(X, y - h, 8, 20); if (k % 4 === 1) { dome2(X + 40, y - 16, 20); r(X + 20, y - 18, 40, 20) } }
  if (near && kind === 'pagoda') for (let k = 0; k < 9; k++) { const X = 230 + k * 440, y = 256 - hill(X) + 4; for (let i = 0; i < 5; i++) { r(X - 9 + i, y - 12 - i * 11, 18 - i * 2, 12); tri(X, y - 9 - i * 11, 20 - i * 2.4, 8) } r(X - 1, y - 74, 2, 16) }
  const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; return t;
}
const skM = near => { const m = new T.Mesh(new T.CylinderGeometry(near ? 1050 : 1250, near ? 1050 : 1250, 220, 64, 1, true), new T.MeshBasicMaterial({ transparent: true, side: T.BackSide, fog: false, depthWrite: false })); m.position.y = SEA + 106; m.renderOrder = near ? -1 : -2; world.add(m); return m };
dome.renderOrder = -5; clouds.children.forEach(c => c.renderOrder = -3); const skF = skM(false), skN = skM(true);

// ---------- YOL DÖŞEMESİ ----------
const TL = 10, NT = 64, roadM = new T.MeshLambertMaterial({ color: '#6d6670' });
const edge = [-1, 1].flatMap(s => [[box(2, .7, TL), '#d9cbb4', s * 6.4, -.15, 0], [cyl(.12, .12, TL, 8), C.krem, s * 5.55, 1.05, 0, Math.PI / 2], [cyl(.07, .07, TL, 6), C.krem, s * 5.55, .66, 0, Math.PI / 2], ...[-2.5, 2.5].map(z => [cyl(.09, .11, 1, 8), C.krem, s * 5.55, .5, z]), [box(.5, 2.4, TL), '#b7a896', s * 7.3, -1.2, 0]]);
const marks = [...[-1.6, 1.6].map(x => [box(.18, .02, 4.6), C.krem, x, .012, 0]), ...[-4.95, 4.95].map(x => [box(.16, .02, TL), C.krem, x, .012, 0])];
const tiles = inst(merge([...edge, ...marks]), NT), roads = inst(box(10.8, .5, TL).translate(0, -.25, 0), NT, roadM), holes = inst(merge(edge), NT);
const slabG = merge([[box(3.56, .5, 2.46), '#fff', 0, -.25, 0], [box(3.3, .3, 2.2), '#e6d9c9', 0, -.55, 0]]), slabM = new T.MeshLambertMaterial({ vertexColors: true }), slabs = inst(slabG, 500, slabM); roads.receiveShadow = slabs.receiveShadow = true; slabs.castShadow = true;

// ---------- KARA ----------
const landH = (x, d, hill) => {
  const e = Math.min(d, P - d), s = smooth((150 - e) / 42), ax = Math.abs(x);
  return SEA - 6 + s * (9 + clamp((ax - 14) / 170, 0, 1) * hill + (Math.sin(x * .031 + d * .02) * 5 + Math.sin(x * .013) * 7) * Math.min(1, hill / 40) + clamp((130 - e) / 130, 0, 1) * 14) + smooth((58 - e) / 42) * smooth((ax - 13) / 9) * (74 + Math.sin(x * .05) * 6);
};
const treeG = (() => { const t = (c1, c2) => merge([[cyl(.12, .2, 1.2, 7), C.ahsap, 0, .4, 0], [ball(.72, 9), c1, 0, 1.5, 0], [ball(.52, 9), c2, .5, 1.25, .2], [ball(.5, 9), c1, -.48, 1.2, -.15], [ball(.48, 9), c2, .05, 1.95, .1]]);
  const palm = [rod([0, 0, 0], [.25, 1.4, 0], .11, C.ahsap), rod([.25, 1.4, 0], [.3, 2.5, 0], .09, C.ahsap)]; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; palm.push([el3(.62, 1, .1, .24, 8), i % 2 ? '#4fa35c' : '#6dbb62', .3 + Math.cos(a) * .55, 2.45, Math.sin(a) * .55, 0, -a, -.35]) }
  return { round: t('#5fae62', '#78c26a'), erguvan: t('#e88ab0', '#f2a6c2'), sakura: t('#f7b3c6', '#fccfd9'), cinar: t('#e0a04a', '#eab860'), servi: merge([[cyl(.1, .14, .6, 6), C.ahsap, 0, .2, 0], [el3(.45, 1, 3, 1, 10), '#3f8a5c', 0, 1.6, 0]]), cam: merge([[cyl(.12, .18, .8, 6), C.ahsap, 0, .3, 0], ...[0, 1, 2].map(i => [cone(.8 - i * .2, 1.1, 9), i % 2 ? '#4a9468' : '#3f8560', 0, 1 + i * .6, 0])]), palmiye: merge(palm) } })();
const grain = (m, body, uni) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lp,ln;varying float ids;').replace('#include <begin_vertex>', '#include <begin_vertex>\nlp=transformed*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));ln=normal;ids=instanceMatrix[3].x*.37;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 lp,ln;varying float ids;uniform vec3 winC;float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.55);}').replace('#include <color_fragment>', '#include <color_fragment>\n' + body).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=wE;') } };
const WINC = { winC: { value: new T.Color() } }, bm = new T.MeshLambertMaterial(), wm = new T.MeshLambertMaterial();
grain(bm, `vec3 wE=vec3(0.);if(abs(ln.y)<.5){vec2 w=vec2(abs(ln.x)>.5?lp.z:lp.x,lp.y)/vec2(2.7,3.4);vec2 c=floor(w),f=abs(fract(w)-.5);vec2 q=max(f-vec2(.13,.19),0.);float a=length(q);if(a<.055){float r=hs(vec3(c,floor(ids*9.)));diffuseColor.rgb=mix(vec3(.33,.42,.5),winC,step(.4,r));if(r>.4)wE=winC*.55;}else if(a<.12)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.96,.87),.75);}`, WINC);

const PUT = { // sahneye tek seferlik yapılar
  add(G, parts, x, y, z, s = 1, ry = 0) { const m = model(parts, false)(); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = ry; G.add(m); return m }
};
const W = '#f6ead2';
const LAND = {
  istanbul(G) {
    const g = '#7f9aa6', a = [[box(18, 11, 18), W, 0, 5.5, 0], [cyl(7.6, 8, 3, 22), W, 0, 12.4, 0], [new T.SphereGeometry(7.5, 24, 12, 0, 6.29, 0, 1.57), g, 0, 13.6, 0], [ball(.5), C.hardal, 0, 21.6, 0], [rbox(12, 7, 8, .4), W, 0, 3.5, 12]];
    for (const x of [-9, 9]) { a.push([cyl(1, 1.25, 26), W, x, 13, 8], [cyl(1.6, 1.1, .9), W, x, 19, 8], [cone(1.2, 6), g, x, 29, 8]); for (let i = -1; i < 2; i++) a.push([box(.2, 5, 2.6), '#ffe09a', x * 1.01, 5.5, i * 5, 0, 0, 0, 1]) }
    for (let i = -1; i < 2; i++) for (const z of [9.1, -9.1]) a.push([box(2.6, 5, .2), '#ffe09a', i * 5, 6, z, 0, 0, 0, 1]); a.push([rbox(40, 5, 44, 1), '#e0d0b0', 0, -.5, 0]);
    PUT.add(G, a, -46, SEA, -(P - 166), 1.15); // Ortaköy
    PUT.add(G, [[cyl(15, 16, 5, 22), '#d9c9a8', 0, 0, 0], [rbox(15, 7, 12, .5), W, 4, 5, 0], [cone(10, 4, 4), '#d2694c', 4, 10.4, 0, 0, .785], [cyl(3.6, 4, 17), W, -3, 11, 0], [cyl(4.4, 4.4, 1), '#e0c9a0', -3, 19, 0], [cyl(2.6, 2.6, 4), W, -3, 21, 0], [cone(3.6, 5), '#6f8a99', -3, 25, 0], [ball(.4), C.hardal, -3, 28, 0]], 66, SEA, -262, 1.3); // Kız Kulesi
    PUT.add(G, [[cyl(2, 5, 90), W, 0, 45, 0], [ball(9, 20), '#e6dccb', 0, 88, 0], [ball(7, 20), W, 0, 101, 0], [cyl(.4, 1.6, 44), C.mercan, 0, 126, 0]], 180, SEA + 20, -40); // Çamlıca
    PUT.add(G, [[cyl(6, 6.6, 30, 18), '#e6cfa6', 0, 15, 0], [cyl(7, 6.6, 1.4, 18), '#d9bb8a', 0, 27, 0], [cyl(5.4, 5.6, 5, 18), '#e6cfa6', 0, 31, 0], [cone(6.6, 11, 18), '#6f8a99', 0, 39, 0], [ball(.6), C.hardal, 0, 45, 0], ...Array.from({ length: 8 }, (_, i) => [box(1.3, 2.4, .4), '#ffe09a', Math.sin(i * .785) * 5.6, 31, Math.cos(i * .785) * 5.6, 0, i * .785, 0, 1])], 74, SEA + 16, -(P - 104)); // Galata
  },
  sf(G) {
    PUT.add(G, [[el3(34, 1.4, .34, .8), '#a99a7c', 0, 0, 0], [rbox(38, 9, 10, .5), W, 0, 14, 0], [rbox(14, 6, 9, .5), '#e6cfa6', -16, 12, 12], [cyl(1.8, 2.4, 20), W, 14, 19, 8], [cyl(2.4, 2.4, 2.4), '#fff4c8', 14, 30, 8, 0, 0, 0, 1], [cone(2.6, 3), C.mercan, 14, 32.4, 8]], 150, SEA, -470); // Alcatraz
    PUT.add(G, [[cone(15, 96, 4), W, 0, 48, 0, 0, .785], ...Array.from({ length: 12 }, (_, i) => [box(21 * (1 - i / 14.5) + .2, .7, 21 * (1 - i / 14.5) + .2), CAM, 0, 5 + i * 6, 0])], -110, SEA + 22, -(P - 96)); // piramit gökdelen
    PUT.add(G, [[cyl(5, 5.6, 34, 16), W, 0, 17, 0], [cyl(6, 6, 2, 16), '#e6cfa6', 0, 33, 0], [cyl(4.4, 4.4, 4, 16), W, 0, 36, 0]], 96, SEA + 46, -(P - 80)); // Coit
  },
  londra(G) {
    const t = '#e0b878', bb = [[rbox(9, 50, 9, .3), t, 0, 25, 0], [rbox(10.4, 11, 10.4, .3), '#e9c78c', 0, 54, 0], [cone(7.6, 14, 4), '#5f7a80', 0, 66, 0, 0, .785], [ball(.7), C.hardal, 0, 73.5, 0], ...[[0, 5.3, 0], [0, -5.3, 0], [5.3, 0, 1], [-5.3, 0, 1]].flatMap(([x, z, r]) => [[cyl(4, 4, .3, 28), '#fff8e2', x, 54, z, r ? 0 : Math.PI / 2, 0, r ? Math.PI / 2 : 0, 1], [box(r ? .2 : .5, 3, r ? .5 : .2), INK, x * 1.05, 55.2, z * 1.05]]), [rbox(80, 15, 14, .4), t, -48, 7.5, 0], ...Array.from({ length: 13 }, (_, i) => [cone(1, 6, 4), t, -14 - i * 6, 17, 6]), [rbox(13, 44, 13, .4), t, -86, 22, 0], ...[-1, 1].flatMap(a => [-1, 1].map(b => [cone(1.4, 7, 4), t, -86 + a * 5.4, 47, b * 5.4]))];
    PUT.add(G, bb, -58, SEA + 3, -(P - 138), 1.15); // Big Ben
    const ey = [[tor(34, .8), '#fff', 0, 40, 0], [tor(32, .4), '#dfe8ee', 0, 40, 0], [cyl(2, 2, 5), '#fff', 0, 40, 0, Math.PI / 2], rod([0, 40, 0], [-15, 0, 12], 1, '#fff'), rod([0, 40, 0], [15, 0, 12], 1, '#fff')]; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; ey.push(rod([0, 40, 0], [Math.cos(a) * 33, 40 + Math.sin(a) * 33, 0], .14, '#fff')); ey.push([el3(1.9, 1.2, .8, .8), i % 2 ? C.mercan : '#7fc4d8', Math.cos(a) * 36.4, 40 + Math.sin(a) * 36.4, 0]) }
    PUT.add(G, ey, 82, SEA, -(P - 146)); // London Eye
    PUT.add(G, [[el3(17, 1, 2.6, 1, 22), '#6f9fb0', 0, 38, 0], ...[0, 1, 2, 3, 4, 5].map(i => [tor(17 * Math.sqrt(1 - ((i * 13 - 30) / 44) ** 2) + .1, .5), C.krem, 0, 8 + i * 13, 0, Math.PI / 2])], 120, SEA, -90); PUT.add(G, [[cone(15, 118, 4), '#9fc4d0', 0, 59, 0, 0, .785]], -130, SEA, -84);
  },
  newyork(G) {
    const emp = [[rbox(30, 60, 26, .5), '#a08a9a', 0, 30, 0], [rbox(22, 34, 19, .5), '#b09aa6', 0, 76, 0], [rbox(14, 16, 12, .5), '#b09aa6', 0, 100, 0], [cyl(1, 4, 14), '#c9b4bc', 0, 114, 0], [cyl(.2, .7, 20), '#ff8a7a', 0, 130, 0, 0, 0, 0, 1]]; for (let y = 6; y < 92; y += 5) for (let i = -2; i < 3; i++) if ((y * 7 + i * 13) % 5) for (const z of y < 60 ? [-13.2, 13.2] : [-9.7, 9.7]) emp.push([box(2, 2.8, .2), '#ffdf94', i * (y < 60 ? 5 : 3.6), y, z, 0, 0, 0, 1]);
    PUT.add(G, emp, -72, SEA + 4, -(P - 100)); const ch = [[rbox(20, 74, 20, .5), '#8f9ab8', 0, 37, 0], [rbox(15, 16, 15, .5), '#a3aec8', 0, 81, 0], ...[0, 1, 2, 3].map(i => [new T.SphereGeometry(8 - i * 1.6, 16, 8, 0, 6.29, 0, 1.57), i % 2 ? '#dfe4f0' : '#ffe6a8', 0, 88 + i * 4.4, 0, 0, 0, 0, i % 2 ? 0 : 1]), [cone(1.4, 22, 8), '#dfe4f0', 0, 112, 0]]; PUT.add(G, ch, 78, SEA + 4, -(P - 104));
    PUT.add(G, [[cyl(26, 28, 5, 24), '#8fae7c', 0, 0, 0], [cyl(15, 17, 5, 10), '#c79f7c', 0, 4, 0], [rbox(13, 18, 13, .5), '#d9b48f', 0, 15, 0], [rbox(15, 1.6, 15, .3), '#e6c9a0', 0, 24, 0]], 92, SEA, -330); // boş kaide: heykel yerinde değil!
  },
  sidney(G) {
    const sh = '#fdf6e6', op = [[rbox(64, 5, 44, .8), '#d9b48f', 0, 2, 0], [rbox(54, 4, 36, .8), '#e6c9a0', 0, 5.4, 0]]; const shell = (x, z, r, tilt, ry) => op.push([new T.SphereGeometry(r, 18, 12, 0, 1.75, .15, 1.45), sh, x, 6, z, tilt, ry, 0], [new T.SphereGeometry(r * .97, 18, 12, 0, 1.75, .15, 1.45), '#e9cfa2', x, 6, z, tilt, ry, 0]);
    for (const z of [-9, 9]) { [[-17, 17], [-6, 22], [6, 17], [16, 12]].forEach(([x, r]) => shell(x, z, r, 0, -.9)); shell(-20, z, 12, 0, 2.2) } PUT.add(G, op, -84, SEA, -(P - 178), 1.1, .5); // Opera Binası
    PUT.add(G, [[cyl(3, 3, 78), '#e6c9a0', 0, 39, 0], [cyl(9, 6, 9, 20), C.hardal, 0, 80, 0], [cyl(6, 9, 6, 20), C.hardal, 0, 87, 0], [cyl(.4, .8, 24), '#fff', 0, 102, 0]], 84, SEA + 6, -(P - 84));
  },
  tokyo(G) {
    const tw = [], O = '#ef5a3c'; for (let i = 0; i < 9; i++) { const y0 = i * 11, y1 = y0 + 11, w = y => 17 * (1 - y / 104) ** 1.7 + 1.2, a = w(y0), b = w(y1), c = i % 3 === 2 ? '#fff' : O; for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tw.push(rod([p * a, y0, q * a], [p * b, y1, q * b], 1.1 - i * .07, c)); for (const s of [-1, 1]) tw.push(rod([-a, y0, s * a], [b, y1, s * b], .4, c), rod([a, y0, s * a], [-b, y1, s * b], .4, c), rod([s * a, y0, -a], [s * b, y1, b], .4, c)) } tw.push([rbox(15, 5, 15, .6), '#fff', 0, 44, 0], [rbox(15.2, 1.6, 15.2, .3), '#ffe09a', 0, 44, 0, 0, 0, 0, 1], [rbox(6, 4, 6, .5), '#fff', 0, 88, 0], [cyl(.4, .9, 26), O, 0, 112, 0]);
    PUT.add(G, tw, -80, SEA + 8, -(P - 98), 1.1); // Tokyo Kulesi
    const pg = []; for (let i = 0; i < 5; i++) pg.push([rbox(11 - i * 1.3, 5, 11 - i * 1.3, .3), '#d9483a', 0, 3 + i * 7, 0], [cone(11.6 - i * 1.4, 3, 4), '#4f5a7a', 0, 7 + i * 7, 0, 0, .785], [box(9 - i * 1.3, 1.6, 11.1 - i * 1.3), '#ffe09a', 0, 3 + i * 7, 0, 0, 0, 0, 1]); pg.push([cyl(.25, .4, 11), C.hardal, 0, 41, 0]); PUT.add(G, pg, 62, SEA + 9, -(P - 116), 1.2);
    PUT.add(G, [...[-9, 9].map(x => [cyl(1.1, 1.3, 24), '#e2513c', x, 9, 0]), [rbox(26, 2, 2.4, .5), INK, 0, 22.4, 0], [rbox(24, 1.4, 2, .4), '#e2513c', 0, 20.6, 0], [rbox(20, 1.4, 1.4, .3), '#e2513c', 0, 16, 0]], 58, SEA, -300, 1.4);
    const f = new T.Group(), fb = c => new T.MeshBasicMaterial({ color: c, fog: false }); const m1 = new T.Mesh(new T.CylinderGeometry(46, 520, 330, 40, 1, true), fb('#9a80bd')), m2 = new T.Mesh(new T.CylinderGeometry(47, 208, 104, 40, 1, true), fb('#fff1f0')); m2.position.y = 114; f.add(m1, m2); f.position.set(420, SEA + 150, -1180); f.renderOrder = -2; m1.renderOrder = m2.renderOrder = -2; m1.material.depthWrite = m2.material.depthWrite = false; G.userData.far = f; f.visible = false; world.add(f); // Fuji
  }
};
// ---------- KÖPRÜ GÖVDELERİ ----------
const arch = (w, h, r) => { const p = new T.Path(); p.moveTo(-w, -1); p.lineTo(-w, h - r); p.quadraticCurveTo(-w, h - r * .2, 0, h); p.quadraticCurveTo(w, h - r * .2, w, h - r); p.lineTo(w, -1); p.closePath(); return p };
function gate(w, h, dep, ow, oh, or) { const s = new T.Shape([[-w, -1], [w, -1], [w, h], [-w, h]].map(p => new T.Vector2(...p))); s.holes.push(arch(ow, oh, or)); const g = new T.ExtrudeGeometry(s, { depth: dep, bevelEnabled: true, bevelSize: .4, bevelThickness: .4, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, -dep / 2); return g }
const BRIDGE = {
  steel(top, w, bars, col) { const a = []; for (const s of [-1, 1]) a.push([rbox(w, top + 46, 4, .5), col, s * 9.6, (top - 44) / 2, 0], [rbox(w * .7, 1.4, 4.8, .3), col, s * 9.6, top + 1.4, 0]); for (const [y, h] of bars) a.push([rbox(17, h, 3, .5), col, 0, y, 0]); return merge(a) },
  istanbul(G, st, add) { const g = BRIDGE.steel(53, 2.6, [[-5, 2.6], [24, 2.6], [50, 3.4]], '#fff'); for (const d of [200, 1000]) add(g, d); flag(G, 200); flag(G, 1000) },
  sf(G, st, add) { const a = []; for (const s of [-1, 1]) for (const [w, y0, y1] of [[4, -46, 24], [3.4, 24, 44], [2.8, 44, 62], [2.2, 62, 72]]) a.push([rbox(w, y1 - y0, w + 1.6, .3), '#fff', s * 9.8, (y0 + y1) / 2, 0], [rbox(w * .4, y1 - y0 - 2, w + 2, .1), '#ffd9cc', s * 9.8, (y0 + y1) / 2, 0]); for (const [y, h] of [[-6, 3], [24, 4], [41, 3.6], [56, 3.2], [69, 3]]) a.push([rbox(17, h, 2.6, .4), '#fff', 0, y, 0], [rbox(12, h * .4, 3, .1), '#ffd9cc', 0, y, 0]); const g = merge(a); for (const d of [200, 1000]) add(g, d) },
  londra(G, st, add) {
    const a = [[gate(13, 44, 13, 7.4, 24, 8), '#fff'], [rbox(30, 40, 20, .6), '#e9dcc4', 0, -24, 0], [cone(14, 20, 4), '#7fa3b8', 0, 58, 0, 0, .785], [ball(.8), C.hardal, 0, 68.6, 0]]; for (const x of [-13, 13]) for (const z of [-6.5, 6.5]) a.push([cyl(2.1, 2.3, 58, 10), '#fff', x, 20, z], [cone(2.8, 11, 10), '#7fa3b8', x, 54, z], [ball(.5), C.hardal, x, 60, z]);
    for (const y of [28, 35]) for (const x of [-8.6, 0, 8.6]) for (const z of [-7, 7]) a.push([rbox(2.6, 4, .5, .15), CAM, x, y, z], [rbox(3.4, .5, .8, .1), '#fff', x, y - 2.4, z]); for (const y of [25, 39.5]) a.push([rbox(27, .8, 14.6, .2), '#e9dcc4', 0, y, 0]);
    const g = merge(a); add(g, 500); add(g, 700); const w = []; for (const x of [-7.4, 7.4]) { w.push([rbox(3, .8, 186, .2), '#fff', x, 29.4, 0], [rbox(3, .8, 186, .2), '#6fb7d9', x, 34, 0]); for (let i = 0; i < 24; i++) { const z = -90 + i * 7.7; w.push(rod([x + 1.3, 29.6, z], [x + 1.3, 33.8, z + 7.7], .2, '#fff'), rod([x + 1.3, 33.8, z], [x + 1.3, 29.6, z + 7.7], .2, '#6fb7d9'), rod([x - 1.3, 29.6, z], [x - 1.3, 33.8, z + 7.7], .2, '#fff')) } } const m = new T.Mesh(merge(w), LIT); m.position.z = -600; G.add(m)
  },
  newyork(G, st, add) { const a = [[gate(13.4, 48, 7, 8, 32, 11), '#fff'], [rbox(30, 44, 11, .8), '#efd9c4', 0, -24, 0], [rbox(29.4, 2.4, 9.6, .4), '#efd9c4', 0, 48.4, 0], [rbox(28, 1.4, 8.6, .3), '#fff', 0, 50.4, 0], [rbox(28, 1, 8, .2), '#efd9c4', 0, 36, 0]]; for (const x of [-11, 11]) for (const z of [-4.2, 4.2]) a.push([rbox(2.4, 47, .9, .2), '#efd9c4', x, 23, z]); const g = merge(a), r = []; for (const d of [200, 1000]) { add(g, d); for (const s of [-1, 1]) for (const q of [-1, 1]) for (let i = 1; i < 11; i++) r.push(rod([s * 7.4, 46, -d], [s * 7.4, .4, -d - q * i * 13], .07, '#fff')) } const m = new T.Mesh(merge(r), st.cableM); G.add(m) },
  sidney(G, st, add) {
    const r = [], h2 = d => st.H(d) + 5 + 7 * Math.abs((d - 600) / 360) ** 2; for (const s of [-1, 1]) { const X = s * 8.6; for (let i = 0; i < 36; i++) { const d = 240 + i * 20, e = d + 20, y = Math.max(-2, st.H(d) - 8 * (d < 260)), y1 = Math.max(-2, st.H(e)); r.push(rod([X, y, -d], [X, y1, -e], .75, '#fff'), rod([X, h2(d), -d], [X, h2(e), -e], .75, '#fff'), rod([X, y, -d], [X, h2(d), -d], .36, '#fff'), rod(i < 18 ? [X, h2(d), -d] : [X, y, -d], i < 18 ? [X, y1, -e] : [X, h2(e), -e], .36, '#fff')) } }
    for (let i = 5; i < 32; i++) { const d = 240 + i * 20; r.push(rod([-8.6, h2(d), -d], [8.6, h2(d), -d], .4, '#fff')); if (i % 2) r.push(rod([-8.6, h2(d), -d], [8.6, h2(d + 20), -d - 20], .28, '#fff')) } const m = new T.Mesh(merge(r), st.cableM); G.add(m);
    const g = merge([-1, 1].flatMap(s => [[rbox(9, 90, 13, .6), '#fff', s * 14.4, -4, 0], [rbox(10.4, 2, 14.4, .4), '#f3e0bf', s * 14.4, 36, 0], [rbox(7, 5, 10, .5), '#fff', s * 14.4, 43, 0], [rbox(8, 1.4, 11, .3), '#f3e0bf', s * 14.4, 45.6, 0], [rbox(2.4, 9, 13.6, .2), '#f3e0bf', s * 14.4, 26, 0]])); add(g, 232); add(g, 968)
  },
  tokyo(G, st, add) { const a = []; for (const s of [-1, 1]) a.push([new T.CylinderGeometry(1.5, 2.4, 104, 4).rotateY(.785), '#fff', s * 9.8, 6, 0]); for (const [y, h] of [[-6, 3], [27, 2.2], [50, 5]]) a.push([rbox(18, h, 2.6, .6), '#fff', 0, y, 0]); a.push([rbox(9, 1, 3, .3), '#ffb7c9', 0, 50, 0]); const g = merge(a); for (const d of [200, 1000]) add(g, d); const r = []; for (let i = 14; i < P / 10 - 14; i++) for (const s of [-1, 1]) r.push(rod([s * 7, -2, -i * 10], [s * 7, -9, -i * 10 - 5], .3, C.krem), rod([s * 7, -9, -i * 10 - 5], [s * 7, -2, -i * 10 - 10], .3, C.krem)); r.push(...[-7, 7].map(x => [rbox(1, 1, P - 280, .2), C.krem, x, -9.2, -P / 2])); G.add(new T.Mesh(merge(r), LIT)) }
};
function flag(G, d) { const c = document.createElement('canvas'); c.width = 180; c.height = 120; const x = c.getContext('2d'); const f = q => x.fillStyle = q; f('#e30a17'); x.fillRect(0, 0, 180, 120); f('#fff'); x.beginPath(); x.arc(60, 60, 30, 0, 7); x.fill(); f('#e30a17'); x.beginPath(); x.arc(67.5, 60, 24, 0, 7); x.fill(); f('#fff'); x.beginPath(); for (let i = 0; i < 10; i++) { const q = Math.PI + i * Math.PI / 5, w = i % 2 ? 5.7 : 15; x.lineTo(98 + Math.cos(q) * w, 60 + Math.sin(q) * w) } x.fill(); const m = new T.Mesh(new T.PlaneGeometry(13.5, 9), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.DoubleSide })); m.position.set(0, 42, -d + 2.4); G.add(m) }

// tekneler
const boat = (hull, up, fun) => [[prof([[-17, .4], [15, .4], [17.6, 3.6], [-17.6, 3.6]], 8, .6), up], [box(8.2, 1, 33), hull, 0, 1, 0], [rbox(7, 3, 26, .5), up, 0, 5.6, 0], [box(7.1, 1.2, 24), '#ffe6a8', 0, 5.8, 0, 0, 0, 0, 1], [rbox(5.6, 2.4, 14, .5), up, 0, 8.2, -2], [cyl(1.4, 1.6, 6, 18), fun, 0, 11, 2], [cyl(1.45, 1.45, 1, 18), INK, 0, 13.6, 2]];
const SHIP = { vapur: model(boat('#2c4a62', C.beyaz, C.hardal), false), turuncu: model(boat('#d9632f', '#ef8a3e', '#33323f'), false), kirmizi: model(boat('#b8362f', '#f6e7c9', C.mercan), false),
  tanker: model([[prof([[-42, .5], [38, .5], [46, 8], [-44, 8]], 15, .7), C.mercan], [box(15.2, 2.4, 82), INK, 0, 6.6, 1], [rbox(13, 13, 9, .6), C.beyaz, 0, 14, 34], [cyl(1.6, 1.8, 6), C.hardal, 0, 23, 37], ...['#4c93c4', '#e2594a', '#5fae7d', C.hardal, '#8b6bb8'].map((c, i) => [rbox(12.5, 6 + i % 3 * 2, 11, .3), c, 0, 11 + i % 3, -28 + i * 12.4])], false),
  yelken: model([[prof([[-7, .4], [6, .4], [8.4, 2.4], [-7.4, 2.4]], 4.2, .5), C.turkuaz], [box(4.3, .5, 14), C.krem, 0, 2.4, 0], [cyl(.2, .24, 17), C.ahsap, 0, 10, 0], [new T.ExtrudeGeometry(new T.Shape([[0, 0], [7, 0], [0, 13.5]].map(p => new T.Vector2(...p))), { depth: .2, bevelEnabled: false }), C.beyaz, 0, 4, .4, 0, -Math.PI / 2], [new T.ExtrudeGeometry(new T.Shape([[0, 0], [6, 0], [0, 11]].map(p => new T.Vector2(...p))), { depth: .2, bevelEnabled: false }), C.mercan, 0, 4, -.4, 0, Math.PI / 2]], false),
  yakata: model([[prof([[-13, .4], [12, .4], [16, 3.4], [-14, 3]], 5.4, .5), C.koyuAhsap], [rbox(4.8, 2.6, 18, .3), '#ffe6a8', 0, 4, 0, 0, 0, 0, 1], [rbox(6.2, .7, 20, .3), '#4f5a7a', 0, 5.8, 0], ...Array.from({ length: 8 }, (_, i) => [ball(.6), '#ff6a4a', i % 2 ? 2.9 : -2.9, 4.8, -8 + i * 2.3, 0, 0, 0, 1])], false) };
const FLEET = { istanbul: ['vapur', 'vapur', 'tanker', 'vapur'], sf: ['yelken', 'tanker', 'yelken', 'yelken'], londra: ['kirmizi', 'kirmizi', 'yelken', 'kirmizi'], newyork: ['turuncu', 'tanker', 'turuncu', 'turuncu'], sidney: ['yelken', 'yelken', 'vapur', 'yelken'], tokyo: ['yakata', 'yakata', 'tanker', 'yakata'] };
const wakeM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .4, depthWrite: false });

function build(st) {
  const G = new T.Group(), L = LAND[st.id], hs = st.houses, hill = st.hill, sf = st.id === 'sf'; G.visible = false; st.G = G; scene.add(G);
  st.cableM = new T.MeshLambertMaterial({ color: st.cable }); st.hangM = new T.MeshLambertMaterial({ color: st.cable }); st.towerM = new T.MeshLambertMaterial({ color: st.tower, vertexColors: true });
  BRIDGE[st.id](G, st, (g, d) => { const m = new T.Mesh(g, st.towerM); m.position.z = -d; G.add(m) });
  if (st.id !== 'sidney') for (const s of [-1, 1]) { const pts = []; for (let d = 0; d <= P; d += 10) if (!(st.id === 'londra' && d > 490 && d < 710)) pts.push(new T.Vector3(s * 7.4, st.H(d), -d)); const seg = st.id === 'londra' ? [pts.slice(0, pts.length / 2), pts.slice(pts.length / 2)] : [pts]; for (const q of seg) G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(q), 200, st.id === 'londra' ? .6 : .38, 8), st.cableM)) }
  const n = P / 10, H = new T.InstancedMesh(cyl(.09, .09, 1, 6), st.hangM, n * 2); H.frustumCulled = false; let hc = 0; for (let i = 0; i < n; i++) { const h = st.H(i * 10); if (h > 2 && !(st.id === 'sidney' && i % 2)) for (const s of [-1, 1]) H.setMatrixAt(hc++, _m.compose(_v.set(s * (st.id === 'sidney' ? 8.6 : 7.4), h / 2, -i * 10), _q.identity(), _s.set(1, h, 1))) } H.count = hc; G.add(H);
  // sokak lambaları
  const lam = merge([[cyl(.1, .14, 6.4, 8), C.koyuAhsap, 0, 3.2, 0], [cap(.07, 1), C.koyuAhsap, -.5, 6.4, 0, 0, 0, Math.PI / 2]]), lg = ball(.34, 10), nl = 28, LP = new T.InstancedMesh(lam, LIT, nl * 2), LG = new T.InstancedMesh(lg, new T.MeshBasicMaterial({ color: '#ffe9b0' }), nl * 2); for (let i = 0; i < nl; i++) for (const s of [0, 1]) { const x = s ? 6.7 : -6.7, z = -(55 + i * 40); LP.setMatrixAt(i * 2 + s, _m.compose(_v.set(x, 0, z), _q.setFromAxisAngle(UP, s ? 0 : Math.PI), _s.set(1, 1, 1))); LG.setMatrixAt(i * 2 + s, _m.makeTranslation(x + (s ? -1 : 1), 6.2, z)) } LP.frustumCulled = LG.frustumCulled = false; G.add(LP, LG);
  // iki yaka
  const gr = st.id === 'sidney' ? ['#8fbf6a', '#7fb262'] : st.id === 'newyork' ? ['#5f8f72', '#557f6c'] : st.id === 'sf' ? ['#a9c07a', '#94b56e'] : ['#7fbf6e', '#6fb065'];
  for (const c of [0, P]) { const pg = new T.PlaneGeometry(900, 170, 100, 34); pg.rotateX(-Math.PI / 2); const pp = pg.attributes.position, col = []; for (let i = 0; i < pp.count; i++) { const d = c ? P - (pp.getZ(i) + 85) : pp.getZ(i) + 85, x = pp.getX(i), h = landH(x, d, hill); pp.setY(i, h); pp.setZ(i, -d); _c.set(h < SEA + 4.5 ? '#f3dcae' : gr[Math.sin(x * .07) * Math.cos(d * .09) > 0 ? 0 : 1]); col.push(_c.r, _c.g, _c.b) } if (!c) { const ix = pg.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q } } pg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); pg.computeVertexNormals(); const nn = pg.attributes.normal; if (nn.getY(0) < 0) for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); G.add(new T.Mesh(pg, LIT)) }
  const N = 380, walls = new T.InstancedMesh(box(1, 1, 1), bm, N), roofs = new T.InstancedMesh(hs.flat ? box(1, 1, 1) : new T.ConeGeometry(.78, 1, 4).rotateY(Math.PI / 4), wm, N); let k = 0;
  for (let i = 0; i < N; i++) { const shore = i < 110, x = (i % 2 ? 1 : -1) * (shore ? 28 + i * 3.4 : 26 + rnd() ** 1.5 * 370), e = shore ? 118 + i % 3 * 2 : rnd(62, 110), d = i % 4 < 2 ? e : P - e, y = landH(x, d, hill), big = hs.towers && !shore && i % 5 === 0, w = shore ? rnd(9, 13) : rnd(7, 11), h = big ? rnd(24, 24 + hs.towers) : rnd(hs.h[0], hs.h[1]) * (shore && hs.flat ? .6 : 1), dp = rnd(7, 10); if (Math.abs(x) < 27) continue;
    walls.setMatrixAt(k, _m.compose(_v.set(x, y + h / 2 - 1, -d), _q.identity(), _s.set(w, h + 2, dp))); walls.setColorAt(k, _c.set(pick(hs.wall))); const fl = hs.flat || big; roofs.setMatrixAt(k, _m.compose(_v.set(x, y + h + (fl ? .4 : 1.5), -d), _q.identity(), _s.set(w * 1.06, fl ? 1 : sf ? 5 : 3.2, dp * 1.06))); roofs.setColorAt(k++, _c.set(pick(hs.roof))) } walls.count = roofs.count = k; G.add(walls, roofs);
  const kinds = [...new Set(st.trees)]; for (const t of kinds) { const q = Math.round(230 * st.trees.filter(a => a === t).length / st.trees.length), m = new T.InstancedMesh(treeG[t], LIT, q); let c = 0; for (let i = 0; i < q; i++) { const x = (i % 2 ? 1 : -1) * rnd(19, 330), e = rnd(20, 124), d = i % 4 < 2 ? e : P - e, r = rnd(3, 5.4); if (landH(x, d, hill) < SEA + 3) continue; m.setMatrixAt(c++, _m.compose(_v.set(x, landH(x, d, hill) - .3, -d), _q.setFromAxisAngle(UP, i), _s.set(r, r * rnd(.9, 1.2), r))) } m.count = c; m.frustumCulled = false; G.add(m) }
  L(G);
  const yol = textPlane(8.4, 3.2, st.id === 'londra' || st.id === 'sidney' ? '#2c6aa8' : '#2f8a6a', C.beyaz, st.signs); yol.position.set(0, 11.6, -133.6); G.add(yol, (() => { const m = model([...[-6.2, 6.2].map(x => [cyl(.2, .24, 13), C.koyuAhsap, x, 6.5, 0]), [cyl(.16, .16, 12.6), C.koyuAhsap, 0, 13, 0, 0, 0, Math.PI / 2]])(); m.position.z = -134; return m })());
  st.ships = FLEET[st.id].map((k, i) => { const m = SHIP[k](), v = [8, -7, 5, -9][i], w = new T.Mesh(new T.PlaneGeometry(6, 50).rotateX(-Math.PI / 2), wakeM), D = [270, 430, 760, 590][i]; w.position.set(0, .3, k === 'tanker' ? 66 : k === 'yelken' ? 32 : 40); m.add(w); if (k === 'yelken') m.scale.setScalar(1.5); m.rotation.y = v > 0 ? -Math.PI / 2 : Math.PI / 2; m.position.set(-v * (3 + i * 5), SEA + .2, -D); G.add(m); return { m, v } });
  st.skN = skyTex(st.sky, true); st.skF = skyTex(st.sky, false);
}
// ---------- TÜNEL: bir şehirden ötekine geçiş ----------
const TR = 11.4, TH = 44;
function makeTunnel() {
  const g = new T.Group(), a = []; const lin = new T.CylinderGeometry(TR, TR, TH * 2, 28, 1, true, -Math.PI / 2 - .12, Math.PI + .24).rotateX(-Math.PI / 2); // yarım kemer
  a.push([lin, '#e9c9a0']); for (let i = -3; i <= 3; i++) a.push([new T.TorusGeometry(TR - .15, .4, 8, 28, Math.PI), i % 2 ? C.mercan : C.turkuaz, 0, 0, i * 12.4]); for (const s of [-1, 1]) { a.push([box(5, .5, TH * 2), '#d9b48f', s * 8.6, -.1, 0]); for (let i = -7; i <= 7; i++) a.push([ball(.3, 10), '#ffe6a0', s * 8.2, 6.6 - Math.abs(i % 2) * .8, i * 5.8, 0, 0, 0, 1]) }
  for (const z of [-TH, TH]) { const s = new T.Shape([[-19, -8], [19, -8], [19, 13], [13, 19], [-13, 19], [-19, 13]].map(p => new T.Vector2(...p))); const h = new T.Path(); h.absarc(0, 0, TR, 0, Math.PI, false); h.lineTo(-TR, -7); h.lineTo(TR, -7); h.closePath(); s.holes.push(h); a.push([new T.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelSize: .3, bevelThickness: .3, bevelSegments: 2, curveSegments: 24 }), '#e6cfa6', 0, 0, z - .8]); for (let i = 0; i < 13; i++) { const q = (i + .5) / 13 * Math.PI; a.push([rbox(2.4, 2.6, 2.6, .3), i % 2 ? '#d9b48f' : C.krem, Math.cos(q) * (TR + 1.2), Math.sin(q) * (TR + 1.2), z, 0, 0, q - Math.PI / 2]) } }
  for (const [x, y, z, r, c] of [[0, 27, 0, 15, '#7fbf6e'], [-15, 22, -14, 14, '#6fb065'], [15, 22, -14, 14, '#7fbf6e'], [-15, 22, 14, 14, '#7fbf6e'], [15, 22, 14, 14, '#6fb065'], [0, 34, -12, 13, '#6fb065'], [0, 34, 12, 13, '#6fb065'], [-20, 40, 0, 17, '#7fbf6e'], [20, 40, 0, 17, '#6fb065'], [0, 46, 0, 15, '#7fbf6e']]) a.push([ball(r, 18), c, x, y, z]);
  g.add(model(a, false)()); const gl = new T.Mesh(new T.CircleGeometry(TR, 32), new T.MeshBasicMaterial({ color: '#fff4d6', transparent: true, fog: false })); gl.position.z = -TH + 2; g.add(gl); g.glow = gl; scene.add(g); return g;
}
const tunA = makeTunnel(), tunB = makeTunnel(); let tunSign = null, tunFor = -1;
function boards(n) { if (tunFor === n) return; tunFor = n; if (tunSign) { tunB.remove(tunSign); tunSign.material.map.dispose() } const s = STAGES[(startStage + n + 1) % STAGES.length]; tunSign = textPlane(17, 3.6, C.mercan, C.beyaz, ['Sıradaki durak: ' + s.city, s.bridge]); tunSign.position.set(0, 15.6, TH + 1.4); tunB.add(tunSign) }

let shown = null; const HUE = new T.Color(), roadC = new T.Color(STAGES[0].road);
function mood(d, dt, snap) {
  const n = stageNo(d), st = ST(d), k = snap ? 1 : 1 - Math.exp(-dt * 3.2), p = st.pal;
  if (shown !== st || snap) { for (const s of STAGES) { s.G.visible = s === st; if (s.G.userData.far) s.G.userData.far.visible = s === st } shown = st; skN.material.map = st.skN; skF.material.map = st.skF; skN.material.needsUpdate = skF.material.needsUpdate = true }
  for (const q in p) if (typeof p[q] === 'string') cur[q].lerp(_c.set(p[q]), k); else cur[q] = lerp(cur[q], p[q], k); roadC.lerp(_c.set(st.road), k); roadM.color.copy(roadC); slabM.color.copy(roadC);
  st.G.position.z = -n * P; U.seg.value = (n * P) % 12000; tunA.position.z = -n * P; tunB.position.z = -(n + 1) * P; boards(n); tunB.glow.visible = true; tunA.glow.material.opacity = clamp(1 - (d - n * P + 38) / 14, 0, 1); tunA.glow.visible = tunA.glow.material.opacity > .01;
  scene.fog.color.copy(cur.hor).lerp(cur.far, .45); scene.fog.near = cur.fn; scene.fog.far = cur.ff; sun.color.copy(cur.key); sun.intensity = cur.kI; hemi.color.copy(cur.sky); hemi.groundColor.copy(cur.gnd); hemi.intensity = cur.hI; skF.material.color.copy(cur.far); skN.material.color.copy(cur.near); U.night.value = cur.n; U.sunD.value.set(-.34, cur.sy, -.94).normalize(); cloudM.color.copy(cur.sky).lerp(cur.hor, .3); cloudM.emissive.copy(cur.mid).multiplyScalar(.34);
  if (st.led) { HUE.setHSL(st.id === 'newyork' ? .12 : (U.t.value * .05) % 1, .8, .6); st.hangM.emissive.copy(HUE).multiplyScalar(st.led * .5); st.cableM.emissive.copy(HUE).multiplyScalar(st.led * .35) }
  WINC.winC.value.set('#5f7a8c').lerp(_c.set('#ffd98a'), clamp(cur.n * 2.2, 0, 1)); wakeM.opacity = .42 - cur.n * .2;
}
