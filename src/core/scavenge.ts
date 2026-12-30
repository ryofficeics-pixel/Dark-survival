import type {Res,Run} from './types'
import {EVENTS} from './content'
import {clone,roll} from './run'
import {pickEvent} from './route'
export const dangerAt=(risiko:number,depth:number)=>Math.min(.9,risiko+.12*depth)
export function deeper(run:Run):Run{
  if(run.phase!=='jarah'||!run.scav)return run
  const r=clone(run),s=r.scav!;const d=s.depth+1
  if(roll(r)<dangerAt(s.risiko,s.depth)){
    const c=r.crew.find(c=>c.task==='jarah')??r.crew[0]
    c.hp-=35;r.crew=r.crew.filter(c=>c.hp>0);r.scav=null
    if(r.crew.length){r.phase='base'}else{r.phase='selesai';r.result='kalah'}
    return r
  }
  const bonus=1+.1*r.grid.filter(g=>g.mod==='rak').length+.15*r.crew.filter(c=>c.sifat==='pemulung'&&c.task==='jarah').length
  const ev=EVENTS.find(e=>e.id===s.eventId)!
  for(const [k,v] of Object.entries(ev.loot))s.bag[k as Res]+=Math.round(v!*(1+.35*d)*bonus)
  s.depth=d;s.eventId=pickEvent(r,s.loc)
  return r
}
export function goHome(run:Run):Run{
  if(run.phase!=='jarah'||!run.scav)return run
  const r=clone(run)
  for(const [k,v] of Object.entries(r.scav!.bag))r.res[k as Res]+=v
  const free=r.recruits.filter(id=>!r.crew.some(c=>c.id===id))
  if(r.scav!.depth>0&&r.crew.length<4&&free.length&&roll(r)<.35)r.offer=free[Math.floor(roll(r)*free.length)]
  r.scav=null;r.phase='base';return r
}
