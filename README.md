# Pip & Pals

[**Play Pip & Pals online**](https://egeozcan.github.io/pip-and-pals/)

Forty games for ages four and up. Pick a picture to play, or let the dice choose a game you haven't finished yet. Each game has picture cues and more rounds to try. There are no timers, lost lives, accounts, ads or analytics.

![Pip and Pals game selector with illustrated game cards](docs/menu.jpg)

## Play

- Tap the pictures, use a mouse, or press Tab and Enter. In Butterfly Paint, Fish Trails, Clay Café and Sparkle Sky, use the arrow keys to move the cursor and Enter to draw or stamp. You can also draw paths with a finger in Fish Trails or tap to make a loop.
- Tap an instruction with a speaker to hear it again. In Dragon Dance, Bridge Crew, Splash Lab, Moon Wheels and Safari Snap, tap the light bulb to see an example and highlight a helpful move. The speaker in the corner turns all sound on or off.
- The round arrow starts over. The house returns to the same part of the menu. Finishing a game earns a star. Choose Next round to keep playing.
- The browser stores completed game IDs and the sound setting locally. Clearing site data resets them. Pictures and in-progress rounds are temporary.

## Games

The twenty new games come first. Try [drawing a path for a school of fish](https://egeozcan.github.io/pip-and-pals/#/fish-trails), [inventing a puppet show](https://egeozcan.github.io/pip-and-pals/#/puppet-show), or [finding different ways to build a bridge](https://egeozcan.github.io/pip-and-pals/#/bridge-crew). Each new game has its own painted scenery, with a different challenge, cast or set of materials on the next play.

| Puzzles | Create | Numbers | Explore |
| --- | --- | --- | --- |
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

For offline play, run `npm run portable`. Copy **dist/pip-and-pals.html** to the device and open it directly in a modern browser. This file includes all 40 games, illustrations, fonts, sound effects and voice hints. Storage on local files depends on browser settings.

## Check the games

```sh
npx playwright install chromium --only-shell
npm test
```

The tests build the production site, start a temporary local preview, check menu navigation, mute, saved stars and short landscape screens, then play through each game. To exercise three rounds per game on a phone-sized screen, run `WIDTH=390 ROUNDS=3 npm test` in a POSIX shell. Building again replaces `dist/`, so run the portable command last if you need the offline file.

An independent reviewer scored each game plan for UX, fun, creativity and engagement with four-year-olds in mind. Each area needed at least 9 out of 10 before development. These are design and engineering evaluations. The games have yet to be playtested with children.

| Collection | Plans and scores | Checks, fixes and retests |
| --- | --- | --- |
| New games | [Design review](docs/expansion-design-review.md) | [Implementation review](docs/expansion-implementation-review.md) |
| Original games | [Design review](docs/design-review.md) | [Implementation review](docs/implementation-review.md) |

## Project notes

The app uses React, TypeScript and Vite. The [game interface](docs/game-interface.md) explains how a board joins the collection. [Artwork notes](docs/artwork.md) describe the generated covers and scenery. The Sound tool provided the 35 spoken hints and the shared sound effects. The in-game illustrations include Microsoft Fluent Emoji distributed through Iconify. See [third-party notices](public/NOTICE.txt) for the illustration, icon, framework and font licenses.
