# Independent implementation review for games 41–60

**All 20 games passed. No P0 or P1 remained in my checks.** I verified the reported fixes, including keyboard navigation in the sticker book and the first tap after drawing.

I compared the games with their [reviewed designs](third-design-review.md), read the controls and navigation code and wrote separate Playwright checks against the local production build. I looked for barriers to a four-year-old playing with sound off, including hard-to-reach buttons, gestures that go unnoticed and choices that disappear at the end.

P0 means a failure affecting the collection. P1 means a serious obstacle to completing a game or using a common input method. P2 means a problem the child can get past. This review used Chromium with emulated screen sizes and touch input. It did not include sessions with children, physical devices, a screen reader or a listening evaluation of the voice clips.

## How I checked play

I used Tab and Enter to reach the controls, with arrow keys for drawing. On touch runs I opened each game from its card and tapped screen coordinates, checking which element received each tap. I restarted, played to the reward, chose **Next round** between wins, tried **Play again**, went Home and checked the badge. I checked the saved total after reloading. On touch runs I also checked focus on the original card after going Home.

| Production check | Viewport in CSS pixels | Input and motion | Rounds per game | Games completed |
| --- | --- | --- | --- | --- |
| First build | 320 × 480 | Keyboard, reduced motion | 1 | 20 / 20 |
| First build | 440 × 320 | Touch, reduced motion | 3 | 20 / 20 |
| First build | 390 × 844 | Touch, ordinary motion | 1 | 20 / 20 |
| Revised build | 320 × 480 | Keyboard, reduced motion | 1 | 20 / 20 |
| Revised build | 440 × 320 | Touch, reduced motion | 3 | 20 / 20 |
| Revised build | 390 × 844 | Touch, ordinary motion | 1 | 20 / 20 |
| Final art changes | 440 × 320 | Touch, reduced motion | 3 | 3 / 3 affected games |

I checked every new starting board on the revised build at 320 × 480, 320 × 568, 375 × 500, 390 × 844, 440 × 320, 459 × 320, 460 × 320, 480 × 300, 480 × 320, 540 × 320, 568 × 320, 640 × 360, 844 × 390, 932 × 430, 1024 × 680, 1024 × 768 and 1280 × 800. The smallest dimension of any enabled starting control on a game board was 45.7 CSS pixels. Every center was clear. All boards fit without scrolling.

## Issues and retests

- **P2 · Sticker book keyboard focus.** With focus on a sticker, turning the page removed the focused button. Focus landed on the document body and the next arrow key did nothing until a Tab press. The revised dialog keeps the same six button positions. At 320 × 480 I tabbed from Close to Kite Club, turned left to Safari Snap in the first position and turned right again without another Tab press. Escape returned focus to the star counter.
- **P2 · Touch after drawing.** In Kite Club and Spin Paint I swiped upward three times. In Worm World I traced one passage through all three roots. At 480 × 300 and 390 × 844 Chromium dropped the next tap on Fly kite, Test spinner or Flood garden 180 milliseconds after the stroke. A second tap worked. The shared board now prevents a scroll gesture from starting inside a drawing surface. All six cases accepted the first tap on retest. I also canceled unfinished strokes and checked that they left nothing to undo.
- **P2 · Happy Lift rider buttons.** At 390 × 844 with ordinary motion I measured 29 × 37 pixels as the waiting characters appeared. In the second round at 440 × 320, choosing floor one for the second trip left the third rider's button partly below the frame. The revised board animates only the picture inside a fixed button and moves the lowest waiting spot up. All three rounds passed at both sizes.
- **P2 · Visibility of the finished work.** A short kite loop could disappear behind the basket, and the gator's snout ran off the right edge. The first builds also cropped the outer guest at the pizza banquet and a mushroom in the third garden, and the skater's helmet overlapped the banner. I inspected the revised endings at 440 × 320. The kite's bow now sits above the basket. Both riders, the gator, all five pizza guests and the three mushrooms fit, and the skater finishes below the banner.

The full reruns used the production bundle `index-DPJ3oRz6.js`. After the final art changes in `index-D_-9s_e-.js`, I completed three more rounds each of Kite Club, Chomp Pond and Season Spin. I checked the rope connections, train canopies, changing sky in all four seasons and the summer choice on the winter snow friend.

## Sticker book, progress and assets

- I loaded the 40 earlier game IDs with a duplicate and an unknown ID. The counter showed 40. Across the ten pages, all 60 games appeared exactly once with the correct earned state. In the sticker book I opened unearned Shadow Zoo and won. Home reopened the book at the new sticker. A reload preserved 41 stars and reopening the book took me to the same page.
- Touch and keyboard checks covered both page directions, wraparound, closing the dialog, focus after returning from a game and starting a game with storage blocked. When the browser rejected access to local storage, earning a Kite Club sticker still worked for the session.
- Each of the four category filters showed 15 games. In each category the dice picked an unfinished game in that set, and Home preserved the filter. Mute survived a reload.
- The production browser decoded 60 covers, 60 stickers, 20 new backgrounds and 95 distinct illustrations from the two new game manifests. The eight new picture examples opened and closed. I triggered all twelve new spoken hints and checked that their files decoded to nonempty audio.
- At 480 × 300 and 390 × 844 I repeated an input and restarted during a magnet test, walnut shuffle, wheel turn, pizza cut, bubble pulse and skateboard run. Waiting past each action left the fresh controls intact and awarded no star.

