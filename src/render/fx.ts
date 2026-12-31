/** Lapisan sinematik: langit golden hour, pohon instanced, sinar, partikel, grading */
import * as THREE from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {AfterimagePass} from 'three/addons/postprocessing/AfterimagePass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {canvas} from './paper'

const tex=(c:HTMLCanvasElement)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function skyCanvas(){
  return canvas(512,256,g=>{const l=g.createLinearGradient(0,0,0,256)
    for(const [s,c] of [[0,'#5b8fd0'],[.34,'#a9cbe6'],[.47,'#ffd9a0'],[.52,'#f2a860'],[.6,'#7a5a52'],[1,'#3a2c30']] as const)l.addColorStop(s,c)
    g.fillStyle=l;g.fillRect(0,0,512,256)
    const sun=g.createRadialGradient(384,108,2,384,108,60);sun.addColorStop(0,'#fff');sun.addColorStop(.25,'#ffe2a0');sun.addColorStop(1,'rgba(255,190,100,0)');g.fillStyle=sun;g.fillRect(320,44,130,130)})
}
/** pantulan lingkungan (pengganti HDRI) */
export function goldenHour(r:THREE.WebGLRenderer){
  const t=tex(skyCanvas());t.mapping=THREE.EquirectangularReflectionMapping
  const p=new THREE.PMREMGenerator(r),env=p.fromEquirectangular(t).texture;p.dispose();t.dispose();return env
}
/** pohon di balik dinding + rumput di trotoar, ukuran dan warna berbeda */
export function plants(seed:number){
  let s=seed%2147483646+1;const r=()=>(s=(s*16807)%2147483647)/2147483647
  const g=new THREE.Group(),m=new THREE.Object3D(),col=new THREE.Color()
  const inst=(geo:THREE.BufferGeometry,n:number,place:(i:number)=>number)=>{
    const o=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.95,flatShading:true}),n)
    for(let i=0;i<n;i++){const hue=place(i);m.updateMatrix();o.setMatrixAt(i,m.matrix);o.setColorAt(i,col.setHSL(hue,.45,.24+r()*.2))}
    o.castShadow=true;g.add(o)}
  inst(new THREE.IcosahedronGeometry(1,0),160,i=>{const k=i%2?1:-1,size=.45+r()*.8
    m.position.set(k*(5+r()*3),1.8+r()*2.6,4-r()*19);m.scale.set(size,size*(.8+r()*.6),size);m.rotation.set(r()*3,r()*3,0);return .22+r()*.14})
  inst(new THREE.ConeGeometry(.07,.26,4),420,i=>{const k=i%2?1:-1
    m.position.set(k*(2.95+r()*.4),.1,3-r()*17);m.scale.setScalar(.5+r()*1.1);m.rotation.set((r()-.5)*.5,r()*3,(r()-.5)*.5);return .2+r()*.12})
  return g
}
/** berkas cahaya dari arah matahari */
export function godRays(){
  const map=tex(canvas(64,256,g=>{const l=g.createLinearGradient(0,0,64,0);l.addColorStop(0,'rgba(255,220,150,0)');l.addColorStop(.5,'rgba(255,220,150,1)');l.addColorStop(1,'rgba(255,220,150,0)')
    g.fillStyle=l;g.fillRect(0,0,64,256);const v=g.createLinearGradient(0,0,0,256);v.addColorStop(0,'#000');v.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=v;g.fillRect(0,0,64,256)}))
  const g=new THREE.Group()
  for(let i=0;i<5;i++){const o=new THREE.Mesh(new THREE.PlaneGeometry(.5+(i%3)*.45,9),new THREE.MeshBasicMaterial({map,transparent:true,opacity:.055,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}))
    o.position.set(2.6-i*1.25,3.4,-4-i*2.1);o.rotation.z=-.6;g.add(o)}
  return g
}
/** daun beterbangan dan debu langkah, dihitung di GPU */
export class Particles{
  private time={value:0}
  readonly object=new THREE.Group()
  private dust:{o:THREE.Mesh;t:number}[]=[];private next=0
  constructor(){
    const n=140,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([Math.random()*7-3.5,Math.random()*4,4-Math.random()*18],i*3)
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3))
    const mat=new THREE.ShaderMaterial({uniforms:{time:this.time},transparent:true,depthWrite:false,
      vertexShader:`uniform float time;varying float k;void main(){vec3 p=position;k=fract(sin(p.x*43.1+p.z)*91.7);
        p.y=mod(p.y-time*(.25+k*.3),4.);p.x+=sin(time*(.6+k)+p.z)*.6;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=(30.+k*40.)/-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`varying float k;void main(){vec2 c=gl_PointCoord-.5;if(abs(c.x)*1.8+abs(c.y)>.5)discard;gl_FragColor=vec4(mix(vec3(.9,.45,.1),vec3(1.,.8,.3),k),.9);}`})
    const leaves=new THREE.Points(geo,mat);leaves.frustumCulled=false;this.object.add(leaves)
    const puff=new THREE.CircleGeometry(.11,8)
    for(let i=0;i<14;i++){const o=new THREE.Mesh(puff,new THREE.MeshBasicMaterial({color:'#f0d8b0',transparent:true,opacity:0,depthWrite:false}));this.object.add(o);this.dust.push({o,t:1})}
  }
  update(dt:number,feet:THREE.Vector3,moving:boolean){
    this.time.value+=dt
    for(const d of this.dust){d.t+=dt*1.8;d.o.position.y+=dt*.3;d.o.scale.setScalar(1+d.t*1.6);(d.o.material as THREE.MeshBasicMaterial).opacity=Math.max(0,.55*(1-d.t))}
    this.next-=dt
    if(moving&&this.next<=0){this.next=.09;const d=this.dust.reduce((a,b)=>a.t>b.t?a:b);d.t=0;d.o.position.set(feet.x+(Math.random()-.5)*.3,.1,feet.z+.1);d.o.scale.setScalar(1)}
  }
}
const GRADE={uniforms:{tDiffuse:{value:null}},
  vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.299,.587,.114));
    c=mix(vec3(l),c,1.22);c=clamp((c-.5)*1.12+.48,0.,1.);c+=mix(vec3(-.015,0.,.055),vec3(.035,.012,-.03),smoothstep(.15,.8,l));c*=1.-.42*pow(distance(u,vec2(.5,.52)),2.2);gl_FragColor=vec4(c,1.);}`}
export function postprocess(r:THREE.WebGLRenderer,scene:THREE.Scene,camera:THREE.Camera){
  const c=new EffectComposer(r),blur=new AfterimagePass(0)
  c.addPass(new RenderPass(scene,camera));c.addPass(blur)
  c.addPass(new UnrealBloomPass(new THREE.Vector2(390,420),.2,.45,.92))
  c.addPass(new OutputPass());c.addPass(new ShaderPass(GRADE))
  return {render:(moving:boolean)=>{blur.uniforms.damp.value=moving?.2:0;c.render()}}
}
