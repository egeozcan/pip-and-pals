# Independent implementation review

**Release recheck passed for all 20 games.** The two P1 findings and the P2 issue with small landscape controls were fixed and retested. No P0 or P1 remained in the checks below.

The design reviewer checked all 20 games against the [plans](design-review.md) once they were playable. The review covered the shared menu and controls, each game's rules, picture cues, error recovery, progression, replay, and small screens.

## How the checks worked

- **P0** means a critical failure such as a crash that prevents using the collection. **P1** means a serious obstacle to playing an individual game or using a common input mode. **P2** covers friction that leaves a clear way to keep playing.
- In Chromium through Playwright, I opened each game from the menu, finished it with Tab and Enter at 320 × 568, activated Play again and returned Home. The menu reached 20 of 20 stars.
- I also completed the first round, replayed it and advanced through two further rounds of each game with touch input. These runs used reduced motion and allowed the browser to scroll controls into view.
- To catch layout bugs that automatic scrolling can hide, I tested taps at actual screen coordinates. I checked animated play in portrait and landscape, plus separate reduced motion runs. I reviewed phone and desktop screenshots and checked the centers of enabled buttons for clipping or obstruction.
- I reviewed game code and the assets used by the static build. Checking decoded images matters because the development server can serve illustrations that the production manifest omits.

These browser and design checks do not establish how actual children will respond. The independent check used Chromium emulation. No physical devices were tested.

## Findings and fixes

### P1 · Board gestures prevented scrolling to essential controls

Open Butterfly Paint, Dino Dig or Ocean Glow on a phone in landscape at 844 × 390. The palette, lower sand row or a sea creature could be below the screen. A real upward touch gesture over the activity drew a stroke, brushed sand or moved the searchlight. It left the page at the top. Finding a side margin to scroll was an unreasonable requirement for a four-year-old.

The room now puts controls beside the board on short landscape screens and scales the board to the available height. The first fix worked at 844 × 390 and 568 × 320 but missed 540 × 320. The breakpoint was extended, and the background height was capped to remove empty scroll space. Rechecking the first board of every game at 480 × 320, 540 × 320, 568 × 320, 844 × 390, 932 × 430 and 1024 × 680 found every enabled button center visible and unobstructed. None of those checks needed vertical scrolling.

### P1 · A pair in Peekaboo Pals could be blank in the static build

Play until a chipmunk pair appears, or fix the browser's random value at 0.99 before opening the game for a reproducible deal. Two matching cards lacked their face illustration. The development server had the artwork, but the static build omitted it because the snack table used an unquoted key. The designer added chipmunk to the production illustration manifest. With the same forced deal, the two images went from zero natural width to 150 pixels each in Chromium. The matching game then passed the initial round, replay and two subsequent rounds with all images decoded.

### P2 · Smaller targets on very short landscape screens

After the first landscape fix, some targets such as paint swatches and wardrobe tabs shrank below 40 CSS pixels on a 320-pixel-high screen. The follow-up enlarged short-screen controls and extended the tower hit areas in Tall Tails.

I sampled the clickable width and height through the center of each enabled first-round control at the six landscape sizes above, plus 1024 × 768, 320 × 568 and 390 × 844. Every sampled target measured at least 40 CSS pixels in both directions. Tapping the numeral beneath the shortest and tallest towers triggered the expected responses at 480 × 320, 568 × 320 and 844 × 390. I also rechecked the animated controls in Space Builder, Whale Wishes, Puppy Bus, Cozy Camp and Panda Party. Each button stayed still enough for Playwright to activate it with the normal stability checks enabled.

## Release recheck

I retested the rebuilt static app in separate browser sessions. Each of the following runs started from the menu, finished all 20 games, activated Play again and returned Home. All five reached 20 of 20 stars.

| Viewport in CSS pixels | Input | Motion | Games completed |
| --- | --- | --- | --- |
| 320 × 568 | Tab and Enter | Reduced | 20 / 20 |
| 390 × 844 | Touch | Standard | 20 / 20 |
| 480 × 320 | Touch | Standard | 20 / 20 |
| 568 × 320 | Touch | Standard | 20 / 20 |
| 844 × 390 | Touch | Standard | 20 / 20 |

The touch runs used screen coordinates for gameplay so that an offscreen control would fail the check. I also checked all four category filters, random selection within each category, spoken hints, mute, restart, and the responses for all 20 menu illustrations and 20 hint recordings.

## Checks by game

Every row includes a keyboard win and a touch win. The notes identify the additional path or condition examined.

| Game | What I checked | Initial result |
| --- | --- | --- |
| Fox Puzzle | Place the selected tile, follow the automatic next selection and complete a six-piece picture. | Pass |
| Peekaboo Pals | Match both pairs, then three and four pairs on later boards. Check that the faces actually decode in a static build. | P1 on chipmunk deals |
| Train Tracks | Use the visual cue for each bend and straight piece on routes with two to four repairs. | Pass |
| Butterfly Paint | Make a mark, undo it, paint again, then finish. Check a touch on the wing and the location of the palette. | P1 in landscape |
| Sundae Shop | Keep the same flavor for several scoops and finish with a topping. Check taller stacks on replay. | Pass |
| Monster Maker | Cycle eyes more than once, change the mouth and hat, then finish the character. | Pass |
| Bunny Picnic | Feed each hungry bunny and complete the parade for two, three and four guests. | Pass |
| Firefly Count | Keep inviting groups of one. All lantern sizes can be completed even without adding larger groups. | Pass |
| Dino Dig | Clear all nine or twelve sand patches by individual presses and activate the revealed egg. | P1 in landscape |
| Cloud Garden | Follow each pot’s weather request, switch tools and repeat on the longer growth sequences. | Pass |
| Penguin Parade | Pick matching penguins twice, use the visual hint and complete all three odd-one-out scenes. | Pass |
| Cozy Camp | Make repeated wrong choices before combining the roof and animal clues for all three campers. | Pass |
| Space Builder | Fit wings, edit them before completing the rest, add a pilot and nose and launch. | Pass |
| Panda Party | Start with neckwear, dress the panda, change the hat and select a newly available pose. | Pass |
| Puppy Bus | Board puppies by ticket sequence with three, four and five riders. | Pass |
| Whale Wishes | Try an incorrect bubble twice before matching each of three groups. | Pass |
| Tall Tails | Choose a lower stack twice, then find the tallest tower in each arrangement. | Pass |
| Bee Hop | Move one row at a time using only reachable flowers and enter the hive. | Pass |
| Magic Mix | Mix each fruit with itself, reset between mixes and complete a book. Repeat the same recipes on replay. | Pass |
| Ocean Glow | Reveal the three creatures out of order with individual presses. | P1 in landscape |

## Additional release checks

The integrating developer also ran the browser suites in Firefox at 390 pixels wide against the static website. All 20 games passed a completion run. Both the static and portable versions passed the selector, audio control, saved-star, landscape and forced chipmunk checks in Chromium.