## What I tried in each game

| Game | Evidence beyond the shared checks |
| --- | --- |
| 41 · Shell Chain | Tried a pair without the requested symbol, then matched, undid the link and checked that the original three offers came back. Different branches worked through five links. |
| 42 · Pillow Pairs | Selected and deselected one baby, traded across rows, undid the swap and followed the highlighted pairings until all beds were settled. Both night lights worked. |
| 43 · Picnic Pack | Cycled the corner tray, pressed a cluster into place, lifted it from another square and undid that change. Filling the last gaps with singles unlocked the blanket. |
| 44 · Kite Club | Undid a bow, invited a pilot, tapped the same cloud, returned the pilot and went back to drawing. Two fresh invitations launched the kite. |
| 45 · Sand Palace | Tried a plot with an empty bucket, undid a build, decorated a tower and reopened the molds. I rebuilt that tower and crowned another before calling the wave. |
| 46 · Stitch Pals | Tried a waiting hole, sewed from both ends, changed spools, undid a stitch and closed the seam. I stuffed twice, removed one puff and hugged the toy. |
| 47 · Chomp Pond | Tried the guarded fruit and an early chomp. I split five fruits into 3 + 2 and 4 + 1, then checked the different train roofs. |
| 48 · Happy Lift | Tried the doors on the wrong floor, pressed past an edge and chose the second rider. The express button covered two floors, and every delivered friend appeared in their room. |
| 49 · Magnet Bay | Tested the finds out of order and repeated a test. Four distinct finds still filled the toy. Both flight directions worked across rounds. |
| 50 · Season Spin | Left summer before selecting a fruit. I visited winter twice, returned to try both toppers, then chose winter for the wreath. The snow friend wore the last choice. |
| 51 · Shadow Zoo | Turned the right ear twice while the other was folded. The spotlight waited for both ears. The second puppet could use the third perch and both portraits remained visible. |
| 52 · Walnut Wiggle | Lifted the same empty shell twice, replayed a double crossing and matched the marked shell after the replay. Snack choices carried through to the picnic. |
| 53 · Spin Paint | Painted at the center, undid the pour, reversed the wheel and changed paint. I returned from the test, painted near the rim and launched both tops on different rounds. |
| 54 · Glass Glow | Replaced a jewel and undid the replacement. I moved the light across the ornament, returned to the panes, then hung it under three different light positions. |
| 55 · Honey Hive | Tried an early lid, returned a drop, tapped a locked cell and filled both jars. Six consecutive rounds included the split of six into two and four. The saved total stayed at one star. |
| 56 · Star Seats | Tried a cabin before choosing a rider, then the gate cabin. The help beads matched the ticket. Counting from the new gate worked in both directions. |
| 57 · Pizza Party | Cut both pizzas, tried confirming early, returned a slice, chose a different wedge and tried an extra slice. The single, double and triple quarter portions reached the banquet. |
| 58 · Bubble Cave | Sent an early pulse and shrank a bubble. I completed both branches together and each on its own. The checked treasures matched the completed branches. |
| 59 · Worm World | Undid a tunnel and reached roots by taps, an uninterrupted stroke and keyboard movement. The spring unlocked after all three roots were wet. |
| 60 · Skate Lab | Repeated a ride to trigger the trick. With carpet I tried the shorter roll twice. Switching back to a smooth track brought the third stop within reach. |

## Final drawing checks

The integrating developer found another P2 when a stroke began on Kite Club's temporary dotted guide. The first mark removed that picture and could interrupt the gesture. The fix keeps the drawing button as the touch target. Spin Paint also keeps a square tap area around its circular wheel so touches near the corners still paint.

On production bundle `index-0MA3UcFE.js`, I started halfway across each canvas, 80% of the way down, directly on the guide in Kite Club. I swept upward to 20% and immediately tapped Undo. I checked that the drawing button stayed mounted throughout the stroke, the page stayed still, exactly one Undo click arrived and the drawing returned to its empty state.

- All 42 attempts passed across Kite Club, Spin Paint and Worm World. Per game, I ran six with ordinary motion and four with reduced motion at 440 × 320, plus two each at 480 × 300 and 390 × 844. The interval from lifting the finger to the next touch was 19–36 milliseconds.
- I also finished all three games in each configuration. A single tap after the stroke opened the kite flight, opened the spinner test or flooded the garden.
- In Spin Paint I tapped 12 pixels from the left and 10 pixels from the top, then the equivalent positions in the other three corners. All 16 taps across the four configurations enabled both Undo and Test spinner. One tap on Undo cleared each mark.

**Disposition** Both follow-up issues passed retesting. No P0 or P1 remained in these checks.
