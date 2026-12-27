// Scène du bureau en three.js : objets dessinés en code, éclairage réglé sur l’heure de Paris.
// Reprise de la maquette « Bureau 3D » (work/portfolio-concepts/bureau-3d), validée par Julien.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { getMoonPosition, getPosition } from 'suncalc';

const materials = new Map();
const geometries = new Map();

function material(options) {
  if (typeof options !== 'string') return options;
  if (!materials.has(options)) {
    materials.set(options, new THREE.MeshStandardMaterial({ color: options, roughness: .8 }));
  }
  return materials.get(options);
}

function place(parent, geometry, surface, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(geometry, material(surface));
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function box(parent, width, height, depth, surface, x = 0, y = 0, z = 0, radius = 0) {
  const key = [width, height, depth, radius].join('/');
  if (!geometries.has(key)) {
    geometries.set(key, radius
      ? new RoundedBoxGeometry(width, height, depth, 1, radius)
      : new THREE.BoxGeometry(width, height, depth));
  }
  return place(parent, geometries.get(key), surface, x, y, z);
}

function cylinder(parent, top, base, height, surface, x = 0, y = 0, z = 0) {
  return place(parent, new THREE.CylinderGeometry(top, base, height, 24), surface, x, y, z);
}

function group(parent, x, y, z, rotation = 0) {
  const object = new THREE.Group();
  object.position.set(x, y, z);
  object.rotation.y = rotation;
  parent.add(object);
  return object;
}

function rod(parent, start, end, radius, surface) {
  const origin = new THREE.Vector3(...start);
  const target = new THREE.Vector3(...end);
  const diff = target.clone().sub(origin);
  const midpoint = origin.addScaledVector(diff, .5);
  const mesh = cylinder(parent, radius, radius, diff.length(), surface, midpoint.x, midpoint.y, midpoint.z);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
  return mesh;
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  draw(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function paper(parent, w, h, texture, x, y, z, horizontal = true) {
  const surface = new THREE.MeshStandardMaterial({ map: texture, roughness: .88 });
  const mesh = place(parent, new THREE.PlaneGeometry(w, h), surface, x, y, z, false);
  if (horizontal) mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function path(context, points, fill, stroke) {
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  if (fill) {
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.stroke();
  }
}

function woodSurface() {
  let seed = 41;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const map = canvasTexture(1024, 512, (ctx, w, h) => {
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#584039');
    base.addColorStop(.33, '#795442');
    base.addColorStop(.7, '#89634a');
    base.addColorStop(1, '#735043');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let grain = 0; grain < 1550; grain++) {
      const y = random() * h;
      const x = random() * w;
      const distance = 55 + random() * 460;
      const wave = (random() - .5) * 13;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + distance * .25, y + wave, x + distance * .75, y - wave, x + distance, y + wave * .2);
      ctx.lineWidth = .3 + random() * 1.5;
      ctx.strokeStyle = grain % 3 ? 'rgba(48,24,17,.19)' : 'rgba(232,182,133,.18)';
      ctx.stroke();
    }
  });
  return new THREE.MeshStandardMaterial({ map, roughness: .88 });
}

function deskMat(parent, top) {
  const map = canvasTexture(896, 604, (ctx, w, h) => {
    ctx.fillStyle = '#343937';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = x % 2 ? '#373e3b' : '#303633';
      ctx.fillRect(x, 0, 1, h);
    }
    ctx.strokeStyle = '#73756c';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.roundRect(11, 11, w - 22, h - 22, 18);
    ctx.stroke();
  });
  const edge = box(parent, 4.05, .026, 3.24, '#252b29', 1.70, top + .011, .23, .074);
  edge.castShadow = false;
  paper(parent, 3.99, 3.18, map, 1.70, top + .025, .23);
}

function envelope(parent, top) {
  const item = group(parent, -2.98, top + .013, 1.19, .23);
  item.scale.set(.61, .35, .47);
  box(item, 1.9, .06, 1.28, '#eee2c6', 0, 0, 0, .027);
  const texture = canvasTexture(512, 255, (ctx, w, h) => {
    ctx.fillStyle = '#f5edd9';
    ctx.fillRect(0, 0, w, h);
    path(ctx, [[0, 7], [w / 2, h * .71], [w, 7]], '#e6dbc1', '#c4b897');
    ctx.lineWidth = 2;
    path(ctx, [[0, h - 2], [w * .36, h * .47]], null, '#c4b897');
    path(ctx, [[w, h - 2], [w * .68, h * .43]], null, '#c4b897');
    ctx.beginPath();
    ctx.arc(w / 2, h * .66, 29, 0, 2 * Math.PI);
    ctx.fillStyle = '#aa4736';
    ctx.fill();
    ctx.fillStyle = '#7b362c';
    ctx.font = '650 47px Georgia';
    ctx.fillText('Tima', 33, h - 30);
  });
  paper(item, 1.86, 1.25, texture, 0, .031, 0);
  return item;
}

function manga(parent) {
  const item = group(parent, -.98, .49, .07, -.15);
  item.rotation.x = 1.48;
  item.scale.setScalar(.47);
  box(item, 1.52, .16, 1.86, '#ebe1c9', 0, 0, 0, .027);
  box(item, .076, .16, 1.86, '#5d4b48', -.727, 0, 0, .02);
  for (const y of [-.04, -.008, .029, .054]) {
    box(item, 1.44, .005, .006, '#c8bca9', .03, y, .931);
  }
  const cover = canvasTexture(384, 480, (ctx, w, h) => {
    ctx.fillStyle = '#ebdfc9';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#444a5c';
    ctx.fillRect(19, 95, 346, 330);
    ctx.fillStyle = '#d87361';
    ctx.beginPath();
    ctx.arc(228, 198, 71, 0, Math.PI * 2);
    ctx.fill();
    path(ctx, [[19, 337], [147, 205], [230, 315], [294, 250], [365, 346], [365, 426], [19, 426]], '#6d7f72');
    path(ctx, [[19, 386], [94, 324], [154, 370], [257, 303], [365, 363], [365, 426], [19, 426]], '#383a4b');
    ctx.font = '700 63px Georgia';
    ctx.fillStyle = '#283b36';
    ctx.fillText('Manga', 26, 73);
    ctx.font = '19px sans-serif';
    ctx.fillText('ManGuessr  /  trad-manga', 33, 459);
  });
  paper(item, 1.52, 1.86, cover, 0, .081, 0);
  return item;
}

function piano(parent, top) {
  const item = group(parent, -1.78, top + .088, -.46, .10);
  item.scale.set(.69, .74, .73);
  box(item, 3.65, .225, 1.22, '#303735', 0, 0, 0, .09);
  box(item, 3.49, .049, .32, '#3e4742', 0, .118, -.416, .022);
  const count = 15;
  for (let index = 0; index < count; index++) {
    const x = (index - (count - 1) / 2) * .221;
    box(item, .211, .071, .78, '#f2eee0', x, .111, .133, .009);
    if (index < count - 1 && [0, 1, 3, 4, 5].includes(index % 7)) {
      box(item, .126, .092, .49, '#272c2a', x + .11, .16, -.01, .012);
    }
  }
  for (let index = 0; index < 5; index++) {
    box(item, .12, .016, .052, index === 0 ? '#d88f5c' : '#7b887e', -1.51 + index * .19, .145, -.44, .007);
  }
  for (const x of [-.40, -.23, -.06, .11]) {
    cylinder(item, .049, .053, .061, '#282f30', x, .147, -.44);
    box(item, .008, .004, .030, '#aab8a7', x, .18, -.455, .002);
  }
  const brand = canvasTexture(360, 60, (ctx) => {
    ctx.fillStyle = '#3e4742';
    ctx.fillRect(0, 0, 360, 60);
    ctx.font = '650 38px sans-serif';
    ctx.fillStyle = '#dbe5d6';
    ctx.fillText('PianoLearn', 7, 45);
  });
  paper(item, 1.25, .20, brand, .95, .144, -.42);
  return item;
}

function mechanicalKeyboard(parent) {
  const keyboard = group(parent, -.03, .023, .87, -.055);
  keyboard.scale.set(.80, .84, .83);
  box(keyboard, 2.17, .089, .80, '#232933', 0, .051, 0, .04);
  box(keyboard, 2.12, .018, .752, '#151c25', 0, .099, 0, .017);
  const aura = new THREE.MeshBasicMaterial({ color: '#7fa3e2', toneMapped: false });
  box(keyboard, 2.08, .016, .016, aura, 0, .048, .395, .005);
  const rows = [
    [['Esc', 1], ...'1234567890'.split('').map((key) => [key, 1]), ['-',1], ['+',1], ['⌫',2]],
    [['Tab',1.45], ...'AZERTYUIOP'.split('').map((key) => [key,1]), ['^',1], ['$',1], ['↵',1.55]],
    [['Maj',1.65], ...'QSDFGHJKLM'.split('').map((key) => [key,1]), ['ù',1], ['↵',2.35]],
    [['⇧',1.95], ...'WXCVBN'.split('').map((key) => [key,1]), [',',1], [';',1], [':',1], ['!',1], ['⇧',1.05], ['↑',1], ['↓',1]],
    [['Ctrl',1.4], ['◆',1.2], ['Alt',1.25], ['',6.4], ['Alt',1.2], ['Fn',1.05], ['←',1], ['→',1]],
  ];
  const width = 2.07;
  const depth = .726;
  const marks = [];
  for (const [row, keys] of rows.entries()) {
    const total = keys.reduce((sum, [, size]) => sum + size, 0);
    let left = -width / 2;
    for (const [index, [label, size]] of keys.entries()) {
      const span = size / total * width;
      const x = left + span / 2;
      const z = (row - 2) * .142;
      const color = row === 0 && index === 0 ? '#b495b5'
        : index === 0 || index === keys.length - 1 ? '#70869d' : '#c7cfcd';
      box(keyboard, span - .016, .041, .120, color, x, .128, z, .01);
      if (label) marks.push({ x, z, label });
      left += span;
    }
  }
  const legends = canvasTexture(980, 344, (ctx, w, h) => {
    ctx.fillStyle = '#283940';
    ctx.font = '650 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const { x, z, label } of marks) {
      ctx.fillText(label, (x / width + .5) * w, (z / depth + .5) * h);
    }
  });
  const surface = new THREE.MeshStandardMaterial({ map: legends, transparent: true, depthWrite: false });
  place(keyboard, new THREE.PlaneGeometry(width, depth), surface, 0, .150, 0, false).rotation.x = -Math.PI / 2;
}

