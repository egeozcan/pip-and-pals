import { acorn } from './games/acorn'
import { bloom } from './games/bloom'
import { cedar } from './games/cedar'
import { dune } from './games/dune'
import { ember } from './games/ember'
import { fjord } from './games/fjord'
import { grove } from './games/grove'
import { harbor } from './games/harbor'

// Mix categories, characters and colours across each row on the shelf.
const order = [
  'yak-salon', 'crystal-forge', 'popcorn-pals', 'snail-mail',
  'comet-cars', 'owl-inn', 'bunny-buns', 'cuttle-club',
  'duck-drain', 'magic-loom', 'bag-detective', 'prism-party',
  'snack-stack', 'fountain-fox', 'pop-up-park', 'seal-scales',
  'beak-buffet', 'cog-circus', 'cuckoo-cottage', 'stamp-post',
  'kite-club', 'shell-chain', 'pizza-party', 'skate-lab',
  'bubble-cave', 'honey-hive', 'walnut-wiggle', 'spin-paint',
  'pillow-pairs', 'sand-palace', 'worm-world', 'star-seats',
  'chomp-pond', 'glass-glow', 'magnet-bay', 'picnic-pack',
  'season-spin', 'shadow-zoo', 'happy-lift', 'stitch-pals',
  'ribbon-rescue', 'fish-trails', 'star-bowling', 'moon-wheels',
  'puppet-show', 'frog-bounce', 'safari-snap', 'marble-falls',
  'dragon-dance', 'paws-clinic', 'ferry-jam', 'clay-cafe',
  'wind-riders', 'story-eggs', 'sparkle-sky', 'bridge-crew',
  'lock-lagoon', 'twin-treats', 'snow-lace', 'splash-lab',
  'fox-puzzle', 'butterfly-paint', 'bunny-picnic', 'dino-dig',
  'sundae-shop', 'train-tracks', 'ocean-glow', 'peekaboo-pals',
  'space-builder', 'whale-wishes', 'cloud-garden', 'penguin-parade',
  'puppy-bus', 'monster-maker', 'bee-hop', 'cozy-camp',
  'magic-mix', 'tall-tails', 'panda-party', 'firefly-count',
]

export const games = [...grove, ...harbor, ...ember, ...fjord, ...cedar, ...dune, ...acorn, ...bloom]
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
