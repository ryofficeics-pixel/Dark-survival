import 'pixi.js/unsafe-eval'
import {Application,Container,Graphics,Text} from 'pixi.js'
import type {Run} from '../core/types'
import {LOCATIONS,MODULES,SURVIVORS,STARTERS} from '../core/content'

let ready:Promise<Application>|null=null,ticket=0
function get(){
  return ready??=(async()=>{const a=new Application();await a.init({width:360,height:380,backgroundAlpha:0,antialias:true,resolution:Math.min(devicePixelRatio,2),autoDensity:true});a.ticker.add(()=>{const t=performance.now()/260;const walk=(n:Container,i:number)=>{if(n.label==='bob'){n.scale.set(1-Math.sin(t+i)*.012,1+Math.sin(t+i)*.025);n.rotation=Math.sin(t/2+i)*.03}n.children.forEach((c,j)=>walk(c as Container,i*7+j+1))};walk(a.stage,0)});return a})()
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
  const [baju,rambut,gaya]=LOOK[id]??LOOK.raka,c=new Container(),g=new Graphics(),O={color:0x3a241a,width:2},rim=new Graphics()
  const shadow=new Graphics().ellipse(2,1,19,6).fill({color:0x2a140a,alpha:.35})
  // tepi kertas putih mengikuti siluet
  const W={color:0xfff6e4,width:9,join:'round' as const}
  rim.roundRect(-9,-14,18,14,3).roundRect(-12,-33,24,22,8).circle(0,-46,15).circle(0,-52,14).stroke(W).fill(0xfff6e4)
  if(gaya===1)rim.roundRect(-17,-58,34,34,14).stroke(W).fill(0xfff6e4)
  if(task==='jarah')rim.roundRect(-19,-31,12,18,5).stroke(W)
  if(task==='jaga')rim.roundRect(-4,-24,28,5,2).stroke(W)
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
  const body=new Container();body.label='bob';body.addChild(rim,g);if(icon)body.addChild(icon)
  c.addChild(shadow,body,label(crewName(id),0,13,13));return c
}
function zombie(x:number,y:number,k:number){
  const g=new Graphics(),O={color:0x10160f,width:2}
  g.ellipse(2,1,18,6).fill({color:0x2a140a,alpha:.4})
  g.roundRect(-11,-34,22,22,6).circle(2,-45,13).roundRect(-24,-30,18,6,3).stroke({color:0xfff6e4,width:8,join:'round'})
  g.roundRect(-8,-14,6,14,2).roundRect(2,-14,6,14,2).fill(0x2b302c)
  g.roundRect(-11,-34,22,22,6).fill(0x4b5a4e).stroke(O).roundRect(-24,-30,18,6,3).fill(0x8fae78).stroke(O)
  g.circle(2,-45,13).fill(0x8fae78).stroke(O).circle(-3,-47,3).fill(0xffe066).circle(7,-46,2).fill(0xffe066).rect(-4,-40,11,3).fill(0x2a1010)
  g.position.set(x,y);g.scale.set(k);return g
}
/** Adegan malam: gerombolan mendekati RV */
export function showNight(slot:HTMLElement,run:Run){
  return mount(slot,360,240,root=>{
    const g=new Graphics()
    g.rect(0,0,360,240).fill(0x2c3a6a).circle(310,38,22).fill(0xfff6e4).circle(310,38,17).fill(0xffe39a)
    for(let i=0;i<9;i++){const x=i*42-6,h=40+((i*37)%50),E={color:0x2a1a2a,width:2}
      g.roundRect(x,170-h,38,h,3).stroke({color:0xfff6e4,width:5}).fill(i%2?0x51497a:0x3f5a80).poly([x-4,170-h,x+19,152-h,x+42,170-h]).fill(0x7a4a6a).stroke(E).rect(x+8,180-h,8,10).rect(x+22,180-h,8,10).fill(i%3?0x241f38:0xffd27a)}
    g.rect(0,170,360,70).fill(0x8a7a8a)
    for(let j=0;j<4;j++)for(let i=0;i<11;i++)g.roundRect(i*36+(j%2)*18-12,175+j*16,31,12,4).fill(0xa796a2)
    g.roundRect(16,96,150,86,14).stroke({color:0xfff6e4,width:10})
    g.roundRect(16,96,150,86,14).fill(run.rvHp<40?0x8a5a44:0xb9a27c).stroke({color:0x1c100a,width:3})
    g.roundRect(30,112,34,26,4).roundRect(76,112,34,26,4).fill(0xffd27a).roundRect(122,112,30,60,4).fill(0x5d4630)
    g.circle(52,186,15).circle(132,186,15).fill(0x111114)
    root.addChild(g)
    run.crew.filter(c=>c.task==='jaga').forEach((c,i)=>{const s=chibi(c.id,'jaga',c.hp);s.position.set(186+i*26,206+i*6);s.scale.set(.85);root.addChild(s)})
    const n=Math.min(9,2+run.day)
    for(let i=0;i<n;i++)root.addChild(zombie(262+(i%3)*34+(i%2)*8,178+Math.floor(i/3)*26,.8+Math.floor(i/3)*.12))
  })
}

