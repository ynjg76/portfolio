import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--disable-webgl"],
});
try {
  await Promise.all(
    [1440, 768, 375].map(async (width) => {
      const page = await browser.newPage({
        viewport: { width, height: 812 },
        reducedMotion: "reduce",
      });
      await page.goto(process.env.TEST_URL || "http://127.0.0.1:3100/");
      const buddy = page.locator(".sprout");
      assert.equal(
        await page.locator("header .brand, header > .bar > a").count(),
        0,
      );
      const first = page.locator(width <= 820 ? ".menu" : "nav");
      const bar = await page.locator(".bar").boundingBox();
      assert.ok(Math.abs((await first.boundingBox()).x - bar.x) < 2);
      assert.ok(
        (await page.locator(".theme").boundingBox()).x > bar.x + bar.width - 80,
      );
      await page.locator(".workHeading").evaluate((el) =>
        window.scrollBy({
          top: el.getBoundingClientRect().bottom - 240,
          behavior: "instant",
        }),
      );
      await page.emulateMedia({ reducedMotion: "no-preference" });
      const walk = page.locator('.sprout[data-phase="walk"]');
      await walk.waitFor({ timeout: 5000 });
      const start = await buddy.boundingBox();
      await page.waitForTimeout(1100);
      const end = await walk.boundingBox();
      assert.ok(Math.abs(end.x - start.x) > 14);
      assert.ok(Math.abs(end.y - start.y) < 2);
      for (const delta of [75, -75, 310, -310]) {
        const before = await buddy.boundingBox();
        await page.evaluate(
          (top) => window.scrollBy({ top, behavior: "instant" }),
          delta,
        );
        await page
          .locator('.sprout[data-phase="jump"]')
          .waitFor({ timeout: 1800 });
        await page.waitForTimeout(215);
        const mid = await buddy.boundingBox();
        await walk.waitFor({ timeout: 1800 });
        const after = await buddy.boundingBox();
        const line = await page
          .locator(delta > 0 ? ".showcase .entry" : ".workHeading")
          .first()
          .evaluate((el) => el.getBoundingClientRect().bottom);
        assert.ok(Math.abs(after.y + after.height - line) < 2);
        assert.ok(
          Math.abs(mid.x - before.x) > 2 && Math.abs(mid.x - after.x) > 2,
        );
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
      }
      // Reproduce a mobile address bar changing the viewport during takeoff.
      const move = async (delta) =>
        page.evaluate(
          (d) => window.scrollBy({ top: d, behavior: "instant" }),
          delta,
        );
      const airborne = page.locator('.sprout[data-phase="jump"]');
      await move(75);
      await airborne.waitFor({ timeout: 1800 });
      await page.setViewportSize({ width, height: 770 });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      assert.equal(await buddy.getAttribute("data-phase"), "jump");
      await move(-75);
      await walk.waitFor({ timeout: 2000 });
      const onLine = async (selector) =>
        page.waitForFunction(
          (selector) => {
            const pet = document.querySelector('.sprout[data-phase="walk"]');
            if (!pet) return false;
            const rect = pet.getBoundingClientRect();
            return (
              rect.x >= 0 &&
              rect.right <= innerWidth &&
              rect.top >=
                document.querySelector("header").getBoundingClientRect()
                  .bottom &&
              rect.bottom <= innerHeight &&
              Array.from(document.querySelectorAll(selector)).some(
                (el) =>
                  Math.abs(rect.bottom - el.getBoundingClientRect().bottom) < 2,
              )
            );
          },
          selector,
          { timeout: 2400 },
        );
      await onLine(".workHeading");
      // Tiny trackpad movements should leave it walking until they accumulate.
      await move(6);
      await page.waitForTimeout(60);
      assert.equal(await buddy.getAttribute("data-phase"), "walk");
      for (let i = 0; i < 5; i++) {
        await move(6);
        await page.waitForTimeout(25);
      }
      await airborne.waitFor({ timeout: 1500 });
      await onLine(".showcase .entry");
      await move(1400);
      await onLine(".showcase .entry");
      await move(-3000);
      await onLine(".workHeading");
      assert.equal(
        await buddy.evaluate((el) => getComputedStyle(el).pointerEvents),
        "none",
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      await buddy.waitFor({ state: "hidden" });
      const study = new URL("research/embodied-ai/", page.url());
      await page.goto(study.href);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.evaluate(() => document.fonts.ready);
      await page
        .locator(".study .prose section")
        .first()
        .evaluate((el) =>
          window.scrollBy({
            top: el.getBoundingClientRect().top - 170,
            behavior: "instant",
          }),
        );
      await page.waitForTimeout(1000);
      await page.waitForFunction(
        () => {
          const pet = document.querySelector('.sprout[data-phase="walk"]');
          if (!pet) return false;
          const feet = pet.getBoundingClientRect().bottom;
          return (
            feet > 80 &&
            feet < innerHeight &&
            Array.from(document.querySelectorAll(".study .prose section")).some(
              (el) => Math.abs(el.getBoundingClientRect().top - feet) < 2,
            )
          );
        },
        null,
        { timeout: 2500 },
      );
      console.log(
        width,
        "walking, resizing, reversals, slow scroll, fast swipes and reduced motion passed",
      );
    }),
  );
} finally {
  await browser.close();
}
