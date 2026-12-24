import { type Game } from '../../kit'
import { FoxPuzzle } from './FoxPuzzle'
import { PeekabooPals } from './PeekabooPals'
import { TrainTracks } from './TrainTracks'
import { ButterflyPaint } from './ButterflyPaint'
import { SundaeShop } from './SundaeShop'
import { MonsterMaker } from './MonsterMaker'
import { BunnyPicnic } from './BunnyPicnic'
import { FireflyCount } from './FireflyCount'
import { DinoDig } from './DinoDig'
import { CloudGarden } from './CloudGarden'
import './styles.css'

export const acorn: Game[] = [
  { id: 'fox-puzzle', title: 'Fox Puzzle', category: 'Puzzles', hint: 'Tap where the bright piece goes.', Play: FoxPuzzle },
  { id: 'peekaboo-pals', title: 'Peekaboo Pals', category: 'Puzzles', hint: 'Find two friends who look alike.', Play: PeekabooPals },
  { id: 'train-tracks', title: 'Train Tracks', category: 'Puzzles', hint: 'Pick the track that fits the gap.', Play: TrainTracks },
  { id: 'butterfly-paint', title: 'Butterfly Paint', category: 'Create', hint: 'Paint one wing and watch the other!', Play: ButterflyPaint },
  { id: 'sundae-shop', title: 'Sundae Shop', category: 'Create', hint: 'Stack scoops and pick a topping.', Play: SundaeShop },
  { id: 'monster-maker', title: 'Monster Maker', category: 'Create', hint: 'Tap the parts to make a silly friend.', Play: MonsterMaker },
  { id: 'bunny-picnic', title: 'Bunny Picnic', category: 'Numbers', hint: 'Give each bunny a carrot.', Play: BunnyPicnic },
  { id: 'firefly-count', title: 'Firefly Count', category: 'Numbers', hint: 'Tap the lily pads to fill the jar.', Play: FireflyCount },
  { id: 'dino-dig', title: 'Dino Dig', category: 'Explore', hint: 'Brush the sand away to find an egg.', Play: DinoDig },
  { id: 'cloud-garden', title: 'Cloud Garden', category: 'Explore', hint: 'Pick rain or sun, then tap a plant.', Play: CloudGarden },
]
