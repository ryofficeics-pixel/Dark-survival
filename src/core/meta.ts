import type {Meta,Run} from './types'
import {UNLOCKS} from './content'
import {runPoints} from './night'
export function applyRunEnd(meta:Meta,run:Run):Meta{
  const points=meta.points+runPoints(run)
  return {points,runs:meta.runs+1,unlocked:UNLOCKS.filter(u=>points>=u.cost).map(u=>u.id)}
}
export const nextUnlock=(m:Meta)=>UNLOCKS.find(u=>m.points<u.cost)??null
