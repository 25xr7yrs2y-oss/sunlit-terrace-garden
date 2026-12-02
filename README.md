# Sunlit Terrace

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/25xr7yrs2y-oss/sunlit-terrace-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/25xr7yrs2y-oss/sunlit-terrace-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Raise a kitchen garden above the bay in a twelve-day season. Sow quick Ruby Radishes and Velvet Basil for early orders, or reserve beds and water for slower Gold Tomatoes and Sun Squash. Read the calendar before planting. Rain waters every bed, heat dries the soil faster, and compost doubles the harvest from a rich bed.

Harvest crops into your basket and fill the three market orders across Spring, Early Summer, and Late Summer. Orders award points and compost. Each missed deadline costs one of your three lives.

## Play

Open `game/index.html` in desktop Chrome, or serve `game/` with any static HTTP server. The game runs from its own files.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Select a seed | `1`–`4` | Click a seed packet |
| Work a bed | Arrow keys to focus a bed, then `Space` to use the selected tool | Click a bed with the selected tool |
| Choose a tool | `W` water, `E` harvest, `C` compost | Click a tool |
| Fill the market order | `D` | Click the delivery button |
| End the day | `Enter` | Click End Day |
| Toggle sound | `M` | Click the sound control |
| Play again | `R` on the result screen | Click the replay button |

## Package

Run `MAKEFUN_OUTPUT_DIR=./out node main.ts` to copy the static game and the captured browser screenshots into `out/` and build the make.fun dossier. The first screenshot by filename is the cover.
