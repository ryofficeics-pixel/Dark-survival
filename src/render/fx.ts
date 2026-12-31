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
    for(const [s,c] of [[0,'#2e3a5e'],[.32,'#4a5a82'],[.46,'#9a93a8'],[.52,'#e8a46a'],[.6,'#4a3c48'],[1,'#1c1a28']] as const)l.addColorStop(s,c)
    g.fillStyle=l;g.fillRect(0,0,512,256)
    const sun=g.createRadialGradient(384,108,2,384,108,60);sun.addColorStop(0,'#ffe8c0');sun.addColorStop(.25,'#ffb870');sun.addColorStop(1,'rgba(255,190,100,0)');g.fillStyle=sun;g.fillRect(320,44,130,130)})
}
/** pantulan lingkungan (pengganti HDRI) */
export function goldenHour(r:THREE.WebGLRenderer){
  const t=tex(skyCanvas());t.mapping=THREE.EquirectangularReflectionMapping
  const p=new THREE.PMREMGenerator(r),env=p.fromEquirectangular(t).texture;p.dispose();t.dispose();return env
}
/** pohon rindang di trotoar: batang + ratusan daun instanced, ditambah rumput */
export function plants(seed:number){
  let s=seed%2147483646+1;const r=()=>(s=(s*16807)%2147483647)/2147483647
  const g=new THREE.Group(),m=new THREE.Object3D(),col=new THREE.Color()
  const spots=[[-2.4,-3],[2.4,-6],[-2.5,-9.5],[2.4,-12]] as const
  const bark=new THREE.MeshStandardMaterial({color:'#4a3428',roughness:1})
  for(const [x,z] of spots){
    for(const [dx,dy,len,tilt] of [[0,1.2,2.4,0],[-.3,2.7,1.3,.6],[.35,2.8,1.2,-.6]] as const){
      const t=new THREE.Mesh(new THREE.CylinderGeometry(.06,.13,len,7),bark);t.position.set(x+dx*Math.sign(-x),dy,z);t.rotation.z=tilt*Math.sign(-x);t.castShadow=true;g.add(t)}}
  const inst=(geo:THREE.BufferGeometry,n:number,place:(i:number)=>[number,number,number])=>{
    const o=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.6,side:THREE.DoubleSide,emissive:'#1c2c14'}),n)
    for(let i=0;i<n;i++){const hsl=place(i);m.updateMatrix();o.setMatrixAt(i,m.matrix);o.setColorAt(i,col.setHSL(...hsl))}
    o.castShadow=true;g.add(o)}
  inst(new THREE.CircleGeometry(.13,5).scale(1,.6,1),1400,i=>{const [x,z]=spots[i%spots.length]
    const a=r()*6.283,u=r()*2-1,q=Math.cbrt(r()),f=Math.sqrt(1-u*u)*q
    m.position.set(x-Math.sign(x)*.35+Math.cos(a)*f*1.4,3.4+u*q*1.05,z+Math.sin(a)*f*1.4);m.scale.setScalar(.7+r()*.9);m.rotation.set(r()*3,r()*3,r()*3)
    return [.22+r()*.08,.42,.28+r()*.24]})
  inst(new THREE.ConeGeometry(.07,.26,4),300,i=>{const k=i%2?1:-1
    m.position.set(k*(2.95+r()*.4),.1,3-r()*17);m.scale.setScalar(.5+r()*1.1);m.rotation.set((r()-.5)*.5,r()*3,(r()-.5)*.5);return [.24+r()*.1,.4,.18+r()*.16]})
  return g
}
/** daun beterbangan dan debu langkah, dihitung di GPU */
export class Particles{
  private time={value:0}
  readonly object=new THREE.Group()
  private dust:{o:THREE.Mesh;t:number}[]=[];private rings:{o:THREE.Mesh;t:number}[]=[];private next=0
  constructor(){
    const n=36,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([Math.random()*7-3.5,Math.random()*4,4-Math.random()*18],i*3)
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3))
    const mat=new THREE.ShaderMaterial({uniforms:{time:this.time},transparent:true,depthWrite:false,
      vertexShader:`uniform float time;varying float k;void main(){vec3 p=position;k=fract(sin(p.x*43.1+p.z)*91.7);
        p.y=mod(p.y-time*(.25+k*.3),4.);p.x+=sin(time*(.6+k)+p.z)*.6;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=(30.+k*40.)/-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`varying float k;void main(){vec2 c=gl_PointCoord-.5;if(abs(c.x)*1.8+abs(c.y)>.5)discard;gl_FragColor=vec4(mix(vec3(.9,.45,.1),vec3(1.,.8,.3),k),.9);}`})
    const leaves=new THREE.Points(geo,mat);leaves.frustumCulled=false;this.object.add(leaves)
    const drops=700,rp=new Float32Array(drops*6),end=new Float32Array(drops*2)
    for(let i=0;i<drops;i++){const x=Math.random()*9-4.5,y=Math.random()*6,z=6-Math.random()*20;rp.set([x,y,z,x,y,z],i*6);end[i*2+1]=1}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));rg.setAttribute('end',new THREE.BufferAttribute(end,1))
    const rain=new THREE.LineSegments(rg,new THREE.ShaderMaterial({uniforms:{time:this.time},transparent:true,depthWrite:false,
      vertexShader:`uniform float time;attribute float end;varying float a;void main(){vec3 p=position;float k=fract(sin(p.x*12.9+p.z*78.2)*437.5);
        p.y=mod(p.y-time*(8.+k*3.),6.)+end*.34;p.x+=end*.07;a=end;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.78,.86,1.,.08+a*.3);}`}))
    rain.frustumCulled=false;this.object.add(rain)
    const ring=new THREE.RingGeometry(.07,.085,14).rotateX(-Math.PI/2)
    for(let i=0;i<40;i++){const o=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({color:'#cfe0ff',transparent:true,opacity:0,depthWrite:false}));this.object.add(o);this.rings.push({o,t:Math.random()})}
    const puff=new THREE.CircleGeometry(.11,8)
    for(let i=0;i<14;i++){const o=new THREE.Mesh(puff,new THREE.MeshBasicMaterial({color:'#bcd0f0',transparent:true,opacity:0,depthWrite:false}));this.object.add(o);this.dust.push({o,t:1})}
  }
  update(dt:number,feet:THREE.Vector3,moving:boolean){
    this.time.value+=dt
    for(const d of this.dust){d.t+=dt*1.8;d.o.position.y+=dt*.3;d.o.scale.setScalar(1+d.t*1.6);(d.o.material as THREE.MeshBasicMaterial).opacity=Math.max(0,.55*(1-d.t))}
    for(const g of this.rings){g.t+=dt*2.2;if(g.t>1){g.t=0;g.o.position.set(Math.random()*5.4-2.7,.02,feet.z+3-Math.random()*11)}
      g.o.scale.setScalar(.4+g.t*1.6);(g.o.material as THREE.MeshBasicMaterial).opacity=.45*(1-g.t)}
    this.next-=dt
    if(moving&&this.next<=0){this.next=.09;const d=this.dust.reduce((a,b)=>a.t>b.t?a:b);d.t=0;d.o.position.set(feet.x+(Math.random()-.5)*.3,.1,feet.z+.1);d.o.scale.setScalar(1)}
  }
}
const GRADE={uniforms:{tDiffuse:{value:null}},
  vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;varying vec2 u;void main(){float b=max(smoothstep(.74,.96,u.y),smoothstep(.1,0.,u.y))*.008;vec3 c=texture2D(tDiffuse,u).rgb;
    if(b>0.){for(int i=0;i<12;i++){float a=float(i)*2.39996,d=sqrt((float(i)+.5)/12.);c+=texture2D(tDiffuse,u+vec2(cos(a),sin(a)*.78)*d*b).rgb;}c/=13.;}float l=dot(c,vec3(.299,.587,.114));
    c=mix(vec3(l),c,1.22);c=clamp((c-.5)*1.12+.48,0.,1.);c+=mix(vec3(-.015,0.,.055),vec3(.035,.012,-.03),smoothstep(.15,.8,l));c*=1.-.42*pow(distance(u,vec2(.5,.52)),2.2);gl_FragColor=vec4(c,1.);}`}
export function postprocess(r:THREE.WebGLRenderer,scene:THREE.Scene,camera:THREE.Camera){
  const c=new EffectComposer(r),blur=new AfterimagePass(0)
  c.addPass(new RenderPass(scene,camera));c.addPass(blur)
  c.addPass(new UnrealBloomPass(new THREE.Vector2(390,500),.42,.55,.82))
  c.addPass(new OutputPass());c.addPass(new ShaderPass(GRADE))
  return {render:(moving:boolean)=>{blur.uniforms.damp.value=moving?.2:0;c.render()}}
}
