# Python Adventure: The Lost Code

**Repair the Code. Restore the World. Become a Python Hero.**

An interactive educational Python adventure built with React, TypeScript, and Vite for beginner UK Level 2 Computer Programming students.

## Features

- **8 Worlds & 40 Complete Missions** reinforcing the first 8 weeks of introductory Python:
  1. **Starter Village** — Python basics, `print()`, syntax & sequence
  2. **Variable Forest** — Variables, strings, integers, floats & booleans
  3. **Operator Mines** — `input()`, `int()`, `float()` & arithmetic
  4. **Decision Castle** — `if`, `elif`, `else`, comparisons, indentation & `and`/`or`
  5. **Loop Laboratory** — `for` loops, `range(start, stop, step)` & Robot Escape
  6. **Infinite Volcano** — `while` loops, counter updates & stopping infinite loops
  7. **Merchant Town** — Calculators & GBP-to-EUR currency converters
  8. **The Final Boss** — Debugging, data types, algorithms, loops & Guess the Number (`break`)
- **Guided Python Code Editor** with syntax highlighting, visible indentation dots, line numbers, locked lines, Run Code, Check Solution, Reset Code, and a safe simulated Python terminal with infinite-loop protection.
- **BYTE Coding Companion** with 3 progressive authored hints per mission and encouraging diagnostic feedback (no external AI API required).
- **Interactive Visual Learning Tools** for variables, data types, Input–Process–Output, conditionals, `for` loops, `range()`, and `while` loops.
- **Unlockable Code Journal** covering 20 essential Python revision topics.
- **Browser `localStorage` Persistence** — no student login, email, or database required.
- **Local Teacher & Classroom Demo Menu** to unlock any world, browse by topic, display worked solutions on a classroom screen, or reset local progress.

## Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
```

## Deploying to GitHub Pages

`vite.config.ts` is configured with `base: './'`, so the static output in `dist/` can be deployed directly to GitHub Pages (via `gh-pages` branch, GitHub Actions, or serving `/dist`).
