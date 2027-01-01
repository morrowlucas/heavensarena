# Balance baseline • ab1a22c

## M4b · Rival notebook · PR #12

Rematches reuse the rival and original tier pressure in untimed dojo practice. The player has training access to Nen even after placement. Ranked counters, scoring, prizes and preparation remain outside this mode. The practice opponent does not adapt across sessions.

## M4a · Outfitter preview · PR #11

Run `node tests/budget.cjs` for all three hunters, three placements and three paths. Each path buys the listed upgrades when eligible at checkpoints. The table shows Jenny **after purchases** for a clean floor 50 placement, with no cosmetics. Tuition is identical across hunters. Specialist abilities differ.

| Path | Floor 100 | Floor 150 | Floor 190 | Floor 200 |
|---|---:|---:|---:|---:|
| Efficiency, Steady Ten, first specialist branch | 222,652 | 409,852 | 872,552 | 1,092,552 |
| Footwork, Quiet breath, second specialist branch | 247,652 | 484,852 | 1,167,552 | 1,387,552 |
| All five specialties | 232,652 | 584,852 | 1,107,552 | 1,327,552 |

Placements at 30 and 10 add 51,600 and 72,200 respectively at every checkpoint because those routes include more paying bouts. A fast placement earns 1,747,552 through floor 200. All training costs 1,475,000, leaving 272,552 for gear. All cosmetics cost 689,200, leaving a shortfall of 416,648. For example, Frost and Plasma together cost 360,000. Once at floor 200, ordinary wins earn zero Jenny. Old balances, owned gear, repeat wins after demotion and legacy awards can give more spending room.

The warning uses the actual wallet and subtracts only unlearned skills. It assumes no repeat fights, uses the shortest placement route on floor one and excludes any hypothetical return to lower floors. No price changes or refunds.

## M3e · Career records and release readiness · PR #10

No changes to damage, movement, timing, payouts or AI. Compared 1,656 cases per revision against rc.2 using eight seeds per matchup, three hunters, two exhibition opponents and all 21 seats at three cadences. The combat traces matched. Player wins below are scripted checks, not human win rates.

| Decision interval in ticks | Exhibition wins / 48 | Master wins / 504 | Master wins by Gon / Killua / Hisoka |
|---|---:|---:|---|
| 18 | 44 | 463 | 133 / 168 / 162 |
| 30 ± 10 | 41 | 424 | 117 / 153 / 154 |
| 48 | 36 | 307 | 69 / 130 / 108 |

At the slow cadence Gon won 69 of 168 seat bouts against Killua’s 130 of 168. Test missed charge windows and punish timing with human players before changing either kit. Each reactive climb with seed 73 reached Master in 27 bouts.

## v0.9.0-rc.2 · M3d stabilization

A non-heavy guarded reply by a guard, counter or master style after repeated strikes has a 32% chance to add 180 ms from floor 100. This roll occurs only if the opponent has already chosen a qualifying response. No input prediction, new damage or reduced dodge window. Practice and exhibition are excluded.

Matched rc.1 and PR #8 runs used 600 close-range bouts per revision. Successful enemy dodges changed from 254/8,236 to 251/8,237 committed attacks. Both medians were 13.03 s. The 21-seat matrix used 189 Master bouts per cadence on each build. Player wins at 18 ticks held at 184, jittered 30 rose from 168 to 170 and 48 rose from 117 to 122. Exhibition totals stayed 15/18, 15/18 and 13/18. A readable delay may help slower players. Test with people before adjusting difficulty.

## v0.9.0-rc.1

600 seeded bouts per revision. Enemy DODGED events per 100 committed attacks rose from 2.508 to 3.084 (+23%). Gon 3.209 → 4.203, Killua 0.402 → 0.725, Hisoka 3.565 → 4.023. Median bout seconds 13.11 → 13.03. Repeated strike reads start at floor 100. Completed placement bouts keep their prize. Forfeits pay zero.

