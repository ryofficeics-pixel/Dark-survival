# Rumah Jalan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web game roguelite RV zombie 2.5D berlatar Jakarta, dimainkan di HP.

**Architecture:** `src/core` = logika murni (tanpa DOM, deterministik); `src/render` = PixiJS; `src/ui` = layar DOM; `src/save` = IndexedDB. UI memanggil fungsi core, lalu autosave.

**Tech Stack:** TypeScript, Vite, PixiJS 8, Vitest, vite-plugin-pwa, idb, fake-indexeddb, Playwright (Chromium terpasang).

**Spec:** `docs/superpowers/specs/2026-12-30-zombie-rv-roguelite-design.md`

## Global Constraints
- HP portrait (acuan 390×844); UI Bahasa Indonesia; teks ≥14px; target sentuh ≥44px.
- Run 7 hari, ±10 menit. Kru awal 2, maks 4; 6 penyintas. Grid 3×6. 8 modul. 5 lokasi. ±20 event.
- Resource: makanan, BBM, obat, amunisi, rongsokan.
- Tanpa backend, monetisasi, timer energi, login harian, loot box.
- Tanpa nama usaha/merek nyata; tanpa tile/gambar Google Maps; tanpa art dari game/postingan lain.
- Foto pihak ketiga hanya berlisensi bebas, dicatat di `public/CREDITS.md`.
- Acak hanya lewat RNG ber-seed di state.
- Commit diakhiri trailer atribusi sesi.

## Review Focus
1. App ditutup di tengah fase → lanjut persis di titik itu, tanpa reroll (Task 3, 6).
2. File cadangan rusak/versi asing → ditolak, save lama utuh (Task 6).
3. Ketuk ganda tombol → aksi sekali saja (Task 3, 8).
4. Semua kru mati saat menjarah → run berakhir, bukan lanjut ke malam (Task 3).
5. Storage tak tersedia (private mode) → game tetap jalan + peringatan (Task 6).

## Kontrak bersama (`src/core/types.ts`)
```ts
type Res = 'makanan'|'bbm'|'obat'|'amunisi'|'rongsokan'
type Bag = Record<Res, number>
type LocId = 'kotatua'|'monas'|'sunter'|'halim'|'ancol'
type ModId = 'kompor'|'ranjang'|'rak'|'posJaga'|'medis'|'kebun'|'barikade'|'panel'
type Task = 'jarah'|'jaga'|'istirahat'
type Phase = 'rute'|'jarah'|'base'|'malam'|'selesai'
interface Crew { id:string; hp:number; lapar:number; sifat:string; task:Task }
interface Placed { mod:ModId; x:number; y:number }   // x 0..2, y 0..5
interface Route { loc:LocId; jalan:'tol'|'macet'|'gang'; risiko:number; bbm:number }
interface Scavenge { loc:LocId; depth:number; bag:Bag; eventId:string }
interface Run { seed:number; rng:number; day:number; phase:Phase; res:Bag; crew:Crew[];
  grid:Placed[]; rvHp:number; routes:Route[]; scav:Scavenge|null; result:'menang'|'kalah'|null }
interface Meta { points:number; unlocked:string[]; runs:number }
interface SaveData { version:1; meta:Meta; run:Run|null }
```
Semua aksi: `(run: Run, ...) => Run` (tanpa mutasi). Aksi di fase yang salah mengembalikan `run` yang sama (objek identik).

---

