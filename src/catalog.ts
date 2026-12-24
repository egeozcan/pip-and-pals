import { acorn } from './games/acorn'
import { bloom } from './games/bloom'
import { cedar } from './games/cedar'
import { dune } from './games/dune'

// Mix categories, characters and colours across each row on the shelf.
const order = [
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

export const games = [...cedar, ...dune, ...acorn, ...bloom]
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
