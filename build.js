const fs = require("node:fs");
const path = require("node:path");
const dest = path.join(__dirname, "dist");
fs.mkdirSync(dest, { recursive: true });
for (const file of [
  "index.html",
  "style.css",
  "game.js",
  "RESEARCH.md",
  "rooms-east.png", "rooms-west.png", "rooms-north.png",
  "concourse.png",
  "residents.png",
  "gon.png",
  "hisoka.png",
  "killua.png",
  "ARTWORK.md",
  "rival-heads.png",
  "rival-fighters.png",
  "crowd-hit.wav",
  "crowd-ko.wav",
  ...[
    "industrial",
    "gym",
    "courtyard",
    "skyline",
    "prism",
    "observatory",
    "crown",
  ].map((key) => "tower-" + key + ".jpg"),
])
  fs.copyFileSync(path.join(__dirname, file), path.join(dest, file));
console.log("Static site built in dist/");
