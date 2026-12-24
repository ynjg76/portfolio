export type Point = { x: number; y: number };
export const limit = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(max, x));
const inside = ({ x, y }: Point) => ({
  x: limit(x, 35, 605),
  y: limit(y, 35, 365),
});
function gaussian() {
  return (
    Math.sqrt(-2 * Math.log(1 - Math.random())) *
    Math.cos(2 * Math.PI * Math.random())
  );
}
const uniform = () => ({
  x: 35 + Math.random() * 570,
  y: 35 + Math.random() * 330,
});
export const average = (ps: Point[]) =>
  ps.reduce(
    (s, p) => ({ x: s.x + p.x / ps.length, y: s.y + p.y / ps.length }),
    { x: 0, y: 0 },
  );
export class Filter {
  robot = { x: 198, y: 136 };
  points: Point[] = [];
  measured = this.robot;
  estimate = { x: 320, y: 200 };
  tick = 0;
  relocate() {
    this.robot = {
      x: this.robot.x > 320 ? 120 : 520,
      y: this.robot.y > 200 ? 90 : 310,
    };
  }
  reset(n: number) {
    this.points = Array.from({ length: n }, uniform);
    this.estimate = average(this.points);
    this.tick = 0;
  }
  step(dx: number, dy: number, sigma: number, drift: number, motionNoise = 3) {
    const next = inside({ x: this.robot.x + dx, y: this.robot.y + dy });
    dx = (next.x - this.robot.x) * (1 + drift);
    dy = (next.y - this.robot.y) * (1 + drift);
    this.robot = next;
    this.tick++;
    this.measured = inside({
      x: next.x + sigma * gaussian(),
      y: next.y + sigma * gaussian(),
    });
    const moved = this.points.map((p) =>
      inside({
        x: p.x + dx + motionNoise * gaussian(),
        y: p.y + dy + motionNoise * gaussian(),
      }),
    );
    const scores = moved.map(
      (p) =>
        -((p.x - this.measured.x) ** 2 + (p.y - this.measured.y) ** 2) /
        (2 * sigma * sigma),
    );
    const max = Math.max(...scores);
    let sum = 0;
    const cdf = scores.map((w) => (sum += Math.exp(w - max)));
    let j = 0;
    const offset = Math.random();
    this.points = moved.map((_, i) => {
      const u = ((offset + i) * sum) / moved.length;
      while (j < moved.length - 1 && cdf[j] < u) j++;
      return { ...moved[j] };
    });
    this.estimate = average(this.points);
    for (let i = 0; i < Math.ceil(0.012 * moved.length); i++)
      this.points[i] = uniform();
  }
}
const radians = Math.PI / 180;
function rotate(x: number, y: number, a: number) {
  return {
    x: 320 + x * Math.cos(a) - y * Math.sin(a),
    y: 200 + x * Math.sin(a) + y * Math.cos(a),
  };
}
function approach(s: number) {
  if (s < 0) return [20, 165 - s];
  const u = s / 94;
  return [20 + 36 * u * u, 165 - 130 * u + 48 * u * u];
}
export function trajectory(d: number, arm: number, exit: number) {
  const angle = (arm * Math.PI) / 2,
    arc = (90 * exit - 68) * radians * 100;
  if (d < 94) {
    const [x, y] = approach(d);
    return rotate(x, y, angle);
  }
  if (d < 94 + arc) {
    const a = 56 * radians - (d - 94) / 100;
    return rotate(100 * Math.cos(a), 100 * Math.sin(a), angle);
  }
  const [x, y] = approach(188 + arc - d);
  return rotate(-x, y, angle - (exit * Math.PI) / 2);
}
type Vehicle = Point & {
  id: number;
  arm: number;
  exit: number;
  d: number;
  stopped: boolean;
};
export class Traffic {
  time = 0;
  id = 0;
  cars: Vehicle[] = [];
  arrivals = [0, 0, 0, 0];
  red = -1;
  spawn(arm: number, d: number) {
    const exit = 1 + ((this.id * 7 + arm) % 3);
    this.cars.push({
      ...trajectory(d, arm, exit),
      arm,
      d,
      exit,
      id: this.id++,
      stopped: false,
    });
  }
  constructor() {
    [35, 140, 214, 5].forEach((d, a) => this.spawn(a, d));
  }
  step(dt: number, demand: number, bias: number, signal: boolean, lag: number) {
    this.time += dt;
    const clock = Math.max(0, this.time - lag);
    this.red =
      signal && clock % 7 < 2.8
        ? bias > 0
          ? 1
          : Math.floor(clock / 7) % 4
        : -1;
    this.arrivals.forEach((t, a) => {
      if (t <= this.time) {
        const d = a % 2 ? -170 : -55;
        if (!this.cars.some((c) => c.arm === a && c.d < d + 40))
          this.spawn(a, d);
        this.arrivals[a] =
          this.time + 4 / (demand * (a === 1 ? 1 + 3 * bias : 1 - 0.65 * bias));
      }
    });
    for (const c of [...this.cars].sort((a, b) => b.d - a.d)) {
      const d = c.d + dt * 67,
        p = trajectory(d, c.arm, c.exit);
      c.stopped =
        (c.arm === this.red && c.d <= 18 && d > 18) ||
        this.cars.some((o) => {
          if (o === c) return false;
          if (
            c.d < 70 &&
            d >= 69 &&
            o.d > 90 &&
            Math.hypot(o.x - p.x, o.y - p.y) < 54
          )
            return true;
          const dist = Math.hypot(o.x - p.x, o.y - p.y);
          return (
            dist < 38 &&
            dist < Math.hypot(o.x - c.x, o.y - c.y) &&
            !(c.d > 90 && o.d < 71)
          );
        });
      if (!c.stopped) Object.assign(c, p, { d });
    }
    this.cars = this.cars.filter(
      (c) => c.x > -30 && c.x < 670 && c.y > -30 && c.y < 430,
    );
  }
}
export function turn(d: number) {
  if (d <= 127) return { x: 340, y: 385 - d, a: 0 };
  const a = Math.min((d - 127) / 38, Math.PI / 2);
  return {
    x: 378 - 38 * Math.cos(a) + Math.max(0, d - 127 - 19 * Math.PI),
    y: 258 - 38 * Math.sin(a),
    a: a / radians,
  };
}
