import {newRun,emptyMeta} from '../src/core/run'
import {next} from '../src/core/rng'
import {pickRoute} from '../src/core/route'
import {openCrate,caught,nextRoom,goHome,dangerAt} from '../src/core/scavenge'
import {place,setTask,recruit} from '../src/core/base'
import {endDay,resolveNight} from '../src/core/night'
export function simulate(seed:number){
  let r=newRun(seed,emptyMeta()),st=seed*31
  for(let i=0;i<200&&r.phase!=='selesai';i++){
    if(r.phase==='rute'){const best=r.routes.map((x,j)=>[x.risiko,j]).sort((a,b)=>a[0]-b[0])[0][1];r=pickRoute(r,best)}
    else if(r.phase==='jarah'){const [v,n]=next(st);st=n
      if(v<dangerAt(r.scav!.risiko,r.scav!.depth))r=caught(r)
      else{for(let j=0;j<3;j++)r=openCrate(r,j);r=r.scav!.depth<1?nextRoom(r):goHome(r)}}
    else if(r.phase==='base'){
      if(r.offer)r=recruit(r,r.offer)
      for(let y=0;y<6;y++)r=place(r,y%2?'posJaga':'barikade',0,y)
      r.crew.forEach((c,j)=>{r=setTask(r,c.id,c.hp<50?'istirahat':j%2?'jaga':'jarah')})
      r=endDay(r)}
    else r=resolveNight(r).run
  }
  return r
}
