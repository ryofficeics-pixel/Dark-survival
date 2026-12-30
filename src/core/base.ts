import type {Cell,ModId,Run,Task} from './types'
import {MODULES,SURVIVORS} from './content'
import {clone} from './run'
const inGrid=(x:number,y:number)=>x>=0&&x<3&&y>=0&&y<6
const at=(r:Run,x:number,y:number)=>r.grid.findIndex(g=>g.x===x&&g.y===y)
export function place(run:Run,mod:ModId,x:number,y:number):Run{
  const cost=MODULES[mod].biaya
  if(run.phase!=='base'||!run.mods.includes(mod)||!inGrid(x,y)||at(run,x,y)>=0||run.res.rongsokan<cost)return run
  const r=clone(run);r.res.rongsokan-=cost;r.grid.push({mod,x,y});return r
}
export function move(run:Run,from:Cell,to:Cell):Run{
  const i=at(run,from.x,from.y)
  if(run.phase!=='base'||i<0||!inGrid(to.x,to.y)||at(run,to.x,to.y)>=0)return run
  const r=clone(run);Object.assign(r.grid[i],{x:to.x,y:to.y});return r
}
export function setTask(run:Run,crewId:string,task:Task):Run{
  if(run.phase!=='base')return run
  const r=clone(run),c=r.crew.find(c=>c.id===crewId);if(!c)return run
  c.task=task;return r
}
export function recruit(run:Run,id:string):Run{
  const s=SURVIVORS.find(s=>s.id===id)
  if(run.phase!=='base'||run.offer!==id||!s||run.crew.length>=4)return run
  const r=clone(run);r.crew.push({id,sifat:s.sifat,hp:100,lapar:0,task:'istirahat'});r.offer=null;return r
}
