import {test,expect} from 'vitest'
import {existsSync,readFileSync} from 'node:fs'
import {LOCATIONS} from '../src/core/content'
test('tiap lokasi punya background',()=>{for(const id of Object.keys(LOCATIONS))expect(existsSync(`public/bg/${id}.svg`)).toBe(true)
  expect(readFileSync('public/CREDITS.md','utf8')).toContain('buatan sendiri')})
