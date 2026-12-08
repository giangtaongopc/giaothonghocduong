import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { CanvasTexture, DoubleSide, Group, InstancedMesh, MathUtils, Object3D, Path, PerspectiveCamera, Shape, SRGBColorSpace, Vector2, Vector3 } from 'three'
import { Neighborhood } from './Neighborhood'
import { Rider } from './Rider'
import { useFittedModel, useOriginalModel } from './models'
import { getZones, TRUCK_SPEC, WORLD, type Pose, type VehicleId } from './simulation'
import type { CameraMode, PhoneTab, ViewFrame } from './view'

type Layers = { blind: boolean; sweep: boolean }
type SceneProps = {
  frame: RefObject<ViewFrame>; vehicle: VehicleId; signal: ViewFrame['signal']; mode: CameraMode;
  phone: PhoneTab | null; setPhone: (tab: PhoneTab | null) => void; layers: Layers | null; onReady: () => void;
}

const startCamera = new Vector3(-4, 5.4, 49)
const direction = new Vector3()
const cameraTarget = new Vector3()
const lookHere = new Vector3()
const currentLook = new Vector3()
const highwayYaw = new Vector3(0, 1, 0)

function Actors({ frame, vehicle, mode, phone }: Pick<SceneProps, 'frame' | 'vehicle' | 'mode' | 'phone'>) {
  const riding = useRef<Group>(null)
  const truck = useRef<Group>(null)
  const car = useRef<Group>(null)
  const signal = useRef<Group>(null)
  const ride = useFittedModel(`${vehicle}.glb`, vehicle === 'bicycle' ? 1.8 : undefined)
  const lorry = useFittedModel('truck.glb', TRUCK_SPEC.dims.length.v, true, TRUCK_SPEC.dims.height.v)
  const sedan = useFittedModel('car.glb')

  useFrame(({ clock }) => {
    const sample = frame.current
    function place(object: Group | null, pose: Pose) {
      if (!object) return
      object.position.set(pose.x, 0.025, pose.z)
      object.rotation.y = Math.PI - pose.heading
    }
    place(riding.current, sample.player)
    place(truck.current, sample.truck)
    const traffic = sample.traffic[0]
    if (traffic) place(car.current, traffic)
    if (car.current) car.current.visible = Boolean(traffic)
    if (truck.current) truck.current.visible = sample.truck.status !== 'gone' && mode !== 'truck'
    if (signal.current) signal.current.visible = sample.truck.signal && clock.elapsedTime % 0.76 < 0.46
  }, -2)

  return <>
    <group ref={riding}>
      <ContactShadow width={0.55} length={2.25} />
      <primitive object={ride} />
      <Rider actor={riding} frame={frame} vehicle={vehicle} holdingPhone={Boolean(phone)} />
    </group>
    <group ref={truck}>
      <ContactShadow width={2.4} length={8.8} z={-4.25} />
      <primitive object={lorry} />
      <group ref={signal}>
        {[[-0.99, -0.15], [-1.04, -8.4]].map(([x, z]) => <mesh key={z} position={[x, 0.73, z]}>
          <sphereGeometry args={[0.10, 10, 8]} /><meshBasicMaterial color="#ffab35" />
        </mesh>)}
      </group>
    </group>
    <group ref={car}>
      <ContactShadow width={1.95} length={4.05} />
      <group scale={[1.17, 1.14, 1.59]}><primitive object={sedan} /></group>
    </group>
  </>
}

