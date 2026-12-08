import { VRMLoaderPlugin, VRMUtils, type VRMHumanBoneName } from '@pixiv/three-vrm'
import { useFrame, useLoader } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import { Group, MathUtils, Mesh, Quaternion, Vector3, type Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { useOriginalModel } from './models'
import type { VehicleId } from './simulation'
import type { PanelRig } from './riderRig'
import { riderGeometry } from './riderRig'
import type { ViewFrame } from './view'
import { makeScooterMotion, type ScooterMotion } from './scooterMotion'
import { SCOOTER_FOOT, SCOOTER_GRIP, SCOOTER_STEERING_PIVOT } from './Scooter'

const vectors = Array.from({ length: 16 }, () => new Vector3())
const rotation = new Quaternion()
const vertical = new Vector3(0, 1, 0)
const steeringPivot = new Vector3(...SCOOTER_STEERING_PIVOT)
const idleMotion = makeScooterMotion()

function pointAt(joint: Object3D, child: Object3D, target: Vector3) {
  const toward = joint.parent!.worldToLocal(vectors[10].copy(target)).sub(joint.position).normalize()
  const current = vectors[11].copy(child.position).applyQuaternion(joint.quaternion).normalize()
  joint.quaternion.premultiply(rotation.setFromUnitVectors(current, toward))
  joint.updateWorldMatrix(true, true)
}

function pinLimb(upper: Object3D, lower: Object3D, end: Object3D, goal: Vector3, bend: Vector3) {
  const start = upper.getWorldPosition(vectors[0])
  const direction = vectors[1].copy(goal).sub(start)
  const distance = direction.length()
  if (distance < 0.001) return
  direction.divideScalar(distance)
  const a = lower.position.length()
  const b = end.position.length()
  const length = Math.max(Math.abs(a - b) + 0.001, Math.min(distance, a + b - 0.001))
  const projected = (a * a - b * b + length * length) / (2 * length)
  const sideways = vectors[2].copy(bend).addScaledVector(direction, -bend.dot(direction)).normalize()
  const elbow = vectors[3].copy(start).addScaledVector(direction, projected)
    .addScaledVector(sideways, Math.sqrt(Math.max(0, a * a - projected * projected)))
  pointAt(upper, lower, elbow)
  pointAt(lower, end, goal)
}

const geometry = {
  bicycle: riderGeometry.bicycle,
  scooter: riderGeometry.scooter,
}

export function Rider({ actor, frame, vehicle, holdingPhone, motion, eye, helmetVisible = true }: {
  actor: RefObject<Group | null>; frame: RefObject<ViewFrame>; vehicle: VehicleId; holdingPhone: boolean;
  motion?: RefObject<ScooterMotion>; helmetVisible?: boolean;
  eye?: RefObject<Vector3 | null>;
}) {
  const url = `${import.meta.env.BASE_URL}assets/${vehicle === 'scooter' ? 'vietnamese-rider.vrm' : 'student.vrm'}`
  const gltf = useLoader(GLTFLoader, url, loader => loader.register(parser => new VRMLoaderPlugin(parser)))
  const helmet = useOriginalModel('helmet.glb')
  const helmetMount = useRef<Group>(null)
  const crank = useRef(0)
  const standFoot = useRef(1)
  const vrm = gltf.userData.vrm as import('@pixiv/three-vrm').VRM
  const rig = useMemo(() => {
    VRMUtils.rotateVRM0(vrm)
    vrm.humanoid.resetNormalizedPose()
    vrm.firstPerson?.setup()
    vrm.scene.traverse(node => {
      if (!(node instanceof Mesh)) return
      node.castShadow = true
      const materials = Array.isArray(node.material) ? node.material : [node.material]
      if (vehicle === 'scooter' && materials.every(material => /_Tops_/.test(material.name))) {
        node.layers.set(vrm.firstPerson?.thirdPersonOnlyLayer ?? 10)
      }
    })
    const bone = (name: VRMHumanBoneName) => vrm.humanoid.getNormalizedBoneNode(name)!
    const limb = (side: 'left' | 'right', type: 'arm' | 'leg') => {
      const names = type === 'arm' ? ['UpperArm', 'LowerArm', 'Hand'] : ['UpperLeg', 'LowerLeg', 'Foot']
      return names.map(name => bone(`${side}${name}` as VRMHumanBoneName)) as [Object3D, Object3D, Object3D]
    }
    const limbs = [limb('left', 'arm'), limb('right', 'arm'), limb('left', 'leg'), limb('right', 'leg')]
    const neutral = limbs.flat().map(joint => ({ joint, quaternion: joint.quaternion.clone() }))
    return { bone, limbs, neutral, hipHeight: bone('hips').position.y, head: vrm.humanoid.getRawBoneNode('head') }
  }, [vrm, vehicle])

  useFrame(({ clock, camera }, delta) => {
    const root = actor.current
    if (!root) return
    const { speed } = frame.current.player
    const mount: PanelRig = geometry[vehicle]
    const scooter = vehicle === 'scooter'
    const state = motion?.current ?? idleMotion
    const transition = MathUtils.smoothstep(state.actionTime, 0, 1.55)
    const seated = state.action === 'ride' ? 1 : state.action === 'mount' ? transition : state.action === 'dismount' ? 1 - transition : 0
    const walk = state.action === 'walk' && state.actionTime < 2.2 ? state.actionTime * 7.4 : 0
    const crossingSeat = state.action === 'mount' || state.action === 'dismount' ? Math.sin(transition * Math.PI) : 0
    const dt = Math.min(delta, 0.05)
    standFoot.current = MathUtils.damp(standFoot.current, speed < 0.34 ? 1 : 0, 8, dt)
    const hips = rig.bone('hips')
    hips.position.y = MathUtils.lerp(rig.hipHeight - 0.012 + Math.abs(Math.sin(walk)) * 0.035,
      rig.hipHeight + mount.hipHeight - 1, seated)
    // The VRM 0.x normalized rig faces -Z before its scene is rotated for the bike.
    hips.position.z = -mount.hipZ * seated
    const bodyLean = (mount.lean + (scooter ? state.brake * 0.18 : 0)) * seated
    rig.bone('spine').rotation.x = -bodyLean
    rig.bone('neck').rotation.x = bodyLean * 0.42
    rig.bone('neck').rotation.y = scooter ? state.steer * 0.36 : 0
    for (const { joint, quaternion } of rig.neutral) joint.quaternion.copy(quaternion)
    root.updateWorldMatrix(true, true)
    crank.current += Math.min(delta, 0.05) * speed * 0.7
    for (const [index, [upper, lower, end]] of rig.limbs.entries()) {
      const arm = index < 2
      const left = index % 2 === 0
      const side = left ? 1 : -1
      const goal = vectors[4]
      const pedal = crank.current + (left ? 0 : Math.PI)
      if (arm) {
        if (holdingPhone && left) goal.set(0.27, 1.38, 0.30)
        else {
          goal.set(side * mount.gripX, mount.gripY, mount.gripZ)
          if (scooter) {
            goal.set(side * SCOOTER_GRIP[0], SCOOTER_GRIP[1], SCOOTER_GRIP[2] - 0.045)
            goal.sub(steeringPivot).applyAxisAngle(vertical, state.steer).add(steeringPivot)
            goal.lerp(vectors[14].set(side * 0.225, 0.79, -side * Math.sin(walk) * 0.14), 1 - seated)
          }
        }
      } else if (speed < 0.16) goal.set(side * 0.20, 0.09, -0.14)
      else if (vehicle === 'bicycle') goal.set(side * 0.13, 0.29 + Math.sin(pedal) * 0.13, 0.13 + Math.cos(pedal) * 0.13)
      else goal.set(side * 0.14, 0.36, 0.15)
      if (!arm && scooter) {
        goal.set(side * SCOOTER_FOOT[0], SCOOTER_FOOT[1] + 0.09, SCOOTER_FOOT[2])
        if (left) goal.lerp(vectors[14].set(0.31, 0.078, -0.23), standFoot.current)
        const stride = Math.sin(walk + (left ? 0 : Math.PI))
        goal.lerp(vectors[14].set(side * 0.115, 0.091 + Math.max(0, stride) * 0.13, stride * 0.19), 1 - seated)
        if (!left) goal.y += crossingSeat * 0.33
      }
      root.localToWorld(goal)
      const bend = vectors[5].set(side * (arm ? 0.65 : 0.14), arm ? -0.8 : 0.12, arm ? -0.12 : 1).transformDirection(root.matrixWorld)
      pinLimb(upper, lower, end, goal, bend)
      if (!arm && scooter) {
        const toe = rig.bone(`${left ? 'left' : 'right'}Toes`)
        if (toe) {
          const ahead = vectors[15].set(0, 0, 1).transformDirection(root.matrixWorld)
          pointAt(end, toe, end.getWorldPosition(vectors[14]).add(ahead))
        }
      }
    }
    // Aim the palm along the grip, then curl the finger joints around it.
    for (const side of ['left', 'right'] as const) {
      const hand = rig.bone(`${side}Hand`)
      const middle = rig.bone(`${side}MiddleProximal`)
      const palmDirection = vectors[8].set(0, -MathUtils.lerp(0.82, 0.13, seated), seated || 0.1)
        .applyAxisAngle(vertical, scooter ? state.steer : 0).transformDirection(root.matrixWorld)
      const target = hand.getWorldPosition(vectors[9]).add(palmDirection)
      pointAt(hand, middle, target)
      const curlAxis = vectors[12].set(1, 0, 0).transformDirection(root.matrixWorld)
      for (const finger of ['Index', 'Middle', 'Ring', 'Little'] as const) {
        for (const part of ['Proximal', 'Intermediate', 'Distal'] as const) {
          const joint = rig.bone(`${side}${finger}${part}`)
          if (!joint) continue
          joint.quaternion.identity()
          const parentRotation = joint.parent!.getWorldQuaternion(rotation).invert()
          const localCurl = vectors[13].copy(curlAxis).applyQuaternion(parentRotation)
          const leverFinger = finger === 'Index' || finger === 'Middle'
          const curl = (part === 'Distal' ? 0.34 : 0.64) * MathUtils.lerp(0.26, 1, seated)
          joint.quaternion.setFromAxisAngle(localCurl, curl + (scooter && leverFinger ? state.brake * 0.40 : 0))
          joint.updateWorldMatrix(true, true)
        }
      }
    }
    const blinkPhase = clock.elapsedTime % 4.2
    vrm.expressionManager?.setValue('blink', blinkPhase < 0.18 ? Math.sin(blinkPhase / 0.18 * Math.PI) : 0)
    vrm.update(Math.min(delta, 0.05))
    const mountObject = helmetMount.current
    if (mountObject && rig.head) {
      const eyeLayer = vrm.firstPerson?.firstPersonOnlyLayer ?? 9
      mountObject.visible = helmetVisible && !camera.layers.isEnabled(eyeLayer)
      rig.head.updateWorldMatrix(true, false)
      const head = rig.head.getWorldPosition(vectors[6])
      if (eye) {
        const riderEye = eye.current ??= new Vector3()
        const headLocal = root.worldToLocal(vectors[7].copy(head))
        riderEye.set(headLocal.x, Math.max(1.65, headLocal.y + 0.095), -0.11)
        root.localToWorld(riderEye)
      }
      root.worldToLocal(head)
      mountObject.position.copy(head).add(vectors[7].set(0, scooter ? 0.265 : 0.19, 0.015))
      mountObject.scale.setScalar(scooter ? 1.14 : 1.02)
    }
  }, -1)

  return <><primitive object={vrm.scene} /><group ref={helmetMount} scale={1.02}><primitive object={helmet} /></group></>
}
