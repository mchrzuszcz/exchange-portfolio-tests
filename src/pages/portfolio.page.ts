import { type Page, expect } from "@playwright/test";

export class PortfolioPage {
  constructor(private page: Page) {}

  private get totalValueLocator() {
    return this.page.locator('[role="status"]').first();
  }

  async goToPortfolio() {
    if (!this.page.url().includes("/portfolio")) {
      await this.page.getByRole("link", { name: "Portfolio" }).click();
      await this.page.waitForURL(/\/portfolio/);
    }
  }

  async getTotalValue(): Promise<string> {
    await expect(this.totalValueLocator).not.toBeEmpty();
    const raw = await this.totalValueLocator.textContent();
    return raw?.trim().replace(/\./g, "").replace(",", ".") ?? "";
  }

  async expectTotalValue(expected: string) {
    const actual = await this.getTotalValue();
    expect(actual).toBe(expected);
  }
}
