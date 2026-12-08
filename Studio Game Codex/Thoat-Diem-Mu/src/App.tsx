import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bike, Camera, ChevronRight, CircleHelp, Flag, Grip, Map, MapPin, Pause, Play, RotateCcw, Shield, Smartphone, X } from 'lucide-react'
import { useDrivingInput, type Control } from './input'
import { FIXED_STEP, WORLD, canUsePhone, createSimulation, getAnalysis, tick } from './simulation'
import { CourseMap } from './CourseMap'
import type { CameraMode, ViewFrame, PhoneTab } from './view'

const Scene = lazy(() => import('./Scene'))
const INITIAL_SEED = 42
const QA = new URLSearchParams(location.search).has('qa')
const BOOT_STATE = createSimulation('bicycle', INITIAL_SEED)
type Vehicle = Parameters<typeof createSimulation>[0] & string
type Simulation = ReturnType<typeof createSimulation>
type Screen = 'start' | 'ride' | 'review'

const choices = [
  { key: 'bicycle', title: 'Xe đạp', detail: 'Vai học sinh · Đạp xe đến trường', Icon: Bike },
  { key: 'scooter', title: 'Xe tay ga', detail: 'Vai phụ huynh trưởng thành · Đến cổng trường', Icon: Grip },
] as const

