Build a "hold to confirm" button as one self-contained HTML file with no libraries.

Context: a game's save menu. The action is "Delete save file". It replaces an "Are you sure?" dialog, so the hold itself is the confirmation.

Behaviour:
- Holding fills the button from left to right over 1.1 seconds. Completion fires once.
- Letting go early drains the fill about three times faster than it filled. Pressing again resumes from wherever it drained to.
- A quick tap does nothing destructive. It tells the person to keep holding.
- Dragging off the button, losing focus or switching tabs cancels the hold.

States: idle, holding, released early, done. Each one changes the visible text, so colour is never the only signal.

Accessibility:
- Holding Space or Enter works the same as holding a pointer.
- Screen readers and switch devices send a plain click and cannot hold. For them, the first click arms the button and a second click within 4 seconds confirms.
- Announce state changes in a live region.
- With reduced motion on, keep the fill (it is progress, not decoration) and drop the press scale.

Look: near-black surface, one red, heavy label. The label stays readable on both the filled and unfilled part.
