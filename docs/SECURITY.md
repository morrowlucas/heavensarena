# Security and data integrity

## M4b · Rival notebook · PR #12

Medical reads only the selected profile. Stale counts and unknown names hide the notebook. Advice requires a strict true flag and uses roster data rendered as text. Reactions use fixed dialogue. These optional local fields grant no progression or rewards.

## M4a · Outfitter preview · PR #11

Only existing purchase handlers write the career. Preview data is never a purchase request. Trial start recomputes eligibility and the training copy never reaches saveCareer. Reset, focus loss, page exit and rotation discard it. Ranked fighters still use their saved loadouts. The fitting canvas uses existing assets. No network, storage key or schema change.

## M3e · Career records and release readiness · PR #10

Validate rankedRecord before accepting either a career or checkpoint. Unsupported versions, invalid counts or methods, more than eight recent bouts or over 128 rival rows trigger normal save protection. A rival name is data and is displayed through textContent. Existing storage locking, original backup and conflict selection cover the same snapshot. A previously released client can retain unknown fields but cannot account for new outcomes. Close old tabs before an upgrade. Use disposable profiles for rollback tests.

Browser checks use pinned previous revisions with checkout credentials disabled for those copies. Only public build files are served on loopback. No player data is uploaded.

## v0.9.0-rc.2 · M3d stabilization

The CI browser check copies dist into a temporary directory with one test page, binds only to loopback and starts Chrome with a disposable user profile. The browser test is outside the public manifest. Run only in an isolated test environment. No personal save is needed. The test makes a placement forfeit in that temporary profile.

## v0.9.0-rc.1

Release packaging runs with read access. Only the main publish job can write contents. The archive excludes source tests, development tooling and player saves. Never retarget an existing release tag.

## Verified boundaries

Single-player state is wholly client controlled. There are no account credentials, remote reward endpoints or authoritative online standings in this application. Local edits affect local play. Never treat a browser profile, score or diagnostic snapshot as proof of a competitive result. This is a code and behavior review, not a penetration test.

| Risk | Evidence | Required handling |
|---|---|---|
| M1 stale writers | Updated tabs lock the collection and compare the selected hunter against the original snapshot. | Different fighters merge. Divergent versions require explicit selection. A stale decision is rechecked under the same lock. |
| M1 storage failure | Read and write errors, missing Web Locks and failed settings writes produce visible warnings. | Retry writes the latest snapshot. Temporary updates can be lost on tab closure or crash. |
| M1 invalid data | Invalid JSON, unsupported versions and invalid recognized fields prevent replacement. | Keep the original bytes intact. Only recovery files and synthetic data belong in manual repair workflows. |
| P1 documentation | Only ARTWORK.md and RESEARCH.md are public through the preview server and build. | Serve the built distribution to avoid publishing internal documentation. |
| P1 local serving | server.js serves only the public manifest on loopback and refuses final symlinks with O_NOFOLLOW on macOS and Linux. | Use a trusted local project directory. This preview is not a production host. Keep secrets, logs and private documents out of dist. |
| P1 rendering | roster, ladder, skills and Codex interpolate controlled data into innerHTML. Saved reports use textContent. No confirmed injection in reviewed paths. | Keep user or future network data in text nodes. Validate IDs and ranges at boundaries. Test a restrictive content policy with fonts, images, audio and inline styles before enabling. |
| P2 release hygiene | GitHub Actions runs local tests and build. | Keep secrets and credentials out of published files. Verify production response headers separately at hxh.addisonserver.com. |
| M3a guidance | Career guidance reads the validated local profile and saved `lastReport`; dismissal is session-only. | Viewing or dismissing guidance does not write career data or add a storage key. |

Storage keys are `nen-arena-careers-v1` (hunter records), `nen-arena-lobby-v1` (selected fighter), `nen-wins` `nen-crowd-muted` and `nen-sfx-muted`. See [MDN on origin-scoped persistence](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) and [change notifications to other tabs](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event). A notification alone cannot serialize two writes. Test overlapping and sequential operations. A pre-upgrade tab may still write the old format. Close old builds before updating. New localStorage keys use the career key followed by `-recovery-`. The original key suffix stores the initial pre-upgrade bytes, each hunter ID stores a latest checkpoint, and choice-UUID records retain competing versions on explicit resolution. An old build can bypass the lock. A later load detects a mismatch against an intact checkpoint and offers comparison. These copies share browser quota and origin with the game. They are neither encrypted nor cloud backups. Clearing site data removes them. Recovery downloads contain personal gameplay history and should stay private.

Never copy a real player profile into tests, publish environment files or print credentials. Keep fixtures synthetic. Avoid clearing storage during repair. No production account system, paid service or destructive migration is approved.

## M3b local combat and input pass

Frame samples stay in memory. No telemetry, save changes or external dependencies.
