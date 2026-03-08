import { test } from "../src/fixtures";
import { LoginPage } from "../src/pages/login.page";
import { PortfolioPage } from "../src/pages/portfolio.page";

test.describe("Portfolio", () => {
  test("should display correct total portfolio value after login", async ({
    persistentPage: page,
    credentials,
  }) => {
    const loginPage = new LoginPage(page);
    const portfolioPage = new PortfolioPage(page);

    await loginPage.navigate();
    await loginPage.login(
      credentials.username,
      credentials.password,
      credentials.totpSecret
    );

    await portfolioPage.goToPortfolio();
    await portfolioPage.expectTotalValue(credentials.expectedPortfolioValue);
  });
});
