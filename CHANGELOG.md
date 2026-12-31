# Change history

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
