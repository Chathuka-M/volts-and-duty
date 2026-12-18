# Volts & Duty

**Interactive power electronics labs, free in your browser.**
Live site: https://chathuka-m.github.io/volts-and-duty/

Each lab is one idea you can play with. Move a slider and the circuit re-solves instantly, with a guided tour that asks you to **predict** before it shows you.

| Area | Labs |
|---|---|
| Switching basics | Buck converter · Boost converter · Switch losses & junction temperature · Buck-boost & flyback |
| Inverters & modulation | Single-phase sine PWM · Three-phase PWM & space vectors |
| Resonant & isolated | LLC resonant converter |
| Control | PID step response |
| Energy systems | Battery pack builder · Solar array & MPPT · EV charging |
| Power quality | Harmonics & power factor |

## How it's built
Plain HTML, CSS and JavaScript, with no build step and no dependencies. Every lab is a small object in `js/labs-*.js` with its parameters, a `compute()` function, a guided tour and a "How it's calculated" table. Charts are hand-drawn SVG (`chart()` in `js/core.js`).

To add a lab, push a new object onto `LABS` and it appears in the catalogue automatically.

## Accuracy
Standard textbook models: ideal switches, small-ripple approximations, first-harmonic analysis for the LLC and a single-diode model for PV. They're for building intuition, not signing off a design. Each lab lists its assumptions.

## Credits
Built by Chathuka Madushanka (M.Eng Smart Grid Systems & Technologies, BCIT) with help from Claude, an AI assistant. The predict-then-play format was inspired by interactive engineering sites such as PhasorPlay; all content and code here are original.

MIT licence.
