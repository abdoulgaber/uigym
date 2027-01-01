# UI GYM

A static UI library with no build tools or dependencies. Each experiment is one folder in `experiments/`; README.md describes the format.

- After any change in `experiments/`, run `node scripts/build.mjs` and commit its output. Never hand-edit `gallery/registry.js` or the README table.
- A demo is one self-contained `index.html` that also works inside a small sandboxed iframe (`allow-scripts` only: no storage, no parent access).
- `prompt.md` must be good enough to recreate the demo in a fresh chat: context, behaviour, states, accessibility, look.
- Every demo works with keyboard and touch, and respects reduced motion.
- Experiments may look nothing like each other or the gallery. Do not force a shared style on them.
