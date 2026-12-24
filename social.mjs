import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({
  viewport: { width: 1200, height: 630 },
  reducedMotion: "reduce",
});
await p.goto("http://localhost:3100");
await p.addStyleTag({
  content:
    "header,footer,.intro a,.controls,.caption,#work,.block,nextjs-portal{display:none!important}.hero{height:630px}.intro h1{font-size:36px}",
});
await p.locator(".intro h1").evaluate((el) => (el.textContent = "Yoon Jang"));
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: "public/share.png" });
await b.close();