/** Kru berjalan di atas diorama lokasi (kanvas transparan) */
export function showStreet(slot:HTMLElement,run:Run){
  return mount(slot,390,300,root=>{
    // pijakan kertas agar kru tidak berdiri di air
    const E={color:0x3a241a,width:2},g=new Graphics(),ground=[92,246,298,246,322,284,68,284]
    g.poly(ground).stroke({color:0xfff6e4,width:8,join:'round'}).poly(ground).fill(0xc98a45).stroke(E)
    for(let x=1;x<6;x++)g.moveTo(92+x*34,246).lineTo(68+x*42,284).stroke(E)
    g.poly([68,284,322,284,322,293,68,293]).fill(0x8a5a30).stroke(E);root.addChild(g)
    run.crew.forEach((c,i)=>{const s=chibi(c.id,c.task,c.hp);s.position.set(172+(i%2?1:-1)*Math.ceil(i/2)*52,266+(i%2)*6);s.scale.set(1.1);root.addChild(s)})
  })
}

/** Interior RV isometrik 3×6 */
export function showRv(slot:HTMLElement,run:Run,selected:{x:number;y:number}|null,paint:number,onCell:(x:number,y:number)=>void){
  const W=34,H=19,ox=242,oy=60
  const pos=(x:number,y:number)=>[ox+(x-y)*W,oy+(x+y)*H] as const
  return mount(slot,360,260,root=>{
    const wall=new Graphics(),E={color:0x3a241a,width:2},[tx,ty]=pos(0,0),[lx,ly]=pos(0,6),[rx,ry]=pos(3,0),[bx,by]=pos(3,6)
    wall.rect(0,0,360,260).fill(0x8fd3ea)
    for(const [cx,cy,k] of [[50,34,1],[318,190,.8]])wall.ellipse(cx,cy,28*k,11*k).ellipse(cx+18*k,cy-7*k,18*k,12*k).fill(0xffffff)
    // alas buku
    wall.poly([tx,ty-H-6,rx+W+14,ry,bx,by+14,lx-W-14,ly]).fill(0xfff6e4).stroke(E)
    wall.poly([lx-W-14,ly,bx,by+14,bx,by+24,lx-W-14,ly+10]).fill(0xc9a36a).stroke(E)
    wall.poly([rx+W+14,ry,bx,by+14,bx,by+24,rx+W+14,ry+10]).fill(0xb08a52).stroke(E)
    const side=(ax:number,ay:number,cx:number,cy:number,col:number,brick:number)=>{
      wall.poly([ax,ay,cx,cy,cx,cy-62,ax,ay-62]).fill(col).stroke({color:0xfff6e4,width:8,join:'round'}).poly([ax,ay,cx,cy,cx,cy-62,ax,ay-62]).fill(col).stroke(E)
      for(let j=0;j<5;j++)for(let i=0;i<7;i++){const u=(i+(j%2)*.5)/7.6+.02,v=u+.1,dy=-8-j*11
        wall.poly([ax+(cx-ax)*u,ay+(cy-ay)*u+dy,ax+(cx-ax)*v,ay+(cy-ay)*v+dy,ax+(cx-ax)*v,ay+(cy-ay)*v+dy-7,ax+(cx-ax)*u,ay+(cy-ay)*u+dy-7]).fill({color:brick,alpha:.7})}
      for(const u of [.22,.62]){const v=u+.17,p=(q:number,d:number)=>[ax+(cx-ax)*q,ay+(cy-ay)*q+d];wall.poly([...p(u,-22),...p(v,-22),...p(v,-48),...p(u,-48)]).fill(0xbfe8f2).stroke(E)}
    }
    side(tx,ty-H,lx-W,ly-H,0xe8a35a,0xc47a3a);side(tx,ty-H,rx+W,ry-H,0xd8845a,0xb0603a)
    root.addChild(wall)
    for(let y=0;y<6;y++)for(let x=0;x<3;x++){
      const [cx,cy]=pos(x,y),g=new Graphics(),item=run.grid.find(p=>p.x===x&&p.y===y),sel=selected?.x===x&&selected.y===y
      g.poly([cx,cy-H,cx+W,cy,cx,cy+H,cx-W,cy]).fill(sel?0xe0a83a:paint).stroke({color:0x2a1d15,width:2})
      g.eventMode='static';g.cursor='pointer';g.on('pointertap',()=>onCell(x,y));root.addChild(g)
      if(item){const k=new Graphics();k.ellipse(cx+3,cy+6,18,6).fill({color:0x2a140a,alpha:.35}).roundRect(cx-17,cy-30,34,34,7).fill(0xfff6e4).stroke({color:0x3a241a,width:2})
        const t=label(MODULES[item.mod].ikon,cx,cy-13,22);k.eventMode=t.eventMode='none';root.addChild(k,t)}
    }
    run.crew.forEach((c,i)=>{const s=chibi(c.id,c.task,c.hp);s.position.set(40+(i%2)*62,172+Math.floor(i/2)*62);s.eventMode='none';root.addChild(s)})
  })
}
/** Peta Jakarta bergaya (digambar sendiri, posisi relatif) */
export function showMap(slot:HTMLElement,run:Run,onPick:(i:number)=>void){
  const W=360,H=330
  return mount(slot,W,H,root=>{
    const g=new Graphics(),E={color:0x3a241a,width:2},rim={color:0xfff6e4,width:9,join:'round' as const}
    g.rect(0,0,W,H).fill(0x2f9ab8)
    for(let j=0;j<4;j++)for(let i=0;i<9;i++)g.moveTo(i*44+(j%2)*20,10+j*14).quadraticCurveTo(i*44+(j%2)*20+9,3+j*14,i*44+(j%2)*20+18,10+j*14)
    g.stroke({color:0xbfeaf0,width:2})
    const land=[0,62,70,44,130,54,190,36,250,24,300,44,360,34,360,330,0,330]
    g.poly(land.map((v,i)=>i%2?v+7:v+3)).fill({color:0x2a140a,alpha:.35}).poly(land).stroke(rim).poly(land).fill(0x9fd07a).stroke(E)
    for(let i=0;i<46;i++){const x=(i*83)%340+10,y=70+(i*47)%240,c=[0xe8a35a,0xc4593a,0xf0d08a,0x9ac0d8][i%4];g.rect(x,y,13,10).fill(c).stroke(E).poly([x-2,y,x+6.5,y-7,x+15,y]).fill(0x7a3a2a)}
    for(const [sx,sy,c1x,c1y,c2x,c2y,x,y] of [[0,96,90,66,230,56,360,86],[70,60,30,160,90,270,360,290],[300,48,270,150,290,250,300,330],[130,52,150,140,190,210,170,330]]){
      g.moveTo(sx,sy).bezierCurveTo(c1x,c1y,c2x,c2y,x,y).stroke({color:0x3a241a,width:12}).moveTo(sx,sy).bezierCurveTo(c1x,c1y,c2x,c2y,x,y).stroke({color:0xf4e6c4,width:8})}
    root.addChild(g,label('Laut Jawa',70,18,14),label('Jakarta',160,200,22))
    for(const [id,l] of Object.entries(LOCATIONS)){
      const i=run.routes.findIndex(r=>r.loc===id),x=l.x*W,y=l.y*H+6,d=new Graphics()
      d.circle(x+3,y+4,i>=0?16:8).fill({color:0x2a140a,alpha:.4}).circle(x,y,i>=0?16:8).fill(i>=0?0xf08a3a:0xc9c0b0).stroke({color:0xfff6e4,width:4}).circle(x,y,i>=0?18:10).stroke({color:0x3a241a,width:2})
      if(i>=0){d.eventMode='static';d.cursor='pointer';d.on('pointertap',()=>onPick(i))}
      root.addChild(d,label(l.nama,x,y+24,14))
    }
  })
}