## M2c Killua retest

Godspeed retains its movement bonus, duration and 0.55 s basic strike cooldown. It no longer also shortens a rival’s protection. Lightning Palm now rewards a landed hit with two points before any knockdown bonus, with an additional 80 ms to interrupt it. Its aura cost, cooldown and electrical stun are unchanged.

| Decisions | Killua title wins before → after (63 each) | Gon after | Hisoka after | All hunters’ median title time after |
|---|---|---|---|---|
| 150 ms | 63 → 62 | 57 | 62 | 12.73 s |
| 400 ms | 9 → 50 | 27 | 54 | 13.74 s |
| 167–333 ms | 50 → 58 | 51 | 60 | 13.13 s |

The gap between fixed rates fell from 54 to 12 wins, primarily because slower inputs became more viable. Fast play remains strong across the roster. The three scripts won 17, 14 and 16 of 18 exhibitions respectively. Across all 621 cases no discrete action was rejected. These policies use exact information. Confirm with human players before further tuning.

The seed 73 replay covered 1,031 career bouts. The same 12 of 21 policies reached a title as before. Killua’s slower advanced and trained runs finished in 32 and 36 bouts respectively.

## M2c initial AI verification before Killua retest

Base loadouts, seeds 73, 344 and 615. Outcomes measure a script, not a human skill tier. The decision intervals are 18 or 48 simulation frames. Times are median combat seconds. Wins and points are from the player and rival perspectives respectively.

| Mode | Interval | Player wins before → after | Rival points per bout | Time before → after |
|---|---|---|---|---|
| Exhibition | 150 ms | 18/18 → 17/18 | 0 → 6.56 | 9.51 → 12.43 |
| Exhibition | 400 ms | 18/18 → 11/18 | 0 → 8.67 | 10.13 → 14.53 |
| Master | 150 ms | 189/189 → 182/189 | 1.86 → 6.42 | 10.78 → 12.28 |
| Master | 400 ms | 189/189 → 90/189 | 4.95 → 8.97 | 12.13 → 14.32 |

The CPU previously spent much of the opening exchange retreating or waiting through its protection. Shorter recovery now allows replies. Rivals can spend aura to evade a visible charge or a follow-up after consecutive hits. A dodge has a 2.2 second recovery. Contacts less than 1.08 seconds apart can provoke Ko using its existing cost and cooldown. Extra exchanges raised median time by 1.50 to 4.40 seconds without increasing HP or point limits.

Of 63 title bouts per fighter, fast/slow wins were 57/27 for Gon, 63/9 for Killua and 62/54 for Hisoka. Zero of 5,363 discrete actions were rejected. The policy uses perfect range and cooldown information but only dodges marked counters. Test less regular timing and human reactions before changing hunter stats.

A first pass extending the changes to qualifiers left every slower trained career short of a title. Restricting them to exhibitions and challenges restored all three. Across 1,037 final career bouts using seed 73 and a 70-bout cap, the same 12 of 21 policies won titles as before. Trained slow runs now needed 49, 32 and 36 bouts respectively. No held-strike run earned a title.

## M2c preliminary simulation

Across seeds 73, 344 and 615 the automated player won 18/18 exhibitions and 189/189 Floor Master challenges. Median combat times were 9.51 s and 10.78 s respectively. All 2,746 discrete actions were accepted. This policy reads exact range, cooldowns and counter timing every 150 ms. It is an upper bound on this particular scripted strategy’s performance in these samples, not an estimate of human win rates. Compare less precise policies and slower decisions before tuning.

## Playable kits

Career practice copies shared skills and specialties. Exhibition uses base values. The T drill uses a 1.15-second training windup with 4 base damage and 154 reach. Ranked timing is unchanged.

M2b foundation — `ABILITY_DATA` is the shared base for all nine hunter moves. `effectiveAbility` adds existing aura discounts and specialty upgrades, and `movesFor`/`techniqueCost` consume those values. This is a technical reader only; no base values or combat behavior were changed.

