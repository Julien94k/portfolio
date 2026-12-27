import {
  ACESFilmicToneMapping,
  MathUtils,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three'

import { deskDateForMode, type LightMode } from '../light'
import { createDesk } from './scene.js'

/**
 * Le moteur du bureau : rendu, caméra, choix d’un objet au pointeur et position des étiquettes. Il ne
 * dessine qu’à la demande (changement de vue, d’heure ou de taille) : aucune boucle ne tourne au repos.
 */

export type Layout = 'wide' | 'narrow'

type Pose = { eye: [number, number, number]; target: [number, number, number]; zoom: number }

/**
 * Cadrage de la vue d’ensemble, réglé pour une scène au format `ratio`, celui des affiches
 * (`public/images/bureau-*.webp`). Plus large, la scène garde la largeur du bureau et coupe un peu de
 * mur et de sol ; plus étroite, elle coupe les côtés comme l’affiche en `object-fit: cover`. L’affiche
 * et la scène se superposent donc exactement, quel que soit le format.
 */
const overview: Record<Layout, Pose & { ratio: number }> = {
  wide: { eye: [5.5, 6.2, 10.45], target: [0, 2.23, -0.46], zoom: 0.82, ratio: 1.3 },
  narrow: { eye: [3.2, 9.6, 8.0], target: [0.1, 2.3, -0.3], zoom: 0.68, ratio: 0.9 },
}

const closeUps: Record<string, Pose> = {
  tima: { eye: [-2.42, 3.2, 2.77], target: [-2.98, 1.86, 1.19], zoom: 1.18 },
  manga: { eye: [2.17, 4.91, -1.0], target: [1.41, 4.38, -3.69], zoom: 1.19 },
  dokkan: { eye: [2.95, 4.86, -1.0], target: [3.36, 4.42, -3.77], zoom: 1.25 },
  piano: { eye: [-0.44, 4.49, 2.84], target: [-1.78, 1.93, -0.46], zoom: 1.12 },
  atelier: { eye: [3.2, 4.45, 4.9], target: [1.74, 2.81, -0.41], zoom: 1.12 },
  pi: { eye: [2.76, 3.16, 2.96], target: [2.23, 1.87, 1.4], zoom: 1.24 },
  dashboard: { eye: [3.58, 4.15, 2.75], target: [3.88, 2.92, -0.73], zoom: 1.2 },
  jobradar: { eye: [1.15, 3.35, 2.75], target: [0.62, 1.82, 1.22], zoom: 1.2 },
  portfolio: { eye: [-3.05, 3.25, 0.95], target: [-3.64, 1.86, -0.55], zoom: 1.2 },
}

export type DeskTime = { night: boolean; time: string; iso: string }

export type DeskOptions = {
  /** Reçoit le canvas, et donne sa taille au rendu. */
  host: HTMLElement
  /** Étiquettes posées sur les objets (`data-object`), déplacées à chaque image. */
  hotspots: () => HTMLElement[]
  layout: () => Layout
  reducedMotion: () => boolean
  /** Vue de départ : un objet déjà choisi pendant le chargement de la scène. */
  initial: string | null
  lightMode: () => LightMode
  onPick: (key: string) => void
  onHover: (key: string | undefined) => void
  onLost: () => void
}

export type DeskEngine = {
  /** Va vers un objet, ou revient à la vue d’ensemble avec `null`. */
  focus: (key: string | null, animate: boolean) => Promise<void>
  /** Recalcule la vue après un changement de mise en page (fiche ouverte, passage mobile). */
  refresh: () => void
  /** Met à jour l’éclairage quand le visiteur bascule manuellement entre jour et nuit. */
  refreshLight: () => void
  destroy: () => void
}

export function startDesk(options: DeskOptions): DeskEngine {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' })
  renderer.setClearColor(0xe4eade, 1)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true

  const world = new Scene()
  const { items, setTime } = createDesk(world)
  const meshes: Object3D[] = Object.values(items).map(({ object }) => object)
  const camera = new PerspectiveCamera(36, 1, 0.14, 96)
  const target = new Vector3()
  const projected = new Vector3()
  const ray = new Raycaster()
  const pointer = new Vector2()
  const canvas = renderer.domElement
  options.host.append(canvas)

  let selected = options.initial
  let width = 1
  let height = 1
  let shiftX = 0
  let frame = 0
  let moving = false
  let finish: (() => void) | undefined

  function view(key: string | null) {
    const layout = options.layout()
    const aspect = width / height
    const close = key ? closeUps[key] : undefined
    if (!close) {
      const pose = overview[layout]
      return { ...pose, zoom: (pose.zoom * Math.max(aspect, pose.ratio)) / pose.ratio, shiftX: 0 }
    }
    // En large, la fiche couvre la droite de la scène : l’objet se décale vers la gauche.
    const reference = layout === 'narrow' ? 1 : key === 'piano' ? 1.75 : 1.35
    return { ...close, zoom: close.zoom * Math.min(1, aspect / reference), shiftX: layout === 'wide' ? 0.17 : 0 }
  }

  function draw() {
    camera.lookAt(target)
    camera.setViewOffset(width, height, width * shiftX, 0, width, height)
    camera.updateProjectionMatrix()
    renderer.render(world, camera)
    if (selected) return
    for (const button of options.hotspots()) {
      const item = items[button.dataset.object ?? '']
      if (!item) continue
      projected.copy(item.anchor).project(camera)
      button.style.left = `${((projected.x + 1) / 2) * width}px`
      button.style.top = `${((1 - projected.y) / 2) * height}px`
    }
  }

  function apply(pose: ReturnType<typeof view>) {
    camera.position.set(...pose.eye)
    target.set(...pose.target)
    camera.zoom = pose.zoom
    shiftX = pose.shiftX
    draw()
  }

  function stop() {
    cancelAnimationFrame(frame)
    moving = false
    finish?.()
    finish = undefined
  }

  function resize() {
    const box = options.host.getBoundingClientRect()
    width = Math.max(1, Math.round(box.width))
    height = Math.max(1, Math.round(box.height))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    stop()
    apply(view(selected))
  }

  function refreshTime() {
    const now = new Date()
    setTime(deskDateForMode(options.lightMode(), now))
    renderer.shadowMap.needsUpdate = true
    if (!moving) draw()
  }

  function focus(key: string | null, animate: boolean): Promise<void> {
    stop()
    selected = key
    canvas.dataset.pickable = 'false'
    const end = view(key)
    if (!animate || options.reducedMotion()) {
      apply(end)
      return Promise.resolve()
    }
    const start = { eye: camera.position.clone(), target: target.clone(), zoom: camera.zoom, shiftX }
    const endEye = new Vector3(...end.eye)
    const endTarget = new Vector3(...end.target)
    const begin = performance.now()
    const duration = key ? 760 : 630
    moving = true
    return new Promise((resolve) => {
      finish = resolve
      const step = (now: number) => {
        const progress = Math.min(1, (now - begin) / duration)
        const blend = easeInOut(progress)
        camera.position.lerpVectors(start.eye, endEye, blend)
        target.lerpVectors(start.target, endTarget, blend)
        camera.zoom = MathUtils.lerp(start.zoom, end.zoom, blend)
        shiftX = MathUtils.lerp(start.shiftX, end.shiftX, blend)
        draw()
        if (progress < 1) frame = requestAnimationFrame(step)
        else stop()
      }
      frame = requestAnimationFrame(step)
    })
  }

  function hit(event: PointerEvent | MouseEvent): string | undefined {
    const box = canvas.getBoundingClientRect()
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2)
    ray.setFromCamera(pointer, camera)
    let object: Object3D | null | undefined = ray.intersectObjects(meshes, true)[0]?.object
    while (object && !object.userData.project) object = object.parent
    return object?.userData.project as string | undefined
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    const key = !selected && !moving ? hit(event) : undefined
    canvas.dataset.pickable = String(Boolean(key))
    options.onHover(key)
  }
  const onLeave = () => {
    canvas.dataset.pickable = 'false'
    options.onHover(undefined)
  }
  const onClick = (event: MouseEvent) => {
    if (selected || moving) return
    const key = hit(event)
    if (key) options.onPick(key)
  }
  const onVisible = () => {
    if (!document.hidden) refreshTime()
  }
  const onLost = (event: Event) => {
    event.preventDefault()
    destroy()
    options.onLost()
  }

  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('click', onClick)
  canvas.addEventListener('webglcontextlost', onLost)
  document.addEventListener('visibilitychange', onVisible)
  const observer = new ResizeObserver(resize)
  observer.observe(options.host)
  const timer = window.setInterval(refreshTime, 60_000)

  refreshTime()
  resize()

  function destroy() {
    stop()
    observer.disconnect()
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
    canvas.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('click', onClick)
    canvas.removeEventListener('webglcontextlost', onLost)
    renderer.dispose()
    canvas.remove()
  }

  return { focus, refresh: resize, refreshLight: refreshTime, destroy }
}

/** `--ease-in-out` des jetons, calculée pour la caméra : départ et arrivée en douceur. */
function easeInOut(progress: number): number {
  const bezier = (first: number, second: number, t: number) => {
    const rest = 1 - t
    return 3 * rest * rest * t * first + 3 * rest * t * t * second + t * t * t
  }
  let min = 0
  let max = 1
  for (let step = 0; step < 16; step++) {
    const t = (min + max) / 2
    if (bezier(0.77, 0.175, t) < progress) min = t
    else max = t
  }
  return bezier(0, 1, (min + max) / 2)
}
