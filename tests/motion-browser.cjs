const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright-core");
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:8765";

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    headless: true,
  });
  const errors = [];
  async function pageFor(options) {
    const page = await browser.newPage(options);
    page.on("pageerror", error => errors.push(error.message));
    return page;
  }
  try {
    for (const [width, height] of [[1440, 900], [768, 900], [390, 844]]) {
      const page = await pageFor({viewport: {width, height}, isMobile: width < 768, hasTouch: width < 768,
        ...(width === 390 ? {userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"} : {})});
      assert.equal((await page.goto(base)).status(), 200);
      await page.locator("h1").waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (width === 390) {
        assert.equal(await page.locator(".chambers-hero-art").isVisible(), false);
        const toggle = page.getByRole("button", {name: "Open navigation"});
        await toggle.click();
        const menu = page.getByRole("dialog");
        await menu.getByRole("button", {name: "Close menu"}).waitFor();
        assert.equal(await toggle.getAttribute("aria-expanded"), "true");
        await page.keyboard.press("Escape");
        await menu.waitFor({state: "hidden"});
        await page.waitForFunction(() => !document.documentElement.classList.contains("motion-menu-open"));
        assert.equal(await toggle.getAttribute("aria-expanded"), "false");
        await toggle.click();
        await menu.getByRole("link", {name: "About"}).click();
        await page.waitForURL("**/about/");
        await page.getByRole("heading", {name: "Abhinav Singh", level: 1}).waitFor();
        await menu.waitFor({state: "hidden"});
      } else if (width === 1440) {
        await page.getByRole("link", {name: "Schedule an appointment", exact: true}).click();
        await page.waitForURL("**/appointment/");
        await page.goBack();
        await page.waitForURL(base + "/");
        const nav = page.locator(".chambers-desktop-nav");
        for (const [label, route] of [["About", "about"], ["Services", "practice-areas"], ["FAQs", "faqs"], ["Let's talk", "appointment"]]) {
          await nav.getByRole("link", {name: label, exact: true}).click();
          await page.waitForURL(`**/${route}/`);
          await page.goBack();
          await page.waitForURL(base + "/");
        }
        const geometry = await page.evaluate(() => {
          const pairs = [
            [".chambers-work-layout > .chambers-work-copy", ".chambers-work-frame"],
            [".chambers-team-copy", ".chambers-portrait-frame"],
            [".chambers-speaking-layout > div:last-child", ".chambers-speaking-frame"],
          ];
          return pairs.map(([copy, photo]) => {
            const a = document.querySelector(copy).getBoundingClientRect();
            const b = document.querySelector(photo).getBoundingClientRect();
            const section = document.querySelector(photo).closest("section");
            const heading = section.querySelector("h2").getBoundingClientRect();
            return [Math.abs(a.top - b.top), Math.abs(a.bottom - b.bottom), heading.bottom <= b.top ? 0 : heading.bottom - b.top];
          });
        });
        for (const pair of geometry) assert.ok(pair.every(delta => delta < 2), JSON.stringify(geometry));
      }
      await page.close();
    }

    const page = await pageFor({reducedMotion: "reduce"});
    await page.goto(base + "/appointment/");
    assert.equal(await page.locator("h1 [aria-hidden=true]").count(), 0);
    await page.getByRole("button", {name: "Continue"}).click();
    assert.equal(await page.locator("[aria-invalid=true]").count() > 0, true);
    await page.getByLabel("Practice area", {exact: true}).selectOption({label: "Commercial Litigation & Recovery"});
    await page.getByRole("radio", {name: "Phone"}).check();
    await page.getByRole("button", {name: "Continue"}).click();
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Preferred schedule");
    const date = page.getByLabel("Preferred date");
    const today = await date.getAttribute("min");
    await date.fill("2000-01-01");
    await page.getByLabel("Preferred time").fill("15:30");
    await page.getByRole("button", {name: "Continue"}).click();
    assert.equal(await date.getAttribute("aria-invalid"), "true");
    await date.fill(today);
    await page.getByRole("button", {name: "Continue"}).click();
    await page.getByLabel("Name", {exact: true}).fill("Test User");
    await page.getByRole("button", {name: "Review request"}).click();
    assert.equal(await page.getByLabel("Email").getAttribute("aria-invalid"), "true");
    await page.getByLabel("Email").fill("test@example.invalid");
    await page.getByRole("button", {name: "Review request"}).click();
    await page.getByRole("button", {name: "Edit schedule"}).click();
    assert.equal(await date.inputValue(), today);
    await page.getByRole("button", {name: "Continue"}).click();
    assert.equal(await page.getByLabel("Email").inputValue(), "test@example.invalid");
    await page.getByRole("button", {name: "Review request"}).click();
    assert.equal(await page.getByRole("button", {name: "Send appointment request"}).isDisabled(), true);
    assert.match(await page.locator("#appointment-unavailable").innerText(), /unavailable/);
    await page.close();

    // Intercept only inside this browser test. No request leaves the test browser.
    const integration = await pageFor({reducedMotion: "reduce"});
    await integration.route("**/appointment/", async route => {
      const response = await route.fetch();
      const html = (await response.text()).replace('data-approved="false" data-endpoint=""',
        'data-approved="true" data-endpoint="/api/appointment-test"');
      await route.fulfill({response, body: html});
    });
    const keys = [];
    await integration.route("**/api/appointment-test", async route => {
      const request = route.request();
      assert.equal(request.method(), "POST");
      assert.equal(request.postDataJSON().timezone, "Asia/Kolkata");
      keys.push(request.headers()["idempotency-key"]);
      await new Promise(resolve => setTimeout(resolve, 200));
      await route.fulfill({status: keys.length === 1 ? 503 : 200,
        json: keys.length === 1 ? {received: false} : {received: true, reference: "TEST-1"}});
    });
    await integration.goto(base + "/appointment/");
    await integration.getByLabel("Practice area", {exact: true}).selectOption({label: "Other"});
    await integration.getByRole("radio", {name: "Phone"}).check();
    await integration.getByRole("button", {name: "Continue"}).click();
    await integration.getByLabel("Preferred date").fill(today);
    await integration.getByLabel("Preferred time").fill("15:30");
    await integration.getByRole("button", {name: "Continue"}).click();
    await integration.getByLabel("Name", {exact: true}).fill("Test User");
    await integration.getByRole("textbox", {name: "Phone"}).fill("1234567890");
    await integration.getByRole("button", {name: "Review request"}).click();
    await integration.locator("[type=submit]").evaluate(button => { button.click(); button.click(); });
    await integration.getByText(/Receipt could not be confirmed/).waitFor();
    assert.equal(keys.length, 1);
    await integration.getByRole("button", {name: "Send appointment request"}).click();
    await integration.getByText(/confirmation is pending.*TEST-1/).waitFor();
    assert.equal(keys.length, 2);
    assert.ok(keys[0]);
    assert.equal(keys[0], keys[1]);
    await integration.close();

    const basic = await pageFor({javaScriptEnabled: false});
    await basic.goto(base + "/");
    assert.equal(await basic.locator("h1").isVisible(), true);
    assert.equal(await basic.getByRole("link", {name: "Schedule an appointment", exact: true}).isVisible(), true);
    await basic.goto(base + "/faqs/");
    const faq = basic.locator("main details").first();
    await faq.locator("summary").click();
    assert.notEqual(await faq.getAttribute("open"), null);
    await basic.close();

    assert.deepEqual(errors, []);
    console.log("Passed viewport, navigation, keyboard menu, form validation and state, disabled production submission, mocked retry and idempotency, reduced motion and no-JavaScript checks.");
  } finally { await browser.close(); }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
