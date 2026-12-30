// Diorama pop-up book: landmark Jakarta pasca-apokaliptik (art buatan sendiri). node scripts/gen-bg.mjs
import {writeFileSync} from 'node:fs'
let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647
const R=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`
const P=(p,f,e='')=>`<polygon points="${p}" fill="${f}" ${e}/>`
const E=(x,y,rx,ry,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`
const D=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const ink='stroke="#3a241a" stroke-width="1.5" stroke-linejoin="round"'
// potongan kertas: tepi putih + bayangan, berdiri (pop-up) dari garis alasnya
const card=(base,delay,body)=>`<g class="pop" style="transform-origin:195px ${base}px;animation-delay:${delay}s"><g filter="url(#paper)">${body}</g></g>`
const bricks=(x,y,w,h,a,b)=>R(x,y,w,h,a,ink)+many(Math.floor(h/9),j=>many(Math.ceil(w/20),i=>{const bx=x+i*20+(j%2)*10-6,x0=Math.max(x+1,bx),x1=Math.min(x+w-1,bx+17);return x1>x0+3?R(x0,y+j*9+2,x1-x0,6,b,'rx="1.5" opacity="'+(.35+rnd()*.5).toFixed(2)+'"'):''}))
const house=(x,y,w,h,wall,brick,roof)=>bricks(x,y,w,h,wall,brick)+P(`${x-6},${y} ${x+w/2},${y-22} ${x+w+6},${y}`,roof,ink)+many(Math.floor(w/28),i=>R(x+8+i*28,y+14,14,18,'#35606a',ink)+R(x+6+i*28,y+32,18,4,'#f4e6c4',ink))+R(x+w/2-9,y+h-28,18,28,'#8a4a2a',ink)
const palm=(x,y,h)=>P(`${x-4},${y} ${x+5},${y} ${x+9},${y-h} ${x+3},${y-h}`,'#a8703c',ink)+many(6,i=>{const a=Math.PI*(1.02+i*.19),ex=x+6+Math.cos(a)*48,ey=y-h+Math.sin(a)*24+10;return D(`M${x+6} ${y-h} Q${(x+6+ex)/2} ${ey-30} ${ex} ${ey} Q${(x+6+ex)/2} ${ey-10} ${x+6} ${y-h+5}Z`,i%2?'#59b447':'#3f9a3a',ink)})
const lamp=(x,y,h)=>R(x-2.5,y-h,5,h,'#1f5c4a',ink)+P(`${x-9},${y} ${x+9},${y} ${x+3},${y-12} ${x-3},${y-12}`,'#1f5c4a',ink)+R(x-7,y-h-16,14,16,'#ffe39a',ink+' rx="3"')+P(`${x-10},${y-h-15} ${x},${y-h-27} ${x+10},${y-h-15}`,'#1f5c4a',ink)
const crate=(x,y,a)=>R(x,y,a,a,'#c98a45',ink)+R(x+4,y+4,a-8,a-8,'#b07434',ink)+D(`M${x+4} ${y+4}L${x+a-4} ${y+a-4}`,'none',ink)
const car=(x,y,c)=>R(x,y,44,15,c,ink+' rx="5"')+P(`${x+9},${y} ${x+15},${y-11} ${x+32},${y-11} ${x+37},${y}`,c,ink)+R(x+17,y-8,13,7,'#bfe0ea',ink)+E(x+11,y+16,7,7,'#2a2420',ink)+E(x+34,y+16,7,7,'#2a2420',ink)
const zombie=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">`+R(-7,-14,5,14,'#4a4a52',ink)+R(3,-14,5,14,'#4a4a52',ink)+R(-10,-32,21,20,'#7a6a8a',ink+' rx="5"')+R(-24,-29,16,6,'#a9c98a',ink+' rx="3"')+E(1,-43,13,12,'#a9c98a',ink)+E(-4,-45,3.5,3.5,'#fff3a0',ink)+E(6,-44,2.2,2.2,'#fff3a0',ink)+R(-4,-39,11,3,'#3a1c1c')+'</g>'
const cloud=(x,y)=>E(x,y,24,11,'#fff')+E(x+18,y-7,17,12,'#fff')+E(x+34,y+1,18,9,'#fff')
const floor=(c,g)=>P('-10,310 -10,214 400,214 400,310',c)+many(6,j=>{const y=218+j*j*2.6+j*5,h=7+j*2.6,w=26+j*9;return many(Math.ceil(420/w)+1,i=>R(i*w-10+(j%2)*w/2,y,w-4,h-3,g,'rx="4" opacity=".75"'))})
const road=(c,edge)=>P('166,214 224,214 296,310 94,310',c,ink)+many(9,j=>{const t=j/9,y=216+t*t*92,dx=29+t*t*70,w=7+t*9;return R(195-dx-w,y,w,5+t*6,edge,ink+' rx="2"')+R(195+dx,y,w,5+t*6,edge,ink+' rx="2"')})
// dinding samping berperspektif (kedalaman diorama) + lentera gantung
const side=(flip,wall,brick,roof)=>`<g ${flip?'transform="translate(390 0) scale(-1 1)"':''}>`+
  P('-12,40 56,84 56,232 -12,306',wall,ink)+many(20,j=>many(4,i=>{const u=(i+(j%2)*.5)/4.2,v=Math.min(1,u+.19),y=(x,t)=>(40+44*x)+((306-40)-(266-148)*x)*t,t=j/20,X=x=>-12+68*x
    return P(`${X(u)},${y(u,t+.008)} ${X(v)},${y(v,t+.008)} ${X(v)},${y(v,t+.04)} ${X(u)},${y(u,t+.04)}`,brick,'opacity=".75"')}))+
  P('-12,22 62,74 62,88 -12,42',roof,ink)+P('6,120 34,134 34,176 6,170','#bfe8f2',ink)+P('2,171 38,178 38,186 2,180','#fff3da',ink)+P('10,208 36,198 36,252 10,278','#8a4a2a',ink)+`</g>`
