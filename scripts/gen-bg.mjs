// Ilustrasi landmark Jakarta versi pasca-apokaliptik (art buatan sendiri). node scripts/gen-bg.mjs
import {writeFileSync} from 'node:fs'
let s=9;const rnd=()=>(s=(s*16807)%2147483647)/2147483647
const R=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`
const P=(p,f,e='')=>`<polygon points="${p}" fill="${f}" ${e}/>`
const E=(x,y,rx,ry,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`
const L=(x1,y1,x2,y2,c,w=2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const skyline=(y,c,lit)=>many(22,i=>{const x=i*19-10,h=25+rnd()*75,w=14+rnd()*10
  return R(x,y-h,w,h,c)+many(3,()=>R(x+3+rnd()*(w-7),y-h+5+rnd()*(h-12),3,4,lit,'opacity="'+(rnd()<.5?.8:0)+'"'))})
const palm=(x,y,h)=>`<path d="M${x} ${y} Q${x+8} ${y-h/2} ${x+4} ${y-h}" stroke="#2b221c" stroke-width="5" fill="none"/>`+
  many(7,i=>{const a=Math.PI*(1+i/6);return `<path d="M${x+4} ${y-h} q${Math.cos(a)*22} ${Math.sin(a)*24-6} ${Math.cos(a)*40} ${Math.sin(a)*18+10}" stroke="#1f3326" stroke-width="5" fill="none"/>`})
const car=(x,y,c)=>R(x,y,34,11,c,'rx="3"')+P(`${x+7},${y} ${x+12},${y-8} ${x+25},${y-8} ${x+29},${y}`,c)+E(x+8,y+11,5,5,'#111')+E(x+27,y+11,5,5,'#111')
const zombie=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#0d1112">`+E(2,-26,4,5,'#0d1112')+P('-3,-21 7,-20 5,-7 -2,-8','#0d1112')+L(-1,-8,-5,4,'#0d1112',3)+L(3,-8,6,4,'#0d1112',3)+L(4,-18,16,-15,'#0d1112',2.5)+'</g>'
const smoke=(x,y)=>many(6,i=>E(x+i*7+rnd()*6,y-i*16,9+i*4,8+i*3,'#2a2730',`opacity="${.55-i*.07}"`))
const sky=(a,b)=>`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+R(0,0,390,300,'url(#s)')+E(318,48,20,20,'#f3d9a4','opacity=".85"')
const save=(n,b)=>writeFileSync(`public/bg/${n}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">${b}</svg>`)

// Monas: cawan, tugu obelisk, lidah api emas, pelataran & taman Merdeka
save('monas',sky('#2b2342','#d9774a')+skyline(222,'#3a2f48','#ffcf7a')+smoke(60,200)+R(0,220,390,80,'#2f3527')+
 P('120,300 176,238 214,238 270,300','#6b665c')+R(120,226,150,14,'#8f897c')+R(138,216,114,11,'#a7a193')+R(168,196,54,21,'#bdb7a8')+
 P('128,176 262,176 232,198 158,198','#d8d2c3')+R(128,170,134,7,'#ece7da')+P('195,170 214,170 222,198 195,198','#b9b3a5')+
 P('186,170 204,170 199,56 191,56','#e6e1d4')+P('195,56 199,56 204,170 195,170','#bcb7aa')+R(183,50,24,7,'#cfc9ba')+R(187,43,16,8,'#e6e1d4')+
 '<path d="M188 44 C180 30 192 28 190 14 C199 22 194 27 201 20 C200 29 212 31 202 44 Z" fill="#f5b52e"/><path d="M193 43 C189 34 196 32 196 24 C203 33 201 38 198 43Z" fill="#ffe58a"/>'+
 many(16,i=>E(i*27+rnd()*10,240+(i%2)*22,13,11,'#1f2a1c',(i>5&&i<9)?'opacity="0"':''))+car(52,272,'#7a3b32')+car(296,262,'#4d5f6b')+zombie(100,262)+zombie(318,292,1.3))

// Kota Tua: Museum Fatahillah (2 lantai, pedimen, kubah kecil bermenara), alun-alun batu
const win=(y)=>many(13,i=>{const x=36+i*25;return Math.abs(x+6-195)<30?'':R(x,y,13,24,'#2f4a43')+R(x-2,y-3,17,3,'#efe6d2')+L(x+6.5,y,x+6.5,y+24,'#c9bfa8',1)+L(x,y+11,x+13,y+11,'#c9bfa8',1)+(rnd()<.18?R(x+1,y+1,11,22,'#ffb457'):'')})
save('kotatua',sky('#1d2b45','#c8875a')+skyline(150,'#33384f','#ffcf7a')+
 P('22,120 368,120 350,98 40,98','#8a4a34')+R(26,120,338,100,'#ded3bb')+R(26,166,338,5,'#f2ead8')+win(132)+win(182)+
 R(163,112,64,108,'#e8dfc9')+P('158,112 232,112 195,86','#f2ead8')+E(195,102,6,6,'#8a4a34')+many(4,i=>R(167+i*17.5,126,5,90,'#f6f0e2'))+R(186,186,19,34,'#4a2e22','rx="9"')+
 R(183,62,24,26,'#ded3bb')+E(195,62,15,13,'#4a3b36')+R(192,38,6,13,'#efe6d2')+E(195,37,5,5,'#4a3b36')+L(195,32,195,18,'#c9a24a')+
 R(0,218,390,82,'#5b5048')+many(9,i=>L(0,220+i*i+i*3,390,220+i*i+i*3,'#473e38',1))+many(15,i=>L(195+(i-7)*14,218,195+(i-7)*58,300,'#473e38',1))+
 car(40,254,'#3f5f55')+car(300,272,'#7a3b32')+E(268,244,8,8,'none','stroke="#111" stroke-width="2"')+E(290,244,8,8,'none','stroke="#111" stroke-width="2"')+zombie(120,262)+zombie(232,286,1.3))

// Ancol: laut, dermaga kayu, palem, kapal karam, bianglala
save('ancol',sky('#14233d','#e08f5c')+skyline(140,'#2c3654','#ffcf7a')+R(0,138,390,162,'#1d4256')+many(70,()=>{const x=rnd()*390,y=145+rnd()*150;return L(x,y,x+8+rnd()*22,y,'#7fb0b8',1)})+
 E(62,92,44,44,'none','stroke="#221f33" stroke-width="3"')+many(8,i=>L(62,92,62+44*Math.cos(i*Math.PI/4),92+44*Math.sin(i*Math.PI/4),'#221f33',1.5))+L(62,92,44,140,'#221f33',4)+L(62,92,80,140,'#221f33',4)+
 P('150,300 250,300 206,160 186,160','#6b4a33')+many(16,i=>{const t=i/16,y=160+140*t*t;return L(186-36*t*t,y,206+44*t*t,y,'#3c2a1e',1.5)})+
 many(5,i=>R(146+i*9,268-i*24,6,32,'#2a1d15'))+P('268,196 362,188 342,214 284,216','#5a3b34')+R(298,172,30,20,'#c9c2b4')+L(318,172,330,140,'#222',3)+
 P('0,300 0,244 80,262 132,300','#c2a676')+P('390,300 390,240 320,268 282,300','#c2a676')+palm(30,268,96)+palm(362,262,86)+zombie(330,292)+zombie(66,294,1.2))

// Danau Sunter: danau, turap tepian, rumah & gedung apartemen, pantulan
save('sunter',sky('#22314a','#9fb0a8')+skyline(150,'#40506a','#ffd98a')+many(5,i=>{const x=20+i*78,h=55+rnd()*45;return R(x,150-h,30,h,'#6d7480')+many(12,j=>R(x+4+(j%3)*9,150-h+6+Math.floor(j/3)*11,5,6,rnd()<.15?'#ffcf7a':'#2c3442'))})+
 many(10,i=>{const x=i*40;return R(x,148,32,20,['#8c8577','#7b6a5c','#667268'][i%3])+P(`${x-3},149 ${x+16},134 ${x+35},149`,'#7a3f31')})+
 R(0,168,390,10,'#57534c')+R(0,178,390,122,'#294a4e')+many(5,i=>R(22+i*78,180,26,34,'#6d7480','opacity=".25"'))+many(60,()=>{const x=rnd()*390,y=184+rnd()*100;return L(x,y,x+10+rnd()*26,y,'#8fb3ad',1)})+
 P('96,232 164,230 152,244 108,245','#4a3327')+L(130,232,146,214,'#222')+many(16,()=>E(rnd()*390,200+rnd()*80,7,3,'#3f6b3a'))+P('0,300 0,268 110,282 180,300','#2f3527')+palm(350,290,110)+smoke(300,140)+zombie(52,286,1.3)+zombie(84,290))

// Halim: menara ATC, hanggar lengkung, apron bermarka, pesawat mangkrak
save('halim',sky('#27213a','#c9664a')+skyline(170,'#3b3046','#ffcf7a')+smoke(230,160)+
 '<path d="M10 190 Q85 96 160 190 Z" fill="#7d858c"/><path d="M38 190 Q85 134 132 190 Z" fill="#23262d"/>'+many(6,i=>L(30+i*22,172-(i>0&&i<5?30:8),30+i*22,190,'#5d656d',1))+
 R(316,78,20,112,'#cfcabd')+P('300,58 352,58 342,80 310,80','#35566a')+R(296,52,60,7,'#e6e1d4')+L(326,52,326,28,'#ddd')+E(326,27,3,3,'#ff5340')+
 R(0,188,390,112,'#4a4a4e')+many(9,i=>R(i*48,262,26,4,'#d9c25a'))+L(0,214,390,214,'#d9c25a',2)+
 '<g transform="translate(150 214)">'+E(60,20,82,13,'#d8d8d4')+P('42,22 92,22 34,58 20,56','#b9bcbc')+P('52,14 90,14 66,-6 56,-6','#c6c8c6')+P('-14,18 6,-18 20,-18 18,16','#a8443a')+many(9,i=>E(30+i*11,16,2.4,2.4,'#24303c'))+E(58,42,9,6,'#777')+'</g>'+
 car(24,272,'#556b4a')+zombie(120,252)+zombie(352,286,1.3))
