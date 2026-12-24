import type { Game } from '../../kit'
import './styles.css'
import { RibbonRescue } from './RibbonRescue'
import { LockLagoon } from './LockLagoon'
import { StoryEggs } from './StoryEggs'
import { PuppetShow } from './PuppetShow'
import { ClayCafe } from './ClayCafe'
import { SparkleSky } from './SparkleSky'
import { TwinTreats } from './TwinTreats'
import { StarBowling } from './StarBowling'
import { PawsClinic } from './PawsClinic'
import { WindRiders } from './WindRiders'

export const cedar: Game[] = [
  { id: 'ribbon-rescue', title: 'Ribbon Rescue', category: 'Puzzles', hint: 'Pull the top ribbon to free your friend!', Play: RibbonRescue },
  { id: 'lock-lagoon', title: 'Lock Lagoon', category: 'Puzzles', hint: 'Turn the rings to light the lighthouse!', Play: LockLagoon },
  { id: 'story-eggs', title: 'Story Eggs', category: 'Puzzles', hint: 'Tap the pictures to tell the story!', Play: StoryEggs },
  { id: 'puppet-show', title: 'Puppet Show', category: 'Create', hint: 'Choose a puppet and put on a show!', Play: PuppetShow },
  { id: 'clay-cafe', title: 'Clay Café', category: 'Create', hint: 'Shape your pot and stamp little pictures!', Play: ClayCafe },
  { id: 'sparkle-sky', title: 'Sparkle Sky', category: 'Create', hint: 'Pick a sparkle and tap the sky!', Play: SparkleSky },
  { id: 'twin-treats', title: 'Twin Treats', category: 'Numbers', hint: 'Give both twins the same number of treats!', Play: TwinTreats },
  { id: 'star-bowling', title: 'Star Bowling', category: 'Numbers', hint: 'Roll the ball to knock down the pins!', Play: StarBowling },
  { id: 'paws-clinic', title: 'Paws Clinic', category: 'Explore', hint: 'Pick a tool to help your pet!', Play: PawsClinic },
  { id: 'wind-riders', title: 'Wind Riders', category: 'Explore', hint: 'Tap the fans to fly the toys!', Play: WindRiders },
]
