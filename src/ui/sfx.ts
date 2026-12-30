let ctx:AudioContext|null=null
export let muted=(()=>{try{return localStorage.getItem('mute')==='1'}catch{return false}})()
export function toggleMute(){muted=!muted;try{localStorage.setItem('mute',muted?'1':'0')}catch{}}
export function sfx(kind:'tap'|'loot'|'hurt'|'night'){
  if(muted)return
  try{
    ctx??=new AudioContext();const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
    const [f0,f1,d,type]=({tap:[420,520,.06,'square'],loot:[500,990,.18,'triangle'],hurt:[220,60,.35,'sawtooth'],night:[110,70,.6,'sawtooth']} as const)[kind]
    o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d)
    g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d)
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)
  }catch{}
}