### Task 1: Scaffold + RNG
**Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.gitignore`, `src/core/rng.ts`, `tests/rng.test.ts`
**Produces:** `next(state:number): [value:number, newState:number]` (mulberry32, value ∈ [0,1))
- [ ] Setup Vite TS + Vitest; script `dev`, `build`, `test`
- [ ] Test: `next(1)` dua kali sama; 1000 nilai semuanya `>=0 && <1`; seed 1 ≠ seed 2
- [ ] `npm test` → FAIL; implement; → PASS
- [ ] Commit

### Task 2: Konten + run baru
**Files:** `src/core/types.ts`, `src/core/content.ts`, `src/core/run.ts`, `tests/run.test.ts`
**Produces:** `newRun(seed:number, meta:Meta): Run`; `LOCATIONS`, `MODULES`, `SURVIVORS`, `EVENTS`
- [ ] Test: day=1, phase='rute', 2 kru hp 100 lapar 0, res `{makanan:6,bbm:10,obat:2,amunisi:8,rongsokan:5}`, rvHp 100, routes 2–3; 5 lokasi, 8 modul, 6 penyintas (id unik, tiap satu punya cerita), ≥20 event
- [ ] FAIL → implement → PASS
- [ ] Commit

### Task 3: Rute + jarah (push-your-luck)
**Files:** `src/core/route.ts`, `src/core/scavenge.ts`, `tests/scavenge.test.ts`
**Produces:** `pickRoute(run, i)`, `deeper(run)`, `goHome(run)`, `dangerAt(risiko, depth): number`
- `dangerAt = min(0.9, risiko + 0.12*depth)`; loot langkah ke-d ×`(1 + 0.35*d)`
- Gagal: kantong hilang, 1 kru `jarah` −35 hp, phase='base'
- `pickRoute` memotong BBM; BBM kurang → BBM 0 dan flag malam berat
- [ ] Test: bahaya naik tiap depth, maks 0.9; `goHome` memindah kantong ke res; gagal mengosongkan kantong; kru terakhir mati → phase 'selesai', result 'kalah'; `goHome` dua kali → kedua mengembalikan objek identik; `deeper` pada run hasil `JSON.parse(JSON.stringify(run))` memberi hasil sama; tanpa resource negatif
- [ ] FAIL → implement → PASS
- [ ] Commit

### Task 4: Base grid + kru
**Files:** `src/core/base.ts`, `tests/base.test.ts`
**Produces:** `place(run, mod, x, y)`, `move(run, from, to)`, `setTask(run, crewId, task)`, `recruit(run, id)`
- Biaya rongsokan per modul di `MODULES`
- [ ] Test: di luar 3×6 / sel terisi / rongsokan kurang → objek identik; biaya terpotong; `recruit` saat 4 kru → ditolak
- [ ] FAIL → implement → PASS
- [ ] Commit

### Task 5: Malam + akhir hari
**Files:** `src/core/night.ts`, `tests/night.test.ts`
**Produces:** `endDay(run): Run` (base→malam), `resolveNight(run): {run:Run; log:string[]}`, `runPoints(run): number`
- Serangan `= 10 + 6*day` (+8 bila BBM 0). Pertahanan `= 8*penjaga(amunisi>0) + 6*barikade + 4*posJaga bersebelahan dgn baris y=0 atau y=5 + 2*kru istirahat`
- Selisih positif mengurangi rvHp; tiap penjaga pakai 1 amunisi
- Tiap kru makan 1 makanan; kurang → lapar +1, hp −15
- `runPoints = day*10 + (menang?50:0)`
- [ ] Test: barikade menurunkan damage; amunisi 0 → penjaga tak berkontribusi; rvHp ≤0 → kalah; selesai hari 7 hidup → menang; selain itu day+1, phase 'rute'; simulasi 200 seed strategi sederhana → rasio menang 0.2–0.7
- [ ] FAIL → implement/tuning → PASS
- [ ] Commit

### Task 6: Meta + save di HP
**Files:** `src/core/meta.ts`, `src/save/store.ts`, `tests/save.test.ts`
**Produces:** `applyRunEnd(meta, run): Meta`, `nextUnlock(meta): {id:string; cost:number}|null`, `load(): Promise<SaveData>`, `save(d): Promise<boolean>`, `exportSave(d): string`, `importSave(text): SaveData` (throw bila tidak valid)
- IndexedDB DB `rumah-jalan`, key `save`
- [ ] Test: round-trip termasuk `scav` aktif; `importSave` menolak JSON rusak, `version:2`, field hilang, dan save lama tetap; `indexedDB` tak ada → `load` memberi data kosong, `save` → false; unlock terbuka saat poin cukup
- [ ] FAIL → implement → PASS
- [ ] Commit

### Task 7: Art + landmark Jakarta
**Files:** `public/bg/{kotatua,monas,sunter,halim,ancol}.{svg|webp}`, `public/CREDITS.md`, `src/render/{scene,rv,map}.ts`, `tests/assets.test.ts`
**Produces:** `showLocation(loc)`, `showRv(run, onCell:(x,y)=>void)`, `showMap(run, onPick:(i)=>void)`
- Coba foto Wikimedia Commons (CC0/CC-BY/CC-BY-SA) + grading apokaliptik; bila tidak bisa diunduh, ilustrasi SVG detail buatan sendiri dengan ciri asli: Monas (cawan, tugu obelisk, lidah api emas); Fatahillah (2 lantai, pedimen, menara kubah kecil, alun-alun batu); Ancol (dermaga, laut, palem); Sunter (danau, tepian, gedung); Halim (menara ATC, apron, hanggar)
- RV: isometrik 3×6. Peta: pesisir utara, posisi relatif 5 lokasi
- [ ] Test: tiap LocId punya file background; tiap foto tercatat di CREDITS
- [ ] Implement; screenshot 390×844 tiap scene, bandingkan dengan ciri di atas
- [ ] Commit; kirim screenshot ke user

### Task 8: Layar + alur
**Files:** `src/ui/{app,screens,style.css}`, `src/main.ts`, `e2e/run.spec.ts`
**Produces:** menu (Lanjut/Baru/Unlock/Cadangan), rute, jarah, base, malam, ringkasan ("hampir dapat X" + unlock berikutnya), peringatan bila `save` false
- Autosave setelah setiap aksi
- [ ] E2E (390×844): run baru → akhir run; reload saat jarah → kartu & kantong sama; ketuk ganda "Pulang" → resource bertambah sekali
- [ ] FAIL → implement → PASS
- [ ] Commit

### Task 9: PWA, SFX, rilis
**Files:** `vite.config.ts`, `src/ui/sfx.ts`, `public/icon-*.png`, `README.md`
- SFX WebAudio sintetis + tombol mute (tersimpan)
- [ ] E2E: setelah load pertama, offline → reload tetap jalan
- [ ] `npm test && npm run build` → PASS
- [ ] Commit, push
