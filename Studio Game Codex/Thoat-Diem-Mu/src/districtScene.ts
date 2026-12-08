import raw from './district1.json'
import { closestOnPath, createSurfaceBatch, isInside, vertexAverage, type MapPoint, type Position } from './districtGeometry'
import { roadCenterZ, WORLD } from './simulation'

export type Shape = 'box' | 'cylinder' | 'crown'

export interface Element {
  position: Position
  size: Position
  yaw: number
  color: string
}

export interface TextSign {
  position: Position
  yaw: number
  size: [number, number]
  title: string
  subtitle?: string
  color: string
  background: string
}

interface Road {
  id: number
  name: string
  kind: string
  width: number
  points: MapPoint[]
}

interface Building {
  id: number
  height: number
  points: MapPoint[]
}

const district = raw as unknown as { roads: Road[]; buildings: Building[]; campus: MapPoint[]; gate: MapPoint }
const corridor: MapPoint[] = [[0, 50], [0, 0], [172, 0], [district.gate[0] + 35, -4]]
const largeRoad = new Set(['trunk', 'primary', 'secondary', 'tertiary', 'residential'])
const drivingStreets = new Set(['Pasteur', 'Lý Tự Trọng'])
const facadeColors = ['#b8a184', '#c3a98e', '#d1b599', '#b3b6a9', '#c8c4af', '#d0c4aa', '#aeb6b0']
const roofColors = ['#92988a', '#a49787', '#a99b8b', '#a1a49b', '#a89e91', '#b0a398', '#a5a8a2']
const linePaint = '#f2ecd9'

const nearCorridor = (point: MapPoint, distance: number) => closestOnPath(point, corridor).distance < distance

function streetGrade(road: Road) {
  return largeRoad.has(road.kind) && road.width >= 6
}

function roadCenter(point: MapPoint, roads: Road[]) {
  return roads.reduce<{ point: MapPoint; distance: number }>((best, road) => {
    const closest = closestOnPath(point, road.points)
    return closest.distance < best.distance ? closest : best
  }, { point, distance: Infinity })
}

function walkPath(path: MapPoint[], spacing: number, visit: (center: MapPoint, forward: MapPoint) => void) {
  let carry = spacing / 2
  for (let index = 1; index < path.length; index++) {
    const [x, z] = path[index - 1]
    const dx = path[index][0] - x
    const dz = path[index][1] - z
    const length = Math.hypot(dx, dz)
    if (length < .02) continue
    const forward: MapPoint = [dx / length, dz / length]
    for (; carry < length; carry += spacing) visit([x + carry * forward[0], z + carry * forward[1]], forward)
    carry -= length
  }
}

