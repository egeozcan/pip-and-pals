# Pip & Pals

[**Play Pip & Pals online**](https://egeozcan.github.io/pip-and-pals/)

Eighty games for ages four and up. Pick a picture to play, or let the dice choose a game you haven't finished yet. Each game has picture cues and more rounds to try. There are no timers, lost lives, accounts, ads or analytics.

![Pip and Pals game selector with illustrated game cards](docs/menu.jpg)

## Play

- Tap the pictures, use a mouse, or press Tab and Enter. In drawing games such as Kite Club and Spin Paint you can use the arrow keys to move and Enter to draw.
- Tap an instruction with a speaker to hear it again. Tap a light bulb for a picture example. When the activity changes, a pair of pictures can show the next step. Tap the pictures to switch between pictures and words. The speaker in the corner turns all sound on or off.
- The round arrow starts over. The house takes you back to where you chose the game. Choose **Next round** to keep playing.
- Finish any game to earn a star and a sticker. Tap the star counter to open the 14-page sticker book. Use the arrows to turn pages and tap any game sticker to play, even before you've earned it. Stars saved before this update count too.
- Tap the palette to make a picture on any page. Pick a sticker, then tap where you want it or drag on the scene. Arrow keys and Enter work too. Turn the next sticker, change its size, undo a stamp or tap the sparkles to make the stickers dance. Four costumes for Pip are ready to use right away.
- The browser saves completed game IDs, sound preferences and the last 48 stickers on each picture locally. Clearing site data resets them. In-progress game rounds are temporary.

## Games

The twenty newest games come first. Give a yak a haircut in [Yak Salon](https://egeozcan.github.io/pip-and-pals/#/yak-salon), then try it in the wind. [Weave a flying rug](https://egeozcan.github.io/pip-and-pals/#/magic-loom) and steer it through the clouds. In [Crystal Forge](https://egeozcan.github.io/pip-and-pals/#/crystal-forge), cool a stone with rain and snow, crack it open and use the jewels to decorate a dragon's crown. Each new game has three starting setups with different challenges, characters or materials.

| Puzzles | Create | Numbers | Explore |
| --- | --- | --- | --- |
| Owl Inn | Yak Salon | Seal Scales | Prism Party |
| Snack Stack | Magic Loom | Popcorn Pals | Beak Buffet |
| Snail Mail | Pop-Up Park | Duck Drain | Fountain Fox |
| Cog Circus | Stamp Post | Cuckoo Cottage | Cuttle Club |
| Bag Detective | Bunny Buns | Comet Cars | Crystal Forge |
| Shell Chain | Kite Club | Chomp Pond | Magnet Bay |
| Pillow Pairs | Sand Palace | Happy Lift | Season Spin |
| Picnic Pack | Stitch Pals | Honey Hive | Bubble Cave |
| Shadow Zoo | Spin Paint | Star Seats | Worm World |
| Walnut Wiggle | Glass Glow | Pizza Party | Skate Lab |
| Ribbon Rescue | Puppet Show | Twin Treats | Paws Clinic |
| Lock Lagoon | Clay Café | Star Bowling | Wind Riders |
| Story Eggs | Sparkle Sky | Frog Bounce | Splash Lab |
| Ferry Jam | Fish Trails | Dragon Dance | Moon Wheels |
| Marble Falls | Snow Lace | Bridge Crew | Safari Snap |
| Fox Puzzle | Butterfly Paint | Bunny Picnic | Dino Dig |
| Peekaboo Pals | Sundae Shop | Firefly Count | Cloud Garden |
| Train Tracks | Monster Maker | Puppy Bus | Bee Hop |
| Penguin Parade | Space Builder | Whale Wishes | Magic Mix |
| Cozy Camp | Panda Party | Tall Tails | Ocean Glow |

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Each game has its own URL fragment, such as `#/bee-hop`.

## Build and share

Pushing to `main` builds the site and deploys it to GitHub Pages through the [Pages workflow](.github/workflows/pages.yml).

`npm run build` type-checks the app and creates a static website in `dist/`. Serve that directory with any static web host, including one that uses a subdirectory. Run `npm run preview` to try the production build locally.

For offline play, run `npm run portable`. Copy **dist/pip-and-pals.html** to the device and open it directly in a modern browser. This file includes all 80 games, the sticker book, illustrations, fonts, sound effects and voice hints. Storage on local files depends on browser settings.

## Check the games

```sh
npx playwright install chromium --only-shell
npm test
```

The tests build the production site, start a temporary local preview, check menu navigation, mute, saved stars and short landscape screens, then play through each game. To exercise three rounds per game on a phone-sized screen, run `WIDTH=390 ROUNDS=3 npm test` in a POSIX shell. Building again replaces `dist/`, so run the portable command last if you need the offline file.

For Firefox, install the Playwright browser with `npx playwright install firefox`, then run `PIP_BROWSER=firefox npm test`. The swipe tests use touch input in Chromium and a mouse drag in Firefox.

## Play reviews

The [individual game scorecard](docs/quality-review.md) links to every game and lists changes and scores from each review. Independent AI reviewers assessed the playable games for quality, fun and implementation. Every game had to score at least 8.5 out of 10 in each area. The games have yet to be playtested with children.

The earlier design reviews cover the plans for each collection. Each plan needed at least 9 out of 10 for UX, fun, creativity and engagement with four-year-olds in mind.

| Collection | Plans and scores | Checks, fixes and retests |
| --- | --- | --- |
| Games 61–80 | [Design review](docs/fourth-design-review.md) | [Implementation review](docs/fourth-implementation-review.md) |
| Games 41–60 | [Design review](docs/third-design-review.md) | [Implementation review](docs/third-implementation-review.md) |
| Games 21–40 | [Design review](docs/expansion-design-review.md) | [Implementation review](docs/expansion-implementation-review.md) |
| Original games | [Design review](docs/design-review.md) | [Implementation review](docs/implementation-review.md) |

## Project notes

The app uses React, TypeScript and Vite. The [game interface](docs/game-interface.md) explains how a board joins the collection. [Artwork notes](docs/artwork.md) describe the generated covers, scenery and stickers. The Sound tool provided the 67 spoken hints and the shared sound effects. The other 13 games use illustrated hints. The in-game illustrations include Microsoft Fluent Emoji distributed through Iconify. See [third-party notices](public/NOTICE.txt) for the illustration, icon, framework and font licenses.
