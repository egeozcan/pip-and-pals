import type { Game } from '../../kit'
import './styles.css'
import { CogCircus } from './CogCircus'
import { BagDetective } from './BagDetective'
import { StampPost } from './StampPost'
import { BunnyBuns } from './BunnyBuns'
import { DuckDrain } from './DuckDrain'

import { CuckooCottage } from './CuckooCottage'
import { CometCars } from './CometCars'
import { FountainFox } from './FountainFox'
import { CuttleClub } from './CuttleClub'
import { CrystalForge } from './CrystalForge'
export const harbor: Game[] = [
  {
    id: 'cog-circus',
    title: 'Cog Circus',
    category: 'Puzzles',
    hint: 'Join the spinning wheels to wake the circus!',
    Play: CogCircus,
  },
  {
    id: 'bag-detective',
    title: 'Bag Detective',
    category: 'Puzzles',
    hint: 'Peek inside each bag to find the lost toys!',
    Play: BagDetective,
  },
  {
    id: 'stamp-post',
    title: 'Stamp Post',
    category: 'Create',
    hint: 'Press your pictures and send a postcard!',
    Play: StampPost,
  },
  {
    id: 'bunny-buns',
    title: 'Bunny Buns',
    category: 'Create',
    hint: 'Shape the dough and bake a silly bun!',
    Play: BunnyBuns,
  },
  {
    id: 'duck-drain',
    title: 'Duck Drain',
    category: 'Numbers',
    hint: 'Send the duckies down the water slide!',
    Play: DuckDrain,
  },
  {
    id: 'cuckoo-cottage',
    title: 'Cuckoo Cottage',
    category: 'Numbers',
    hint: 'Turn the clock to bring the birds out!',
    Play: CuckooCottage,
  },
  {
    id: 'comet-cars',
    title: 'Comet Cars',
    category: 'Numbers',
    hint: 'Make a number road and race your cars!',
    Play: CometCars,
  },
  {
    id: 'fountain-fox',
    title: 'Fountain Fox',
    category: 'Explore',
    hint: 'Pump the water and play with the spray!',
    Play: FountainFox,
  },
  {
    id: 'cuttle-club',
    title: 'Cuttle Club',
    category: 'Explore',
    hint: 'Change your spots and hide in the sea!',
    Play: CuttleClub,
  },
  {
    id: 'crystal-forge',
    title: 'Crystal Forge',
    category: 'Explore',
    hint: 'Cool the lava and crack open a treasure!',
    Play: CrystalForge,
  },
]