export function createDistrictScene() {
  const batches = createSurfaceBatch()
  const shapes: Record<Shape, Element[]> = { box: [], cylinder: [], crown: [] }
  const signs: TextSign[] = []

  function part(shape: Shape, position: Position, size: Position, color: string, yaw = 0) {
    shapes[shape].push({ position, size, yaw, color })
  }

  function frontage(origin: Position, yaw: number) {
    const cosine = Math.cos(yaw)
    const sine = Math.sin(yaw)
    const transform = (x: number, y: number, z: number): Position => [
      origin[0] + x * cosine + z * sine, origin[1] + y, origin[2] - x * sine + z * cosine,
    ]
    return {
      part(x: number, y: number, z: number, w: number, h: number, d: number, color: string, shape: Shape = 'box') {
        part(shape, transform(x, y, z), [w, h, d], color, yaw)
      },
      sign(x: number, y: number, z: number, sign: Omit<TextSign, 'position' | 'yaw'>) {
        signs.push({ ...sign, position: transform(x, y, z), yaw })
      },
    }
  }

  const roads = district.roads.filter(road => road.points.length > 1 && (
    road.points.some(point => nearCorridor(point, 107)) || corridor.some(point => closestOnPath(point, road.points).distance < 90)
  )).map(road => drivingStreets.has(road.name) ? { ...road, width: WORLD.roadHalfWidth * 2 } : road)
  const relevantStreets = roads.filter(streetGrade)
  const streetPaving = new Set(['footway', 'pedestrian', 'path', 'cycleway', 'steps'])
  const buildings = district.buildings.filter(building => building.points.length >= 3 && building.points.some(point => nearCorridor(point, 114)))
  const isFree = (point: MapPoint) => !buildings.some(building => isInside(point, building.points))

  batches.fill([[-210, -180], [500, -180], [490, 250], [-210, 250]], -.16, '#aaa996')
  batches.fill(district.campus, -.1, '#a0a480')

  function shoulders(road: Road) {
    return road.kind === 'residential' ? 1.3 : 2.1
  }

  for (const [index, road] of roads.entries()) {
    const y = index * .000004
    if (streetGrade(road)) batches.ribbon(road.points, road.width + shoulders(road) * 2, -.055 + y, '#c6beb0')
    const color = streetPaving.has(road.kind) ? '#b8b6a5' : streetGrade(road) ? '#4b5862' : '#797f7d'
    batches.ribbon(road.points, road.width, streetPaving.has(road.kind) ? -.085 + y : y, color)
  }

  for (const building of buildings) {
    const height = Math.max(3, Math.min(56, building.height))
    const index = building.id % facadeColors.length
    const center = vertexAverage(building.points)
    const school = isInside(center, district.campus)
    const body = school ? '#dbbd86' : facadeColors[index]
    batches.building(building.points, height, body, school ? '#a17b62' : roofColors[index])
    if (!building.points.some(point => nearCorridor(point, 39))) continue

    for (let edge = 0; edge < building.points.length; edge++) {
      const a = building.points[edge]
      const b = building.points[(edge + 1) % building.points.length]
      const length = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (length < 4) continue
      const x = (a[0] + b[0]) / 2
      const z = (a[1] + b[1]) / 2
      const facing = roadCenter([x, z], relevantStreets)
      if (facing.distance > 35) continue
      const nx = (b[1] - a[1]) / length
      const nz = (a[0] - b[0]) / length
      const side = isInside([x + nx * .45, z + nz * .45], building.points) ? -1 : 1
      const nxOut = nx * side
      const nzOut = nz * side
      if (nxOut * (facing.point[0] - x) + nzOut * (facing.point[1] - z) < .25 * facing.distance) continue
      const yaw = Math.atan2(nxOut, nzOut)
      const face = frontage([x, 0, z], yaw)
      const bays = Math.min(18, Math.max(2, Math.floor(length / 3.05)))
      const bay = length / bays
      const floors = Math.max(1, Math.floor(height / 3.2))
      for (let floor = 0; floor < floors; floor++) {
        const band = height * (floor + .5) / floors
        if (floor === 0 || floor % 3 === 0) face.part(0, band + .88, -.025, length, .15, .21, '#ded1b7')
        for (let window = 0; window < bays; window++) {
          const position = (window - (bays - 1) / 2) * bay
          const opening = floor === 0 ? bay * .66 : Math.min(1.58, bay * .66)
          face.part(position, band, .03, opening + .12, 1.69, .09, '#ddcfb4')
          face.part(position, band, .088, opening, 1.55, .041, (floor + window + index) % 7 ? '#486365' : '#7a8e84')
          face.part(position, band + .41, .115, opening - .07, .42, .022, '#80948c')
          if (height < 19) face.part(position, band, .121, .048, 1.55, .027, '#d0c9ad')
        }
      }
      face.part(0, height - .2, -.024, length, .29, .28, '#ded2b7')
    }
  }

  function available(point: MapPoint, road: Road, inset: number) {
    return !roads.some(other => other.id !== road.id && !streetPaving.has(other.kind) &&
      closestOnPath(point, other.points).distance < other.width / 2 + inset)
  }

  function tree(x: number, z: number, height: number, variation: number) {
    part('box', [x, -.004, z], [1.18, .19, 1.18], '#929875')
    part('cylinder', [x, height * .36, z], [.2, height * .72, .2], '#796353')
    const colors = ['#708553', '#80995e', '#8da163', '#5a8058', '#779656']
    const crowns = [[-.9, .67, 0, 1.88], [.86, .79, -.16, 1.78], [0, .94, .17, 2.08], [.13, .73, .68, 1.74], [-.39, .78, -.74, 1.91]]
    crowns.forEach(([dx, y, dz, size], index) => {
      part('crown', [x + dx, height * y, z + dz], [size, size * .85, size], colors[(index + variation) % colors.length], index * .7)
    })
  }

  function lamp(x: number, z: number, nx: number, nz: number) {
    const pole = frontage([x, -.04, z], Math.atan2(nx, nz))
    pole.part(0, .26, 0, .22, .54, .22, '#425250', 'cylinder')
    pole.part(0, 2.75, 0, .11, 5.5, .11, '#53686b', 'cylinder')
    pole.part(0, 5.44, .4, .07, .074, .79, '#53686b')
    pole.part(0, 5.39, .85, .28, .11, .29, '#374e52')
    pole.part(0, 5.331, .85, .23, .012, .235, '#efe3b7')
  }

  for (const road of relevantStreets) {
    if (road.width < 8) continue
    walkPath(road.points, 7, ([x, z], [dx, dz]) => {
      if (!nearCorridor([x, z], 24) || !available([x, z], road, 5.2)) return
      const yaw = Math.atan2(dx, dz)
      part('box', [x, .012, z], [.12, .018, 2.35], '#ded4ae', yaw)
    })
    walkPath(road.points, 2.4, ([x, z], [dx, dz]) => {
      if (!nearCorridor([x, z], 37)) return
      const yaw = Math.atan2(dx, dz)
      for (const side of [-1, 1]) {
        const offset = road.width / 2 + .09
        const edge: MapPoint = [x - dz * side * offset, z + dx * side * offset]
        if (available(edge, road, 1.7)) part('box', [edge[0], .014, edge[1]], [.18, .16, 2.34], '#d1c5ae', yaw)
      }
    })
    walkPath(road.points, 11.7, ([x, z], [dx, dz]) => {
      if (!nearCorridor([x, z], 47) || !available([x, z], road, 7.8)) return
      for (const side of [-1, 1]) {
        const nx = -dz * side
        const nz = dx * side
        const margin = road.width / 2 + 1.18
        const point: MapPoint = [x + nx * margin, z + nz * margin]
        if (!isFree(point) || Math.hypot(point[0] - district.gate[0], point[1] - district.gate[1]) < 8) continue
        const variant = Math.abs(Math.round(x + z + side * 7))
        if (variant % 3 === 0) lamp(point[0], point[1], -nx, -nz)
        else tree(point[0], point[1], 4.1 + variant % 7 * .31, variant % 5)
      }
    })
  }

  const curb = '#d2c7ac'
  const origin = frontage([0, 0, 0], 0)
  for (const side of [-1, 1]) {
    for (let stripe = -4.9; stripe <= 5; stripe += .81) {
      if (side === 1) origin.part(stripe, .015, side * 8.65, .44, .023, 2.34, linePaint)
      origin.part(side * 8.65, .015, stripe, 2.34, .023, .44, linePaint)
    }
    if (side === 1) origin.part(side * 2.96, .018, side * WORLD.northStopLine, 5.45, .024, .16, linePaint)
    origin.part(side * WORLD.eastStopLine, .018, -side * 2.96, .16, .024, 5.45, linePaint)
  }

  for (const [x, z] of [[-7.4, -6.85], [7.05, -6.85], [-6.9, 6.85], [7.05, 6.85]]) {
    part('cylinder', [x, .19, z], [.21, .36, .21], '#4b5554')
    part('cylinder', [x, 1.82, z], [.10, 3.60, .10], '#53696a')
  }

  function bay(x: number, z: number, yaw: number) {
    const marking = frontage([x, 0, z], yaw)
    marking.part(0, .012, 0, 1.58, .015, 5.2, '#617a73')
    for (const side of [-1, 1]) {
      marking.part(side * .76, .023, 0, .066, .016, 5.11, '#e4dfb2')
      marking.part(0, .023, side * 2.52, 1.53, .016, .066, '#e4dfb2')
      marking.part(0, .023, side * 2.15, .93, .016, .075, '#afc0a1')
    }
  }

  bay(WORLD.phonePullout.x, WORLD.phonePullout.z, 0)
  bay(WORLD.school.x, WORLD.school.z, Math.PI / 2)

  // The starting shelter and signage are fictional additions to the map fixture.
  const home = frontage([9.12, -.045, WORLD.home.z - .1], -Math.PI / 2)
  home.part(0, .04, 0, 4.4, .12, 2.4, '#d1c4a8')
  home.part(0, 2.03, -.26, 4.15, .17, 1.83, '#8d725b')
  home.part(0, 2.17, -.26, 4.34, .15, 1.98, '#94705b')
  home.part(0, .98, -.86, 3.71, 1.86, .1, '#ae9b82')
  for (const side of [-1, 1]) home.part(side * 1.91, 1.05, .48, .105, 2.12, .105, '#5c6a60')
  home.part(0, .46, -.48, 2.64, .16, .57, '#765c4e')
  home.sign(0, 1.71, -.80, { size: [2.63, .32], title: 'ĐIỂM XUẤT PHÁT', background: '#355546', color: '#fff0c7' })

  const streetMarker = frontage([8.2, -.04, 12.8], -.48)
  streetMarker.part(0, 1.43, 0, .084, 2.89, .084, '#4b615e', 'cylinder')
  streetMarker.part(.58, 2.61, 0, 2.18, .39, .13, '#33584d')
  streetMarker.sign(.58, 2.61, .073, { size: [2.08, .33], title: 'PASTEUR', background: '#33584d', color: '#f8eaca' })
  streetMarker.part(-.71, 2.22, 0, 2.18, .39, .13, '#33584d')
  streetMarker.sign(-.71, 2.22, .073, { size: [2.08, .33], title: 'LÝ TỰ TRỌNG', background: '#33584d', color: '#f8eaca' })

  const [gateX, gateZ] = district.gate
  const entrance = frontage([gateX, -.055, gateZ], .0159)
  const curbAtGate = roadCenterZ(WORLD.school.x) - WORLD.roadHalfWidth
  const approachLength = curbAtGate - gateZ
  entrance.part(0, .021, approachLength / 2, 5.74, .09, approachLength, '#cfc3a9')
  entrance.part(0, .054, 1, 4.48, .16, 1.9, '#dcd1b6')
  entrance.part(0, .085, .15, 4.48, .19, 1.9, '#e0d4b7')
  entrance.part(0, 2.77, -.02, 5.83, .65, .43, '#debf86')
  entrance.part(0, 3.17, -.01, 6.14, .21, .68, '#e7cd9a')
  entrance.part(0, 3.303, -.01, 5.92, .08, .6, '#9e765a')
  entrance.sign(0, 2.77, .21, { size: [5.5, .55], title: 'TRẦN ĐẠI NGHĨA', subtitle: 'TRƯỜNG THCS – THPT', background: '#335047', color: '#f7dfab' })
  for (const side of [-1, 1]) {
    entrance.part(side * 2.59, 1.42, .01, .57, 2.79, .55, '#d5ad77')
    entrance.part(side * 2.59, .31, 0, .75, .6, .67, '#b48b67')
    entrance.part(side * 2.59, 2.62, .01, .67, .16, .68, '#e8c999')
    for (let fence = 3.2; fence < 16.5; fence += 2.2) {
      entrance.part(side * fence, .43, 0, 2.16, .87, .2, '#c7a37d')
      entrance.part(side * fence, .87, 0, 2.16, .09, .28, curb)
      entrance.part(side * fence, 1.26, 0, 2.16, .048, .047, '#405f53')
      for (let rail = -.9; rail < 1; rail += .18) entrance.part(side * fence + rail, 1.11, 0, .034, .42, .049, '#405f53')
    }
    tree(gateX + side * 8.2, gateZ - 3.9, 5.15, side === -1 ? 4 : 2)
  }

  const arrival = frontage([gateX - 4.9, -.05, curbAtGate - .97], -Math.PI / 2)
  arrival.part(0, 1.16, 0, .09, 2.31, .09, '#4b615e', 'cylinder')
  arrival.part(0, 2.14, 0, 1.59, .57, .13, '#335047')
  arrival.sign(0, 2.14, .074, { title: 'CỔNG TRƯỜNG', size: [1.5, .48], background: '#335047', color: '#f7dfab' })

  return { surface: batches.geometry(), shapes, signs }
}
