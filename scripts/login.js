import { getBrowser } from "../src/managers/manager-browser.js";

const PROBE = "https://artfight.net/attack/1";
const WAIT_MS = 15 * 60 * 1000;

/** Logged out, ArtFight redirects every attack page to /login. */
async function isLoggedIn(browser) {
  const page = await browser.newPage();
  try {
    const response = await page.goto(PROBE, { waitUntil: "domcontentloaded", timeout: 20000 });
    // A Cloudflare challenge answers 403 without redirecting.
    return response.status() !== 403 && new URL(page.url()).pathname.startsWith("/attack/");
  } catch {
    return false;
  } finally {
    await page.close();
  }
}

const isLoginPage = (page) => new URL(page.url()).pathname.startsWith("/login");

const browser = await getBrowser();

if (!process.argv.includes("--check")) {
  const page = await browser.newPage();
  await page.goto("https://artfight.net/login", { waitUntil: "domcontentloaded" });
  console.log("Log in to ArtFight in the Chrome window, with \"Remember me\" ticked. Leave the window open.");

  const deadline = Date.now() + WAIT_MS;
  while (isLoginPage(page) || !(await isLoggedIn(browser))) {
    if (Date.now() > deadline) {
      console.error("No login within 15 minutes.");
      process.exit(1);
    }
    await page.waitForTimeout(3000);
  }

  // Chrome writes its cookies out on close; the check below then reads them back from disk.
  await browser.close();
  process.exit(0);
}

const loggedIn = await isLoggedIn(browser);
await browser.close();
console.log(loggedIn ? "The saved login works." : "The saved login doesn't work.");
process.exit(loggedIn ? 0 : 1);
