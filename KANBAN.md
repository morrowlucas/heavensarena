# Heaven’s Arena • development board

| Ready next | In playtesting | Backlog |
| --- | --- | --- |
| — | Human playtest • check gold counter warning on touchscreens | Rivalries • opponent memory, dialogue, rematches, evolving moves and streaks |
| | Human playtest • compare slower and experienced players above floor 100 | Living career • calendar, injuries, sponsors, popularity, achievements, save slots and New Game+ |
| | | 200s endgame • hidden conditions, paid scouting, title defenses and Battle Olympia |
| | | Desktop edition • offline installer, save migration and update checks |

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
