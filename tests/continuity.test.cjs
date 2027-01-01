const test = require("node:test");
const assert = require("node:assert/strict");
const harness = require("./harness.cjs");

test("v1 careers survive guidance, a write and two reloads together", () => {
  const key = "nen-arena-careers-v1";
  const original = {
    version: 1,
    gon: { floor: 90, peak: 100, nen: true, jenny: 152, training: 2 },
    killua: { floor: 200, registered: false, jenny: 9000, flow: 1 },
    hisoka: {
      floor: 200, registered: true, master: true, masterFloor: 241,
      prepDay: 42, mastery: 1, jenny: 75000, owned: ["rose", "legacy"],
      color: "rose", future: { rank: 3 }
    }
  };
  const raw = JSON.stringify(original);
  const db = new Map([[key, raw]]);
  const first = harness(db);
  first.run('selected="hisoka"; refreshCareer()');
  assert.equal(db.get(key), raw);
  first.run('saveCareer({...careerFor(selected), lastReport:"Title defended"})');
  assert.equal(db.get(key + "-recovery-original"), raw);
  const written = db.get(key);
  const saved = JSON.parse(written);
  assert.deepEqual(saved.gon, original.gon);
  assert.deepEqual(saved.killua, original.killua);
  assert.equal(saved.hisoka.lastReport, "Title defended");
  for (const [field, value] of Object.entries(original.hisoka))
    assert.deepEqual(saved.hisoka[field], value, field);

  for (let reload = 0; reload < 2; reload++) {
    const h = harness(db);
    for (const id of ["gon", "killua", "hisoka"]) {
      const p = h.run(`selected="${id}"; refreshCareer(); careerFor(selected)`);
      for (const [field, value] of Object.entries(original[id])) {
        // Legacy IDs and unknown fields stay on disk, outside playable state.
        if (field !== "owned" && field !== "future")
          assert.equal(p[field], value, id + "." + field);
      }
      if (id === "killua") assert.match(h.el("#to-ring").textContent, /Register/);
      if (id === "hisoka") assert.equal(p.lastReport, "Title defended");
      assert.equal(db.get(key), written);
    }
  }
});
