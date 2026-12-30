import './ui/style.css'
import {start} from './ui/app'
import {registerSW} from 'virtual:pwa-register'
registerSW({immediate:true})
start(document.getElementById('app')!)
