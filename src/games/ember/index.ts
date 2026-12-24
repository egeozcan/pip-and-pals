import type { Game } from '../../kit'
import './styles.css'
import { ShellChain } from './ShellChain'
import { PillowPairs } from './PillowPairs'
import { PicnicPack } from './PicnicPack'
import { KiteClub } from './KiteClub'
import { SandPalace } from './SandPalace'
import { StitchPals } from './StitchPals'
import { ChompPond } from './ChompPond'
import { HappyLift } from './HappyLift'
import { MagnetBay } from './MagnetBay'
import { SeasonSpin } from './SeasonSpin'

export const ember: Game[] = [
  { id: 'shell-chain', title: 'Shell Chain', category: 'Puzzles', hint: 'Match the pictures to join the shells!', Play: ShellChain },
  { id: 'pillow-pairs', title: 'Pillow Pairs', category: 'Puzzles', hint: 'Swap the babies to find their families!', Play: PillowPairs },
  { id: 'picnic-pack', title: 'Picnic Pack', category: 'Puzzles', hint: 'Fit the snacks inside the picnic basket!', Play: PicnicPack },
  { id: 'kite-club', title: 'Kite Club', category: 'Create', hint: 'Draw a tail, then fly your kite!', Play: KiteClub },
  { id: 'sand-palace', title: 'Sand Palace', category: 'Create', hint: 'Fill your buckets and build a sandcastle!', Play: SandPalace },
  { id: 'stitch-pals', title: 'Stitch Pals', category: 'Create', hint: 'Join the dots to sew your toy!', Play: StitchPals },
  { id: 'chomp-pond', title: 'Chomp Pond', category: 'Numbers', hint: 'Give the hungry gator more fruit!', Play: ChompPond },
  { id: 'happy-lift', title: 'Happy Lift', category: 'Numbers', hint: 'Take each friend to their floor!', Play: HappyLift },
  { id: 'magnet-bay', title: 'Magnet Bay', category: 'Explore', hint: 'Try your magnet and see what sticks!', pictureHint: true, Play: MagnetBay },
  { id: 'season-spin', title: 'Season Spin', category: 'Explore', hint: 'Turn the wheel to change the seasons!', pictureHint: true, Play: SeasonSpin },
]