Source — game.js FIGHTERS, strike, ability, resolve and updateFighter. Values below are the base player records in K/L/I order. Times in seconds. Range is the record value in world units. Paper and Card spawn moving projectiles with 1.5 seconds of life, so their record range is not a hard collision cutoff. Cooldown starts on commitment.

| Hunter · speed | Move | Category | Aura | Startup | Range | Damage | Cooldown | Decision and reply |
|---|---|---|---:|---:|---:|---:|---:|---|
| Gon · 230 | Rock | Enhancement | 30 | 1.10 | 105 | 31 | 3.2 | Commit on recovery. Leave reach or dodge late. |
| Gon | Scissors | Transmutation | 24 | .65 | 180 | 20 | 2.8 | Catch a retreat. Bait at the edge. |
| Gon | Paper | Emission | 22 | .70 | 650 | 16 | 2.4 | Punish distance. Jump or dodge the shot. |
| Killua · 270 | Lightning Palm | Transmutation | 24 | .26 | 110 | 20 | 2.2 | Stun at close range. Deny entry. |
| Killua | Thunderbolt | Transmutation | 30 | .55 | 310 | 21 | 3.5 | Catch midrange movement. Dodge the release. |
| Killua | Godspeed | Transmutation | 42 | .10 | self | 0 | 11 | Chase for six seconds. Conserve guard and punish exhaustion. |
| Hisoka · 235 | Bungee Gum | Transmutation | 25 | .45 | 380 | 12 | 3.2 | Pull into follow-up range. Avoid attachment. |
| Hisoka | Shu Playing Card | Aura application | 18 | .20 | 650 | 15 | 1.8 | Fast projectile. Ranked weapons require 200. |
| Hisoka | Elastic Recoil | Game adaptation | 32 | .30 | 240 | 24 | 4.5 | Advance into a strike. Evade and punish the landing. |

## Damage, defense and tempo

- Base hunter HP and aura cap are 100. Placement rivals have 46 HP, later lower divisions 58 + round(floor / 7), 200s 100 and challenges 135. Player J starts in .13 s for 8 with .76 cooldown and 105 reach. Godspeed makes it 9 with .55 cooldown and multiplies player speed by 1.55. A charging ability reduces movement to 28%.
- Q cycles Ten (+4 aura/s and ×.78 incoming), Ren (−7/s and ×1.25 outgoing), Zetsu (+19/s and ×1.55 incoming, cancels offensive effects and blocks Nen use). Distant new targeting is suppressed beyond 245. Existing projectiles persist. F cycles 50/80/20 percent attack. Ryu bias is (share − 50) / 150, zero in Zetsu. It multiplies both output and incoming damage by 1 + bias. Switching to Ten guard focus opens .35 s for +5 aura on contact.
- Gyo costs 10 for 5 s with 8 s recovery. It shows tells and gives a ×1.25 strike against an attacking target. Ko costs 22 for 2.5 s with 6 s recovery. J becomes 23 base and incoming focus factor becomes ×1.5. Ten can still mitigate it. Ken costs 20 for 3 s with 8 s recovery. Incoming ×.5, outgoing and movement ×.7. En costs 16 for 5 s with 9 s recovery. Dodge within 205 units and the final .35 s for +8 and strike reset. Only one discipline stays active.
- hit multiplies base by output, Gyo if eligible, defender focus/discipline and stance. A guarded counter rejects hits. Invulnerability also rejects contact. Clean hits score one, base damage ≥20 scores two, surviving career targets above placement taking ≥23 actual damage add a knockdown point. Example — unmodified Scissors into balanced Ten deals 15.6 but scores two. Rock deals 24.18 and scores three if survived in ranked divisions. Score and health reward different decisions.
- Hit stun is .22 s normally, .72 electrical or .65 on knockdown before overrides. A struck player gets 1.18 s protection. Enemies get .92 even against noncritical Godspeed strikes. Dashes cost 12 aura before upgrades, free without Nen. Repeated strikes within 2.15 s encourage guarded responses. Pressure scales with floor, arena and seat. Styles and signatures are indexed in [current state](CURRENT_STATE.md). Nine forms combine with launch, bind, vault, slow, push or break. Break drains eight aura or staggers a non-Nen target.

