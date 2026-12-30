import {test,expect} from 'vitest'
import {face} from '../src/render/mood'
const base={hp:100,danger:false,happy:false,scene:'jalan' as const,t:1}
test('ekspresi mengikuti keadaan, prioritas takut > senang > sakit',()=>{
  expect(face(base).mood).toBe('biasa');expect(face({...base,hp:40}).mood).toBe('sakit')
  expect(face({...base,hp:40,happy:true}).mood).toBe('senang');expect(face({...base,happy:true,danger:true}).mood).toBe('serius')
  expect(face({...base,hp:40,danger:true}).mood).toBe('takut')
  expect(face({...base,scene:'tidur'}).mood).toBe('tidur')})
test('berkedip sesekali; tidur tidak berkedip',()=>{const at=(t:number)=>face({...base,t}).blink
  const frames=Array.from({length:400},(_,i)=>at(i*.02));const closed=frames.filter(Boolean).length
  expect(closed).toBeGreaterThan(0);expect(closed).toBeLessThan(40);expect(face({...base,scene:'tidur',t:0}).blink).toBe(false)})
test('mulut bergerak saat takut/senang, diam saat biasa',()=>{const set=(o:object)=>new Set([0,.1,.2,.3,.4].map(t=>face({...base,...o,t}).open))
  expect(set({danger:true}).size).toBe(2);expect(set({happy:true}).size).toBe(2);expect(set({}).size).toBe(1)})
test('lawan zombie: serius, gigi terkatup berubah',()=>{expect(new Set([0,.1,.2,.3,.4].map(t=>face({...base,danger:true,t}).open)).size).toBe(2)})
