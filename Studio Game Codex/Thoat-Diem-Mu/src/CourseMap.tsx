import { useEffect, useRef } from 'react'
import district from './district1.json'
import { WORLD } from './simulation'
import type { ViewFrame } from './view'

export type MapView = 'route' | 'district'
const routeBounds = [-28, -85, 325, 78]
const mainRoads = new Set(['trunk', 'primary', 'secondary', 'tertiary'])

function projection(width: number, height: number, view: MapView) {
  const [left, top, right, bottom] = view === 'district' ? district.bounds : routeBounds
  const scale = Math.min((width - 24) / (right - left), (height - 24) / (bottom - top))
  const offsetX = width / 2 - (left + right) / 2 * scale
  const offsetY = height / 2 - (top + bottom) / 2 * scale
  return { scale, x: (world: number) => offsetX + world * scale, z: (world: number) => offsetY + world * scale }
}

function path(context: CanvasRenderingContext2D, points: readonly (readonly number[])[], x: (value: number) => number, z: (value: number) => number) {
  context.beginPath()
  points.forEach(([px, pz], index) => {
    if (index) context.lineTo(x(px), z(pz))
    else context.moveTo(x(px), z(pz))
  })
}

function outlinedLabel(context: CanvasRenderingContext2D, value: string, x: number, y: number) {
  context.strokeStyle = '#182c28'
  context.lineWidth = 3
  context.strokeText(value, x, y)
  context.fillText(value, x, y)
}

export function drawDistrictBase(context: CanvasRenderingContext2D, width: number, height: number, view: MapView) {
  const { x, z, scale } = projection(width, height, view)
  context.fillStyle = '#192d29'
  context.fillRect(0, 0, width, height)
  if (view === 'route') {
    context.fillStyle = '#314640'
    for (const building of district.buildings) {
      path(context, building.points, x, z)
      context.fill()
    }
  }
  context.fillStyle = '#3e6356'
  path(context, district.campus, x, z)
  context.fill()
  context.lineJoin = 'round'
  context.lineCap = 'round'
  for (const road of district.roads) {
    const main = mainRoads.has(road.kind)
    context.strokeStyle = main ? '#617570' : '#405651'
    context.lineWidth = Math.max(main ? 1.6 : 0.8, road.width * scale * 0.57)
    path(context, road.points, x, z)
    context.stroke()
  }
  context.textAlign = 'center'
  if (view === 'district') {
    context.font = '600 12px system-ui'
    for (const place of district.landmarks) {
      const px = x(place.point[0])
      const pz = z(place.point[1])
      if (px < 62 || pz < 15 || px > width - 62 || pz > height - 5) continue
      context.fillStyle = '#e3d393'
      context.beginPath()
      context.arc(px, pz, 3, 0, Math.PI * 2)
      context.fill()
      outlinedLabel(context, place.name, px, pz - 8)
    }
  }

  context.strokeStyle = '#bcebb4'
  context.lineWidth = view === 'district' ? 3.2 : 2.9
  path(context, WORLD.route.map(point => [point.x, point.z]), x, z)
  context.stroke()
  const large = width >= 460
  const labels = view === 'district' ? [[180, 26, 'Lý Tự Trọng']] as const :
    [[-3, 66, 'Pasteur'], [118, 20, 'Lý Tự Trọng'], [173, -22, 'Đồng Khởi']] as const
  if (large || view === 'route') {
    context.font = `600 ${large ? 13 : 11}px system-ui`
    context.fillStyle = '#c6dbd1'
    for (const [px, pz, name] of labels) outlinedLabel(context, name, x(px), z(pz))
  }
  for (const [point, color, label] of [
    [WORLD.home, '#f1d194', 'Nhà'], [WORLD.school, '#d6f5bb', large ? 'Trần Đại Nghĩa' : 'Trường'],
  ] as const) {
    context.fillStyle = color
    context.beginPath()
    context.arc(x(point.x), z(point.z), large ? 5 : 4, 0, Math.PI * 2)
    context.fill()
    context.font = `bold ${large ? 14 : 11}px system-ui`
    outlinedLabel(context, label, x(point.x), z(point.z) - 10)
  }
}

export function drawDistrictVehicles(context: CanvasRenderingContext2D, width: number, height: number, view: MapView, sample: ViewFrame) {
  const { x, z } = projection(width, height, view)
  if (sample.truck.status !== 'gone') {
    context.fillStyle = '#faaf80'
    context.save()
    context.translate(x(sample.truck.x), z(sample.truck.z))
    context.rotate(sample.truck.heading)
    context.fillRect(-2, -3, 4, 9)
    context.restore()
  }
  context.fillStyle = '#fffdf2'
  context.strokeStyle = '#1b705a'
  context.lineWidth = 2
  context.save()
  context.translate(x(sample.player.x), z(sample.player.z))
  context.rotate(sample.player.heading)
  path(context, [[0, -7], [5, 5], [0, 2], [-5, 5]], value => value, value => value)
  context.closePath()
  context.stroke()
  context.fill()
  context.restore()
}

export function CourseMap({ sample, view = 'route', large = false }: { sample: ViewFrame; view?: MapView; large?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const backdrop = useRef<HTMLCanvasElement | null>(null)
  const width = large ? 800 : 300
  const height = large ? 440 : 152

  useEffect(() => {
    const base = document.createElement('canvas')
    base.width = width
    base.height = height
    const context = base.getContext('2d')
    if (!context) return
    drawDistrictBase(context, width, height, view)
    backdrop.current = base
  }, [width, height, view])

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context || !backdrop.current) return
    context.drawImage(backdrop.current, 0, 0)
    drawDistrictVehicles(context, width, height, view, sample)
  }, [sample, width, height, view])

  return <canvas ref={canvas} className="course-map" width={width} height={height} role="img"
    aria-label={view === 'district' ? 'Bản đồ đường phố Quận 1 cũ và tuyến tới trường' : 'Bản đồ tuyến Pasteur, Lý Tự Trọng và Trường Trần Đại Nghĩa'} />
}
