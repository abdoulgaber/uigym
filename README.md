# UI GYM

Abdoulrahman's UI library: components, cards, dashboards and interactions, each one kept with the code that runs it and the prompt that makes it.

## Experiments

<!-- experiments:start -->
| Experiment | Type | What it is | Get it |
| --- | --- | --- | --- |
| [Snowy HR login](experiments/snowy-hr-login) | interaction | A New Year login where snow settles on the fields and brushes off under the cursor, and logging in draws 2027. | [Code](experiments/snowy-hr-login/index.html) · [Prompt](experiments/snowy-hr-login/prompt.md) |
| [Midnight widget](experiments/midnight-widget) | card | A New Year clock over a dotted globe: midnight hits, fireworks go off, and the map's own dots type HAPPY NEW YEAR. | [Code](experiments/midnight-widget/index.html) · [Prompt](experiments/midnight-widget/prompt.md) |
| [Hold to confirm](experiments/hold-to-confirm) | interaction | A destructive button you hold instead of an "Are you sure?" dialog, borrowed from game menus. | [Code](experiments/hold-to-confirm/index.html) · [Prompt](experiments/hold-to-confirm/prompt.md) |
| [Send money wave](experiments/send-money-wave) | interaction | Hold to send, the amount counts up, then a wave bends the review into the receipt. | [Code](experiments/send-money-wave/index.html) · [Prompt](experiments/send-money-wave/prompt.md) |
| [Mongez mascot states](experiments/mongez-mascot) | element | An AI assistant's face inside a glass helmet, with 14 states from listening to zoning out. | [Code](experiments/mongez-mascot/index.html) · [Prompt](experiments/mongez-mascot/prompt.md) |
| [Burning silk](experiments/burning-silk) | interaction | Take a match, strike it on the box and burn through a web of silk until the landscape behind it shows. | [Code](experiments/burning-silk/index.html) · [Prompt](experiments/burning-silk/prompt.md) |
| [Woven card studio](experiments/woven-card-studio) | card | A 3D bank card you design with nine Egyptian craft patterns, woven onto it tile by tile. | [Code](experiments/woven-card-studio/index.html) · [Prompt](experiments/woven-card-studio/prompt.md) |
<!-- experiments:end -->

## Browse it

Open `index.html` in a browser. There is nothing to install. The gallery runs every experiment live and has copy buttons for its prompt and code.

## Add an experiment

1. Create `experiments/your-experiment/` with:
   - `index.html`: the working demo in one file, with its CSS and JS inside it
   - `prompt.md`: the prompt that produces it (optional)
   - `meta.json`: its title, type, summary, date and tags. Copy [this one](experiments/hold-to-confirm/meta.json). Add `"pinned": true` to keep it at the front of the gallery.
2. Run `node scripts/build.mjs`. It updates the gallery and the table above.

`type` is `element`, `card`, `dashboard` or `interaction`.
