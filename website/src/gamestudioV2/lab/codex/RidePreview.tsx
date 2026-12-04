import { Suspense, useEffect, useRef, useState, type MutableRefObject } from "react";
import { Html, RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Group, Vector3 } from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { playSound } from "@/fx/sound";
import { BikeModel, createBikeDrive } from "../../vehicle/BikeModel";
import { StudentCharacter, type CharacterPose } from "../../character/StudentCharacter";
import { advanceBike, createBikeState } from "../../vehicle/bikeKinematics";
import { driveStep, jobs, nearStop, startDriving, type Driving } from "./driving";
import { initialRide, updateRide, type RideAction, type RideSession } from "./rideSession";
import { RiderHands, type PhoneTap } from "./RiderHands";
import { RearMirror } from "./RearMirror";
import { BrakeLevers } from "./BrakeLevers";

type Controls = Set<string>;
type Stop = readonly [number, number];
const start = [0, 0] as const;
const parking: Stop[] = [start, ...jobs.flatMap((job) => [job.from, job.to])];
const keys = ["KeyW", "KeyA", "KeyD", "KeyS", "Space", "KeyQ", "KeyE", "KeyV", "KeyH"];

function RouteMap({ driving, stop }: { driving: Driving; stop: Stop }) {
  const top = (z: number) => `${Math.max(8, Math.min(92, 90 + z * 1.18))}%`;
  const playerX = `${Math.max(8, Math.min(92, 50 + driving.x * 3))}%`;
  return (
    <div role="img" aria-label="Bản đồ phòng thử, chấm vàng là điểm đến và chấm xanh là xe"
      className="relative h-32 overflow-hidden rounded-lg bg-[#26483c]">
      <div className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 border-x border-white/30 bg-slate-700" />
      <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-sky-400" />
      <div className="absolute left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-300" style={{ top: top(stop[1]) }} />
      <div className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-sky-400"
        style={{ top: top(driving.z), left: playerX }} />
    </div>
  );
}

