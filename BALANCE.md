# Balance baseline • ab1a22c

## Playable kits

Career practice copies shared skills and specialties. Exhibition uses base values. The T drill uses a 1.15-second training windup with 4 base damage and 154 reach. Ranked timing is unchanged.

M2b foundation — `ABILITY_DATA` is the shared base for all nine hunter moves. `effectiveAbility` adds existing aura discounts and specialty upgrades, and `movesFor`/`techniqueCost` consume those values. This is a technical reader only; no base values or combat behavior were changed.

Source — game.js FIGHTERS, strike, ability, resolve and updateFighter. Values below are the base player records in K/L/I order. Times in seconds. Range is the record value in world units. Paper and Card spawn moving projectiles with 1.5 seconds of life, so their record range is not a hard collision cutoff. Cooldown starts on commitment.

| Hunter · speed | Move | Category | Aura | Startup | Range | Damage | Cooldown | Decision and reply |
|---|---|---|---:|---:|---:|---:|---:|---|
| Gon · 230 | Rock | Enhancement | 30 | 1.10 | 105 | 31 | 3.2 | Commit on recovery. Leave reach or dodge late. |
| Gon | Scissors | Transmutation | 24 | .65 | 180 | 20 | 2.8 | Catch a retreat. Bait at the edge. |
| Gon | Paper | Emission | 22 | .70 | 650 | 16 | 2.4 | Punish distance. Jump or dodge the shot. |
| Killua · 270 | Lightning Palm | Transmutation | 24 | .18 | 110 | 18 | 2.2 | Stun at close range. Deny entry. |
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
- Hit stun is .22 s normally, .72 electrical or .65 on knockdown before overrides. A struck player gets 1.18 s protection. Enemies get .92 or .72 for a noncritical Godspeed strike. Dashes cost 12 aura before upgrades, free without Nen. Repeated strikes within 2.15 s encourage guarded responses. Pressure scales with floor, arena and seat. Styles and signatures are indexed in [current state](CURRENT_STATE.md). Nine forms combine with launch, bind, vault, slow, push or break. Break drains eight aura or staggers a non-Nen target.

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
