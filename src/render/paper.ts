import type {Face} from './mood'
/** Potongan kertas 2D (kanvas) untuk karakter dan tekstur */
export function canvas(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);return c
}
const INK='#3a241a'
/** tepi putih mengikuti siluet, lalu gambar asli */
function sticker(src:HTMLCanvasElement,rim='#fff6e4',r=7){
  return canvas(src.width,src.height,g=>{
    const white=canvas(src.width,src.height,w=>{w.drawImage(src,0,0);w.globalCompositeOperation='source-in';w.fillStyle=rim;w.fillRect(0,0,src.width,src.height)})
    for(let a=0;a<16;a++)g.drawImage(white,Math.cos(a*Math.PI/8)*r,Math.sin(a*Math.PI/8)*r)
    g.drawImage(src,0,0)})
}
function shape(g:CanvasRenderingContext2D,fill:string,path:()=>void){g.beginPath();path();g.fillStyle=fill;g.fill();g.lineWidth=4;g.strokeStyle=INK;g.stroke()}
const box=(g:CanvasRenderingContext2D,f:string,x:number,y:number,w:number,h:number,r=10)=>shape(g,f,()=>g.roundRect(x,y,w,h,r))
const dot=(g:CanvasRenderingContext2D,f:string,x:number,y:number,rx:number,ry=rx)=>shape(g,f,()=>g.ellipse(x,y,rx,ry,0,0,Math.PI*2))
const LOOK:Record<string,[string,string,number]>={ // baju, rambut, gaya
  raka:['#e8702a','#2a1a14',0],maya:['#3f8a72','#3a2016',1],sari:['#e6eef6','#4a2a1a',1],dewi:['#d0527a','#1c100c',2],
  agus:['#4a7ac0','#2a1a14',0],tono:['#86983a','#c4beb4',3],lina:['#9a58c4','#22140e',1],bimo:['#d8b22c','#1c120e',0]}
