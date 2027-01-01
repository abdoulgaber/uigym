Build a bank card customiser as one HTML file with three.js r128 from a CDN: a 3D card on one side, controls on the other. The visitor picks a pattern from Egyptian craft and watches it get woven onto the card piece by piece. The brand is a made-up Egyptian fintech called وكالة (Wekala). All copy is in Egyptian Arabic, right to left.

(This prompt was written afterwards from the finished piece. The original was not saved with it.)

Controls:
- Pattern, nine options, each drawn in code as a repeating cell: khayamiya (tent applique stars), mashrabiya (turned wood lattice), tally (metal thread on net), lotus (tomb frieze), Siwa (sunbursts and shell buttons), Nubian (stepped pyramids and sawtooth), Mamluk (interlaced eight-point stars), Coptic (looped crosses and roundels), Sinai (7 by 7 cross-stitch). Each button shows a small live drawing of its pattern.
- Stitch size: large, medium, fine. Placement: strip, full, frame.
- Colour: faience (navy, turquoise, coral, sand), copper (burgundy and amber), tally (black and silver). The chip and logo foil change with it: gold, rose gold, silver.
- Name on the card, 22 characters at most, updating as you type.
- Save a picture of the card, flip it, weave it again.

The card:
- Rounded extruded card with a bevel, clearcoat and metal edges, lit by a few soft boxes baked into an environment map. Paint the front and back on canvases.
- Front: logo and tagline as raised metal foil, an EMV chip with engraved contacts, contactless mark, number in Arabic numerals, name, faint banknote waves. In full placement, fade the pattern out under the type so it stays readable.
- Back: magnetic stripe, signature strip with the name, security code, a shader hologram that shifts with angle, a cartouche holding the card tier, and a band of the same pattern.

Motion:
- On any change, each cell flies in from a scattered cloud as a small metal tile, lands in shuttle order (or around the ring for frame), and throws three small diamond sparks. 1.2 to 2.4 seconds in total.
- Drag to spin with momentum, then settle on the nearest face. Small tilt on hover, slow float at rest, a soft light sweep every few seconds.

Access:
- Left and right arrows flip the card when it has focus. Choices are real buttons that announce their pressed state. Escape closes the saved picture.
- Reduced motion: the pattern appears finished, flips are instant, and nothing floats or sweeps.
- Stack on phones with the card first. Pause drawing when the card is off screen.

Look: cool grey-green page, light and dark themes, Reem Kufi for the big headline, IBM Plex Sans Arabic for the rest. Buttons have slightly uneven, hand-cut edges and a small lean that straightens on hover.