function ContactShadow({ width, length, z = 0 }: { width: number; length: number; z?: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 32
    const context = canvas.getContext('2d')!
    const gradient = context.createRadialGradient(16, 16, 2, 16, 16, 16)
    gradient.addColorStop(0, '#12221cc8')
    gradient.addColorStop(1, '#12221c00')
    context.fillStyle = gradient
    context.fillRect(0, 0, 32, 32)
    return new CanvasTexture(canvas)
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={[0, 0.015, z]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[width * 1.4, length * 1.15]} /><meshBasicMaterial map={texture} transparent depthWrite={false} />
  </mesh>
}

function CameraRig({ frame, mode, phone, vehicle }: Pick<SceneProps, 'frame' | 'mode' | 'phone' | 'vehicle'>) {
  const previous = useRef<string>('')
  const introTime = useRef(0)
  useFrame(({ camera }, delta) => {
    const sample = frame.current
    const pose = mode === 'truck' ? sample.truck : sample.player
    const perspective = camera as PerspectiveCamera
    const modeKey = phone ? 'phone' : mode
    direction.set(Math.sin(pose.heading), 0, -Math.cos(pose.heading))
    lookHere.set(pose.x, 1, pose.z)
    cameraTarget.copy(lookHere)
    let fov = 56
    if (modeKey === 'intro') {
      introTime.current += Math.min(delta, 0.05)
      const progress = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.min(introTime.current / 9, 1)
      cameraTarget.set(-4 + 2.7 * progress, 5.4 - 1.6 * progress, 49 + 0.5 * progress)
      lookHere.set(-4 + 2 * progress, 1.3, 30)
    } else if (modeKey === 'phone') {
      cameraTarget.setY(1.56).addScaledVector(direction, -0.19)
      lookHere.setY(1.35).addScaledVector(direction, 1.3)
      fov = 70
    } else if (mode === 'rider') {
      cameraTarget.setY(1.48).addScaledVector(direction, vehicle === 'bicycle' ? -0.18 : -0.16)
      lookHere.setY(0.14).addScaledVector(direction, 4.1)
      fov = 86
    } else if (mode === 'analysis') {
      const truckVisible = sample.truck.status !== 'gone' && Math.hypot(sample.truck.x - pose.x, sample.truck.z - pose.z) < 24
      const targetX = truckVisible ? (pose.x + sample.truck.x) / 2 : pose.x
      const targetZ = truckVisible ? (pose.z + sample.truck.z) / 2 : pose.z
      cameraTarget.set(targetX - 12, 23, targetZ + 15)
      lookHere.set(targetX - 4, 0, targetZ - 2)
    } else if (mode === 'truck') {
      const [lateral, forward, height] = TRUCK_SPEC.eye.center
      cameraTarget.setY(height.v).addScaledVector(direction, forward.v)
      cameraTarget.x += Math.cos(pose.heading) * lateral.v
      cameraTarget.z += Math.sin(pose.heading) * lateral.v
      lookHere.setY(1.55).addScaledVector(direction, 12)
      fov = 67
    } else {
      cameraTarget.setY(3.4).addScaledVector(direction, -5.4)
      cameraTarget.x = MathUtils.clamp(cameraTarget.x, WORLD.edge.west + 1, WORLD.edge.east - 1)
      cameraTarget.z = MathUtils.clamp(cameraTarget.z, WORLD.edge.north + 1, WORLD.edge.south - 1)
      lookHere.setY(1.15).addScaledVector(direction, 4.0)
    }
    const immediate = previous.current !== modeKey || camera.position.distanceTo(cameraTarget) > 14
    const blend = immediate ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 9)
    camera.position.lerp(cameraTarget, blend)
    currentLook.lerp(lookHere, blend)
    camera.lookAt(currentLook)
    camera.layers.enable(0)
    const firstPerson = mode === 'rider' || Boolean(phone)
    camera.layers.disable(firstPerson ? 10 : 9)
    camera.layers.enable(firstPerson ? 9 : 10)
    if (perspective.fov !== fov) { perspective.fov = fov; perspective.updateProjectionMatrix() }
    previous.current = modeKey
  }, -3)
  return null
}

const localZones = getZones({ x: 0, z: 0, heading: 0 })

function ZoneOverlay({ frame, layers }: { frame: RefObject<ViewFrame>; layers: Layers }) {
  const blind = useRef<Group>(null)
  const swept = useRef<InstancedMesh>(null)
  const shapes = useMemo(() => localZones.blind.flatMap(zone => zone.outer.map(ring => {
    const shape = new Shape(ring.map(point => new Vector2(point.x, -point.z)))
    for (const hole of zone.holes) {
      const path = new Path()
      hole.forEach((point, index) => index ? path.lineTo(point.x, -point.z) : path.moveTo(point.x, -point.z))
      shape.holes.push(path)
    }
    return shape
  })), [])
  useLayoutEffect(() => {
    const batch = swept.current
    if (!batch) return
    const transform = new Object3D()
    transform.rotation.x = -Math.PI / 2
    localZones.sweep.cells.forEach((point, index) => {
      transform.position.set(point.x, 0.052, point.z)
      transform.updateMatrix()
      batch.setMatrixAt(index, transform.matrix)
    })
    batch.instanceMatrix.needsUpdate = true
    batch.computeBoundingSphere()
  }, [])
  useFrame(() => {
    const truck = frame.current.truck
    if (blind.current) {
      blind.current.visible = layers.blind && truck.status !== 'gone'
      blind.current.position.set(truck.x, 0.061, truck.z)
      blind.current.rotation.y = -truck.heading
    }
  }, -1)
  return <>
    <group ref={blind}>
      {shapes.map((shape, index) => <mesh key={index} rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry args={[shape]} /><meshBasicMaterial color="#fb735e" transparent opacity={0.52} depthWrite={false} side={DoubleSide} />
      </mesh>)}
    </group>
    <instancedMesh ref={swept} args={[undefined, undefined, localZones.sweep.cells.length]} visible={layers.sweep}>
      <planeGeometry args={[localZones.sweep.cellSize * 0.88, localZones.sweep.cellSize * 0.88]} />
      <meshBasicMaterial color="#ffcf6b" transparent opacity={0.77} depthWrite={false} />
    </instancedMesh>
  </>
}

