const fs = require("node:fs");
const path = require("node:path");
const dest = path.join(__dirname, "dist");
fs.mkdirSync(dest, { recursive: true });
for (const file of [
  "index.html",
  "style.css",
  "game.js",
  "RESEARCH.md",
  "gon.png",
  "hisoka.png",
  "killua.png",
])
  fs.copyFileSync(path.join(__dirname, file), path.join(dest, file));
console.log("Static site built in dist/");