## Training and money

Shared per-hunter tree — efficiency ranks at 100/120/160 cost 50k/120k/220k and save two aura each. Footwork at 100/120 costs 25k/95k and saves two per dodge per rank. At 140, second ranks open Steady Ten (+1/s, 135k) and Quiet breath (+4/s, 110k) respectively. Both enable Ren mastery (one less drain/s, 300k at 190). Total 1,055,000.

Specialties cost 40k, 40k, 90k, 90k and 160k at peaks 100, 100, 130, 150 and 180. First unlocks third, second unlocks fourth, both paths unlock fifth. Total 420,000 per hunter.

### Gon

1. **Rock timing** — Rock charges 0.18s faster.
2. **Long scissors** — Scissors reaches 35 units farther.
3. **False start** — Dodge during Rock to recover 12 aura and halve its remaining cooldown.
4. **Heavy paper** — Paper deals 4 more base damage.
5. **Second wind** — Connecting with Rock restores 10 aura.

### Killua

1. **Static palm** — Lightning Palm stuns for an extra 0.18s.
2. **Flash step** — Dodge 34 units farther.
3. **Storm reach** — Thunderbolt reaches 50 units farther.
4. **Speed of lightning** — Godspeed lasts 1.5s longer.
5. **Whirlwind** — A timed En dodge refreshes Lightning Palm.

### Hisoka

1. **Long thread** — Bungee Gum reaches 60 units farther.
2. **Elastic stride** — Recoil reaches and travels 40 units farther.
3. **Snap back** — After a pull, strike 0.2s sooner.
4. **Card control** — Playing Card recovers 0.45s faster. Weapons unlock at 200.
5. **Sticky snare** — Recoil leaves a gum trap for 4s. Crossing it slows the rival for 1.5s.

### Economy check

prizeFor interpolates geometrically and rounds to hundreds between 8k/50k/85k/145k/220k at floors 10/50/100/150/190. Including placement, clean climbs from 10/30/50 earn 1,819,752 / 1,799,152 / 1,747,552. All 17 cosmetics cost 689,200 combined. Starlight needs three prestige plus 5,000 Jenny. A fast placement leaves 272,552 after both trees. Buying everything is 416,648 beyond that route. At 200 there is no ordinary income. Measure how often players regret early gear spending before changing any prices. Never silently rescale legacy funds.

## Scripted results

M2a repeats the M1 seed-73 benchmark without changing combat values. Presentation uses existing impact flags and awarded points. Only landing blows on ranked scoring floors or in exhibition advertise score gains. Activation sounds are separate from contact and cannot change the simulation.

Seed 73, 70-bout cap, three hunters per strategy. Each cell gives a title or cap followed by the script’s count of non-wins.

| Strategy | Gon | Killua | Hisoka |
|---|---|---|---|
| Held | cap 23 | cap 17 | cap 23 |
| Timed basics | cap 13 | title 6 | cap 11 |
| Advanced | title 1 | title 0 | title 0 |
| Trained | title 0 | title 0 | title 0 |
| Slow basics | cap 32 | cap 31 | cap 31 |
| Slow advanced | cap 22 | title 2 | title 0 |
| Slow trained | title 6 | title 3 | title 0 |

12 of 21 careers reached a title in 978 total fights. [Earlier benchmark](PLAYTEST.md) reported 38/63 with three seeds. These runs share a seed and must not be pooled as independent trials. They measure AI exploitation under scripted input, not player skill or PvP fairness. Only Killua cleared timed basics here. All trained fast scripts went undefeated. Test multiple seeds, all seats and human reaction times before any nerf.
