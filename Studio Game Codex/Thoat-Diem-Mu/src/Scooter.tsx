import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, type RefObject } from 'react'
import { Box3, BufferGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { useFittedModel } from './models'

export interface ScooterRigState {
  speed: number
  steer: number
  brake: number
  lean: number
  wheelAngle: number
}

export const SCOOTER_STEERING_PIVOT: [number, number, number] = [0, 1.04, .255]
export const SCOOTER_GRIP: [number, number, number] = [.282, 1.039, .196]
export const SCOOTER_WHEEL_RADIUS = .2325
export const SCOOTER_FOOT: [number, number, number] = [.16, .315, .16]

type Part = 'frame' | 'steer' | 'frontWheel' | 'rearWheel' | 'brakePositive' | 'brakeNegative' | 'brakeLamp'

const frontAxle = [0, .2325, .761] as const
const rearAxle = [0, .2325, -.656] as const
const leverPositive = [.177, 1.04, .275] as const
const leverNegative = [-.177, 1.04, .275] as const
const mechanicalMeshes = new Set(['Object_3', 'Object_4', 'Object_5', 'Object_6', 'Object_7', 'Object_14', 'Object_19', 'Object_22', 'Object_33'])

function locatePart(name: string, box: Box3, center: Vector3): Part {
  const { min, max } = box
  box.getCenter(center)
  const axleLevel = center.y > .18 && center.y < .28
  const nearFrontAxle = min.z > .54 && max.z < .95
  const nearHandlebar = min.y > .895

  // The source GLB groups connected pieces by material. The fitted bounds identify their functions.
  switch (name) {
    case 'Object_3': // Front brake disc
      return 'frontWheel'
    case 'Object_7': // Mirror glass
      return 'steer'
    case 'Object_4': // Headlamp reflector
    case 'Object_5': // Headlamp and instrument lenses
      if (max.z < -.56 && min.x > -.08 && max.x < .08 && min.y > .62 && max.y > .75) return 'brakeLamp'
      return nearHandlebar ? 'steer' : 'frame'
    case 'Object_6': // Chrome pieces, including two brake levers and their rounded tips
      if (min.y > 1.01 && min.z > .245 && max.z < .30) {
        if (min.x > .15) return 'brakePositive'
        if (max.x < -.15) return 'brakeNegative'
      }
      return nearHandlebar || (min.z > .455 && max.y < .755 && Math.max(Math.abs(min.x), Math.abs(max.x)) < .18)
        ? 'steer' : 'frame'
    case 'Object_14': // Fork bracket and front caliper, which follow steering but do not spin
      return nearHandlebar || (nearFrontAxle && min.y > .18 && max.y < .53) ? 'steer' : 'frame'
    case 'Object_19': // Painted front fender and headlamp housing
      return nearHandlebar || (min.z > .45 && min.y > .38 && max.y < .60) ? 'steer' : 'frame'
    case 'Object_22': // Tires, mirrors, grips and plastic trim
      if (axleLevel && min.y < .018 && max.y > .44 && max.x - min.x < .19) return center.z > 0 ? 'frontWheel' : 'rearWheel'
      return nearHandlebar || (nearFrontAxle && axleLevel && max.y < .32) ? 'steer' : 'frame'
    case 'Object_33': // Wheel rims and hubs, instrument housing and fork legs
      if (nearHandlebar) return 'steer'
      if (axleLevel && max.x - min.x < .20 && max.y - min.y > .29) return center.z > 0 ? 'frontWheel' : 'rearWheel'
      if (axleLevel && max.y < .31 && min.x > -.102 && max.x < .103) {
        if (center.z > .69 && center.z < .83) return 'frontWheel'
        if (center.z > -.72 && center.z < -.58) return 'rearWheel'
      }
      return nearFrontAxle && min.y > .16 && max.y < .49 ? 'steer' : 'frame'
    default:
      return 'frame'
  }
}

function connectedParts(source: Mesh, nodeName: string, index: NonNullable<BufferGeometry['index']>) {
  const position = source.geometry.getAttribute('position')
  const world = Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).applyMatrix4(source.matrixWorld))
  const component = new Uint32Array(position.count)
  const welds = new Map<string, number>()

  function find(vertex: number) {
    let root = vertex
    while (root !== component[root]) root = component[root]
    while (vertex !== root) {
      const parent = component[vertex]
      component[vertex] = root
      vertex = parent
    }
    return root
  }

  function union(a: number, b: number) {
    const aRoot = find(a), bRoot = find(b)
    if (aRoot !== bRoot) component[Math.max(aRoot, bRoot)] = Math.min(aRoot, bRoot)
  }

  // Weld duplicated vertices at UV/normal seams before testing triangle connectivity.
  world.forEach(({ x, y, z }, i) => {
    const key = `${Math.round(x * 1e4)}:${Math.round(y * 1e4)}:${Math.round(z * 1e4)}`
    const prior = welds.get(key)
    component[i] = prior === undefined ? i : prior
    if (prior === undefined) welds.set(key, i)
  })
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i)
    union(a, index.getX(i + 1))
    union(a, index.getX(i + 2))
  }

  const components = new Map<number, { bounds: Box3; triangles: number[] }>()
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2)
    const root = find(a)
    const group = components.get(root) ?? { bounds: new Box3(), triangles: [] }
    group.bounds.expandByPoint(world[a]).expandByPoint(world[b]).expandByPoint(world[c])
    group.triangles.push(a, b, c)
    components.set(root, group)
  }

  const assignments = new Map<Part, number[]>()
  const center = new Vector3()
  for (const { bounds, triangles } of components.values()) {
    const part = locatePart(nodeName, bounds, center)
    const section = assignments.get(part) ?? []
    for (const vertex of triangles) section.push(vertex)
    assignments.set(part, section)
  }
  return assignments
}

