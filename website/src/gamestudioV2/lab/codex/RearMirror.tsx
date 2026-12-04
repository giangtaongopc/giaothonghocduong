import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, Mesh, PerspectiveCamera, Vector3, WebGLRenderTarget } from "three";

export function RearMirror({ root, controls }: {
  root: RefObject<Group | null>;
  controls: RefObject<Set<string>>;
}) {
  const surface = useRef<Mesh>(null);
  const rear = useMemo(() => new PerspectiveCamera(54, 1.5, 0.15, 65), []);
  const target = useMemo(() => {
    const buffer = new WebGLRenderTarget(192, 128, { depthBuffer: true });
    buffer.texture.repeat.x = -1;
    buffer.texture.offset.x = 1;
    return buffer;
  }, []);
  const look = useMemo(() => new Vector3(), []);
  useEffect(() => () => target.dispose(), [target]);

  useFrame(({ gl, scene }) => {
    if (!surface.current || !root.current) return;
    const looking = controls.current.has("KeyV");
    surface.current.visible = false;
    if (!looking) return;
    root.current.localToWorld(rear.position.set(-0.19, 0.82, 0.16));
    rear.lookAt(root.current.localToWorld(look.set(-0.43, 0.72, 15)));
    rear.updateMatrixWorld();
    const previous = gl.getRenderTarget();
    gl.setRenderTarget(target);
    gl.clear();
    gl.render(scene, rear);
    gl.setRenderTarget(previous);
    surface.current.visible = true;
  });

  return (
    <mesh ref={surface} position={[-0.187, 0.81, -0.179]} scale={[0.039, 0.025, 1]} visible={false}>
      <circleGeometry args={[1, 24]} />
      <meshBasicMaterial map={target.texture} toneMapped={false} />
    </mesh>
  );
}
