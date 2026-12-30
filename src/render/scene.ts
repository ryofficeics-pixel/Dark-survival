import 'pixi.js/unsafe-eval'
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

const LOOK:Record<string,[number,number,number]>={ // baju, rambut, gaya
  raka:[0xd2661f,0x1d130e,0],maya:[0x3f7d6a,0x2a1712,1],sari:[0xdfe6ee,0x3a2016,1],dewi:[0xc2486a,0x140d0a,2],
  agus:[0x4a6fa5,0x241812,0],tono:[0x7a8a3a,0xb9b4ac,3],lina:[0x8a4fb0,0x1a100c,1],bimo:[0xc9a227,0x15100d,0]}
/** Karakter kartun 2D, titik nol di kaki */
export function chibi(id:string,task:string,hp=100){
  const [baju,rambut,gaya]=LOOK[id]??LOOK.raka,c=new Container(),g=new Graphics(),O={color:0x1c100a,width:2}
  g.ellipse(0,0,17,5).fill({color:0x000000,alpha:.35})
  g.roundRect(-9,-14,7,14,3).fill(0x2f3a2c).stroke(O).roundRect(2,-14,7,14,3).fill(0x2f3a2c).stroke(O)
  if(task==='jarah')g.roundRect(-19,-31,12,18,5).fill(0x6b5434).stroke(O)
  g.roundRect(-12,-33,24,22,8).fill(baju).stroke(O)
  if(gaya===1)g.roundRect(-17,-58,34,34,14).fill(rambut).stroke(O)
  g.circle(0,-46,15).fill(0xe8b48c).stroke(O)
  g.moveTo(-15,-48).bezierCurveTo(-18,-68,18,-68,15,-48).bezierCurveTo(8,-54,-4,-53,-15,-48).fill(rambut).stroke(O)
  if(gaya===2)g.circle(0,-65,7).fill(rambut).stroke(O)
  if(gaya===3)g.roundRect(-8,-38,16,6,3).fill(rambut)
  if(task==='istirahat')g.moveTo(-9,-45).lineTo(-3,-45).moveTo(3,-45).lineTo(9,-45).stroke(O)
  else g.circle(-5,-45,2.4).circle(5,-45,2.4).fill(0x1c100a)
  if(hp<50)g.moveTo(-4,-35).quadraticCurveTo(0,-39,4,-35).stroke(O).rect(5,-57,9,4).fill(0xf4efe4)
  else g.moveTo(-4,-38).quadraticCurveTo(0,-34,4,-38).stroke(O)
  if(task==='jaga')g.roundRect(-4,-24,28,5,2).fill(0x333a40).stroke(O).rect(2,-20,5,8).fill(0x333a40)
  const icon=task==='istirahat'?label('z z',16,-64,13):null
  c.addChild(g,label(crewName(id),0,11,13));if(icon)c.addChild(icon);return c
}
function zombie(x:number,y:number,k:number){
  const g=new Graphics(),O={color:0x10160f,width:2}
  g.ellipse(0,0,15,5).fill({color:0x000000,alpha:.4}).roundRect(-8,-14,6,14,2).roundRect(2,-14,6,14,2).fill(0x2b302c)
  g.roundRect(-11,-34,22,22,6).fill(0x4b5a4e).stroke(O).roundRect(-24,-30,18,6,3).fill(0x8fae78).stroke(O)
  g.circle(2,-45,13).fill(0x8fae78).stroke(O).circle(-3,-47,3).fill(0xffe066).circle(7,-46,2).fill(0xffe066).rect(-4,-40,11,3).fill(0x2a1010)
  g.position.set(x,y);g.scale.set(k);return g
}
/** Adegan malam: gerombolan mendekati RV */
export function showNight(slot:HTMLElement,run:Run){
  return mount(slot,360,240,root=>{
    const g=new Graphics()
    g.rect(0,0,360,240).fill(0x131a30).circle(310,38,18).fill(0xf3e3b0).rect(0,170,360,70).fill(0x26262c)
    g.roundRect(16,96,150,86,14).fill(run.rvHp<40?0x8a5a44:0xb9a27c).stroke({color:0x1c100a,width:3})
    g.roundRect(30,112,34,26,4).roundRect(76,112,34,26,4).fill(0xffd27a).roundRect(122,112,30,60,4).fill(0x5d4630)
    g.circle(52,186,15).circle(132,186,15).fill(0x111114)
    root.addChild(g)
    run.crew.filter(c=>c.task==='jaga').forEach((c,i)=>{const s=chibi(c.id,'jaga',c.hp);s.position.set(186+i*26,206+i*6);s.scale.set(.85);root.addChild(s)})
    const n=Math.min(9,2+run.day)
    for(let i=0;i<n;i++)root.addChild(zombie(262+(i%3)*34+(i%2)*8,178+Math.floor(i/3)*26,.8+Math.floor(i/3)*.12))
  })
}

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
    run.crew.forEach((c,i)=>{const s=chibi(c.id,c.task,c.hp);s.position.set(40+(i%2)*62,172+Math.floor(i/2)*62);s.eventMode='none';root.addChild(s)})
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
