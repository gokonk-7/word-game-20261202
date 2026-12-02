# WordForge — The Portmanteau Lab

Two words walk into a lab. One brand-new word walks out. Forge it before the timer runs out.

## The game

Each round shows two **parent words** (e.g. BREAKFAST + LUNCH) and a cheeky one-line
definition of their **blend word**. Click the letter tiles — or type on your keyboard —
to spell the blend (BRUNCH). 10 rounds, 31 real portmanteaus in the lab's book
(smorgasbord of smog, spork, glamping, frenemy, staycation, …).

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

The blend is never shown — only its parents and a joke definition. You have to *know*
the word (or deduce it from the letters on the rack) before you can forge it. Decoys
on the rack make guessing expensive: every wrong tile costs time.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network, no libraries — plain static files. Best score is kept in
localStorage. Screenshots: `?shot=1` how-to, `?shot=2` mid-round, `?shot=3` streak,
`?shot=4` end screen (add `&seed=1` for repeatable frames).
