import type { Game } from '../../kit'
import { CozyCamp, PenguinParade } from './puzzles'
import { PandaParty, SpaceBuilder } from './create'
import { PuppyBus, TallTails, WhaleWishes } from './numbers'
import { BeeHop, MagicMix, OceanGlow } from './explore'
import './styles.css'

export const bloom: Game[] = [
  { id: 'penguin-parade', title: 'Penguin Parade', category: 'Puzzles', hint: 'Which penguin looks different?', Play: PenguinParade },
  { id: 'cozy-camp', title: 'Cozy Camp', category: 'Puzzles', hint: 'Find the tent in the picture!', Play: CozyCamp },
  { id: 'space-builder', title: 'Space Builder', category: 'Create', hint: 'Choose your pieces and blast off!', Play: SpaceBuilder },
  { id: 'panda-party', title: 'Panda Party', category: 'Create', hint: 'Dress Panda, then pick a pose!', Play: PandaParty },
  { id: 'puppy-bus', title: 'Puppy Bus', category: 'Numbers', hint: 'Find the puppy with the next ticket!', Play: PuppyBus },
  { id: 'whale-wishes', title: 'Whale Wishes', category: 'Numbers', hint: 'Pop the bubble with the same stars!', Play: WhaleWishes },
  { id: 'tall-tails', title: 'Tall Tails', category: 'Numbers', hint: 'Who is on the tallest tower?', Play: TallTails },
  { id: 'bee-hop', title: 'Bee Hop', category: 'Explore', hint: 'Hop from flower to flower to the hive!', Play: BeeHop },
  { id: 'magic-mix', title: 'Magic Mix', category: 'Explore', hint: 'Mix two fruits to find a friend!', Play: MagicMix },
  { id: 'ocean-glow', title: 'Ocean Glow', category: 'Explore', hint: 'Light up three sea friends!', Play: OceanGlow },
]
