import type {Cell,ModId,Run,SaveData,Task} from '../core/types'
import {EVENTS,LOCATIONS,MODULES,SURVIVORS,UNLOCKS} from '../core/content'
import {newRun} from '../core/run'
import {pickRoute} from '../core/route'
import {caught,dangerAt,goHome,makeRoom,nextRoom,openCrate} from '../core/scavenge'
import {lootLabel,Street} from '../render/street'
import {move,place,recruit,setTask} from '../core/base'
import {endDay,resolveNight,runPoints} from '../core/night'
import {applyRunEnd,nextUnlock} from '../core/meta'
import {exportSave,importSave,load,save} from '../save/store'
import {crewName,showMap,showNight,showRv} from '../render/scene'
import {muted,sfx,toggleMute} from './sfx'

const EMBED=!!(window as any).__BG
const bgUrl=(loc:string)=>(window as any).__BG?.[loc]??`./bg/${loc}.svg`
const ICON={makanan:'🍚',bbm:'⛽',obat:'💊',amunisi:'🔫',rongsokan:'🔩'} as const
const UNLOCK_NAME:Record<string,string>={medis:'Meja Medis',kebun:'Kebun',panel:'Panel Surya','cat-merah':'Cat RV Merah','cat-hijau':'Cat RV Hijau'}
type Kids=(Node|string|false|null|undefined)[]
function h(tag:string,attrs:Record<string,any>={},...kids:Kids){
  const e=document.createElement(tag)
  for(const [k,v] of Object.entries(attrs))k.startsWith('on')?e.addEventListener(k.slice(2),v):v!==false&&e.setAttribute(k,v===true?'':String(v))
  e.append(...kids.filter(Boolean) as Node[]);return e
}
const btn=(text:string,fn:()=>void,cls='',disabled=false)=>h('button',{class:cls,disabled,onclick:fn},text)

