import type { Game } from '../../kit'
import './styles.css'
import { BeakBuffet } from './BeakBuffet'
import { PrismParty } from './PrismParty'
import { PopcornPals } from './PopcornPals'
import { SealScales } from './SealScales'
import { PopUpPark } from './PopUpPark'
import { MagicLoom } from './MagicLoom'
import { YakSalon } from './YakSalon'
import { OwlInn } from './OwlInn'
import { SnackStack } from './SnackStack'
import { SnailMail } from './SnailMail'

export const grove: Game[] = [
  {
    id: 'owl-inn',
    title: 'Owl Inn',
    category: 'Puzzles',
    hint: 'Flip the lights to tuck the owls in!',
    Play: OwlInn,
  },
  {
    id: 'snack-stack',
    title: 'Snack Stack',
    category: 'Puzzles',
    hint: 'Stack the sandwich just like the picture!',
    Play: SnackStack,
  },
  {
    id: 'snail-mail',
    title: 'Snail Mail',
    category: 'Puzzles',
    hint: 'Find the keys to open the mailboxes!',
    Play: SnailMail,
  },
  {
    id: 'yak-salon',
    title: 'Yak Salon',
    category: 'Create',
    hint: 'Trim the fluff and style your yak!',
    Play: YakSalon,
  },
  {
    id: 'magic-loom',
    title: 'Magic Loom',
    category: 'Create',
    hint: 'Weave a rug and fly away!',
    Play: MagicLoom,
  },
  {
    id: 'pop-up-park',
    title: 'Pop-Up Park',
    category: 'Create',
    hint: 'Fold up a paper playground!',
    Play: PopUpPark,
  },
  {
    id: 'seal-scales',
    title: 'Seal Scales',
    category: 'Numbers',
    hint: 'Balance the seesaw for the seals!',
    Play: SealScales,
  },
  {
    id: 'popcorn-pals',
    title: 'Popcorn Pals',
    category: 'Numbers',
    hint: 'Pop the corn to fill the tubs!',
    Play: PopcornPals,
  },
  {
    id: 'prism-party',
    title: 'Prism Party',
    category: 'Explore',
    hint: 'Mix the lights to wake the moths!',
    Play: PrismParty,
  },
  {
    id: 'beak-buffet',
    title: 'Beak Buffet',
    category: 'Explore',
    hint: 'Try each beak to find a tasty treat!',
    Play: BeakBuffet,
  },
]
