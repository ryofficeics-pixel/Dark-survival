import type {Bag,Res,Run} from './types'
import {EVENTS} from './content'
import {clone,emptyBag,roll} from './run'
import {pickEvent} from './route'
import {next} from './rng'
export const dangerAt=(risiko:number,depth:number)=>Math.min(.9,risiko+.12*depth)
export interface Room { crates:{x:number;z:number;loot:Bag}[]; zombies:{x:number;z:number;speed:number}[] }
/** Tata ruang diturunkan dari state, jadi muat ulang tidak mengocok ulang */
export function makeRoom(run:Run):Room{
  const s=run.scav!
  let st=(run.seed^(run.day*7919)^(s.depth*104729)^(s.loc.charCodeAt(0)*31))|0
  const rnd=()=>{const [v,n]=next(st);st=n;return v}
  const bonus=1+.1*run.grid.filter(g=>g.mod==='rak').length+.15*run.crew.filter(c=>c.sifat==='pemulung'&&c.task==='jarah').length
  const crates=[-3,-7,-10.5].map((z,i)=>({x:Math.round(((i%2?1:-1)*(.6+rnd()*1.6))*100)/100,z,loot:emptyBag()}))
  let k=0
  for(const [res,v] of Object.entries(EVENTS.find(e=>e.id===s.eventId)!.loot))
    for(let n=Math.round(v!*(1+.35*(s.depth+1))*bonus);n>0;n--)crates[k++%3].loot[res as Res]++
  const danger=dangerAt(s.risiko,s.depth),count=Math.min(6,1+Math.floor(danger*6))
  const zombies=Array.from({length:count},(_,i)=>({x:Math.round((rnd()*4.4-2.2)*100)/100,z:-4.5-Math.round((i*7/count+rnd())*100)/100,speed:.9+danger}))
  return {crates,zombies}
}
const busy=(r:Run)=>r.phase==='jarah'&&!!r.scav
export function openCrate(run:Run,i:number):Run{
  if(!busy(run)||run.scav!.opened?.includes(i))return run
  const crate=makeRoom(run).crates[i];if(!crate)return run
  const r=clone(run),s=r.scav!
  for(const [k,v] of Object.entries(crate.loot))s.bag[k as Res]+=v
  s.opened=[...(s.opened??[]),i];return r
}
export function caught(run:Run):Run{
  if(!busy(run))return run
  const r=clone(run),c=r.crew.find(c=>c.task==='jarah')??r.crew[0]
  c.hp-=35;r.crew=r.crew.filter(c=>c.hp>0);r.scav=null
  if(r.crew.length){r.phase='base'}else{r.phase='selesai';r.result='kalah'}
  return r
}
export function nextRoom(run:Run):Run{
  if(!busy(run))return run
  const r=clone(run),s=r.scav!;s.depth++;s.opened=[];s.eventId=pickEvent(r,s.loc);return r
}
export function goHome(run:Run):Run{
  if(run.phase!=='jarah'||!run.scav)return run
  const r=clone(run)
  for(const [k,v] of Object.entries(r.scav!.bag))r.res[k as Res]+=v
  const free=r.recruits.filter(id=>!r.crew.some(c=>c.id===id))
  if(r.scav!.depth>0&&r.crew.length<4&&free.length&&roll(r)<.35)r.offer=free[Math.floor(roll(r)*free.length)]
  r.scav=null;r.phase='base';return r
}
