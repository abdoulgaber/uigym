Build a motion lab for an AI assistant mascot as one HTML file, in plain SVG and JavaScript with no libraries. Mongez is an astronaut looking out of a glass helmet: the helmet stays still and only the face moves inside it. That one rule is what gives him character, so never break it by moving the whole icon around.

(This prompt was written afterwards from the finished piece. The original was not saved with it.)

The character:
- A circle (the helmet, pale blue gradient, soft diagonal gloss) holding a rounded shield shape (the face, royal blue) with two round eyes.
- The face is wrapped on a sphere. Sample its outline, rotate the points in 3D and project them, so its edges bend as it turns and it can travel round the back, seen faintly through the glass. Eyes sit on the same sphere and move slightly further than the face for depth.
- Every value (position, yaw, tilt, eye size) is a spring that keeps its velocity, so switching state never snaps.

States, each tied to a product moment:
- Wake up (panel opens): the helmet grows from a dot, the face rises with eyes closed, then blinks open.
- Idle: small drifts and glances, a blink about every 4 seconds.
- Listening (user types): the face follows the cursor.
- Thinking (reading data): the face spins round the globe, three turns in 3.2 seconds, then a pause.
- Speaking (answer streams): gentle nod, slightly narrowed eyes.
- Success: a small hop, happy arc eyes, two sparkles. Wink: tilt, one eye closes, then back to idle.
- Alert: amber, wide eyes, quick side glances, "!". Confused: slow head tilt, one eye narrowed, "?". Error: red, a "no" shake, then a small sink.
- Offline: grey, face low, eyes closed, "z".
- Side stories, not tied to a feature: Angry (red fills from the bottom, then steam), Chasing tail (spins faster and faster, ends dizzy), Zoning out (green code runs in his eyes until he shakes it off).

The page:
- A dark stage with the mascot, a status pill and a caption. Beside it, a button for each state and a short motion spec for the current one.
- "Play full journey" runs wake up, listen, think, speak, success, wink with typed captions.
- Below, the same mascot live at the sizes it ships in: 64px launcher, 36px chat avatar, 20px AI label.

Access: state buttons work by keyboard and announce which is pressed. With reduced motion on, or its checkbox ticked, each state holds one clear still pose.

Look: Montserrat, indigo #444CE7 controls, navy to royal blue stage, light and dark themes.
