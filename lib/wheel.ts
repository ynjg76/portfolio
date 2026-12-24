import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
export function mount(
  canvas: HTMLCanvasElement,
  url?: string,
  ready?: () => void,
  motion?: MediaQueryList,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const scene = new T.Scene(),
    root = new T.Group(),
    camera = new T.OrthographicCamera(-3.8, 3.8, 2.95, -2.95, 0.1, 40);
  camera.position.z = 12;
  scene.add(root);
  const gen = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = gen.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();
  gen.dispose();
  const light = new T.DirectionalLight(0xfff8ed, 2.25);
  light.position.set(-3, 6, 4);
  scene.add(light);
  const mat = (color: number, metalness: number, roughness: number) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const rubber = mat(0x242426, 0.08, 0.63),
    steel = mat(0xc2c3c3, 0.94, 0.29),
    iron = mat(0x404044, 0.8, 0.36),
    red = mat(0xe6491d, 0.42, 0.36),
    black = mat(0x101011, 0.2, 0.48);
  function mesh(
    parent: T.Group,
    g: T.BufferGeometry,
    m: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const obj = new T.Mesh(g, m);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function ring(
    p: T.Group,
    r: number,
    h: number,
    depth: number,
    z: number,
    m: T.Material,
    x = 0,
    y = 0,
    n = 64,
  ) {
    const s = new T.Shape();
    s.absarc(0, 0, r, 0, Math.PI * 2, false);
    if (h) {
      const hole = new T.Path();
      hole.absarc(0, 0, h, 0, Math.PI * 2, true);
      s.holes.push(hole);
    }
    return mesh(
      p,
      new T.ExtrudeGeometry(s, {
        depth,
        bevelSize: 0.009,
        bevelThickness: 0.009,
        bevelSegments: 2,
        curveSegments: n / 2,
      }),
      m,
      x,
      y,
      z - depth / 2,
    );
  }
  if (!url) root.scale.setScalar(1.075);
  const parts: ((f: number) => void)[] = [];
  function group(x: number, y: number, z: number, dx = 0, dy = 0, dz = 0) {
    const p = new T.Group();
    root.add(p);
    parts.push((f) => p.position.set(x + dx * f, y + dy * f, z + dz * f));
    return p;
  }
  const tau = Math.PI * 2;
  let loaded = !url;
  if (url)
    new GLTFLoader().load(url, (g) => {
      const box = new T.Box3().setFromObject(g.scene);
      g.scene.position.sub(box.getCenter(new T.Vector3()));
      root.add(g.scene);
      root.scale.setScalar(
        4 / Math.max(...box.getSize(new T.Vector3()).toArray()),
      );
      loaded = true;
      start();
    });
  else {
    for (const sign of [-1, 1]) {
      const hub = group(0, 0, 0.265 * sign, 0, 0, sign * 0.99);
      hub.rotation.y = sign < 0 ? Math.PI : 0;
      const plate = new T.Shape();
      for (let i = 0; i <= 280; i++) {
        const a = (tau * i) / 280,
          r = 1.26 - 0.106 * Math.cos(7 * a);
        plate[i ? "lineTo" : "moveTo"](r * Math.sin(a), r * Math.cos(a));
      }
      function bore(x: number, y: number, r: number) {
        const hole = new T.Path();
        hole.absarc(x, y, r, 0, tau, true);
        plate.holes.push(hole);
      }
      bore(0, 0, 0.296);
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6,
          x = 0.772 * Math.sin(a),
          y = 0.772 * Math.cos(a);
        bore(x, y, i % 2 ? 0.235 : 0.093);
        if (!(i % 2)) {
          ring(hub, 0.174, 0.099, 0.03, 0.119, iron, x, y);
          if (sign === 1) {
            const bolt = group(x, y, 0.485, 0, 0, 1.58);
            ring(bolt, 0.139, 0.068, 0.14, 0, iron, x * 0, 0, 18);
            ring(bolt, 0.069, 0, 0.01, 0.012, black);
            ring(bolt, 0.075, 0, 0.75, -0.452, steel);
            for (let j = 0; j < 12; j++)
              ring(bolt, 0.081, 0, 0.008, -0.805 + j * 0.035, iron, 0, 0, 12);
          }
        }
      }
      mesh(
        hub,
        new T.ExtrudeGeometry(plate, {
          depth: 0.178,
          bevelSize: 0.026,
          bevelThickness: 0.026,
          bevelSegments: 4,
          curveSegments: 28,
        }),
        red,
        0,
        0,
        -0.089,
      );
      ring(hub, 0.51, 0.3, 0.056, 0.14, red);
      ring(hub, 0.395, 0.292, 0.06, 0.174, iron);
      ring(hub, 0.292, 0.175, 0.15, 0.15, steel);
      ring(hub, 0.249, 0.17, 0.04, 0.227, iron);
      for (let i = 0; i < 7; i++) {
        const a = ((i + 0.5) * tau) / 7;
        const lug = mesh(
          hub,
          new RoundedBoxGeometry(0.22, 0.43, 0.28, 3, 0.044),
          red,
          1.41 * Math.sin(a),
          1.41 * Math.cos(a),
          -0.134,
        );
        lug.rotation.z = -a;
      }
    }
    const axle = group(0, 0, -0.47, 0, 0, -1.69);
    mesh(axle, new RoundedBoxGeometry(0.226, 0.226, 2.42, 3, 0.016), steel);
    ring(axle, 0.28, 0.169, 0.26, -0.66, iron);
    ring(axle, 0.237, 0.17, 0.04, -0.81, steel);
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7,
        s = Math.sin(a),
        c = Math.cos(a),
        p = group(s * 1.48, c * 1.48, 0, s * 0.465, c * 0.465);
      p.rotation.z = Math.PI / 2 - a;
      const profile = [];
      for (let j = 0; j <= 100; j++) {
        const t = (j - 50) / 50;
        profile.push(
          new T.Vector2(
            0.365 -
              0.09 * t * t -
              0.038 * Math.pow(t, 26) -
              (Math.abs(t) > 0.74 && Math.abs(t) < 0.81 ? 0.014 : 0),
            t * 0.524,
          ),
        );
      }
      mesh(p, new T.LatheGeometry(profile, 52), rubber);
      for (const side of [-1, 1]) {
        mesh(
          p,
          new T.CylinderGeometry(0.237, 0.237, 0.036, 48),
          black,
          0,
          side * 0.521,
        );
        mesh(
          p,
          new T.CylinderGeometry(0.164, 0.164, 0.06, 48),
          steel,
          0,
          side * 0.551,
        );
        mesh(
          p,
          new T.CylinderGeometry(0.112, 0.112, 0.063, 40),
          iron,
          0,
          side * 0.555,
        );
      }
      mesh(p, new T.CylinderGeometry(0.077, 0.077, 1.36, 28), steel);
    }
  }

  let sized = false,
    first = true,
    frame = 0,
    visible = false,
    disposed = false,
    t = 0,
    prev = 0;
  function ease(x: number) {
    const u = Math.min(1, Math.max(0, x));
    return u * u * (3 - 2 * u);
  }
  function render(now: number) {
    if (!visible || disposed || !sized || !loaded) return;
    if (prev) t += Math.min((now - prev) / 1000, 0.25);
    prev = now;
    if (motion?.matches) t = 4.8;
    const phase = Math.min(1, t / 4.8);
    const assembled = ease((t - 0.4) / 1.45) - ease((t - 2.85) / 1.6);
    root.rotation.set(
      0.43 - 0.09 * assembled,
      -0.86 + 0.29 * Math.sin(Math.PI * phase) ** 2,
      0.08,
    );
    parts.forEach((fn) => fn(1 - assembled));
    renderer.render(scene, camera);
    if (first) {
      first = false;
      ready?.();
    }
    if (t < 4.8) frame = requestAnimationFrame(render);
  }
  function start() {
    cancelAnimationFrame(frame);
    prev = 0;
    if (visible && !disposed) frame = requestAnimationFrame(render);
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    start();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    const w = Math.min(
      1600,
      canvas.clientWidth * Math.max(1.35, devicePixelRatio),
    );
    sized = true;
    renderer.setSize(w, (w * 5.9) / 7.6, false);
    start();
  });
  ro.observe(canvas);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    ro.disconnect();
    io.disconnect();
    root.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    env.dispose();
    renderer.dispose();
  };
}
