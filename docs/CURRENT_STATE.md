# HXH Arena • repository and production audit

## M4b · Rival notebook · PR #12

Every push to `main`, including a merged pull request, automatically deploys to [hxh.addisonserver.com](https://hxh.addisonserver.com/). GitHub tags identify packaged releases and can lag the live site.

PRs #10 and #11 merged into main at 8a27e75. Their branches were removed after GitHub showed zero unique commits. The published release remains v0.9.0-rc.2. PR #12 merged at `c1b8cca` with the remaining player walkthrough waived. A January 1 recheck at 20:01 UTC confirmed M4b on production. HTML, game.js, CSS, Gon, the courtyard and both crowd clips matched the merged source byte for byte. This verifies file delivery only. After a ranked bout open Medical → Recovery report → Practice rematch.

## M4a · Outfitter preview · PR #11

Player UAT passed on 2027-01-01 at `ce4363d`. This branch builds on PR #10 and keeps v0.9.0-rc.2 as the published baseline. Outfitter → Cosmetics compares the chosen look in the Courtyard and Observatory. Nen skills and Specialist offer temporary training with the next eligible upgrade. No prices, progression rules or save fields changed. M3e acceptance and native hardware checks remain separate.

## M3e · Career records and release readiness · PR #10

This preview is based on published rc.2 (37d04b8). Open My room → Career records with any hunter. Ranked totals, streaks, prizes, Nen starts, head-to-head records and eight recent results are stored with the hunter. Earlier bouts keep their original total without an invented breakdown. The current published version remains v0.9.0-rc.2. See [verification](TESTING.md) and [remaining checks](KANBAN.md).

## v0.9.0-rc.2 · M3d stabilization

PR #7 merged at 15a144a and PR #8 merged at 5676039. This candidate includes combat and input changes, plus an isolated Chrome check. See [verification](TESTING.md) for measured results. No stable promotion until the device and human checks on [the board](KANBAN.md) are complete.

## v0.9.0-rc.1

PRs #4–6 merged. Main and the rc.1 tag matched `445df7e` at review. Coaching, enemy dodging and the placement forfeit fix are in the candidate. Physical touch, Safari audio and new-player validation remain pending. Older status entries below describe previous milestones.

## Historical snapshots before rc.1

**M2c merged. M3b underway locally** — career recovery and combat presentation are implemented. See [current evidence](TESTING.md). The audit below records historical deployment differences.

**M2c is the verified base; M3a is in local verification on `feature/m3a-onboarding`** — career recovery, combat presentation and balance work are unchanged. M3a adds read-only career guidance. See [current evidence](TESTING.md). The audit below records historical deployment differences.

## Evidence and boundaries

[GitHub main at ab1a22c](https://github.com/morrowlucas/heavensarena/commit/ab1a22c52c0995c5739519f391d0210d6bac0ddf) is the baseline. Local Git blob hashes matched game.js, index.html, style.css, package.json, build.js, server.js, netlify.toml, the check workflow and all three CJS test scripts. This working directory is an export without Git metadata. No assertion of binary asset parity. See [verification](TESTING.md) for the clean build, 60 checks, interactive placement and 978 simulated fights.

[Former deployment](https://nen-arena-morrowlucas.netlify.app/) served deploy `6b31cd5db4e777ef1525db6a`. Netlify reported ready, public production and team SSO on nonproduction. Inspected delivered HTML and 97,881-byte game.js read-only. Its career panel has placement, registration, the master selector, training and two purchasable colors. It lacks the walkable lobby, current wallet layout, trails and advanced discipline controls. Its floor 190 anchor pays 18 million versus 220,000 on main. Both use the same v1 save key. Existing balances may cover every new skill immediately once eligible. Keep earned funds. Test old saves and rollback explicitly. No release or production profile write performed.

## What to protect

The best moment is recognizing a rival’s tell and choosing between interrupting, baiting or absorbing it. A short bout can teach something the player can immediately try in training. The tower makes this loop legible with distinct opponents, rising crowd intensity, changing art and a switch from cash to qualification. Character-specific timing and positioning already support three different ways to play. The strongest engineering asset is a repeatable simulation that uses real combat and reward code.

## System register

References are to [game.js](../game.js) unless marked. Working means the main path exists with code or test evidence. Partial means a useful feature has a material limitation. Broken identifies an observed failure within that feature. No row implies exhaustive human or device testing. IDs link to the priorities in [the roadmap](ROADMAP.md).

| System and status | Existing purpose, implementation and dependencies | Limitation and next action |
|---|---|---|
| Shell and navigation · working | index.html, style.css and showPanel/setScene switch lobby, ring, roster, services and Codex in one viewport. Fight opens the bout card directly. Inert content and Escape support modal navigation. M3a returns focus to the panel opener and names room entry/exit actions contextually. | Long panels scroll internally. M3a in-browser interaction and physical touch remain unverified. |
| Fighter profiles · working | FIGHTERS, roster and reset offer three hunters, portraits, types, descriptions and nine moves. Selection restores a separate career. | Cards show base costs without every learned modifier or weapon restriction. Use effective values in M2. |
| Tower hub · working | doors, stroll, approach, nearby and interact connect walking, tap navigation and six shortcuts. socialStep pairs Aya, Bo, Nao and Jun for conversations. | Repeating exchanges give atmosphere but little guidance after a loss. Reuse the last report in M3. |
| Reception · working | Rin, towerBout, refreshCareer and #to-ring show the next rival, objective, milestone, placement thresholds and registration rules. Starting can register automatically. New careers can dismiss the placement guide. | A player can advance past a deadline or forfeit in one action; M3a explains the reset in the result. Interactive browser check remains pending. |
| Training · working | Taro, #spar, action and tick offer a passive opponent, infinite time, health refill, free access to Nen and a requested strike on R. T requests a guarded counter. Career practice applies skills and appearance. | Check small-screen cue legibility on physical devices. |
| Medical center · partial | Dr. Sora displays the last result, method, elapsed time and deciding blow where applicable. reset restores health. | No injury system. Consider one contextual drill suggestion. |
| My room · partial | Kei, suite-tier and private-training reflect progression and link back to practice from 100. | Same practice as the dojo. Offer a shortcut to rehearse the last matchup in M3. |
| Outfitter · working | Mika, shopTab, cycleChoice and shopButton handle purchases, equipping, colors, trails and both trees. | Shared wallet forces tradeoffs early and dries up at 200. Inspect affordability before changes in M4. |
| Rankings · working locally | Ren, FLOOR_MASTERS and #ladder show 21 NPC seats and challenge selection when eligible. | No online ranking. Explain seat selection and repeat defenses in M4. |
| Exhibition · working | #career-toggle, reset and finish rotate the other two fighters across a three-win run. Lifetime wins are local. No career prizes. | A third fight repeats a matchup. Compare all six directed pairings in M2 before altering difficulty. |
| Input and pacing · working | action, key and pointer handlers, dodge, jump, strike, pause, blur, visibility and help feed tick. Short hit pauses and intermissions control tempo. | Test overlapping touch input, interrupted gestures and low frame rates in M3. |
| Combat resolution · working | ability, resolve, hit, updateFighter and tick combine startup, range, projectiles, stun, invulnerability, knockback, pulls, traps and point scoring. | Score uses base damage for criticals and final damage for downs. Contact labels separate damage and points. |
| Nen · working | channel, disciplines, output, bias and auraRate combine Q stances, F allocation and four timed techniques with cooldowns. Hatsu is represented through fighter moves. | Affinity is descriptive. Avoid adding a passive matchup multiplier without play evidence. Test every counter window in M2. |
| Codex · working | codex and #codex-grid render the four implemented disciplines, existing Nen articles and nine fighter abilities with effective costs, timing, range, damage, cooldown and unlock restrictions. Opening pauses play. | Between bouts, each technique opens practice at an appropriate distance. The roster links to the selected hunter’s three moves. |
| Rival AI · working | RIVAL_STYLE, tierPressure, planResponse, respond and tick control spacing, retreats, guarded counters and signatures. See [opponent index](#opponent-index). | See BALANCE.md for M2c. Fast trained play dominates a limited benchmark. Measure by rival and timing before tuning in M2. |
| Placement and divisions · working | careerResult, prizeFor and pointLimit drive placement, promotions, demotions, retained Nen and Jenny. M3a states the result cause and next floor milestone. | One browser win produced floor 30 and 152 Jenny. Interactive result walkthrough remains pending. |
| Qualification · working | advancePreparation, disqualify and careerResult implement voluntary days, reset, ten wins before four losses and prestige. M3a explains deadlines, resets, weapons and retained progress. | Cannot earn more Jenny at 200. Measure stranded builds in M4. |
| Endgame · partial | Winning a seat earns five prestige and displays Olympia eligibility. Later wins pay one prestige. A loss retains the title. M3a explains seat challenges and eligibility. | A tested floor 245 defense used an Observatory rival at the claimed floor. No tournament or title transfer. Decide actual stakes in M4. |
| Training trees · working | SKILLS, skillLock, specialties, paths and study combine eight shared ranks and five choices per hunter with peak-floor checks. | Every branch can eventually be bought. Hisoka’s card upgrade precedes ranked weapon use. Flag delayed benefit in M2. |
| Saves · working with recovery | readCareers, saveCareer, commitPending and flushCareers validate v1 data, coordinate hunter updates and provide retry and conflict resolution. | Temporary progress stays in the tab on failure. Close old builds and download a recovery copy before leaving. |
| Art and motion · working | drawHunterCel and hunterHead adapt the two low-resolution sheets for combat. drawGon uses jointed art. drawTowerRival and rivalFrame handle opponents. | Supplied portraits and legacy fallback frames retain their original resolution. |
| Stages and cinematics · working | lobbyArt, paintBackdrop, shotFrame, frameScene, floorDamage, finale and reactCrowd coordinate interiors, camera, entrances, impacts, cracks, reactions and celebrations. | Presentation is largely outside VM tests. Verify portrait tracking, reduced motion and KO clarity in M3. |
| Sound · working | Two crowd WAVs and nine synthesized attack cues. Cast, release and impact are separate. Attack sound and crowd preferences persist independently. | Device-specific mix and speaker review remain. Music absent. |
| Accessibility · partial | Keyboard shortcuts, touch deck, named controls, live status, help and prefers-reduced-motion are present. | Guarded counters and protection now have text. Review other timing cues without color. Review labels and screen reader order in M3. |
| Startup · partial | readArtwork and loadHunter load sprites before enabling fights. Rival art has fallback. Background plates and rooms load eagerly. | Retry artwork reloads missing fighters before enabling bouts. Provide visible retry at reception and measure load in M3. |
| Distribution and tests · working locally | [Architecture](ARCHITECTURE.md) covers the local server, build and GitHub workflow. | Real input and image decoding still need browser checks. |

## Absent and explicitly deferred

No database, login, remote saves, online opponents, matchmaking, online leaderboard, replay history, standalone XP track, achievement collection, custom fighters, vows editor, daily schedule, playable Battle Olympia, desktop updater or payment system. Prestige and the existing title already supply endgame recognition. The board’s earlier ideas are proposals only.

## Opponent index

33 regular opponents and 21 masters. All 54 resolve to signatures. The crown venue also declares Astra Vale, already counted among the masters. Each master supplements their primary with two other forms selected by rivalMoves. Early signatures modify physical attacks. From 100 rivals can spend aura. Form and condition describe the implementation family, not a promise of a unique engine for each name.

| Entry | Opponent | Style | Signature | Form | Condition |
|---|---|---|---|---|---|
| 1 · Registration Hall | Mara Flint | boxer | Kiln Hammer | drive | launch |
| 1 · Registration Hall | Pax Mercer | runner | Slipstream | step | bind |
| 10 · Foundry Gym | Iona Pike | runner | Tidal Step | sweep | vault |
| 10 · Foundry Gym | Bram Slate | guard | Stonewall | blast | slow |
| 10 · Foundry Gym | Soren Dusk | boxer | Dusk Hook | hook | push |
| 50 · Sun Court | Tala Keene | counter | Rose Snare | hook | break |
| 50 · Sun Court | Vale Iri | runner | Blue Shift | step | vault |
| 50 · Sun Court | Neri Ash | boxer | Cinder Fist | drive | bind |
| 50 · Sun Court | Oren Tarn | guard | Anchor Drop | blast | push |
| 50 · Sun Court | Sable Wren | counter | Violet Reversal | sweep | slow |
| 100 · Skyline Gallery | Cato Lune | emitter | Lunar Needle | dart | launch |
| 100 · Skyline Gallery | Nyra Sol | lancer | Solar Thread | thorn | break |
| 100 · Skyline Gallery | Kestrel Moss | breaker | Briar Rush | drive | vault |
| 100 · Skyline Gallery | Asha Rook | counter | Mirror Fang | hook | launch |
| 100 · Skyline Gallery | Dara Holt | guard | Winter Bastion | blast | break |
| 150 · Prism Ring | Vesper Quill | lancer | Night Quill | thorn | launch |
| 150 · Prism Ring | Ivo Brass | breaker | Brass Avalanche | drive | slow |
| 150 · Prism Ring | Lio Rift | emitter | Rift Pulse | wave | bind |
| 150 · Prism Ring | Sena Crow | counter | Crimson Sweep | sweep | push |
| 150 · Prism Ring | Ossa Vale | runner | Grasshopper | step | slow |
| 200 · Nen Observatory | Risa Gale | lancer | Sun Dial | thorn | bind |
| 200 · Nen Observatory | Thane Glass | emitter | Glass Orbit | orbit | vault |
| 200 · Nen Observatory | Juno Crest | guard | Golden Gate | blast | launch |
| 200 · Nen Observatory | Nox Venn | counter | Midnight Toll | hook | bind |
| 200 · Nen Observatory | Miko Dawn | runner | Dawn Skipper | step | push |
| 200 · Nen Observatory | Rook Fen | breaker | Fault Line | drive | push |
| 200 · Nen Observatory | Lyra Shard | emitter | Shard Rain | wave | vault |
| 200 · Nen Observatory | Sol Basin | lancer | Deep Current | thorn | vault |
| 200 · Nen Observatory | Veda Roan | counter | Sand Veil | sweep | break |
| 200 · Nen Observatory | Arlo Meridian | breaker | Meridian Split | drive | break |
| 200 · Nen Observatory | Nessa Coil | emitter | Coil Trap | orbit | slow |
| 200 · Nen Observatory | Cass Umber | guard | Iron Eclipse | blast | bind |
| 200 · Nen Observatory | Teo Silt | lancer | Clay Spire | thorn | slow |
| 230 · Crown Chamber | Astra Vale | master | Astral Verdict | step | break |
| 231 · Crown Chamber | Edda Rune | master | Rune Break | step | launch |
| 232 · Crown Chamber | Iris Thorn | master | Thorn Crown | sweep | launch |
| 233 · Crown Chamber | Rhett Sable | master | Black Tide | sweep | bind |
| 234 · Crown Chamber | Nima Cross | master | Crosswind | blast | vault |
| 235 · Crown Chamber | Galen Holt | master | Granite Law | hook | vault |
| 236 · Crown Chamber | Ora Voss | master | Hollow Star | hook | slow |
| 237 · Crown Chamber | Ilya Fen | master | Fen Lantern | thorn | push |
| 238 · Crown Chamber | Sera Linn | master | Silk Guillotine | dart | bind |
| 239 · Crown Chamber | Dax Flint | master | Flintlock | dart | vault |
| 240 · Crown Chamber | Kira Morrow | master | Borrowed Moon | dart | slow |
| 241 · Crown Chamber | Fen Ember | master | Ember Wheel | dart | push |
| 242 · Crown Chamber | Arden Reed | master | Reed Cutter | dart | break |
| 243 · Crown Chamber | Mira Venn | master | Velvet Gravity | wave | slow |
| 244 · Crown Chamber | Rian Snow | master | Snow Blind | wave | push |
| 245 · Crown Chamber | Tova Kel | master | Twin Bells | wave | break |
| 246 · Crown Chamber | Perrin Dusk | master | Dusk Compass | wave | launch |
| 247 · Crown Chamber | Nell Wren | master | Wren Dive | orbit | push |
| 248 · Crown Chamber | Dorian Pike | master | Pike Storm | orbit | break |
| 249 · Crown Chamber | Yuna Garth | master | Garden of Light | orbit | launch |
| 250 · Crown Chamber | Lys Calder | master | Final Measure | orbit | bind |

## M3b local combat and input pass

Local M3b includes room loading on entry, independent keyboard and pointer holds and a directional guarded-counter cue. Physical touch and Safari checks are pending.