export async function start(root:HTMLElement){
  let data:SaveData=await load()
  let view:'menu'|'game'='menu',pick:ModId|null=null,sel:Cell|null=null,log:string[]=[],warn=false,lockUntil=0,armed=false,note=''
  let street:Street|null=null

  async function persist(){const ok=await save(data);if(ok===warn){warn=!ok;render()}}
  function act(fn:(r:Run)=>Run,sound:Parameters<typeof sfx>[0]='tap',live=false){
    const run=data.run;if(!run||(!live&&performance.now()<lockUntil))return
    const next=fn(run);if(next===run)return
    if(!live)lockUntil=performance.now()+250 // cegah ketuk ganda
    if(next.phase==='selesai'&&run.phase!=='selesai')data.meta=applyRunEnd(data.meta,next)
    data={...data,run:next};sfx(next.crew.some(c=>(run.crew.find(o=>o.id===c.id)?.hp??c.hp)>c.hp)?'hurt':sound);render();persist()
  }
  function begin(){
    if(data.run&&data.run.phase!=='selesai'&&!armed){armed=true;render();return}
    armed=false;note=''
    data={...data,run:newRun(Math.floor(Math.random()*2**31),data.meta)};view='game';log=[];pick=sel=null;render();persist()
  }
  function backup(){
    const a=h('a',{href:URL.createObjectURL(new Blob([exportSave(data)],{type:'application/json'})),download:'rumah-jalan-save.json'}) as HTMLAnchorElement
    a.click();URL.revokeObjectURL(a.href)
  }
  async function restore(e:Event){
    const f=(e.target as HTMLInputElement).files?.[0];if(!f)return
    try{data=importSave(await f.text());await persist();note='Cadangan dipulihkan.'}catch{note='File cadangan tidak valid. Save lama tetap aman.'}
    render()
  }

  const bag=(b:Run['res'])=>h('div',{class:'res'},...Object.entries(ICON).map(([k,i])=>h('span',{'data-res':k,title:k},`${i} ${b[k as keyof Run['res']]}`)))
  const goal=()=>{const n=nextUnlock(data.meta);return n?`Hampir dapat ${UNLOCK_NAME[n.id]}: kurang ${n.cost-data.meta.points} poin.`:'Semua sudah terbuka.'}

  function menu(){
    const r=data.run
    return [h('header',{class:'hero'},h('h1',{},'Rumah Jalan'),h('p',{},'7 hari menuju pelabuhan evakuasi Ancol.')),
      h('section',{},
        r&&btn(r.phase==='selesai'?'Lihat hasil':`Lanjut — Hari ${r.day}`,()=>{view='game';render()},'primary'),
        btn(armed?'Ketuk lagi: hapus perjalanan lama':'Perjalanan baru',begin,r?'':'primary'),
        h('h2',{},`Unlock · ${data.meta.points} poin`),
        h('ul',{},...UNLOCKS.map(u=>h('li',{},`${data.meta.unlocked.includes(u.id)?'✅':'🔒'} ${UNLOCK_NAME[u.id]} (${u.cost})`))),
        h('h2',{},'Cadangan save'),
        !EMBED&&btn('Ekspor',backup),btn('Salin cadangan',()=>{navigator.clipboard.writeText(exportSave(data)).then(()=>note='Cadangan disalin.',()=>note='Gagal menyalin.').then(render)}),note&&h('p',{},note),h('label',{class:'file'},'Impor',h('input',{type:'file',accept:'.json',onchange:restore})),
        btn(muted?'🔇 Suara mati':'🔊 Suara hidup',()=>{toggleMute();render()}))]
  }

  function game(r:Run):Kids{
    const head=h('header',{class:'bar'},btn('☰',()=>{view='menu';armed=false;render()},'icon'),h('b',{},`Hari ${r.day}/7`),h('span',{'data-testid':'rv'},`🚐 ${Math.max(0,r.rvHp)}`))
    const logBox=log.length>0&&h('div',{class:'log'},...log.map(t=>h('p',{},t)))
    const crew=h('div',{class:'crew'},...r.crew.map(c=>h('div',{},
      h('span',{},`${crewName(c.id)} · ❤️${c.hp}${c.lapar?' 🍽️lapar':''} · ${c.sifat}`),
      r.phase==='base'&&h('div',{},...(['jarah','jaga','istirahat'] as Task[]).map(t=>btn(t,()=>act(x=>setTask(x,c.id,t)),c.task===t?'on':''))))))

    if(r.phase==='rute'){
      const slot=h('div',{class:'stage'});const go=(i:number)=>{log=[];act(x=>pickRoute(x,i))}
      showMap(slot,r,go)
      return [head,bag(r.res),logBox,slot,h('section',{},h('h2',{},'Pilih rute'),...r.routes.map((t,i)=>
        btn(`${LOCATIONS[t.loc].nama} · ${t.jalan} · bahaya ${Math.round(t.risiko*100)}% · ⛽${t.bbm}`,()=>go(i),'route')),crew)]
    }
    if(r.phase==='jarah'){
      const s=r.scav!,ev=EVENTS.find(e=>e.id===s.eventId)!,risk=Math.round(dangerAt(s.risiko,s.depth)*100)
      street??=new Street()
      const room=makeRoom(r);street.setLoot(room.crates.map(c=>lootLabel(c.loot)))
      street.show(r,bgUrl(s.loc+'-back'),{
        crate:i=>act(v=>openCrate(v,i),'loot',true),
        caught:()=>{log=['Tertangkap zombie! Kantong hilang.'];act(caught,'hurt',true)},
        gate:()=>act(nextRoom,'loot',true)})
      return [head,bag(r.res),h('div',{class:'street'},street.el,h('div',{class:'hint'},'Geser untuk jalan · ambil peti · hindari zombie')),h('section',{},
        h('h2',{},`${LOCATIONS[s.loc].nama} · ruangan ${s.depth+1}`),h('p',{class:'card','data-testid':'card'},ev.teks),
        h('p',{},'Kantong (hilang jika tertangkap):'),h('div',{'data-testid':'bag'},bag(s.bag)),
        h('p',{class:risk>=45?'danger':''},`Bahaya: ${risk}% · zombie: ${room.zombies.length}`),
        btn('Pulang ke RV',()=>act(goHome),'primary'))]
    }
    if(r.phase==='base'){
      const slot=h('div',{class:'stage'})
      const tap=(x:number,y:number)=>{
        const here=r.grid.some(g=>g.x===x&&g.y===y)
        if(sel&&!here){const from=sel;sel=null;act(v=>move(v,from,{x,y}))}
        else if(here){sel={x,y};pick=null;render()}
        else if(pick){const m=pick;act(v=>place(v,m,x,y))}
      }
      const paint=data.meta.unlocked.includes('cat-hijau')?0x4f6b4a:data.meta.unlocked.includes('cat-merah')?0x7d4038:0x8a6a4a
      showRv(slot,r,sel,paint,tap)
      const offer=SURVIVORS.find(s=>s.id===r.offer)
      return [head,bag(r.res),logBox,slot,h('section',{},
        offer&&h('div',{class:'card'},h('b',{},`${offer.nama} (${offer.sifat})`),h('p',{},offer.cerita),btn('Ajak naik',()=>act(v=>recruit(v,offer.id),'loot'),'primary',r.crew.length>=4)),
        h('h2',{},'Modul: pilih, lalu ketuk petak'),
        h('div',{class:'mods'},...r.mods.map(m=>btn(`${MODULES[m].ikon} ${MODULES[m].nama} 🔩${MODULES[m].biaya}`,()=>{pick=m;sel=null;render()},pick===m?'on':'',r.res.rongsokan<MODULES[m].biaya))),
        pick&&h('p',{},MODULES[pick].efek),crew,btn('Tidur: hadapi malam',()=>{pick=sel=null;act(endDay,'night')},'primary'))]
    }
    const dark=r.phase==='malam'?h('div',{class:'stage'}):null;if(dark)showNight(dark,r)
    if(r.phase==='malam')return [head,bag(r.res),dark,h('section',{},
      h('h2',{},'Malam tiba'),h('p',{},'Gerombolan mendekat.'),btn('Bertahan',()=>act(v=>{const n=resolveNight(v);log=n.log;return n.run},'night'),'primary'))]
    return [h('header',{class:'hero'},h('h1',{},r.result==='menang'?'Selamat sampai Ancol!':'Perjalanan berakhir')),h('section',{},
      logBox,h('p',{'data-testid':'summary'},`Bertahan ${r.day} hari · +${runPoints(r)} poin · total ${data.meta.points}`),h('p',{class:'card'},goal()),
      btn('Sekali lagi',()=>{data={...data,run:null};begin()},'primary'),btn('Menu',()=>{data={...data,run:null};view='menu';persist();render()}))]
  }

  function render(){
    const y=scrollY
    root.replaceChildren(...[warn&&h('div',{class:'warn'},'Penyimpanan tidak tersedia: progres hilang jika tab ditutup.'),
      ...(view==='game'&&data.run?game(data.run):menu())].filter(Boolean) as Node[])
    scrollTo(0,y)
  }
  render();persist()
}
