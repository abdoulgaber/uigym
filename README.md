# UI GYM

Abdoulrahman's UI library: components, cards, dashboards and interactions, each one kept with the code that runs it and the prompt that makes it.

## Experiments

<!-- experiments:start -->
| Experiment | Type | What it is | Get it |
| --- | --- | --- | --- |
| [Snowy HR login](experiments/snowy-hr-login) | interaction | A New Year login where snow settles on the fields and brushes off under the cursor, and logging in draws 2027. | [Code](experiments/snowy-hr-login/index.html) · [Prompt](experiments/snowy-hr-login/prompt.md) |
| [Hold to confirm](experiments/hold-to-confirm) | interaction | A destructive button you hold instead of an "Are you sure?" dialog, borrowed from game menus. | [Code](experiments/hold-to-confirm/index.html) · [Prompt](experiments/hold-to-confirm/prompt.md) |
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
