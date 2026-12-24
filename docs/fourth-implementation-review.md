# Independent implementation review for games 61–80

**All 20 games passed. No P0 or P1 remained in my checks.**

I compared the games with the [reviewed designs](fourth-design-review.md), inspected the controls and wrote separate Playwright checks. I used Chromium 161 with emulated screen sizes, touch input and a keyboard. I also reviewed screenshots of the completed games. The tests covered the twenty new games, the menu, sticker book and picture editor. I did not test with children, physical devices or a screen reader. I checked that the voice files play and decode, without assessing the spoken delivery.

## What I tested

I started each game from its card with sound off and restarted it. To test the picture guidance, I followed the button marked by the pointing hand at every step. I checked the center of each enabled control for obstructions. Touch tests used screen coordinates. In keyboard tests I started with the game card focused, then used Tab and Enter. I checked for the reward, chose **Next round** between wins, tried **Play again**, returned Home and checked the original card’s focus and earned badge. Reloading preserved one star per game. I also took a separate route through each game, deliberately going against the hint or changing a choice.

| Release build `index-pQFkTeRV.js` | Input | Motion | Rounds per game | Games completed |
| --- | --- | --- | --- | --- |
| 440 × 320 | Touch following the hand | Reduced | 3 | 20 / 20 |
| 320 × 480 | Keyboard following the hand | Reduced | 1 | 20 / 20 |
| 390 × 844 | Touch following the hand | Ordinary | 1 | 20 / 20 |
| 480 × 300 | Touch with alternate choices | Reduced | 1 | 20 / 20 |

I checked the twenty starting boards at 320 × 480, 320 × 568, 360 × 640, 390 × 844, 440 × 320, 459 × 320, 460 × 320, 480 × 300, 568 × 320, 640 × 360, 844 × 390, 925 × 716, 925 × 717, 1024 × 768 and 1280 × 800. Across those 300 layouts, every enabled control center was reachable and the smallest dimension of an enabled game button was 46 CSS pixels.

## Issues and retests

P0 means a failure affecting the collection. P1 means a serious barrier to completing a game or using a common feature or input method. P2 means a problem the child can get past.

- **P1 · Cog Circus could not start.** Before my review, the integration check caught a calculation that reduced an empty array before the first peg was filled. The developer fixed it before my playthroughs. I started both machines, tested a mismatched gear and finished all three release rounds.
- **P1 · Owl Inn could never finish.** On the development build, pulling the middle star put both owls to sleep. The hand then pointed to the first heart again and again. The search skipped the already solved position and found another way to turn all the lights off. That prevented the floor button from appearing. After the fix, the moon appeared when the last light went out. I finished both floors in all three rounds, tested undo and picked different dreams. Passed again on the release build.
- **P1 · Escape could lock the sticker book closed.** On `index-Ct-OwWPT.js` at 440 × 320, I opened the editor and pressed Escape three times in succession, reopening the editor between presses. Chromium would no longer let the page cancel the third dismissal. The dialog closed and subsequent taps on the star counter did nothing. The editor now handles Escape directly and keeps the book state in sync with native dismissals. On `index-E1CWwNHu.js`, eight cycles returned focus to the palette each time. I repeated the editor and Escape sequence across all 14 pages on the release build, closed the book and reopened it successfully.
- **P2 · Stamp Post had duplicate keys.** The delivery bird and the postcard could receive the same React key, producing a console error on the first handoff. After the change I sent cards to both recipients, turned the second one repeatedly and completed all three rounds without that error.
- **P2 · The moving postcard target shrank.** With ordinary motion at 390 × 844, I measured the active postcard at 30.2 pixels wide during the flip on the first production build. Its button also remounted on each turn. The revised animation runs inside a stable button. On the release build I turned the postcard five times with Enter. The button kept focus and measured 234.5 pixels wide during the flips.

## Menu, saved progress and pictures

