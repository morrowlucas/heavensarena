# Verification and playtesting

For asset moves, check every image and WAV through both URL layouts on the preview server. Compare the resulting ZIP against `dist/`. The M4a to M4b comparison ran 1,104 bouts per cadence at 18, 30 and 48 with matching paired outputs.

## M4b · Rival notebook · PR #12

Run node --test tests/rivals.test.cjs. In a disposable career forfeit before a signature executes and check the hidden advice. Then let a signature execute and verify the note after reload. Start and end a Medical rematch. Confirm unchanged Jenny, record, preparation and next ranked opponent. Check Reception, Training and Rankings after promotion, demotion and a first title, then switch hunters.

## M4a · Outfitter preview · PR #11

Run `node --test tests/*.test.cjs`, `node build.js`, `node tests/budget.cjs` and `node tests/compare-balance.cjs ../m3e .` with a trusted M3e copy. The 177-test suite covers next ranks across three hunters, eligibility, duplicate purchases, interruption, reset, reload, prestige and 27 path budgets. Run `bash tests/browser-smoke.sh` against the built game in a disposable profile for the fitting room, purchase and trials. The GitHub workflow also runs the earlier upgrade paths. On c905b92, Chrome passed fresh-profile fitting checks for all three hunters, both trial exits, one purchase, the spending warning and the M2c and rc.2 read-only rollback checks.

For manual acceptance, compare light and dark trail contrast and verify that equipped looks leave strike cues readable in combat. Try one shared and one specialist upgrade without enough funds, switch apps, return and start ranked play. Verify the original skill levels, balance and preparation day. Check keyboard navigation and simultaneous controls on hardware. Keep physical results separate from Chrome viewport tests.

## M3e · Career records and release readiness · PR #10

Local verification passed 165 tests, node build.js and a 24-file preview archive check including SHA-256. The reactive climb reached Master with each hunter. See [balance](BALANCE.md) for the 3,312-bout comparison. Run `node tests/compare-balance.cjs ../heavensarena-v0.9.0-rc.2 .` from this build with the trusted baseline directory available.

The bottom-right build label must include the VERSION tag and stay clear of the arena at each viewport. On a release bump replace the preview label with the exact new tag. The release workflow and UI test use the same VERSION file.

Chrome checks exercise My room at 390×844, 844×390 and 1366×768, focus on the head-to-head disclosure, a placement forfeit, two reloads and unchanged storage on view. Run `bash tests/browser-smoke.sh` after building. For disposable same-origin upgrade and read-only rollback use `bash tests/browser-smoke.sh previous/dist` for rc.2 or `bash tests/browser-smoke.sh m2c/dist m2c` for bcc5f1b. The older game creates the initial profile. M2c’s historical 152 Jenny stays in the wallet and is excluded from tracked earnings. Validate rotation events separately on hardware. Browser checks use virtual time and synthetic events.

Unit checks cover simultaneous holds, stale audio previews, retry, conflicts, unknown fields, missed strikes and eligibility for records. A stationary 120-frame portrait fixture performs two property writes instead of 240. This is a write count, not a frame-rate or heap measurement. Record native Safari audio, physical multitouch, frame times, memory, manual airborne contact and player observations separately. The M3d UAT pass does not cover M3e.

## v0.9.0-rc.2 · M3d stabilization

Local rc.2 verification passed all 146 tests and the static build. The ZIP passed SHA-256 and all 24 entries matched dist byte for byte. Only the version label in index.html changed in the public build relative to M3d. Verify the published ZIP against its own SHA256SUMS because archive timestamps can differ.

