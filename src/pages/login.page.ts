import { type Page } from "@playwright/test";
import * as OTPAuth from "otpauth";

export class LoginPage {
  constructor(private page: Page) {}

  private get usernameInput() {
    return this.page.locator('input[name="username"]');
  }

  private get passwordInput() {
    return this.page.locator('input[name="password"]');
  }

  private get submitButton() {
    return this.page.locator('button[type="submit"]');
  }

  private get totpInput() {
    return this.page.locator('input[name="tfa"], input[inputmode="numeric"]').first();
  }

  private get enterButton() {
    return this.page.getByRole("button", { name: /enter/i });
  }

  private get maybeLaterButton() {
    return this.page.getByRole("button", { name: /maybe later/i });
  }

  async navigate() {
    await this.page.goto("/sign-in");
  }

  async login(username: string, password: string, totpSecret?: string) {
    if (!this.page.url().includes("/sign-in")) {
      return;
    }

    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();

    if (totpSecret) {
      await this.handleTotpIfPresent(totpSecret);
    }
    await this.handlePasskeyPromptIfPresent();
  }

  private async handleTotpIfPresent(totpSecret: string) {
    const totp = this.totpInput;
    const loggedIn = this.page.waitForURL(/\/c(\/|$)/);

    const result = await Promise.race([
      totp.waitFor({ state: "visible" }).then(() => "totp" as const),
      loggedIn.then(() => "done" as const),
    ]);

    if (result === "done") return;

    const code = new OTPAuth.TOTP({
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: totpSecret,
    }).generate();

    await totp.click();
    await this.page.keyboard.type(code, { delay: 50 });
    await this.enterButton.click();
  }

  private async handlePasskeyPromptIfPresent() {
    const prompt = this.maybeLaterButton;
    const loggedIn = this.page.waitForURL(/\/c(\/|$)/);

    const result = await Promise.race([
      prompt.waitFor({ state: "visible" }).then(() => "prompt" as const),
      loggedIn.then(() => "done" as const),
    ]);

    if (result === "done") return;
    await prompt.click();
  }
}
