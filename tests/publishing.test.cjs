const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const os=require("node:os");
const build=require("../build.js"),serve=require("../server.js"),files=require("../public-files.js");
const {sourcePath}=require("../source-path.js");
function temporary(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"nen-public-"));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  return root;
}
test("build verifies the manifest and rejects stale files, links and empty sources",t=>{
  const root=temporary(t);
  for(const f of files){
    const file=path.join(root,sourcePath(f));
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,f);
  }
  build(root);
  const dist=path.join(root,"dist");
  assert.deepEqual(fs.readdirSync(dist).sort(),[...files].sort());
  for(const f of files) assert.equal(fs.readFileSync(path.join(dist,f),"utf8"),f);
  fs.renameSync(path.join(root,"assets"),path.join(root,"original"));
  fs.symlinkSync(path.join(root,"original"),path.join(root,"assets"));
  assert.throws(()=>build(root),/Invalid asset directory/);
  fs.unlinkSync(path.join(root,"assets"));
  fs.renameSync(path.join(root,"original"),path.join(root,"assets"));
  fs.writeFileSync(path.join(dist,"private.txt"),"private");
  assert.throws(()=>build(root),/Unexpected/);
  fs.unlinkSync(path.join(dist,"private.txt"));
  fs.writeFileSync(path.join(root,"index.html"),"");
  assert.throws(()=>build(root),/Invalid/);
  fs.unlinkSync(path.join(dist,"game.js"));
  fs.symlinkSync(path.join(root,"game.js"),path.join(dist,"game.js"));
  assert.throws(()=>build(root),/Unexpected/);
});
test("preview accepts public GET and HEAD only and refuses metadata and symlinks",async t=>{
  const root=temporary(t);
  fs.writeFileSync(path.join(root,"index.html"),"ok");
  fs.writeFileSync(path.join(root,"AGENTS.md"),"private");
  fs.symlinkSync(path.join(root,"AGENTS.md"),path.join(root,"game.js"));
  function request(url,method="GET"){
    return new Promise(resolve=>serve({url,method},{
      writeHead(status){this.status=status;return this},
      end(data){resolve([this.status,data?.toString()])}
    },root));
  }
  for(const f of files.filter(f=>sourcePath(f)!==f)){
    const file=path.join(root,sourcePath(f));
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,f);
    for(const url of ["/"+f,"/"+sourcePath(f)])assert.deepEqual(await request(url),[200,f]);
  }
  assert.equal((await request("/assets/images/AGENTS.md"))[0],404);
  fs.writeFileSync(path.join(root,"docs","KANBAN.md"),"private");
  assert.equal((await request("/docs/KANBAN.md"))[0],404);
  fs.renameSync(path.join(root,"docs"),path.join(root,"notes"));
  fs.symlinkSync(path.join(root,"notes"),path.join(root,"docs"));
  assert.equal((await request("/RESEARCH.md"))[0],404);
  fs.renameSync(path.join(root,"assets"),path.join(root,"old"));
  fs.symlinkSync(path.join(root,"old"),path.join(root,"assets"));
  assert.equal((await request("/assets/images/gon.png"))[0],404);
  assert.deepEqual(await request("/?v=1"),[200,"ok"]);
  assert.deepEqual(await request("/index.html","HEAD"),[200,undefined]);
  assert.equal((await request("/","POST"))[0],405);
  assert.equal((await request("/%"))[0],400);
  for(const url of ["/game.js","/AGENTS.md","/.git/config","/tests/climb.cjs","/server.js","/dist/index.html"])
    assert.equal((await request(url))[0],404);
});
