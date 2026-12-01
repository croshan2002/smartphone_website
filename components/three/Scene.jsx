'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox, ContactShadows } from '@react-three/drei'
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js'
import { EffectComposer, DepthOfField } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { easing } from 'maath'
import { stage, prefersReducedMotion } from '@/lib/store'

/* Phone size in world units (≈ 2 units per 100 mm). */
const W = 2.86
const H = 5.88
const D = 0.32
const SCREEN_W = 2.64
const PX_W = 390 // CSS width of the phone UI

/* Cinematic shots. Cuts between shots are instant; within a shot the camera dollies slowly.
   cam/look: [start, end] over the shot. desktop shifts the phone right of the captions. */
const SHOTS = [
  { cam: [[0, 0.3, 16], [0, 0.2, 14.4]], look: [-2.6, 0, 0], rot: [0, -0.16, 0], pos: [0, 0, 0] },
  { cam: [[0.3, 0.6, 10.6], [0.2, 0.7, 9.2]], look: [-1.9, 0.5, 0], rot: [0, -0.08, 0], pos: [0, 0, 0] },
  { cam: [[-0.1, 2.05, 3.4], [-0.45, 2.1, 2.2]], look: [-0.62, 2.12, 0.2], rot: [0, Math.PI, 0], pos: [0, 0, 0], dof: true },
  { cam: [[1.4, -1.4, 13.2], [0.9, -0.7, 11.8]], look: [-2.0, -0.2, 0], rot: [0.3, Math.PI / 2 + 0.75, -0.5], pos: [0, 0, 0] },
  { cam: [[0, 14, 2.6], [0, 12.4, 2.2]], look: [-2.2, 0, 0.6], rot: [-Math.PI / 2, 0, 0.42], pos: [0, -0.4, 0] },
  { cam: [[0, 0, 15], [0, 0, 15]], look: [-2.6, 0, 0], rot: [0, -0.06, 0], pos: [0, 0, 0] },
]

const v = new THREE.Vector3()
const lerp3 = (a, b, t, out) => out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)

function Rig({ phone }) {
  const { camera, size } = useThree()
  const last = useRef(-1)
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    const s = SHOTS[stage.shot] ?? SHOTS[0]
    const narrow = size.width < 860
    const t = prefersReducedMotion ? 0 : stage.shotP
    const cut = last.current !== stage.shot
    last.current = stage.shot

    // phone pose: snaps on a cut
    const p = phone.current
    if (cut) {
      p.rotation.set(...s.rot)
      p.position.set(...s.pos)
    }

    // camera: hard cut to the new shot, then a slow dolly driven by scroll
    lerp3(s.cam[0], s.cam[1], t, v)
    const lx = narrow ? 0 : s.look[0]
    const target = new THREE.Vector3(lx + (s.dof ? 0 : 0), s.look[1], s.look[2])
    if (narrow) {
      // portrait screens: pull back so the tall phone fits, centred
      const dir = v.clone().sub(target)
      v.copy(target).addScaledVector(dir, stage.shot === 2 ? 1.1 : 1.25)
      // leave room for the caption at the top
      if (stage.shot === 4) target.z -= 2.2
      else if (stage.shot !== 2) target.y += 1.2
    }
    if (cut) {
      camera.position.copy(v)
      look.copy(target)
    } else {
      easing.damp3(camera.position, v, 0.08, dt)
      easing.damp3(look, target, 0.08, dt)
    }
    camera.lookAt(look)
  })
  return null
}

function Phone({ finish, phoneRef, screenAnchor }) {
  const frame = useRef()
  const back = useRef()
  const tmp = useMemo(() => new THREE.Color(), [])
  const mats = useMemo(
    () => ({
      frame: new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.32, clearcoat: 0.3 }),
      back: new THREE.MeshPhysicalMaterial({ metalness: 0.2, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.4 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#050608', roughness: 0.03, metalness: 0.1, clearcoat: 1 }),
      lens: new THREE.MeshPhysicalMaterial({ color: '#0b0d14', roughness: 0.02, metalness: 0.6, clearcoat: 1, iridescence: 0.6 }),
      ring: new THREE.MeshStandardMaterial({ color: '#9a9ca3', metalness: 1, roughness: 0.25 }),
      flash: new THREE.MeshStandardMaterial({ color: '#f4e7c8', emissive: '#f4e7c8', emissiveIntensity: 0.2 }),
    }),
    []
  )
  useFrame((_, dt) => {
    easing.dampC(mats.frame.color, tmp.set(finish.hex), 0.3, dt)
    easing.dampC(mats.back.color, tmp.set(finish.hex).multiplyScalar(0.92), 0.3, dt)
  })

  const lens = (x, y, r) => (
    <group position={[x, y, -D / 2 - 0.09]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.ring}>
        <cylinderGeometry args={[r + 0.05, r + 0.05, 0.1, 40]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.051]} material={mats.lens}>
        <cylinderGeometry args={[r, r, 0.01, 40]} />
      </mesh>
    </group>
  )

  return (
    <group ref={phoneRef}>
      <RoundedBox ref={frame} args={[W, H, D]} radius={0.3} smoothness={6} material={mats.frame} castShadow />
      {/* back glass */}
      <RoundedBox ref={back} args={[W - 0.06, H - 0.06, 0.02]} radius={0.27} smoothness={4} position={[0, 0, -D / 2 - 0.002]} material={mats.back} />
      {/* camera island (top-right when seen from the back = +x from the front) */}
      <RoundedBox args={[1.32, 1.36, 0.08]} radius={0.24} smoothness={4} position={[0.62, 2.08, -D / 2 - 0.04]} material={mats.back} />
      {lens(0.36, 2.38, 0.24)}
      {lens(0.36, 1.78, 0.2)}
      {/* periscope: square window */}
      <group position={[0.92, 2.38, -D / 2 - 0.09]}>
        <RoundedBox args={[0.46, 0.46, 0.1]} radius={0.06} smoothness={3} material={mats.ring} />
        <RoundedBox args={[0.34, 0.34, 0.02]} radius={0.04} smoothness={3} position={[0, 0, -0.05]} material={mats.lens} />
      </group>
      <mesh position={[0.92, 1.78, -D / 2 - 0.085]} rotation={[Math.PI / 2, 0, 0]} material={mats.flash}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
      </mesh>
      {/* side buttons */}
      <mesh position={[W / 2 + 0.01, 1.2, 0]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.9, 0.12]} />
      </mesh>
      <mesh position={[W / 2 + 0.01, 0.1, 0]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.5, 0.12]} />
      </mesh>
      {/* front glass + live screen */}
      <RoundedBox args={[W - 0.08, H - 0.08, 0.01]} radius={0.26} smoothness={4} position={[0, 0, D / 2 + 0.001]} material={mats.glass} />
      {/* anchor for the live DOM screen (see CssScreen) */}
      <group ref={screenAnchor} position={[0, 0, D / 2 + 0.012]} />
    </group>
  )
}