- I loaded the 60 earlier game IDs with a duplicate and an unknown ID. The counter showed 60. Each category had 20 games. The dice picked an unfinished game in each category, and Home preserved the filter. Mute survived a reload.
- All 80 games appeared exactly once across 14 pages. I turned the pages with a sticker focused, including transitions between pages with five games and a painting button and pages with six games. Winning Owl Inn from the book returned me to its earned sticker on Home. I placed that new sticker in a picture and found it there after reloading.
- On every page I moved the cursor with arrow keys, placed the first sticker with Enter, changed the size and angle and tapped near a corner. I tried Dance, undid the latest sticker and checked the remaining placement after reloading. Canceling a drag left the picture unchanged. The first Undo tap after a completed drag worked. Closing and reopening with storage blocked retained the picture for that session.
- I also tested malformed saved JSON, invalid coordinates, unknown sticker IDs, valid pictures mixed with invalid entries and 51 repeated placements. The editor kept the valid entry, opened corrupted pages empty and kept 48 stickers at the limit.
- Chromium decoded all 80 covers, 84 stickers including the four Pip costumes, 20 new backgrounds and 90 distinct illustrations from the two new game lists. I triggered all 20 new spoken hints and decoded each file to nonempty audio.
- At 390 × 844 I tapped three times during a duck slide and again during a car race. I restarted each game before the movement ended and waited past its original end time. Both games stayed at the fresh starting board with no star awarded.

## Alternate routes through each game

| Game | What I tried on the release build |
| --- | --- |
| 61 · Owl Inn | Traced a window’s cords, pulled the same charm twice, undid one pull and used the two outer cords to finish. I switched the dream from the lower floor to the upper one. |
| 62 · Snack Stack | Tried lettuce first, undid a joined pair, flipped the pair for the second order and bit down through a sandwich until it refilled. |
| 63 · Snail Mail | Tried a locked flower box before and after undoing the key loan. I started at the other star door and opened two different pop-up letters. |
| 64 · Yak Salon | Trimmed the same lock past its shortest length, grew it back and curled it. I moved a clip, undid the move, blew the hair both ways and reopened the salon before taking the picture. |
| 65 · Magic Loom | Changed yarn, reversed a row and undid it. Visiting the same cloud twice left Finish unavailable. I returned to the loom, rewove a row and visited all three clouds. |
| 66 · Pop-Up Park | Built three slides and seated the same visitor twice. Mirroring a ride kept the finish available. Replacing it with a spring reopened the second ticket requirement. |
| 67 · Seal Scales | Moved three cubes to the far peg and tried the near peg. I balanced two close cubes on the first tower and three on the second, then tossed the ball to each seal. |
| 68 · Popcorn Pals | Tried a four-puff batch in a two-place tub, changed the scoop, undid the twins and popped them again. I switched the projection between the two tubs. |
| 69 · Prism Party | Tried a mismatched moon, combined the other lamps and woke the pair before the single shapes. I switched between the moon and a completely dark baby coat. |
| 70 · Beak Buffet | Tried the hummingbird at the pool, used the duck, finch and hummingbird on that same patch and fed the duck again. I hatched the chicks out of order and changed the center perch. |
| 71 · Cog Circus | Tried a small gear in the large socket. I switched back to a single wheel, filled the second machine from the far end, chose different props and reversed the duet twice. |
| 72 · Bag Detective | Returned a wrong case twice during the trip, picked the tiger as the next passenger, scanned the lower row first and looked inside two carriages. |
| 73 · Stamp Post | Stamped at opposite corners, peeled off a print, reopened the pressed block, changed the motif and sent it to the second friend. Three turns revealed the reply again. |
| 74 · Bunny Buns | Shaped the right ear first, added a filling near the edge and returned to reshaping. I undid a filling, tried both folds, turned the oven past ready and played peekaboo twice. |
| 75 · Duck Drain | Sent one duck too many down the slide and brought one back. I returned a swimmer from the previous stage, emptied the bath and changed the leader twice. |
| 76 · Cuckoo Cottage | Tried the door too early and too late, then rewound. Opening and closing different doors gave totals of 5, 6, 3, 2 and 5. The bell waited when just one family was out. |
| 77 · Comet Cars | Tapped well away from the guide, changed tires, undid a car and then a road section. I completed both courses and replayed the second followed by the first. |
| 78 · Fountain Fox | Changed the ball on a full pump, switched nozzles, chose the heavier ball again and closed the last active spray. Launch waited until I opened another spray. |
| 79 · Cuttle Club | Tried the wrong shell and checked that a found reef was unavailable. I selected a different reef first in the second pool, turned a stripe after a miss and switched leaders. |
| 80 · Crystal Forge | Cooled the last space with a snowflake, reversed the cooling order on the next stone, cracked both and switched the crown’s center stone and lamp. |

**Disposition** All three P1 issues and both P2 issues passed retesting. I found no remaining blocker in these checks.
