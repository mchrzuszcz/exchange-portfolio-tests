import path from "path";

export const BROWSER_DATA_DIR = path.resolve(
  process.cwd(),
  ".browser-profile"
);

export const BROWSER_LAUNCH_OPTIONS = {
  channel: "chrome" as const,
  args: [
    "--disable-blink-features=AutomationControlled",
    "--disable-features=Translate,TranslateUI",
    "--disable-translate",
    "--lang=en",
    "--no-default-browser-check",
  ],
  viewport: { width: 1280, height: 720 },
};
