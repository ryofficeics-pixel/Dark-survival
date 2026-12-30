import {openDB} from 'idb'
import type {SaveData} from '../core/types'
import {emptyMeta} from '../core/run'
export const emptySave=():SaveData=>({version:1,meta:emptyMeta(),run:null})
const db=()=>openDB('rumah-jalan',1,{upgrade(d){d.createObjectStore('kv')}})
function valid(d:any):d is SaveData{
  const m=d?.meta,r=d?.run
  return d?.version===1&&typeof m?.points==='number'&&typeof m.runs==='number'&&Array.isArray(m.unlocked)&&
    (r===null||(!!r&&['seed','rng','day','rvHp'].every(k=>typeof r[k]==='number')&&typeof r.phase==='string'&&!!r.res&&
    ['crew','grid','routes','mods','recruits'].every(k=>Array.isArray(r[k]))))
}
export async function load():Promise<SaveData>{
  try{const d=await(await db()).get('kv','save');return valid(d)?d:emptySave()}catch{return emptySave()}
}
export async function save(d:SaveData):Promise<boolean>{
  try{await(await db()).put('kv',d,'save');return true}catch{return false}
}
export const exportSave=(d:SaveData)=>JSON.stringify(d)
export function importSave(text:string):SaveData{
  const d=JSON.parse(text);if(!valid(d))throw new Error('File cadangan tidak valid');return d
}
