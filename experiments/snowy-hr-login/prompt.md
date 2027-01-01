Build a New Year themed login page for an HR product as one self-contained HTML file with no libraries. It should feel like the real product in December, not like a Christmas card: clean form first, play second.

(This prompt was written afterwards from the finished page. The original was designed over many rounds of feedback, so there was no single starting prompt.)

Layout:
- White page. A centred form, 488px at most: logo, "Log in to your account", email or phone, password with a show button, "Remember for 30 days", "Forgot password", Login.
- Top corners: thick green ribbons with hanging baubles. Bottom corners: two outlined characters in red Santa hats, one with a speech bubble, one with a magnifying glass. A small Santa hat also sits on the logo.
- Top right: a snowflake button that turns the snow off, and an English / Arabic switch. Arabic flips the whole form to right to left.
- Under 900px wide, the characters move below the form.
- Supply your own logo and illustrations. Without them, draw simple flat SVG characters in the same outline style.

Snow:
- Flakes in the brand greens fall on a canvas behind the form, paler when far away, with a shared gentle wind. They shrink away before they reach the form, so nothing crosses the text.
- Small uneven snow patches sit on the top edge of both fields and the Login button, clear of the labels. White fill, pale green shade, thin green outline, a few soft drips. Never perfect domes.
- Moving a cursor or finger across a patch ploughs it: some snow piles up ahead, the rest falls as powder. After about 3.5 seconds it slowly builds back to its own shape.
- Turning the snow off sweeps the patches away from left to right.

Play:
- The logo hat drops in on load, hops on hover, and hops higher and shakes off snow on click. Hat tails are redrawn every frame as soft springs that lag behind the hat.
- Baubles are damped pendulums that swing when the cursor passes.

Login:
- The button looks faded until both fields are filled, but can always be pressed. Errors show under the field, the form shakes once, and focus moves to the first problem.
- On success the snow sweeps off and the button says "Logging in…". Then the rocket-shaped "A" in the logo lifts off and draws 2027 as one thick green ribbon stroke, with a hop before the 7. "Happy New Year. You're in!" and a "Back to login" button follow.
- It is a prototype: accept any valid looking input, send nothing, and say so on the page.
- Run the login from the button's click event, because a sandboxed iframe blocks form submit. Enter in a field must still work.

Accessibility:
- Real labels, errors linked to their fields, visible focus, and decoration hidden from screen readers.
- With reduced motion on: no falling snow, still hats and baubles, patches stay as a still drawing, and 2027 appears already drawn.

Look: Montserrat (Alexandria for Arabic), green #029873, ink #101828, red #e5383b only for hats and baubles. 8px corners, thin grey borders.
