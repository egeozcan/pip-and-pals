import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Check, Undo2 } from 'lucide-react'
import { Art, Backdrop, sfx } from '../../kit'

export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const pct = (n: number) => n + '%'
// Centers are relative to the stage. Square props use its shorter side.
export function at(x: number, y: number, w?: number, h = w): CSSProperties {
  return { left: pct(x), top: pct(y), width: w && w + 'cqmin', height: h && h + 'cqmin' }
}
export function Stage({ id, children }: { id: string; children: ReactNode }) {
  return <div className={'em-scene em-' + id}><Backdrop id={id}/>
    <div className="em-stage">{children}</div>
  </div>
}
export function Sticker({ name, x, y, size, className = '' }: { name: string; x: number; y: number; size: number; className?: string }) {
  return <span className={'em-at em-sticker ' + className} style={at(x, y, size)}><Art name={name}/></span>
}
export function Hand({ wait = false, left = false }: { wait?: boolean; left?: boolean }) {
  return <span aria-hidden className={'em-hand' + (left ? ' em-west' : '') + (wait ? ' em-later' : '')}>
    <Art name="backhand-index-pointing-up"/>
  </span>
}
export function Tick() {
  return <span className="em-tick"><Check strokeWidth={4}/></span>
}
export function Undo({ label, back, x = 11, y = 88 }: { label: string; back?: () => void; x?: number; y?: number }) {
  return <button aria-label={label} disabled={!back} onClick={() => { sfx('undo', { vol: 0.7 }); back?.() }} className="em-at em-btn" style={at(x, y)}><Undo2/></button>
}
export function Spray({ color = '#ffcb28' }: { color?: string }) {
  useEffect(() => {
    sfx('sparkle', { vol: 0.6 })
  }, [])
  return <span aria-hidden className="em-spray">{range(12).map(i => <i key={i} style={{ rotate: i * 30 + 'deg', background: i % 2 ? color : 'white' }}/>)}</span>
}
// Chromium may treat a fast swipe as a fling and eat the very next tap.
// React's touchmove handlers are passive, so listen on the draggable itself.
function keepTouch(button: HTMLElement | null) {
  if (!button) return
  const prevent = (event: TouchEvent) => { if (event.cancelable) event.preventDefault() }
  button.addEventListener('touchmove', prevent, { passive: false })
  return () => button.removeEventListener('touchmove', prevent)
}

// Keep native clicks for taps, keyboard and assistive devices. Only a real
// drag consumes the synthetic click that can follow pointerup.
export function useDrag() {
  const start = useRef<{x:number;y:number;id:number}|undefined>(undefined)
  const moved = useRef(false)
  return function bind<T extends HTMLElement = HTMLButtonElement>(
    click: () => void,
    move: (e: PointerEvent<T>, end: boolean) => void,
    cancel: () => void,
  ): React.HTMLAttributes<T> & React.RefAttributes<T> {
    function drag(e:PointerEvent<T>) {
      const p=start.current
      if(!p || p.id!==e.pointerId || !e.currentTarget.hasPointerCapture(p.id)) return
      const end=e.type==='pointerup'
      if(moved.current || Math.hypot(e.clientX-p.x,e.clientY-p.y)>7) {
        if(!moved.current) sfx('grab', { vol: 0.62 })
        moved.current=true
        move(e,end)
        if(end) sfx('drop', { vol: 0.65 })
      }
      if(end) start.current=undefined
    }
    return {
      ref: keepTouch,
      onPointerDown(e) {
        if(!e.isPrimary || e.button!==0) return
        start.current={x:e.clientX,y:e.clientY,id:e.pointerId}
        moved.current=false
        e.currentTarget.setPointerCapture(e.pointerId)
      },
      onPointerMove:drag, onPointerUp:drag,
      onLostPointerCapture(e) {
        if(e.pointerId===start.current?.id){start.current=undefined;cancel()}
      },
      onClick(e) { if(!moved.current || !e.detail) click() },
    }
  }
}
// Lock just the crane during travel. Its landing is a new, stationary target.
export function usePending(after: () => void, delay: number) {
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const id = window.setTimeout(() => { setBusy(false); after() },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 35 : delay)
    return () => clearTimeout(id)
  }, [busy, after, delay])
  return [busy, () => setBusy(true)] as const
}

