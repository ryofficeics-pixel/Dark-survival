import {Application,Container,Graphics,Text} from 'pixi.js'
import type {Run} from '../core/types'
import {LOCATIONS,MODULES,SURVIVORS,STARTERS} from '../core/content'

let ready:Promise<Application>|null=null,ticket=0
function get(){
  return ready??=(async()=>{const a=new Application();await a.init({width:360,height:380,backgroundAlpha:0,antialias:true,resolution:Math.min(devicePixelRatio,2),autoDensity:true});return a})()
}
async function mount(slot:HTMLElement,w:number,h:number,draw:(root:Container)=>void){
  const mine=++ticket;const a=await get();if(mine!==ticket||!slot.isConnected)return
  a.stage.removeChildren().forEach(c=>c.destroy({children:true}))
  a.renderer.resize(w,h);a.canvas.style.width='100%';a.canvas.style.height='auto';a.canvas.dataset.testid='scene'
  draw(a.stage);slot.replaceChildren(a.canvas)
}
const label=(t:string,x:number,y:number,size=16)=>{const n=new Text({text:t,style:{fontSize:size,fill:0xffffff,fontFamily:'system-ui',stroke:{color:0x000000,width:3}}});n.anchor.set(.5);n.position.set(x,y);return n}
export const crewName=(id:string)=>[...STARTERS,...SURVIVORS].find(s=>s.id===id)?.nama??id

/** Interior RV isometrik 3×6 */
export function showRv(slot:HTMLElement,run:Run,selected:{x:number;y:number}|null,paint:number,onCell:(x:number,y:number)=>void){
  const W=34,H=19,ox=242,oy=60
  const pos=(x:number,y:number)=>[ox+(x-y)*W,oy+(x+y)*H] as const
  return mount(slot,360,260,root=>{
    const wall=new Graphics()
    const [tx,ty]=pos(0,0),[lx,ly]=pos(0,6),[rx,ry]=pos(3,0)
    wall.poly([tx,ty-H,lx-W,ly-H,lx-W,ly-H-48,tx,ty-H-48]).fill({color:0x6b4a33,alpha:.92})
    wall.poly([tx,ty-H,rx+W,ry-H,rx+W,ry-H-48,tx,ty-H-48]).fill({color:0x533825,alpha:.92})
    root.addChild(wall)
    for(let y=0;y<6;y++)for(let x=0;x<3;x++){
      const [cx,cy]=pos(x,y),g=new Graphics(),item=run.grid.find(p=>p.x===x&&p.y===y),sel=selected?.x===x&&selected.y===y
      g.poly([cx,cy-H,cx+W,cy,cx,cy+H,cx-W,cy]).fill(sel?0xe0a83a:paint).stroke({color:0x2a1d15,width:2})
      g.eventMode='static';g.cursor='pointer';g.on('pointertap',()=>onCell(x,y));root.addChild(g)
      if(item){const t=label(MODULES[item.mod].ikon,cx,cy-8,24);t.eventMode='none';root.addChild(t)}
    }
    run.crew.forEach((c,i)=>{const t=label(`${c.task==='jaga'?'🔫':c.task==='jarah'?'🎒':'💤'} ${crewName(c.id)}`,60,170+i*22,14);root.addChild(t)})
  })
}
/** Peta Jakarta bergaya (digambar sendiri, posisi relatif) */
export function showMap(slot:HTMLElement,run:Run,onPick:(i:number)=>void){
  const W=360,H=330
  return mount(slot,W,H,root=>{
    const g=new Graphics()
    g.rect(0,0,W,H).fill(0x1b2740)
    g.poly([0,0,W,0,W,30,300,38,230,20,180,34,120,48,60,40,0,56]).fill(0x0c1730)
    g.moveTo(0,90).bezierCurveTo(90,60,230,50,360,80).stroke({color:0x3f6b4a,width:5})
    g.moveTo(70,60).bezierCurveTo(30,160,90,270,360,290).stroke({color:0x3f6b4a,width:5})
    g.moveTo(300,60).bezierCurveTo(270,150,290,250,300,330).stroke({color:0x3f6b4a,width:5})
    g.moveTo(130,45).bezierCurveTo(150,140,190,210,170,330).stroke({color:0x4a5a7a,width:3})
    root.addChild(g,label('Laut Jawa',70,18,14),label('Jakarta',160,200,22))
    for(const [id,l] of Object.entries(LOCATIONS)){
      const i=run.routes.findIndex(r=>r.loc===id),x=l.x*W,y=l.y*H+6,d=new Graphics()
      d.circle(x,y,i>=0?14:6).fill(i>=0?0xe0a83a:0x5a6580).stroke({color:0xffffff,width:2})
      if(i>=0){d.eventMode='static';d.cursor='pointer';d.on('pointertap',()=>onPick(i))}
      root.addChild(d,label(l.nama,x,y+24,14))
    }
  })
}
