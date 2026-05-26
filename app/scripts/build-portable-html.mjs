import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(scriptDir, "..");
const distDir = path.join(appDir, "dist");
const indexPath = path.join(distDir, "index.html");
const outputPath = path.join(distDir, "report.html");

function distFilePath(assetRef) {
  return path.join(distDir, assetRef.replace(/^\.?\//, ""));
}

function escapeInlineStyle(css) {
  return css.replace(/<\/style/gi, "<\\/style");
}

let html = await readFile(indexPath, "utf8");

html = html.replace(/<link rel="icon"[^>]*>\s*/g, "");
html = html.replace(/<link rel="modulepreload"[^>]*>\s*/g, "");

const stylesheetMatches = [...html.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)];
for (const match of stylesheetMatches) {
  const css = await readFile(distFilePath(match[1]), "utf8");
  html = html.replace(match[0], `<style>\n${escapeInlineStyle(css)}\n</style>`);
}

const scriptMatches = [...html.matchAll(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g)];
for (const match of scriptMatches) {
  const js = await readFile(distFilePath(match[1]), "utf8");
  const encodedJs = Buffer.from(js, "utf8").toString("base64");
  html = html.replace(
    match[0],
    `<script type="module" src="data:text/javascript;base64,${encodedJs}"></script>`
  );
}

await writeFile(outputPath, html);
console.log(`Portable report written to ${path.relative(appDir, outputPath)}`);
