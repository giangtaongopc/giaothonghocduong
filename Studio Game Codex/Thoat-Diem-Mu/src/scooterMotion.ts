import { damp } from 'three/src/math/MathUtils.js'
import { SCOOTER_WHEEL_RADIUS } from './Scooter'

export type RiderAction = 'ride' | 'stand' | 'walk' | 'mount' | 'dismount'

export type ScooterMotion = {
  speed: number; steer: number; brake: number; lean: number; wheelAngle: number;
  action: RiderAction; actionTime: number;
}

export function updateScooterMotion(motion: ScooterMotion, speed: number, turnRate: number, braking: number, delta: number) {
  const moving = Math.min(1, speed / 3)
  motion.speed = speed
  motion.steer = damp(motion.steer, -Math.max(-0.38, Math.min(0.38, turnRate * 0.34)), 12, delta)
  motion.brake = damp(motion.brake, Math.max(0, Math.min(1, braking)), 17, delta)
  motion.lean = damp(motion.lean, -motion.steer * moving * 0.58, 8, delta)
  motion.wheelAngle = (motion.wheelAngle + speed * delta / SCOOTER_WHEEL_RADIUS) % (2 * Math.PI)
  motion.actionTime += delta
}

export function makeScooterMotion(): ScooterMotion {
  return { speed: 0, steer: 0, brake: 0, lean: 0, wheelAngle: 0, action: 'ride', actionTime: 0 }
}
