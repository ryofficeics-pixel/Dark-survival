import type {Run} from './types'
import {EVENTS} from './content'
import {clone,emptyBag,roll} from './run'
export const pickEvent=(r:Run,loc:string)=>{const l=EVENTS.filter(e=>e.loc===loc);return l[Math.floor(roll(r)*l.length)].id}
export function pickRoute(run:Run,i:number):Run{
  const rt=run.routes[i];if(run.phase!=='rute'||!rt)return run
  const r=clone(run);r.res.bbm=Math.max(0,r.res.bbm-rt.bbm);r.phase='jarah'
  r.scav={loc:rt.loc,risiko:rt.risiko,depth:0,bag:emptyBag(),eventId:pickEvent(r,rt.loc)}
  return r
}
