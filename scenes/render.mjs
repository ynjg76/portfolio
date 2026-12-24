import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { stripTypeScriptTypes } from "node:module";
import { execFileSync } from "node:child_process";
const files = {
  "/scene": "scenes/models.mjs",
  "/three": "node_modules/three/build/three.module.js",
  "/three.core.js": "node_modules/three/build/three.core.js",
  "/rounded":
    "node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js",
  "/sim": "lib/simulation.ts",
};
const server = createServer((req, res) => {
  if (req.url === "/") {
    res.setHeader("Content-Type", "text/html");
    res.end('<script type="importmap">{"imports":{"three":"/three"}}</script>');
    return;
  }
  if (!Object.hasOwn(files, req.url)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("Content-Type", "application/javascript");
  const data = readFileSync(files[req.url], "utf8");
  res.end(req.url === "/sim" ? stripTypeScriptTypes(data) : data);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  for (const key of process.argv.slice(2)) {
    const p = await browser.newPage();
    await p.goto("http://127.0.0.1:" + server.address().port);
    await p.evaluate(async (k) => {
      window.draw = (await import("/scene")).scene(k);
    }, key);
    const dir = mkdtempSync(tmpdir() + "/portfolio-"),
      preview = process.env.PREVIEW;
    for (const index of preview
      ? [0, 56, 118]
      : Array.from({ length: 120 }, (_, i) => i)) {
      const data = await p.evaluate((i) => window.draw(i / 24), index);
      const frame = dir + "/" + index + ".jpg";
      writeFileSync(frame, Buffer.from(data.split(",")[1], "base64"));
      if (preview)
        writeFileSync(
          preview + "/" + key + index + ".jpg",
          readFileSync(frame),
        );
      if (index % 24 === 0) console.log(key, index);
    }
    if (!preview) {
      const output = "public/scenes/" + key;
      execFileSync("ffmpeg", [
        "-v",
        "error",
        "-y",
        "-framerate",
        "24",
        "-i",
        dir + "/%d.jpg",
        "-an",
        "-pix_fmt",
        "yuv420p",
        "-vcodec",
        "libx264",
        "-crf",
        "17",
        "-movflags",
        "+faststart",
        output + ".mp4",
      ]);
      execFileSync("ffmpeg", [
        "-v",
        "error",
        "-y",
        "-i",
        dir + "/0.jpg",
        "-quality",
        "94",
        output + ".webp",
      ]);
    }
    await p.close();
  }
} finally {
  await browser.close();
  server.close();
}