/* The phone UI is real DOM (rendered by the page's React tree into `el`).
   CSS3DRenderer places it exactly on the 3D screen every frame, so it stays tappable and crisp. */
function CssScreen({ el, anchor, shot }) {
  const { gl, camera, size } = useThree()
  const ctx = useMemo(() => {
    const renderer = new CSS3DRenderer()
    const scene = new THREE.Scene()
    return { renderer, scene }
  }, [])
  const obj = useRef(null)

  useEffect(() => {
    if (!el) return
    const host = gl.domElement.parentNode.parentNode
    const r = ctx.renderer.domElement
    r.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1'
    host.appendChild(r)
    el.style.pointerEvents = 'auto'
    el.style.backfaceVisibility = 'hidden'
    const o = new CSS3DObject(el)
    o.matrixAutoUpdate = false
    ctx.scene.add(o)
    obj.current = o
    return () => {
      ctx.scene.remove(o)
      host.removeChild(r)
    }
  }, [el, gl, ctx])

  useEffect(() => ctx.renderer.setSize(size.width, size.height), [ctx, size])

  const s = useMemo(() => new THREE.Matrix4().makeScale(SCREEN_W / PX_W, SCREEN_W / PX_W, 1), [])
  useFrame(() => {
    const o = obj.current
    if (!o || !anchor.current) return
    // screen faces away in the back and edge-on shots
    el.style.visibility = shot === 2 || shot === 3 ? 'hidden' : 'visible'
    anchor.current.updateWorldMatrix(true, false)
    o.matrix.copy(anchor.current.matrixWorld).multiply(s)
    o.matrixWorld.copy(o.matrix)
    ctx.renderer.render(ctx.scene, camera)
  })
  return null
}

function Charger() {
  const ring = useRef()
  useFrame((state) => {
    const on = stage.shot === 4
    ring.current.visible = on
    ring.current.parent.visible = on
    ring.current.material.emissiveIntensity = 0.8 + Math.sin(state.clock.elapsedTime * 2.4) * 0.5
  })
  return (
    <group position={[0, -0.75, 0]}>
      <mesh rotation={[0, 0, 0]}>
        <cylinderGeometry args={[2.1, 2.2, 0.36, 64]} />
        <meshStandardMaterial color="#d9dbe0" roughness={0.6} />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.19, 0]}>
        <torusGeometry args={[1.7, 0.035, 12, 96]} />
        <meshStandardMaterial color="#7d8bff" emissive="#7d8bff" emissiveIntensity={1} toneMapped={false} />
      </mesh>
    </group>
  )
}

// Depth of field only for the macro lens shot: focus sits on the periscope window.
function Effects({ shot }) {
  if (shot !== 2) return null
  return (
    <EffectComposer multisampling={4}>
      <DepthOfField target={[-0.62, 2.12, 0.25]} worldFocusRange={0.9} bokehScale={6} />
    </EffectComposer>
  )
}

export default function Scene({ finish, theme, shot, screenEl }) {
  const phone = useRef()
  const screenAnchor = useRef()
  const dark = theme === 'dark'
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 0.3, 11.5], fov: 32, near: 0.1, far: 60 }} gl={{ antialias: true, alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={dark ? 0.25 : 0.6} />
        <spotLight position={[6, 8, 8]} angle={0.4} penumbra={1} intensity={dark ? 70 : 90} castShadow />
        <spotLight position={[-8, 2, -6]} angle={0.5} penumbra={1} intensity={dark ? 60 : 30} color="#9aa6ff" />
        <Phone finish={finish} phoneRef={phone} screenAnchor={screenAnchor} />
        <CssScreen el={screenEl} anchor={screenAnchor} shot={shot} />
        <Charger />
        <Rig phone={phone} />
        <ContactShadows position={[0, -3.2, 0]} opacity={dark ? 0.5 : 0.3} scale={14} blur={2.6} far={4} />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 5, 5]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={2.5} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[1, 10, 1]} />
          <Lightformer form="rect" intensity={2.5} position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[1, 10, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[0, 0, -6]} scale={[10, 10, 1]} color="#c9ceff" />
        </Environment>
        <Effects shot={shot} />
      </Suspense>
    </Canvas>
  )
}