function gamingMouse(parent, x, z) {
  const mouse = group(parent, x, .047, z, -.16);
  box(mouse, .295, .043, .535, '#1d2630', 0, 0, 0, .047);
  const shell = place(mouse, new THREE.SphereGeometry(1, 24, 13, 0, Math.PI * 2, 0, Math.PI / 2),
    '#677687', 0, .017, 0);
  shell.scale.set(.153, .104, .270);
  const wheel = cylinder(mouse, .041, .041, .044, '#242d36', 0, .099, -.105);
  wheel.rotation.z = Math.PI / 2;
  box(mouse, .013, .017, .080, '#272d37', 0, .098, -.192, .003);
  for (const sideZ of [-.111, -.034]) box(mouse, .024, .031, .057, '#28323d', -.143, .05, sideZ, .007);
  const glow = new THREE.MeshBasicMaterial({ color: '#9eadeb', toneMapped: false });
  box(mouse, .026, .012, .195, glow, .13, .021, .055, .006);
}

function computer(parent, top) {
  const item = group(parent, 1.64, top, -.76, -.105);
  const alloy = new THREE.MeshStandardMaterial({ color: '#66726d', metalness: .42, roughness: .45 });
  const shell = new THREE.MeshStandardMaterial({ color: '#252d30', metalness: .25, roughness: .42 });
  box(item, 1.46, .062, .61, alloy, 0, .04, -.32, .035);
  box(item, .17, .63, .21, shell, 0, .368, -.35, .025);
  box(item, .31, .20, .10, alloy, 0, .68, -.28, .02);
  const monitor = group(item, 0, 1.27, -.269);
  monitor.rotation.x = -.105;
  box(monitor, 3.06, 1.74, .112, alloy, 0, 0, 0, .036);
  box(monitor, 3.015, 1.695, .021, '#141d21', 0, 0, .066, .02);
  const graphics = canvasTexture(816, 459, (ctx, w, h) => {
    ctx.fillStyle = '#192629';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#253539';
    ctx.fillRect(0, 0, w, 37);
    ctx.fillRect(0, 37, 135, h - 37);
    ctx.font = '600 14px sans-serif';
    ctx.fillStyle = '#c6d6d3';
    ctx.fillText('Atelier', 16, 23);
    ctx.fillText('Mes idées', 16, 90);
    ctx.fillStyle = '#9eb6b5';
    ctx.fillText('Recherche', 16, 119);
    ctx.fillText('Réalisations', 16, 148);
    ctx.fillText('Archives', 16, 177);
    ctx.fillStyle = '#e8ede7';
    ctx.font = '650 39px sans-serif';
    ctx.fillText('L’Atelier', 163, 97);
    ctx.fillStyle = '#9eb6b5';
    ctx.font = '16px sans-serif';
    ctx.fillText('De l’idée à l’aperçu', 165, 126);
    const columns = [
      ['Idée', 'Proposition reçue', '#9caaa8'],
      ['Plan', 'À valider', '#e4b782'],
      ['Aperçu', 'Prêt à tester', '#a8d1b3'],
    ];
    for (const [index, [title, state, tone]] of columns.entries()) {
      const x = 166 + index * 211;
      ctx.strokeStyle = tone;
      ctx.lineWidth = 2;
      path(ctx, [[x, 166], [x + 176, 166]], null, tone);
      ctx.fillStyle = '#c6d6d3';
      ctx.font = '650 17px sans-serif';
      ctx.fillText(title, x, 193);
      ctx.fillStyle = '#25383a';
      ctx.beginPath();
      ctx.roundRect(x, 210, 176, 89, 5);
      ctx.fill();
      ctx.fillStyle = tone;
      ctx.fillRect(x + 11, 225, 7, 7);
      ctx.font = '14px sans-serif';
      ctx.fillText(state, x + 24, 232);
      ctx.fillStyle = '#486064';
      ctx.fillRect(x + 11, 250, 133, 3);
      ctx.fillRect(x + 11, 261, 79, 3);
    }
    ctx.fillStyle = '#253539';
    ctx.fillRect(162, 346, 603, 65);
    ctx.fillStyle = '#b7cbc4';
    ctx.font = '650 16px sans-serif';
    ctx.fillText('Journal de suivi', 178, 373);
    ctx.font = '14px sans-serif';
    ctx.fillText('Le plan et la mise en ligne passent par une validation.', 178, 394);
  });
  place(monitor, new THREE.PlaneGeometry(2.98, 1.665),
    new THREE.MeshBasicMaterial({ map: graphics, toneMapped: false }), 0, .008, .079, false).receiveShadow = false;
  box(monitor, .026, .016, .009, '#88b9a2', 1.42, -.842, .080, .004);
  box(monitor, 1.42, .044, .103, shell, -.035, .878, -.018, .016);
  const lightBar = new THREE.MeshStandardMaterial({ color: '#d8d1b8', emissive: '#ebc188', emissiveIntensity: .37 });
  box(monitor, 1.32, .01, .047, lightBar, -.035, .867, .037, .004);
  mechanicalKeyboard(item);
  gamingMouse(item, 1.115, .91);
  const support = group(item, 2.25, .027, .23, -.13);
  box(support, .50, .22, .39, shell, 0, .11, 0, .039);
  box(support, .448, .009, .324, alloy, 0, .223, 0, .016);
  for (let index = 0; index < 7; index++) box(support, .020, .071, .008, '#181f23', -.13 + index * .044, .115, .197, .002);
  box(support, .023, .014, .009, '#88b9a2', .179, .070, .196, .003);
  const taskLight = new THREE.SpotLight('#dce5d2', 6.5, 3.4, .69, .88, 2);
  taskLight.position.set(0, 2.025, -.07);
  taskLight.target.position.set(.13, .065, .89);
  item.add(taskLight, taskLight.target);

  const second = group(parent, 3.73, top, -1.08, -.38);
  box(second, .77, .05, .57, alloy, 0, .034, -.13, .029);
  box(second, .13, .75, .17, shell, 0, .42, -.14, .02);
  const portrait = group(second, 0, 1.30, -.10);
  portrait.rotation.x = -.084;
  box(portrait, 1.04, 1.75, .105, alloy, 0, 0, 0, .035);
  box(portrait, 1.001, 1.70, .028, '#131b24', 0, 0, .061, .025);
  const status = canvasTexture(400, 680, (ctx, w, h) => {
    ctx.fillStyle = '#1c2736';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#566c96';
    ctx.fillRect(26, 46, 47, 4);
    ctx.fillStyle = '#edf2f8';
    ctx.font = '650 42px sans-serif';
    ctx.fillText('Dashboard', 27, 105);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#b3c2d5';
    ctx.fillText('Pi 5  /  Inspiron', 28, 145);
    ctx.font = '650 18px sans-serif';
    ctx.fillText('Température', 29, 202);
    const points = Array.from({ length: 38 }, (_, index) => [30 + index * 9.2, 296 + 16 * Math.sin(index * .62) + 32 * Math.cos(index * .21)]);
    ctx.lineWidth = 3.2;
    path(ctx, points, null, '#da8ec3');
    for (const [i, label, portion] of [[0,'CPU',.24],[1,'Mémoire',.44],[2,'SSD',.32]]) {
      const y = 410 + i * 59;
      ctx.fillStyle = '#bdcddd';
      ctx.font = '17px sans-serif';
      ctx.fillText(label, 29, y);
      ctx.fillStyle = '#39465b';
      ctx.fillRect(29, y + 13, 337, 5);
      ctx.fillStyle = '#85a7e4';
      ctx.fillRect(29, y + 13, 337 * portion, 5);
    }
    ctx.fillStyle = '#8fa0b4';
    ctx.fillText('Données de démonstration', 29, 636);
  });
  place(portrait, new THREE.PlaneGeometry(.958, 1.645),
    new THREE.MeshBasicMaterial({ map: status, toneMapped: false }), 0, .008, .077, false).receiveShadow = false;
  return { item, second, taskLight };
}

