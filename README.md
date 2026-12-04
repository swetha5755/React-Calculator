# React Calculator

A clean, responsive calculator built with React and Vite. It handles the everyday operations, works with both mouse/touch and keyboard, and fails gracefully on bad input. The code is small and commented only where it needs to be, so it doubles as a good project to learn from.

## Screenshots

> Add your own screenshots here after running the app.

| Desktop | Mobile |
| ------- | ------ |
| ![Desktop screenshot placeholder](./screenshots/desktop.png) | ![Mobile screenshot placeholder](./screenshots/mobile.png) |

## Features

- Addition, subtraction, multiplication and division
- Decimal numbers, without floating-point noise (`0.1 + 0.2` gives `0.3`)
- Percentage: `50 %` gives `0.5`, and `200 + 10 %` gives `220`, like a pocket calculator
- **AC** clears everything, **DEL** removes the last digit
- Chained calculations (`2 + 3 × 4 =` evaluates left to right)
- Full keyboard support, with the matching on-screen key lighting up
- Handles division by zero, overflow, and invalid input with a clear message
- Thousands separators and automatic font shrinking for long numbers
- Responsive layout, visible keyboard focus, screen-reader friendly display, reduced-motion support

### Keyboard shortcuts

| Key | Action |
| --- | ------ |
| `0`-`9` | Enter digits |
| `.` or `,` | Decimal point |
| `+` `-` `*` `/` (also `x`) | Operators |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last digit |
| `Esc`, `Delete` or `C` | All clear |
| `%` | Percent |

## Technologies used

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- JavaScript (ES modules) and plain CSS
- [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/react) for tests

## Folder structure

```
react-calculator/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Button.jsx          # One reusable key
│   │   ├── Calculator.jsx      # State, keypad and keyboard handling
│   │   ├── Calculator.test.jsx # UI tests
│   │   └── Display.jsx         # Expression + result screen
│   ├── styles/
│   │   └── Calculator.css      # Calculator styles
│   ├── utils/
│   │   ├── calculatorLogic.js      # Pure logic: reducer, math, formatting, key mapping
│   │   └── calculatorLogic.test.js # Logic tests
│   ├── App.css                 # Page-level styles
│   ├── App.jsx
│   ├── main.jsx                # Entry point
│   └── setupTests.js           # Test setup
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

All calculator behavior lives in `src/utils/calculatorLogic.js` as a plain reducer, which keeps the React components small and makes the logic easy to test.

## Installation

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
git clone https://github.com/<your-username>/react-calculator.git
cd react-calculator
npm install
```

## How to run locally

```bash
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

Other commands:

```bash
npm test           # run the test suite once
npm run test:watch # re-run tests on change
npm run build      # create a production build in dist/
npm run preview    # serve the production build locally
```

## GitHub repository setup

This project is already a Git repository with an initial commit. To publish it:

**Option 1: GitHub CLI** (after `gh auth login`)

```bash
gh repo create react-calculator --public --source=. --remote=origin --push
```

**Option 2: GitHub website**

1. Create an empty repository named `react-calculator` at https://github.com/new (do not add a README, `.gitignore` or license).
2. Connect and push:

```bash
git remote add origin https://github.com/<your-username>/react-calculator.git
git branch -M main
git push -u origin main
```

If the initial commit was made with a placeholder author, fix it before pushing:

```bash
git config user.name "Your Name"
git config user.email "you@example.com"
git commit --amend --reset-author --no-edit
```

## License

Free to use and modify for learning and personal projects.
