import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, CylinderGeometry,
  IcosahedronGeometry, InstancedMesh, Object3D, SRGBColorSpace,
} from 'three'
import { createDistrictScene, type Element, type Shape, type TextSign } from './districtScene'
import type { Signal } from './simulation'

const geometryByShape = {
  box: new BoxGeometry(1, 1, 1),
  cylinder: new CylinderGeometry(.5, .5, 1, 9),
  crown: new IcosahedronGeometry(.5, 1),
} satisfies Record<Shape, BufferGeometry>

function Instances({ elements, shape }: { elements: Element[]; shape: Shape }) {
  const mesh = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const batch = mesh.current
    if (!batch) return
    const transform = new Object3D()
    const color = new Color()
    elements.forEach((element, index) => {
      transform.position.set(...element.position)
      transform.rotation.y = element.yaw
      transform.scale.set(...element.size)
      transform.updateMatrix()
      batch.setMatrixAt(index, transform.matrix)
      batch.setColorAt(index, color.set(element.color))
    })
    batch.instanceMatrix.needsUpdate = true
    if (batch.instanceColor) batch.instanceColor.needsUpdate = true
    batch.computeBoundingSphere()
  }, [elements])

  if (elements.length === 0) return null

  return <instancedMesh ref={mesh} args={[geometryByShape[shape], undefined, elements.length]} receiveShadow>
    <meshStandardMaterial roughness={shape === 'crown' ? 1 : .84} />
  </instancedMesh>
}

const city = createDistrictScene()

function PaintedSign({ sign }: { sign: TextSign }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 144
    const context = canvas.getContext('2d')
    if (!context) return null
    context.fillStyle = sign.background
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = sign.color
    context.globalAlpha = .62
    context.lineWidth = 2
    context.strokeRect(8, 8, 624, 128)
    context.globalAlpha = 1
    context.fillStyle = sign.color
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    const titleWidth = sign.subtitle ? 535 : 548
    context.font = `700 ${sign.subtitle ? 61 : 75}px system-ui, sans-serif`
    context.fillText(sign.title, 320, sign.subtitle ? 91 : 73, titleWidth)
    if (sign.subtitle) {
      context.font = '600 32px system-ui, sans-serif'
      context.fillText(sign.subtitle, 320, 39, 450)
    }
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 2
    return map
  }, [sign])

  useLayoutEffect(() => () => texture?.dispose(), [texture])

  if (!texture) return null

  return <mesh position={sign.position} rotation-y={sign.yaw}>
    <planeGeometry args={sign.size} />
    <meshBasicMaterial map={texture} />
  </mesh>
}

function TrafficLamp({ x, z, yaw, green }: { x: number; z: number; yaw: number; green: boolean }) {
  return <group position={[x, 3.56, z]} rotation-y={yaw}>
    <mesh position={[0, 0, .11]} geometry={geometryByShape.box} scale={[.34, .82, .28]}>
      <meshStandardMaterial color="#263538" roughness={.72} />
    </mesh>
    {[.245, 0, -.245].map((y, index) => {
      const lit = green ? index === 2 : index === 0
      const colors = lit ? ['#ff5b4b', '#f5b95b', '#73fb94'] : ['#603b37', '#615537', '#2d5842']
      return <mesh key={y} position={[0, y, .269]}>
        <circleGeometry args={[.083, 14]} />
        <meshBasicMaterial color={colors[index]} />
      </mesh>
    })}
  </group>
}

export function Neighborhood({ signal = 'northGreen' }: { signal?: Signal }) {
  return <group name="Khu phố Pasteur – Lý Tự Trọng">
    <mesh geometry={city.surface} receiveShadow>
      <meshStandardMaterial vertexColors roughness={.88} />
    </mesh>
    {(Object.keys(city.shapes) as Shape[]).map((shape) => <Instances key={shape} shape={shape} elements={city.shapes[shape]} />)}
    {city.signs.map((sign) => <PaintedSign key={sign.title} sign={sign} />)}
    <TrafficLamp x={7.05} z={-6.85} yaw={0} green={signal === 'northGreen'} />
    <TrafficLamp x={-6.9} z={6.85} yaw={Math.PI} green={signal === 'northGreen'} />
    <TrafficLamp x={7.05} z={6.85} yaw={-Math.PI / 2} green={signal === 'eastGreen'} />
    <TrafficLamp x={-7.4} z={-6.85} yaw={Math.PI / 2} green={signal === 'eastGreen'} />
  </group>
}
