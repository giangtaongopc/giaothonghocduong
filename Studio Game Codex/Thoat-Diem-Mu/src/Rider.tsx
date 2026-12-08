import { VRMLoaderPlugin, VRMUtils, type VRMHumanBoneName } from '@pixiv/three-vrm'
import { useFrame, useLoader } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import { Group, Quaternion, Vector3, type Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { useOriginalModel } from './models'
import type { VehicleId } from './simulation'
import type { PanelRig } from './riderRig'
import { riderGeometry } from './riderRig'
import type { ViewFrame } from './view'

const url = `${import.meta.env.BASE_URL}assets/student.vrm`
const vectors = Array.from({ length: 14 }, () => new Vector3())
const rotation = new Quaternion()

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

export function Rider({ actor, frame, vehicle, holdingPhone }: {
  actor: RefObject<Group | null>; frame: RefObject<ViewFrame>; vehicle: VehicleId; holdingPhone: boolean;
}) {
  const gltf = useLoader(GLTFLoader, url, loader => loader.register(parser => new VRMLoaderPlugin(parser)))
  const helmet = useOriginalModel('helmet.glb')
  const helmetMount = useRef<Group>(null)
  const crank = useRef(0)
  const vrm = gltf.userData.vrm as import('@pixiv/three-vrm').VRM
  const rig = useMemo(() => {
    VRMUtils.rotateVRM0(vrm)
    vrm.firstPerson?.setup()
    const bone = (name: VRMHumanBoneName) => vrm.humanoid.getNormalizedBoneNode(name)!
    const limb = (side: 'left' | 'right', type: 'arm' | 'leg') => {
      const names = type === 'arm' ? ['UpperArm', 'LowerArm', 'Hand'] : ['UpperLeg', 'LowerLeg', 'Foot']
      return names.map(name => bone(`${side}${name}` as VRMHumanBoneName)) as [Object3D, Object3D, Object3D]
    }
    const limbs = [limb('left', 'arm'), limb('right', 'arm'), limb('left', 'leg'), limb('right', 'leg')]
    const neutral = limbs.flat().map(joint => ({ joint, quaternion: joint.quaternion.clone() }))
    return { bone, limbs, neutral, hipHeight: bone('hips').position.y, head: vrm.humanoid.getRawBoneNode('head') }
  }, [vrm])

  useFrame(({ clock, camera }, delta) => {
    const root = actor.current
    if (!root) return
    const { speed } = frame.current.player
    const mount: PanelRig = geometry[vehicle]
    const hips = rig.bone('hips')
    hips.position.y = rig.hipHeight + mount.hipHeight - 1
    // The VRM 0.x normalized rig faces -Z before its scene is rotated for the bike.
    hips.position.z = -mount.hipZ
    rig.bone('spine').rotation.x = -mount.lean
    rig.bone('neck').rotation.x = mount.lean * 0.42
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
        else goal.set(side * mount.gripX, mount.gripY, mount.gripZ)
      } else if (speed < 0.16) goal.set(side * 0.20, 0.09, -0.14)
      else if (vehicle === 'bicycle') goal.set(side * 0.13, 0.29 + Math.sin(pedal) * 0.13, 0.13 + Math.cos(pedal) * 0.13)
      else goal.set(side * 0.14, 0.36, 0.15)
      root.localToWorld(goal)
      const bend = vectors[5].set(side * (arm ? 0.65 : 0.14), arm ? -0.8 : 0.12, arm ? -0.12 : 1).transformDirection(root.matrixWorld)
      pinLimb(upper, lower, end, goal, bend)
    }
    // Aim the palm along the grip, then curl the finger joints around it.
    for (const side of ['left', 'right'] as const) {
      const hand = rig.bone(`${side}Hand`)
      const middle = rig.bone(`${side}MiddleProximal`)
      const palmDirection = vectors[8].set(0, -0.13, 1).transformDirection(root.matrixWorld)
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
          joint.quaternion.setFromAxisAngle(localCurl, part === 'Distal' ? 0.34 : 0.64)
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
      mountObject.visible = !camera.layers.isEnabled(eyeLayer)
      rig.head.updateWorldMatrix(true, false)
      const head = rig.head.getWorldPosition(vectors[6])
      root.worldToLocal(head)
      mountObject.position.copy(head).add(vectors[7].set(0, 0.19, 0.015))
    }
  }, -1)

  return <><primitive object={vrm.scene} /><group ref={helmetMount} scale={1.02}><primitive object={helmet} /></group></>
}