const lantern=(x,y)=>D(`M${x} ${y-22}V${y-11}`,'none',ink)+E(x,y,11,12,'#ff8a3a',ink)+E(x,y,5,12,'#ffc65a')+R(x-6,y-14,12,4,'#a8361f',ink)+R(x-6,y+10,12,4,'#a8361f',ink)+R(x-1.5,y+14,3,9,'#e8361f')
const frame=(a,b,c,lit)=>card(306,.45,side(false,a,b,c)+side(true,a,b,c)+(lit?lantern(66,108)+lantern(324,108):''))
const save=(n,sky,body)=>{const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">
<style>.pop{animation:pop .55s cubic-bezier(.3,1.5,.5,1) backwards}@keyframes pop{from{transform:scaleY(0)}}@media (prefers-reduced-motion:reduce){.pop{animation:none}}</style>
<defs><filter id="paper" x="-20%" y="-20%" width="140%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#fff6e4"/><feComposite in2="d" operator="in" result="rim"/><feDropShadow in="d" dx="3" dy="5" stdDeviation="2.5" flood-color="#2a140a" flood-opacity=".45" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${R(0,0,390,300,sky)}${cloud(44,42)}${cloud(280,30)}${body}</svg>`
  writeFileSync(`public/bg/${n}.svg`,svg)
  // latar statis untuk tekstur 3D
  writeFileSync(`public/bg/${n}-back.svg`,svg.replace(/<style>[\s\S]*?<\/style>/,'').replace('<svg ','<svg width="780" height="600" '))}
const hills=card(214,0,D('M-20 214 Q40 110 110 214Z','#7fbf8f',ink)+D('M270 214 Q340 100 420 214Z','#6aae86',ink)+D('M80 214 Q190 140 300 214Z','#8fcb8a',ink))

save('monas','#7cc8ea',hills+
 card(214,.1,P('132,214 176,184 214,184 258,214','#b9b0a0',ink)+P('138,160 252,160 226,184 164,184','#f1ead8',ink)+R(132,152,126,9,'#fff5dc',ink)+P('184,152 206,152 200,44 190,44','#f6f0e0',ink)+R(180,38,30,8,'#e8dfc9',ink)+D('M187 38C176 24 191 21 188 6C200 16 193 23 202 14C200 25 214 28 204 38Z','#ffc531',ink))+
 floor('#8fbf6a','#a9d27e')+road('#e8dcc4','#f2a24a')+
 card(226,.2,many(4,i=>E(20+i*26,206-(i%2)*8,19,22,i%2?'#4aa04a':'#5cb455',ink)+R(17+i*26,214,6,14,'#8a5a30',ink))+many(4,i=>E(292+i*28,206-(i%2)*8,19,22,i%2?'#5cb455':'#4aa04a',ink)+R(289+i*28,214,6,14,'#8a5a30',ink)))+
 card(262,.3,car(46,236,'#d8584a')+zombie(326,262))+card(300,.4,lamp(72,298,92)+lamp(318,298,92)+zombie(40,292,1.2)+crate(344,262,32)))

save('kotatua','#86cdea',
 card(214,0,house(4,110,78,104,'#e0a06a','#c47a4a','#b0503a')+house(308,102,80,112,'#d9c08a','#b99a62','#8a4a6a'))+
 card(218,.12,R(72,116,246,100,'#f6ead0',ink)+P('64,118 326,118 306,92 84,92','#c4593a',ink)+many(9,i=>{const x=84+i*25;return Math.abs(x+7-195)<34?'':R(x,130,14,26,'#3f7a6a',ink)+R(x,174,14,28,'#3f7a6a',ink)+R(x-3,126,20,4,'#fff8e6',ink)})+R(163,108,64,108,'#fff3da',ink)+P('156,110 234,110 195,80','#fff8e6',ink)+many(4,i=>R(167+i*17,120,6,92,'#fffdf4',ink))+D('M184 216V188Q195 170 206 188V216Z','#7a4426',ink)+R(183,56,24,26,'#f1e0bc',ink)+E(195,56,15,13,'#4f6f7a',ink)+R(192,30,6,14,'#fff3da',ink)+E(195,29,5,5,'#e0a83a',ink))+
 floor('#b9a58f','#d4c2aa')+road('#e9dfcc','#f2a24a')+
 card(266,.25,crate(44,238,30)+crate(70,248,20)+car(296,240,'#3f9a8a'))+card(300,.4,lamp(84,298,100)+lamp(306,298,100)+zombie(128,250)+zombie(300,252,.9))+frame('#d9945a','#b86c3a','#8a3f2f',true))

save('ancol','#78d0f0',
 card(214,0,E(70,112,58,58,'none','stroke="#e8617a" stroke-width="7"')+many(8,i=>{const a=i*Math.PI/4;return D(`M70 112L${70+58*Math.cos(a)} ${112+58*Math.sin(a)}`,'none','stroke="#8a5a6a" stroke-width="3"')+E(70+58*Math.cos(a),112+58*Math.sin(a),9,9,['#ffc531','#59b447','#4aa0d8','#e8617a'][i%4],ink)})+P('50,214 70,112 90,214','#c9b8a0',ink))+
 card(214,.1,house(286,150,86,64,'#f0c27a','#d89a52','#2f8a8a'))+
 R(-10,206,410,104,'#2f9ab8')+many(4,j=>many(12,i=>D(`M${i*36+(j%2)*18-10} ${222+j*24}q9 -8 18 0`,'none','stroke="#bfeaf0" stroke-width="3" stroke-linecap="round"')))+
 card(236,.2,P('232,214 336,206 316,236 248,238','#c4593a',ink)+R(264,188,36,22,'#fff3da',ink)+P('296,188 296,144 334,188','#fff8e6',ink))+
 P('170,214 218,214 270,310 110,310','#c98a45',ink)+many(8,i=>{const t=i/8,y=218+t*t*90;return D(`M${170-60*t*t} ${y}H${220+50*t*t}`,'none',ink)})+
 card(300,.35,P('-10,310 -10,250 90,268 128,310','#f2d68a',ink)+P('400,310 400,246 310,272 270,310','#f2d68a',ink)+palm(36,272,104)+palm(348,268,92)+zombie(78,296,1.2)+zombie(316,292)+crate(352,270,28)))

save('sunter','#8fd3ea',hills+
 card(208,.08,many(5,i=>{const x=14+i*78,h=62+[30,10,44,4,26][i];return R(x,208-h,46,h,['#e8a0a0','#9ac0d8','#f0d08a','#b8d8a0','#c8b0e0'][i],ink)+many(Math.floor(h/18),j=>many(3,k=>R(x+7+k*13,208-h+8+j*18,8,10,'#35606a',ink)))}))+
 card(220,.18,many(7,i=>house(i*58-4,188+(i%2)*4,42,30,'#f4e6c4','#d8c090',['#c4593a','#2f8a8a','#b0503a'][i%3])))+
 R(-10,224,410,86,'#3fa6ad')+many(3,j=>many(11,i=>D(`M${i*40+(j%2)*20-10} ${240+j*24}q10 -7 20 0`,'none','stroke="#d4f4ee" stroke-width="3" stroke-linecap="round"')))+
 card(262,.3,D('M110 246Q160 272 214 246Z','#a8603a',ink)+D('M158 246V216L190 238Z','#fff3da',ink)+many(7,i=>E(20+i*58+rnd()*20,270+rnd()*26,12,5,'#59b447',ink)))+
 card(300,.4,P('-10,310 -10,262 92,278 150,310','#8fbf6a',ink)+zombie(64,268)+lamp(104,298,70))+frame('#e8c98a','#c9a860','#2f8a8a',false))

save('halim','#f2b878',hills+
 card(214,.08,D('M8 214Q90 90 172 214Z','#9fb8c8',ink)+D('M42 214Q90 140 138 214Z','#3f4a5a',ink)+many(5,i=>D(`M${44+i*23} ${170-(i>0&&i<4?24:6)}V${190}`,'none',ink)))+
 card(216,.18,bricks(308,96,28,120,'#efe4cc','#cbb894')+P('290,70 354,70 340,98 304,98','#4aa0d8',ink)+R(286,62,72,9,'#fff5dc',ink)+D('M322 62V34','none',ink)+E(322,32,5,5,'#e8503a',ink))+
 floor('#8a8890','#a3a1a8')+P('-10,246 400,246 400,252 -10,252','#ffd84a')+
 card(262,.28,E(204,234,88,17,'#fdfaf0',ink)+P('186,236 244,236 176,270 160,268','#c9d4dc',ink)+P('190,228 236,228 200,202 188,202','#dfe6ea',ink)+P('118,232 138,188 156,188 152,232','#e8503a',ink)+many(8,i=>E(178+i*13,229,3.5,3.5,'#35606a',ink)))+
 card(300,.4,car(24,272,'#6a8a4a')+crate(332,262,34)+crate(360,276,24)+zombie(122,286,1.15)+zombie(300,300,1.2)))
