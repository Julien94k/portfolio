import type { Object3D, Scene, Vector3 } from 'three'

export type DeskItem = { object: Object3D; anchor: Vector3 }

/** Construit la pièce et le bureau ; `setTime` règle le soleil, le ciel et les lampes sur l’heure de Paris. */
export function createDesk(scene: Scene): {
  items: Record<string, DeskItem>
  setTime(date: Date): { night: boolean; time: string }
}
