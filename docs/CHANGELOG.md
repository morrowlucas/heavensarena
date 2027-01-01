# Change history

Unreleased. Moved all project Markdown to `docs/`, preserving public credit and research URLs. Consolidated 17 images and two WAV clips into source folders while retaining the original archive layout. Documented automatic production deployment from `main`.

## M4b · Rival notebook · PR #12

Unreleased. Added the Medical rival notebook, free practice against the previous ranked opponent, and hunter-specific dialogue after floor changes or a first title. PRs #10 and #11 merged. No release tag changed.

## M4a · Outfitter preview · PR #11

Unreleased. Added a fitting room, temporary skill trials with value comparisons, and a warning when a cosmetic would leave too little Jenny for all remaining training on a clean climb. The economy and ranked rules are unchanged.

## M3e · Career records and release readiness · PR #10

Unreleased. The bottom-right label identifies the preview and its base tag. Added ranked records to My room, including legacy coverage notes and recent opponents. Updated the first-fight tip, airborne kick spark position, rotation pause and audio preview cancellation. Reduced redundant portrait layout writes. Added paired balance comparisons and disposable Chrome upgrade checks. No hosting, asset, economic or combat-rule changes.

## v0.9.0-rc.2

PR #8 aligns strike poses, adds a delayed defensive counter, clarifies placement, clears interrupted controls and bounds canvas caching. CI exercises placement and reloads in Chrome. No save format or asset changes.

PR #7 adds regression coverage for three v1 careers sharing one save.

## v0.9.0-rc.1

Integrated #4 and #5. Added career coaching, targeted rehearsal, enemy evasion tuning and a versioned browser archive. Fixed repeatable Jenny from placement forfeits. No save migration. Prior entries below are historical.

## M3b local progress

PR #3 merged at bcc5f1b. The local preview names unavailable fighters and retries missing artwork without reloading or writing saves.

## M3a • Onboarding and career navigation (local draft)

Added optional first-placement guidance, read-only career objectives and milestones, a returning-player recap, post-battle progression/forfeit explanations and existing training suggestions after defeats. Clarified room interaction prompts and restore focus to the panel opener. Eight new tests bring the full suite to 125 passing; the static build passes. No combat balance, opponent AI, save format, assets, dependencies, currencies or hosting changed. Interactive browser walkthrough remains pending; this is not merged or shipped.

## M2c Killua follow-up

Restored normal opponent protection during Godspeed and changed Lightning Palm from 18 to 20 base damage with 0.26 s startup. Added a reproducible variable timing option to the simulator and verified the Codex and lesson in a browser.

## M2c started locally

PR #2 merged at 04f0bd9. Local M2c adds faster rival recovery, aura-funded evasion and Ko responses in exhibition and title challenges. Placement, qualifiers, player stats, economy and save formats are unchanged. Added deterministic matchup tests, input counts, a shared public file list and checked builds.

## M2b • Practice follow-up, local only

Practice links in both menus, effective discipline data, career training upgrades, untimed labels and a guarded-counter drill. No save format or ranked tuning changes.

## M2b • Ability data foundation merged in PR #1 at cf48a6a

Added a shared source for the nine hunter abilities and effective readers for aura discounts and existing specialty upgrades. Roster and Codex data now use the combat-effective costs, startup, range, damage, cooldown and restrictions. Four advanced Nen techniques report their implemented costs, durations and recovery. Added five regression tests covering base and upgraded values, locks and insufficient aura. 99/99 tests pass and the build completes. No save-format, balance, economy, artwork or hosting change. M2b is not complete and no guarded-counter drill or later milestone behavior was added.

## M2a • Combat presentation completed locally

The fight panel now uses the full cabinet width with advanced Nen active. Hisoka and Killua use scalable combat poses. Godspeed afterimages follow the animated body and Bungee Gum follows the wrist. Added attack-specific sounds, a mute setting, counter and protection feedback, and detailed match and Medical reports. Added 20 regression tests. No change to career schema, combat tuning or hosting.

## M1 • completed locally

- Added v1 career protection, per-hunter checkpoints, conflict comparison, recovery downloads, retry and a visible warning for temporary sessions. Corrected singular bout labels. Selecting the device version returns to the restored lobby.
- Added 14 automated tests and updated the GitHub workflow to run both suites. Local verification passed all 74 checks. No combat tuning or changes to payouts.
- Development and verification are local. Netlify is retired from the workflow. No hosting changes or remote release performed.

## Historical local audit

Added standing instructions, implementation register, opponent index, balance results, design, architecture, security, test and roadmap documents. Updated the development board. No runtime, save format, dependency, CI or deployment change. See [test evidence](TESTING.md).

## GitHub baseline • not the verified production build

- [ab1a22c](https://github.com/morrowlucas/heavensarena/commit/ab1a22c52c0995c5739519f391d0210d6bac0ddf) — regression coverage for direct ranked entry, portrait framing and per-fighter Jenny.
- [e6136c3](https://github.com/morrowlucas/heavensarena/commit/e6136c3076fab076174a100800c25b171cbc1f17) — integrated viewport and fighter/floor wallet. This source snapshot also includes the walkable lobby, advanced Nen, specialty branches and updated rival AI.
- Earlier balance and animation work is recorded in [playtesting](PLAYTEST.md) and the [board](KANBAN.md). Historical results are tied to their tested versions.

## Production observed

Netlify deploy 6b31cd5db4e777ef1525db6a served the older career interface. No confirmed Git revision mapping. See [release differences](CURRENT_STATE.md).

## M3b local audio recovery

Added Controls → Test sound, independent channel feedback, recovery from interrupted browser audio and retry for missing crowd clips. Three audio regression tests cover recovery, mute settings and blocked playback. Local M3b passed 121 tests. A temporary combination with PR #5 passed 129 tests. Safari UAT remains open.

## M3b local combat and input pass

Deferred 8,340,033 bytes of room art until first use. Corrected early dodge prompts, touch cancellation and portrait HUD clipping. Added local timing diagnostics.
