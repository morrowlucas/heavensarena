# Heaven’s Arena • development board

[Audit](CURRENT_STATE.md) · [Acceptance criteria and estimates](ROADMAP.md) · [Playtest procedure](TESTING.md)

| Priority | Backlog | Ready for approval | Active | In verification | Verified |
|---|---|---|---|---|---|
| P0 | [Remove netlify.toml across the enterprise](#enterprise-cleanup) | | | M3e · rc.2 round trip passed, broader legacy profiles pending | M4b production files verified · Jan 1 · **M1 complete locally** · protected v1 saves, retry, two-tab conflict recovery, legacy checkpoint and CI coverage |
| P1 | M3d · Additional drills and mastery · M4d graphics G1–G2 |  | | **#8** · Contact, counter readability and physical input · **M3c C1–C3 implemented · human verification pending** · **M3b · Safari audio retest pending** · **M2c** · Killua retest passed locally · physical touch and human timing pending | **M2b merged** · PRs #1 and #2 · **M2a complete locally** · layout, fighter rendering, contact cues, sound and results |
| P2 | M4d graphics G3–G5 | |  | M3e · My room records, new-player sessions and touchscreen warning | M3a #5 and M3b #4 merged · Browser placement and reload |
| P3 | M4c paused · Floor Master defenses, rivalries, customization and living tower | | | M4a · Physical touch and fight readability | M4b · #12 merged · automated and browser checks · walkthrough waived · M4a · Outfitter UAT passed · PR #11 · Floor 200 budget audit · 27 routes |
| P4 | M5 • Replay parity and private duel feasibility | | | | Offline-only status established |
| P5 | M6a · Advanced Nen · M6b · Battle Olympia · Long range · App vs browser | | | | |

Move one milestone to Active after its decision. Verification requires test evidence, a playable walkthrough and updated docs. Verified means checked on the named build. Release status is tracked separately in CHANGELOG.md.

## Enterprise cleanup

**P0 · Backlog · Remove `netlify.toml` across the enterprise**

- Inventory every repository and nested project, including templates that could recreate the file. Track each path, owner and deployment dependency. Flag inaccessible or archived repositories for follow-up.
- Before removal, verify how each project builds and publishes. Preserve required runtime versions, redirects, functions and security headers. Coordinate any active Netlify dependencies with the project owner before changing them.
- Remove obsolete files and active references through reviewed PRs. Keep historical release notes. Run each project's checks and verify the deployed site after merge, including response headers.
- Close when the enterprise-wide rescan finds no remaining files or generating templates and deployment checks pass. Document unresolved exceptions and keep them open.

## Sprint decisions

### M4b · Merged at `c1b8cca` · PR #12

- [x] Test unknown signatures, reload, hunter isolation, title and floor changes, rematch movement and unchanged saved data. Chrome checked Medical at three viewport sizes.
- [x] Compare M4a with M4b at 18, 30 and 48 tick input intervals. All 3,312 simulated bouts matched in pairs.
- Owner waived the remaining player walkthrough on January 1. Native device verification remains open.

| Order | Card | Acceptance |
|---|---|---|
| 4 | **M4b · P3 · Rival notebook · M** | Let Medical show the last rival’s signature tell and one counter only after the player has seen it. Link to a no-stakes rematch. Never reveal an unseen move, alter qualification or consume preparation days. Depends on C1. |
| 5 | **M4b · P3 · Living concourse · S** | Give the receptionist, coach and floor gallery distinct reactions to promotion, demotion or a first title. Use the existing career state. Check that switching hunters never shows another hunter’s achievements. |

### M4a · UAT passed · PR #11 · Merged

- [x] Player accepted the Outfitter preview on 2027-01-01 at `ce4363d`. All 177 tests passed and 3,312 simulated bouts matched the M3e baseline.

- [x] Automated coverage for temporary skill trials, eligibility, interruption, single-charge purchases and cosmetic restoration.
- [x] Compare three paths per hunter from placements 10, 30 and 50. See [budget findings](BALANCE.md).
- [ ] Verify readability of cosmetic effects during a real fight and trial controls on touch hardware. Keep M3e acceptance separate.

| Order | Card | Acceptance |
|---|---|---|
| 1 | **M4a · P3 · Try before spending · M** | Preview one eligible skill in a temporary dojo loadout. Show the exact changed values next to the owned build. Exit, loss of focus and reload must discard the preview without spending Jenny or unlocking ranked moves. |
| 2 | **M4a · P3 · Outfitter fitting room · S** | Preview owned and unowned palettes and trails against bright and dark arena backgrounds. Cancel restores the equipped look. Purchase remains explicit and charges once. Keep rival tells legible. |
| 3 | **M4a · P3 · Floor 200 budget review · S** | Compare three viable skill paths per hunter at floors 100, 150, 190 and 200 using existing payouts. Identify irreversible spending traps and legacy advantages before repricing anything. Preserve the no-prize rule at 200. |

### M3e · PR #10 · Merged · Human checks pending

- [x] P0 · Regression tests for old saves, conflicts, settlement retries, streak gaps and individual hunters. Chrome checked an rc.2 upgrade, two reloads and read-only rollback.
- [x] P1 · Automated spark position, delayed preview cancellation, rotation pause and redundant portrait write checks. Compare 3,312 scripted bouts with rc.2.
- [x] P2 · Add career records, ranked history and a first-fight pointer. Exercise My room at three browser sizes.
- [ ] P1 · Check Safari speakers, physical multi-touch and rotation, kick contact, real frame time and memory. Include slower Gon players in the timing review.
- [ ] P2 · Run five unassisted placement sessions. Check whether players find Training and their record. Verify the record by keyboard and screen reader.
- [ ] Release · Review PR #10, rerun packaging on the exact release revision and keep stable promotion behind the open checks.

**v0.9.0-rc.2 · Candidate verification** — PRs #4–8 merged. C1, C2 and C3 implemented. Verify with five new players, physical touch and Safari audio before stable promotion. Keep remaining mastery and drill work in backlog. Placement forfeits now pay zero.

Sizes estimate engineering and verification effort relative to each other. S means one contained change, M spans systems, L needs a prototype and a separate decision. Keep one active card per contributor. A reproducible save loss or duplicate payout interrupts the sprint.

### M3d · Release verification after PR #8

- [x] Project owner reported a UAT pass for M3d (PR #8, 1e299d1). Device, browser and individual scenarios were unspecified. Separate release checks remain open.

- [x] Automated contact timing, interrupted holds, first victory and delayed counter checks. See [balance comparison](BALANCE.md).
- [x] Headless Chrome placement, responsive controls, resume and two same-version reloads.
- [ ] P1 · Verify airborne contact and delayed counters with human players. Compare slow reactions against the 48-tick matrix before tuning.
- [ ] P1 · Native Safari audio, simultaneous physical touch, rotation and frame and memory measurements. Record device and browser.
- [ ] P2 · Run five unassisted placement sessions. Record whether players find Training and understand placement.
- [x] Release · rc.2 package and checksums verified through the publishing workflow.

### Release checks before new scope

- [ ] **P0 · Save continuity · S** — The synthetic v1 regression passes. Repeat on an isolated browser origin using disposable M2c saves, then check rollback on a copy. Include a demoted Nen user, an unregistered floor 200 fighter and a title holder with legacy equipment. Reload twice. Compare balances, skills, seat, deadlines and unknown fields. Guidance and retries must never grant a reward or spend a day.
- [ ] **P1 · Human timing check · M** — Pair the M2c simulations with three hunters on keyboard and physical touch. Record missed inputs, time to first damage, guarded counters recognized and whether players can explain a loss. Repeat each matchup with sides swapped where available. Investigate device-specific misses before adjusting fighter stats.
- [ ] **P2 · Interrupted play · S** — Hold movement, open help, switch apps, rotate and return. Check pause, pointer cancellation and two simultaneous touches. Require no stuck movement, accidental attack, forfeit or hidden resume button. File reproducible failures under M3b.

### M3c · Sprint scope

| Card | Why it matters | Smallest playable change and acceptance test |
|---|---|---|
| **C1 · P1 · Why did I miss? · S** | An interrupted charge and a protected rival require different responses. | Add one optional explanation to the existing result panel using the last relevant combat event. Distinguish block, dodge, protection, interruption and range. Show no diagnosis when evidence is absent. Verify one fixture per reason plus an uneventful forfeit. |
| **C2 · P1 · Rehearse the answer · M** | Turn the explanation into a useful next move. | From C1 open the existing dojo with the current hunter. Use T for guarded counters, R for timing and the existing lesson for spacing. Show the goal and a return action. The original result, career record, Jenny and preparation days must survive three retries unchanged. |
| **C3 · P1 · More frequent enemy dodges · M · Implemented** | Give rivals more chances to evade predictable attacks while leaving openings for a delayed strike. | Compare identical seeded bouts with M3b for each hunter and floor band. Target 15–25% more successful enemy dodges per 100 incoming attacks overall, with an increase for each hunter. Include ordinary strikes and charged abilities. Preserve aura costs, cooldowns and vulnerability after a dodge. Check placement difficulty and keep median bout duration within 10% of baseline. |

**Sprint review** — Give five first-time testers a loss scenario without instructions. Target four who can identify the cause, open the appropriate drill and return unassisted. Record actual observations, including failed attempts. If the target is missed, revise this flow before adding more prompts. Use manual notes with consent, no tracking service.

### Ranked backlog · combat and accessibility

| Order | Candidate sprint | Player benefit and acceptance test |
|---|---|---|
| 1 | **M3c stretch · P1 · Counter timing · S** | In practice only, show early, on time or late after a dodge. Use the combat clock and actual outcome. Test both sides of the 0.35 s En window and distinguish jumping clear from a timed dodge. |
| 2 | **M3d · P1 · Mix-up drill · M** | Mix existing R and T tells so players must read the opponent. Offer five reproducible attempts, reveal each answer after resolution and allow immediate retry. No rewards or career writes. |
| 3 | **M3d · P1 · Hunter mastery · M** | Give each hunter one optional challenge using existing skills. Feint Rock with False Start, chain En into Whirlwind, or land Gum into a follow-up. Require real contact or an actual skill trigger. Explain missing prerequisites and link to the relevant tree. |
| 4 | **M3d · P2 · Left-handed controls · M** | Mirror movement and attack groups independently of the camera. Preserve shortcut labels, allow resetting preferences and verify simultaneous movement and dodge in both landscape orientations. |
| 5 | **M3d · P2 · Quiet combat · S** | Add an optional reduced-effects preset using existing motion and sound controls. Keep the timing warning and strike direction readable with audio muted and shake disabled. Compare identical input traces across presets. |

### Graphics backlog · proposed M4d

Start with one representative exchange in the Courtyard and Observatory. Compare the same sequence before and after on desktop, mobile portrait and landscape. Preserve supplied artwork and credits. Keep hitboxes, combat timing and saves unchanged.

| Order | Card | Player benefit and acceptance test |
|---|---|---|
| G1 | **P1 · Movement and contact · M** | Ground footwork and improve transitions between stance, strike, dodge and landing. Review all three hunters frame by frame. Contact should coincide with the hit cue within one rendered frame. Misses must produce no hit flash. |
| G2 | **P1 · Nen and impact effects · M** | Distinguish charge, hit, guard and dodge through shape and timing as well as color. Test the brightest aura and trail against both arenas. Keep counter prompts and both fighters visible. Respect reduced motion. |
| G3 | **P2 · Fighter detail · M** | Clean up sprite edges, scale and contact shadows. Check idle, airborne and extended poses in both directions for clipping, halos and sliding shadows. |
| G4 | **P2 · Arena depth and lighting · M** | Match floor shadows and lighting to each venue. Pilot subtle background movement in one arena. Keep the ring edge visible and freeze decorative motion when reduced motion is enabled. |
| G5 | **P2 · HUD and tower artwork · S** | Align icon sizes, spacing and contrast across the combat HUD, lobby and Medical. At 390×844, 844×390 and 1366×768, verify no overlap with controls or the bottom-right version label. |

For each card, capture matching screenshots or short clips and compare cold load, frame times and memory on the same device. Investigate regressions before expanding the changes to other arenas.

### Ranked backlog · tower and endgame

| Order | Candidate sprint | Player benefit and acceptance test |
|---|---|---|
| 6 | **M4c · P3 · Choose a challenger · L** | Prototype two optional defense matchups using claimed seats, with different fighting styles and visible stakes. Test in practice first. Obtain approval before introducing title loss, deadlines or permanent record changes. |
| 7 | **M5 · P4 · Practice against your own run · L** | Use recorded simulation inputs to replay a short exhibition offline. Verify identical outcomes for the same version and seed. Label it recorded play and reject incompatible traces. Gate any online work on replay evidence and cost approval. |
| 8 | **M6 · P5 · Conditional Nen exhibition · L** | Prototype one voluntary restriction with a visible benefit, a clear failure condition and an opponent response. Compare with an unrestricted bout. Keep it out of ranked careers until design approval. |

**Capacity rule** — Select at most two core cards per proposed sprint. Move remaining candidates forward after review. Defer new currencies, paid services, online rankings and additional venues until the current combat and progression goals have evidence.

## Floor Master backlog

All cards are proposals. M4c is paused. Start with card 6 above when work resumes. The later title rules and tournament structure are game adaptations subject to review. Preserve current saves, qualification and title ownership until approved.

| Card | Milestone | Proposed experience and acceptance check |
|---|---|---|
| FM01 | M4c · Practice | Offer two qualified challengers with different records, abilities and styles. Scout the stakes at the claimed floor. Verify both fights and exits leave the save unchanged. |
| FM02 | Future defense rules | Test escalating title defenses, possible title loss, voluntary retirement and climbing back. Explain consequences before accepting. Compare defense-based Olympia qualification with current eligibility. Require approval before changing either. |
| FM03 | M4d · Presentation | Show fighter entrances, announcer introductions, championship records and pre-fight dialogue. Let players skip straight to the bout. |
| FM04 | M4d · Presentation | Add reactive crowds, dramatic knockouts, victory celebrations and title transfer ceremonies. Preserve reduced motion and show transfers only after an approved change of ownership. |
| FM05 | M4e · Rivalries | Give returning challengers improved abilities and former champions a reason to seek a rematch. Use distinct personalities, ambitions and dialogue that recall actual encounters. |
| FM06 | M4e · Adaptive opponents | React to frequently used techniques with a visible counter players can learn to beat. Verify opponents use past actions without reading current inputs. |
| FM07 | M4f · Private floor | Walk through a private penthouse, skyline balcony, trophy room and training facility with configurable opponents. Have an attendant manage challenges. Verify access follows the selected hunter. |
| FM08 | M4f · Customization | Preview floor lighting, banners and decorations before spending Jenny. Keep purchases cosmetic and check training affordability. |
| FM09 | M4g · Reign history | Record defenses, longest reign, defeated challengers and former champions by seat. Verify reloads never duplicate a result or invent legacy history. |
| FM10 | M4g · Living tower | Simulate independent rival bouts, new contenders from lower floors, other title changes and performance-based reputations. Refresh rankings monthly in game time. Offline time must never trigger losses or deadlines. |
| FM11 | M4g · Recognition | Connect arena newspaper stories, championship announcements, spectator predictions, crowd favorites and NPC recognition to the same results and standings. |
| FM12 | M6a · Advanced Nen | Prototype En detection, In concealment, Gyo reveals and Shu reinforcement. Demonstrate a readable response for each within the hunter’s established abilities. |
| FM13 | M6a · Ability evolution | Extend card 8 with hunter-specific variations and optional restrictions. Show the benefit, sacrifice and failure condition before commitment. Test in exhibitions first. |
| FM14 | M6b · Battle Olympia | Scout qualified Floor Masters in a tournament bracket. Compare round resets with optional damage carryover in a disposable tournament. Verify advancing and elimination. |
| FM15 | M6b · Championship legacy | Award exclusive cosmetics, Hall of Fame entries and repeat champion recognition. Verify one reward per win with no combat advantage. |

## Long-range platform decision

**P5 · Downloadable app vs browser · Research only.** Compare the current browser, an installable web app and packaged desktop or mobile downloads. Use the same build and devices to compare startup, frame timing, memory, controls, offline launches, install size and update recovery. Test existing career transfer and rollback with disposable saves. Estimate maintenance, signing and distribution costs and review asset rights before recommending a platform. Keep browser play available during evaluation. No migration, store submission or spending is approved.

## M3b • Merged PR #4

- [ ] **P1 · UAT failed — no audible output on localhost.** Local recovery implemented. Recorded impact and crowd output in the in-app browser using Test sound. Recheck Safari after a deliberate game interaction with sound enabled. Verify actual output for punches, all three signature abilities and crowd reactions. Test independent mute controls, reload and resume. Require an audible local retest before closing.

- [x] Missing hunter artwork can be retried without reloading. Ranked entry verified in browser.
- [ ] Profile startup, mobile camera, frame timing, strike contact and audio controls. Review counter cues and touch access.

## M3a • Merged PR #5

- [x] Add an optional placement guide for new careers and a last-result/next-objective summary for returning careers.
- [x] Reuse `towerBout`, `careerResult`, preparation state and saved reports for placement, floor advancement, Nen, registration, weapons, qualification and Floor Master guidance.
- [x] Explain forfeit losses and qualification resets; recommend existing training after defeats.
- [x] Restore focus to the panel opener and clarify room interaction prompts.
- [x] Add eight focused tests; all 125 regression tests and the static build pass.
- [x] Browser walkthrough completed. Opened reception, checked placement conditions, dismissed guide and started ranked play against Mara Flint.
- [x] Open a draft PR targeting `feature/m2c-combat-balance` with local test/build evidence.

## M2c • Merged in PR #3 at bcc5f1b


- [x] Run all six ordered exhibitions and all 21 seats for each hunter at three seeds. Compare replay traces.
- [x] Compare slower input cadences, held inputs and career strategies before balance tuning.
- [x] Verify the build command used by CI and restrict local serving to the public manifest. 115 local tests passed.
- [x] Retest revised exhibitions and Floor Masters in 414 cases and 1,037 career bouts. See BALANCE.md for comparisons and TESTING.md for browser evidence.
- [x] Retest Killua in 621 cases across three cadences. Title win gap fell from 54 to 12 of 63. Browser practice, 117 local tests and static build passed.
- [ ] Check human timing and physical touch controls before further tuning.
- [x] Branch, PR and post-merge checks passed. M2c branch retained for Copilot.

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

Rival evolution, dialogue and in-game scheduling now have proposed Floor Master cards. Preserve for later evaluation — streaks, injuries, sponsors, popularity, achievements, save slots, New Game+, hidden conditions, scouting, expanded title defenses, Battle Olympia and a desktop installer with save migration and updates. No committed scope or monetization.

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

## M3b local combat and input pass

- [x] Browser practice pass, directional counter warning, independent input holds, room loading and 120-frame samples.
- [ ] Physical touch, Safari sound, device cold-start comparison and strike contact remain open.
