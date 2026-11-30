// Screenshot parts of a built long-read page to check them.
// Usage:
//   node shots.js <preview.html> --out <dir> [--width 1280] [--scheme light|dark]
//     [--anchors id1,id2]          viewport shots scrolled to each heading id
//     [--figures 1,3]              element shots of the nth figure.diagram (1-based)
//     [--select "css selector"]    element shot of each match
const path = require("path");
const fs = require("fs");
const puppeteer = require(path.join(process.env.HOME, ".cache/mermaid-cli-11/node_modules/puppeteer"));

const args = process.argv.slice(2);
const option = (flag, fallback) => { const index = args.indexOf(flag); return index >= 0 ? args[index + 1] : fallback; };
const page = path.resolve(args[0]);
const out = path.resolve(option("--out", "shots"));
const width = Number(option("--width", "1280"));
const scheme = option("--scheme", "light");
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const tab = await browser.newPage();
  await tab.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }, { name: "prefers-reduced-motion", value: "reduce" }]);
  await tab.setViewport({ width, height: width < 700 ? 844 : 900 });
  await tab.goto(`file://${page}`, { waitUntil: "load" });
  const written = [];
  for (const id of (option("--anchors", "") || "").split(",").filter(Boolean)) {
    await tab.evaluate((target) => { const el = document.getElementById(target); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60); }, id);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const file = path.join(out, `${width}-${scheme}-${id}.png`);
    await tab.screenshot({ path: file });
    written.push(file);
  }
  const figures = await tab.$$("figure.diagram");
  for (const number of (option("--figures", "") || "").split(",").filter(Boolean).map(Number)) {
    const file = path.join(out, `${width}-${scheme}-figure-${number}.png`);
    await figures[number - 1].screenshot({ path: file });
    written.push(file);
  }
  const selector = option("--select", null);
  if (selector) {
    const matches = await tab.$$(selector);
    for (const [index, element] of matches.entries()) {
      const file = path.join(out, `${width}-${scheme}-select-${index + 1}.png`);
      await element.screenshot({ path: file });
      written.push(file);
    }
  }
  const scrollWidth = await tab.evaluate(() => document.documentElement.scrollWidth);
  console.log(`page scroll width ${scrollWidth} at viewport ${width}${scrollWidth > width ? " (horizontal overflow)" : ""}`);
  console.log(written.join("\n"));
  await browser.close();
})();
