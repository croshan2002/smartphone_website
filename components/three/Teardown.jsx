'use client'

/* Interactive exploded view: every part of the phone flies out one by one and back again.
   Drag to orbit, click a part to inspect it. Driven by props from components/sections/Inside.jsx. */

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { easing } from 'maath'
import { PARTS, REMOVAL_ORDER } from '@/lib/content'
import { prefersReducedMotion } from '@/lib/store'
import { PART_COMPONENTS, useMats, H } from './parts'

// where each label sits on its part (above the part by default)
const LABEL_Y = { glass: -H / 2 - 0.05, frame: -H / 2 - 0.05, battery: 0.55, speaker: -H / 2 + 0.75, coil: 1.1, camera: 2.95, board: 0.5 }
const LABEL_X = { camera: 0.6, board: -0.4 }

const GAP = 1.05
const N = PARTS.length
const MID = (N - 1) / 2

export const VIEWS = {
  iso: [12.5, 6.2, 14],
  front: [0.01, 0.3, 19],
  side: [21, 1.2, 0.01],
  back: [-0.01, 0.3, -19],
}

const smooth = (t) => t * t * (3 - 2 * t)
const clamp01 = (x) => Math.min(1, Math.max(0, x))

const pv = new THREE.Vector3()

function Part({ part, index, finish, prog, selected, hovered, onHover, onSelect, labels, labelEls }) {
  const group = useRef()
  const { camera, size } = useThree()
  const anchor = useMemo(() => new THREE.Vector3(LABEL_X[part.id] ?? 0, LABEL_Y[part.id] ?? H / 2 + 0.25, 0), [part.id])
  const m = useMats(finish)
  const Comp = PART_COMPONENTS[part.id]
  const order = REMOVAL_ORDER.indexOf(part.id)
  const outZ = (MID - index) * GAP
  const mats = useMemo(
    () =>
      Object.values(m).map((mat) => ({
        mat,
        base: mat.opacity,
        baseTransparent: mat.transparent,
      })),
    [m]
  )
  const fade = useRef(1)

  useFrame((_, dt) => {
    // this part's own 0..1 slice of the overall progress
    const t = smooth(clamp01(prog.current * N - order))
    const g = group.current
    g.position.set(0, Math.sin(Math.PI * t) * 0.45, outZ * t)
    g.rotation.set(Math.sin(Math.PI * t) * -0.12, 0, 0)

    // isolate: everything except the selected / hovered part fades back
    const focus = selected.current ?? hovered.current
    const want = !focus || focus === part.id ? 1 : 0.14
    easing.damp(fade, 'current', want, 0.15, dt)
    const f = fade.current
    for (const x of mats) {
      const o = x.base * f
      const transparent = x.baseTransparent || f < 0.995
      if (x.mat.transparent !== transparent) {
        x.mat.transparent = transparent
        x.mat.depthWrite = !transparent
        x.mat.needsUpdate = true
      }
      x.mat.opacity = o
    }

    // DOM label, projected onto the canvas
    const el = labelEls.current?.[part.id]
    if (el) {
      const show = labels.current && (focus === part.id || (!focus && (t > 0.9 || prog.current * N > N - 0.1)))
      g.updateWorldMatrix(true, false)
      pv.copy(anchor).applyMatrix4(g.matrixWorld).project(camera)
      el.style.transform = `translate(${((pv.x + 1) / 2) * size.width}px, ${((1 - pv.y) / 2) * size.height}px) translate(-50%, -100%)`
      el.style.opacity = show ? 1 : 0
      el.style.visibility = show ? 'visible' : 'hidden'
    }
  })

  return (
    <group
      ref={group}
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover(part.id)
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        if (e.delta > 5) return // that was a drag
        e.stopPropagation()
        onSelect(part.id)
      }}
    >
      <Comp m={m} />
    </group>
  )
}

function CameraMan({ view, zoom }) {
  const { camera, controls, size } = useThree()
  const goal = useRef(null)
  // tall, narrow canvases (phones) need the camera further back to fit the exploded stack
  const fit = size.width / size.height < 0.9 ? 1.5 : 1

  useEffect(() => {
    goal.current = new THREE.Vector3(...VIEWS[view.name]).multiplyScalar(fit)
  }, [view.name, view.n, fit])

  useEffect(() => {
    if (!zoom.n) return
    const d = camera.position.length()
    const nd = THREE.MathUtils.clamp(d * (zoom.dir > 0 ? 0.8 : 1.25), 7, 44)
    goal.current = camera.position.clone().setLength(nd)
  }, [zoom, camera])

  useFrame((_, dt) => {
    if (!goal.current || !controls) return
    if (prefersReducedMotion) camera.position.copy(goal.current)
    else easing.damp3(camera.position, goal.current, 0.25, dt)
    easing.damp3(controls.target, [0, 0, 0], 0.25, dt)
    controls.update()
    if (camera.position.distanceTo(goal.current) < 0.02) goal.current = null
  })
  return null
}

function Model({ finish, target, selected, setSelected, labels, labelEls }) {
  const prog = useRef(target.current)
  const hovered = useRef(null)
  const sel = useRef(selected)
  sel.current = selected
  const lab = useRef(labels)
  lab.current = labels
  const { gl } = useThree()

  useFrame((_, dt) => {
    const diff = target.current - prog.current
    if (prefersReducedMotion) prog.current = target.current
    // constant pace (one part every ~0.55 s), faster when the slider jumps far
    else prog.current += Math.sign(diff) * Math.min(Math.abs(diff), dt * Math.max(0.2, Math.abs(diff) * 2.2))
  })

  const onHover = (id) => {
    hovered.current = id
    gl.domElement.style.cursor = id ? 'pointer' : 'grab'
  }

  return (
    <group>
      {PARTS.map((p, i) => (
        <Part key={p.id} part={p} index={i} finish={finish} prog={prog} selected={sel} hovered={hovered} onHover={onHover} onSelect={setSelected} labels={lab} labelEls={labelEls} />
      ))}
    </group>
  )
}

export default function Teardown({ finish, theme, target, selected, setSelected, labels, labelEls, view, zoom, autoRotate, active }) {
  const dark = theme !== 'light'
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      shadows
      dpr={[1, 1.75]}
      camera={{ position: VIEWS.iso, fov: 34, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={(e) => e.type === 'click' && setSelected(null)}
      style={{ cursor: 'grab', touchAction: 'none' }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={dark ? 0.35 : 0.7} />
        <spotLight position={[6, 9, 9]} angle={0.45} penumbra={1} intensity={dark ? 80 : 100} castShadow />
        <spotLight position={[-9, 3, -7]} angle={0.5} penumbra={1} intensity={dark ? 60 : 35} color="#9aa6ff" />
        <directionalLight position={[0, -4, 6]} intensity={0.4} />
        <Model finish={finish} target={target} selected={selected} setSelected={setSelected} labels={labels} labelEls={labelEls} />
        <ContactShadows position={[0, -3.7, 0]} opacity={dark ? 0.5 : 0.28} scale={20} blur={2.8} far={5} />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 5, 5]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={2.5} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[1, 10, 1]} />
          <Lightformer form="rect" intensity={2.5} position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[1, 10, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[0, 0, -6]} scale={[10, 10, 1]} color="#c9ceff" />
        </Environment>
        <OrbitControls makeDefault enablePan={false} enableZoom={false} minPolarAngle={0.2} maxPolarAngle={Math.PI - 0.2} autoRotate={autoRotate && !selected} autoRotateSpeed={0.6} enableDamping />
        <CameraMan view={view} zoom={zoom} />
      </Suspense>
    </Canvas>
  )
}
