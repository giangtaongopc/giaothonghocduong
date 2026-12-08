import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, CylinderGeometry, Float32BufferAttribute,
  IcosahedronGeometry, InstancedMesh, Object3D, SRGBColorSpace,
} from 'three'
import { WORLD, type Signal } from './simulation'

type Shape = 'box' | 'cylinder' | 'crown' | 'roof'
type Position = [number, number, number]

interface Element {
  position: Position
  size: Position
  yaw: number
  color: string
}

interface TextSign {
  position: Position
  yaw: number
  size: [number, number]
  title: string
  subtitle?: string
  color: string
  background: string
}

const palette = {
  asphalt: '#495866', curb: '#c8bca9', sidewalk: '#b0aca0', light: '#faf1d9',
  line: '#f3ecdb', dashed: '#dfb452', mesh: '#243b43', glass: '#365d67',
  branch: '#765b45', lips: '#895d43', iron: '#33484b',
} as const

function createGable() {
  const geometry = new BufferGeometry()
  const front = [[-.5, 0, .5], [.5, 0, .5], [0, 1, .5]]
  const rear = [[-.5, 0, -.5], [.5, 0, -.5], [0, 1, -.5]]
  geometry.setAttribute('position', new Float32BufferAttribute([
    ...front[0], ...front[1], ...front[2], ...rear[1], ...rear[0], ...rear[2],
    ...front[2], ...front[1], ...rear[1], ...rear[1], ...rear[2], ...front[2],
    ...front[0], ...front[2], ...rear[2], ...rear[2], ...rear[0], ...front[0],
    ...front[1], ...front[0], ...rear[0], ...rear[0], ...rear[1], ...front[1],
  ], 3))
  geometry.computeVertexNormals()
  return geometry
}

