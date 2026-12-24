import type { Game } from '../../kit'
import './styles.css'
import { ShadowZoo } from './ShadowZoo'
import { WalnutWiggle } from './WalnutWiggle'
import { SpinPaint } from './SpinPaint'
import { GlassGlow } from './GlassGlow'
import { HoneyHive } from './HoneyHive'
import { StarSeats } from './StarSeats'
import { PizzaParty } from './PizzaParty'
import { BubbleCave } from './BubbleCave'
import { WormWorld } from './WormWorld'
import { SkateLab } from './SkateLab'

export const fjord: Game[] = [
  { id: 'shadow-zoo', title: 'Shadow Zoo', category: 'Puzzles', hint: 'Layer the shapes to make a shadow animal!', pictureHint: true, Play: ShadowZoo },
  { id: 'walnut-wiggle', title: 'Walnut Wiggle', category: 'Puzzles', hint: 'Watch the shells and find the chipmunk!', pictureHint: true, Play: WalnutWiggle },
  { id: 'spin-paint', title: 'Spin Paint', category: 'Create', hint: 'Spin the wheel and splash on paint!', pictureHint: true, Play: SpinPaint },
  { id: 'glass-glow', title: 'Glass Glow', category: 'Create', hint: 'Fill the glass and shine a light!', pictureHint: true, Play: GlassGlow },
  { id: 'honey-hive', title: 'Honey Hive', category: 'Numbers', hint: 'Fill the honey jars with little bees!', pictureHint: true, Play: HoneyHive },
  { id: 'star-seats', title: 'Star Seats', category: 'Numbers', hint: 'Find your seat on the big wheel!', pictureHint: true, Play: StarSeats },
  { id: 'pizza-party', title: 'Pizza Party', category: 'Numbers', hint: 'Cut the pizza and share the slices!', Play: PizzaParty },
  { id: 'bubble-cave', title: 'Bubble Cave', category: 'Explore', hint: 'Send bubbles to find hidden sea friends!', Play: BubbleCave },
  { id: 'worm-world', title: 'Worm World', category: 'Explore', hint: 'Dig tunnels to help roots grow!', Play: WormWorld },
  { id: 'skate-lab', title: 'Skate Lab', category: 'Explore', hint: 'Change the ramp and roll your skater!', Play: SkateLab },
]