function plant(parent, x, top, z) {
  const item = group(parent, x, top, z);
  cylinder(item, .34, .24, .49, '#b9765e', 0, .26);
  cylinder(item, .345, .345, .075, '#c4896e', 0, .49);
  cylinder(item, .311, .311, .01, '#5e4936', 0, .529);
  const leaves = [
    [-.34,.83,.01], [.30,.96,.08], [.09,1.3,-.08], [-.21,1.18,-.21],
    [.33,.80,-.23], [-.14,.91,.30], [.18,1.09,.21], [-.06,1.42,.09],
  ];
  for (const [index, [dx, dy, dz]] of leaves.entries()) {
    rod(item, [0,.5,0], [dx,dy,dz], .018, '#5e7151');
    const leaf = place(item, new THREE.SphereGeometry(1, 12, 8), index % 2 ? '#82936a' : '#657e57', dx, dy, dz);
    leaf.scale.set(.20, .068, .33);
    leaf.rotation.set(index * .52, index * .68, -.3);
  }
}

function lamp(parent, x, top, z) {
  const item = group(parent, x, top, z, -.29);
  const dark = '#313737';
  cylinder(item, .27, .30, .052, dark, 0, .029);
  rod(item, [0,.05,0], [0,1.27,0], .033, dark);
  rod(item, [0,1.27,0], [.28,1.58,.30], .033, '#847157');
  place(item, new THREE.SphereGeometry(.045, 12, 8), '#b19971', 0, 1.27, 0);
  const shade = group(item, .33, 1.58, .36, -.22);
  shade.rotation.z = -.095;
  box(shade, 1.05, .09, .31, dark, 0, 0, 0, .043);
  const glow = new THREE.MeshStandardMaterial({ color: '#f4dfb1', emissive: '#e9b977', emissiveIntensity: .31 });
  box(shade, .96, .014, .22, glow, 0, -.048, 0, .006);
  const pool = new THREE.SpotLight('#ffda9d', 30, 7, .64, .79, 2);
  pool.position.set(.33, 1.49, .36);
  pool.target.position.set(.06, .016, 1.42);
  pool.castShadow = true;
  pool.shadow.mapSize.set(1024, 1024);
  pool.shadow.camera.near = .16;
  pool.shadow.camera.far = 7;
  pool.shadow.normalBias = .018;
  pool.shadow.bias = -.00012;
  pool.shadow.radius = 3;
  item.add(pool, pool.target);
  return { pool, glow };
}

