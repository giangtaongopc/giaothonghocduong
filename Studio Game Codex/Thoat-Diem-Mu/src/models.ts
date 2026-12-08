import { useLoader } from '@react-three/fiber'
import { useMemo } from 'react'
import { Box3, Mesh, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

export function useOriginalModel(file: string) {
  const { scene } = useLoader(GLTFLoader, `${import.meta.env.BASE_URL}assets/${file}`)
  return useMemo(() => scene.clone(true), [scene])
}

export function useFittedModel(file: string, length?: number, noseAnchored = false, height?: number) {
  const { scene } = useLoader(GLTFLoader, `${import.meta.env.BASE_URL}assets/${file}`, loader => loader.setMeshoptDecoder(MeshoptDecoder))
  return useMemo(() => {
    const model = scene.clone(true)
    const bounds = new Box3().setFromObject(model)
    const center = bounds.getCenter(new Vector3())
    const size = bounds.getSize(new Vector3())
    const scale = length ? length / size.z : 1
    const verticalScale = height ? height / size.y : scale
    model.scale.set(scale, verticalScale, scale)
    model.position.set(-center.x * scale, -bounds.min.y * verticalScale, -(noseAnchored ? bounds.max.z : center.z) * scale)
    model.traverse(object => {
      if (object instanceof Mesh) object.receiveShadow = true
    })
    return model
  }, [scene, length, noseAnchored, height])
}
