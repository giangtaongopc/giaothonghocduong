import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three'

export type MapPoint = readonly [number, number]
export type Position = [number, number, number]

export function closestOnPath(point: MapPoint, path: readonly MapPoint[]) {
  let nearest = path[0]
  let direction: MapPoint = [1, 0]
  let distance = Infinity
  for (let index = 1; index < path.length; index++) {
    const [x, z] = path[index - 1]
    const dx = path[index][0] - x
    const dz = path[index][1] - z
    const lengthSquared = dx * dx + dz * dz
    if (lengthSquared < 1e-5) continue
    const position = ((point[0] - x) * dx + (point[1] - z) * dz) / lengthSquared
    const t = Math.min(1, Math.max(0, position))
    const center: MapPoint = [x + dx * t, z + dz * t]
    const offset = Math.hypot(center[0] - point[0], center[1] - point[1])
    if (offset < distance) {
      nearest = center
      const length = Math.sqrt(lengthSquared)
      direction = [dx / length, dz / length]
      distance = offset
    }
  }
  return { point: nearest, direction, distance }
}

export function vertexAverage(points: readonly MapPoint[]): MapPoint {
  const sums = points.reduce(([sumX, sumZ], [x, z]) => [sumX + x, sumZ + z], [0, 0])
  return [sums[0] / points.length, sums[1] / points.length]
}

export function isInside(point: MapPoint, polygon: readonly MapPoint[]) {
  let inside = false
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const [aX, aZ] = polygon[index]
    const [bX, bZ] = polygon[previous]
    if ((aZ > point[1]) !== (bZ > point[1]) && point[0] < (bX - aX) * (point[1] - aZ) / (bZ - aZ) + aX) inside = !inside
  }
  return inside
}

function openRing(path: readonly MapPoint[]) {
  return path.filter(([x, z], index) => {
    const previous = path[(index + path.length - 1) % path.length]
    return Math.hypot(x - previous[0], z - previous[1]) > 0.01
  })
}

function offsetAt(path: readonly MapPoint[], index: number, width: number): MapPoint {
  const previous = path[Math.max(0, index - 1)]
  const current = path[index]
  const next = path[Math.min(path.length - 1, index + 1)]
  const beforeLength = Math.hypot(current[0] - previous[0], current[1] - previous[1])
  const afterLength = Math.hypot(next[0] - current[0], next[1] - current[1])
  const before = beforeLength ? [(previous[1] - current[1]) / beforeLength, (current[0] - previous[0]) / beforeLength] : null
  const after = afterLength ? [(current[1] - next[1]) / afterLength, (next[0] - current[0]) / afterLength] : null
  if (!before && !after) return [0, 0]
  if (!before || !after) {
    const normal = before ?? after!
    return [normal[0] * width, normal[1] * width]
  }
  const turnX = before[0] + after[0]
  const turnZ = before[1] + after[1]
  const turnLength = Math.hypot(turnX, turnZ)
  if (turnLength < .2) return [after[0] * width, after[1] * width]
  const miterX = turnX / turnLength
  const miterZ = turnZ / turnLength
  const miterWidth = width / Math.max(.55, miterX * before[0] + miterZ * before[1])
  return [miterX * miterWidth, miterZ * miterWidth]
}

// Geometry for static surfaces is combined by material so footprint count does not set draw-call count.
export function createSurfaceBatch() {
  const positions: number[] = []
  const colors: number[] = []

  function triangle(a: Position, b: Position, c: Position, tint: Color) {
    positions.push(...a, ...b, ...c)
    colors.push(tint.r, tint.g, tint.b, tint.r, tint.g, tint.b, tint.r, tint.g, tint.b)
  }

  function polygon(points: readonly MapPoint[], y: number, tint: Color) {
    const ring = openRing(points)
    const nodes = ring.map(([x, z]) => new Vector2(x, -z))
    const at = (index: number): Position => [ring[index][0], y, ring[index][1]]
    for (const [a, b, c] of ShapeUtils.triangulateShape(nodes, [])) triangle(at(a), at(b), at(c), tint)
  }

  return {
    ribbon(points: readonly MapPoint[], width: number, y: number, color: string) {
      const offsets = points.map((_, index) => offsetAt(points, index, width / 2))
      const tint = new Color(color)
      const at = (index: number, side: number): Position => [
        points[index][0] + offsets[index][0] * side, y, points[index][1] + offsets[index][1] * side,
      ]
      for (let index = 1; index < points.length; index++) {
        triangle(at(index - 1, 1), at(index, 1), at(index - 1, -1), tint)
        triangle(at(index - 1, -1), at(index, 1), at(index, -1), tint)
      }
    },
    fill(points: readonly MapPoint[], y: number, color: string) { polygon(points, y, new Color(color)) },
    building(points: readonly MapPoint[], height: number, wall: string, roof: string) {
      const ring = openRing(points)
      if (ring.length < 3) return
      const shape = ring.map(([x, z]) => new Vector2(x, z))
      if (ShapeUtils.isClockWise(shape)) ring.reverse()
      const tint = new Color(wall)
      for (let index = 0; index < ring.length; index++) {
        const [aX, aZ] = ring[index]
        const [bX, bZ] = ring[(index + 1) % ring.length]
        const lowerA: Position = [aX, -.13, aZ]
        const upperA: Position = [aX, height, aZ]
        const lowerB: Position = [bX, -.13, bZ]
        const upperB: Position = [bX, height, bZ]
        triangle(lowerA, upperA, lowerB, tint)
        triangle(lowerB, upperA, upperB, tint)
      }
      polygon(ring, height, new Color(roof))
    },
    geometry() {
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
      geometry.computeVertexNormals()
      return geometry
    },
  }
}
