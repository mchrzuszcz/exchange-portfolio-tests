import { chromium } from "playwright";
import dotenv from "dotenv";
import { BROWSER_DATA_DIR, BROWSER_LAUNCH_OPTIONS } from "./config";

dotenv.config();

async function setup() {
  console.log("=== Browser Setup ===\n");
  console.log("A browser window will open. Please:");
  console.log("  1. Log in with your credentials");
  console.log("  2. Complete any 2FA or device verification steps");
  console.log("  3. Confirm you can see your portfolio page");
  console.log("  4. Close the browser window\n");

  const context = await chromium.launchPersistentContext(BROWSER_DATA_DIR, {
    ...BROWSER_LAUNCH_OPTIONS,
    headless: false,
  });

  const page = context.pages()[0] || (await context.newPage());

  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
  });

  await page.goto(`${process.env.BASE_URL}/sign-in`);

  await page.waitForEvent("close", { timeout: 0 }).catch(() => {});
  await context.close();

  console.log("\nBrowser profile saved successfully.");
  console.log("You can now run the tests with: npm test");
}

setup().catch(console.error);
