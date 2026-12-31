import {test,expect} from 'vitest'
import {slowDevice} from '../src/render/quality'
test('efek dimatikan hanya jika frame lambat terus-menerus',()=>{
  expect(slowDevice(Array(30).fill(.016))).toBe(false)
  expect(slowDevice(Array(30).fill(.07))).toBe(true)
  expect(slowDevice([...Array(28).fill(.016),.5,.5])).toBe(false)
  expect(slowDevice(Array(5).fill(.2))).toBe(false)})