function Cockpit({ firstPerson, driving, controls, ride, onAction, enabled, stop, onTelemetry, job, model, tapUntil }: {
  firstPerson: boolean;
  driving: MutableRefObject<Driving>;
  controls: MutableRefObject<Controls>;
  ride: RideSession;
  onAction: (action: RideAction) => void;
  enabled: boolean;
  stop: Stop;
  onTelemetry: (speed: number, parked: boolean, metres: number) => void;
  job: (typeof jobs)[number];
  model: "male" | "female";
  tapUntil: MutableRefObject<PhoneTap>;
}) {
  const camera = useThree((state) => state.camera);
  const drive = useRef(createBikeDrive(createBikeState()));
  const scooter = useRef<Group>(null);
  const phone = useRef<Group>(null);
  const cameraGoal = useRef(new Vector3());
  const look = useRef(new Vector3());
  const phoneGoal = useRef(new Vector3());
  const clock = useRef(0);
  const rider = useRef<CharacterPose>({ x: 0, z: 0, heading: Math.PI, speed: 0 });
  const tapButton = (button: HTMLButtonElement, command: "accept" | "decline") => {
    const panel = button.offsetParent;
    if (panel instanceof HTMLElement) {
      const pixelsToMetres = 0.35 / 400;
      tapUntil.current = {
        x: (button.offsetLeft + button.offsetWidth / 2 - panel.offsetWidth / 2) * pixelsToMetres,
        y: (panel.offsetHeight / 2 - button.offsetTop - button.offsetHeight / 2) * pixelsToMetres,
        until: performance.now() + 330,
      };
    }
    onAction(command);
  };

  useFrame((_, dt) => {
    const state = driving.current;
    const pressed = controls.current;
    const braking = pressed.has("Space") || pressed.has("KeyS");
    const accelerating = enabled && ride.phone !== "hand" && pressed.has("KeyW");
    const steer = Number(pressed.has("KeyA")) - Number(pressed.has("KeyD"));
    const distance = driveStep(state, accelerating, braking, steer, dt);
    drive.current.steer = state.steer;
    drive.current.braking = braking;
    drive.current.kickstandDown = !enabled && state.speed === 0;
    drive.current.turn = pressed.has("KeyQ") ? "left" : pressed.has("KeyE") ? "right" : null;
    advanceBike(drive.current.state, distance, 1, accelerating);
    rider.current.speed = state.speed;

    const root = scooter.current;
    if (!root) return;
    root.position.set(state.x, 0, state.z);
    root.rotation.y = state.heading;
    root.updateMatrixWorld();
    const mirror = pressed.has("KeyV");
    const goal = firstPerson ? cameraGoal.current.set(0, 1.13, 0.51) : cameraGoal.current.set(1.7, 1.7, 2.9);
    camera.position.lerp(root.localToWorld(goal), 1 - Math.exp(-11 * dt));
    const focusY = firstPerson ? (ride.phone === "hand" ? 0.54 : 0.65) : 0.8;
    camera.lookAt(root.localToWorld(look.current.set(mirror ? -0.44 : 0, focusY, mirror ? -0.25 : -1.2)));
    const target = ride.phone === "hand" ? [0.12, 0.96, 0.06] : ride.phone === "mount" ? [0, 0.76, -0.24] : [0.35, 0.58, 0.25];
    if (phone.current) {
      phoneGoal.current.set(target[0], target[1], target[2]);
      phone.current.position.lerp(phoneGoal.current, 1 - Math.exp(-10 * dt));
      phone.current.visible = ride.phone !== "pocket" || phone.current.position.distanceToSquared(phoneGoal.current) > 0.0004;
    }

    clock.current += dt;
    if (clock.current >= 0.12) {
      clock.current = 0;
      onTelemetry(Math.round(state.speed * 3.6), parking.some((point) => nearStop(state, point)),
      Math.round(Math.hypot(state.x - stop[0], state.z - stop[1]) * 10) / 10);
    }
  });

  return (
    <>
      <color attach="background" args={["#cce3ef"]} />
      <hemisphereLight args={["#f2f8ff", "#788477", 2.4]} />
      <directionalLight intensity={2} position={[3, 6, -2]} />
      <gridHelper args={[280, 140, "#87949a", "#919fa3"]} position={[0, 0.005, -45]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -45]}>
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial color="#7e9073" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.009, -35]}>
        <planeGeometry args={[7, 100]} />
        <meshStandardMaterial color="#555f69" />
      </mesh>
      {[-3.1, 3.1].map((x) => <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.012, -35]}>
        <planeGeometry args={[0.1, 100]} />
        <meshBasicMaterial color="#e9e8d6" />
      </mesh>)}
      {parking.map(([x, z]) => (
        <mesh key={z} position={[x, 0.018, z]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[1.75, 2, 32]} />
          <meshBasicMaterial color={z === stop[1] ? "#facc15" : "#8ad8dc"} />
        </mesh>
      ))}
      <group ref={scooter}>
        <group rotation-y={Math.PI}><BikeModel model="moto" drive={drive} /></group>
        <RiderHands root={scooter} phone={phone} controls={controls} position={ride.phone} visible={firstPerson} tapUntil={tapUntil} />
        {!firstPerson && <StudentCharacter model={model} pose={rider} scale={1} riding="BikeSit" helmet strapped />}
        <RearMirror root={scooter} controls={controls} />
        <BrakeLevers root={scooter} controls={controls} />
        <RoundedBox args={[0.18, 0.15, 0.035]} position={[0, 0.73, -0.265]} radius={0.01} smoothness={2}>
          <meshStandardMaterial color="#19212c" />
        </RoundedBox>
        <group ref={phone} position={[0.35, 0.58, 0.25]} visible={ride.phone !== "pocket"}>
          <RoundedBox args={[0.17, 0.29, 0.026]} radius={0.012} smoothness={3}>
            <meshStandardMaterial color="#142138" metalness={0.45} roughness={0.35} />
          </RoundedBox>
          <Html transform position={[0, 0, 0.016]} distanceFactor={0.35} style={{ pointerEvents: ride.phone === "hand" ? "auto" : "none" }}>
            <div className="relative h-[273px] w-40 space-y-2 overflow-hidden rounded-xl bg-slate-950 p-3 text-sm text-white">
              <p className="font-bold">{ride.status === "offer" ? job.title : "Định tuyến mô phỏng"}</p>
              <p>{job.pickup} → {job.dropoff}</p>
              {ride.phone === "hand" && <p>{job.fare} điểm ảo</p>}
              {ride.status !== "offer" && <RouteMap driving={driving.current} stop={stop} />}
              {ride.phone === "hand" && ride.status === "offer" && <div className="grid gap-1">
                <button type="button" className="min-h-11 rounded bg-emerald-700 px-2" onClick={(event) => tapButton(event.currentTarget, "accept")}>Nhận cuốc</button>
                <button type="button" className="min-h-11 rounded bg-slate-700 px-2" onClick={(event) => tapButton(event.currentTarget, "decline")}>Từ chối</button>
              </div>}
            </div>
          </Html>
        </group>
      </group>
    </>
  );
}

