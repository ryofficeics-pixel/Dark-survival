import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'e2e',use:{baseURL:'http://localhost:4173',viewport:{width:390,height:844},hasTouch:true,trace:'off',
  launchOptions:{executablePath:'/opt/pw-browsers/chromium'}},webServer:{command:'npx vite preview --port 4173 --strictPort',port:4173,reuseExistingServer:false}})
