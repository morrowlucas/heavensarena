const test = require("node:test");
const assert = require("node:assert/strict");
const harness = require("./harness.cjs");

function setup() {
  const h = harness();
  h.el("#help-dialog").open = true;
  h.run(`
    let attempts=0, sounds=[];
    window.webkitAudioContext=class {
      state="interrupted";
      async resume(){this.state="running";}
      async decodeAudioData(data){return data;}
    };
    fetch=async url=>({ok:++attempts!==1,arrayBuffer:async()=>url});
    playSfx=cue=>sounds.push(cue);
    playCrowd=cue=>{if(!crowdMuted && crowdBuffers[cue])sounds.push(cue);};
  `);
  return h;
}

test("interrupted audio resumes and Test sound retries only the missing clip", async()=>{
  const h=setup();
  const preview=h.el("#test-audio").onclick;
  await preview();
  assert.match(h.el("#audio-status").textContent,/retry/);
  assert.equal(h.run("sounds.join()"),"heavy");
  await preview();
  assert.equal(h.run("attempts"),3);
  assert.equal(h.run("sounds.join()"),"heavy,heavy,hit");
  h.run('mode="playing";crowdAudio.state="suspended";recoverSound()');
  assert.equal(h.run("crowdAudio.state"),"running");
  h.run('crowdAudio.state="closed";recoverSound()');
  assert.equal(h.run("crowdAudio.state"),"running");
});

test("sound preview respects independent mutes",async()=>{
  const h=setup();
  const preview=h.el("#test-audio").onclick;
  h.run("crowdMuted=sfxMuted=true");
  await preview();
  assert.equal(h.run("crowdAudio"),undefined);
  h.run("sfxMuted=false");
  await preview();
  h.run("sfxMuted=true;crowdMuted=false;attempts=1");
  await preview();
  assert.equal(h.run("sounds.join()"),"heavy,hit");
});

test("blocked playback offers a retry",async()=>{
  const h=setup();
  h.run('crowdMuted=true;window.webkitAudioContext.prototype.resume=async()=>{throw Error()}');
  await h.el("#test-audio").onclick();
  assert.match(h.el("#audio-status").textContent,/retry/);
  assert.equal(h.run("sounds.length"),0);
});
