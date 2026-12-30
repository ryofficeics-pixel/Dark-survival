import {describe,test,expect} from 'vitest'
import {newRun,emptyMeta} from '../src/core/run'
import {LOCATIONS,MODULES,SURVIVORS,EVENTS} from '../src/core/content'
import {pickRoute} from '../src/core/route'
import {deeper,goHome,dangerAt} from '../src/core/scavenge'
import {place,move,setTask,recruit} from '../src/core/base'
import {endDay,resolveNight,runPoints} from '../src/core/night'
import type {Run} from '../src/core/types'
import {simulate} from './sim'

const fresh=(s=1)=>newRun(s,emptyMeta())
const at=(p:Run['phase'],o:Partial<Run>={}):Run=>({...fresh(),phase:p,...o})

describe('run baru',()=>{
  test('nilai awal',()=>{const r=fresh()
    expect([r.day,r.phase,r.rvHp,r.crew.length]).toEqual([1,'rute',100,2])
    expect(r.crew.every(c=>c.hp===100&&c.lapar===0)).toBe(true)
    expect(r.res).toEqual({makanan:6,bbm:10,obat:2,amunisi:8,rongsokan:5})
    expect(r.routes.length).toBeGreaterThanOrEqual(2);expect(r.routes.length).toBeLessThanOrEqual(3)})
  test('isi konten',()=>{expect(Object.keys(LOCATIONS)).toHaveLength(5);expect(Object.keys(MODULES)).toHaveLength(8)
    expect(new Set(SURVIVORS.map(s=>s.id)).size).toBe(6);expect(SURVIVORS.every(s=>s.cerita.length>20)).toBe(true)
    expect(EVENTS.length).toBeGreaterThanOrEqual(20)})
})
describe('jarah',()=>{
  const inScav=(s=1)=>pickRoute(fresh(s),0)
  test('rute memotong BBM, tak negatif',()=>{const r=fresh();expect(pickRoute(r,0).res.bbm).toBe(10-r.routes[0].bbm)
    expect(pickRoute({...r,res:{...r.res,bbm:0}},0).res.bbm).toBe(0)
    expect(pickRoute(r,9)).toBe(r)})
  test('bahaya naik, maks 0.9',()=>{expect(dangerAt(.2,1)).toBeCloseTo(.32);expect(dangerAt(.5,10)).toBe(.9)})
  test('pulang memindah kantong, dua kali tak dobel',()=>{const r=inScav();r.scav!.bag.makanan=3
    const h=goHome(r);expect(h.res.makanan).toBe(9);expect(h.phase).toBe('base');expect(goHome(h)).toBe(h)})
  test('lanjut: hasil sama setelah serialisasi',()=>{const r=inScav(5);expect(deeper(JSON.parse(JSON.stringify(r)))).toEqual(deeper(r))})
  test('gagal: kantong hilang, kru luka',()=>{let found=false
    for(let s=1;s<200&&!found;s++){const r=inScav(s);r.scav!.risiko=.9;r.scav!.bag.obat=4;const n=deeper(r)
      if(n.phase==='base'){found=true;expect(n.scav).toBeNull();expect(n.res.obat).toBe(2);expect(n.crew.some(c=>c.hp===65)).toBe(true)}}
    expect(found).toBe(true)})
  test('kru terakhir mati = kalah',()=>{let found=false
    for(let s=1;s<200&&!found;s++){const r=inScav(s);r.scav!.risiko=.9;r.crew=[{...r.crew[0],hp:10}];const n=deeper(r)
      if(n.crew.length===0){found=true;expect([n.phase,n.result]).toEqual(['selesai','kalah'])}}
    expect(found).toBe(true)})
})
describe('base',()=>{
  test('tolak di luar grid / terisi / kurang rongsokan / terkunci',()=>{const r=at('base')
    expect(place(r,'barikade',3,0)).toBe(r);expect(place(r,'barikade',0,6)).toBe(r)
    expect(place(r,'panel',0,0)).toBe(r)
    const a=place(r,'barikade',0,0);expect(a.res.rongsokan).toBe(5-MODULES.barikade.biaya)
    expect(place(a,'rak',0,0)).toBe(a)
    const miskin={...r,res:{...r.res,rongsokan:0}};expect(place(miskin,'rak',1,1)).toBe(miskin)})
  test('geser dan tugas',()=>{const a=place(at('base'),'barikade',0,0);expect(move(a,{x:0,y:0},{x:2,y:5}).grid[0]).toEqual({mod:'barikade',x:2,y:5})
    expect(setTask(a,a.crew[0].id,'jaga').crew[0].task).toBe('jaga')})
  test('rekrut hanya tawaran, maks 4',()=>{const r=at('base',{offer:'sari'});expect(recruit(r,'sari').crew).toHaveLength(3)
    expect(recruit(r,'dewi')).toBe(r)
    const full={...r,crew:[0,1,2,3].map(i=>({...r.crew[0],id:'c'+i}))};expect(recruit(full,'sari')).toBe(full)})
})
describe('malam',()=>{
  const night=(o:Partial<Run>={})=>at('malam',o)
  const guard=(r:Run)=>r.crew.map(c=>({...c,task:'jaga' as const}))
  test('barikade mengurangi kerusakan',()=>{const a=resolveNight(night()).run
    const b=resolveNight(night({grid:[{mod:'barikade',x:0,y:0}]})).run;expect(b.rvHp).toBeGreaterThan(a.rvHp)})
  test('tanpa amunisi penjaga tak berguna',()=>{const base=night();const r={...base,crew:guard(base),res:{...base.res,amunisi:0}}
    expect(resolveNight(r).run.rvHp).toBe(100-16)})
  test('RV hancur = kalah; hari 7 = menang; selain itu lanjut',()=>{
    expect(resolveNight(night({rvHp:1})).run.result).toBe('kalah')
    expect(resolveNight(night({day:7,rvHp:500})).run.result).toBe('menang')
    const n=resolveNight(night()).run;expect([n.day,n.phase]).toEqual([2,'rute'])})
  test('lapar',()=>{const r=night();const n=resolveNight({...r,res:{...r.res,makanan:0}}).run
    expect(n.crew[0].lapar).toBe(1);expect(n.crew[0].hp).toBe(85);expect(n.res.makanan).toBe(0)})
  test('endDay hanya dari base; poin',()=>{const r=at('rute');expect(endDay(r)).toBe(r);expect(endDay(at('base')).phase).toBe('malam')
    expect(runPoints(at('selesai',{day:7,result:'menang'}))).toBe(120)})
  test('keseimbangan 200 seed',()=>{let w=0;for(let s=1;s<=200;s++)if(simulate(s).result==='menang')w++
    expect(w/200).toBeGreaterThan(.2);expect(w/200).toBeLessThan(.7)})
})
