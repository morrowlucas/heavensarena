const fs = require("node:fs");
const path = require("node:path");

// Public filenames are stable across legacy snapshots and release ZIPs.
function sourcePath(name) {
  if (/\.(png|jpg)$/.test(name)) return "assets/images/" + name;
  if (name.endsWith(".wav")) return "assets/audio/" + name;
  if (name==="ARTWORK.md" || name==="RESEARCH.md") return "docs/" + name;
  return name;
}

function sourceFile(root, name) {
  const relative = sourcePath(name);
  if (relative !== name) {
    for (const dir of relative.startsWith("docs/") ? ["docs"] : ["assets", path.dirname(relative)]) {
      if (!fs.lstatSync(path.join(root,dir)).isDirectory())
        throw Error("Invalid asset directory: " + dir);
    }
  }
  return path.join(root,relative);
}

module.exports = {sourcePath,sourceFile};
