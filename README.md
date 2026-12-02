# Sunlit Terrace

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/25xr7yrs2y-oss/sunlit-terrace-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/25xr7yrs2y-oss/sunlit-terrace-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Tend eight beds through sixteen days above the bay. Grow Ruby Radish, Gold Tomato, Sun Squash, Velvet Basil, Calendula, Lavender, Cosmos, and Winter Hellebore for four seasonal markets. Check the ledger for the next basket or bouquet. Delivering it earns points and compost. Each missed deadline costs one of your three lives.

Rain wets uncovered beds and heat dries them faster. Rotate plant families to enrich soil, or add compost for a bigger harvest. Bring bees to buds and blooms to add an item to the basket. Ladybirds clear aphids that stall growth and block harvest. In winter, use up to three glass covers to shelter tender crops and leave open beds fallow to restore fertility.

## Play

Open `game/index.html` in desktop Chrome, or serve `game/` with any static HTTP server. The game runs from its own files.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Select a seed | `1`–`8` | Click a crop in the inventory |
| Work a bed | Arrow keys to focus a bed, then `Space` to use the selected tool | Click a bed with the selected tool |
| Choose a terrace tool | `W` water, `E` harvest, `C` compost | Click its Terrace button |
| Choose a habitat tool | `B` bee, `P` ladybird, `G` glass | Click its Habitat button |
| Fill the market order | `D` | Click the delivery button |
| End the day | `Enter` | Click End Day |
| Toggle sound | `M` | Click the sound control |
| Play again | `R` on the result screen | Click the replay button |

## Package

Run `MAKEFUN_OUTPUT_DIR=./out node main.ts` to copy the static game and the captured browser screenshots into `out/` and build the make.fun dossier. The first screenshot by filename is the cover.

[Spring cover](screenshots/01-spring.jpg) · [Summer](screenshots/02-summer.jpg) · [Autumn](screenshots/03-autumn.jpg) · [Winter](screenshots/04-winter.jpg)
