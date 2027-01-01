# Technical architecture

`public-files.js` lists published filenames. `source-path.js` maps them to source folders including `docs/` for ARTWORK.md and RESEARCH.md. The preview server accepts both layouts and rejects linked asset directories. The build rewrites JS and CSS paths for the existing flat distribution.

## M4b · Rival notebook · PR #12

resolveAction marks the ranked match when a physical signature or primary Nen attack executes. Settlement adds optional sawPrimary and event fields to the newest recent record in the existing checkpoint. lastEncounter checks the tracked bout count and looks up a roster entry. Practice enables the opponent AI only for enemy.rematch and leaves careerMatch null.

## M4a · Outfitter preview · PR #11

trialOptions derives next ranks from skillLock and eligible. trialComparison uses effectiveAbility, dodgeCost and auraRate. The temporary practice fighter alone receives the trial ranks via applyTraining. leaveTrial clears the marker before the normal training exit reconstructs the saved build. The fitting room temporarily points the renderer at its own canvas and restores the context in finally. It uses the existing fighter and trail painters on demand without a second animation loop. trainingMargin reads prices, acquired levels and future prizeFor payouts.

## M3e · Career records and release readiness · PR #10

Each fighter has ephemeral rankedUses counters. At finish, recordBout derives a new snapshot without mutating the previous baseline. saveCareer writes optional rankedRecord version 1 with the existing settlement. It stores through (career bout number), outcomes, wins by method, streaks, total prizes, seven technique counts, per-rival totals and eight results. Other writes retain the nested record by merging existing fields. No second storage key or migration on read. A gap after play on older clients invalidates the current streak until a new tracked result.

The shared hip calculation also positions jumping kick sparks. Portrait framing skips unchanged style writes. Device rotation uses the interruption path. Preview request IDs cancel stale asynchronous audio tests.

## v0.9.0-rc.2 · M3d stabilization

strikeReach uses the existing punch countdown. delayCounter reads prior attack history during respond. interruptSession clears lobby movement, combat holds and crowd playback on blur, pagehide and hidden documents. Paused input cannot queue a movement. Backdrop caching retains three canvases and rival frames evict one oldest entry at 24. The ?profile panel reports load time, 120-frame intervals and an RGBA size estimate for these two caches only.

## v0.9.0-rc.1

Rehearsal holds the finished bout in memory. It never replays finish or writes a new career record. VERSION selects the RC. The release workflow tests and packages the public allowlist on release branches. On main a version change publishes a prerelease with checksum and release notes.

## Verified baseline

M2a adds abilityCues, soundShapes, defended, attackName and resultDetails in game.js. resolve preserves the attack name for the duration of the action and projectiles carry attribution across ticks. drawHunterCel draws cached Path2D outlines into a double-resolution lighting layer. The ring uses a 1200 × 560 world and a 1.5× backing buffer on high-density screens. Camera framing uses world dimensions. Only visual positions feed the Gum tether. Rendering never sets combat range or damage.

- Static HTML, CSS and one classic, strict JavaScript script. Browser DOM, Canvas 2D, requestAnimationFrame, keyboard and pointer events, Web Audio and localStorage. No framework, package dependencies, bundler, database, identity provider, application API or online match server. CSS imports Barlow Condensed and DM Sans from Google with fallback fonts.
- package.json requires Node 20+. Local audit used 24.24.0. server.js serves the public-files.js manifest on 127.0.0.1 using PORT or 4173. It supplies MIME types, rejects malformed paths and limits requests to GET and HEAD and refuses final symlinks on macOS/Linux. Use it only for development.
- build.js copies 24 explicit files into dist, including ARTWORK.md and RESEARCH.md. It checks each copy byte for byte. Unexpected files or linked outputs stop the build without removing anything. Build in a clean disposable checkout and compare output against the list. Never publish the project directory. The separate standalone HTML in the parent directory is outside this build.
- .github/workflows/check.yml runs checkout v4, setup-node v4, node --test tests/*.test.cjs and node build.js on Ubuntu with Node 22 for pushes and pull requests. M1 changes have been tested locally. There is no deployment step.
- Development and verification are local. Every push to `main`, including a merged pull request, automatically deploys to [hxh.addisonserver.com](https://hxh.addisonserver.com/). The source map below refers to the pre-M1 checkout.

## Source map at ab1a22c

| File or game.js lines | Responsibility and handoff |
|---|---|
| index.html, style.css | Console, navigation, sheets, dual canvases, HUD and controls. Later viewport rules override earlier styles. |
| 3–521 | FIGHTERS move tuples, venues, style profiles, signature forms, conditions and seats. towerBout selects the encounter. |
| 522–914 | Items, prerequisites, disciplines, career validation, storage and result functions. |
| 915–1460 | Lobby navigation, conversations, scenery, room visibility and career display. |
| 1461–2027 | Fighter state, audio, reset/start, mode transitions, storage mutations, roster, shop, pause, Codex. |
| 2028–2600 | Output, input, attacks, responses, hit validation, score and effects. |
| 2601–3406 | Attack art, per-fighter timers and movement, AI, collisions, round end, finish, HUD. |
| 3407–5721 | Sprite loading, art processing, pose drawing, arena layers, crowd, camera and cinematic effects. |
| 5722–5800 | Frame scheduling, startup asset gates and read-only window.NenArena.snapshot diagnostics. |

loop caps elapsed time at 80 ms, subdividing into steps at most 1/120 s. Entrance and hit pause interrupt normal advancement. tick updates fighters, AI, movement and projectiles, then resolves outcomes. finish commits ranked results before celebration. The browser loop uses variable substeps. The harness runs a fixed 1/120 s and mocks DOM, audio absence, storage and drawing. Random decisions and presentation share runtime state. Identical inputs across refresh rates have no established replay guarantee.

## Incremental changes proposed

1. Implemented in M1 — game.js readCareers, loadCareers, saveCareer, flushCareers and commitPending coordinate v1 writes. The active snapshot, last-read baseline and pending fighter set stay in memory. Web Locks serialize a synchronous read/compare/write section across cooperating tabs. Tests mock the grant and also exercise queued callbacks. See [security](SECURITY.md).
2. M2b — startLesson reuses #spar and reset. The practice-only T input marks a strike as a counter for normal hit resolution. No session hints persist.  ABILITY_DATA is the shared base record for all nine character moves. effectiveAbility applies aura discounts and specialty upgrades; abilityAvailability reports Nen, weapon, stance, cooldown and aura locks. movesFor and techniqueCost consume effective values. Codex entries reuse the same effective reader and Gyo/Ko/Ken/En records come from disciplines. No save-format or combat-balance change.
3. When touched, isolate timing and outcome calculation from DOM updates. Record input tick and seeded random streams separately from visual effects. Require replay agreement before considering a server. No rewrite, hosting move or new dependency is necessary for the first milestone.
4. Measure cold load and frame times before optimizing. Default requests include about 11 MiB of lobby and room PNGs plus fighters and stages. Load needed rooms first if measurements justify it. Test missing sprites, retry and slow network. Consolidate overridden CSS only with viewport evidence.

## M3b local combat and input pass

loadInterior shares one pending request per paired sheet and retries failed reads on re-entry. heldInputs tracks each physical key and pointer separately. The profile query enables local timing samples.

5. M3a `careerGuidance` is a read-only presentation over the existing `towerBout` and career profile. The lobby recap uses `lastReport`; `finish` uses `careerResult` output and current milestone state. Dismissing onboarding only changes an in-memory flag. No career key, save schema, progression calculation, combat path or dependency changes.