function Phone({ tab, frame, onChange }: { tab: PhoneTab; frame: RefObject<ViewFrame>; onChange: SceneProps['setPhone'] }) {
  const gltf = useOriginalModel('phone.glb')
  const group = useRef<Group>(null)
  const { texture, canvas } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 512
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    return { texture, canvas }
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => {
    const context = canvas.getContext('2d')!
    context.fillStyle = '#173932'; context.fillRect(0, 0, 256, 512)
    context.fillStyle = '#a5d9af'; context.font = 'bold 16px sans-serif'; context.fillText('●  ĐÃ DỪNG XE', 18, 47)
    context.fillStyle = '#e6f5e3'; context.font = 'bold 29px sans-serif'; context.fillText(tab === 'map' ? 'Bản đồ' : 'An toàn', 18, 87)
    context.fillStyle = '#294b43'; context.fillRect(12, 113, 232, 300)
    if (tab === 'map') {
      const x = (value: number) => 34 + (value + 8) * 3.4
      const y = (value: number) => 150 + value * 5.1
      context.strokeStyle = '#addfc4'; context.lineWidth = 5; context.beginPath()
      WORLD.route.forEach((point, index) => index ? context.lineTo(x(point.x), y(point.z)) : context.moveTo(x(point.x), y(point.z)))
      context.stroke()
      context.fillStyle = '#fff3da'; context.font = 'bold 15px sans-serif'; context.fillText('NHÀ', x(WORLD.home.x), 391); context.fillText('TRƯỜNG', 151, 180)
      context.beginPath(); context.arc(x(frame.current.player.x), y(frame.current.player.z), 7, 0, 2 * Math.PI); context.fill()
    } else {
      context.fillStyle = '#e6f5e3'; context.font = '20px sans-serif'
      ;['Giảm tốc.', 'Giữ khoảng cách.', 'Chờ xe tải rẽ xong.', 'Quan sát rồi đi tiếp.'].forEach((line, index) => context.fillText(line, 19, 161 + 44 * index))
    }
    context.fillStyle = '#aedab4'; context.fillRect(tab === 'map' ? 12 : 130, 439, 113, 49)
    context.font = 'bold 17px sans-serif'; context.fillStyle = tab === 'map' ? '#132d24' : '#e6f5e3'; context.fillText('Bản đồ', 39, 470)
    context.fillStyle = tab === 'safety' ? '#132d24' : '#e6f5e3'; context.fillText('An toàn', 153, 470)
    texture.needsUpdate = true
  }, [tab, texture, canvas, frame])
  useFrame(({ camera }) => {
    const phone = group.current
    if (!phone) return
    const pose = frame.current.player
    const sideX = Math.cos(pose.heading)
    const sideZ = Math.sin(pose.heading)
    phone.position.set(pose.x + Math.sin(pose.heading) * 0.31 - sideX * 0.20, 1.52, pose.z - Math.cos(pose.heading) * 0.31 - sideZ * 0.20)
    phone.quaternion.copy(camera.quaternion)
    phone.rotateOnAxis(highwayYaw, 0.08)
    phone.rotateX(-0.10)
    phone.rotateZ(-0.11)
  }, -1)
  return <group ref={group} scale={2.35}>
    <primitive object={gltf} />
    <mesh position={[0, 0, 0.0063]} onClick={event => {
      event.stopPropagation()
      if ((event.uv?.y ?? 1) <= 0.17) onChange((event.uv?.x ?? 0) < 0.5 ? 'map' : 'safety')
    }}>
      <planeGeometry args={[0.07, 0.143]} /><meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  </group>
}

function Ready({ notify }: { notify: () => void }) {
  useEffect(notify, [notify])
  return null
}

export default function Scene({ frame, vehicle, signal, mode, phone, setPhone, layers, onReady }: SceneProps) {
  return <Canvas dpr={[1, 1.5]} camera={{ position: startCamera, near: 0.06, far: 180, fov: 56 }}
    gl={{ antialias: true, powerPreference: 'high-performance' }}>
    <color attach="background" args={['#b6d8d8']} />
    <fog attach="fog" args={['#b9d8d2', 56, 145]} />
    <hemisphereLight args={['#eaf2f8', '#8f9674', 2.1]} />
    <directionalLight position={[-14, 26, 14]} color="#ffe0b7" intensity={2.2} />
    <Neighborhood signal={signal} />
    <CameraRig frame={frame} mode={mode} phone={phone} vehicle={vehicle} />
    <Actors frame={frame} vehicle={vehicle} mode={mode} phone={phone} />
    <Ready key={vehicle} notify={onReady} />
    {layers && <ZoneOverlay frame={frame} layers={layers} />}
    {phone && <Phone tab={phone} frame={frame} onChange={setPhone} />}
  </Canvas>
}
