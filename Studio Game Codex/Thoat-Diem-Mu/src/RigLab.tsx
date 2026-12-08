import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Group, MathUtils, PCFShadowMap, PerspectiveCamera, Vector3 } from 'three'
import { Rider } from './Rider'
import { Scooter } from './Scooter'
import { createSimulation } from './simulation'
import { makeScooterMotion, updateScooterMotion, type RiderAction } from './scooterMotion'
import './rigLab.css'

const actions = [
  ['stand', 'Đứng'], ['walk', 'Đi bộ'], ['mount', 'Lên xe'], ['ride', 'Chạy thẳng'],
  ['turn', 'Bẻ lái'], ['brake', 'Phanh và chống chân'], ['dismount', 'Xuống xe'],
] as const
type Demo = typeof actions[number][0]
type CameraAngle = 'side' | 'face' | 'cockpit'
const target = new Vector3()

function Models({ demo, angle, run, onReady }: { demo: Demo; angle: CameraAngle; run: number; onReady: () => void }) {
  const vehicle = useRef<Group>(null)
  const actor = useRef<Group>(null)
  const eye = useRef<Vector3 | null>(null)
  const motion = useRef(makeScooterMotion())
  const frame = useRef(createSimulation('scooter'))
  const prior = useRef(-1)

  useEffect(onReady, [onReady])
  useFrame(({ camera, clock }, delta) => {
    const state = motion.current
    if (prior.current !== run) {
      state.actionTime = 0
      state.action = (['turn', 'brake'].includes(demo) ? 'ride' : demo) as RiderAction
      prior.current = run
    }
    const dt = Math.min(delta, 0.05)
    const t = state.actionTime
    const moving = demo === 'ride' || demo === 'turn'
    const speed = moving ? 4.5 : demo === 'brake' ? Math.max(0, 4.5 - t * 3.5) : 0
    updateScooterMotion(state, speed, demo === 'turn' ? Math.sin(t * 1.4) * 1.1 : 0, demo === 'brake' ? 1 : 0, dt)
    frame.current.player.speed = state.speed
    const blend = MathUtils.smoothstep(t, 0, 1.55)
    const sideways = demo === 'walk' || demo === 'stand' ? 0.75 : demo === 'mount' ? 0.75 * (1 - blend) : demo === 'dismount' ? 0.75 * blend : 0
    if (actor.current) {
      actor.current.position.set(sideways, 0, demo === 'walk' ? -0.9 + Math.min(t, 2.2) * 0.56 : 0)
      actor.current.rotation.z = state.lean
    }
    if (vehicle.current) vehicle.current.rotation.z = state.lean

    const orbit = Math.sin(clock.elapsedTime * 0.41) * 0.28
    if (angle === 'face') { camera.position.set(2.2 + orbit, 1.68, 2.4); target.set(sideways, 1.38, 0.02) }
    else if (angle === 'cockpit') {
      if (eye.current && sideways < 0.2) camera.position.copy(eye.current)
      else camera.position.set(0, 1.58, -0.20)
      target.set(0, -0.50, 2.8)
    }
    else { camera.position.set(3.25, 1.87, 2.85 + orbit); target.set(0.2, 0.89, 0.02) }
    const firstPerson = angle === 'cockpit' && sideways < 0.2
    camera.layers.enable(firstPerson ? 9 : 10)
    camera.layers.disable(firstPerson ? 10 : 9)
    if (camera instanceof PerspectiveCamera) {
      const fov = angle === 'cockpit' ? 83 : 43
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
    }
    camera.lookAt(target)
  }, -3)

  return <>
    <group ref={vehicle}><Scooter rig={motion} /></group>
    <group ref={actor}><Rider actor={actor} frame={frame} vehicle="scooter" holdingPhone={false} motion={motion} eye={eye} helmetVisible={demo !== 'stand' && demo !== 'walk'} /></group>
  </>
}

export default function RigLab() {
  const [demo, setDemo] = useState<Demo>('stand')
  const [angle, setAngle] = useState<CameraAngle>('side')
  const [ready, setReady] = useState(false)
  const [run, setRun] = useState(0)
  const [loadError, setLoadError] = useState(false)

  return <main className="rig-lab">
    <div className="rig-stage" aria-label="Mẫu xe máy và người lái 3D">
      <Suspense fallback={<span role="status">Đang tải mô hình…</span>}>
        <Canvas dpr={[1, 1.6]} camera={{ position: [3.25, 1.87, 2.85], fov: angle === 'cockpit' ? 72 : 43, near: 0.04 }} shadows={{ type: PCFShadowMap }}
          gl={{ antialias: true }} onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setLoadError(true), { once: true })}>
          <color attach="background" args={['#172421']} />
          <hemisphereLight args={['#e2f4ff', '#8d8065', 2.3]} />
          <directionalLight position={[2, 5, 3]} intensity={2.8} color="#fff0db" castShadow shadow-mapSize={[1024, 1024]} />
          <directionalLight position={[-4, 2, -3]} intensity={1.7} color="#a3d7df" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial color="#243834" roughness={0.88} /></mesh>
          <Models run={run} demo={demo} angle={angle} onReady={() => setReady(true)} />
        </Canvas>
      </Suspense>
    </div>
    <section className="rig-panel hud-card">
      <a href="./" className="rig-back">← Về game</a>
      <h1>Xe máy và người lái</h1>
      <div className="rig-control" aria-label="Góc nhìn">{([['side', 'Toàn thân'], ['face', 'Cận nhân vật'], ['cockpit', 'Góc người lái']] as const).map(([key, label]) => <button key={key} aria-pressed={angle === key} onClick={() => setAngle(key)}>{label}</button>)}</div>
      <div className="rig-control" aria-label="Chuyển động">{actions.map(([key, label]) => <button key={key} disabled={!ready} aria-pressed={demo === key} onClick={() => { setRun(value => value + 1); setDemo(key) }}>{label}</button>)}</div>
      <output>{loadError ? 'Kết nối WebGL bị mất. Tải lại để xem mẫu.' : !ready ? 'Đang tải mẫu 3D…' : actions.find(([key]) => key === demo)?.[1]}</output>
    </section>
  </main>
}
