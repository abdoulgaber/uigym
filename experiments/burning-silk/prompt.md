Build an interactive intro as one HTML file with three.js 0.170 (ES module from a CDN, no other libraries): a matchbox hangs in a dark web of silk, and the visitor burns the silk away to reveal what is behind it. It should feel like handling real objects, not like pressing play on an effect.

(This prompt was written afterwards from the finished piece. The original was not saved with it.)

The sequence:
1. The matchbox drops into the web, which sags and bounces under it. Hint: "Click the matchbox to take a match".
2. Clicking slides the tray open and lifts out one match. The match then follows the pointer and leans against the direction of movement.
3. "Strike it along the side of the box": rubbing the head along the striker throws sparks and a scratch sound. Enough rubbing lights it. A pass in the wrong place, or one that is too slow, does nothing.
4. The flame burns for 17 seconds, charring the stick as it goes, then drops and the visitor can take another.
5. Any thread the flame touches catches and passes fire to its neighbours. Burning threads also set light to the veil behind them.
6. When 20% of the veil is gone, or the threads under the box fail, everything goes up, the box falls, and a title fades in over the landscape with "Burn it again" and "New scenery".

How to build it:
- Web: verlet points joined by distance constraints, 8 passes a frame. A hand-spun net holds the box, guy lines run to the edges, heavy bundles droop across, and tangled clumps hang off them. Draw each physics thread as several fine ribbons in one instanced mesh, additive, with a faint rainbow sheen at some angles. The box rests on the average height of the threads beneath it.
- Veil: a dark matted silk texture painted on a canvas, on a plane behind the web.
- Fire: a ping-pong shader storing burn, heat, energy and temperature for each pixel. Silk density decides how fast it spreads. Draw a thin white-hot front, an orange rim, singed cloth, then a hole. Read a 128px copy back every 4 frames to place sparks, smoke and ash, and to light threads.
- Landscape: one full-screen shader with five random presets: golden-hour lake, misty pines, aurora fjord, desert dusk, green valley.
- Matchbox: real geometry with canvas-painted labels. Yellow, red and black folk label with three faceted stars, a name in italic serif, a diamond-lattice striker, a kraft tray.
- Sound: all synthesised with Web Audio (scratch, ignite, crackle, roar), started by the first click, with a sound toggle.

Controls and access:
- Touch: tap the box, then drag. Only block page scrolling while a match is in hand.
- Keyboard: Enter takes a match, Enter again strikes it, arrows move the flame. "Skip intro" is always available.
- Reduced motion: no drop, camera sway or wind. The fire still burns, because the visitor starts it.
- If WebGL2 or three.js is missing, say so in one line.

Look: near-black silk, warm cream text #f6efe3, Instrument Serif for the title, Inter for the small dark pill buttons.
