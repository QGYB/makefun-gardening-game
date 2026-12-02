# Emberbrook Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/QGYB/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/QGYB/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Tend a hillside garden through four seven-day seasons. Water tonight's crop, bring in the ripe produce, and decide what deserves a plot before the weather turns.

## How to play

- Click a seed packet to select it. Click a plot to use Plant (1), Water (2), Harvest (3), or Compost (4).
- Refill a six-charge watering can at the well. The first fill each day is free and later fills cost 2 coins. Compost costs 3 coins and adds one night of growth to a watered crop.
- Buy seeds from the seed shelf. Sell the harvest basket to fund the next planting. Harvesting in a crop's favored season yields two units.
- Press Space or click End Day to grow watered crops overnight. Dry soil stalls growth, and each moist night uses one moisture level. Check the calendar before planting slower crops.
- P pauses, M mutes, and R begins a fresh year. On the garden canvas, the arrow keys select a plot and Enter uses the current tool.
- The year ends after day 28. Final score counts cash, unsold produce at market value, and two points per unit harvested.

## Run locally

With Node.js 22.18 or later, run `node serve.ts` and open `http://localhost:8080` in desktop Chrome. The game runs from static files without external assets or services.

The browser also accepts `?shot=start|play|harvest|end&seed=7` to stage a deterministic view using the same gardening rules.

Package the entry with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Why this game works

The inherited beds start with a ripe Sunpetal, a growing Moonberry, and a Star Carrot sprout. That gives you an immediate harvest and a reason to check the soil before committing new seeds.

One watering lasts up to three nights, so you can spend today's free refill on new plantings while damp beds keep growing. Moonberries mature faster in summer and yield twice as much when picked before autumn. A late planting can still pay off, though its harvest may lose the seasonal bonus. The overnight report shows which beds grew and how many went dry, so you can adjust the next day's watering.
