const fs = require("node:fs");
const path = require("node:path");
const files = require("./public-files.js");
function build(root = __dirname) {
  const dest = path.join(root, "dist");
  if (!fs.existsSync(dest)) fs.mkdirSync(dest);
  if (!fs.lstatSync(dest).isDirectory()) throw Error("Expected a real dist directory");
  for (const entry of fs.readdirSync(dest, {withFileTypes:true})) {
    if (!files.includes(entry.name) || !entry.isFile() || fs.lstatSync(path.join(dest,entry.name)).nlink !== 1)
      throw Error("Unexpected build output: " + entry.name);
  }
  for (const name of files) {
    const source = path.join(root,name), output = path.join(dest,name);
    if (!fs.lstatSync(source).isFile() || !fs.statSync(source).size)
      throw Error("Invalid public file: " + name);
    fs.copyFileSync(source,output);
    if (!fs.readFileSync(source).equals(fs.readFileSync(output)))
      throw Error("Build mismatch: " + name);
  }
}
if (require.main === module) {
  build();
  console.log("Verified static site in dist/");
}
module.exports = build;
