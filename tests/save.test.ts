import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {load,save,exportSave,importSave,emptySave} from '../src/save/store'
import {applyRunEnd,nextUnlock} from '../src/core/meta'
import {newRun,emptyMeta} from '../src/core/run'
import {pickRoute} from '../src/core/route'
const data=()=>({version:1 as const,meta:emptyMeta(),run:pickRoute(newRun(3,emptyMeta()),0)})
test('round-trip termasuk jarah aktif',async()=>{const d=data();expect(await save(d)).toBe(true);expect(await load()).toEqual(d);expect(importSave(exportSave(d))).toEqual(d)})
test('impor rusak ditolak, save lama utuh',async()=>{const d=data();await save(d)
  for(const t of ['{','{"version":2,"meta":{},"run":null}','{"version":1}','{"version":1,"meta":{"points":0,"unlocked":[],"runs":0},"run":{"day":1}}'])expect(()=>importSave(t)).toThrow()
  expect(await load()).toEqual(d)})
test('tanpa indexedDB',async()=>{const k=globalThis.indexedDB;(globalThis as any).indexedDB=undefined
  expect(await load()).toEqual(emptySave());expect(await save(data())).toBe(false);globalThis.indexedDB=k})
test('unlock saat poin cukup',()=>{const r={...newRun(1,emptyMeta()),day:3}
  const m=applyRunEnd(emptyMeta(),r);expect(m).toEqual({points:30,unlocked:['medis'],runs:1});expect(nextUnlock(m)).toEqual({id:'kebun',cost:60})})