export function Smile({ closed = false, x = 50, y = 57, k = 1 }: { closed?: boolean; x?: number; y?: number; k?: number }) {
  return <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'} strokeLinecap="round" fill="#292143">
    {[-1,1].map(side => <g key={side} transform={'translate(' + 16 * side + ' 0)'}>
      <ellipse cx={side * 6} cy="9" rx="8" ry="4.7" fill="#ff7984" opacity=".8"/>
      {closed ? <path d="M-5 0Q0 6 5 0" fill="none" stroke="#37213d" strokeWidth="3.3"/> :
        <g className="char-blink"><ellipse rx="5.6" ry="7.5"/><circle cx="-1.7" cy="-2.7" r="2.4" fill="white"/><circle cx="2.5" cy="3" r="1" fill="#ffd7fb"/></g>}
    </g>)}
    <path d="M-7 8Q0 21 7 8Q0 12 -7 8Z" stroke="#36233c" strokeWidth="2.7" strokeLinejoin="round"/>
  </g>
}
export const pals = ['kitten','puppy','bunny','bear','chick','panda','fox','piglet','koala']
export function Pal({ n, sleep = false }: { n: number; sleep?: boolean }) {
  const main = ['#ffa04c','#fff0b7','#ffbed5','#c68059','#ffda3d','#fffaf6','#ff7042','#ff989b','#a1b5dc'][n]
  const dark = ['#d75d24','#a0603c','#e75f94','#774036','#ef9024','#3b3e5b','#9e3930','#e45870','#677ba9'][n]
  const bunny = n === 2
  return <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
    {[1,-1].map(s => <g transform={s===1 ? '' : 'translate(100 0) scale(-1 1)'} key={s}>
      {bunny ? <><ellipse cx="32" cy="29" rx="13" ry="27" transform="rotate(-13 32 29)" fill={main} stroke={dark} strokeWidth="2.5"/>
        <ellipse cx="32" cy="28" rx="6" ry="19" transform="rotate(-13 32 29)" fill={dark}/></> :
        n===0 || n===6 || n===7 ? <><path d="M11 45L9 12Q11 3 39 28Z" fill={main} stroke={dark} strokeWidth="3"/>
          <path d="M15 37L15 17L31 28Z" fill="#ff746d"/></> :
        n===1 ? <path d="M23 22Q-3 32 4 65Q8 79 25 65L40 25Z" fill={dark}/> :
        n===4 ? <path d="M48 28Q24 6 45 12L55 26Z" fill={dark}/> :
        <><circle cx="23" cy="30" r={n===8 ? 22 : 18} fill={dark}/><circle cx="23" cy="30" r="11" fill="#ff909a"/></>}
    </g>)}
    <path d={bunny ? 'M10 65Q10 35 50 35T90 65Q90 93 50 93T10 65' : 'M11 58Q13 19 50 19T89 58Q96 91 50 91T11 58'}
      fill={main} stroke={dark} strokeWidth="3"/>
    <path d="M16 66Q32 86 83 66Q81 89 50 89T16 66" fill="#934056" opacity=".16"/>
    {n===1 && <ellipse cx="35" cy="49" rx="16" ry="22" fill={dark} transform="rotate(18 35 49)"/>}
    {n===0 && <path d="M39 23L41 32M50 22V37M61 23L59 32" stroke={dark} strokeWidth="5" strokeLinecap="round"/>}
    {n===6 && <path d="M12 56Q38 56 50 75Q65 55 88 56Q86 88 50 88T12 56" fill="white"/>}
    {n===5 && [34,66].map(x=><ellipse key={x} cx={x} cy="54" rx="13" ry="14" fill={dark}/>)}
    {n!==4 && <ellipse cx="50" cy={bunny ? 73 : 66} rx="17" ry="13" fill="#fff1df"/>}
    <Smile y={bunny ? 61 : 54} closed={sleep}/>
    <ellipse cx="50" cy={bunny ? 64 : 57} rx={n===4 || n===7 ? 9 : 5} ry={n===8 ? 7 : 4} fill={n===4 || n===7 ? dark : '#4b2e3c'}/>
    {n===7 && <path d="M47 57h.1M53 57h.1" stroke="#922650" strokeWidth="3" strokeLinecap="round"/>}
    <ellipse cx="28" cy={bunny ? 45 : 35} rx="7" ry="3" fill="white" opacity=".56" transform={'rotate(-30 28 '+(bunny ? 45 : 35)+')'}/>
  </svg>
}