const riskText = {
  clear: '', approach: 'Xe tải sắp rẽ. Giảm tốc và giữ khoảng cách.',
  blind: 'Bạn đang ở trong vùng khuất của xe tải.',
  sweep: 'Bạn đang ở trong vùng thân xe quét qua khi rẽ.',
  collision: 'Đã xảy ra va chạm.',
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function MapFallback({ sample, ready }: { sample: ViewFrame; ready: () => void }) {
  useEffect(ready, [ready])
  return <div className="map-fallback"><CourseMap sample={sample} /><span>Chế độ bản đồ 2D</span></div>
}

export function App() {
  const simulation = useRef(BOOT_STATE)
  const frame = useRef<ViewFrame>(BOOT_STATE)
  const [hud, setHud] = useState(BOOT_STATE)
  const [vehicle, setVehicle] = useState<Vehicle>('bicycle')
  const [screen, setScreen] = useState<Screen>('start')
  const [ready, setReady] = useState(false)
  const [camera, setCamera] = useState<CameraMode>('follow')
  const [phone, setPhone] = useState<PhoneTab | null>(null)
  const [help, setHelp] = useState(false)
  const [message, setMessage] = useState('')
  const [replayPlaying, setReplayPlaying] = useState(false)
  const [replayTime, setReplayTime] = useState(0)
  const [layers, setLayers] = useState({ blind: true, sweep: true })
  const notifyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const replay = hud.replay
  const replayEnd = replay.at(-1)?.time ?? 0
  const sceneReady = useCallback(() => setReady(true), [])

  const toggleCamera = useCallback(() => {
    setCamera(previous => previous === 'follow' ? 'rider' : 'follow')
  }, [])

  const togglePhone = useCallback(() => {
    if (phone) { setPhone(null); return }
    if (canUsePhone(simulation.current)) setPhone('map')
    else {
      clearTimeout(notifyTimer.current)
      setMessage('Hãy dừng hẳn ở nhà, cổng trường hoặc ô dừng ven đường để mở điện thoại.')
      notifyTimer.current = setTimeout(() => setMessage(''), 4200)
    }
  }, [phone])

  const input = useDrivingInput(screen === 'ride' && !help, toggleCamera, togglePhone)
  const readInput = useRef(input.read)

  useEffect(() => { readInput.current = input.read })
  useEffect(() => () => clearTimeout(notifyTimer.current), [])

  useEffect(() => {
    if (screen !== 'ride' || phone || help) return
    let id = 0
    let previous = performance.now()
    let accumulated = 0
    let lastHud = 0
    const landscapeOnly = matchMedia('(orientation: portrait) and (pointer: coarse)')
    function next(now: number) {
      if (!document.hidden && !landscapeOnly.matches) {
        accumulated += Math.min((now - previous) / 1000, 0.12)
        const controls = readInput.current()
        while (accumulated >= FIXED_STEP && simulation.current.stage === 'ride') {
          simulation.current = tick(simulation.current, controls)
          accumulated -= FIXED_STEP
        }
        frame.current = simulation.current
        if (now - lastHud > 90) { setHud(simulation.current); lastHud = now }
      } else accumulated = 0
      previous = now
      if (simulation.current.stage === 'ride') id = requestAnimationFrame(next)
      else {
        const end = simulation.current
        setHud(end)
        setReplayTime(end.replay.at(-1)?.time ?? 0)
        setCamera('analysis')
        setScreen('review')
      }
    }
    id = requestAnimationFrame(next)
    return () => cancelAnimationFrame(id)
  }, [screen, phone, help])

  useEffect(() => {
    if (screen !== 'review') return
    frame.current = replay.findLast(sample => sample.time <= replayTime) ?? hud
  }, [screen, replay, replayTime, hud])

  useEffect(() => {
    if (!replayPlaying) return
    let id = 0
    let previous = performance.now()
    function next(now: number) {
      const elapsed = Math.min((now - previous) / 1000, 0.1)
      previous = now
      setReplayTime(current => Math.min(current + elapsed, replayEnd))
      id = requestAnimationFrame(next)
    }
    id = requestAnimationFrame(next)
    return () => cancelAnimationFrame(id)
  }, [replayPlaying, replayEnd])

  useEffect(() => {
    if (replayPlaying && replayTime >= replayEnd) setReplayPlaying(false)
  }, [replayPlaying, replayTime, replayEnd])

  function begin(selected: Vehicle) {
    const fresh = createSimulation(selected, INITIAL_SEED)
    simulation.current = fresh
    frame.current = fresh
    setHud(fresh)
    setCamera('follow')
    setPhone(null)
    setMessage('')
    setReplayPlaying(false)
    setReplayTime(0)
    setScreen('ride')
  }

  function backToStart() {
    begin(vehicle)
    setScreen('start')
  }

  const activeFrame = screen === 'review' ? (replay.findLast(sample => sample.time <= replayTime) ?? hud) : hud
  const analysis = screen === 'review' ? getAnalysis(hud) : null
  const atTurn = hud.player.z < 28 && hud.player.x < 12
  const headingToSchool = hud.player.x >= 12
  const objective = headingToSchool ? 'Dừng hẳn trước cổng trường' : atTurn ? 'Quan sát xe tải và rẽ phải ở ngã tư' : 'Đi thẳng về phía ngã tư'

  function hold(action: Control, label: string, Icon: typeof ArrowUp) {
    return <button type="button" className={`hold ${action}`} aria-label={label} data-control={action}
      onPointerDown={event => {
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        input.pointers.current.set(event.pointerId, action)
      }}
      onPointerUp={event => input.pointers.current.delete(event.pointerId)}
      onPointerCancel={event => input.pointers.current.delete(event.pointerId)}
      onLostPointerCapture={event => input.pointers.current.delete(event.pointerId)}>
      <Icon size={20} /> <span>{label}</span>
    </button>
  }

  const fallback = <MapFallback key={vehicle} sample={activeFrame} ready={sceneReady} />

  return <main className={`game ${screen}`} data-ready={ready} {...QA ? {
    'data-x': hud.player.x, 'data-z': hud.player.z, 'data-heading': hud.player.heading,
    'data-speed': hud.player.speed, 'data-time': hud.time, 'data-truck': hud.truck.status, 'data-risk': hud.risk,
    'data-vehicle': vehicle, 'data-camera': camera,
  } : {}}>
    <div className="world" aria-label="Khu phố 3D">
      <SceneBoundary fallback={fallback}>
        <Suspense fallback={<div className="loading" role="status">Đang dựng khu phố…</div>}>
          <Scene frame={frame} vehicle={vehicle} signal={activeFrame.signal} mode={screen === 'start' ? 'intro' : camera}
            phone={phone} setPhone={setPhone} layers={screen === 'review' ? layers : null} onReady={sceneReady} />
        </Suspense>
      </SceneBoundary>
    </div>
    <header className="game-header">
      <div className="brand"><span className="brand-icon"><Shield size={21} strokeWidth={2.5} /></span><div><span>GIAO THÔNG HỌC ĐƯỜNG</span><strong>Thoát Điểm Mù</strong></div></div>
      <div className="header-actions">
        {screen === 'start' && <a className="pill credits" href={`${import.meta.env.BASE_URL}assets/credits.html`} target="_blank" rel="noreferrer">Nguồn tài nguyên</a>}
        <button className="icon-button" type="button" onClick={() => setHelp(true)} aria-label="Hướng dẫn điều khiển"><CircleHelp size={19} /></button>
        {screen !== 'start' && <button className="icon-button" type="button" onClick={backToStart} aria-label="Về màn hình chọn xe"><X size={20} /></button>}
      </div>
    </header>

    {screen === 'start' && <section className="start-panel" aria-labelledby="start-title">
      <div className="eyebrow"><span /> Nhiệm vụ đi học</div>
      <h1 id="start-title">Thoát<br /><em>Điểm Mù</em></h1>
      <p className="intro-copy">Đến trường qua một ngã tư có xe tải rẽ phải. Giữ khoảng cách, quan sát và chọn lúc an toàn để đi tiếp.</p>
      <fieldset className="vehicle-options">
        <legend>Chọn phương tiện</legend>
        {choices.map(({ key, title, detail, Icon }) => <label className="vehicle-option" key={key}>
          <input type="radio" name="vehicle" value={key} checked={vehicle === key} onChange={() => {
            frame.current = createSimulation(key, INITIAL_SEED)
            setReady(false)
            setVehicle(key)
          }} />
          <span className="vehicle-icon"><Icon size={22} /></span><span><strong>{title}</strong><small>{detail}</small></span><span className="radio-mark" />
        </label>)}
      </fieldset>
      <button className="primary" type="button" disabled={!ready} onClick={() => begin(vehicle)}>{ready ? 'Bắt đầu hành trình' : 'Đang tải khu phố…'} <ChevronRight size={19} /></button>
    </section>}

    {screen === 'ride' && <>
      <section className="objective hud-card" aria-label="Chỉ đường"><MapPin size={19} /><div><strong>{objective}</strong><small>{headingToSchool ? 'Cổng trường ở bên phải' : 'Từ nhà đến trường'}</small></div></section>
      <aside className="mini hud-card"><div><Map size={14} /> Lộ trình</div><CourseMap sample={hud} /><small>{Math.round(Math.hypot(WORLD.school.x - hud.player.x, WORLD.school.z - hud.player.z))} m tới trường</small></aside>
      {riskText[hud.risk] && <div className={`risk-toast ${hud.risk}`} role="status"><Shield size={18} />{riskText[hud.risk]}</div>}
      {message && <div className="phone-notice" role="status">{message}</div>}
      <div className="ride-bottom">
        <div className="steering">{hold('left', 'Trái', ArrowLeft)}{hold('right', 'Phải', ArrowRight)}</div>
        <output className="speed hud-card" aria-label="Tốc độ"><strong>{Math.round(hud.player.speed * 3.6)}</strong><span>km/h</span></output>
        <div className="pedals">{hold('brake', 'Phanh', ArrowDown)}{hold('accelerate', vehicle === 'bicycle' ? 'Đạp' : 'Ga', ArrowUp)}</div>
      </div>
      <div className="ride-tools">
        <button className="pill" type="button" onClick={toggleCamera} title="Phím C"><Camera size={17} />{camera === 'rider' ? 'Góc người lái' : 'Góc theo xe'}</button>
        <button className="pill" type="button" onClick={togglePhone} aria-label="Mở điện thoại" title="Phím P"><Smartphone size={17} /> Điện thoại</button>
      </div>
    </>}

    {screen === 'ride' && phone && <section className="phone-panel hud-card" role="dialog" aria-modal="true" aria-labelledby="phone-title">
      <div className="panel-title"><div><small>ĐÃ DỪNG XE</small><h2 id="phone-title">{phone === 'map' ? 'Bản đồ' : 'Ghi nhớ an toàn'}</h2></div><button className="icon-button" type="button" onClick={() => setPhone(null)} aria-label="Cất điện thoại"><X size={18} /></button></div>
      <div className="phone-tabs"><button type="button" aria-pressed={phone === 'map'} onClick={() => setPhone('map')}><Map size={16} /> Bản đồ</button><button type="button" aria-pressed={phone === 'safety'} onClick={() => setPhone('safety')}><Shield size={16} /> An toàn</button></div>
      {phone === 'map' ? <><CourseMap sample={hud} /><p>Qua ngã tư, rẽ phải và dừng ở cổng trường.</p></> : <p>Chậm lại khi gặp xe tải đang đổi hướng, đứng ngoài vùng xe sẽ quét qua và chỉ đi tiếp khi phần đường trước mặt đã thông thoáng.</p>}
    </section>}

    {analysis && <section className="review-panel hud-card" aria-labelledby="review-title">
      <div className="eyebrow"><Flag size={15} /> Nhật ký hành trình</div>
      <h1 id="review-title">{analysis.title}</h1><p>{analysis.summary}</p>
      <div className="analysis-stats"><div><small>Trong vùng khuất</small><strong>{analysis.blindSeconds.toFixed(1)} s</strong></div><div><small>Trong vùng quét</small><strong>{analysis.sweepSeconds.toFixed(1)} s</strong></div></div>
      <details open><summary>Cách xử lý an toàn</summary><ul>{analysis.advice.map(text => <li key={text}>{text}</li>)}</ul></details>
      <label className="zone-check"><input type="checkbox" checked={layers.blind} onChange={event => setLayers({ ...layers, blind: event.target.checked })} /> <span className="legend blind" /> Vùng khuất</label>
      <label className="zone-check"><input type="checkbox" checked={layers.sweep} onChange={event => setLayers({ ...layers, sweep: event.target.checked })} /> <span className="legend sweep" /> Vùng quét thân xe</label>
      <p className="calibration">Minh họa theo mô hình xe tải mẫu. Cần đối chiếu thực nghiệm trước khi dùng làm dữ liệu giáo dục chính thức.</p>
      <button className="primary" type="button" onClick={() => begin(vehicle)}><RotateCcw size={16} /> Chơi lại</button>
    </section>}

    {screen === 'review' && <section className="replay-bar hud-card" aria-label="Điều khiển phát lại">
      <button className="icon-button" type="button" aria-label={replayPlaying ? 'Tạm dừng phát lại' : 'Phát lại hành trình'} onClick={() => {
        if (replayTime >= replayEnd) setReplayTime(0)
        setReplayPlaying(!replayPlaying)
      }}>{replayPlaying ? <Pause size={16} /> : <Play size={16} />}</button>
      <label><small>Phát lại · {replayTime.toFixed(1)} / {replayEnd.toFixed(1)} s</small><input aria-label="Thời điểm phát lại" type="range" min={0} max={replayEnd} step={0.02} value={Math.min(replayTime, replayEnd)} onChange={event => { setReplayPlaying(false); setReplayTime(Number(event.target.value)) }} /></label>
      <div className="replay-cameras" aria-label="Góc nhìn phát lại">{([['analysis', 'Phân tích'], ['follow', 'Theo xe'], ['rider', 'Người lái'], ['truck', 'Tài xế tải']] as const).map(([key, label]) => <button type="button" key={key} aria-pressed={camera === key} onClick={() => setCamera(key)}>{label}</button>)}</div>
    </section>}

    {help && <div className="overlay"><section className="help-panel hud-card" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="panel-title"><h2 id="help-title">Điều khiển</h2><button type="button" className="icon-button" aria-label="Đóng hướng dẫn" onClick={() => setHelp(false)} autoFocus><X size={19} /></button></div>
      <dl><dt>Đạp xe hoặc lên ga</dt><dd>W / ↑</dd><dt>Phanh</dt><dd>S / ↓ / Space</dd><dt>Rẽ trái, phải</dt><dd>A, D / ←, →</dd><dt>Đổi góc nhìn</dt><dd>C</dd><dt>Mở hoặc cất điện thoại</dt><dd>P</dd></dl>
      <p>Trên điện thoại, xoay ngang rồi giữ các nút lái. Có thể giữ phím rẽ và đạp cùng lúc.</p>
    </section></div>}

    <div className="rotate-screen"><Smartphone size={42} /><strong>Xoay ngang để chơi</strong><p>Dùng hai tay để điều khiển xe.</p></div>
  </main>
}
