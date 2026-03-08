import { test as base, type Page } from "@playwright/test";
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { BROWSER_DATA_DIR, BROWSER_LAUNCH_OPTIONS } from "./config";

export type Credentials = {
  username: string;
  password: string;
  totpSecret?: string;
  expectedPortfolioValue: string;
};

type TestFixtures = {
  persistentPage: Page;
  credentials: Credentials;
};

function disableChromeTranslate() {
  const prefsPath = path.join(BROWSER_DATA_DIR, "Default", "Preferences");
  try {
    const raw = fs.existsSync(prefsPath)
      ? JSON.parse(fs.readFileSync(prefsPath, "utf-8"))
      : {};
    raw.translate = { enabled: false };
    raw.translate_blocked_languages = ["en"];
    fs.mkdirSync(path.dirname(prefsPath), { recursive: true });
    fs.writeFileSync(prefsPath, JSON.stringify(raw));
  } catch {
    // ignore — profile may not exist yet
  }
}

function validateEnv() {
  const { USERNAME, PASSWORD } = process.env;
  if (!USERNAME || !PASSWORD) {
    throw new Error(
      "Missing required env vars. Copy .env.example to .env and fill in your credentials."
    );
  }
}

export const test = base.extend<TestFixtures>({
  credentials: async ({}, use) => {
    validateEnv();
    await use({
      username: process.env.USERNAME!,
      password: process.env.PASSWORD!,
      totpSecret: process.env.TOTP_SECRET || undefined,
      expectedPortfolioValue: process.env.EXPECTED_PORTFOLIO_VALUE!,
    });
  },

  persistentPage: async ({}, use) => {
    disableChromeTranslate();

    const context = await chromium.launchPersistentContext(BROWSER_DATA_DIR, {
      ...BROWSER_LAUNCH_OPTIONS,
      headless: process.env.HEADLESS === "1",
      locale: "en-US",
    });

    const page = context.pages()[0] ?? (await context.newPage());

    await page.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => false });
    });

    await use(page);
    await context.close();
  },
});

export { expect } from "@playwright/test";
