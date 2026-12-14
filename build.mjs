import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const js = (
  await build({
    entryPoints: ["main.jsx"],
    write: false,
    bundle: true,
    minify: true,
    legalComments: "inline",
    define: { "process.env.NODE_ENV": '"production"' },
  })
).outputFiles[0].text;
writeFileSync(
  "index.html",
  '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#5429b9"><meta name="apple-mobile-web-app-capable" content="yes"><title>Fitness Tracker</title><style>' +
    readFileSync("style.css", "utf8") +
    '</style><div id="root"></div><script>' +
    js.replaceAll("</script", "<\\/script") +
    "</script></html>",
);
