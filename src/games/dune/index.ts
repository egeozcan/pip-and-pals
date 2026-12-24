import type { Game } from '../../kit'
import './styles.css'
import { FerryJam } from './FerryJam'
import { MarbleFalls } from './MarbleFalls'
import { FishTrails } from './FishTrails'
import { SnowLace } from './SnowLace'
import { FrogBounce } from './FrogBounce'
import { DragonDance } from './DragonDance'
import { BridgeCrew } from './BridgeCrew'
import { SplashLab } from './SplashLab'
import { MoonWheels } from './MoonWheels'
import { SafariSnap } from './SafariSnap'

export const dune: Game[] = [
  { id: 'ferry-jam', title: 'Ferry Jam', category: 'Puzzles', hint: 'Slide boats aside to help the ferry!', Play: FerryJam },
  { id: 'marble-falls', title: 'Marble Falls', category: 'Puzzles', hint: 'Flip the signs, then drop a marble!', Play: MarbleFalls },
  { id: 'fish-trails', title: 'Fish Trails', category: 'Create', hint: 'Draw paths for your fish to swim!', Play: FishTrails },
  { id: 'snow-lace', title: 'Snow Lace', category: 'Create', hint: 'Snip the paper, then open your snowflake!', Play: SnowLace },
  { id: 'frog-bounce', title: 'Frog Bounce', category: 'Numbers', hint: 'Count the jumps to catch the fly!', Play: FrogBounce },
  { id: 'dragon-dance', title: 'Dragon Dance', category: 'Numbers', hint: 'Keep the dragon’s pattern going!', Play: DragonDance, pictureHint: true },
  { id: 'bridge-crew', title: 'Bridge Crew', category: 'Numbers', hint: 'Pick a plank that reaches across!', Play: BridgeCrew, pictureHint: true },
  { id: 'splash-lab', title: 'Splash Lab', category: 'Explore', hint: "Will it float or sink? Let's try!", Play: SplashLab, pictureHint: true },
  { id: 'moon-wheels', title: 'Moon Wheels', category: 'Explore', hint: 'Drive your rover to collect moon rocks!', Play: MoonWheels, pictureHint: true },
  { id: 'safari-snap', title: 'Safari Snap', category: 'Explore', hint: 'Zoom in and take animal pictures!', Play: SafariSnap, pictureHint: true },
]
