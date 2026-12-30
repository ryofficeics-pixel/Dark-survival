import {test,expect} from 'vitest'
import {newRun,emptyMeta} from '../src/core/run'
import {pickRoute} from '../src/core/route'
import {makeRoom,openCrate,caught,nextRoom} from '../src/core/scavenge'
const inRoom=(s=1)=>pickRoute(newRun(s,emptyMeta()),0)
const sum=(o:object)=>Object.values(o).reduce((a,b)=>a+(b as number),0)
test('ruangan sama setelah dimuat ulang',()=>{const r=inRoom(4);expect(makeRoom(JSON.parse(JSON.stringify(r)))).toEqual(makeRoom(r))})
test('3 peti; zombie tidak di dekat titik mulai',()=>{for(let s=1;s<30;s++){const m=makeRoom(inRoom(s));expect(m.crates).toHaveLength(3)
  expect(m.zombies.length).toBeGreaterThanOrEqual(1);expect(m.zombies.length).toBeLessThanOrEqual(6);expect(m.zombies.every(z=>z.z<=-4)).toBe(true)}})
test('peti mengisi kantong sekali saja',()=>{const r=inRoom(),a=openCrate(r,0)
  expect(sum(a.scav!.bag)).toBe(sum(makeRoom(r).crates[0].loot));expect(openCrate(a,0)).toBe(a);expect(openCrate(a,9)).toBe(a)})
test('tertangkap: kantong hilang, kru jarah luka',()=>{const r=openCrate(inRoom(),0),n=caught(r)
  expect([n.phase,n.scav]).toEqual(['base',null]);expect(n.res).toEqual(r.res);expect(n.crew[0].hp).toBe(65);expect(caught(n)).toBe(n)})
test('kru terakhir tertangkap = kalah',()=>{const r=inRoom();r.crew=[{...r.crew[0],hp:10}];expect(caught(r).result).toBe('kalah')})
test('ruang berikutnya: lebih dalam, kantong dibawa, peti baru',()=>{const a=openCrate(inRoom(),0),n=nextRoom(a)
  expect([n.scav!.depth,n.scav!.opened]).toEqual([1,[]]);expect(n.scav!.bag).toEqual(a.scav!.bag)})
