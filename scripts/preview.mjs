#!/usr/bin/env node
/**
 * Render README.md with GitHub's markdown stylesheet and screenshot it at
 * desktop and mobile widths in both themes.
 *
 * Usage: npm run preview -- [--themes light,dark] [--widths 1440,1024,768,390]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import MarkdownIt from "markdown-it";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, ".preview");
fs.mkdirSync(outDir, { recursive: true });

function option(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index !== -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const themes = option("themes", "light,dark").split(",").map((value) => value.trim());
const widths = option("widths", "1440,1024,768,390").split(",").map(Number);
const chrome =
  process.env.CHROME_PATH ||
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "/usr/bin/google-chrome");

const markdown = fs.readFileSync(path.join(root, "README.md"), "utf8");
const md = new MarkdownIt({ html: true, linkify: true });
const rendered = md.render(markdown);
const cssByTheme = {
  light: fs.readFileSync(path.join(root, "node_modules/github-markdown-css/github-markdown-light.css"), "utf8"),
  dark: fs.readFileSync(path.join(root, "node_modules/github-markdown-css/github-markdown-dark.css"), "utf8"),
};

const pages = {};
for (const theme of themes) {
  const pageBackground = theme === "dark" ? "#0d1117" : "#ffffff";
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="${pathToFileURL(`${root}/`).href}">
<title>README preview — ${theme}</title>
<style>
${cssByTheme[theme]}
html { background: ${pageBackground}; }
body { margin: 0; background: ${pageBackground}; }
.markdown-body { box-sizing: border-box; max-width: 894px; margin: 0 auto; padding: 28px 24px 48px; }
.markdown-body img { background: transparent; }
.markdown-body p:has(> picture), .markdown-body p:has(> a > picture) { margin: 0 0 16px; }
.markdown-body picture { display: block; margin: 0; }
.markdown-body picture img { display: block; width: 100%; height: auto; margin: 0; border-radius: 0; }
@media (max-width: 767px) { .markdown-body { padding: 16px 41px 32px; } }
</style>
</head>
<body><article class="markdown-body">${rendered}</article></body>
</html>`;
  pages[theme] = path.join(outDir, `readme-${theme}.html`);
  fs.writeFileSync(pages[theme], html, "utf8");
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--hide-scrollbars", "--force-color-profile=srgb"],
});

const report = [];
try {
  for (const theme of themes) {
    for (const width of widths) {
      const page = await browser.newPage();
      await page.setViewport({ width, height: 1000, deviceScaleFactor: 1 });
      await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme }]);
      await page.goto(pathToFileURL(pages[theme]).href, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);

      const info = await page.evaluate(() => {
        const images = [...document.querySelectorAll("article img")];
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollHeight: document.documentElement.scrollHeight,
          images: images.map((image) => ({
            src: image.currentSrc.split("/").pop(),
            loaded: image.complete && image.naturalWidth > 0,
            naturalWidth: image.naturalWidth,
            naturalHeight: image.naturalHeight,
            renderedWidth: Math.round(image.getBoundingClientRect().width),
            renderedHeight: Math.round(image.getBoundingClientRect().height),
          })),
          tablesOverflowing: [...document.querySelectorAll("article table")].filter(
            (table) => table.scrollWidth > table.parentElement.clientWidth + 1,
          ).length,
        };
      });

      const fileName = `readme-${theme}-${width}.png`;
      await page.screenshot({ path: path.join(outDir, fileName), fullPage: true });
      report.push({ theme, width, file: `.preview/${fileName}`, ...info });
      await page.close();
    }
  }
} finally {
  await browser.close();
}

fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
for (const row of report) {
  const broken = row.images.filter((image) => !image.loaded).length;
  const overflow = row.scrollWidth > row.clientWidth ? ` OVERFLOW ${row.scrollWidth}>${row.clientWidth}` : "";
  console.log(
    `${row.theme.padEnd(5)} ${String(row.width).padStart(4)}px  ${row.scrollHeight}px tall  images ${row.images.length - broken}/${row.images.length} loaded${overflow}${row.tablesOverflowing ? `  tables overflow: ${row.tablesOverflowing}` : ""}  → ${row.file}`,
  );
}
