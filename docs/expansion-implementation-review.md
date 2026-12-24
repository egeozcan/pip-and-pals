# Independent implementation review for games 21–40

**All 20 games passed the final keyboard and touch checks.** The short-screen fix resolved the one P1 I found. No P0 or P1 remained in my checks.

I compared the implemented games with the [reviewed designs](expansion-design-review.md), read the game and navigation code and exercised the production site in Chromium with Playwright. This review used emulated viewports and input. It did not involve physical devices or sessions with children.

## How I checked play

I opened every new game from its card, tried the hint, restarted, played to the star, chose Play again and used Home. I checked the earned badge and focus on the original card. Each full run started with an empty collection and ended with 20 distinct stars out of 40. Multi-round runs used Next round between wins.

| Production pass | Viewport in CSS pixels | Input and motion | Rounds per game | Games completed |
| --- | --- | --- | --- | --- |
| First | 320 × 568 | Keyboard, reduced motion | 1 | 20 / 20 |
| First | 480 × 320 | Touch, reduced motion | 1 | 20 / 20 |
| First | 568 × 320 | Touch, reduced motion | 3 | 20 / 20 |
| First | 390 × 844 | Touch, standard motion | 3 | 20 / 20 |
| After control fixes | 320 × 568 | Keyboard, reduced motion | 1 | 20 / 20 |
| After control fixes | 480 × 320 | Touch, standard motion | 1 | 20 / 20 |
| After layout fixes | 320 × 480 | Touch, standard motion | 1 | 20 / 20 |
| After layout fixes | 440 × 320 | Touch, standard motion | 1 | 20 / 20 |
| After layout fixes | 459 × 320 | Touch, reduced motion | 1 | 20 / 20 |
| After layout fixes | 320 × 568 | Keyboard, reduced motion | 1 | 20 / 20 |
| After layout fixes | 390 × 844 | Touch, reduced motion | 3 | 20 / 20 |

- For keyboard play I used Tab and Enter, with arrow keys for drawing position. For touch I scrolled the menu to the card, then tapped actual screen coordinates. I checked the center against the element under the finger before tapping. No automatic scrolling helped a game control into view.
- I inspected the starting and finished scenes on small screens. On the revised layout I checked 320 × 480, 320 × 568, 375 × 500, 390 × 844, 440 × 320, 459 × 320, 460 × 320, 480 × 320, 540 × 320, 568 × 320, 640 × 360, 844 × 390, 932 × 430 and 1024 × 680. Each enabled button on the first screen had a clear center and measured at least 40 CSS pixels on each axis.
- I tested all filters with the original 20 stars already saved. Each category showed ten games with five earned stars. Surprise me chose an unfinished game in the active set on each trial. The category bar stayed available after scrolling on a 320 × 568 screen. I checked mute across reload, Back to top, Home, and a full Tab cycle at 320 × 568, 390 × 844, 568 × 320 and 1280 × 800. I found no focused control hidden by the pinned bar.
- The production browser decoded 40 covers, 20 new scene backgrounds, all 84 distinct illustrations in the two new game manifests on the final pass and the 15 new voice files. The five picture examples opened and closed. Audio decoding checks file integrity. I did not assess the wording or recording quality by ear.

## Findings and retests

P0 denotes a failure affecting the collection. P1 denotes a serious obstacle to completing a game or using a common input method. P2 denotes friction with a usable path forward.

### P1 · The finish control was out of reach in Fish Trails

At 440 × 320 and 459 × 320, drawing three upward strokes on the water created three paths and left the scroll position at zero. The top of the finish button was about 446 pixels down, well below the screen. A child would need to discover that the header or a margin could scroll. At 460 × 320 the compact layout placed the whole button in view. At 320 × 480 in portrait the lower part of the button was cut off and several games also needed a scroll to show the full tool row.

The final layout keeps the board inside the available space on short screens. I repeated three upward strokes followed by a finish tap at 320 × 480, 375 × 500, 440 × 320, 459 × 320, 460 × 320 and 480 × 320. Every run reached Next round with zero page scroll. At 440 × 320 the finish button now spans roughly pixels 239–289 vertically. I also completed the other 19 games at 320 × 480, 440 × 320 and 459 × 320 without scrolling during play.

### P2 · Controls and prompts during play

- On the first build, I measured an incoming Paws Clinic bubble at 30 pixels and a Story Eggs ending at 32 pixels during their entrance animations at 390 × 844. After the controls were separated from the animation, I measured about 50 and 56 pixels respectively even at 480 × 320.
- Bridge Crew’s stock rack ran past the right edge after completing the last span at 480 × 320. In the revised build the rack returned to the starting edge during the crossing and the smallest plank target measured 50 × 48. A separate mixed-plank win confirmed the entire rack remained visible.
- Clay Café and Sparkle Sky still showed a hand pointing to Done after the board had stopped accepting input. I verified the hand was gone at both wins on the revised build.
- Choosing the blanket in Paws Clinic covered the badge earned by popping bubbles. I checked the new clasp on the sleeping kitten at 320 × 480. The badge also stayed visible when I chose yarn at 440 × 320.

