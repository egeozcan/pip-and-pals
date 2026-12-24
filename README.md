# Pip & Pals

[**Play Pip & Pals online**](https://egeozcan.github.io/pip-and-pals/)

Twenty little games for ages four and up. Pick a picture to play, or let the dice choose a game you haven't finished yet. Each game has an English voice hint, picture cues and a new round to try. There are no timers, lost lives, accounts, ads or analytics.

![Pip and Pals game selector with illustrated game cards](docs/menu.jpg)

## Play

- Tap the pictures, use a mouse, or press Tab and Enter. In Butterfly Paint, draw with a finger or use the arrow keys to move the brush and Enter to stamp.
- Tap the short instruction to hear it again. The speaker turns all sound on or off.
- The round arrow starts over. The house returns to the same part of the menu. Finishing a game earns a star and opens the next round.
- The browser stores completed game IDs and the sound setting locally. Clearing site data resets them. Pictures and in-progress rounds are temporary.

| Puzzles | Create | Numbers | Explore |
| --- | --- | --- | --- |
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

For offline play, run `npm run portable`. Copy **dist/pip-and-pals.html** to the device and open it directly in a modern browser. This file includes all 20 games, illustrations, fonts, sound effects and voice hints. Storage on local files depends on browser settings.

## Check the games

```sh
npx playwright install chromium --only-shell
npm test
```

The tests build the production site, start a temporary local preview, check menu navigation, mute, saved stars and short landscape screens, then play through each game. To exercise three rounds per game on a phone-sized screen, run `WIDTH=390 ROUNDS=3 npm test` in a POSIX shell. Building again replaces `dist/`, so run the portable command last if you need the offline file.

The [design review](docs/design-review.md) records the first scores and revisions for each game. The [implementation review](docs/implementation-review.md) covers browser checks, fixes and retests. These are engineering and design evaluations. The games have yet to be playtested with children.

## Project notes

The app uses React, TypeScript and Vite. The [game interface](docs/game-interface.md) explains how a board joins the collection. [Menu artwork](docs/artwork.md) describes the generated illustration sheets. The Sound tool provided the spoken hints and effects. The in-game illustrations include Microsoft Fluent Emoji distributed through Iconify. See [third-party notices](public/NOTICE.txt) for the illustration, icon, framework and font licenses.
