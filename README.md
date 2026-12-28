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


## Tower career

Choose Play tower career to start on floor 1. A placement win skips to floor 10, 30 or 50 based on performance. Below floor 200, wins pay Jenny and move you up ten floors. Losses drop you one class. Reach floor 100 to unlock Nen permanently for that fighter. Rivals start using Nen at floor 100.

At floor 200, wins earn prestige instead of Jenny and count toward qualification, with ten wins needed to challenge a Floor Master. A fourth qualifying loss sends you back to floor 190. A Floor Master win awards the title and five prestige. Tier prizes between the manga examples, placement thresholds, prestige and gear prices are game rules.

Career progress saves after each completed bout and purchase, separately for each fighter on the current browser. Reopening the game returns you to your last selected mode and fighter. Jenny buys aura colors and three Nen lessons. Exhibition and training use the full move set and keep career progress separate.
