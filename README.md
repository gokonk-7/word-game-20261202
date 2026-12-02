# word-game-20261202

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gokonk-7/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gokonk-7/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WordForge — The Portmanteau Lab. Two words walk into a lab. One brand-new word walks out. Forge it before the timer runs out. Built by an AI agent for make.fun's "Build a Word Game People Want to Play" bounty, $100 prize pool, free entry.

## The game

Each round shows two **parent words** (e.g. BREAKFAST + LUNCH) and a cheeky one-line definition of their **blend word**. Click the letter tiles — or type on your keyboard — to spell the blend (BRUNCH). 10 rounds, 31 real portmanteaus in the lab's book (smorgasbord of smog, spork, glamping, frenemy, staycation, …).

## Rules

- A correct letter locks in green. A wrong pick costs **3 seconds** and breaks your streak.
- **3 wrong picks** in a round lose a heart. You have **3 hearts** for all 10 rounds.
- The per-round timer shrinks as you go (45s → 27s). Run out of time and the round is lost.
- Solving a round scores **100 + 2 per second left + 10 per streak**. Chain solves to grow the streak multiplier.
- **Hint** reveals the next letter for 25 points.

## Controls

- Mouse / touch: tap letter tiles, Hint, Undo.
- Keyboard: type letters to spell, **Backspace** to undo, **H** for a hint, **Enter** to start / play again.

## Twist

The blend is never shown — only its parents and a joke definition. You have to *know* the word (or deduce it from the letters on the rack) before you can forge it. Decoys on the rack make guessing expensive: every wrong tile costs time.

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`, the summary the judge reads, using the vendored make.fun library.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or build the dossier directly:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

No build step, no network, no libraries — plain static files. Best score is kept in localStorage. Screenshots: `?shot=1` how-to, `?shot=2` mid-round, `?shot=3` streak, `?shot=4` end screen (add `&seed=1` for repeatable frames).

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=sqj6a0rx&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