function draw(id:string,f:Face){
  const [shirt,hair,style]=LOOK[id]??LOOK.raka
  return sticker(canvas(160,260,g=>{g.lineJoin='round'
    const skin='#e9b183',pants=style===1?'#3b4a6b':'#2b3150'
    // kaki panjang + sepatu
    box(g,pants,57,172,21,70,7);box(g,pants,82,172,21,70,7);box(g,'#7a4526',48,236,33,15,7);box(g,'#7a4526',79,236,33,15,7)
    // lengan bergulung
    for(const x of [33,111]){box(g,skin,x+2,134,12,44,6);box(g,shirt,x,104,16,36,7);box(g,'#f4f1e8',x-1,134,18,10,3)}
    // badan, kerah, kancing, sabuk
    shape(g,shirt,()=>{g.moveTo(52,104);g.lineTo(108,104);g.lineTo(104,170);g.lineTo(56,170);g.closePath()})
    shape(g,'#f4f1e8',()=>{g.moveTo(64,101);g.lineTo(80,128);g.lineTo(96,101);g.closePath()})
    g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(80,128);g.lineTo(80,166);g.stroke();g.fillStyle='#ffd87a';for(const y of [136,150])g.fillRect(83,y,4,4)
    box(g,'#3a2418',55,166,50,11,3);box(g,'#ffd87a',74,165,12,13,2)
    if(id==='raka'){g.strokeStyle='#5a3418';g.lineWidth=7;g.beginPath();g.moveTo(58,106);g.lineTo(34,178);g.stroke();box(g,'#8a5a30',16,178,34,32,7);box(g,'#a8743e',16,178,34,12,5)}
    g.save();g.translate(80,62);g.scale(.84,.84);g.translate(-80,-76)
    if(style===1)box(g,hair,30,36,100,96,40)
    dot(g,skin,80,76,44,42)
    shape(g,hair,()=>{g.moveTo(36,72);g.bezierCurveTo(26,10,104,4,128,30);g.lineTo(118,34);g.bezierCurveTo(130,48,126,62,124,72);g.bezierCurveTo(108,46,70,54,36,72)})
    if(style===2)dot(g,hair,80,18,18)
    const line=()=>{g.lineWidth=4;g.strokeStyle=INK;g.stroke()}
    for(const x of [66,98]){
      if(f.blink||f.mood==='tidur'){g.beginPath();g.moveTo(x-8,80);g.quadraticCurveTo(x,87,x+8,80);line()}
      else if(f.mood==='senang'){g.beginPath();g.moveTo(x-8,84);g.quadraticCurveTo(x,70,x+8,84);line()}
      else if(f.mood==='serius'){dot(g,'#fff',x,83,10,7);g.fillStyle=INK;g.beginPath();g.ellipse(x,83,4.5,6,0,0,7);g.fill()
        g.beginPath();g.moveTo(x-11,76);g.lineTo(x+11,76);line()}
      else{const big=f.mood==='takut';dot(g,'#fff',x,80,big?12:9,big?15:12);g.fillStyle=INK;g.beginPath();g.ellipse(x+(big?0:2),82,big?3:4.5,big?4:7,0,0,7);g.fill()}
    }
    // alis
    if(f.mood==='serius'){g.lineWidth=7;g.strokeStyle=INK;g.beginPath();g.moveTo(50,62);g.lineTo(77,73);g.moveTo(114,62);g.lineTo(87,73);g.stroke()}
    if(f.mood==='takut'||f.mood==='sakit'){g.beginPath();g.moveTo(54,66);g.lineTo(76,58);line();g.beginPath();g.moveTo(110,66);g.lineTo(88,58);line()}
    g.fillStyle='#e8907a';for(const x of [52,112]){g.beginPath();g.ellipse(x,96,7,4,0,0,7);g.fill()}
    if(style===3)box(g,hair,62,98,38,10,5)
    if(f.mood==='takut')dot(g,'#5a1c1c',82,104,f.open?9:6,f.open?11:7)
    else if(f.mood==='serius'){const h=f.open?14:10;g.fillStyle='#fff';g.fillRect(68,96,28,h);g.lineWidth=4;g.strokeStyle=INK;g.strokeRect(68,96,28,h)
      g.lineWidth=2;g.beginPath();g.moveTo(68,96+h/2);g.lineTo(96,96+h/2);for(const x of [75,82,89]){g.moveTo(x,96);g.lineTo(x,96+h)}g.stroke()}
    else if(f.mood==='senang'){g.beginPath();g.moveTo(68,98);g.quadraticCurveTo(82,f.open?124:114,96,98);g.closePath();g.fillStyle='#7a2a24';g.fill();line()}
    else if(f.mood==='sakit'){g.beginPath();g.moveTo(72,108);g.quadraticCurveTo(82,97,92,108);line();g.fillStyle='#fff6e4';g.fillRect(96,48,26,11);g.strokeRect(96,48,26,11);dot(g,'#8fd0f0',44,92,5,8)}
    else if(f.mood==='tidur')dot(g,'#5a1c1c',82,103,4,5)
    else{g.beginPath();g.arc(82,98,9,.15*Math.PI,.85*Math.PI);line()}
    g.restore()
  }),'#ffcf6a',4)
}
const cache=new Map<string,HTMLCanvasElement>()
export const calm:Face={mood:'biasa',blink:false,open:false}
export const faceKey=(id:string,f:Face)=>`${id}-${f.mood}-${+f.blink}${+f.open}`
export function person(id:string,f:Face=calm){
  const k=faceKey(id,f);let c=cache.get(k);if(!c)cache.set(k,c=draw(id,f));return c
}
export function zombiePaper(){
  return sticker(canvas(160,220,g=>{g.lineJoin='round'
    box(g,'#4a4a56',56,166,20,42,6);box(g,'#4a4a56',86,166,20,42,6);box(g,'#7a6a94',48,108,64,66,18)
    box(g,'#a9cc88',10,122,50,18,9);box(g,'#a9cc88',100,128,48,18,9);dot(g,'#a9cc88',80,70,44,40)
    dot(g,'#fff3a0',62,68,13);dot(g,'#fff3a0',100,72,8);g.fillStyle=INK;for(const [x,y] of [[64,70],[100,72]]){g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}
    box(g,'#4a1c1c',62,90,38,14,5);g.fillStyle='#fff';for(let i=0;i<4;i++)g.fillRect(66+i*9,91,5,5)
    g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(84,30);g.lineTo(78,48);g.lineTo(90,56);g.stroke()}))
}
export function bricks(base:string,brick:string){
  return canvas(256,256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);g.fillStyle=brick
    for(let j=0;j<10;j++)for(let i=-1;i<5;i++){g.globalAlpha=.45+((i*7+j*3+9)%5)*.12;g.beginPath();g.roundRect(i*56+(j%2)*28+3,j*26+3,50,20,4);g.fill()}})
}
export function cobble(){
  return canvas(256,256,g=>{g.fillStyle='#8a7c74';g.fillRect(0,0,256,256)
    let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=i*52+(j%2)*24-10,y=j*52,p=()=>r()*9
      g.fillStyle=['#e4ddce','#d3cbbb','#c4ccc4'][Math.floor(r()*3)];g.beginPath()
      for(const [dx,dy] of [[4,4],[26,2],[46,6],[48,26],[44,46],[24,48],[5,44],[3,24]])g.lineTo(x+dx+p()-4,y+dy+p()-4)
      g.closePath();g.fill()}})
}
export function crateFace(){
  return canvas(128,128,g=>{g.fillStyle='#c98a45';g.fillRect(0,0,128,128);g.fillStyle='#a86c30';g.fillRect(14,14,100,100)
    g.strokeStyle='#e0a860';g.lineWidth=14;g.beginPath();g.moveTo(16,16);g.lineTo(112,112);g.stroke()
    g.strokeStyle=INK;g.lineWidth=6;g.strokeRect(3,3,122,122);g.strokeRect(16,16,96,96)
    g.fillStyle='#ffd84a';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?11:25;g.lineTo(64+Math.cos(a)*rr,64+Math.sin(a)*rr)}g.closePath();g.fill();g.lineWidth=4;g.stroke()})
}
export function textCard(text:string,color='#fff6e4',w=256){
  return canvas(w,72,g=>{g.fillStyle=color;g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.roundRect(4,4,w-8,64,20);g.fill();g.stroke()
    g.fillStyle=INK;g.font='bold 32px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,37,w-24)})
}
