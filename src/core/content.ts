import type {Bag,LocId,ModId} from './types'
export const LOCATIONS:Record<LocId,{nama:string;x:number;y:number}>={
  kotatua:{nama:'Kota Tua',x:.36,y:.2},ancol:{nama:'Ancol',x:.55,y:.08},sunter:{nama:'Danau Sunter',x:.76,y:.27},
  monas:{nama:'Monas',x:.42,y:.46},halim:{nama:'Halim',x:.78,y:.82}}
export const MODULES:Record<ModId,{nama:string;biaya:number;ikon:string;efek:string}>={
  barikade:{nama:'Barikade',biaya:3,ikon:'🛡️',efek:'Pertahanan +6'},
  posJaga:{nama:'Pos Jaga',biaya:4,ikon:'🔭',efek:'+4 pertahanan di baris ujung'},
  ranjang:{nama:'Ranjang',biaya:3,ikon:'🛏️',efek:'Istirahat memulihkan lebih banyak'},
  kompor:{nama:'Kompor',biaya:4,ikon:'🍳',efek:'Hemat 1 makanan/malam'},
  rak:{nama:'Rak',biaya:2,ikon:'📦',efek:'Hasil jarahan +10%'},
  medis:{nama:'Meja Medis',biaya:5,ikon:'➕',efek:'1 obat: rawat yang terluka'},
  kebun:{nama:'Kebun',biaya:5,ikon:'🌱',efek:'+1 makanan/malam'},
  panel:{nama:'Panel Surya',biaya:6,ikon:'☀️',efek:'+1 BBM/malam'}}
export const STARTERS=[{id:'raka',nama:'Wongso',sifat:'pemulung'},{id:'maya',nama:'Maya',sifat:'penembak'}]
export const SURVIVORS=[
  {id:'sari',nama:'Sari',sifat:'perawat',cerita:'Perawat yang meninggalkan IGD terakhir saat listrik padam.'},
  {id:'dewi',nama:'Dewi',sifat:'koki',cerita:'Pemilik warung kecil; masih menyimpan sendok sayur ibunya.'},
  {id:'agus',nama:'Agus',sifat:'montir',cerita:'Montir bengkel pinggir rel. Mesin apa pun ia dengarkan dulu.'},
  {id:'tono',nama:'Pak Tono',sifat:'petani',cerita:'Penjaga kebun kota yang menyelipkan benih di saku kemeja.'},
  {id:'lina',nama:'Lina',sifat:'penembak',cerita:'Atlet panahan yang belajar menembak dalam semalam.'},
  {id:'bimo',nama:'Bimo',sifat:'pemulung',cerita:'Kurir motor yang hafal semua gang dari utara sampai selatan.'}]
type Ev={id:string;loc:LocId;teks:string;loot:Partial<Bag>}
const ev=(loc:LocId,list:[string,Partial<Bag>][]):Ev[]=>list.map(([teks,loot],i)=>({id:loc+i,loc,teks,loot}))
export const EVENTS:Ev[]=[
  ...ev('kotatua',[['Gudang tua berbau rempah. Peti-peti belum dibuka.',{makanan:2,rongsokan:1}],['Sepeda ontel berserakan di alun-alun.',{rongsokan:3}],['Lemari obat di ruang pamer terkunci.',{obat:2}],['Truk pasukan terparkir di balik museum.',{amunisi:4}]]),
  ...ev('monas',[['Tenda darurat di taman, sebagian masih utuh.',{obat:1,makanan:2}],['Pos pengamanan kosong di gerbang.',{amunisi:4,rongsokan:1}],['Bus wisata terguling, bagasi terbuka.',{makanan:2,rongsokan:2}],['Mobil dinas dengan tangki setengah penuh.',{bbm:4}]]),
  ...ev('sunter',[['Perahu di tepi danau menyimpan jeriken.',{bbm:3,rongsokan:1}],['Rumah panggung dengan dapur lengkap.',{makanan:3}],['Bengkel kecil, rolling door setengah turun.',{rongsokan:4}],['Klinik di ruko, kaca depan pecah.',{obat:2}]]),
  ...ev('halim',[['Hanggar gelap. Drum avtur berjajar.',{bbm:5}],['Kargo belum sempat diterbangkan.',{makanan:3,obat:1}],['Gudang senjata penjaga bandara.',{amunisi:6}],['Kereta bagasi penuh suku cadang.',{rongsokan:4}]]),
  ...ev('ancol',[['Kios pantai, rak mi instan masih ada.',{makanan:3}],['Kapal kecil di dermaga, tangkinya terisi.',{bbm:3,rongsokan:1}],['Pos penyelamat dengan kotak P3K.',{obat:2,rongsokan:1}],['Kontainer terdampar, segelnya putus.',{amunisi:3,rongsokan:3}]])]
export const UNLOCKS=[{id:'medis',cost:20},{id:'kebun',cost:60},{id:'cat-merah',cost:100},{id:'panel',cost:150},{id:'cat-hijau',cost:220}]
