# Heaven’s Arena • development board

[Audit](CURRENT_STATE.md) · [Acceptance criteria and estimates](ROADMAP.md) · [Playtest procedure](TESTING.md)

| Priority | Backlog | Ready for approval | Active | In verification | Verified |
|---|---|---|---|---|---|
| P0 | | | | | **M1 complete locally** · protected v1 saves, retry, two-tab conflict recovery, legacy checkpoint and CI coverage |
| P1 | | |  | **M2c** · Killua retest passed locally · physical touch and human timing pending | **M2b merged** · PRs #1 and #2 · **M2a complete locally** · layout, fighter rendering, contact cues, sound and results |
| P2 | M3b • Loading retry, sound options, mobile presentation | | | **M3a** · 125 tests and static build pass; in-browser interaction pending approval | Browser placement and reload |
| P3 | M4 • Economy, rival memory, rematches and defense stakes | | | | Existing trees and seat selection |
| P4 | M5 • Replay parity and private duel feasibility | | | | Offline-only status established |
| P5 | M6 • Olympia, conditions and venue evaluation | | | | |

Move one milestone to Active after its decision. Verification requires test evidence, a playable walkthrough and updated docs. Verified means checked on the named build. Release status is tracked separately in CHANGELOG.md.

## M3a • In verification on `feature/m3a-onboarding`

- [x] Add an optional placement guide for new careers and a last-result/next-objective summary for returning careers.
- [x] Reuse `towerBout`, `careerResult`, preparation state and saved reports for placement, floor advancement, Nen, registration, weapons, qualification and Floor Master guidance.
- [x] Explain forfeit losses and qualification resets; recommend existing training after defeats.
- [x] Restore focus to the panel opener and clarify room interaction prompts.
- [x] Add eight focused tests; all 125 regression tests and the static build pass.
- [ ] Complete an interactive browser walkthrough. The browser click that enters reception was denied, so this milestone is not marked verified.
- [x] Open a draft PR targeting `feature/m2c-combat-balance` with local test/build evidence.

## M2c • In verification locally on 04f0bd9

- [x] Run all six ordered exhibitions and all 21 seats for each hunter at three seeds. Compare replay traces.
- [x] Compare slower input cadences, held inputs and career strategies before balance tuning.
- [x] Verify the build command used by CI and restrict local serving to the public manifest. 115 local tests passed.
- [x] Retest revised exhibitions and Floor Masters in 414 cases and 1,037 career bouts. See BALANCE.md for comparisons and TESTING.md for browser evidence.
- [x] Retest Killua in 621 cases across three cadences. Title win gap fell from 54 to 12 of 63. Browser practice, 117 local tests and static build passed.
- [ ] Check human timing and physical touch controls before further tuning.
- [ ] Run GitHub checks when the M2c branch is published.

## M2b • Merged in PRs #1 and #2

- [x] Establish shared base records for all nine character abilities.
- [x] Apply existing aura discounts and fighter specialty upgrades through one effective reader.
- [x] Connect roster and Codex values to combat statistics and lock requirements.
- [x] Add base, upgraded, locked, insufficient-aura and Codex regression coverage.
- [x] Launch practice from both menus. T requests a guarded counter and R keeps the standard strike.
- [x] Verify career and exhibition stats, locked moves, practice safety and feedback. See TESTING.md for device limitations.

## M2a • Verified locally

- [x] Restore centered full-width combat with advanced Nen. Replayed the floor 209 matchup at 1470 × 728.
- [x] Adapt the supplied Killua and Hisoka designs to scalable combat poses. Check Godspeed trails, Gum attachment and Gon’s charge.
- [x] Separate nine cast and release cues, count impacts only on contact and add an independent attack sound control.
- [x] Distinguish critical hits, knockdowns, interruption, evasion, guarded counters and temporary protection.
- [x] Report method, score, HP, time, decisive move and career outcome. Keep the latest result at Medical.
- [x] 94 passing tests. Compare 978 simulated bouts against M1. See [test limits](TESTING.md).

## M1 • Verified locally

- [x] Preserve per-fighter v1 careers, legacy balances, progression, equipment and unknown fields.
- [x] Keep unreadable input intact and warn when progress is temporary. Retry snapshots without replaying rewards or charges.
- [x] Serialize concurrent writes, show both conflicting careers and archive them before a choice.
- [x] Verify real two-tab recovery, independent fighters and reload. All 74 tests passed and the 978-bout output matched the previous run byte for byte.
- [x] Include the recovery suite in GitHub Actions configuration. Local build verified. No remote run or release requested.

[Verification and remaining limitations](TESTING.md) · [Recovery instructions](README.md#career-recovery)

## Earlier ideas on hold

Preserve for later evaluation — evolving rival moves, dialogue and streaks, calendar, injuries, sponsors, popularity, achievements, save slots, New Game+, hidden conditions, scouting, expanded title defenses, Battle Olympia and a desktop installer with save migration and updates. No committed scope or monetization.

## Done locally

| Work | Verification |
| --- | --- |
| Walkable grand concourse with six elevator destinations, quick travel, roaming residents and conversations | Browser walkthrough and NPC interaction tests |
| Painted reception, dojo, medical center, private quarters, outfitter and Floor Master gallery | Opened each room and inspected its return elevator |
| Brass-framed signs with individual icons and matching return plaques | Checked layout and entrance alignment in the browser |
| Ground movement tied to distance traveled, sprite foot alignment, revised knee motion and grounded weight shifts | Practice check and automated wall, jump and landing checks for all three fighters |
| Cinematic combat • entrances, bounded camera, landing damage, slow finishes and celebrations | Camera boundary checks and simulated placements with all three hunters |
| Lobby services • reception, training, saved recovery reports, accommodation, cosmetics and title selection | All six services opened in browser. Isolated saves tested for reload, purchases and ranking selection |
| Advanced Nen implementation • timed Ten guard, Ren countdown, Zetsu targeting, Ryu feedback, Gyo, Ko, Ken and En | Live Gyo drill and browser checks of all four new controls |
| Fighter progression implementation • two branches and a final skill per fighter | All 15 skills tested across isolated profiles. Existing upgrades retained |

## Balance pass • done locally

- [x] Rival recovery, guarded counters and repeated-strike defenses. Held J earned zero titles in nine capped runs.
- [x] Godspeed tuning. No sub-five-second bouts in the full benchmark.
- [x] Specialist mastery at floor 180 and shared mastery at 190. Preserve existing purchases.
- [x] En counter timing corrected and tested at the exact boundary.
- [x] Replayed 63 benchmark careers and nine additional reactive careers. All 57 regression tests passed.

[Before-and-after results and remaining caveats](PLAYTEST.md)
