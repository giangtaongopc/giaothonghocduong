import type { createSimulation } from './simulation'

type Simulation = ReturnType<typeof createSimulation>
export type ViewFrame = Pick<Simulation, 'player' | 'truck' | 'traffic' | 'signal' | 'risk'>
export type CameraMode = 'intro' | 'follow' | 'rider' | 'analysis' | 'truck'
export type PhoneTab = 'map' | 'safety'
