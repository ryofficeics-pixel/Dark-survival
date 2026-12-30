import {defineConfig} from 'vite'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig({
  base:'./',
  plugins:[VitePWA({registerType:'autoUpdate',
    workbox:{globPatterns:['**/*.{js,css,html,svg,png}']},
    manifest:{name:'Rumah Jalan',short_name:'Rumah Jalan',lang:'id',display:'standalone',orientation:'portrait',background_color:'#12151f',theme_color:'#12151f',
      icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'}]}})],
  test:{include:['tests/**/*.test.ts']}
} as any)
