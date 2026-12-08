async page => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  const cdp = await page.context().newCDPSession(page)
  const resize = async (width, height) => {
    await page.setViewportSize({ width, height })
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      mobile: true, width, height, deviceScaleFactor: 1,
      screenOrientation: { type: width > height ? 'landscapePrimary' : 'portraitPrimary', angle: width > height ? 90 : 0 },
    })
  }
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  await resize(390, 844)
  await page.goto('http://127.0.0.1:5188/?qa')
  await page.getByText('Xoay ngang để chơi').waitFor()
  await page.screenshot({ path: 'evidence/quan-1/11-doc.png', scale: 'css' })
  await resize(844, 390)
  await page.getByText('Xoay ngang để chơi').waitFor({ state: 'hidden' })
  await page.locator('main[data-ready=true] .world canvas[data-engine]').waitFor({ timeout: 45000 })
  await page.getByRole('button', { name: 'Bản đồ Quận 1' }).click()
  await page.getByRole('dialog', { name: 'Bản đồ khu vực Quận 1 cũ' }).waitFor()
  await page.screenshot({ path: 'evidence/quan-1/12-ban-do-ngang.png', scale: 'css' })
  await page.getByRole('button', { name: 'Đóng bản đồ' }).click()
  await page.getByRole('radio', { name: /Xe tay ga/ }).check()
  await page.getByRole('button', { name: /Bắt đầu/ }).click()
  await page.waitForTimeout(800)
  const pointFor = async (action, id) => {
    const box = await page.locator(`[data-control=${action}]`).boundingBox()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id }
  }
  const throttle = await pointFor('accelerate', 1)
  const steer = await pointFor('right', 2)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [throttle] })
  await page.waitForFunction(() => Number(document.querySelector('main').dataset.speed) > 1.5)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [throttle, steer] })
  await page.waitForFunction(() => Number(document.querySelector('main').dataset.heading) > 0.24)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  const brake = await pointFor('brake', 3)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [brake] })
  await page.waitForFunction(() => Number(document.querySelector('main').dataset.speed) < 0.12)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.getByRole('button', { name: 'Góc theo xe' }).click()
  await page.waitForFunction(() => document.querySelector('main').dataset.camera === 'rider')
  await page.waitForTimeout(250)
  await page.screenshot({ path: 'evidence/quan-1/13-xe-tay-ga-ngang.png', scale: 'css' })
  const state = await page.locator('main').evaluate(element => ({ ...element.dataset }))
  const frameTimes = await page.evaluate(() => new Promise(resolve => {
    const deltas = []
    let previous = performance.now()
    const collect = time => {
      if (time > previous) deltas.push(time - previous)
      if (deltas.length >= 90) resolve(deltas)
      else requestAnimationFrame(collect)
      previous = time
    }
    requestAnimationFrame(collect)
  }))
  if (errors.length || state.vehicle !== 'scooter') throw new Error(errors.join(' | ') || 'Không chọn được xe tay ga')
  frameTimes.sort((left, right) => left - right)
  return { state, viewport: '844×390', p50FrameMs: frameTimes[45], p95FrameMs: frameTimes[85], consoleErrors: errors.length }
}
