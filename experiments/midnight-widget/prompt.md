Build an animated New Year clock widget as one HTML file with no libraries: a dark card over a pale violet page, with a clock above a slice of dotted globe. It plays the last four seconds of 2026 and the first seven of 2027, then loops. Midnight should feel like one event that hits the card, not a list of effects.

(This prompt was written afterwards from the finished piece, which was made over several rounds of feedback. The clock, globe, sunrise and layout are based on a blue New Year widget by himco.design on Instagram. The violet, the card shape, the press and pulse, the fireworks and the typing map were added here.)

How to build it:
- Make every frame a pure function of T, the seconds from midnight (negative before it). Nothing is stored between frames, so any moment can be drawn, paused or retimed. One loop runs from -4.05 to 8.6: fade in, play, fade out at 7.7, a short hold on the empty dark card.
- DOM text for the clock, one 2D canvas for sky, globe and fireworks, one WebGL canvas behind the card for the pulse. Size everything in one unit that shrinks to fit the window, with the card 665 x 806 units.
- One hue variable (260) colours everything except the fireworks.

The card:
- Its outline is a superellipse (exponent 4.4) with anchors in the middle of each side. The top and bottom bow out a little more than the sides, so no edge is straight and no corner starts or stops. Use it as the clip path, and make the shadow, rim light and focus ring follow it.
- Near-black gradient, a soft pale light along the top rim, a violet glow cast on the page after midnight.
- Top to bottom: a glass pill "Last minute of 2026", the time in large white digits, "Thursday, 31 December", then the globe.

The sequence:
1. Before midnight the sky is black. A small white sun slides along the horizon to the right edge and lights the map dots near it. The globe turns.
2. Digits change by lifting out and rising in: seconds first, then minutes, then hours. The pill changes to "First minute of 2027" and the date to "Friday, 1 January" just after.
3. In the last 0.2 s the card sinks by 10%. At midnight it springs back slightly past full size and settles, with its shadow following.
4. As it lets go, one soft violet ring leaves the card's outline and crosses the page behind it, fast at first, then slowing and fading in under a second. One ring only, with a faint wobble and a white edge behind it. No wide rainbow band.
5. The sky flashes violet, the horizon line turns white, and stars rise and slow down.
6. Ten fireworks climb from behind the globe between 0.5 s and 3.85 s: round bursts, rings and two drooping gold ones, ending with a big double. Each tints the sky and the globe below it. Sparks start white-hot, and dim where they pass behind the clock and date.
7. From 0.95 s, dots lift off the continents and type HAPPY / NEW YEAR letter by letter in a 5 x 7 dot font. They sit on the map's own grid and curve with the globe, a little larger and whiter, each with a small flash as it lands. The rest of the map dims. At 5.5 s every dot flies back to the exact place it left.

The globe: land on a 1.5 degree grid from Natural Earth, stored as one bit per dot, rows following the horizon. Slow its turn after midnight so the same continents are in view when the map returns.

Light: no visible edges anywhere. Build each glow from many stops on a curve that reaches zero gently, and add a very faint grain to stop banding.

Controls and access:
- The whole card is one button: click, tap, Space or Enter pauses and plays. Show a small "Pause" or "Play" hint under it on hover, keyboard focus and when paused.
- Give screen readers a text description of the scene, and hide the changing digits from them.
- Reduced motion: no loop, press, pulse or flying dots. Show one still before midnight, and let the button switch to one still after it with the message up and fireworks open.
- Without WebGL, everything works except the pulse. It must also run in a small sandboxed iframe.

Type: Wix Madefor Display, embedded as a small subset so the file needs no network.
