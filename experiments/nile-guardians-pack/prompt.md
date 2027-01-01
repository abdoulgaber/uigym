Build a 3D pack opening for a phone screen, as a static page with three.js 0.170 from a CDN and plain JavaScript. It should feel like opening a football or trading card pack, set in ancient Egypt. Each of four packs holds its own guardian: Horus (turquoise), Anubis (violet), Sekhmet (red) and Sobek (green).

(This prompt was written afterwards from the finished piece. The original was not saved with it. It covers the interaction, look and effects, but not the art: the four sculpted guardians and the desert render are files in this folder, `horus.js`, `anubis.js`, `sekhmet.js`, `sobek.js` and `desert.js`. Attach your own models, or the result will use simpler shapes.)

The stage: a phone lying in rippled desert sand, seen from above, with the live 3D scene placed exactly on its screen. On a narrow screen the phone and sand go away and the scene fills the display.

The sequence:
1. Pack. A crinkled metallic foil pack floats in front of a dim wall of scrolling hieroglyphs. Title, one line of subtitle, "Drag the edge to open", and four emblem buttons. Choosing another pack spins this one round and swaps the foil, glow and wall behind it.
2. Tear. Dragging across the top tears a jagged strip that curls away and follows the finger on a stiff spring. Light leaks from the cut. Past 95% it opens by itself.
3. Rise. The pack gapes to show it is full of sand. The card pushes up through the sand, which heaps around it and spills over the torn edge in streams, then the pack drops away.
4. Tease. The blank card turns once for each clue, about a second apart: role, temple, rating. Smoke inside the card and a glow around the screen edge rise with each one.
5. Reveal. The card spins twice, a shock ring goes out, and the guardian appears on it with the rating, name and six stats. Buttons: "Evolve" and "Open another".
6. Evolve. A wave of bent light starts at the button and crosses the screen. Behind it the guardian stands full size in front of a huge rating, above three smoky glass stat tiles and a "Hold to evolve" button.
7. Hold for 2.6 seconds. The button fills, a scan line climbs the guardian, the phone trembles, and the sand dances beside it. Letting go early drains it. At full, a gold wave crosses the screen, a pulse rolls out through the desert, the guardian turns to gold, the rating and stats count up by 3, and the level goes from 7 to 8. The button becomes "Add to squad" and moves on to the next pack.

Colour: each pack has one colour on black. Keep gold for the evolution only, so it means something.

Language: Arabic (right to left, Arabic numerals) and English, with an EN / EG switch that changes everything, including the print on the foil, behind the same wave. Heavy display lettering, not a system font.

Sound: off by default, all synthesised. Tear, whoosh, rising tone while holding, a chord on evolving. Short vibration on phones.

Controls: touch and mouse; Space or Enter tears the pack and holds the button; left and right arrows change pack; L language, S sound, R restart, D plays itself for a screen recording, H hides the controls.

Performance: load each guardian only when needed, draw everything once before starting so nothing stutters mid-show, and lower the resolution if frames take too long. If a guardian is not ready at the reveal, keep the card turning and say so.

Reduced motion: no screen shake, no spinning card, no waves or moving sand. Use plain dissolves and keep the same steps.
