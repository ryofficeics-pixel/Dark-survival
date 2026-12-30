import {test,expect,Page} from '@playwright/test'
const errors:string[]=[]
const open=async(p:Page)=>{p.on('pageerror',e=>errors.push(e.message));await p.goto('/');await p.getByRole('button',{name:'Perjalanan baru'}).click()}
const wait=(p:Page)=>p.waitForTimeout(320)
test('reload saat jarah tetap sama, Pulang ganda dihitung sekali',async({page})=>{
  await open(page);await page.locator('button.route').first().click();await wait(page)
  const card=await page.getByTestId('card').textContent(),res=await page.locator('.res').first().textContent()
  await page.reload();await page.getByRole('button',{name:/^Lanjut — Hari/}).click()
  await expect(page.getByTestId('card')).toHaveText(card!);await expect(page.locator('.res').first()).toHaveText(res!)
  await page.getByRole('button',{name:'Pulang'}).dblclick()
  await expect(page.locator('.res').first()).toHaveText(res!);await expect(page.getByTestId('scene')).toBeVisible()
})
test('run sampai akhir',async({page})=>{
  await open(page)
  for(let i=0;i<40;i++){
    if(await page.getByTestId('summary').count())break
    const b=page.locator('button.route').first().or(page.getByRole('button',{name:'Pulang'})).or(page.getByRole('button',{name:'Tidur: hadapi malam'})).or(page.getByRole('button',{name:'Bertahan'}))
    await b.first().click();await wait(page)
  }
  await expect(page.getByTestId('summary')).toBeVisible();await expect(page.getByText(/Hampir dapat|Semua sudah/)).toBeVisible()
  expect(errors).toEqual([])
})
test('offline setelah load pertama',async({page,context})=>{
  await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload()
  await context.setOffline(true);await page.reload();await expect(page.getByRole('heading',{name:'Rumah Jalan'})).toBeVisible()
})
test('kanvas tetap tampil setelah render ulang',async({page})=>{
  await open(page);await expect(page.getByTestId('scene')).toBeVisible()
  await page.locator('button.route').first().click();await wait(page);await page.getByRole('button',{name:'Pulang'}).click();await wait(page)
  await expect(page.getByTestId('scene')).toBeVisible()
  await page.getByRole('button',{name:/Barikade/}).click();await expect(page.getByTestId('scene')).toBeVisible()
})
test('mulai baru saat ada perjalanan: konfirmasi di halaman',async({page})=>{
  await open(page);await page.getByRole('button',{name:'☰'}).click()
  await page.getByRole('button',{name:'Perjalanan baru'}).click()
  await page.getByRole('button',{name:'Ketuk lagi: hapus perjalanan lama'}).click()
  await expect(page.getByText('Pilih rute')).toBeVisible()
})
