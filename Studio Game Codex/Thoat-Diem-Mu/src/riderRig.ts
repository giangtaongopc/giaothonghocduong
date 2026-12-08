export type PanelRig = {
  hipHeight: number; hipZ: number; lean: number; gripX: number; gripY: number; gripZ: number;
}

export const riderGeometry = {
  bicycle: { hipHeight: 0.92, hipZ: -0.29, lean: 0.28, gripX: 0.215, gripY: 1.12, gripZ: 0.13 },
  scooter: { hipHeight: 0.92, hipZ: -0.25, lean: 0.20, gripX: 0.31, gripY: 1.04, gripZ: 0.20 },
} satisfies Record<string, PanelRig>
