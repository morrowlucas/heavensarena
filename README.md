# NEN / Heaven's Arena

An unofficial Hunter × Hunter browser arena game. Three playable fighters, nine abilities, Ten/Ren/Zetsu stance switching, AI opponents, a three-match exhibition, training, touch controls, and a research-backed Nen codex.

## Play locally

Requires Node.js 20+; no dependencies or package manager needed.

```sh
node server.js
```

Open http://localhost:4173. Use the local server for sprite loading, or open the standalone edition in a browser. The game itself needs no network access; optional Google Fonts have system fallbacks.

## Controls

A/D or left/right: move. W/up: jump. J: strike. K/L/I: fighter abilities. Space: dodge. Q: cycle Ten → Ren → Zetsu. F: shift Ryu between balanced, attack and guard. Gold shows attack and blue shows guard. The 80% focus presets increase or decrease damage dealt and received by 20%. Zetsu suppresses the split. P: pause. Use RESET to leave training or restart. Changing characters and training mode happens between matches. Touch controls appear on narrow screens.

Clean hits score 1, powerful hits score 2. Win at 10 points or a knockout. At 90 seconds, points decide, then health; exact ties draw. Win three matches to finish an exhibition run. Total wins are saved locally when browser storage is available.

## Verify and build

```sh
node --test tests/game.test.cjs
node build.js
```

The deployable site is in dist/. netlify.toml configures the build and publish directory. For Netlify manual upload, upload the contents of dist/.

## GitHub / Netlify

Push this directory as a repository, then connect that repository to Netlify. The configuration requires no secrets and no framework preset. A GitHub Actions workflow runs tests and builds the site.

See RESEARCH.md for sources, canon distinctions, and intentional simplifications. Character art uses three supplied PNGs. No anime footage or audio is bundled.
