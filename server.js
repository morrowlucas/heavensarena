const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const files = require("./public-files.js");
const {sourcePath,sourceFile} = require("./source-path.js");
const routes = new Map();
for (const name of files) {
  routes.set(name,name);
  routes.set(sourcePath(name),name);
}
const types = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".wav": "audio/wav",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
};
function serve(req, res, root = __dirname) {
    if (!["GET","HEAD"].includes(req.method)) return res.writeHead(405,{Allow:"GET, HEAD"}).end();
    let pathname;
    try {
      pathname = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
    } catch {
      res.writeHead(400).end();
      return;
    }
    const name = routes.get(pathname === "/" ? "index.html" : pathname.slice(1));
    if (!name) return res.writeHead(404).end();
    let file;
    try { file = sourceFile(root,name); }
    catch { return res.writeHead(404).end(); }
    fs.open(file,fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW, (err, fd) => {
      if (err) return res.writeHead(404).end();
      fs.readFile(fd, (error, data) => {
        fs.close(fd, () => {});
        if (error) return res.writeHead(404).end();
        res.writeHead(200, {
          "Content-Type": types[path.extname(file)] || "application/octet-stream",
          "X-Content-Type-Options":"nosniff",
          "Content-Length":data.length,
        });
        res.end(req.method === "HEAD" ? undefined : data);
      });
    });
}
if (require.main === module) {
  const port = Number(process.env.PORT) || 4173;
  http.createServer(serve).listen(port,"127.0.0.1",()=>console.log("Nen Arena: http://localhost:"+port));
}
module.exports = serve;
