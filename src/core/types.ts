export type Res = 'makanan'|'bbm'|'obat'|'amunisi'|'rongsokan'
export type Bag = Record<Res, number>
export type LocId = 'kotatua'|'monas'|'sunter'|'halim'|'ancol'
export type ModId = 'kompor'|'ranjang'|'rak'|'posJaga'|'medis'|'kebun'|'barikade'|'panel'
export type Task = 'jarah'|'jaga'|'istirahat'
export type Phase = 'rute'|'jarah'|'base'|'malam'|'selesai'
export interface Crew { id:string; hp:number; lapar:number; sifat:string; task:Task }
export interface Placed { mod:ModId; x:number; y:number }
export interface Cell { x:number; y:number }
export interface Route { loc:LocId; jalan:'tol'|'macet'|'gang'; risiko:number; bbm:number }
export interface Scavenge { loc:LocId; risiko:number; depth:number; bag:Bag; eventId:string; opened?:number[] }
export interface Run { seed:number; rng:number; day:number; phase:Phase; res:Bag; crew:Crew[];
  grid:Placed[]; rvHp:number; routes:Route[]; scav:Scavenge|null; result:'menang'|'kalah'|null;
  offer:string|null; mods:ModId[]; recruits:string[] }
export interface Meta { points:number; unlocked:string[]; runs:number }
export interface SaveData { version:1; meta:Meta; run:Run|null }