export default function RidePreview() {
  const [firstPerson, setFirstPerson] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [ride, setRide] = useState(initialRide);
  const [enabled, setEnabled] = useState(false);
  const [telemetry, setTelemetry] = useState({ speed: 0, parked: true, metres: 0 });
  const [jobIndex, setJobIndex] = useState(0);
  const [pickedUp, setPickedUp] = useState(false);
  const [wallet, setWallet] = useState(0);
  const [model, setModel] = useState<"male" | "female">("male");
  const tapUntil = useRef<PhoneTap>({ x: 0, y: 0, until: 0 });
  const controls = useRef<Controls>(new Set());
  const driving = useRef(startDriving());
  const job = jobs[jobIndex];
  const stop = ride.status === "accepted" && pickedUp ? job.to : job.from;
  const action = (command: RideAction) => {
    setRide((value) => updateRide(value, command, parking.some((point) => nearStop(driving.current, point))));
  };
  const advance = () => {
    if (!nearStop(driving.current, stop) || ride.status !== "accepted") return;
    if (!pickedUp) { setPickedUp(true); return; }
    setRide({ ...ride, status: "complete" });
    setWallet((amount) => amount + job.fare);
  };
  const next = () => {
    const index = (jobIndex + 1) % jobs.length;
    setJobIndex(index);
    if (index === 0) driving.current = startDriving();
    setPickedUp(false);
    setRide(initialRide);
  };

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement).tagName;
      if (!keys.includes(event.code) || /INPUT|TEXTAREA/.test(tag) || (tag === "BUTTON" && event.code === "Space")) return;
      event.preventDefault();
      controls.current.add(event.code);
      if (event.code === "KeyH" && !event.repeat) playSound("road.horn");
    };
    const up = (event: KeyboardEvent) => controls.current.delete(event.code);
    const clear = () => controls.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  const button = "min-h-11 rounded-lg bg-sky-950 px-2.5 text-sm text-white disabled:opacity-45 lg:px-3 lg:text-base";
  return (
    <div className={expanded
      ? "fixed inset-0 z-[100] grid content-start gap-2 overflow-y-auto bg-slate-950 p-2 text-white sm:p-3"
      : "grid h-full content-start gap-2 overflow-y-auto p-2 text-slate-100"}>
      <p className="text-sm font-medium">{telemetry.speed} km/h · Ví {wallet} điểm ảo · {ride.status === "complete"
        ? "Đã giao xong"
        : `${pickedUp ? "Điểm trả" : "Điểm đón"} cách ${telemetry.metres} m`}</p>
      <SafeCanvas className={expanded
        ? "h-[clamp(140px,50dvh,650px)] overflow-hidden rounded-xl"
        : "h-[clamp(165px,45dvh,500px)] overflow-hidden rounded-xl"}
        label="Mô phỏng lái xe trong phòng thử" fallback={<p>Thiết bị chưa hỗ trợ hiển thị xe 3D.</p>}>
        <Suspense fallback={null}>
          <Cockpit {...{ firstPerson, driving, controls, ride, enabled, stop, job, model, tapUntil }} onAction={action}
            onTelemetry={(speed, parked, metres) => setTelemetry({ speed, parked, metres })} />
        </Suspense>
      </SafeCanvas>
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={() => setExpanded((value) => !value)}>{expanded ? "Thu nhỏ" : "Mở rộng khung lái"}</button>
        <button className={button} onClick={() => setEnabled((value) => !value)}>{enabled ? "Tắt máy" : "Khởi động"}</button>
        <button className={button} onClick={() => setFirstPerson((value) => !value)}>{firstPerson ? "Đổi sang TPS" : "Đổi sang FPS"}</button>
        {!firstPerson && <button className={button} onClick={() => setModel((value) => value === "male" ? "female" : "male")}>
          {model === "male" ? "Chọn nữ sinh" : "Chọn nam sinh"}
        </button>}
        <button className={button} disabled={!telemetry.parked} onClick={() => action("take")}>Lấy điện thoại</button>
        {ride.phone === "hand" && <>
          <button className={button} onClick={() => action("mount")}>Gắn giá</button>
          <button className={button} onClick={() => action("stow")}>Cất điện thoại</button>
        </>}
        {ride.status === "accepted" && <button className={button} disabled={!nearStop(driving.current, stop)} onClick={advance}>
          {pickedUp ? "Xác nhận giao" : "Xác nhận đã đón"}
        </button>}
        {(ride.status === "declined" || ride.status === "complete") && <button className={button} disabled={!telemetry.parked} onClick={next}>Cuốc tiếp theo</button>}
      </div>
      <div className="flex flex-wrap gap-2">
        {([["KeyA", "Trái"], ["KeyW", "Ga"], ["Space", "Phanh"], ["KeyD", "Phải"], ["KeyQ", "Xi nhan trái"], ["KeyE", "Xi nhan phải"], ["KeyV", "Nhìn gương"], ["KeyH", "Còi"]] as const).map(([code, label]) => (
          <button key={code} className={button + " touch-none select-none"}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              controls.current.add(code);
              if (code === "KeyH") playSound("road.horn");
            }}
            onLostPointerCapture={() => controls.current.delete(code)}
            onPointerUp={() => controls.current.delete(code)}
            onPointerCancel={() => controls.current.delete(code)}>{label}</button>
        ))}
      </div>
      <p className="text-sm">Giữ W để tăng ga, A/D để rẽ, Space để phanh. Dừng trong vòng đánh dấu để thao tác điện thoại.</p>
    </div>
  );
}
