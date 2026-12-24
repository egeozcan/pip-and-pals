import { acorn } from './games/acorn'
import { bloom } from './games/bloom'

// Mix categories, characters and colours across each row on the shelf.
const order = [
  'fox-puzzle', 'butterfly-paint', 'bunny-picnic', 'dino-dig',
  'sundae-shop', 'train-tracks', 'ocean-glow', 'peekaboo-pals',
  'space-builder', 'whale-wishes', 'cloud-garden', 'penguin-parade',
  'puppy-bus', 'monster-maker', 'bee-hop', 'cozy-camp',
  'magic-mix', 'tall-tails', 'panda-party', 'firefly-count',
]

export const games = [...acorn, ...bloom].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
