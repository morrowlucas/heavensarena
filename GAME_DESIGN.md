# Game design • Heaven’s Arena

## M4b · Rival notebook · PR #12

Medical remembers the latest ranked rival for each hunter. An executed signature unlocks one tell and one counter even when dodged. The rematch uses free dojo rules with an active opponent and regenerating health. Reception, Training, Rankings and Aya react to the latest ranked floor change or first title. The next result replaces the reaction.

## M4a · Outfitter preview · PR #11

Try one next rank that meets the hunter's Nen, peak floor and skill prerequisites. A shortfall in Jenny prevents purchase, but the free trial stays available. The comparison shows current and trial values. Conditional abilities explain the newly enabled effect. The dojo uses normal practice rules, including practice-only weapon access. End trial, reset or switch apps to return to the Outfitter with the owned build.

Cosmetics show the selected aura and trail on the current fighter in two lighting conditions. Restore equipped or reopen Cosmetics to discard pending selections. Previewing does not unlock Nen or bypass prestige. Buy or equip one item per action. A warning estimates whether that individual purchase leaves enough money for every remaining skill on a clean ascent. It never disables an otherwise valid purchase.

## M3e · Career records and release readiness · PR #10

My room is available from floor one. The hunter’s record distinguishes career results from the ten qualifying wins on floor 200. Wins by KO and TKO are separate. Draws and forfeits break a win streak. A recorded forfeit counts as a loss. Spending never reduces the gross prize counter. The highest floor includes a claimed Master seat, not a temporary fight venue.

An accepted K/L/I cast or G/H/B/N channel counts once, including an interrupted cast. Failed attempts, practice, rehearsal and exhibitions add nothing. Show the eight most recent ranked results, newest first, plus per-opponent totals in last-met order. Older untracked matches remain in the bout count. The ranking system, rewards, AI and unlocks are unchanged.

## v0.9.0-rc.2 · M3d stabilization

A basic strike shares one extension curve across the hunter and rival renderers. Killua transitions to a kick in the air. These poses do not change collision, range or damage. After repeated basic strikes from floor 100, some defensive rivals can dip a shoulder and delay a guarded counter. WAIT changes to DODGE NOW in the normal window. Move out or jump to avoid spending aura. Placement teaches movement, striking and dodging, then celebrates a win with the earned floor.

## v0.9.0-rc.1

An optional last-miss tip on career results opens the dojo with the same hunter. Blocked attacks start T, dodges, protection and interrupted charges start R, spacing and height misses open K. Reset repeats the drill. Back to result restores the bout without settling it twice.

**Design promise** — pick a hunter, read an opponent and learn a better answer to their next move. Make the next decision clear and keep encounters brisk. Build on the existing character RPG. No monetization.

## Playable today

Combat feedback follows the resolved event. A blocked or avoided attempt awards no points. The HUD tracks protection, and the impact label separates damage, points and interrupted abilities. Round decisions, forfeits and draws have no invented finishing attack. The next ranked result replaces the last medical report.

1. Tower Career opens in the Grand Concourse as the last selected fighter. Walk or tap to visit six rooms or open Fight directly. The [system register](CURRENT_STATE.md) identifies each host, interface and dependency.
2. Placement is a single 180-second knockout bout. A win with at least 80 HP in at most 20 seconds places at 50. Otherwise at least 50 HP places at 30 and the remaining wins at 10. Every placement pays 152 Jenny, including a retry on loss or draw.
3. From 10 through 190, wins pay for the floor fought and promote ten floors. Losses drop ten, bounded at 1. Draws hold position. Up to three 180-second rounds share HP and score. First to ten points or KO wins. At timeout compare points then HP. A tie draws. Voluntary forfeit counts as a loss.
4. Floor 100 grants lasting Nen access. Peak floor gates new training. Current floor gates private practice access. Hunter-specific purchases, equipped cosmetics and peak milestones survive demotion.
5. At 200, register on arrival day or enter a fight to register. Days advance by choice. Reaching day 90 without a bout while registered ends the run. Fighting resets the preparation clock. No real-time absence penalty. Weapons become legal. Each bout has one 180-second period. Ten wins before the fourth loss qualify for a seat. Disqualification resets the climb while retaining possessions and training.
6. Each normal 200s win awards one prestige and zero Jenny. Challenge a seat from 230 through 250. A failed challenge can be retried. A win earns five prestige and the title. Olympia eligibility is displayed. The tournament is unimplemented. Subsequent matches retain the title even on defeat.
7. Godspeed accelerates pursuit and strike recovery. The opponent keeps normal protection after contact. Lightning Palm trades a longer tell for critical scoring. In exhibitions and Floor Master challenges, a rival can dodge a long charge or anticipate pressure as protection expires. A tight combo can provoke Ko. Vary the rhythm, bait an evade or dodge the fist. This does not apply to qualification. Exhibition rotates AI hunters with 90-second bouts, three wins to finish and a separate local win counter. Practice suspends the clock and stakes. R requests one telegraphed 4-damage strike with a 1.15-second windup. T uses the same teaching pace but blocks early attacks. Dodge during the last 0.35 seconds or jump. Between bouts, the Codex and fighter panel offer practice even for career-locked moves.

## M3a career guidance in rc.1

New careers can open a dismissible placement guide at reception; the existing Fight action remains available without it. Reception shows the next objective and nearest milestone. Returning careers see their latest ranked result and next objective in the lobby. Battle results reuse the existing report and career transition to explain placement, promotion, demotion, forfeit, qualification reset and next steps. Defeats point to the existing guarded-counter practice or Nen Codex. Floor 200 guidance describes registration, legal weapons, prestige, the 90-day clock and ten wins before four losses; challenges explain the 230–250 seats, title and Olympia eligibility. This is informational only: no changed rule, new currency, save field or playable Olympia.

Rules live in game.js towerBout, careerResult, advancePreparation, reset, tick and finish. [Research](RESEARCH.md) and [earlier floor notes](README.md) supply background. Treat numeric thresholds, synthetic rivals, timing, prestige, floor-100 Nen, scoring adaptations and Elastic Recoil as game design. This audit checked implementation, not independent canon accuracy.

## Direction for future milestones

- Give a beginner one readable answer to the next threat. Let an expert trade position, startup and aura. Teach via the existing Codex, dojo and last report. Keep essential controls inside the game.
- Retain Gon’s commitment, Killua’s tempo and Hisoka’s range control. Make each distinguishable through decisions even with effects turned off. Show the downside of every power. Use authentic category labels without inventing a universal type advantage.
- Preserve the painted stages, character silhouettes and crowd progression. Prioritize readable contact, feet, guard, range and recovery before adding effects. Test with audio muted and reduced motion.
- Prefer optional rematches or conditional drills using existing rivals over another level track. A future vow should exchange a visible restriction for a counterable benefit, first in practice, only after design approval. No new currencies or compulsory daily visits.
- Keep single-player complete without a network. See [roadmap](ROADMAP.md) for decisions and gates.

## M3b combat and input in rc.1

A guarded counter shows its reach with an arrow. GUARDED changes to DODGE NOW in the final 350 ms. The bar fills toward the impact point.