const geometryByShape = {
  box: new BoxGeometry(1, 1, 1),
  cylinder: new CylinderGeometry(.5, .5, 1, 9),
  crown: new IcosahedronGeometry(.5, 1),
  roof: createGable(),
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

function createNeighborhood() {
  const shapes: Record<Shape, Element[]> = { box: [], cylinder: [], crown: [], roof: [] }
  const signs: TextSign[] = []

  function place(shape: Shape, position: Position, size: Position, color: string, yaw = 0) {
    shapes[shape].push({ position, size, yaw, color })
  }

  const box = (x: number, y: number, z: number, width: number, height: number, depth: number, color: string) =>
    place('box', [x, y, z], [width, height, depth], color)

  function frontage(origin: Position, yaw: number) {
    const [originX, originY, originZ] = origin
    const cosine = Math.cos(yaw)
    const sine = Math.sin(yaw)
    const transform = ([x, y, z]: Position): Position => [
      originX + x * cosine + z * sine, originY + y, originZ - x * sine + z * cosine,
    ]
    return {
      part(x: number, y: number, z: number, w: number, h: number, d: number, color: string, shape: Shape = 'box') {
        place(shape, transform([x, y, z]), [w, h, d], color, yaw)
      },
      sign(x: number, y: number, z: number, sign: Omit<TextSign, 'position' | 'yaw'>) {
        signs.push({ ...sign, position: transform([x, y, z]), yaw })
      },
    }
  }

  // The asphalt uses an unbroken intersection and two carriageways with separately modeled curbs.
  box(13, -.36, 12, 330, .5, 330, '#8f9e75')
  box(0, -.085, -28.5, 12, .17, 45, palette.asphalt)
  box(0, -.085, 37.5, 12, .17, 63, palette.asphalt)
  box(19, -.085, 0, 140, .17, 12, palette.asphalt)

  const plotSections = [
    { x: 28, z: 37, w: 44, d: 62 }, { x: -28, z: 37, w: 44, d: 62 },
    { x: 28, z: -30, w: 44, d: 48 }, { x: -28, z: -30, w: 44, d: 48 },
    { x: 64, z: 37, w: 28, d: 62 }, { x: 64, z: -30, w: 28, d: 48 },
    { x: -64, z: 37, w: 28, d: 62 }, { x: -64, z: -30, w: 28, d: 48 },
  ]

  for (const [index, plot] of plotSections.entries()) {
    box(plot.x, -.015, plot.z, plot.w, .25, plot.d, index % 2 ? '#a9a694' : '#b2ac98')
  }

  for (const side of [-1, 1]) {
    for (let z = -49; z < 68; z += 2.4) {
      if (Math.abs(z) < 7.2) continue
      box(side * 6.09, .1, z, .2, .24, 2.38, palette.curb)
      box(side * 7.2, .118, z, 1.97, .035, 2.37, Math.round(z / 2.4) % 2 ? '#bcbaaa' : '#b7b5a3')
    }
    for (let x = -49; x < 88; x += 2.4) {
      if (Math.abs(x) < 7.2) continue
      box(x, .1, side * 6.09, 2.38, .24, .2, palette.curb)
      box(x, .118, side * 7.2, 2.37, .035, 1.97, Math.round(x / 2.4) % 2 ? '#bcbaaa' : '#b7b5a3')
    }
    for (let stripe = -4.9; stripe <= 5; stripe += .81) {
      box(stripe, .014, side * 8.65, .44, .028, 2.35, palette.line)
      box(side * 8.65, .014, stripe, 2.35, .028, .44, palette.line)
    }
    box(side * 2.96, .017, side * WORLD.northStopLine, 5.46, .033, .17, palette.line)
    box(side * WORLD.eastStopLine, .017, -side * 2.96, .17, .033, 5.46, palette.line)
  }

  for (let z = -47; z < 66; z += 5) {
    if (Math.abs(z) > 12) box(0, .01, z, .12, .02, 2.47, palette.dashed)
  }
  for (let x = -47; x < 85; x += 5) {
    if (Math.abs(x) > 12) box(x, .01, 0, 2.47, .02, .12, palette.dashed)
  }

  for (const bay of [{ x: 5.1, z: 28, runsNorth: true }, { x: 46, z: 4.74, runsNorth: false }]) {
    const marking = frontage([bay.x, 0, bay.z], bay.runsNorth ? 0 : Math.PI / 2)
    marking.part(0, .008, 0, 1.56, .016, 5.2, '#607571')
    for (const edge of [-1, 1]) {
      marking.part(edge * .76, .023, 0, .07, .031, 5.12, '#e4dfb2')
      marking.part(0, .023, edge * 2.52, 1.54, .031, .07, '#e4dfb2')
      marking.part(0, .023, edge * 2.15, .96, .031, .075, '#afc0a1')
    }
  }

  function window(panel: ReturnType<typeof frontage>, x: number, y: number, z: number, w: number, h: number) {
    panel.part(x, y, z, w + .19, h + .18, .18, '#e9dcba')
    panel.part(x, y, z + .1, w, h, .04, palette.glass)
    panel.part(x, y + h * .25, z + .13, w - .08, h * .23, .021, '#6a9295')
    panel.part(x, y, z + .134, .057, h, .032, '#e2d7be')
    panel.part(x, y - h * .52, z + .12, w + .21, .09, .26, '#ece0c8')
  }

  function rowHouse(x: number, z: number, yaw: number, width: number, height: number, wall: string, trim: string, title?: string, tint?: string) {
    const panel = frontage([x, .11, z], yaw)
    const depth = 7.5
    const front = depth / 2
    panel.part(0, height / 2, 0, width, height, depth, wall)
    panel.part(0, .28, 0, width + .1, .56, depth + .09, '#9c9683')
    panel.part(0, height + .1, 0, width + .32, .23, depth + .34, trim)
    panel.part(0, height + .23, 0, width + .08, .16, depth, '#5b7774')
    for (let level = 3.7; level < height - .7; level += 2.66) {
      window(panel, -width * .25, level, front + .025, 1.07, 1.47)
      window(panel, width * .25, level, front + .025, 1.07, 1.47)
      panel.part(0, level - .8, front + .23, width + .1, .14, .48, trim)
      panel.part(0, level - .53, front + .45, width - .18, .045, .045, palette.iron)
      for (const rail of [-.38, -.21, .21, .38]) {
        panel.part(width * rail, level - .68, front + .45, .038, .28, .04, palette.iron)
      }
    }
    panel.part(0, 1.05, front, width * .63, 2.1, .12, '#d9c9ae')
    panel.part(0, 1.05, front + .075, width * .57, 1.98, .06, '#486364')
    panel.part(-width * .145, 1.05, front + .109, .048, 1.94, .024, '#e7e3ca')
    panel.part(width * .145, 1.05, front + .109, .048, 1.94, .024, '#e7e3ca')
    if (title && tint) {
      panel.part(0, 2.53, front + .135, width - .42, .8, .28, tint)
      panel.sign(0, 2.54, front + .285, { title, size: [width - .6, .67], background: tint, color: '#fcf2d5' })
      for (let i = 0; i < 8; i++) {
        panel.part((i - 3.5) * (width - .18) / 8, 2.15, front + .43,
          (width - .18) / 8, .08, .84, i % 2 ? '#edc790' : tint)
      }
    }
  }

  const house = frontage([13.15, .15, 44.5], -Math.PI / 2)
  house.part(0, 1.72, 0, 7.3, 3.44, 7.2, '#d2a36a')
  house.part(0, 3.33, 0, 7.68, .19, 7.58, '#edc181')
  house.part(0, 3.37, 0, 8.1, 1.66, 8.1, '#aa5839', 'roof')
  house.part(0, 5.04, 0, .14, .13, 8.14, '#834637')
  house.part(0, .13, 3.92, 5.54, .24, .85, '#d9bd96')
  house.part(0, .067, 4.29, 5.74, .13, .65, '#a89883')
  house.part(.81, 1.14, 3.6, 1.31, 2.22, .18, '#6a4f3a')
  house.part(.81, 1.24, 3.705, 1.02, 1.84, .05, '#926047')
  house.part(1.15, 1.16, 3.754, .08, .08, .062, '#dcb76b')
  window(house, -1.5, 1.73, 3.61, 1.43, 1.1)
  house.part(1.86, 2.0, 3.65, .53, .68, .17, '#1e5251')
  house.sign(1.86, 2.0, 3.745, { title: '20', size: [.49, .34], color: '#f8efd8', background: '#1e5251' })
  house.part(0, 2.82, 3.82, 6.57, .12, .62, '#8b7657')
  for (const planter of [-2.98, 2.98]) {
    house.part(planter, .35, 4.15, .51, .46, .51, '#945c40', 'cylinder')
    house.part(planter, .79, 4.15, .76, .53, .64, '#6c8147', 'crown')
  }

  rowHouse(13.15, 32.2, -Math.PI / 2, 7.5, 7.2, '#bf9273', '#dbbc92', 'TẠP HÓA', '#366756')
  rowHouse(13.15, 23.6, -Math.PI / 2, 8.02, 8.4, '#d6ae79', '#edd0a6', 'TIỆM XE ĐẠP', '#8f4339')
  rowHouse(13.15, 14.6, -Math.PI / 2, 8.36, 6.4, '#95a693', '#d9d2a5', 'GÓC CÀ PHÊ', '#526552')
  rowHouse(13.15, 53.7, -Math.PI / 2, 8.7, 6.3, '#aa876c', '#d6c1aa')
  rowHouse(13.15, 63.2, -Math.PI / 2, 9.3, 9.2, '#879e94', '#d8cfab')

  const houseColors = ['#bc8f76', '#b6a47d', '#8ea194', '#b8a7a1', '#c4a376', '#8e9b8d']
  const westPlots = [-44, -34, -24, -14, 15, 25, 35, 46, 57, 65]
  westPlots.forEach((z, index) => {
    rowHouse(-13.65, z, Math.PI / 2, 7.4 + index % 3, 6.4 + index % 4 * 1.2, houseColors[index % houseColors.length], '#d9c7a9')
  })
  const farPlots = [-46, -37, -28, -19, -10, 11, 20, 29, 38, 48, 58, 68, 78]
  farPlots.forEach((x, index) => {
    rowHouse(x, -14.5, 0, 8.25, 5.5 + index % 4 * 1.58, houseColors[(index + 2) % houseColors.length], '#dcd0ab')
    if (x < 18 || x > 61) {
      rowHouse(x, 14.5, Math.PI, 8.25, 5.5 + index % 3 * 1.45, houseColors[(index + 3) % houseColors.length], '#ded0b3')
    }
  })

  const school = frontage([46, .11, 21.6], Math.PI)
  school.part(0, .11, 1, 26, .18, 24.9, '#c5bca5')
  school.part(0, 3.8, -.85, 22.1, 7.6, 10.1, '#dfc08a')
  school.part(0, 4.21, 3.87, 24.3, .24, 1.4, '#e6d6ad')
  school.part(0, 7.63, -.77, 24.1, .24, 11.08, '#ded0ac')
  school.part(0, 7.89, -.77, 23.8, .32, 10.7, '#97886f')
  school.part(0, 4.19, 4.4, 5.6, 8.37, .64, '#d6ae72')
  school.part(0, 8.46, 4.46, 6.06, .19, .9, '#e7d5a7')
  school.part(0, 2.46, 5.21, 7.6, .25, 2.2, '#315649')
  school.part(0, 1.05, 4.69, 2.96, 2.05, .16, palette.mesh)
  for (const column of [-4.49, -3.55, 3.55, 4.49]) {
    school.part(column, 1.27, 5.29, .39, 2.4, .4, '#dfc48f')
  }
  for (const position of [-9.45, -7.14, -4.83, 4.83, 7.14, 9.45]) {
    window(school, position, 2.38, 4.21, 1.08, 1.67)
    window(school, position, 5.57, 4.21, 1.08, 1.81)
    school.part(position, 1.45, 4.34, 1.32, .09, .5, '#ece2ca')
  }
  window(school, 0, 5.35, 4.79, 2.04, 2.07)
  school.part(0, 3.35, 4.81, 5.28, .87, .17, '#284c42')
  school.sign(0, 3.35, 4.905, { title: 'TRẦN ĐẠI NGHĨA', subtitle: 'TRƯỜNG THCS – THPT', size: [5.18, .79], background: '#284c42', color: '#ffe3a3' })
  school.part(0, .53, 12.7, 5.8, 1.05, .16, '#729377')
  for (const direction of [-1, 1]) {
    for (let span = 3.1; span < 13; span += 1.85) {
      school.part(span * direction, .68, 13.3, 1.83, 1.26, .12, '#c6a277')
      school.part(span * direction, 1.34, 13.3, 1.87, .12, .22, '#ebe0ac')
    }
    school.part(direction * 2.42, 1.25, 13.31, .53, 2.48, .49, '#dfbc82')
    school.part(direction * 2.42, 2.47, 13.31, .65, .16, .59, '#f1dbab')
    school.part(direction * 1.22, .12, 13.6, 2.19, .11, 2, '#ded0ad')
    for (let post = .24; post < 2.17; post += .25) {
      school.part(direction * post, 1.18, 13.27, .045, 1.48, .05, palette.iron)
    }
    school.part(direction * 1.14, 1.93, 13.27, 2.31, .068, .067, palette.iron)
  }
  school.part(0, 2.24, 13.31, 4.63, .46, .23, '#3e6354')
  school.sign(0, 2.24, 13.435, { title: 'CỔNG TRƯỜNG', size: [3.8, .36], background: '#3e6354', color: '#f1e5bd' })

  for (let i = 0; i < 22; i++) {
    const x = -79 + i * 8.5
    const z = -45 - i % 4 * 7.7
    const h = 8 + i % 5 * 4.1
    box(x, h / 2, z, 6.7 + i % 3, h, 7.3, ['#a9ae9e', '#a9b0ad', '#9ca9a5', '#b5b2a2'][i % 4])
    box(x, h + .08, z, 7.05 + i % 3, .23, 7.7, '#c2c4ab')
  }

  function tree(x: number, z: number, height: number, variation: number) {
    box(x, .2, z, 1.35, .17, 1.35, '#7b8b61')
    place('cylinder', [x, height * .37, z], [.19, height * .74, .19], palette.branch)
    const colors = ['#607b51', '#779653', '#8ba05b', '#58815e', '#769765']
    const sizes = [[-1, .68, .1, 1.74], [.81, .78, -.21, 1.72], [0, .93, .24, 2], [.13, .73, .77, 1.69], [-.39, .79, -.68, 1.92]]
    sizes.forEach(([dx, y, dz, size], index) => {
      const scale = .92 + variation % 5 * .046
      place('crown', [x + dx * scale, height * y, z + dz * scale], [size * scale, size * .9 * scale, size * scale], colors[(index + variation) % colors.length], index * .7)
    })
    place('crown', [x, .13, z], [2.58, .065, 2.11], '#929477')
  }

  for (const [index, z] of [14.4, 20.2, 29.3, 39.1, 48.6, 59.4, -15.1, -23.8, -36.6].entries()) {
    tree(7.7, z, 4.6 + index % 3 * .34, index)
    tree(-8.15, z + 1.9, 4.87 + index % 3 * .32, index + 1)
  }
  for (const [index, x] of [-44, -34, -23, -14, 15, 25, 36, 55, 66, 78].entries()) {
    tree(x, 8.07, 4.67 + index % 3 * .4, index + 2)
    tree(x + 1.4, -8.02, 4.41 + index % 4 * .33, index + 3)
  }

  function lamp(x: number, z: number, yaw: number) {
    const pole = frontage([x, .12, z], yaw)
    pole.part(0, .25, 0, .21, .5, .21, '#465352', 'cylinder')
    pole.part(0, 2.81, 0, .09, 5.6, .09, '#506267', 'cylinder')
    pole.part(.41, 5.53, 0, .78, .07, .075, '#506267')
    pole.part(.86, 5.47, 0, .23, .09, .35, '#34484b')
    pole.part(.86, 5.423, 0, .182, .016, .298, '#e9dcb1')
  }

  for (const z of [-37, -21, 16, 29, 43, 55]) {
    lamp(-7.16, z, 0)
    lamp(7.18, z + 5.1, Math.PI)
  }
  for (const x of [-41, -23, 17, 35, 52, 70]) {
    lamp(x, 7.15, Math.PI / 2)
    lamp(x + 5, -7.18, -Math.PI / 2)
  }

  for (const x of [31, 34.5, 57.5, 61]) {
    box(x, .4, 8.6, .22, .63, .22, '#3c6553')
    box(x, .68, 8.6, .23, .09, .23, '#d3ae57')
  }

  for (const x of [-7.03, 7.03]) {
    for (const z of [-7.05, 7.05]) {
      box(x, .146, z, 1.35, .033, .98, '#bd9561')
      for (let i = -2; i <= 2; i++) {
        box(x + i * .24, .165, z - .24, .13, .028, .13, '#cfad75')
        box(x + i * .24, .165, z + .24, .13, .028, .13, '#cfad75')
      }
    }
  }

  for (const [x, z] of [[-6.88, -6.82], [6.88, -6.82], [-6.88, 6.82], [6.88, 6.82]]) {
    place('cylinder', [x, .29, z], [.19, .35, .19], '#4b5554')
    place('cylinder', [x, 1.99, z], [.10, 3.65, .10], '#526367')
  }

  return { shapes, signs }
}

const city = createNeighborhood()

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
  return <group name="Khu phố và trường học">
    {(Object.keys(city.shapes) as Shape[]).map((shape) => <Instances key={shape} shape={shape} elements={city.shapes[shape]} />)}
    {city.signs.map((sign) => <PaintedSign key={sign.title} sign={sign} />)}
    <TrafficLamp x={6.88} z={-6.82} yaw={0} green={signal === 'northGreen'} />
    <TrafficLamp x={-6.88} z={6.82} yaw={Math.PI} green={signal === 'northGreen'} />
    <TrafficLamp x={6.88} z={6.82} yaw={-Math.PI / 2} green={signal === 'eastGreen'} />
    <TrafficLamp x={-6.88} z={-6.82} yaw={Math.PI / 2} green={signal === 'eastGreen'} />
  </group>
}