Project owner reported a UAT pass for M3d (PR #8, 1e299d1). Device, browser and individual scenarios were unspecified. Separate release checks remain open.

The final M3d check on 2b80bbc passed the three Chrome viewports and verified two same-version reloads after a zero-reward forfeit. On 77342b7, the Node suite passed 146 tests and the static build matched the 24-entry manifest. Local ZIP integrity and SHA-256 verification passed. Reproduce the browser test after building with `bash tests/browser-smoke.sh` on a runner with Chrome, curl and Python 3. The Actions Chrome run opened Reception, dismissed placement guidance and checked combat control centers, synthetic blur, pause and resume at 390×844, 844×390 and 1366×768. A disposable placement forfeit paid zero and the save matched across two reloads. This test uses scripted clicks and virtual time. It cannot measure real FPS, audio output or finger accuracy.

Compare `node tests/evasion.cjs` and the three pace runs below against rc.1. See [balance](BALANCE.md). The reactive climb smoke reached Master in 27 bouts per hunter. Placement wins now use career progression in the climb report because the result heading changed.

Manual acceptance still required

- On Safari use Test sound, switch apps during a bout, return, resume and verify both attack and crowd audio.
- On a phone hold movement while dodging and striking. Rotate, cancel one finger, pause and resume. Require no residual movement, accidental attack, reward or forfeit.
- Inspect jumping strikes, recoil, missed attacks and delayed counters at both edges with reduced motion on and off. Compare ?profile samples after warm-up against 16.7 ms desktop and 33.3 ms mobile median targets. Record p95 and real memory over repeat bouts separately.
- Have five new players independently start placement, explain the result and find Training. Record time, wrong turns and missed cues. Use disposable M2c profiles for the separate same-origin upgrade and rollback check.

## Stabilization after rc.1

Node 24.24.0 passed 140 baseline tests and 141 with tests/continuity.test.cjs. The build passed. All 24 entries in the local rc.1 ZIP matched dist byte for byte and its local SHA256SUMS verified. Hosted assets still need independent verification.

The new test loads synthetic v1 records together, refreshes guidance, writes one report, verifies the original backup and reloads twice in the harness. It covers retained Nen, registration, title, equipment, unknown data and balances. Browser storage, Web Locks across real tabs and rollback still need an isolated browser run. Close older tabs first and use a disposable copy for rollback.

Repeated tests/evasion.cjs with the same harness against ca00790 and 445df7e. Across 600 bouts each, enemy dodges rose from 208/8293 to 254/8236 committed attacks. Median duration moved from 13.11 to 13.03 seconds. This measures one scripted policy.

## v0.9.0-rc.1

139 tests plus a placement forfeit regression. Verified the first guide, ranked entry, returning recap, range miss, lesson retry and return to the same result in the browser. Run node tests/evasion.cjs on this revision and with the same script on ca00790. Use 40 seeds per hunter per floor (1, 100, 150, 200 and a Master challenge). This close-range script uses J and K and does not represent all players.

## M3b local progress

118 tests passed and build verified. On isolated localhost a single 503 for killua.png blocked ranked entry. Retry restored the button and a ranked bout launched without reloading.

## M3a • Local feature branch, in verification

The M2c base had 117 passing tests. M3a adds eight focused checks; the complete suite passes 125/125 and `node build.js` verifies the static site. Coverage includes first-time guide dismissal with no career write, returning recap with unchanged saved bytes and unknown fields, all placement thresholds, demotion with retained Nen, floor-100 unlock, floor-200 registration/qualification, seat challenge, fourth-loss and day-90 disqualification, forfeit wording, and focus restoration.

The fresh local origin at `127.0.0.1:4187` loaded the lobby. At 390 × 844, the document stayed 390 × 844 with the lobby and visible controls inside its 382 × 656 game region. An interactive click to enter reception was denied by the browser permission gate, so the first-time and returning-player browser walkthroughs are not claimed as complete. Google Fonts were unreachable in the offline check and the browser used fallback fonts; the existing favicon request returned 404. Canvas readback emitted performance warnings. No real profile or save was used.

## M2c Killua retest

117 local tests and verified build. Run node tests/pace.cjs with arguments 18, 48 and 30 10 respectively, saving JSON separately. The last command adds up to ten frames either side of 30 using an independent seeded clock. Use tests/report.cjs to compare. The browser walkthrough used Killua’s floor 1 Codex to start Lightning Palm practice, then activated Godspeed and Palm. Both cooldowns appeared without console errors. Automated checks verify damage timing, scoring and protection. Physical touch timing remains unverified.

## M2c initial verification

115 tests and node build.js passed locally. The existing Actions workflow runs both commands. Exercise the shared manifest with tests/publishing.test.cjs. In a browser on port 48731, Gon lost to Hisoka by KO at 0–10 after 29 seconds, with Playing Card correctly identified. No errors appeared in the mid-bout console check. The subsequent qualifier-only change left both sets of exhibition and seat traces byte-identical.

Run node tests/pace.cjs 48 for the slower script and node tests/pace.cjs 18 for the fast one. Save the JSON outside dist and run node tests/report.cjs with each file path as a separate argument. Counts cover discrete actions only. Use node tests/climb.cjs 1 for the seven legacy career policies per hunter. Those are historical stress inputs, not optimal player behavior.

## Matchup matrix

Run `node tests/climb.cjs matrix > /tmp/matrix.json` twice with different output filenames and compare with cmp. The matrix uses fresh in-memory profiles, reduced motion, 120 ticks per second, decisions every 18 frames, base hunter stats and no specialty purchases. Traces record the frame, requested action and acceptance. Held movement is separate. The original climb commands remain unchanged. Two full runs matched byte for byte. 107 tests and the local build passed.

## M2b • Practice follow-up

105 local tests including lessons.test.cjs. Verify each hunter’s three moves and four disciplines, unchanged storage on exit, locked Card in ranked play, T block and late dodge, and labels on return. Safari on a separate local origin covered Gon’s Codex and Rock activation on PR #1, then En from Codex, a missed T counter and Killua’s Godspeed from Fighters on the follow-up. Successful timed dodging was tested in simulation. Physical touch comfort remains unverified.

## M2b • PR #1 ability-data verification

99/99 tests pass on the feature branch, including five new ability-data checks. Coverage verifies all nine base ability stat tuples, upgraded and non-upgraded effective values, all four advanced Nen discipline costs/durations/recovery, Nen and weapon locks, insufficient aura, Zetsu sealing and Codex-to-combat agreement. The existing 94 tests, including legacy save and unknown-field compatibility, remain passing. `node build.js` completes a clean dist build.

## M2a • Local verification

94/94 tests passed. tests/combat-feedback.test.cjs covers nine cast and release pairs, canceled charges, guarded and avoided strikes, point labels, knockdown, elapsed time, hit attribution, projectile travel, KO and technical knockout, decisions, forfeits, mute preference and drawing paths. The seed-73 replay used the same seven strategies and three fighters as M1. All 978 bout records matched M1 byte for byte.

Browser walkthrough on isolated origins — Hisoka vs Juno Crest, Nen Observatory 209, with advanced controls at 1470 × 728. A 0–11 technical knockout identified Golden Gate and 22% remaining player HP. A rounding discrepancy was then corrected and covered by a 24.6-second regression fixture. Training checks covered Hisoka, Killua with Godspeed and Gon charging Rock. Verified 844 × 390 landscape and 390 × 844 portrait layouts. All synthetic profiles were separate from normal play.

Limitations — browser viewport emulation does not substitute for native Safari on physical Retina hardware. Cue identity and timing were tested programmatically. Speaker mix and touch comfort still need human evaluation. Rerun the earlier screenshot matchup, KO and counter sequence on a phone before tuning further.

## M1 verification • local

74/74 tests passed, including 14 in tests/saves.test.cjs. The original placement and stale-writer failures were reproduced before the fix. Synthetic cases include older profiles, blocked reads, failed writes, partial checkpoint failure, repeated purchase or reward retries, unavailable locks, delayed lock grants, malformed data, old-build rollback and stale recovery decisions. The same 978 seeded battles produced byte-identical output against the audit baseline.

In two tabs with disposable profiles on port 4196, choose Fight and forfeit twice in the first tab and once in the second. Compare the competing careers in tab two. Selecting the 304 Jenny device record survived reload. After fixing stale result text, repeated the test with 456 versus 608 Jenny. Choosing 608 returned immediately to the correct lobby. Concurrent Gon and Killua bouts then persisted five bouts and 760 Jenny for Gon and one bout and 152 Jenny for Killua after reload. Never perform forfeits on a real profile.

Run all test suites and a clean build for every change. The simulated store tests cover denied access, quota and legacy-tab behavior. Actual browser testing covered divergent and concurrent saves on the updated build. Real device storage eviction, browser-specific file origins and every older client were not tested. No remote CI run or deployment for M1.

## Audit run • ab1a22c

- Node 24.24.0, 60/60 passing, no skipped tests. Clean temporary build produced 24 files, approximately 20 MiB. Eleven source and configuration hashes matched main.
- A fresh local browser origin showed Gon on 1 with zero Jenny. Fight showed Mara Flint, Kiln Hammer and the 100 unlock. Movement and J produced a KO. The result awarded 152 Jenny and floor 30. Reload restored both and showed “1 bouts”. Codex → Fighters exposed all three profiles and Gon’s base costs. Fix singular copy with M3.
- One seeded run of seven strategies per hunter produced 978 bouts and 12 titles in 21 careers. See [balance](BALANCE.md). The runner records all non-wins as losses and uses a 70-bout cap. It may attempt Hisoka’s card before 200. Log rejected actions before interpreting those matchups.
- Reproduced stale snapshot, failed writes and malformed data replacement using isolated storage. Replaced playSfx in the harness with a cue recorder. Killua’s slot 0 requested godspeed and slot 2 requested nen. This checked routing, not acoustic quality.
- Unverified this pass — human cohorts, real phones, screen readers, Safari-specific timing, audio mix, full live campaign, all 21 seat fights, cold-load and frame percentiles. The public build was inspected read-only. Keep earlier [playtest reports](PLAYTEST.md) separate.

## Reproduction

Run from a clean game checkout. Use a different local port and disposable browser profile for each new test campaign. Never clear a user’s saves.

```sh
node --test tests/*.test.cjs
node build.js
node tests/climb.cjs 1 > /tmp/arena-audit.json
node tests/climb.cjs 3 > /tmp/arena-balance.json
node tests/climb.cjs 3 reactive > /tmp/arena-reactive.json
PORT=4187 node server.js
```

First seed 73, increments 271. The longer runs are optional for change comparisons. Store results outside dist. Compare title counts, non-wins, HP, elapsed game time, actions, floor and spending per fighter and strategy. Include multiple seats, rejected moves and slower decisions. Do not infer human win rates from AI scripts.

### Historical reproductions on ab1a22c — see tests/saves.test.cjs for current assertions

```js
const H = require("./tests/harness.cjs")
const db = new Map()
const first = H(db), second = H(db)
first.run("selected='gon';saveCareer({...careerFor(selected),floor:100,jenny:500})")
second.run("selected='killua';saveCareer({...careerFor(selected),floor:30})")
console.log(H(db).run("careerFor('gon').floor")) // observed 1, expect 100
const denied = H({get:()=>null,set:()=>{throw Error("blocked")}})
denied.run("saveCareer({...careerFor(selected),floor:50})")
console.log(denied.run("careerFor(selected).floor")) // 50 only in memory
const bad = new Map([["nen-arena-careers-v1","{bad"]])
H(bad).run("saveCareer(careerFor(selected))")
console.log(bad.get("nen-arena-careers-v1")==="{bad") // false, expect true
```

## Acceptance matrix for future changes

| Perspective | Steps | Pass condition |
|---|---|---|
| New player | Open lobby, use Fight, move, strike, dodge, reach result and return. | Placement goal, locked skills and next action are visible. Exactly one award, no page scroll. |
| Returning casual | Reload at 100, demote, change fighters, revisit clinic and outfitter, reload again. | Correct floor, peak, Jenny, selected gear, training and report per hunter. No unexpected spending. |
| Experienced | Request R, interrupt with Gyo, test En at .35 s and 205 units, bait guarded counter, use each capstone. | Cue timing matches resolution at 30/60/120 Hz. No duplicate score or effect. |
| Fan | Compare profile, Codex, practice and ranked versions of each move. | Affinities, costs, restrictions, sounds and learned effects agree. Adaptations clearly identified. |
| Endgame | Simulate day 89/90, fourth loss, tenth win, choose 230 and 250, challenge and defend. | Correct resets, title and prestige, zero 200s cash, no claim of playable Olympia. |
| Input and access | Desktop, 390×844 portrait, 844×390 landscape, keyboard only, touch, reduced motion, muted, blur and return. | Both fighters and controls visible, focus recoverable, no stuck input, counter readable without color or audio. |
| Recovery | Denied reads and writes, full quota, invalid JSON, legacy balances, overlapping tabs, failed sprite and offline fonts. | No undetected progress loss, duplicate action or permanently disabled entry without recovery. |

The check workflow includes save assertions. Future additions include source syntax, asset manifest verification and a short seeded smoke run. Keep expensive simulations out of the fast path. Browser verification must cover actual event listeners and image decoding, which the VM skips.

## M3b local audio recovery

Open Exhibition → Controls → Test sound on localhost. Listen for an impact followed by a cheer. Repeat with each channel muted separately and after reload. Start a bout, switch apps and resume, then verify punches, signature attacks and a knockout. Practice suppresses live crowd reactions. Record browser and actual output. A running audio context alone cannot prove audibility.

## M3b local combat and input pass

Open /?profile and inspect Controls for fighter readiness before practice. After 120 uninterrupted combat frames inspect Controls again. Browser practice median 16.7 ms, p95 17.7 ms desktop and 18.6 ms at 390 × 844. Also checked 844 × 390 landscape. Repeat on hardware with simultaneous move and strike, cancel one finger, pause and resume. Verify the counter arrow points toward the strike and the label changes at 350 ms. Local tests 124/124 and static build passed. Applying PR #5 code and tests in a disposable copy passed 132/132.