function mug(parent, x, top, z) {
  const item = group(parent, x, top, z, -.45);
  cylinder(item, .285, .285, .036, '#648177', 0, .018);
  cylinder(item, .225, .185, .36, '#d88963', 0, .21);
  const ring = place(item, new THREE.TorusGeometry(.191, .023, 8, 24), '#e59a74', 0, .395, 0);
  ring.rotation.x = Math.PI / 2;
  cylinder(item, .174, .174, .013, '#633e31', 0, .371);
  place(item, new THREE.TorusGeometry(.124, .038, 8, 16), '#cb805d', .206, .223, 0);
}

function notebook(parent, x, top, z) {
  const item = group(parent, x, top, z, -.27);
  const sketch = canvasTexture(256, 180, (ctx, w, h) => {
    ctx.fillStyle = '#84967e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2ecdc';
    ctx.font = '650 30px sans-serif';
    ctx.fillText('JL', 22, 48);
    ctx.fillStyle = '#c9d2c2';
    ctx.fillRect(22, 70, 150, 8);
    ctx.fillRect(22, 90, 112, 8);
  });
  item.scale.setScalar(.75);
  box(item, 1.04, .095, .74, '#b4b8a4', 0, .05, 0, .018);
  box(item, 1.01, .05, .72, '#e5ddc8', .019, .05, .004, .011);
  box(item, 1.04, .023, .739, '#84967e', 0, .103, 0, .01);
  box(item, .035, .006, .72, '#d4c2a9', .31, .119, 0);
  paper(item, 1.0, .70, sketch, 0, .116, 0);
  rod(item, [-.45,.17,.22], [.41,.17,.035], .023, '#ac664b');
  return item;
}

