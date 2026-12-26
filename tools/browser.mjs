import { existsSync } from "node:fs";
import { chromium } from "playwright-core";

/**
 * The browser that prints the brochures and draws the sharing pictures. playwright-core is a dependency of this project, so the
 * version is the one in package-lock.json. It uses, in this order: CHROMIUM_PATH, Playwright's own Chromium (once:
 * npx playwright-core install chromium), or an installed Chrome.
 */
export async function browser() {
  const path = process.env.CHROMIUM_PATH;
  if (path) return chromium.launch({ executablePath: path });
  if (existsSync(chromium.executablePath())) return chromium.launch();
  try { return await chromium.launch({ channel: "chrome" }); } catch { throw new Error("No browser found. Run: npx playwright-core install chromium"); }
}
