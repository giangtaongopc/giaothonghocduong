import { useEffect, useRef } from 'react'
import { WORLD } from './simulation'
import type { ViewFrame } from './view'

export function CourseMap({ sample }: { sample: ViewFrame }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return
    const x = (world: number) => (world + 21) * 3.4
    const z = (world: number) => (world + 13) * 3.4
    context.fillStyle = '#192a27'
    context.fillRect(0, 0, 270, 220)
    context.fillStyle = '#334541'
    context.fillRect(x(-WORLD.roadHalfWidth), 0, WORLD.roadHalfWidth * 6.8, 220)
    context.fillRect(0, z(-WORLD.roadHalfWidth), 270, WORLD.roadHalfWidth * 6.8)
    context.lineJoin = 'round'
    context.lineCap = 'round'
    context.strokeStyle = '#93d6ae'
    context.setLineDash([5, 5])
    context.lineWidth = 2.5
    context.beginPath()
    context.moveTo(x(WORLD.home.x), z(WORLD.home.z))
    context.lineTo(x(WORLD.junction.x), z(WORLD.junction.z + 3))
    context.lineTo(x(WORLD.school.x), z(WORLD.school.z))
    context.stroke()
    context.setLineDash([])
    for (const [point, color, label] of [[WORLD.home, '#dfc996', 'Nhà'], [WORLD.school, '#bee7a0', 'Trường']] as const) {
      context.fillStyle = color
      context.beginPath()
      context.arc(x(point.x), z(point.z), 5, 0, Math.PI * 2)
      context.fill()
      context.font = '600 13px system-ui'
      context.textAlign = 'center'
      context.fillText(label, x(point.x), z(point.z) - 12)
    }
    if (sample.truck.status !== 'gone') {
      context.fillStyle = '#faaf80'
      context.save()
      context.translate(x(sample.truck.x), z(sample.truck.z))
      context.rotate(sample.truck.heading)
      context.fillRect(-3.5, -13, 7, 26)
      context.restore()
    }
    context.fillStyle = '#eaf7e8'
    context.strokeStyle = '#2a8e72'
    context.lineWidth = 3
    context.save()
    context.translate(x(sample.player.x), z(sample.player.z))
    context.rotate(sample.player.heading)
    context.beginPath()
    context.moveTo(0, -8)
    context.lineTo(6, 6)
    context.lineTo(0, 3)
    context.lineTo(-6, 6)
    context.closePath()
    context.stroke()
    context.fill()
    context.restore()
  }, [sample])

  return <canvas ref={canvas} className="course-map" width={270} height={220} role="img" aria-label="Bản đồ tuyến đi từ nhà qua ngã tư đến trường" />
}
