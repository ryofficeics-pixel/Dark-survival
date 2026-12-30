import 'pixi.js/unsafe-eval'
import {Application,Container,Graphics,Sprite,Text,Texture} from 'pixi.js'
import {face,type Face} from './mood'
import {faceKey,person} from './paper'
import type {Run} from '../core/types'
import {LOCATIONS,MODULES,SURVIVORS,STARTERS} from '../core/content'

let ready:Promise<Application>|null=null,ticket=0
function get(){
  return ready??=(async()=>{const a=new Application();await a.init({width:360,height:380,backgroundAlpha:0,antialias:true,resolution:Math.min(devicePixelRatio,2),autoDensity:true});a.ticker.add(()=>{const t=performance.now()/260;const walk=(n:Container,i:number)=>{if(n.label==='bob'){n.scale.set(1-Math.sin(t+i)*.012,1+Math.sin(t+i)*.025);n.rotation=Math.sin(t/2+i)*.03}
  if(n.label==='face'){const x=n as Sprite,a=(x as any).actor as Actor;x.texture=frame(a.id,actorFace(a,performance.now()/1000))}n.children.forEach((c,j)=>walk(c as Container,i*7+j+1))};walk(a.stage,0)});return a})()
}
async function mount(slot:HTMLElement,w:number,h:number,draw:(root:Container)=>void){
  const mine=++ticket;const a=await get();if(mine!==ticket||!slot.isConnected)return
  a.stage.removeChildren().forEach(c=>c.destroy({children:true}))
  a.renderer.resize(w,h);a.canvas.style.width='100%';a.canvas.style.height='auto';a.canvas.dataset.testid='scene'
  draw(a.stage);slot.replaceChildren(a.canvas)
}
const label=(t:string,x:number,y:number,size=16)=>{const n=new Text({text:t,style:{fontSize:size,fill:0xffffff,fontFamily:'system-ui',stroke:{color:0x000000,width:3}}});n.anchor.set(.5);n.position.set(x,y);return n}
export const crewName=(id:string)=>[...STARTERS,...SURVIVORS].find(s=>s.id===id)?.nama??id

/** Karakter kertas (sama dengan adegan 3D), titik nol di kaki */
const frames=new Map<string,Texture>()
function frame(id:string,f:Face){const k=faceKey(id,f);let t=frames.get(k);if(!t)frames.set(k,t=Texture.from(person(id,f)));return t}
interface Actor{id:string;hp:number;task:string;danger:boolean;seed:number}
const actorFace=(a:Actor,t:number)=>face({hp:a.hp,danger:a.danger,happy:false,scene:a.task==='istirahat'?'tidur':'jalan',t:t+a.seed})
export function chibi(id:string,task:string,hp=100,danger=false){
  const c=new Container(),body=new Container(),a:Actor={id,task,hp,danger,seed:[...id].reduce((n,x)=>n+x.charCodeAt(0),0)%34/10}
  const sprite=new Sprite(frame(id,actorFace(a,0)));sprite.anchor.set(.5,.97);sprite.scale.set(.32);sprite.label='face';(sprite as any).actor=a
  body.label='bob';body.addChild(sprite)
  if(task==='jaga')body.addChild(new Graphics().roundRect(-4,-24,28,6,2).fill(0x333a40).stroke({color:0x3a241a,width:2}))
  if(task==='istirahat')body.addChild(label('z z',18,-62,13))
  c.addChild(new Graphics().ellipse(2,1,19,6).fill({color:0x2a140a,alpha:.35}),body,label(crewName(id),0,13,13));return c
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
    run.crew.filter(c=>c.task==='jaga').forEach((c,i)=>{const s=chibi(c.id,'jaga',c.hp,true);s.position.set(186+i*26,206+i*6);s.scale.set(.85);root.addChild(s)})
    const n=Math.min(9,2+run.day)
    for(let i=0;i<n;i++)root.addChild(zombie(262+(i%3)*34+(i%2)*8,178+Math.floor(i/3)*26,.8+Math.floor(i/3)*.12))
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
