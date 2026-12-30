import type {Run} from './types'
import {clone,makeRoutes} from './run'
export function endDay(run:Run):Run{
  if(run.phase!=='base')return run
  return {...clone(run),phase:'malam',offer:null}
}
export const runPoints=(r:Run)=>r.day*10+(r.result==='menang'?50:0)
export function resolveNight(run:Run):{run:Run;log:string[]}{
  if(run.phase!=='malam')return {run,log:[]}
  const r=clone(run),log:string[]=[]
  const count=(m:string)=>r.grid.filter(g=>g.mod===m).length
  const has=(s:string)=>r.crew.some(c=>c.sifat===s)
  let def=6*count('barikade')+4*r.grid.filter(g=>g.mod==='posJaga'&&(g.y===0||g.y===5)).length
  for(const c of r.crew){
    if(c.task==='jaga'&&r.res.amunisi>0){r.res.amunisi--;def+=8+(c.sifat==='penembak'?3:0)}
    if(c.task==='istirahat')def+=2
  }
  const atk=10+6*r.day+(r.res.bbm===0?8:0)+(r.day===7?10:0)
  const dmg=Math.max(0,atk-def);r.rvHp-=dmg
  log.push(`Gerombolan menyerang (kekuatan ${atk}). Pertahanan ${def}.`,dmg?`RV rusak ${dmg}.`:'RV aman.')
  r.res.makanan+=count('kebun')*(has('petani')?2:1);r.res.bbm+=count('panel')
  let hemat=(count('kompor')?1:0)+(has('koki')?1:0),lapar=0
  for(const c of r.crew){
    if(hemat>0){hemat--;c.lapar=0}else if(r.res.makanan>0){r.res.makanan--;c.lapar=0}else{c.lapar++;c.hp-=15;lapar++}
    if(c.task==='istirahat'&&!c.lapar)c.hp=Math.min(100,c.hp+(count('ranjang')?20:8))
  }
  if(lapar)log.push(`${lapar} orang kelaparan.`)
  if(count('medis')&&r.res.obat>0){const c=[...r.crew].sort((a,b)=>a.hp-b.hp)[0]
    if(c&&c.hp<100){r.res.obat--;c.hp=Math.min(100,c.hp+30+(has('perawat')?15:0))}}
  if(has('montir'))r.rvHp=Math.min(100,r.rvHp+5)
  const before=r.crew.length;r.crew=r.crew.filter(c=>c.hp>0)
  if(r.crew.length<before)log.push(`${before-r.crew.length} penyintas gugur.`)
  if(r.rvHp<=0||!r.crew.length){r.phase='selesai';r.result='kalah'}
  else if(r.day>=7){r.phase='selesai';r.result='menang'}
  else{r.day++;r.phase='rute';r.routes=makeRoutes(r)}
  return {run:r,log}
}
