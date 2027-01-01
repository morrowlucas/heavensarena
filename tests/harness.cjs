const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
function harness(storage = new Map(), reduced = true) {
  const els = new Map();
  const gradient = { addColorStop() {} };
  const context = new Proxy(
    {
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
    },
    { get: (o, k) => o[k] || (() => {}) },
  );
  const el = (s) => {
    if (!els.has(s))
      els.set(s, {
        textContent: "",
        innerHTML: "",
        style: {},
        classList: { add() {}, remove() {} },
        hidden: false,
        open: false,
        dataset: {},
        isConnected: true,
        addEventListener() {},
        focus() { sandbox.document.activeElement = this; },
        getContext: () => context,
        showModal() {
          this.open = true;
        },
        close() {
          this.open = false;
        },
      });
    return els.get(s);
  };
  const sandbox = {
    document: {
      activeElement: null,
      querySelector: el,
      querySelectorAll: () => [],
      addEventListener() {},
      hidden: false,
    },
    window: {},
    crypto: require("node:crypto"),
    navigator: { locks: { request: (_, fn) => { fn(); return Promise.resolve(); } } },
    localStorage: {
      removeItem: key => storage.delete(key),
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
    matchMedia: () => ({ matches: reduced }),
    addEventListener() {},
    requestAnimationFrame() {},
    performance: { now: () => 0 },
    console,
    Math: Object.create(Math),
  };
  vm.createContext(sandbox);
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../game.js"), "utf8"),
    sandbox,
  );
  return { run: (s) => vm.runInContext(s, sandbox), els, el };
}
module.exports = harness;
