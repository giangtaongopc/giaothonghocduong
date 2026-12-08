async page => {
  const errors = []
  const failedRequests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', response => { if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`) })
  const viewport = { width: 1280, height: 720 }
  const state = () => page.locator('main').evaluate(element => ({ ...element.dataset, screen: element.className }))
  const wait = (key, comparison, value) => page.waitForFunction(([field, operation, expected]) => {
    const main = document.querySelector('main')
    const actual = main?.dataset[field]
    if (operation === '=') return actual === expected
    return operation === '<' ? Number(actual) < expected : Number(actual) > expected
  }, [key, comparison, value], { timeout: 65_000 })
  const assert = (condition, text) => { if (!condition) throw new Error(text) }
  const named = (name) => page.getByRole('button', { name })
  const begin = () => named(/Bắt đầu hành trình/).click()
  const screenshot = (name) => page.screenshot({ path: `evidence/${name}.png`, scale: 'css' })

  await page.setViewportSize(viewport)
  await page.goto('http://127.0.0.1:5188/?qa')
  await page.locator('main[data-ready=true] .world canvas[data-engine]').waitFor({ timeout: 45_000 })
  assert(!(await page.locator('.map-fallback').count()), 'Cảnh WebGL chưa mở được')
  await screenshot('01-khoi-hanh')
  await begin()
  await page.waitForTimeout(300)
  await screenshot('02-theo-xe')
  await page.keyboard.press('c')
  await wait('camera', '=', 'rider')
  await page.waitForTimeout(300)
  await screenshot('03-goc-nguoi-lai')
  await page.keyboard.press('p')
  await page.getByRole('dialog', { name: 'Bản đồ' }).waitFor()
  await page.waitForTimeout(500)
  await screenshot('04-dien-thoai')
  await named('An toàn').click()
  await page.getByRole('heading', { name: 'Ghi nhớ an toàn' }).waitFor()
  await named('Cất điện thoại').click()
  await page.keyboard.press('c')
  await page.keyboard.down('w')
  await wait('speed', '>', 0.4)
  await page.keyboard.press('p')
  await page.getByText(/Hãy dừng hẳn ở nhà/).waitFor()
  assert(!(await page.getByRole('dialog').count()), 'Điện thoại mở khi xe đang chạy')
  await wait('z', '<', 27.3)
  await page.keyboard.up('w')
  await page.keyboard.down('s')
  await wait('speed', '<', 0.12)
  await wait('truck', '=', 'turning')
  await screenshot('05-nhuong-xe-tai')
  await wait('truck', '=', 'leaving')
  await page.keyboard.up('s')
  await page.keyboard.down('w')
  await wait('z', '<', 6.75)
  await page.keyboard.down('d')
  await wait('heading', '>', 1.48)
  await page.keyboard.up('d')

  // Nudge steering to stay in the eastbound lane across browsers with different frame rates.
  const routeDeadline = Date.now() + 30000
  while (Date.now() < routeDeadline) {
    const { heading, x, z, screen } = await state()
    if (Number(x) >= 43.8 || !screen.includes('ride')) break
    const expected = Math.PI / 2 + (3 - Number(z)) * 0.10
    if (Number(heading) < expected - 0.09) await page.keyboard.press('d', { delay: 48 })
    else if (Number(heading) > expected + 0.09) await page.keyboard.press('a', { delay: 48 })
    else await page.waitForTimeout(55)
  }
  await page.keyboard.up('w')
  await page.keyboard.down('s')
  await page.getByRole('heading', { name: 'Đã đến trường' }).waitFor({ timeout: 15_000 })
  await page.keyboard.up('s')
  const arrival = await state()
  assert(Number(arrival.x) >= 43.4 && Number(arrival.speed) <= 0.12, 'Chưa dừng xe trong khu vực cổng trường')
  const slider = page.getByRole('slider', { name: 'Thời điểm phát lại' })
  await slider.fill('13')
  await page.waitForTimeout(350)
  await screenshot('06-phan-tich')
  await page.getByRole('checkbox', { name: 'Vùng khuất' }).uncheck()
  await page.getByRole('checkbox', { name: 'Vùng khuất' }).check()
  await named('Tài xế tải').click()
  await wait('camera', '=', 'truck')
  await named('Phát lại hành trình').click()
  await page.waitForTimeout(600)
  assert(Number(await slider.inputValue()) > 13, 'Replay chưa tiến thời gian')
  await named('Tạm dừng phát lại').click()
  await named('Phân tích').click()

  // Drive a separate unsafe run into the truck from the real start point.
  await named('Chơi lại').click()
  await page.keyboard.down('w')
  await wait('speed', '>', 2.5)
  const contactDeadline = Date.now() + 25000
  while (Date.now() < contactDeadline) {
    const { x, heading, screen } = await state()
    if (!screen.includes('ride')) break
    const target = Math.max(-0.45, Math.min(0.45, (1.15 - Number(x)) * 0.33))
    if (Number(heading) < target - 0.055) await page.keyboard.press('d', { delay: 45 })
    else if (Number(heading) > target + 0.055) await page.keyboard.press('a', { delay: 45 })
    else await page.waitForTimeout(48)
  }
  await page.getByRole('heading', { name: 'Dừng mô phỏng để xem lại' }).waitFor({ timeout: 35_000 })
  await page.keyboard.up('w')
  await page.getByText('Xe của bạn chạm vào thân xe tải trong mô phỏng.').waitFor()
  await screenshot('07-va-cham')

  assert(errors.length === 0, `Lỗi console: ${errors.join(' | ')}`)
  assert(failedRequests.length === 0, `Tài nguyên lỗi: ${failedRequests.join(' | ')}`)
  return { arrival, unsafe: await state(), consoleErrors: errors.length, failedRequests: failedRequests.length }
}
