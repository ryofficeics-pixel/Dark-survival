/** Jarah: set diorama 3D dengan karakter kertas 2D */
import * as THREE from 'three'
import type {Run} from '../core/types'
import {makeRoom} from '../core/scavenge'
import {bricks,canvas,cobble,crateFace,faceKey,person,textCard,zombiePaper} from './paper'
import {face,type Face} from './mood'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {goldenHour,Particles,plants,postprocess} from './fx'
import {slowDevice} from './quality'

export interface StreetEvents { crate:(i:number)=>void; caught:()=>void; gate:()=>void }
const ICON={makanan:'🍚',bbm:'⛽',obat:'💊',amunisi:'🔫',rongsokan:'🔩'} as const
const tex=(c:HTMLCanvasElement|HTMLImageElement,rx=1,ry=1)=>{const t=new THREE.Texture(c);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.anisotropy=4;if(rx!==1||ry!==1){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)}return t}
/** material PBR; tekstur sekaligus jadi peta tonjolan */
const flat=(color:THREE.ColorRepresentation,map?:THREE.Texture,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,map:map??null,bumpMap:map??null,bumpScale:2.5,roughness,metalness,envMapIntensity:.7})
const box=(w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
/** kartu kertas berdiri, titik nol di kaki */
function card(c:HTMLCanvasElement,h:number){
  const map=tex(c),w=h*c.width/c.height
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(0,h/2,0),new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.4,side:THREE.DoubleSide}))
  m.castShadow=true;m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.4});return m
}
const WALLS:Record<string,[string,string,string,string,string]>={ // dinding kiri, bata, dinding kanan, bata, atap
  kotatua:['#e0a460','#b8703a','#e6c98c','#c29a5c','#9a3f2c'],monas:['#8fbf6a','#5c9a44','#8fbf6a','#5c9a44','#3f7a34'],
  sunter:['#e8b0a0','#c47c70','#a8c8dc','#7aa0bc','#2f7a7a'],halim:['#b9bec8','#8a909c','#d8c8a8','#b0a080','#3f6a9a'],ancol:['#f2cc80','#d09a52','#e89a78','#c46a50','#2f8a8a']}

export class Street{
  private renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  private scene=new THREE.Scene()
  private camera=new THREE.PerspectiveCamera(44,390/500,.1,80)
  private key='';private ev!:StreetEvents;private opened=new Set<number>()
  private hero!:THREE.Group;private party:THREE.Group[]=[];private trail:THREE.Vector3[]=[]
  private zombies:{o:THREE.Group;speed:number;home:number;t:number}[]=[]
  private crates:THREE.Object3D[]=[];private pops:{o:THREE.Mesh;t:number}[]=[]
  private stick={x:0,y:0,id:-1,ox:0,oy:0};private keys=new Set<string>()
  private last=0;private mirror:Reflector|null=null;private wet!:THREE.MeshStandardMaterial;private fx!:ReturnType<typeof postprocess>|null;private particles!:Particles;private env!:THREE.Texture;private dts:number[]=[];private grace=1.2;private done=false;private happy=0
  private crew:{g:THREE.Group;id:string;hp:number;key:string;seed:number}[]=[];private faces=new Map<string,THREE.Texture>()
  readonly el=this.renderer.domElement

