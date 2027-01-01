const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("the only on-screen version matches the release workflow's VERSION tag", () => {
  const read = file => fs.readFileSync(path.join(__dirname,"..",file),"utf8");
  const version = read("VERSION").trim();
  const html = read("index.html");
  assert.match(version,/^v\d+\.\d+\.\d+(?:-rc\.\d+)?$/);
  const label = html.match(/<small id="build-version">([^<]+)<\/small>/)?.[1];
  assert.equal(label,version==="v0.9.0-rc.2" ? "M3e preview · "+version : version);
  assert.deepEqual(html.match(/v\d+\.\d+\.\d+(?:-rc\.\d+)?/g),[version]);
});
