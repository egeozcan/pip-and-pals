import { useId } from 'react'

export const pets = ['puppy', 'kitten', 'bear', 'chipmunk'] as const
export type PetName = typeof pets[number]
const coats = {
  puppy: ['#ffda88', '#ea9155', '#a05036'],
  kitten: ['#ffb756', '#ed7d3b', '#a64836'],
  bear: ['#dda175', '#b25e40', '#72383a'],
  chipmunk: ['#ffba61', '#e0723b', '#924025'],
}

// Draw the head symmetrically so expressions, ears and markings share landmarks.
export function Pet({ name, happy = false, asleep = false }: { name: PetName, happy?: boolean, asleep?: boolean }) {
  const gradient = useId()
  const [light, dark, accent] = coats[name]
  const striped = name === 'chipmunk' || name === 'kitten'
  return <svg viewBox="0 0 200 200" aria-hidden="true">
    <defs>
      <radialGradient id={gradient} cx=".38" cy=".27" r=".74">
        <stop stopColor={light}/><stop offset="1" stopColor={dark}/>
      </radialGradient>
    </defs>
    {[-1, 1].map(side => <g key={side} transform={side < 0 ? 'translate(200) scale(-1 1)' : ''}>
      {name === 'puppy' ? <path d="M66 54Q40 15 18 61T8 132Q25 157 45 131Z" fill={accent} stroke="#743133" strokeWidth="4"/> :
       name === 'kitten' ? <>
         <path d="M24 96Q13 7 28 16Q53 16 84 54" fill={light} stroke={accent} strokeWidth="4" />
         <path d="M33 78L32 32Q53 43 63 58" fill="#fd9292"/>
       </> : <>
         <circle cx="45" cy="50" r="32" fill={dark} stroke={accent} strokeWidth="4"/>
         <circle cx="45" cy="50" r="20" fill="#ffb6a7"/>
       </>}
    </g>)}
    <path d="M23 110Q28 28 100 35Q172 28 177 110C196 203 4 203 23 110" fill={'url(#' + gradient + ')'} stroke={accent} strokeWidth="4"/>
    {striped && <path d="M67 42Q80 82 84 37L97 35Q101 94 109 35L121 37Q120 80 136 43Q105 30 67 42M27 92q48 3 -2 12M173 92q-48 3 2 12" fill={accent} opacity=".7"/>}
    {name === 'puppy' && <path d="M33 87Q42 35 76 52Q108 72 79 116Q22 139 33 87" fill={accent} opacity=".8"/>}
    {name === 'chipmunk' && <>
      <ellipse cx="60" cy="131" rx="35" ry="25" fill="#fff3cd"/>
      <ellipse cx="140" cy="131" rx="35" ry="25" fill="#fff3cd"/>
    </>}
    <ellipse cx="100" cy="134" rx="42" ry="31" fill="#fff0cf"/>
    {asleep ? <ellipse cx="100" cy="142" rx="6" ry="7" fill="#72383a"/> : happy && <path d="M84 136Q99 175 116 136" fill="#e95766" stroke="#632d32" strokeWidth="3" />}
    {[-1,1].map(side => <g key={side} transform={side < 0 ? 'translate(200) scale(-1 1)' : ''}>
      <ellipse cx="48" cy="122" rx="15" ry="9" fill="#ff8892" opacity=".8"/>
      {happy ? <path d={asleep ? "M52 97Q63 111 77 97" : "M53 99Q63 82 76 99"} fill="none" stroke="#40202b" strokeWidth="7" strokeLinecap="round"/> : <>
        <ellipse cx="66" cy="98" rx="11" ry="14" fill="#40202b"/>
        <circle cx="63" cy="92" r="4" fill="white"/>
      </>}
      <path d="M100 121C101 139 85 143 78 132" fill="none" stroke="#4e2531" strokeWidth="4" strokeLinecap="round"/>
    </g>)}
    <path d="M88 115 Q86 107 100 108Q114 107 112 115Q100 135 88 115" fill="#512535"/>
    <ellipse cx="96" cy="113" rx="4" ry="2" fill="#ffffff85"/>
  </svg>
}

export function Bow({ color }: { color: string }) {
  return <svg viewBox="0 0 100 74" aria-hidden="true">
    <g fill={color} stroke="#7d3141" strokeWidth="4" strokeLinejoin="round">
      <path d="M46 32L19 67L36 62L41 72L50 44L66 69L69 56L87 58L55 29Z"/>
      <path d="M46 25C8 -12 4 12 4 29S7 67 47 39M54 25C93 -12 96 12 96 29S93 67 53 39"/>
      <path d="M16 20L40 30L15 36M84 20L60 30L85 36" opacity=".42"/>
      <rect x="38" y="16" width="24" height="29" rx="9"/>
    </g>
    <path d="M11 25Q11 4 25 15M45 25Q46 21 51 22M72 14Q88 5 88 22" fill="none" stroke="#ffffff99" strokeWidth="5" strokeLinecap="round"/>
  </svg>
}