  constructor(){
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.setSize(390,500,false)
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.05
    this.env=goldenHour(this.renderer);this.fx=postprocess(this.renderer,this.scene,this.camera)
    this.el.dataset.testid='street'
    this.el.style.cssText='width:100%;height:auto;touch-action:none;display:block'
    this.el.addEventListener('pointerdown',e=>{Object.assign(this.stick,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0});this.el.setPointerCapture(e.pointerId)})
    this.el.addEventListener('pointermove',e=>{if(e.pointerId!==this.stick.id)return
      const dx=(e.clientX-this.stick.ox)/45,dy=(e.clientY-this.stick.oy)/45,l=Math.max(1,Math.hypot(dx,dy));this.stick.x=dx/l;this.stick.y=dy/l})
    const up=(e:PointerEvent)=>{if(e.pointerId===this.stick.id)Object.assign(this.stick,{id:-1,x:0,y:0})}
    this.el.addEventListener('pointerup',up);this.el.addEventListener('pointercancel',up)
    addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&this.el.isConnected){this.keys.add(e.key);e.preventDefault()}})
    addEventListener('keyup',e=>this.keys.delete(e.key))
    this.renderer.setAnimationLoop(ms=>this.tick(ms))
  }
  show(run:Run,bg:string,ev:StreetEvents){
    this.ev=ev;const s=run.scav!,key=[run.seed,run.day,s.depth,s.loc].join()
    this.opened=new Set(s.opened??[])
    if(key!==this.key){this.key=key;this.build(run,bg)}
    else if(this.crates.some((c,i)=>c.visible&&this.opened.has(i)))this.happy=1.4
    this.crates.forEach((c,i)=>c.visible=!this.opened.has(i))
  }
  private actor(c:HTMLCanvasElement,h:number){
    const g=new THREE.Group(),shadow=new THREE.Mesh(new THREE.CircleGeometry(h*.24,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2a140a,transparent:true,opacity:.3}))
    shadow.position.y=.02;g.add(shadow,card(c,h));this.scene.add(g);return g
  }
  private build(run:Run,bg:string){
    const s=run.scav!,room=makeRoom(run),sc=this.scene
    sc.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry){m.geometry.dispose();for(const x of [m.material].flat()){(x as THREE.MeshBasicMaterial).map?.dispose();x.dispose()}}})
    sc.clear();this.faces.clear();this.happy=0;this.party=[];this.zombies=[];this.crates=[];this.pops=[];this.trail=[];this.grace=1.2;this.done=false
    Object.assign(this.stick,{id:-1,x:0,y:0});this.keys.clear()
    sc.background=new THREE.Color(s.loc==='halim'?'#6a5a78':'#4a5478')
    sc.environment=this.env;sc.fog=new THREE.Fog('#56587a',9,30)
    this.particles=new Particles();sc.add(this.particles.object,plants(run.seed+run.day))
    sc.add(new THREE.HemisphereLight('#a8bcf0','#5a3a40',1.15))
    const sun=new THREE.DirectionalLight('#ffc08a',1.3);sun.position.set(6,6,-4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=4;sun.shadow.bias=-.001
    Object.assign(sun.shadow.camera,{left:-8,right:8,top:12,bottom:-14,far:40});sc.add(sun)
    // jalan basah: cermin di bawah batu yang agak tembus
    const wet=flat('#6c6a80',tex(cobble(),5,9),.18,.2);wet.transparent=!!this.fx;wet.opacity=this.fx?.68:1;this.wet=wet
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(14,24).rotateX(-Math.PI/2),wet);ground.position.z=-6;ground.receiveShadow=true;sc.add(ground)
    this.mirror=null
    if(this.fx){const m=new Reflector(new THREE.PlaneGeometry(14,24),{textureWidth:390,textureHeight:500,color:0x9999aa});m.rotation.x=-Math.PI/2;m.position.set(0,-.01,-6);sc.add(m);this.mirror=m}
    const [wl,bl,wr,br,roof]=WALLS[s.loc],green=flat('#1f5c4a',undefined,.35,.6),curb=flat('#f2a24a'),trim=flat('#fff6e4'),glass=flat('#bfe8f2',undefined,.08,.5),wood=flat('#8a4a2a'),top=flat(roof),lit=new THREE.MeshStandardMaterial({color:'#ffd9a0',emissive:'#ffab45',emissiveIntensity:1.5,roughness:.2})
    for(const k of [-1,1]){
      const wall=flat('#ffffff',tex(bricks(k<0?wl:wr,k<0?bl:br),1.5,1.2))
      for(let i=0;i<4;i++){const z=1.5-i*4.3,h=3+((i+(k>0?1:0))%2)*.8
        sc.add(box(1.2,h,4,wall,k*4,h/2,z),box(1.5,.22,4.2,top,k*3.9,h+.1,z),box(.1,.14,4,trim,k*3.38,1.75,z))
        for(const dz of [-1,1]){sc.add(box(.08,.85,.75,trim,k*3.37,2.4,z+dz),box(.1,.7,.6,(i*2+dz+k+8)%3?lit:glass,k*3.35,2.4,z+dz))}
        sc.add(box(.1,.8,.95,lit,k*3.37,.85,z-(i%2?.9:-.9)),box(.4,.12,1.2,top,k*3.25,1.4,z-(i%2?.9:-.9)))
        sc.add(box(.1,1.4,.8,wood,k*3.36,.7,z+(i%2?.9:-.9)))}
      for(let z=3;z>-14;z-=.55)sc.add(box(.32,.14,.48,curb,k*2.8,.07,z))
      for(const z of [-1.5,-6.5,-11.5]){sc.add(box(.11,2.3,.11,green,k*3,1.15,z),box(.3,.3,.3,new THREE.MeshBasicMaterial({color:'#fff0c8'}),k*3,2.45,z),box(.42,.1,.42,green,k*3,2.66,z))}
      for(const z of [-4,-9]){const l=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),new THREE.MeshBasicMaterial({color:'#ff8a3a'}));l.scale.y=1.15;l.position.set(k*3.05,2.15,z);sc.add(l)}
    }
    const img=new Image();img.onload=()=>{if(!sc.children.includes(back))return;back.material.map=tex(canvas(780,600,g=>g.drawImage(img,0,0,780,600)));back.material.color.set('#8c8cb4');back.material.needsUpdate=true};
    const back=new THREE.Mesh(new THREE.PlaneGeometry(10.4,8),new THREE.MeshBasicMaterial({color:'#4a5478',fog:false}));back.position.set(0,3.6,-15.2);sc.add(back);img.src=bg
    // gerbang ke ruang berikutnya
    for(const k of [-1,1])sc.add(box(1.7,2.6,.4,green,k*2.1,1.3,-13))
    sc.add(box(5.9,.5,.5,curb,0,2.85,-13))
    const sign=card(textCard('Lebih dalam ▲','#ffd84a'),.6);sign.position.set(0,3.15,-12.9);sc.add(sign)
    const face=tex(crateFace())
    room.crates.forEach((c,i)=>{const o=box(.75,.75,.75,flat('#ffffff',face),c.x,.38,c.z);o.rotation.y=(i-1)*.25;sc.add(o);this.crates.push(o)})
    const zc=zombiePaper()
    this.zombies=room.zombies.map((z,i)=>{const o=this.actor(zc,1.5);o.position.set(z.x,0,z.z);return {o,speed:z.speed,home:z.z,t:i*1.7}})
    const lead=run.crew.find(c=>c.task==='jarah')??run.crew[0]
    this.hero=this.actor(person(lead.id),1.9)
    this.party=run.crew.filter(c=>c!==lead).map((c,i)=>{const o=this.actor(person(c.id),1.7);o.position.set(i%2?1.1:-1.1,0,1+i*.3);return o})
    this.crew=[lead,...run.crew.filter(c=>c!==lead)].map((c,i)=>({g:i?this.party[i-1]:this.hero,id:c.id,hp:c.hp,key:'',seed:i*1.3}))
  }
  /** ganti gambar wajah di kartu */
  private express(a:Street['crew'][number],f:Face){
    const k=faceKey(a.id,f);if(k===a.key)return;a.key=k
    let t=this.faces.get(k);if(!t)this.faces.set(k,t=tex(person(a.id,f)))
    const m=a.g.children[1] as THREE.Mesh;(m.material as THREE.MeshBasicMaterial).map=t
  }
  private tick(ms:number){
    const raw=(ms-this.last)/1000,dt=Math.min(.1,raw);this.last=ms
    if(!this.el.isConnected||!this.hero)return
    const k=(a:string)=>this.keys.has(a)?1:0
    let x=this.stick.x+k('ArrowRight')-k('ArrowLeft'),z=this.stick.y+k('ArrowDown')-k('ArrowUp')
    const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
    const h=this.hero.position,t=ms/1000,moving=l>.1&&!this.done
    if(moving){h.x=Math.max(-2.5,Math.min(2.5,h.x+x*3.2*dt));h.z=Math.max(-13,Math.min(1.5,h.z+z*3.2*dt))}
    this.walk(this.hero,moving,t,x)
    this.trail.unshift(h.clone());this.trail.length=Math.min(this.trail.length,80)
    this.party.forEach((p,i)=>{const to=this.trail[Math.min(this.trail.length-1,(i+1)*18)];const d=to.x-p.position.x
      if(p.position.distanceTo(to)>1.15){p.position.lerp(to,Math.min(1,dt*5));this.walk(p,true,t+i,d)}else this.walk(p,false,t+i,d)})
    this.grace-=dt;this.happy-=dt
    const danger=this.zombies.some(z=>z.o.position.distanceTo(h)<2.8)
    for(const a of this.crew)this.express(a,face({hp:a.hp,danger,happy:this.happy>0,scene:'jalan',t:t+a.seed}))
    for(const zb of this.zombies){const p=zb.o.position,d=p.distanceTo(h);zb.t+=dt
      let vx=Math.sin(zb.t*.8),vz=(zb.home-p.z)*.5
      if(d<2.6&&this.grace<=0){vx=(h.x-p.x)/(d||1);vz=(h.z-p.z)/(d||1)}
      if(!this.done){p.x=Math.max(-2.5,Math.min(2.5,p.x+vx*zb.speed*dt));p.z+=vz*zb.speed*dt}
      this.walk(zb.o,true,zb.t*.6,vx)
      if(d<.55&&this.grace<=0&&!this.done){this.ev.caught()}}
    this.crates.forEach((c,i)=>{if(c.visible&&Math.hypot(c.position.x-h.x,c.position.z-h.z)<.8){this.ev.crate(i)
      if(this.opened.has(i))this.pop(c.position,i)}})
    if(h.z<=-12.6&&Math.abs(h.x)<1.3&&!this.done)this.ev.gate()
    for(const p of this.pops){p.t+=dt;p.o.position.y+=dt*.9;(p.o.material as THREE.Material).opacity=Math.max(0,1.8-p.t)}
    this.pops=this.pops.filter(p=>p.t<1.8||(this.scene.remove(p.o),false))
    this.camera.position.set(h.x*.35,3.1,h.z+6.2);this.camera.lookAt(h.x*.35,1.35,h.z-2.6)
    this.particles.update(dt,h,moving)
    if(this.fx){this.fx.render(moving);this.dts.push(raw);if(this.dts.length>30)this.dts.shift()
      // perangkat lambat: matikan pascaproses, kontrol tetap lancar
      if(slowDevice(this.dts)){this.fx=null
        if(this.mirror){this.scene.remove(this.mirror);this.mirror.dispose();this.mirror=null}
        this.wet.transparent=false;this.wet.opacity=1;this.wet.needsUpdate=true}}
    else this.renderer.render(this.scene,this.camera)
  }
  private loot:string[]=[]
  setLoot(labels:string[]){this.loot=labels}
  private pop(at:THREE.Vector3,i:number){
    const o=card(textCard(this.loot[i]??'+'),.5);o.position.set(at.x,1,at.z);this.scene.add(o);this.pops.push({o,t:0})
  }
  /** lompat-lompat kecil + balik kertas saat ganti arah */
  private walk(g:THREE.Group,moving:boolean,t:number,dirX:number){
    const c=g.children[1];c.position.y=moving?Math.abs(Math.sin(t*9))*.14:0
    c.rotation.z=moving?Math.sin(t*9)*.07:0;c.scale.y=1+(moving?0:Math.sin(t*3)*.02)
    const face=Math.abs(dirX)>.15?Math.sign(dirX):c.userData.face??1;c.userData.face=face;c.scale.x+=(face-c.scale.x)*.25
  }
}
export const lootLabel=(b:Record<string,number>)=>Object.entries(b).filter(([,v])=>v).map(([k,v])=>`+${v}${ICON[k as keyof typeof ICON]}`).join(' ')||'kosong'
