// Satu file HTML untuk dibagikan (tanpa service worker). node scripts/single.mjs <keluaran>
import {build} from 'vite'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const out=await build({configFile:false,logLevel:'silent',
  plugins:[{name:'no-pwa',resolveId:id=>id==='virtual:pwa-register'?'\0pwa':null,load:id=>id==='\0pwa'?'export const registerSW=()=>{}':null}],
  build:{write:false,modulePreload:false,cssCodeSplit:false,rollupOptions:{input:'src/main.ts',output:{format:'iife',codeSplitting:false}}}})
const files=[out].flat()[0].output
const js=files.find(f=>f.type==='chunk').code,css=files.find(f=>f.fileName.endsWith('.css')).source
const bg=Object.fromEntries(readdirSync('public/bg').map(f=>[f.replace('.svg',''),'data:image/svg+xml;base64,'+readFileSync('public/bg/'+f).toString('base64')]))
writeFileSync(process.argv[2],`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Rumah Jalan</title>
<meta name="claude:search" content="Rumah Jalan adalah game bertahan hidup roguelite bergaya kartun 2D di Jakarta. Pemain memilih rute, menjarah, mengatur isi karavan, dan menghadapi zombie selama tujuh hari.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="app"></div>
<script>window.__BG=${JSON.stringify(bg)}</script><script>${js.replace(/<\/script/g,'<\\/script')}</script></body></html>`)
