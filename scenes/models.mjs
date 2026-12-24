import * as T from "three";
import { RoundedBoxGeometry } from "/rounded";
import { Filter, trajectory, turn } from "/sim";

export function scene(key) {
  let seed = 234;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  R.setSize(960, 600);
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFShadowMap;
  const world = new T.Scene(),
    camera = new T.OrthographicCamera(-480, 480, 300, -300, 1, 4000);
  const sun = new T.DirectionalLight(0xfff0dd, 2.35);
  sun.position.set(-400, 720, 350);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -520,
    right: 520,
    bottom: -520,
    top: 520,
    near: 1,
    far: 1850,
  });
  sun.shadow.normalBias = 0.55;
  sun.shadow.bias = -0.00024;
  world.add(sun, new T.HemisphereLight(0xfffcf6, 0xb1c5dc, 1.86));
  const mats = new Map();
  const group = (parent = world, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
  function part(g, geo, color, x, y, z, shadow = true) {
    if (!mats.has(color))
      mats.set(color, new T.MeshStandardMaterial({ color, roughness: 0.78 }));
    const o = new T.Mesh(geo, mats.get(color));
    o.position.set(x, y, z);
    g.add(o);
    o.castShadow = shadow;
    o.receiveShadow = true;
    return o;
  }
  const box = (g, c, x, y, z, w, h, d, r = 0, cast = true) =>
    part(
      g,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      cast,
    );
  const disc = (g, c, x, y, z, r, h, n = 32) =>
    part(g, new T.CylinderGeometry(r, r, h, n), c, x, y, z);
  const ball = (g, c, x, y, z, r) =>
    part(g, new T.IcosahedronGeometry(r, 1), c, x, y, z);
  const band = (g, c, x, y, z, r, w) => {
    const ring = part(
      g,
      new T.RingGeometry(r - w / 2, r + w / 2, 100),
      c,
      x,
      y,
      z,
      false,
    );
    ring.rotation.x = -Math.PI / 2;
    return ring;
  };
  const orange = 0xf55a24,
    black = 0x182333,
    white = 0xfff7e5,
    blue = 0x438eae,
    green = 0x91b092;
  const animations = [];
  function view(theta, height, span, tx = 0, tz = 0) {
    camera.zoom = 960 / span;
    camera.updateProjectionMatrix();
    camera.position.set(
      tx + 1000 * Math.sin(theta),
      height,
      tz + 1000 * Math.cos(theta),
    );
    camera.lookAt(tx, 0, tz);
  }
  function tree(g, x, z, s) {
    disc(g, 0x805c43, x, 12 * s, z, 3 * s, 25 * s, 8);
    const c = [0x5a8b69, 0x79a36d, 0x82a765, 0x568575][
      Math.floor(Math.random() * 4)
    ];
    ball(g, c, x, 32 * s, z, 18 * s).scale.y = 1.28;
    ball(g, c, x - 9 * s, 29 * s, z + 4 * s, 11 * s);
    ball(g, c, x + 8 * s, 29 * s, z + 6 * s, 11 * s);
  }
  function car(c) {
    const g = group();
    box(g, c, 0, 7, 0, 19, 9, 38, 3);
    box(g, black, 0, 12, 1, 17, 8, 24, 3);
    box(g, c, 0, 16, 1, 16, 2, 16, 1);
    box(g, black, 0, 5, -19, 11, 2, 1);
    for (const s of [-1, 1]) {
      box(g, white, s * 6, 8, -18.8, 4, 2, 1);
      box(g, 0xb93322, s * 6, 8, 18.9, 5, 2, 1);
      for (const z of [-11, 11])
        disc(g, black, s * 9, 4, z, 4, 2, 14).rotation.z = Math.PI / 2;
    }
    return g;
  }
  function signal(g, x, z, active) {
    const r = group(g, x, 0, z);
    disc(r, black, 0, 23, 0, 1.55, 46);
    box(r, black, 0, 44, 0, 9, 20, 6, 1);
    for (const s of [-1, 1]) {
      const lamp = disc(
        r,
        s === active ? (s === 1 ? 0xff4326 : 0x54f9ab) : 0x3e4750,
        0,
        44 + s * 4.6,
        3,
        3,
        2,
      );
      if (key === "orbit" && g.rotation.y === Math.PI / 2) {
        lamp.material = lamp.material.clone();
        animations.push((t) =>
          lamp.material.color.setHex(
            (t < 1.85 ? 1 : -1) === s
              ? s === 1
                ? 0xff4326
                : 0x54f9ab
              : 0x3e4750,
          ),
        );
      }
      lamp.rotation.x = Math.PI / 2;
    }
  }
  function road(cross) {
    const asphalt = 0x525967,
      cement = 0xe1ded0;
    box(world, green, 0, -7, 0, 1800, 10, 1800);
    box(world, asphalt, 0, -1, 0, 1400, 2, 80);
    box(world, asphalt, 0, -1.1, 0, 80, 2, 1400);
    if (!cross) {
      disc(world, asphalt, 0, -0.91, 0, 128, 2, 128);
      disc(world, cement, 0, 1, 0, 75, 3, 128);
      disc(world, green, 0, 2.3, 0, 70, 3, 128);
      for (const [x, z, s] of [
        [-22, -16, 0.95],
        [17, -20, 1.2],
        [3, 16, 0.8],
        [-26, 18, 0.6],
        [34, 11, 0.54],
      ])
        tree(world, x, z, s);
      band(world, white, 0, 0.26, 0, 79, 1.4);
    }
    for (let i = 0; i < 4; i++) {
      const g = group();
      g.rotation.y = (i * Math.PI) / 2;
      const start = cross ? 40 : 128;
      if (!cross) {
        disc(g, asphalt, 65, -1.55, 65, 43, 3, 56);
        box(g, cement, 0, 1, 164, 9, 2.5, 49, 1);
        box(g, green, 0, 2, 164, 6, 2, 44, 1);
        signal(g, 47, 158, -1);
      }
      for (const s of [-1, 1]) {
        const from = cross ? 42 : 144;
        const len = 600 - from;
        box(g, cement, s * 50, 0, from + len / 2, 20, 4, len);
        box(g, 0xfaf2e1, s * 40.5, 1, from + len / 2, 2, 3, len);
        box(g, white, s * 36, 0.14, from + len / 2, 1.3, 0.25, len, 0, false);
      }
      for (let k = cross ? 83 : 195; k < 560; k += 19)
        box(g, 0xf9dc91, 0, 0.15, k, 1.7, 0.2, 11, 0, false);
      const zebra = cross ? 65 : 195;
      for (let j = -32; j <= 32; j += 8)
        box(g, white, j, 0.2, zebra, 4, 0.2, cross ? 24 : 12, 0, false);
      for (let j = 0; j < 6; j++) {
        tree(g, 79, start + 45 + j * 63, 0.61 + Math.random() * 0.49);
        tree(g, 130 + j * 61, 81, 0.68 + Math.random() * 0.35);
      }
      for (let j = 0; j < 3; j++) {
        const x = 180 + j * 119,
          z = 194 + (j % 2) * 31,
          h = 45 + Math.random() * 50;
        box(g, 0xe8e4d8, x, h / 2, z, 101, h, 115, 3);
        box(g, 0xd1cec0, x, h, z, 90, 2, 104);
        box(g, 0xfaf8f2, x - 15, h + 4, z, 27, 9, 27);
        for (let row = 11; row < h - 6; row += 16)
          for (let k = -35; k <= 35; k += 17) {
            box(g, 0x9faeaf, x + k, row, z - 57.7, 9, 8, 1);
            box(g, 0x9faeaf, x - 50.6, row, z + k, 1, 8, 9);
          }
      }
    }
  }
  if (key === "orbit") {
    road(false);
    const tracks = [
      [5, 0, 3, orange],
      [101, 0, 2, white],
      [190, 0, 3, blue],
      [95, 2, 2, white],
      [114, 1, 2, 0xf5bc51],
      [-119, 1, 2, white],
      [-176, 1, 1, blue],
      [-207, 3, 2, orange],
      [-330, 3, 2, white],
      [-70, 2, 2, 0x56898a],
      [-130, 0, 2, white],
      [-205, 0, 1, blue],
      [-387, 3, 2, orange],
    ];
    function at(d, a, e) {
      const p = trajectory(d, a, e);
      return [p.x - 320, p.y - 200];
    }
    for (const [d, a, e, c] of tracks) {
      const g = car(c);
      animations.push((t) => {
        const s = d + 57 * t,
          [x, z] = at(s, a, e),
          [u, v] = at(s + 0.5, a, e);
        g.position.set(x, 0, z);
        g.rotation.y = Math.atan2(x - u, z - v);
      });
    }
    for (let j = 0; j < 47; j++) {
      const [x, z] = at(7 + j * 14, 0, 3);
      disc(world, 0xffac58, x, 0.45, z, 1.95, 0.33, 10);
    }
    animations.push((t) => view(0.62 + 0.035 * t, 1230, 650));
  }
  if (key === "collision-prediction") {
    road(true);
    signal(world, 93, 49, 1);
    signal(world, -49, -47, -1);
    const g = car(orange),
      other = car(white),
      far = car(blue);
    const person = group();
    disc(person, 0x207ab1, 0, 11, 0, 3.5, 9, 16);
    ball(person, 0x9b603b, 0, 18, 0, 3.2);
    ball(person, black, 0, 19, 0, 3.2).scale.y = 0.73;
    const limbs = [];
    for (const s of [-1, 1]) {
      const leg = group(person, s * 1.7, 8, 0),
        arm = group(person, s * 4, 14, 0);
      box(leg, black, 0, -4, 0, 2.5, 8.5, 2.7, 0.6);
      box(arm, blue, 0, -3, 0, 1.7, 6.4, 2, 0.65);
      limbs.push([s, leg, arm]);
    }
    for (let i = 0; i < 26; i++) {
      const p = turn(68 + i * 7);
      disc(world, 0xffac58, p.x - 320, 0.4, p.y - 200, 1.35, 0.4, 10);
    }
    for (let z = -90; z < 84; z += 6)
      disc(world, 0x5ce7ff, 65, 0.5, z, 1.06, 0.45, 10);
    const zone = band(world, 0xff542f, 65, 0.55, 22, 15, 2);
    const alert = band(world, 0xff9161, 65, 0.55, 22, 19, 1);
    animations.push((t) => {
      view(-0.59 + t * 0.028, 840, 295, 31, 33);
      const d = 58 + 30 * t - 12.5 * Math.max(0, t - 3.13) ** 2;
      const p = turn(t > 4.33 ? 169.9 : d);
      g.position.set(p.x - 320, 0, p.y - 200);
      g.rotation.y = (-p.a * Math.PI) / 180;
      other.position.set(-20, 0, -80 - t * 32);
      far.position.set(109 - 54 * t, 0, -20);
      far.rotation.y = Math.PI / 2;
      person.position.set(65, 0, -43 + 14.8 * t);
      for (const [s, leg, arm] of limbs) {
        leg.rotation.x = s * 0.44 * Math.sin(t * 8);
        arm.rotation.x = -leg.rotation.x;
      }
      zone.scale.setScalar(1 + 0.08 * Math.sin(t * 6));
      alert.scale.setScalar(1 + 0.25 * ((t * 1.3) % 1));
    });
  }
  if (key === "monte-carlo-localization") {
    const board = 0x243843;
    box(world, 0x17232c, 0, -8, 0, 1500, 15, 1400);
    box(world, board, 0, -2, 0, 604, 4, 364);
    for (let k = -300; k <= 300; k += 30)
      box(world, 0x40525d, k, 0.1, 0, 0.65, 0.16, 360, 0, false);
    for (let k = -180; k <= 180; k += 30)
      box(world, 0x40525d, 0, 0.1, k, 600, 0.16, 0.65, 0, false);
    for (const s of [-1, 1]) {
      box(world, 0x778b97, 0, 7, 183 * s, 610, 14, 5);
      box(world, 0x778b97, 303 * s, 7, 0, 5, 14, 360);
      for (let k = -300; k <= 300; k += 60)
        box(world, white, k, 14, 183 * s, 3, 1, 5);
      for (const r of [-1, 1]) {
        const b = box(
          world,
          r === 1 ? blue : orange,
          250 * r,
          4,
          130 * s,
          136,
          7,
          4,
        );
        b.rotation.y = (r * s * Math.PI) / 4;
      }
    }
    const bot = group(),
      wheels = [];
    box(bot, black, 0, 16, 0, 65, 14, 48, 2);
    box(bot, white, 0, 24, 0, 64, 6, 47, 2);
    box(bot, orange, -4, 29, 0, 41, 5, 32, 1.5);
    disc(bot, black, -6, 34, 0, 11, 7);
    disc(bot, white, -6, 38, 0, 9, 2);
    disc(bot, 0x2c495a, -6, 39, 0, 5, 1);
    box(bot, black, 27, 30, 0, 12, 8, 30, 1);
    for (const s of [-1, 1]) {
      box(bot, 0x77eaff, 33, 30, 7 * s, 1, 4, 7);
      box(bot, orange, 0, 21, s * 24, 67, 6, 3);
      for (let k = -27; k <= 27; k += 6)
        box(bot, black, k, 21, s * 25.6, 2, 2, 0.25);
      for (const x of [-22, 0, 22]) {
        const w = group(bot, x, 10, 27 * s);
        wheels.push(w);
        disc(w, 0x121619, 0, 0, 0, 10, 8).rotation.x = Math.PI / 2;
        disc(w, orange, 0, 0, 4 * s, 6, 1).rotation.x = Math.PI / 2;
        box(w, white, 0, 0, 4.6 * s, 7, 2, 0.8);
      }
    }
    const count = 480,
      f = new Filter();
    f.robot = { x: 196, y: 247 };
    f.reset(count);
    const particles = new T.InstancedMesh(
      new T.IcosahedronGeometry(1.7, 0),
      new T.MeshBasicMaterial({ color: 0xff994f }),
      count,
    );
    world.add(particles);
    const transform = new T.Matrix4();
    const lagged = f.points.map((p) => ({ ...p }));
    const halo = band(world, 0x8fffc7, 0, 0.55, 0, 52, 1.8);
    const beams = [0, 1].map(() => box(world, 0x66e0e8, 0, 4, 0, 1, 1, 1));
    const path = (t) => ({
      x: 196 + 51 * t,
      y: 247 - 28 * t + 9 * Math.sin(1.7 * t),
    });
    animations.push((t) => {
      view(0.53 - 0.035 * t, 740, 465, -56 + t * 24, 0);
      const p = path(t),
        x = p.x - 320,
        z = p.y - 200;
      bot.position.set(x, 0, z);
      bot.rotation.y = Math.atan2(28 - 15.3 * Math.cos(1.7 * t), 51);
      wheels.forEach((w) => (w.rotation.z = -5.8 * t));
      while (f.tick < Math.floor(t * 7)) {
        const q = path((f.tick + 1) / 7);
        f.step(
          q.x - f.robot.x,
          q.y - f.robot.y,
          Math.max(80, 138 - 1.7 * f.tick),
          0.04,
          11,
        );
      }
      halo.position.set(f.estimate.x - 320, 0.6, f.estimate.y - 200);
      const rx = f.measured.x - 20,
        rz = f.measured.y - 20;
      beams[0].position.set(x - rx / 2, 5, z);
      beams[0].scale.x = rx;
      beams[1].position.set(x, 5, z - rz / 2);
      beams[1].scale.z = rz;
      f.points.forEach((q, i) => {
        const v = lagged[i];
        v.x += 0.5 * (q.x - v.x);
        v.y += 0.5 * (q.y - v.y);
        particles.setMatrixAt(
          i,
          transform.makeTranslation(v.x - 320, 2.5 + (i % 8), v.y - 200),
        );
      });
      particles.instanceMatrix.needsUpdate = true;
    });
  }
  if (key === "embodied-ai") {
    view(0.45, 560, 855, 14, 0);
    camera.position.y += 126;
    camera.lookAt(0, 126, 0);
    const shell = 0xe7eff2,
      ink = 0x253447,
      trim = 0x536578;
    box(world, 0xc6d6da, 0, -12, 0, 2600, 24, 2600);
    // A book, a cup and a receiving coaster.
    const book = group(world, 150, 0, -122);
    book.rotation.y = -0.27;
    for (const h of [2, 22]) box(book, 0x206780, 0, h, 0, 114, 4, 147, 2);
    box(book, white, 0, 12, 0, 109, 17, 142, 2);
    box(book, 0x195775, -55, 12, 0, 6, 23, 147, 2);
    box(book, orange, 22, 6, 79, 11, 2, 20);
    for (const z of [-38, -30]) box(book, 0xa0d8d9, 0, 24.4, z, 63, 1, 2);
    disc(world, 0x426875, 200, 2, 103, 60, 4, 64);
    disc(world, 0x80b3b3, 200, 4, 103, 55, 2, 64);
    band(world, white, 200, 5.2, 103, 49, 1.5);
    const cup = group();
    const profile = [
      [0, 0],
      [29, 0],
      [32, 3],
      [32, 75],
      [31, 77],
      [28, 77],
      [27, 75],
      [27, 6],
      [0, 6],
    ];
    part(
      cup,
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        64,
      ),
      orange,
      0,
      0,
      0,
    );
    disc(cup, 0xe34413, 0, 8, 0, 32.4, 3, 64);
    const base = group(world, -165, 0, 0);
    disc(base, ink, 0, 6, 0, 81, 12, 64);
    disc(base, shell, 0, 18, 0, 78, 15, 64);
    for (let i = 0; i < 8; i++)
      disc(
        base,
        trim,
        68 * Math.cos((i * Math.PI) / 4),
        26,
        68 * Math.sin((i * Math.PI) / 4),
        4,
        3,
        6,
      );
    disc(base, ink, 0, 36, 0, 58, 22);
    disc(base, orange, 0, 46, 0, 59, 6);
    const turret = group(base);
    box(turret, shell, 0, 75, 0, 100, 55, 88, 12);
    function joint(g, r) {
      const axle = (color, z, rad, len, n = 48) => {
        disc(g, color, 0, 0, z, rad, len, n).rotation.x = Math.PI / 2;
      };
      axle(ink, 0, r, 2 * r);
      for (const s of [-1, 1]) {
        axle(shell, s * r, r * 0.94, 10);
        axle(trim, s * (r + 6), r * 0.68, 4);
        axle(orange, s * (r + 9), r * 0.52, 4);
        axle(ink, s * (r + 12), r * 0.23, 3, 8);
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const screw = disc(
            g,
            trim,
            r * 0.79 * Math.cos(a),
            r * 0.79 * Math.sin(a),
            s * (r + 5),
            2,
            2,
            6,
          );
          screw.rotation.x = Math.PI / 2;
        }
      }
    }
    const shoulder = group(turret, 0, 108, 0),
      elbow = group(turret),
      wrist = group(turret);
    joint(shoulder, 48);
    joint(elbow, 39);
    joint(wrist, 27);
    const L = 215,
      M = 235;
    function link(g, len, w) {
      box(g, shell, len / 2, 0, 0, len, w, w, 12);
      box(g, trim, len / 2, -w * 0.46, 0, len - 54, 10, w * 0.66, 4);
      for (const s of [-1, 1]) {
        box(g, ink, len / 2, 0, (s * w) / 2, len * 0.42, 10, 3, 1);
        box(g, orange, len * 0.34, 0, s * (w / 2 + 2), 14, 6, 2);
      }
      box(g, ink, len * 0.72, 0, 0, 8, w + 1, w + 1, 4);
    }
    link(shoulder, L, 65);
    link(elbow, M, 50);
    const tool = group(wrist);
    disc(tool, ink, 0, -30, 0, 20, 23);
    disc(tool, orange, 0, -39, 0, 21, 5);
    box(tool, trim, 0, -52, 0, 103, 22, 38, 5);
    const jaws = [-1, 1].map((s) => {
      const jaw = group(tool);
      box(jaw, ink, s * 5, -86, 0, 11, 53, 24, 3);
      box(jaw, 0x657784, s * 2, -105, 0, 4, 20, 25, 1);
      return jaw;
    });
    animations.push((t) => {
      const ease = (a, b) => {
        const u = T.MathUtils.clamp((t - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      };
      const move = ease(1.65, 3.15),
        carry = ease(1.17, 1.99) - ease(2.96, 3.73);
      const x = 95 + 105 * move,
        z = -5 + 108 * move,
        h = 5 * move + 94 * carry;
      cup.position.set(x, h, z);
      const opening = 46 - 14 * (ease(0.76, 1.1) - ease(3.78, 4.1));
      jaws.forEach((jaw, i) => (jaw.position.x = (2 * i - 1) * opening));
      // Solve a two-link arm in the rotating shoulder plane. Keep the jaws upright.
      const yaw = Math.atan2(z, x + 165),
        d = Math.hypot(x + 165, z);
      const v =
        h + 145 + 68 * (1 - ease(0.1, 0.75)) + 62 * ease(4.17, 4.93) - 108;
      const bend = -Math.acos(
        T.MathUtils.clamp((d * d + v * v - L * L - M * M) / (2 * L * M), -1, 1),
      );
      const a =
        Math.atan2(v, d) -
        Math.atan2(M * Math.sin(bend), L + M * Math.cos(bend));
      turret.rotation.y = -yaw;
      shoulder.rotation.z = a;
      elbow.position.set(L * Math.cos(a), 108 + L * Math.sin(a), 0);
      elbow.rotation.z = a + bend;
      wrist.position.set(d, 108 + v, 0);
      tool.rotation.y = yaw;
    });
  }
  return (time) => {
    animations.forEach((run) => run(time));
    R.render(world, camera);
    return R.domElement.toDataURL("image/jpeg", 0.975);
  };
}
