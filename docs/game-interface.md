# Game interface

Each game has a stable URL slug, title, category, short hint and React component. The component receives the current round number and a completion callback. The first round is zero.

```tsx
import type { GameProps } from '../../kit'

export function Example({ round, win }: GameProps) {
  return <button onClick={win}>Finish round {round + 1}</button>
}
```

## Adding a board

1. Register the component in the game list in a collection under `src/games/`. Choose Puzzles, Create, Numbers or Explore. Add the slug to the ordering in [catalog.ts](../src/catalog.ts) and to one themed page in [StickerBook.tsx](../src/StickerBook.tsx). Add a transparent sticker in `public/art/stickers/<slug>.webp`. The book and game menu use the same set of earned game IDs.
2. Provide a cover in `public/art/<slug>.webp` and an English instruction in `public/hints/<slug>.mp3`. For a replayable picture demonstration instead, set `pictureHint: true` and supply the example in [PictureHint.tsx](../src/PictureHint.tsx). For a painted setting, place a WebP in `public/art/scenes/` named after the slug and use `<Backdrop id="slug" />` inside a positioned, isolated board. Use the shared `asset()` helper for file references within a game so that offline copies work.
3. Use the shared [Art component](../src/kit.tsx) for named illustrations. List every Fluent Emoji key used across all rounds in the game's folder in `art.json`. The development server can return any illustration in the collection. The static build includes only listed keys.
4. Scope styling to the board. The white frame uses container queries and clips overflow. Check narrow screens and short landscape screens with touch and keyboard. Keep the task clear without relying on motion, reading or sound.
5. Call `win()` once the child finishes. The frame disables board input, saves the star and leaves the finished scene in view. After 1.1 seconds it offers the next round. Both replay and next round remount the game, so clean up timers and listeners on unmount.
6. Add a win path to the appropriate Playwright script in [tests](../tests). Cover a retry, replay, several rounds and any variable assets. When changing the size of the collection, update menu count assertions and documentation too.

## Changing instructions during play

Call `useStageHint(stageId)` from the game component and pass `undefined` during the opening activity. Define the instruction and its two illustration names in [stageHints.ts](../src/stageHints.ts). The build adds both pictures to the asset list. To match a changing board, supply either or both picture names as the second and third arguments to `useStageHint`. Include these game-specific images in `art.json`. The guide stops the previous narration, shows the pictures and lets a player tap for the written instruction.

For picture demonstrations that depend on the current puzzle, render the example into the optional `hintTarget` with React’s `createPortal`. [Star Seats](../src/games/fjord/StarSeats.tsx) shows how the example follows the selected passenger and direction.

## Sticker pages

Each page has six spaces for games or five games and a costumed Pip. Give each page a distinct, stable scene slug. [StickerScene.tsx](../src/StickerScene.tsx) uses that slug to save the child's picture even if the page order changes. The tray gives priority to stickers earned on that page, then includes a costume and recent favorites. Each earned sticker can always be used on its own page.
