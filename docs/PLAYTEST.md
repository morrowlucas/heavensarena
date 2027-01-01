# Tower balance retest

**38 of 63 scripted careers earned a title within 70 bouts.** The previous run had 63 of 63. This is a strategy stress test, not a human completion rate. The [retest data](../tests/climb-balanced.json) covers 2,927 ranked fights. The shortest was 6.88 game seconds. A failed climb means the script hit the 70-bout limit.

| Strategy | Titles out of 9 | Fights | Losses | No damage taken | Mean seconds |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pursue and hold J | 0 | 630 | 229 | 13 | 15.58 |
| Timed strikes | 5 | 493 | 67 | 19 | 13.34 |
| Advanced | 9 | 246 | 3 | 9 | 11.63 |
| Trained | 9 | 243 | 0 | 9 | 11.04 |
| Slower strikes | 0 | 630 | 286 | 8 | 19.30 |
| Slower advanced | 7 | 370 | 69 | 8 | 17.41 |
| Slower trained | 8 | 315 | 34 | 9 | 16.76 |

### What changed

- Rivals can recover before the next punch. A gold ring and filling line signal a guarded counter. Repeated punches increase the chance of a heavy response as the tower rises. Jump, dodge or leave its reach and punish the recovery. Placement keeps the forgiving opener.
- Godspeed retains faster movement and strikes. It no longer cuts the recovery window after special or critical hits. Trained averages from floor 100 rose from 4.73 to 9.62 seconds for Killua, 6.89 to 11.91 for Gon and 9.01 to 11.16 for Hisoka. Killua’s fastest trained 200s bout was 7.83 seconds.
- All 18 trained scripts unlocked specialist purchases at 100, 100, 130, 150 and 180. Total tuition stays at 420,000 Jenny. Shared training now progresses through floor 190. Demotion retains milestones and learned skills.
- En’s hint and counter use the same inclusive threshold. Tests cover 95, 96 and 97 ticks at 120 Hz, and both sides of the 205-unit range boundary.

### Reproduce locally

Run `node tests/climb.cjs 3` for the seven strategies below. Run `node tests/climb.cjs 3 reactive` for [nine additional careers](../tests/climb-reactive.json) that dodge when the counter has 0.32 seconds remaining or less. All nine cleared in 243 total fights, averaging 10.03 seconds. These extra runs are excluded from the main comparison.

**Remaining judgment call.** Fast trained scripts still win consistently. Slower players relying only on strikes may find advanced floors punishing. Check the readability of the counter warning on touchscreens and the difficulty curve with human players before further tuning.

---

## Original benchmark

**Verdict — progression works, but the combat balance needs another pass.** All 63 simulated careers took the shortest route to Floor Master. No losses or draws occurred in 1,701 ranked bouts. These are scripted results, not human win rates.

## Setup

Run `node tests/climb.cjs 3` from the game directory on the original build to reproduce the [original bouts](../tests/climb-results.json). Each combination of hunter and input strategy used three seeded runs with a fresh in-memory save. The runner advances the combat simulation at 120 Hz, bypassing presentation time. It uses normal inputs, rewards and purchases, reopens the save on arrival at 200, then challenges the default master on floor 230. Each career is capped at 70 fights. Seeds are repeated across strategies, and some fights were identical because the rival never had a chance to act.

The pursuit scripts adjust direction every 150 ms. The held strategy holds J throughout. Timed strategies read attack state, distance and immunity. The slower variants wait approximately three seconds before acting, check every 400 ms and occasionally skip an action. They are not models of human skill. Advanced scripts use fighter moves plus situational Gyo, Ko and Ken. Trained scripts also buy all five unique skills as soon as possible. No shared upgrades or cosmetics were bought.

| Strategy | Wins | No damage taken | Mean game seconds |
| --- | ---: | ---: | ---: |
| Pursue and hold J | 243 | 243 | 15.09 |
| Timed strikes | 243 | 243 | 10.85 |
| Advanced | 243 | 228 | 7.86 |
| Trained | 243 | 243 | 7.48 |
| Slower strikes | 243 | 51 | 19.55 |
| Slower advanced | 243 | 112 | 14.99 |
| Slower trained | 243 | 112 | 14.70 |

## Findings in priority order

1. **Repeatable attack denial.** Timed strikes prevented every rival attack from starting. Held strikes allowed 1,152 attack starts but zero damaging hits. A hit delays the rival's next decision by at least 1.18s, while standard immunity lasts 0.92s. Further hits reset the delay and interrupt windups. Test a bounded recovery or defensive escape after consecutive hits before raising damage. Preserve the opening grace period.
2. **Very short upper-floor fights.** On floors 100 and above, trained Gon averaged 6.89s, Killua 4.73s and Hisoka 9.01s. All 33 trained fast Killua bouts in the 200s, including title fights, lasted under five seconds. The same strategy before buying skills also averaged 4.73s on floors 100 and above. Check rival responses to Godspeed before reducing skill benefits.
3. **Front-loaded progression.** A clean climb from placement to floor 100 banked 312,652 Jenny. Four specialist nodes cost 260,000 combined. All 18 specialist runs completed their 420,000-Jenny tree on floor 120. Total earnings were 1,747,552 Jenny per climb, leaving 1,327,552 after specialist training. All 200s bouts preserved Jenny and each career earned 15 prestige. Consider later mastery milestones if the goal is to spread purchases across the climb.
4. **En boundary.** In a separate practice drill at 88 units with each fighter, dodging with 0.358s left gave no bonus and 0.342s gave the expected 8 aura refund and strike reset. At exactly 96 ticks into the 1.15s drill, floating-point time was 0.35000000000000175, delaying the nominal 0.35s threshold one simulation tick. At 206 units the bonus correctly stayed off.

The simulation does not assess frame smoothness, sound, touch responsiveness or subjective difficulty. No live saves or gameplay values were changed.