function createRig(model: Group) {
  const root = new Group()
  root.name = 'Scooter_Rig'

  function addPivot(name: string, parent: Group, point: readonly [number, number, number]) {
    const group = new Group()
    group.name = name
    group.position.set(...point).sub(parent.getWorldPosition(new Vector3()))
    parent.add(group)
    return group
  }

  const steer = addPivot('Steering', root, SCOOTER_STEERING_PIVOT)
  const frontWheel = addPivot('Front_Wheel', steer, frontAxle)
  const rearWheel = addPivot('Rear_Wheel', root, rearAxle)
  const brakePositive = addPivot('Brake_Left', steer, leverPositive)
  const brakeNegative = addPivot('Brake_Right', steer, leverNegative)
  const pivots = { frame: root, steer, frontWheel, rearWheel, brakePositive, brakeNegative, brakeLamp: root }
  const sections: BufferGeometry[] = []
  const lamps: MeshStandardMaterial[] = []
  const aligned = new Matrix4()
  model.updateMatrixWorld(true)
  root.updateMatrixWorld(true)

  function attach(source: Mesh, geometry: BufferGeometry, part: Part) {
    const material = part === 'brakeLamp' && source.material instanceof MeshStandardMaterial ? source.material.clone() : source.material
    if (part === 'brakeLamp' && material instanceof MeshStandardMaterial) {
      material.emissive.set('#ff2514')
      lamps.push(material)
    }
    const mesh = new Mesh(geometry, material)
    mesh.name = `${source.name}.${part}`
    mesh.receiveShadow = true
    const parent = pivots[part]
    aligned.copy(parent.matrixWorld).invert().multiply(source.matrixWorld)
    aligned.decompose(mesh.position, mesh.quaternion, mesh.scale)
    parent.add(mesh)
  }

  model.traverse(source => {
    if (!(source instanceof Mesh)) return
    const nodeName = typeof source.userData.name === 'string' ? source.userData.name : source.name
    const original: BufferGeometry = source.geometry
    const index = original.getIndex()
    if (!index || !mechanicalMeshes.has(nodeName)) {
      attach(source, original, 'frame')
      return
    }

    const assignments = connectedParts(source, nodeName, index)
    if (assignments.size === 1) {
      attach(source, original, assignments.keys().next().value ?? 'frame')
      return
    }

    for (const [part, indices] of assignments) {
      const geometry = new BufferGeometry()
      for (const name of Object.keys(original.attributes)) geometry.setAttribute(name, original.getAttribute(name))
      geometry.setIndex(indices)
      sections.push(geometry)
      attach(source, geometry, part)
    }
  })

  return { root, steer, frontWheel, rearWheel, brakePositive, brakeNegative, sections, lamps }
}

export function Scooter({ rig }: { rig: RefObject<ScooterRigState> }) {
  const model = useFittedModel('scooter.glb')
  const assembly = useMemo(() => createRig(model), [model])

  useEffect(() => () => {
    assembly.sections.forEach(section => section.dispose())
    assembly.lamps.forEach(lamp => lamp.dispose())
  }, [assembly])

  useFrame(() => {
    const { steer, brake, wheelAngle } = rig.current
    assembly.steer.rotation.y = steer
    assembly.frontWheel.rotation.x = assembly.rearWheel.rotation.x = wheelAngle
    assembly.brakePositive.rotation.y = .28 * brake
    assembly.brakeNegative.rotation.y = -.28 * brake
    assembly.lamps.forEach(lamp => { lamp.emissiveIntensity = .12 + brake * 1.65 })
  }, -1.5)

  return <primitive object={assembly.root} />
}
