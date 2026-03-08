# Exchange QA Automation

Browser-based acceptance tests for a cryptocurrency exchange platform. Validates portfolio value after successful authentication.

## Tech Stack

- **TypeScript** + **Playwright**
- Page Object Model with fluent assertions
- Persistent browser profile for device trust
- TOTP-based 2FA support (optional)

## Prerequisites

- **Node.js** 18+
- **Google Chrome** installed (tests use real Chrome to avoid bot detection)
- An account on the exchange platform

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your account details:

| Variable | Description | Required |
|---|---|---|
| `BASE_URL` | Base URL of the exchange platform | Yes |
| `USERNAME` | Account email or username | Yes |
| `PASSWORD` | Account password | Yes |
| `TOTP_SECRET` | TOTP secret key for 2FA (from authenticator setup). Leave empty if 2FA is not enabled on the account. | No |
| `EXPECTED_PORTFOLIO_VALUE` | Expected portfolio value, e.g. `0.00`, `1234.56` | Yes |

> `EXPECTED_PORTFOLIO_VALUE` uses dot as decimal separator regardless of the platform's locale.

### 3. Browser setup (one-time)

The platform requires device approval for new browsers. Run the setup script to register your browser profile:

```bash
npm run setup
```

A Chrome window will open. Complete these steps manually:

1. Log in with your credentials
2. Complete 2FA / device verification if prompted
3. Confirm you can see the portfolio page
4. Close the browser window

The session is saved in `.browser-profile/` and reused by test runs.

> Re-run `npm run setup` if the session expires or tests fail with authentication errors.

### 4. Run tests

```bash
npm test
```

## Running on Linux (headless)

The platform uses Cloudflare bot protection that blocks headless browsers. To run on a headless Linux server, use `xvfb` — a virtual framebuffer that provides a fake display so Chrome runs in headed mode without a physical screen.

```bash
# Install Chrome and xvfb
sudo apt-get update
sudo apt-get install -y google-chrome-stable xvfb

# Install dependencies
npm install

# One-time setup (needs display — use xvfb)
xvfb-run npm run setup

# Run tests
xvfb-run npm test
```

> On Alpine Linux, use `chromium` package instead of `google-chrome-stable` and install `xvfb-run` via `apk add xvfb-run`.

## Other run modes

```bash
npm run test:headless   # Native headless (no xvfb needed, but may be blocked by Cloudflare)
npm run test:debug      # Step-by-step with Playwright Inspector
```

## Project Structure

```
src/
  config.ts              # Browser launch configuration
  fixtures.ts            # Playwright fixtures — persistent Chrome context + credentials
  setup.ts               # One-time browser registration script
  pages/
    login.page.ts        # Login page object (credentials + TOTP)
    portfolio.page.ts    # Portfolio page object with assertions
tests/
  portfolio.spec.ts      # Portfolio value acceptance test
.env.example             # Environment template
playwright.config.ts     # Test runner configuration
```

## Design Decisions

- **Persistent browser profile** — the platform requires device approval for unrecognized browsers. A persistent Chrome profile (`launchPersistentContext`) is registered once via `npm run setup` and reused across test runs, matching real user behavior.

- **Real Chrome over Playwright Chromium** — the platform disables form controls in detected automation browsers. Using `channel: "chrome"` with WebDriver flag suppression avoids this.

- **Virtual framebuffer for headless Linux** — instead of running Chrome in native headless mode (which Cloudflare detects and blocks), `xvfb-run` provides a virtual display. Chrome runs in full headed mode but renders to memory, making it indistinguishable from a real browser session.

- **Race-based login flow** — after submitting credentials, the login page object uses `Promise.race` to handle optional steps (TOTP, passkey prompt) without waiting for fixed timeouts. Whichever comes first — the next prompt or a redirect to the dashboard — wins. This keeps login fast (~1s when session is cached) regardless of which steps the platform requires.

- **TOTP generation** — 2FA codes are generated at runtime from the secret key, eliminating manual authenticator interaction during test execution. If the account does not use TOTP, leave `TOTP_SECRET` empty.

- **Fixtures for dependency injection** — test credentials and the browser context are provided via Playwright fixtures. Tests declare what they need (`persistentPage`, `credentials`), keeping spec files free of infrastructure concerns. Environment validation happens automatically when fixtures are created.

- **Page Object Model with fluent assertions** — page interactions and assertions are encapsulated in page objects (e.g. `portfolioPage.expectTotalValue("0.00")`), keeping tests declarative and easy to maintain.