// JobRadar : un téléphone posé sur le tapis, écran allumé sur les offres du jour.
function phone(parent, x, top, z) {
  const item = group(parent, x, top, z, .38);
  box(item, .42, .045, .86, '#22292b', 0, .025, 0, .05);
  const screen = canvasTexture(240, 480, (ctx, w, h) => {
    ctx.fillStyle = '#132024';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2f8f6a';
    ctx.lineWidth = 3;
    for (const r of [36, 66, 96]) {
      ctx.beginPath();
      ctx.arc(w / 2, 150, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#7fe0b0';
    for (const [dx, dy] of [[30, -40], [-52, 22], [64, 46]]) {
      ctx.beginPath();
      ctx.arc(w / 2 + dx, 150 + dy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8f1ec';
    ctx.font = '650 30px sans-serif';
    ctx.fillText('JobRadar', 30, 300);
    for (let index = 0; index < 3; index++) {
      ctx.fillStyle = '#21343a';
      ctx.fillRect(26, 326 + index * 46, w - 52, 34);
      ctx.fillStyle = '#2f8f6a';
      ctx.fillRect(26, 326 + index * 46, 8, 34);
    }
  });
  const glass = new THREE.MeshBasicMaterial({ map: screen, toneMapped: false });
  const display = place(item, new THREE.PlaneGeometry(.37, .79), glass, 0, .049, 0, false);
  display.rotation.x = -Math.PI / 2;
  return item;
}

function miniBoard(parent, x, top, z) {
  const board = group(parent, x, top, z, -.26);
  board.scale.setScalar(.52);
  box(board, .89, .038, .56, '#356458', 0, .029, 0, .016);
  box(board, .23, .047, .22, '#242c30', -.08, .069, -.02, .012);
  box(board, .37, .068, .14, '#929b9b', .17, .082, .19, .013);
  box(board, .15, .12, .28, '#a2a9a7', .36, .098, -.038, .012);
  box(board, .012, .075, .19, '#303e40', .436, .102, -.038, .004);
  for (let index = 0; index < 12; index++) {
    box(board, .017, .024, .031, '#c69b58', -.355 + index * .054, .061, -.20, .003);
  }
  for (const [x, z] of [[-.36, -.20], [-.36, .21], [.36, -.20], [.36, .21]]) {
    cylinder(board, .026, .026, .011, '#c7bca2', x, .054, z);
  }
  const led = new THREE.MeshBasicMaterial({ color: '#b5db9f', toneMapped: false });
  box(board, .024, .014, .021, led, -.35, .065, .12, .004);
  return board;
}

function speakers(parent, x, top, z) {
  const item = group(parent, x, top, z, -.18);
  box(item, .37, .59, .38, '#33393b', 0, .3, 0, .04);
  const driver = cylinder(item, .112, .112, .038, '#212a2b', 0, .245, .196);
  driver.rotation.x = Math.PI / 2;
  const tweeter = cylinder(item, .046, .046, .022, '#909a96', 0, .438, .199);
  tweeter.rotation.x = Math.PI / 2;
}

// Dokkan Boss : une figurine de combattant, dessinée pour ce bureau (aucun personnage du jeu).
function figurine(parent) {
  const item = group(parent, .95, .054, .07, -.32);
  const gi = '#3f7f86';
  const trousers = '#35505f';
  const skin = '#d9a883';
  const hair = '#2a2b33';
  const accent = '#c8583a';
  const joint = (x, y, z, radius, surface) =>
    place(item, new THREE.SphereGeometry(radius, 14, 10), surface, x, y, z);
  cylinder(item, .235, .25, .05, '#2b3335', 0, .025);
  cylinder(item, .215, .215, .012, '#5a6866', 0, .054);
  for (const side of [-1, 1]) {
    rod(item, [side * .055,.40,0], [side * .135,.25,.045], .062, trousers);
    joint(side * .135, .25, .045, .063, trousers);
    rod(item, [side * .135,.25,.045], [side * .15,.105,0], .056, trousers);
    box(item, .085, .06, .15, accent, side * .155, .09, .03, .02);
  }
  joint(0, .40, 0, .095, trousers);
  const torso = cylinder(item, .125, .085, .25, gi, 0, .54);
  torso.scale.z = .72;
  const belt = cylinder(item, .096, .096, .042, '#e6dcc4', 0, .432);
  belt.scale.z = .82;
  rod(item, [.03,.42,.08], [.06,.31,.115], .013, '#e6dcc4');
  rod(item, [-.05,.655,.082], [.012,.55,.09], .012, '#e6dcc4');
  rod(item, [.05,.655,.082], [-.012,.55,.09], .012, '#e6dcc4');
  // Un poing levé, l’autre ramené à la hanche.
  joint(.135, .635, 0, .058, gi);
  rod(item, [.135,.635,0], [.225,.70,.05], .042, skin);
  joint(.225, .70, .05, .043, skin);
  rod(item, [.225,.70,.05], [.215,.88,.06], .038, skin);
  rod(item, [.219,.80,.055], [.216,.86,.06], .045, accent);
  joint(.214, .915, .062, .055, skin);
  joint(-.135, .635, 0, .058, gi);
  rod(item, [-.135,.635,0], [-.225,.53,-.01], .042, skin);
  joint(-.225, .53, -.01, .043, skin);
  rod(item, [-.225,.53,-.01], [-.145,.475,.11], .038, skin);
  joint(-.135, .47, .125, .053, skin);
  rod(item, [0,.65,0], [0,.72,0], .042, skin);
  const head = joint(0, .785, .012, .096, skin);
  head.scale.set(.92, 1.06, .95);
  const cap = joint(0, .815, -.018, .1, hair);
  cap.scale.set(1, .93, .95);
  for (const [x, y, z, tilt, lean] of [
    [-.085,.86,0,.95,0], [-.035,.905,0,.35,.1], [.03,.91,0,-.25,.1], [.08,.87,0,-.85,0],
    [-.045,.87,-.07,.45,-.8], [.045,.87,-.07,-.45,-.8], [0,.83,-.1,0,-1.4],
  ]) {
    const lock = place(item, new THREE.ConeGeometry(.045, .13, 8), hair, x, y, z);
    lock.rotation.set(lean, 0, tilt);
  }
  const band = place(item, new THREE.TorusGeometry(.094, .013, 8, 24), accent, 0, .815, .005);
  band.rotation.x = Math.PI / 2 + .12;
  for (const x of [-.034, .034]) box(item, .017, .026, .012, hair, x, .785, .1, .004);
  rod(item, [-.03,.81,-.09], [-.15,.74,-.13], .012, accent);
  rod(item, [-.02,.81,-.09], [-.13,.68,-.13], .012, accent);
  return item;
}

function roomShelf(scene, z) {
  const shelf = group(scene, 2.40, 3.91, z + .26);
  box(shelf, 3.85, .105, .57, '#65483d', 0, 0, 0, .027);
  for (const x of [-1.34, 1.34]) box(shelf, .12, .27, .15, '#313839', x, -.16, -.13, .013);
  const books = [
    [-.29,.91,.16,'#697f7f','Java'],
    [-.08,1.04,.20,'#a37e65','React'],
    [.16,.81,.21,'#c7b196','MIDI'],
    [.40,.96,.17,'#5d655b','Linux'],
  ];
  for (const [x, height, width, color, title] of books) {
    box(shelf, width, height, .34, color, x, height/2 + .056, .035, .015);
    box(shelf, width * .81, .012, .31, '#d6cbb6', x, height + .055, .043, .004);
    const cover = canvasTexture(64, 230, (ctx, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w * .68, h * .22);
      ctx.rotate(Math.PI / 2);
      ctx.font = '650 22px sans-serif';
      ctx.fillStyle = '#ede4cf';
      ctx.fillText(title, 0, 0);
      ctx.restore();
      ctx.fillStyle = '#e7ddc36e';
      ctx.fillRect(w * .16, h * .83, w * .68, 3);
    });
    paper(shelf, width * .9, height * .96, cover, x, height/2 + .056, .208, false);
  }
  const vase = group(shelf, 1.56, .054, .05);
  cylinder(vase, .12, .155, .32, '#ad917b', 0, .16);
  cylinder(vase, .119, .105, .015, '#5b5048', 0, .323);
  for (const [x, y] of [[-.12,.62],[.06,.77],[.18,.54]]) {
    rod(vase, [0,.29,0], [x,y,0], .012, '#77765b');
    const leaf = place(vase, new THREE.SphereGeometry(1, 10, 7), '#78816f', x,y,0);
    leaf.scale.set(.047, .122, .036);
    leaf.rotation.z = -x * 2;
  }
  const led = new THREE.MeshStandardMaterial({ color: '#b7c9b4', emissive: '#79b5a2', emissiveIntensity: .31 });
  box(shelf, 2.65, .025, .049, led, .12, -.052, -.13, .006);
  const bounce = new THREE.PointLight('#9ccfc3', 3.2, 4.2, 2);
  bounce.position.set(.15, -.20, .04);
  shelf.add(bounce);
  const wash = canvasTexture(384, 120, (ctx, w, h) => {
    ctx.save();
    ctx.scale(w / h, 1);
    const glow = ctx.createRadialGradient(h / 2, h / 2, 1, h / 2, h / 2, h / 2);
    glow.addColorStop(0, '#9ccfc38c');
    glow.addColorStop(.42, '#9ccfc33e');
    glow.addColorStop(1, '#9ccfc300');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, h, h);
    ctx.restore();
  });
  const cast = new THREE.MeshBasicMaterial({ map: wash, transparent: true, depthWrite: false, toneMapped: false });
  place(shelf, new THREE.PlaneGeometry(3.43, 1.07), cast, .12, -.46, -.143, false).receiveShadow = false;
  return { mangaVolume: manga(shelf), figurine: figurine(shelf), led, bounce, cast };
}

function createRoom(scene, floorY) {
  const x = -2.45;
  const y = 4.1;
  const z = -4.1;
  const width = 5.7;
  const height = 2.82;
  const left = x - width / 2;
  const right = x + width / 2;
  const base = y - height / 2;
  const lintel = y + height / 2;
  const wall = '#bfc5bf';
  const trim = '#414d4c';
  const plaster = new THREE.Shape([
    new THREE.Vector2(-21, floorY), new THREE.Vector2(21, floorY),
    new THREE.Vector2(21, 28), new THREE.Vector2(-21, 28),
  ]);
  plaster.holes.push(new THREE.Path([
    new THREE.Vector2(left, base), new THREE.Vector2(left, lintel),
    new THREE.Vector2(right, lintel), new THREE.Vector2(right, base),
  ]));
  const plasterFinish = new THREE.MeshStandardMaterial({ color: wall, roughness: .93, shadowSide: THREE.DoubleSide });
  place(scene, new THREE.ShapeGeometry(plaster), plasterFinish, 0, 0, z + .105);
  box(scene, 36, .14, .12, '#6d7571', 0, floorY + .075, z + .14, .012);
  for (const edge of [base, lintel]) box(scene, width + .21, .16, .26, trim, x, edge, z + .015, .019);
  for (const edge of [left, x, right]) box(scene, .13, height + .07, .24, trim, edge, y, z + .015, .019);
  box(scene, width + .31, .092, .49, '#6a7470', x, base - .082, z + .16, .025);

  const print = (position, shape, ink) => {
    const frame = group(scene, position, 5.21, z + .17);
    box(frame, 1.06, 1.42, .105, '#384342', 0, 0, 0, .03);
    box(frame, .95, 1.31, .014, '#e1d9c3', 0, 0, .061);
    const artwork = canvasTexture(220, 290, (ctx, w, h) => {
      ctx.fillStyle = '#e0d9c5';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = ink;
      ctx.beginPath();
      if (shape === 'signal') {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        for (let index = 0; index < 8; index++) {
          ctx.beginPath();
          for (let x = 25; x < w - 24; x += 2) {
            const y = 124 + index * 6 + Math.sin(x / 23 + index * .43) * (22 - index * 1.4);
            if (x === 25) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        ctx.ellipse(110, 142, 41, 79, Math.PI / 5, 0, 2 * Math.PI);
        ctx.fill();
      }
    });
    paper(frame, .9, 1.24, artwork, 0, 0, .069, false);
  };
  print(2.43, 'signal', '#526460');
  print(3.59, 'oval', '#a9715b');
  for (let index = 0; index < 13; index++) {
    box(scene, .091, 6.15, .074, index % 4 ? '#735647' : '#7b5c4d',
      4.85 + index * .137, floorY + 3.17, z + .16, .009);
  }
  const shelfLight = roomShelf(scene, z);

  const skyTexture = canvasTexture(960, 540, () => {});
  const outside = new THREE.MeshBasicMaterial({ map: skyTexture, toneMapped: false, fog: false });
  place(scene, new THREE.PlaneGeometry(10.3, 6), outside, x - .12, y, z - 1.05, false).receiveShadow = false;
  return { skyTexture, shelfLight };
}

const paris = { lat: 48.8566, longitude: 2.3522 };
const parisTime = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });

function drawCity(ctx, w, h, daylight, mix) {
  const tiers = [
    { buildings: 29, base: .797, roof: .53, variation: .12, front: ['#303d57', '#a8b7b2'], side: ['#293650', '#93a4a1'] },
    { buildings: 19, base: .914, roof: .58, variation: .145, front: ['#24324c', '#839693'], side: ['#1e2b43', '#6a8180'] },
    { buildings: 10, base: 1.07, roof: .66, variation: .154, front: ['#192832', '#7b8b83'], side: ['#14232d', '#636f73'] },
  ];
  for (const [layer, tier] of tiers.entries()) {
    const unit = w / tier.buildings;
    for (let index = 0; index <= tier.buildings; index++) {
      const noise = ((index * 37 + index * index * 19 + layer * 29) % 97) / 97;
      const width = unit * (.61 + .34 * noise);
      const position = index * unit - unit * (.28 + layer * .12);
      const height = h * (tier.roof + (noise - .37) * tier.variation);
      const base = h * tier.base;
      const step = layer + 1;
      const side = unit * (.14 + noise * .09);
      const roof = index % 4 === 1 ? 2 : 5 + noise * 12 * step;
      const frontColor = mix(...tier.front);
      const sideColor = mix(...tier.side);
      ctx.fillStyle = frontColor;
      ctx.fillRect(position, height, width, base - height);
      path(ctx, [[position + width, height],[position + width + side, height - side * .31],
        [position + width + side, base],[position + width, base]], sideColor);
      path(ctx, [[position - 1,height],[position + width * .29,height-roof],[position + width*.76,height-roof],
        [position + width + side,height-side*.31],[position + width,height]], sideColor);
      if (layer > 0 && index % 3 !== 2) {
        ctx.fillStyle = sideColor;
        ctx.fillRect(position + width * .31, height - roof - 5 * step, 2.8 * step, 6 * step);
      }
      const count = layer === 0 ? 3 : layer === 1 ? 4 : 5;
      const rowHeight = 7 + step * 3.2;
      for (let row = 0; height + (row + 1) * rowHeight < base; row++) {
        const windowY = height + 5.1 + (row + .18) * rowHeight;
        for (let column = 0; column < count; column++) {
          const code = (index * 29 + row * 17 + column * 41 + layer * 11) % 31;
          if (code % 9 === 0) continue;
          const windowX = position + (column + .65) * width / count;
          const active = code % 5 <= 1;
          ctx.fillStyle = active ? mix(code % 3 ? '#dcb67c' : '#9eb6ba', '#566c6d', daylight)
            : mix('#101f3c', '#647779');
          ctx.fillRect(windowX, windowY, unit * .066 + step * .7, 2 + step * .8);
        }
        if (layer >= 1 && row % 2 === 1) {
          ctx.fillStyle = sideColor;
          ctx.fillRect(position, windowY + step * 1.95 + 3.2, width, 1);
        }
      }
    }
  }
}

function setSky(texture, date, altitude, daylight, twilight) {
  const ctx = texture.image.getContext('2d');
  const { width: w, height: h } = texture.image;
  const mix = (night, day, ratio = daylight) => new THREE.Color(night).lerp(new THREE.Color(day), ratio).getStyle();
  const top = mix('#13203e', '#81a8c0');
  const mid = mix('#263753', '#acc6cf');
  const horizon = mix(mix('#33435c', '#ecc296', twilight * .8), '#e0ddbd', daylight * (1 - twilight * .6));
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, top);
  gradient.addColorStop(.58, mid);
  gradient.addColorStop(1, horizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  if (daylight < .55) {
    ctx.fillStyle = 'rgba(230,235,220,' + (.66 * (1 - daylight / .55)) + ')';
    for (let index = 0; index < 49; index++) {
      const x = (index * 191.19 + 27) % w;
      const y = (index * index * 17.34 + 91) % (h * .76);
      ctx.fillRect(x, y, index % 8 ? 1.5 : 2.7, index % 8 ? 1.5 : 2.7);
    }
    const moon = getMoonPosition(date, paris.lat, paris.longitude).altitude;
    if (moon > 0) {
      ctx.fillStyle = mix('#efecce', '#a8bbcd');
      ctx.beginPath();
      ctx.arc(w * .59, h * (.55 - Math.min(.38, moon * .43)), 15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (altitude > -.9 && daylight > .1) {
    const hour = Number(parisTime.formatToParts(date).find(({ type }) => type === 'hour').value);
    const x = w * ((hour - 6) / 18 + .16);
    const y = h * (.73 - Math.min(.58, altitude / 105));
    const sun = ctx.createRadialGradient(x, y, 4, x, y, 54);
    sun.addColorStop(0, '#fff3cd');
    sun.addColorStop(.31, '#fff3cd');
    sun.addColorStop(.32, '#f5dc9c55');
    sun.addColorStop(1, '#fff3cd00');
    ctx.fillStyle = sun;
    ctx.fillRect(x - 54, y - 54, 108, 108);
  }
  drawCity(ctx, w, h, daylight, mix);
  texture.needsUpdate = true;
}

export function createDesk(scene) {
  scene.background = new THREE.Color('#bfc5bf');
  const floorY = -1.91;
  const { skyTexture, shelfLight } = createRoom(scene, floorY);
  const ambient = new THREE.HemisphereLight('#fff5e3', '#879395', 1.42);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight('#fff1d2', 2.9);
  sun.target.position.set(-1.07, 1.68, .68);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.near = .5;
  sun.shadow.camera.far = 31;
  sun.shadow.normalBias = .019;
  sun.shadow.bias = -.00014;
  sun.shadow.radius = 2.7;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#d1dcda', .57);
  fill.position.set(4.5, 5, 7);
  scene.add(fill);
  place(scene, new THREE.PlaneGeometry(155, 155), '#90918b', 0, floorY, 0, false).rotation.x = -Math.PI / 2;
  box(scene, 10.15, .085, 6.05, '#626c69', 0, floorY + .043, .18, .04);
  box(scene, 10.02, .024, 5.93, '#757d77', 0, floorY + .091, .18, .02);
  for (const x of [-4.62,-4.40,4.40,4.62]) {
    box(scene, .018, .003, 5.74, '#93978a', x, floorY + .107, .18);
  }
  const furniture = group(scene, 0, 0, 0);
  const top = 1.79;
  box(furniture, 9.18, .24, 4.65, '#563c34', 0, top-.115, 0, .072);
  box(furniture, 9.17, .053, 4.64, woodSurface(), 0, top-.024, 0, .025);

  const feetY = floorY + .14;
  const legTop = top - .15;
  for (const x of [-3.88,3.88]) {
    box(furniture, .215, legTop - feetY, .29, '#343a3a', x, (legTop + feetY) / 2, -.22, .022);
    box(furniture, .27,.084,3.25,'#363c3d', x,feetY,.09,.019);
    box(furniture, .34,.063,3.52,'#3f4240', x,1.62,.02,.018);
  }
  deskMat(furniture, top);
  const pc = computer(furniture, top + .02);
  const board = miniBoard(furniture, 2.23, top + .035, 1.40);
  const rigGlow = new THREE.PointLight('#a499dc', 4.3, 5, 2);
  rigGlow.position.set(3.38, top + .26, -1.83);
  furniture.add(rigGlow);

  const items = {
    tima: { object: envelope(furniture, top + .02), anchor: [-2.82,top+.09,2.13] },
    manga: { object: shelfLight.mangaVolume, anchor: [1.43,3.83,-3.57] },
    dokkan: { object: shelfLight.figurine, anchor: [3.35,3.83,-3.57] },
    piano: { object: piano(furniture, top + .02), anchor: [-1.56,top+.16,.58] },
    atelier: { object: pc.item, anchor: [1.76,top+2.17,-.91] },
    pi: { object: board, anchor: [2.44,top+.08,2.34] },
    dashboard: { object: pc.second, anchor: [3.77,top+2.11,-1.17] },
  };
  for (const [key, { object, anchor }] of Object.entries(items)) {
    object.userData.project = key;
    items[key].anchor = new THREE.Vector3(...anchor);
  }
  items.portfolio = { object: notebook(furniture, -3.64, top, -.55), anchor: [-4.25,top+.2,-.3] };
  items.jobradar = { object: phone(furniture, .62, top + .028, 1.22), anchor: [.62,top+.06,1.92] };
  for (const key of ['portfolio', 'jobradar']) {
    items[key].object.userData.project = key;
    items[key].anchor = new THREE.Vector3(...items[key].anchor);
  }
  plant(furniture, -3.69, top, -1.53);
  const lampLight = lamp(furniture, -2.55, top, -1.64);
  mug(furniture, 3.99, top, 1.38);
  speakers(furniture, -.38, top, -1.72);
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.46,top+.029,-1.27),
    new THREE.Vector3(1.55,top+.027,-1.84),
    new THREE.Vector3(2.40,top+.028,-1.88),
    new THREE.Vector3(2.61,top+.03,-1.02)
  ]);
  place(furniture,new THREE.TubeGeometry(cable,24,.023,6,false),'#4e5e55',0,0,0);
  function setTime(date) {
    const altitude = THREE.MathUtils.radToDeg(getPosition(date, paris.lat, paris.longitude).altitude);
    const daylight = THREE.MathUtils.smoothstep(altitude, -9, 10);
    const twilight = 1 - THREE.MathUtils.smoothstep(Math.abs(altitude - 1), 0, 10);
    const sunSlope = Math.tan(THREE.MathUtils.degToRad(THREE.MathUtils.clamp(altitude, 13, 29)));
    sun.position.copy(sun.target.position).add(new THREE.Vector3(-3.55, 12.8 * sunSlope, -12.8));
    ambient.intensity = THREE.MathUtils.lerp(.70, 1.43, daylight);
    ambient.color.set('#a8b9cc').lerp(new THREE.Color('#f6f1e4'), daylight);
    sun.intensity = THREE.MathUtils.lerp(.24, 3.22, daylight);
    sun.color.set('#a2badf').lerp(new THREE.Color('#ffedcd'), daylight).lerp(new THREE.Color('#f6ac6f'), twilight * .45);
    fill.intensity = THREE.MathUtils.lerp(.22, .62, daylight);
    lampLight.pool.intensity = THREE.MathUtils.lerp(42, 5, daylight);
    lampLight.glow.emissiveIntensity = THREE.MathUtils.lerp(.96, .31, daylight);
    pc.taskLight.intensity = THREE.MathUtils.lerp(6.6, 1.0, daylight);
    rigGlow.intensity = THREE.MathUtils.lerp(4.3, .19, daylight);
    shelfLight.bounce.intensity = THREE.MathUtils.lerp(3.2, .19, daylight);
    shelfLight.led.emissiveIntensity = THREE.MathUtils.lerp(.85, .16, daylight);
    shelfLight.cast.opacity = THREE.MathUtils.lerp(.60, .01, daylight);
    setSky(skyTexture, date, altitude, daylight, twilight);
    return { night: daylight < .44, time: parisTime.format(date) };
  }
  return { items, setTime };
}
