import { range } from './common'

export const shapes = ['star', 'heart', 'moon', 'shell', 'bubble', 'fish', 'daisy', 'leaf', 'butterfly'] as const
export type Shape = typeof shapes[number]

export const pigment: Record<Shape, string> = {
  star: '#ffc13c', heart: '#ff5d83', moon: '#9577ed', shell: '#ff9764', bubble: '#62cdf7', fish: '#f05b61',
  daisy: '#ffc63d', leaf: '#49ce84', butterfly: '#f76bc1',
}
export function palette(i: number) {
  const offset = (i % 3) * 3
  return shapes.slice(offset, offset + 3)
}

export function Mark({ type }: {type: Shape}) {
  return <svg viewBox="0 0 64 64" aria-hidden="true">
    <g stroke="#fff9d8" strokeWidth="3" strokeLinejoin="round" fill={pigment[type]}>
      {type === 'star' && <path d="M32 3L41 21L61 25L47 39L50 59L32 50L14 59L17 39L3 25L23 21Z"/>}
      {type === 'heart' && <path d="M32 57C25 51 3 38 3 23C3 6 22 1 32 17C42 1 61 6 61 23C61 38 39 51 32 57"/>}
      {type === 'moon' && <path d="M43 5A28 28 0 1 0 59 43Q38 50 31 30Q27 14 43 5"/>}
      {type === 'shell' && <>
        <path d="M23 56L3 26Q3 14 14 15Q17 5 26 9Q32 0 38 9Q47 5 50 15Q61 14 61 26L41 56Z"/>
        <path d="M15 16L28 50M32 10V50M49 16L36 50" fill="none" stroke="#ffd19e"/>
      </>}
      {type === 'bubble' && <><circle cx="32" cy="32" r="28"/><path d="M30 54Q46 56 53 38" stroke="#bceff8" strokeLinecap="round"/></>}
      {type === 'fish' && <>
        <path d="M4 13L20 26Q42 1 61 32Q42 63 20 38L4 51Z"/>
        <path d="M32 20Q25 32 32 44M24 25Q20 32 24 39" stroke="#ffb349" fill="none" />
        <circle cx="47" cy="29" r="5" fill="#593953" strokeWidth="2"/>
      </>}
      {type === 'daisy' && <>
        {range(6).map(i => <circle key={i} cx="32" cy="14" r="11" transform={'rotate(' + i * 60 + ' 32 32)'}/>)}
        <circle cx="32" cy="32" r="12" fill="#ef8553"/>
      </>}
      {type === 'leaf' && <>
        <path d="M9 49Q0 14 58 5Q58 60 15 54Z"/>
        <path d="M3 60L45 20M20 44V29M30 35H44" fill="none" strokeLinecap="round"/>
      </>}
      {type === 'butterfly' && <>
        <path d="M32 24C3 -13 -3 24 12 35C-4 49 17 70 32 44C47 70 68 49 52 35C67 24 61 -13 32 24Z"/>
        <circle cx="15" cy="22" r="5" fill="#ffb14f"/><circle cx="49" cy="22" r="5" fill="#ffb14f"/>
        <rect x="28" y="21" width="8" height="28" rx="4" fill="#623a77"/>
      </>}
    </g>
    {['star', 'heart', 'moon', 'bubble'].includes(type) && <ellipse cx={type === 'star' ? 26 : 17}
      cy={type === 'star' ? 31 : 21} rx="4" ry="7" fill="#ffffffcb" transform="rotate(32 17 21)"/>}
  </svg>
}
