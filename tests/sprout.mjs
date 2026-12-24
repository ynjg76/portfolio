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
        viewport: { width, height: width === 1440 ? 900 : 812 },
      });
      const url = process.env.TEST_URL || "http://127.0.0.1:3100/";
      await page.goto(url);
      const buddy = page.locator(".sprout");
      const heading = page.locator(".workHeading");
      await heading.scrollIntoViewIfNeeded();
      const walking = page.locator('.sprout[data-phase="walk"]');
      await walking.waitFor({ timeout: 6000 });
      const start = await buddy.boundingBox();
      await page.waitForTimeout(570);
      const end = await buddy.boundingBox();
      assert.ok(Math.abs(end.x - start.x) > 8);
      assert.equal(
        await buddy.evaluate((el) => getComputedStyle(el).pointerEvents),
        "none",
      );
      assert.ok(
        Math.abs(
          end.y +
            end.height -
            (await heading.evaluate((el) => el.getBoundingClientRect().bottom)),
        ) < 2,
      );
      if (process.env.SCREENSHOTS)
        await page.screenshot({
          path: process.env.SCREENSHOTS + "/walk" + width + ".png",
        });
      const gesture = page.locator(
        '.sprout[data-phase]:not([data-phase="walk"])',
      );
      await gesture.waitFor({ timeout: 6500 });
      const first = await gesture.getAttribute("data-phase");
      await walking.waitFor();
      await gesture.waitFor({ timeout: 6500 });
      assert.notEqual(await gesture.getAttribute("data-phase"), first);
      await page.evaluate(() =>
        window.scrollBy({
          top: document.querySelector(".workHeading").getBoundingClientRect()
            .bottom,
          behavior: "instant",
        }),
      );
      await page.waitForFunction(
        () => document.querySelector(".sprout").getBoundingClientRect().y > 55,
      );
      const box = await buddy.boundingBox();
      assert.ok(box.x > 0 && box.x + box.width < width && box.y < 812);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await buddy.waitFor({ state: "hidden" });
      console.log(
        width,
        "walking, gestures, divider change and reduced motion passed",
      );
    }),
  );
} finally {
  await browser.close();
}
