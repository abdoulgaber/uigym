Build a "send money" confirmation effect on <SCREEN> of <MY ARTIFACT / APP>.
Platform: <plain HTML | React | Claude Design canvas (.dc.html)>.

CHOREOGRAPHY (in this order, do not overlap the steps)
1. Review sheet: avatar with a progress ring, amount, details card, and one big button at the bottom:
   "press and hold to confirm".
2. Hold: the button fills from the right (accent gradient) and the avatar ring fills with it over
   1200 ms. Releasing early drains it back in 320 ms and shows a toast: "nothing was sent".
   Light haptic (navigator.vibrate(18)) when it completes. Space/Enter also hold, for keyboards.
3. Sending: the title becomes "Sending…", the button turns dark with a shimmering label,
   the sheet border turns green and a green inner glow lights the screen edges. The amount
   counts UP from 0 to the total in 1300 ms, ease-out cubic.
4. Wave: 120 ms after the count ends, play a vertical distortion wave from the button
   (npm "distortion-waves", MIT, WebGL2). It bends the review view away and carries in the receipt.
   At the same moment the button turns green and says "Done", the title says "Sent".
5. Landed (the wave's onFinish(true)): draw the check mark (stroke-dashoffset 40 → 0, 0.5 s)
   and burst 44 confetti pieces from the avatar centre with gravity, fading out over 1.7 s.
6. "Done" closes the sheet; reset the wave only after the sheet has slid out (~650 ms).

STRUCTURE (the wave needs exactly this)
- The sheet is the wave root: display:grid; isolation:isolate; overflow:hidden; its own border-radius.
- Three children, all grid-area:1/1:
  a) data-dw-layer="content": the review view, OPAQUE background.
  b) data-dw-layer="revealed": the receipt view, OPAQUE background, hidden with INLINE
     style="opacity:0; pointer-events:none".
  c) data-dw-layer="overlay" data-dw-skip: position:relative; z-index:2; pointer-events:none,
     with its direct children set to pointer-events:auto. It holds the header (title + close)
     and the bottom button + hint, absolutely positioned. These stay sharp and live above the wave.
- Vanilla: new DistortionWaves.WaveController(root, contentEl, revealedEl), then
  .update({ type:'vertical', palette:'colorful', onFinish }), .play({ source: buttonEl }),
  .prepare() when the sheet opens, .reset() after it closes, .destroy() on unmount.
  React: <DistortionWave revealed={sent} source={buttonRef} overlay={...} revealedContent={<Receipt/>}>
  <Review/></DistortionWave>, with onFinish.

RULES THAT BREAK IT IF IGNORED
- Never hide the receipt with a CSS class. The wave reveals it by clearing the INLINE opacity,
  so a class keeps it invisible forever.
- Never unmount or hide the button: it is the wave's source. Change its label and colour in place.
- No DOM animation inside the two views while the wave runs: the wave bends a picture of them.
  Count up BEFORE the wave, check and confetti AFTER it.
- Fonts and images inside the views must be same-origin or CORS-enabled, or they drop out of
  the wave's picture.
- Fallbacks: the library crossfades by itself with no WebGL or with reduced motion. If the
  script fails to load, fade the receipt in yourself (clear its inline opacity) and still
  run step 5.
- Give the tweakable values one config object: amount, holdMs, countMs, palette, waveStyle
  (e.g. { travel: 1.2 } to shorten the wave), copy, colours.

---

To get this exact demo, fill the blanks with:
- Screen: a 390 by 844 phone with a headline and one button that opens the review sheet. Platform: plain HTML, one file.
- Copy in Egyptian Arabic, right to left. Sending 1,000 EGP to محمد أحمد, numbers in Arabic numerals.
- Colours: black background, #0f0f11 sheet, hold fill #A78BFA to #60A5FA, success #34D399. Font: IBM Plex Sans Arabic.
- Escape closes the sheet and focus returns to the button that opened it. With reduced motion, skip the count-up and confetti.

(Everything above the line is the original prompt from the Madar effect kit, unchanged. The notes below it were added for this library.)
