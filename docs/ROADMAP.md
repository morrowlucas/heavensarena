# Development roadmap

## January 1, 2027 · Next decisions

**M4b live.** Production file checks passed January 1. See [verification details](CURRENT_STATE.md).

1. **M4c · Practice title defense · Paused.** Let a Floor Master pick between two distinct challengers at the claimed seat. Show each fighting style and the stakes before entry. Verify both fights and exits leave the entire save unchanged. No title loss, deadlines or permanent records without approval.
2. **Release verification.** Check simultaneous physical inputs, Safari audio, cold start and memory on hardware. Observe five new players entering their first bout and finding the rematch. Fix missed inputs and confusing navigation before v1.0.
3. **M5 and M6.** Require deterministic offline replay before evaluating multiplayer. Prototype one conditional Nen exhibition before expanding Battle Olympia.

## Proposed M4d · Graphics improvements

M4c remains paused. Follow with a small visual playtest of strike contact and Nen readability in bright and dark arenas. Use the results to prioritize fighter detail, lighting and interface polish. Track acceptance criteria in the [graphics backlog](KANBAN.md#graphics-backlog--proposed-m4d). This is proposed work, separate from the existing release checks.

## Proposed Floor Master progression

The [Floor Master backlog](KANBAN.md#floor-master-backlog) separates practice from changes to title ownership and qualification. The sequence is provisional.

| Milestone | Player outcome |
|---|---|
| M4c · Paused | Scout two challengers and defend a claimed seat in practice. Review title risk, retirement and Olympia eligibility separately. |
| M4d | Give championship bouts distinct entrances, crowd reactions and ceremonies alongside combat graphics improvements. |
| M4e | Meet returning rivals with memories, motives and learnable counters. |
| M4f | Personalize a private floor, display trophies and configure training. |
| M4g | Follow reign records, independent rival fights, rankings and arena news through in-game time. |
| M5 | Verify offline replay before evaluating private multiplayer. |
| M6a | Test advanced Nen, voluntary conditions and ability evolution in exhibitions. |
| M6b | Evaluate Battle Olympia brackets, scouting, damage carryover and championship recognition. |

## Long-range distribution

Compare [browser play and downloadable apps](KANBAN.md#long-range-platform-decision), including an installable web app. Recommend a change only if measured player benefits justify the distribution and maintenance costs and existing careers can be preserved. No platform decision or implementation date is set.

## M4b · Rival notebook · PR #12

Medical rematches and concourse reactions merged at `c1b8cca` with the remaining player walkthrough waived. Keep native touch, Safari audio and new-player checks open before a stable release.

## M3e and M4a · Merged

PRs #10 and #11 added career records and Outfitter previews. M4a passed player acceptance. Preserve current prices pending playtest evidence.

## v0.9.0-rc.2

Verify browser save continuity, Safari audio, physical multitouch, portrait and landscape layout, hit timing, performance and five new-player sessions before stable release. The M3d stabilization slice merged in PR #8. Keep optional mastery challenges, drills and broader combat expansion behind the stable release gate.

## M3b history

M2c merged. M3a is separate. M3b artwork recovery verified locally, profiling and device checks remain.

## M2c history

## M3a history

Built from `feature/m2c-combat-balance`. M3a reuses career results and existing progression calculations for first-fight onboarding, next objectives, unlocks, milestone progress and post-battle advice. Combat balance, opponent AI and the v1 save format are unchanged. Interactive browser walkthrough remains pending; see [verification](TESTING.md).

[Current audit](CURRENT_STATE.md) · [Board](KANBAN.md) · [Verification](TESTING.md)

## M1 • Protect career saves — completed locally

**Player outcome** — a returning player can trust their floor, title, Jenny, lessons and gear. When saving fails they know before leaving and can recover without repeating a purchase or fight.

Kept the v1 keys and validated legacy records. Added guarded writes, an in-game warning, retry, recovery download and an explicit comparison between competing versions. Updated tabs share an exclusive browser lock. The former hosting platform is no longer used.

**Acceptance gates**

- All 60 baseline tests and the clean build pass. Normal seeded gameplay, rewards and skill prices stay identical.
- Restore fixtures for all three hunters, including a production-shaped record with legacy colors and high funds, a trained demoted hunter and a titled hunter. Preserve unknown fields. An invalid record stays byte-for-byte unchanged.
- Denied reads, quota failures and unavailable storage show an accessible warning in the game. Retry the same result or purchase twice with exactly one durable change. Never claim persistence on failure.
- Two tabs changing different fighters retain both, including simultaneous attempts. Same-fighter conflict produces a visible decision with neither version silently discarded. Verify a real browser reload and an old-tab rollback scenario.
- CI configuration now includes the recovery suite. Local verification is recorded in TESTING.md. No remote deployment or replacement host is in scope.

## Historical backlog · superseded by the [current board](KANBAN.md)

Effort is relative for one developer. S is a focused adjustment, M spans several existing functions, L requires a broader playtest or infrastructure decision. Impact describes the player consequence.

| Order | Work built on current behavior | Effort | Impact | Exit evidence |
|---|---|---|---|---|
| P1 M2b | Give move tuples a shared effective-value reader. Connect Codex and roster to practice, show restrictions and a guarded-counter drill alongside R. | M | High | Nine moves and four disciplines agree across menus and actual use, including upgraded and locked cases. |
| P1 M2c | Extend climb.cjs with valid input choices, seat and matchup coverage, action rejection counts and repeatable traces. Harden build output checks and local file serving. | M | High | Compare three seeds, all seats and six directed exhibition pairings. Account for any shift in bout duration before tuning. |
| P2 M3a | Reuse room reports for a next action. Explain placement, deadline resets and forfeits. Correct singular copy and room navigation focus. | S | Medium | 125 regression tests and static build pass. New and returning walkthrough still requires browser interaction. |
| P2 M3b | Reuse loading gates for visible retry. Profile eager art, mobile camera, animation contact and audio controls. Add non-color counter cues. | M | High | Missing sprite can recover. Compare cold start, frame times and input reads on real touch and desktop devices. |
| P3 M4 | Compare existing specialty and shared spend against gear and legacy funds. Try optional last-rival rematches and meaningful defense rules based on claimed seats. | M | Medium | Document viable builds at 100/150/190/200. No mandatory grind or lost purchases. Obtain approval for changing title stakes. |
| P4 M5 | Evaluate private duels using the simulation plan below. | L | Conditional | Separate approval for online infrastructure after replay parity and cost review. |
| P5 M6 | Evaluate Olympia, conditional Nen or another venue only when each changes tactical choices. | L | Conditional | One tested encounter design with clear counterplay and no duplicate progression track. |

**M2b • foundation merged and drills verified locally** — shared ability records now feed effective move tuples, roster values, Codex entries and combat activation. Existing upgrades, Nen and weapon locks are represented. Codex and roster practice links and the guarded-counter drill are in the local follow-up.

## M2a • Combat presentation — complete locally

Completed contacts, guard and interrupt indicators, separate attack sound controls, nine ability cues and detailed results. See [verification](TESTING.md).

Original regression — Hisoka vs Juno Crest, floor 209, Safari desktop at approximately 1470 × 728 CSS pixels.

- The entire fight panel hugs the left edge with a wide unused area on the right. In style.css the advanced Nen width selector has higher specificity than the later full-width rule. At this height it caps the panel near 810 px. Make the panel span the usable console width, center the arena art without stretching it and keep the HUD and controls aligned. Check both locked and unlocked Nen, window resizing, phone portrait and landscape. No page scrolling or clipped controls.
- Killua and Hisoka both show pixelation. Hisoka also appears washed out beside Juno. Check Killua during idle, running, Lightning Palm and Godspeed, including the afterimages. Compare sprite resolution, edge cleanup, scaling and aura brightness in idle, motion and contact frames. Preserve silhouettes and hitboxes. Review all three hunters beside the rival art at normal and Retina scale.

## Multiplayer feasibility • absent today

1. Establish a repeatable combat step independent of DOM, real time and cosmetic randomness. Replay timestamped inputs with combat seeds and compare state at contact and finish. Test side swaps, simultaneous KOs and identical recovery windows. Existing player and enemy advantages are asymmetric.
2. If approved, start with private unranked invitations. Keep the current browser client. Evaluate a separate authoritative session service only after estimating concurrent sessions and operating costs. Server runs movement, cooldowns, damage, clock and results. Accept ordered inputs only, validate session membership, sequence and rate. Never import local progression as competitive power.
3. Test latency, prediction and reconciliation, reconnect via snapshot with a bounded grace window, disconnect outcomes and duplicate result prevention. Show match history from verified results only. Keep training and NPC tower immediately available when offline or queues are empty.
4. Consider casual queues with region and latency filters when there are enough players. Require explicit approval for authentication, data retention, matchmaking, rating and abuse handling before ranked play. Separate ratings from tower prestige. Add leagues, social features or tournaments only if private matches show repeat demand. Prefer optional dojo challenges to compulsory daily rewards.

## M3a • Onboarding and career navigation

The local branch adds a dismissible first-placement guide, a contextual career objective and milestone, a compact returning-player recap, and post-battle explanations with existing result data. It explains Nen, 200s registration, weapons, prestige, qualification, disqualification and Floor Master eligibility. Guidance is read-only and does not add save fields or progression rules. No M3b work is included.

## Decisions

M1 and M2a are complete locally. M2b is merged and M2c is in verification. Major redesigns, online services, paid infrastructure, hosting changes and destructive migrations still require approval.

## M3b local combat and input pass

M3b browser profiling and warning pass complete locally. Keep device verification and strike contact ahead of M3c.
