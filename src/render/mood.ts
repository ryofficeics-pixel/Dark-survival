export type Mood='biasa'|'senang'|'takut'|'sakit'|'tidur'
export interface Face{mood:Mood;blink:boolean;open:boolean}
export function face(o:{hp:number;danger:boolean;happy:boolean;scene:'jalan'|'tidur';t:number}):Face{
  const mood:Mood=o.scene==='tidur'?'tidur':o.danger?'takut':o.happy?'senang':o.hp<50?'sakit':'biasa'
  return {mood,blink:mood!=='tidur'&&o.t%3.4<.14,open:(mood==='takut'||mood==='senang')&&Math.floor(o.t*7)%2===0}
}
