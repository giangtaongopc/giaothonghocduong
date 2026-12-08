async page => {
  const errors = []
  const failedRequests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', response => { if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`) })
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === this.context.destination && !window.gameAnalyser) {
        window.gameAnalyser = this.context.createAnalyser()
        connect.call(this, window.gameAnalyser)
      }
      return connect.call(this, destination, ...args)
    }
  })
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
  const screenshot = (name) => page.screenshot({ path: `evidence/quan-1/${name}.png`, scale: 'css' })
  const hasSignal = () => page.evaluate(() => {
    const analyser = window.gameAnalyser
    if (!analyser) return false
    const samples = new Float32Array(analyser.fftSize)
    analyser.getFloatTimeDomainData(samples)
    return samples.some(sample => Math.abs(sample) > 0.0005)
  })

  await page.setViewportSize(viewport)
  await page.goto('http://127.0.0.1:5188/?qa')
  await page.locator('main[data-ready=true] .world canvas[data-engine]').waitFor({ timeout: 45_000 })
  assert(!(await page.locator('.map-fallback').count()), 'Cảnh WebGL chưa mở được')
  assert(!(await page.evaluate(() => Boolean(window.gameAnalyser))), 'AudioContext chạy trước cử chỉ')
  await screenshot('01-khoi-hanh')
  await named('Bản đồ Quận 1').click()
  await page.getByRole('dialog', { name: 'Bản đồ khu vực Quận 1 cũ' }).waitFor()
  await screenshot('02-ban-do-quan-1')
  await named('Đóng bản đồ').click()
  await begin()
  await page.waitForFunction(() => window.gameAnalyser?.context.state === 'running')
  await page.keyboard.press('b')
  assert(await hasSignal(), 'Chuông không phát tín hiệu Web Audio')
  await named('Tắt âm thanh').click()
  await page.waitForTimeout(280)
  await page.keyboard.press('b')
  assert(!(await hasSignal()), 'Âm thanh vẫn phát khi đã tắt')
  await named('Bật âm thanh').click()
  await screenshot('03-xuat-phat')
  await page.keyboard.press('c')
  await wait('camera', '=', 'rider')
  await page.waitForTimeout(300)
  await screenshot('04-goc-nguoi-lai')
  await page.keyboard.press('p')
  await page.getByRole('dialog', { name: 'Bản đồ' }).waitFor()
  await page.waitForTimeout(500)
  await screenshot('05-dien-thoai')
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
  await screenshot('06-nhuong-xe-tai')
  await wait('truck', '=', 'leaving')
  await page.keyboard.up('s')
  await page.keyboard.down('w')
  await wait('z', '<', 6.75)
  await page.keyboard.down('d')
  await wait('heading', '>', 1.48)
  await page.keyboard.up('d')

  // Nudge steering to stay in the eastbound lane across browsers with different frame rates.
  const routeDeadline = Date.now() + 105000
  let crossedDongKhoi = false
  while (Date.now() < routeDeadline) {
    const { heading, x, z, screen, mission } = await state()
    const px = Number(x)
    if (px >= 292.9 || !screen.includes('ride')) break
    if (mission === 'school' && !crossedDongKhoi) {
      crossedDongKhoi = true
      await screenshot('07-dong-khoi')
    }
    const lookAhead = Math.min(px + 18, 294.9)
    const pathZ = lookAhead < 178 ? 2.2 : lookAhead < 235 ? 2.2 - (lookAhead - 178) * 1.4 / 57 : 0.8 - (lookAhead - 235) * 7 / 59.9
    const expected = Math.atan2(lookAhead - px, Number(z) - pathZ)
    if (Number(heading) < expected - 0.065) await page.keyboard.press('d', { delay: 44 })
    else if (Number(heading) > expected + 0.065) await page.keyboard.press('a', { delay: 44 })
    else await page.waitForTimeout(68)
  }
  await page.keyboard.up('w')
  await page.keyboard.down('s')
  await page.getByRole('heading', { name: 'Đã đến trường' }).waitFor({ timeout: 15_000 })
  await page.keyboard.up('s')
  const arrival = await state()
  assert(crossedDongKhoi && arrival.mission === 'complete' && Number(arrival.x) >= 292.5 && Number(arrival.speed) <= 0.12, 'Chưa qua Đồng Khởi và dừng trước cổng trường')
  await screenshot('08-den-truong')
  const slider = page.getByRole('slider', { name: 'Thời điểm phát lại' })
  await slider.fill('13')
  await page.waitForTimeout(350)
  await screenshot('09-phan-tich')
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
  await screenshot('10-va-cham')

  assert(errors.length === 0, `Lỗi console: ${errors.join(' | ')}`)
  assert(failedRequests.length === 0, `Tài nguyên lỗi: ${failedRequests.join(' | ')}`)
  return { arrival, unsafe: await state(), consoleErrors: errors.length, failedRequests: failedRequests.length }
}
