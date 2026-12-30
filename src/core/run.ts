import type {Bag,LocId,Meta,ModId,Route,Run} from './types'
import {STARTERS,SURVIVORS} from './content'
import {next} from './rng'
export const emptyMeta=():Meta=>({points:0,unlocked:[],runs:0})
export const emptyBag=():Bag=>({makanan:0,bbm:0,obat:0,amunisi:0,rongsokan:0})
export const roll=(r:Run):number=>{const [v,s]=next(r.rng);r.rng=s;return v}
export const clone=(r:Run):Run=>structuredClone(r)
export function makeRoutes(r:Run):Route[]{
  const pool:LocId[]=['kotatua','monas','sunter','halim','ancol']
  const n=2+Math.floor(roll(r)*2),out:Route[]=[]
  for(let i=0;i<n;i++){
    const loc=r.day===7&&i===0?'ancol':pool.splice(Math.floor(roll(r)*pool.length),1)[0]
    if(r.day===7&&i===0)pool.splice(pool.indexOf('ancol'),1)
    const jalan=(['tol','macet','gang'] as const)[Math.floor(roll(r)*3)]
    const risiko=Math.round(((jalan==='tol'?.08:jalan==='macet'?.14:.22)+roll(r)*.08+r.day*.01)*100)/100
    out.push({loc,jalan,risiko,bbm:jalan==='tol'?3:jalan==='macet'?2:1})
  }
  return out
}
export function newRun(seed:number,meta:Meta):Run{
  const mods:ModId[]=['barikade','posJaga','ranjang','kompor','rak',...(['medis','kebun','panel'] as ModId[]).filter(m=>meta.unlocked.includes(m))]
  const r:Run={seed,rng:seed,day:1,phase:'rute',res:{makanan:6,bbm:10,obat:2,amunisi:8,rongsokan:5},
    crew:STARTERS.map((s,i)=>({id:s.id,sifat:s.sifat,hp:100,lapar:0,task:i?'jaga':'jarah'})),
    grid:[],rvHp:100,routes:[],scav:null,result:null,offer:null,mods,recruits:SURVIVORS.map(s=>s.id)}
  r.routes=makeRoutes(r);return r
}
