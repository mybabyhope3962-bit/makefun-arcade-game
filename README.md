# STARFORGE — an arcade game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/mybabyhope3962-bit/makefun-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/mybabyhope3962-bit/makefun-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An entry for make.fun's **best-arcade-game** bounty, https://make.fun/bounty/best-arcade-game-20261201-2000.

Steer a forge-cart on a rail under a night sky. Star-shards fall in three
colours — catch them in the crucible; three of a colour in a row forge a
star (+90, streak pips under the score show progress, every 4th forged star
earns a life). Golden shards pay 50. Ember-bombs cost a life if caught, and
a shard that hits the ground breaks your streak. Waves escalate fall speed
and bomb share, with wave-clear bonuses, 3 lives, title / pause / game-over
screens, instant restart, and synthesized WebAudio effects (no audio files).
Keyboard (arrows / A,D, Space, P, M) and mouse steering.

Run locally: `node serve.ts` and open the printed URL. The hand-in program
`main.ts` copies `game/` and `screenshots/` to the output dir and writes
`dossier.json`.