### Incremental rechecks

The final two revisions received focused checks on the games they changed.

- **Drawing cursors.** At 320 × 480 in Firefox and Chromium, I tapped the drawing surface, gave it focus programmatically and pressed an arrow. Fish Trails, Clay Café, Sparkle Sky and Butterfly Paint all showed a moving cursor on the first arrow. Enter placed a mark, leaving the surface hid the cursor and a further tap worked. I completed all four again with Tab and keys alone. At each of the four limits of a reshaped pot, the Clay Café stamp landed at the cursor coordinates.
- **Ribbon width.** At 480 × 300, the three initial Ribbon Rescue strips grew from about 39 to 41.3 CSS pixels across. All centers were reachable. Ribbon Rescue and Fish Trails each passed three touch rounds there and a keyboard round at 320 × 480.
- **Fast strokes.** Chromium previously sometimes suppressed the finish click after three quick upward strokes in Fish Trails. The revised touch handler accepted one tap after a 180-millisecond pause at 480 × 300, 440 × 320 and 320 × 480. I also finished with a single tap after quick strokes at 375 × 500, 459 × 320, 460 × 320 and 480 × 320. Neither of the two earlier minor observations remained open.

### Issues found during integration

The integrating developer flagged a missing answer in Star Bowling and adjusted the puppy in Ribbon Rescue and the curtains in Puppet Show before my first production check. I verified the results independently. I tried every lane of both frames in each of the first three rounds, including a wrong answer before matching. In the first round, frame two, rolling down the left lane left one pin standing. The one-pin button appeared and worked. I inspected the puppy between the ribbons and after rescue, and checked that both puppets were visible between the curtains and selectable.

## Checks specific to each game

Each row adds a check to the common completion, replay and navigation runs.

| Game | What I tried and observed |
| --- | --- |
| 21 · Ribbon Rescue | Tugged a covered ribbon first and removed the upper pair in opposite orders on different plays. The pet emerged and the first bow stayed on its neck. |
| 22 · Lock Lagoon | Chose both islands across runs and turned the bottom drum first. Locked drums stayed set while the others turned and the ship reached the selected side. |
| 23 · Story Eggs | Chose a fully hatched animal too early and asked the big page for help. Three- and four-step stories both allowed a pictured ending. |
| 24 · Puppet Show | Tried both leads, undid the first trick and replaced the third trick after filling the script. Play accepted repeated tricks. |
| 25 · Clay Café | Stamped near an edge before shaping. Undoing the last impression disabled Done until another stamp landed. I reshaped the neck after stamping. |
| 26 · Sparkle Sky | Launched three different sparks at the same spot. Undo disabled Done, then a launch elsewhere reopened the finale. |
| 27 · Twin Treats | Gave everything to one side, including eight treats in one bowl. Continued taps transferred fruit back until the seesaw balanced. |
| 28 · Star Bowling | Checked all 16 frame and lane combinations across three rounds. Each miss showed the same number of comparison pins as the survivors. |
| 29 · Paws Clinic | Chose a brush for mud, corrected it by selecting the sponge, popped bubbles out of order and tried both spot-first and tool-first treatment. Both comfort gifts finished a visit. |
| 30 · Wind Riders | Reversed a switch and returned to a visited height. All three toys retained earlier stickers and finished with four pennants. |
| 31 · Ferry Jam | Tried to sail early, tried a blocked tug, freed the berth and tried to recall the locked skiff. The tug could return and all three crossings remained possible. |
| 32 · Marble Falls | Dropped before switching and repeated a delivery to an awake animal. Correcting the indicated forks still woke the three intended animals. Leaving mid-roll did not award a star. |
| 33 · Fish Trails | Made loops with taps and keyboard, removed one and drew again. A separate upward and sideways finger stroke produced a 122-point path and a one-fish win that survived reload. |
| 34 · Snow Lace | Cycled a snip back to intact paper. Opening required a cut. I unfolded, refolded, changed another spot and hung the new flake. |
| 35 · Frog Bounce | Deliberately overshot or fell short before catching the fly. Restart during a hop left the fresh first target in place after the old animation would have finished. |
| 36 · Dragon Dance | Tried a wrong motif and corrected it, then completed both phrases with pairs, repeated elements in a trio and three different elements. |
| 37 · Bridge Crew | Tried a long plank, undid the comparison, removed a short plank and built with single blocks. A separate route combined singles and doubles. |
| 38 · Splash Lab | Guessed sink and used Test again to guess float on every object. Both answers advanced and three results unlocked the fountain. |
| 39 · Moon Wheels | Tried a crater and a far crystal. I drove with arrow keys including blocked edge moves. On the final maps I collected crystals in all six orders in both of the first two rounds and returned to the lander in each case. This included the added path through tile 10 in round two. |
| 40 · Safari Snap | Selected animals in reverse order, tapped an existing print’s subject again and took practice photos before correcting the zoom. Both poses were usable. |
