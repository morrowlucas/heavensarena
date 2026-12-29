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

The game opens in Tower Career. New fighters start on floor 1. Use Switch to exhibition for standalone matches. A placement win skips to floor 10, 30 or 50 based on performance. Below floor 200, wins pay Jenny and move you up ten floors. Losses drop you one class. Reach floor 100 to unlock Nen permanently for that fighter. Rivals start using Nen at floor 100.

At floor 200, wins earn prestige instead of Jenny and count toward qualification, with ten wins needed to challenge a Floor Master. A fourth qualifying loss disqualifies you and requires a fresh placement bout. A Floor Master win awards the title and five prestige. Tier prizes between the manga examples, placement thresholds, prestige and gear prices are game rules.

Career progress saves after each completed bout and purchase, separately for each fighter on the current browser. Reopening the game returns you to Tower Career with your last selected fighter. Jenny buys cosmetics and skill ranks. Exhibition and training use the full move set and keep career progress separate.

New opponents and venues appear on floor 10, 50, 100, 150 and 200. The registration hall and Floor Master challenge have separate arenas. Rivals use different movement speeds, strike ranges, and Nen techniques. The floor 200 qualifying roster rotates through 13 opponents.

### Floor rules checked against the manga

- Placement begins on floor 1 with three minutes to score a knockout. The referee assigns a floor based on performance. The game offers placements to floors 10, 30 or 50 and pays 152 Jenny for the bout. [Chapter 44](https://hunterxhunter.telepedia.net/wiki/Chapter_44) and [chapter 45](https://hunterxhunter.telepedia.net/wiki/Chapter_45).
- The lower divisions advance or drop a fighter by ten floors. Floor 100 opens the private training room. Regulation lower-division bouts have three three-minute rounds. Clean hits score one point, critical hits two, and a knockdown adds one. In the game, damage sets the hit category and a strong hit can knock the opponent down. [Chapter 45](https://hunterxhunter.telepedia.net/wiki/Chapter_45).
- Register on the day you arrive at floor 200. The preparation window is 90 in-game days and resets after each bout. Time only advances when you choose to rest, so a saved career can be resumed without a real-world deadline. The 200s permit weapons and pay no prize money. Ten wins before four losses qualify you to challenge a Floor Master on one of floors 230–250. A win claims that floor and records Battle Olympia eligibility. [Chapter 47](https://hunterxhunter.telepedia.net/wiki/Chapter_47), [chapter 49](https://hunterxhunter.telepedia.net/wiki/Chapter_49), and [episode 34 transcript](https://www.springfieldspringfield.co.uk/view_episode_scripts.php?episode=s01e34&tv-show=hunter-x-hunter-2011).
- The campaign ends at the Floor Master title, with Battle Olympia eligibility displayed. The tournament itself is outside this campaign. Nen remains permanently unlocked from floor 100 as a game progression choice, including on demotion. Opponents, arena art, Jenny interpolation, cosmetics, and prestige values are original to this game.

### Local shop and combat update

Tower Career offers nine aura palettes and eight movement trails. Starlight requires three prestige. At floor 100, invest Jenny in Aura efficiency and Footwork to unlock Steady Ten and Quiet breath. Learning both opens Ren mastery. Each fighter saves their own skills and cosmetics.

For the same local save, always open http://localhost:4173 in the same browser profile. Browser storage on localhost is separate from storage on the published site.
