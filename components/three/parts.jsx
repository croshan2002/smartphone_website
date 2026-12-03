'use client'

/* Realistic phone parts, shared by the launch film (assembled) and the teardown viewer (exploded).
   All parts are modelled in the assembled phone's coordinates: +z is the screen side, -z the back. */

import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { easing } from 'maath'

export const W = 2.86
export const H = 5.88
export const D = 0.32
const BACK = -D / 2

/* ---------- geometry helpers ---------- */

export function roundedRect(w, h, r, shape = new THREE.Shape()) {
  const x = -w / 2
  const y = -h / 2
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(x + w, y + h - r)
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  shape.lineTo(x + r, y + h)
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(x, y + r)
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

function frameGeometry() {
  const depth = D - 0.04
  const outer = roundedRect(W - 0.04, H - 0.04, 0.28)
  outer.holes.push(roundedRect(W - 0.06, H - 0.06, 0.25, new THREE.Path()))
  const g = new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 5, curveSegments: 32 })
  g.translate(0, 0, -depth / 2)
  g.computeVertexNormals()
  return g
}

function slabGeometry(w, h, r, depth, bevel = 0.006) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)), {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 28,
  })
  g.translate(0, 0, -(depth - bevel * 2) / 2)
  return g
}

/* ---------- canvas textures (drawn once, shared) ---------- */

const texCache = {}
function canvasTexture(key, w, h, draw) {
  if (texCache[key]) return texCache[key]
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  texCache[key] = t
  return t
}

const wallpaper = () =>
  canvasTexture('wall', 512, 1052, (g, w, h) => {
    g.fillStyle = '#17142e'
    g.fillRect(0, 0, w, h)
    const blob = (x, y, r, c) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r)
      gr.addColorStop(0, c)
      gr.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = gr
      g.fillRect(0, 0, w, h)
    }
    blob(40, 60, 520, '#5a4cc9')
    blob(w, h, 560, '#d0607f')
    blob(w * 0.8, h * 0.35, 300, 'rgba(125,139,255,0.55)')
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = '500 30px Geist, system-ui, sans-serif'
    g.fillText('Thursday 3 December', w / 2, 210)
    g.font = '600 150px Geist, system-ui, sans-serif'
    g.fillText('9:41', w / 2, 360)
    // dynamic island
    g.fillStyle = '#000'
    g.beginPath()
    g.roundRect(w / 2 - 78, 26, 156, 44, 22)
    g.fill()
    // home bar
    g.fillStyle = 'rgba(255,255,255,0.85)'
    g.beginPath()
    g.roundRect(w / 2 - 70, h - 26, 140, 8, 4)
    g.fill()
  })

const batteryLabel = () =>
  canvasTexture('batt', 512, 600, (g, w, h) => {
    g.fillStyle = '#16171b'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = 'rgba(255,255,255,0.18)'
    g.lineWidth = 3
    g.strokeRect(22, 22, w - 44, h - 44)
    g.fillStyle = '#eef0f6'
    g.font = '800 64px Geist, system-ui, sans-serif'
    g.fillText('ONDA', 52, 120)
    g.font = '600 40px Geist, system-ui, sans-serif'
    g.fillText('Li-ion polymer battery', 52, 184)
    g.font = '400 30px Geist, system-ui, sans-serif'
    g.fillStyle = '#aeb1bd'
    ;['Rated capacity: 5000 mAh', 'Nominal voltage: 3.87 V', 'Energy: 19.35 Wh', 'Charge limit: 4.48 V', 'Model OB-50 · Made in India'].forEach((l, i) => g.fillText(l, 52, 260 + i * 50))
    g.fillStyle = '#f5c542'
    g.beginPath()
    g.moveTo(w - 120, h - 150)
    g.lineTo(w - 60, h - 50)
    g.lineTo(w - 180, h - 50)
    g.closePath()
    g.fill()
    g.fillStyle = '#16171b'
    g.font = '800 52px Geist, system-ui, sans-serif'
    g.textAlign = 'center'
    g.fillText('!', w - 120, h - 62)
  })

const chipLabel = () =>
  canvasTexture('chip', 256, 256, (g, w, h) => {
    g.fillStyle = '#1b1c20'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#d7d9e0'
    g.textAlign = 'center'
    g.font = '800 46px Geist, system-ui, sans-serif'
    g.fillText('ONDA', w / 2, 112)
    g.font = '500 28px Geist, system-ui, sans-serif'
    g.fillStyle = '#9da0ab'
    g.fillText('N3 · 3nm', w / 2, 156)
    g.fillText('2648 IN', w / 2, 192)
  })

const logo = () =>
  canvasTexture('logo', 512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h)
    g.fillStyle = 'rgba(255,255,255,0.9)'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '800 92px Geist, system-ui, sans-serif'
    g.letterSpacing = '24px'
    g.fillText('ONDA', w / 2 + 12, h / 2 + 4)
  })

/* ---------- materials ---------- */

// One set per part, so the teardown can fade parts independently.
export function makeMats() {
  return {
    titanium: new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.34, anisotropy: 0.7, clearcoat: 0.25, clearcoatRoughness: 0.3 }),
    back: new THREE.MeshPhysicalMaterial({ metalness: 0.15, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.32 }),
    darkGlass: new THREE.MeshPhysicalMaterial({ color: '#050608', roughness: 0.03, metalness: 0.1, clearcoat: 1 }),
    clearGlass: new THREE.MeshPhysicalMaterial({ color: '#d8e2ff', roughness: 0.02, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false }),
    ink: new THREE.MeshStandardMaterial({ color: '#030304', roughness: 0.3 }),
    lens: new THREE.MeshPhysicalMaterial({ color: '#0b0d14', roughness: 0.02, metalness: 0.6, clearcoat: 1, iridescence: 0.7, iridescenceIOR: 1.6 }),
    ring: new THREE.MeshStandardMaterial({ color: '#9a9ca3', metalness: 1, roughness: 0.22 }),
    flash: new THREE.MeshStandardMaterial({ color: '#f4e7c8', emissive: '#f4e7c8', emissiveIntensity: 0.2, roughness: 0.4 }),
    black: new THREE.MeshStandardMaterial({ color: '#111216', roughness: 0.6 }),
    antenna: new THREE.MeshStandardMaterial({ color: '#2b2c30', roughness: 0.75 }),
    pcb: new THREE.MeshPhysicalMaterial({ color: '#123a2a', roughness: 0.5, clearcoat: 0.4 }),
    shield: new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 1, roughness: 0.32 }),
    copper: new THREE.MeshStandardMaterial({ color: '#c8743a', metalness: 1, roughness: 0.3 }),
    gold: new THREE.MeshStandardMaterial({ color: '#d9ad4f', metalness: 1, roughness: 0.28 }),
    chip: new THREE.MeshStandardMaterial({ map: chipLabel(), roughness: 0.35 }),
    flex: new THREE.MeshStandardMaterial({ color: '#d98a2b', roughness: 0.45, metalness: 0.1 }),
    ferrite: new THREE.MeshStandardMaterial({ color: '#1d1e21', roughness: 0.85 }),
    magnet: new THREE.MeshStandardMaterial({ color: '#7b7f87', metalness: 0.8, roughness: 0.4 }),
    foil: new THREE.MeshStandardMaterial({ color: '#1f2125', metalness: 0.35, roughness: 0.45 }),
    battLabel: new THREE.MeshStandardMaterial({ map: batteryLabel(), roughness: 0.5 }),
    midplate: new THREE.MeshStandardMaterial({ color: '#8d9198', metalness: 0.9, roughness: 0.48 }),
    oled: new THREE.MeshStandardMaterial({ map: wallpaper(), emissiveMap: wallpaper(), emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.2 }),
    logo: new THREE.MeshBasicMaterial({ map: logo(), transparent: true, opacity: 0.55, depthWrite: false }),
    grille: new THREE.MeshStandardMaterial({ color: '#3a3c42', metalness: 0.7, roughness: 0.5 }),
  }
}

export function useMats(finish) {
  const m = useMemo(makeMats, [])
  const tmp = useMemo(() => new THREE.Color(), [])
  useFrame((_, dt) => {
    if (!finish) return
    easing.dampC(m.titanium.color, tmp.set(finish.hex), 0.3, dt)
    easing.dampC(m.back.color, tmp.set(finish.hex).multiplyScalar(0.92), 0.3, dt)
  })
  return m
}

/* ---------- parts ---------- */

export function Frame({ m }) {
  const geo = useMemo(frameGeometry, [])
  const holes = useMemo(() => [-0.95, -0.82, -0.69, -0.56, -0.43, 0.43, 0.56, 0.69, 0.82, 0.95], [])
  return (
    <group>
      <mesh geometry={geo} material={m.titanium} castShadow receiveShadow />
      {/* internal mid-plate that every other part screws onto */}
      <RoundedBox args={[W - 0.12, H - 0.12, 0.03]} radius={0.015} smoothness={2} position={[0, 0, 0.07]} material={m.midplate} />
      {/* antenna bands (the plastic breaks in the metal frame) */}
      {[1, -1].map((sx) =>
        [H / 2 - 0.55, -H / 2 + 0.55].map((y) => (
          <mesh key={`${sx}${y}`} position={[(sx * (W - 0.02)) / 2, y, 0]} material={m.antenna}>
            <boxGeometry args={[0.012, 0.035, D - 0.05]} />
          </mesh>
        ))
      )}
      {[1, -1].map((sy) => (
        <mesh key={sy} position={[-0.75, (sy * (H - 0.02)) / 2, 0]} material={m.antenna}>
          <boxGeometry args={[0.035, 0.012, D - 0.05]} />
        </mesh>
      ))}
      {/* side keys: power + volume on the right, action key on the left */}
      <RoundedBox args={[0.06, 0.9, 0.13]} radius={0.025} smoothness={3} position={[W / 2 - 0.005, 1.2, 0]} material={m.titanium} />
      <RoundedBox args={[0.06, 0.5, 0.13]} radius={0.025} smoothness={3} position={[W / 2 - 0.005, 0.1, 0]} material={m.titanium} />
      <RoundedBox args={[0.06, 0.32, 0.13]} radius={0.025} smoothness={3} position={[-W / 2 + 0.005, 1.6, 0]} material={m.titanium} />
      {/* SIM tray seam */}
      <RoundedBox args={[0.01, 0.62, 0.11]} radius={0.004} smoothness={1} position={[-W / 2 - 0.003, -0.6, 0]} material={m.antenna} />
      <mesh position={[-W / 2 - 0.006, -0.88, 0]} rotation={[0, 0, Math.PI / 2]} material={m.black}>
        <cylinderGeometry args={[0.018, 0.018, 0.01, 12]} />
      </mesh>
      {/* bottom: USB-C port, speaker and mic holes, screws */}
      <RoundedBox args={[0.4, 0.02, 0.12]} radius={0.009} smoothness={2} position={[0, -H / 2 + 0.003, 0]} material={m.black} />
      {holes.map((x) => (
        <mesh key={x} position={[x, -H / 2 + 0.004, 0]} material={m.black}>
          <cylinderGeometry args={[0.03, 0.03, 0.02, 14]} />
        </mesh>
      ))}
      {[-0.29, 0.29].map((x) => (
        <mesh key={x} position={[x, -H / 2 + 0.004, 0]} material={m.shield}>
          <cylinderGeometry args={[0.022, 0.022, 0.02, 6]} />
        </mesh>
      ))}
    </group>
  )
}

/* Cover glass. `dark` = the stage phone (glossy black so the live DOM screen reads on top);
   otherwise clear glass with the black ink border, as in a teardown. */
export function CoverGlass({ m, dark }) {
  const geo = useMemo(() => slabGeometry(W - 0.11, H - 0.11, 0.25, 0.03, 0.008), [])
  const border = useMemo(() => {
    const s = roundedRect(W - 0.12, H - 0.12, 0.245)
    s.holes.push(roundedRect(W - 0.3, H - 0.3, 0.17, new THREE.Path()))
    return new THREE.ShapeGeometry(s, 32)
  }, [])
  return (
    <group position={[0, 0, D / 2 - 0.016]}>
      <mesh geometry={geo} material={dark ? m.darkGlass : m.clearGlass} />
      {!dark && <mesh geometry={border} position={[0, 0, -0.016]} material={m.ink} />}
      {!dark && (
        // earpiece slot
        <RoundedBox args={[0.5, 0.035, 0.01]} radius={0.015} smoothness={2} position={[0, H / 2 - 0.1, 0.012]} material={m.grille} />
      )}
    </group>
  )
}

export function Display({ m }) {
  const geo = useMemo(() => slabGeometry(W - 0.14, H - 0.14, 0.23, 0.018, 0.004), [])
  return (
    <group position={[0, 0, 0.11]}>
      <mesh geometry={geo} material={m.black} />
      <mesh position={[0, 0, 0.0095]} material={m.oled}>
        <shapeGeometry args={[roundedRect(W - 0.3, H - 0.3, 0.17), 24]} />
      </mesh>
      {/* folded display flex cable + connector */}
      <mesh position={[0.35, -H / 2 + 0.36, -0.012]} material={m.flex}>
        <boxGeometry args={[0.6, 0.55, 0.006]} />
      </mesh>
      <mesh position={[0.35, -H / 2 + 0.66, -0.018]} material={m.gold}>
        <boxGeometry args={[0.3, 0.08, 0.01]} />
      </mesh>
      {/* under-display fingerprint sensor (on the panel's back) */}
      <mesh position={[0, -1.6, -0.012]} rotation={[Math.PI / 2, 0, 0]} material={m.ferrite}>
        <cylinderGeometry args={[0.16, 0.16, 0.008, 32]} />
      </mesh>
    </group>
  )
}

/* L-shaped logic board that wraps around the camera module. */
export function LogicBoard({ m }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    const l = -1.24
    const r = 1.24
    const t = 2.7
    const b = 0.55
    s.moveTo(l + 0.12, b)
    s.lineTo(r - 0.12, b)
    s.quadraticCurveTo(r, b, r, b + 0.12)
    s.lineTo(r, 1.25)
    s.lineTo(-0.05, 1.25)
    s.lineTo(-0.05, t)
    s.lineTo(l + 0.12, t)
    s.quadraticCurveTo(l, t, l, t - 0.12)
    s.lineTo(l, b + 0.12)
    s.quadraticCurveTo(l, b, l + 0.12, b)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: false })
    g.translate(0, 0, -0.011)
    return g
  }, [])
  // small passives scattered on the board (one draw call)
  const passives = useMemo(() => {
    const out = []
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    while (out.length < 140) {
      const x = -1.18 + rnd() * 2.36
      const y = 0.6 + rnd() * 2.05
      if (x > -0.1 && y > 1.2) continue
      out.push([x, y, rnd() > 0.5])
    }
    return out
  }, [])
  const inst = useMemo(() => {
    const g = new THREE.BoxGeometry(0.035, 0.018, 0.014)
    const mesh = new THREE.InstancedMesh(g, m.black, passives.length)
    const o = new THREE.Object3D()
    passives.forEach(([x, y, rot], i) => {
      o.position.set(x, y, -0.018)
      o.rotation.set(0, 0, rot ? Math.PI / 2 : 0)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    })
    return mesh
  }, [passives, m])

  // components face the back of the phone (-z)
  return (
    <group position={[0, 0, 0]}>
      <mesh geometry={geo} material={m.pcb} castShadow />
      <primitive object={inst} />
      {/* SoC under its shield can, with the package showing through a window */}
      <RoundedBox args={[0.9, 0.78, 0.05]} radius={0.01} smoothness={2} position={[-0.62, 2.05, -0.036]} material={m.shield} />
      <mesh position={[-0.62, 2.05, -0.0625]} rotation={[0, Math.PI, 0]} material={m.chip}>
        <planeGeometry args={[0.5, 0.5]} />
      </mesh>
      {/* RAM + storage + modem shields */}
      <RoundedBox args={[0.5, 0.42, 0.04]} radius={0.01} smoothness={2} position={[-0.95 + 0.3, 1.25, -0.03]} material={m.shield} />
      <RoundedBox args={[0.68, 0.38, 0.04]} radius={0.01} smoothness={2} position={[0.68, 0.85, -0.03]} material={m.shield} />
      <RoundedBox args={[0.36, 0.3, 0.035]} radius={0.01} smoothness={2} position={[0.12, 0.85, -0.028]} material={m.chip} />
      {/* board-to-board connectors */}
      {[
        [-0.25, 1.45],
        [0.9, 1.1],
        [-1.05, 0.75],
      ].map(([x, y]) => (
        <group key={`${x}${y}`} position={[x, y, -0.02]}>
          <mesh material={m.black}>
            <boxGeometry args={[0.26, 0.09, 0.025]} />
          </mesh>
          <mesh position={[0, 0, -0.013]} material={m.gold}>
            <boxGeometry args={[0.22, 0.05, 0.002]} />
          </mesh>
        </group>
      ))}
      {/* coax antenna cable running down the side */}
      <mesh position={[-1.18, -0.95, -0.02]} material={m.black}>
        <boxGeometry args={[0.03, 3.0, 0.02]} />
      </mesh>
      {/* screw bosses */}
      {[
        [-1.12, 2.58],
        [-1.12, 0.66],
        [1.12, 0.66],
        [-0.15, 2.58],
      ].map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y, -0.02]} rotation={[Math.PI / 2, 0, 0]} material={m.shield}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 10]} />
        </mesh>
      ))}
    </group>
  )
}

/* Main, ultra-wide and folded periscope telephoto. Lenses point out of the back (-z). */
export function CameraModule({ m }) {
  const cam = (x, y, r, depth) => (
    <group position={[x, y, -0.03]}>
      <RoundedBox args={[r * 2 + 0.14, r * 2 + 0.14, depth]} radius={0.04} smoothness={2} material={m.black} />
      <mesh position={[0, 0, -depth / 2 - 0.05]} rotation={[Math.PI / 2, 0, 0]} material={m.black}>
        <cylinderGeometry args={[r, r + 0.02, 0.1, 40]} />
      </mesh>
      <mesh position={[0, 0, -depth / 2 - 0.101]} rotation={[Math.PI / 2, 0, 0]} material={m.lens}>
        <cylinderGeometry args={[r * 0.72, r * 0.72, 0.004, 40]} />
      </mesh>
      {/* OIS flex */}
      <mesh position={[-r - 0.12, 0, 0]} material={m.flex}>
        <boxGeometry args={[0.12, r * 1.4, 0.006]} />
      </mesh>
    </group>
  )
  return (
    <group>
      {cam(0.36, 2.38, 0.24, 0.2)}
      {cam(0.36, 1.78, 0.2, 0.16)}
      {/* periscope: prism at the window, lens barrel running down the phone */}
      <group position={[0.92, 2.0, -0.03]}>
        <RoundedBox args={[0.42, 1.2, 0.2]} radius={0.04} smoothness={2} material={m.black} />
        <RoundedBox args={[0.4, 0.36, 0.06]} radius={0.03} smoothness={2} position={[0, 0.38, -0.12]} material={m.black} />
        <mesh position={[0, 0.38, -0.152]} material={m.lens}>
          <planeGeometry args={[0.28, 0.28]} />
        </mesh>
        <mesh position={[0, -0.15, 0]} material={m.shield}>
          <cylinderGeometry args={[0.11, 0.11, 0.7, 24]} />
        </mesh>
      </group>
      {/* shared camera flex */}
      <mesh position={[0.3, 1.32, 0.02]} material={m.flex}>
        <boxGeometry args={[0.6, 0.22, 0.006]} />
      </mesh>
    </group>
  )
}

export function Battery({ m }) {
  return (
    <group position={[0, -1.05, -0.03]}>
      <RoundedBox args={[W - 0.5, 2.95, 0.15]} radius={0.05} smoothness={3} material={m.foil} castShadow />
      <mesh position={[0, 0, -0.0765]} rotation={[0, Math.PI, 0]} material={m.battLabel}>
        <planeGeometry args={[W - 0.62, 2.8]} />
      </mesh>
      <mesh position={[0, 0, 0.0765]} material={m.battLabel}>
        <planeGeometry args={[W - 0.62, 2.8]} />
      </mesh>
      {/* protection circuit + connector at the top */}
      <mesh position={[0.2, 1.56, 0]} material={m.pcb}>
        <boxGeometry args={[1.4, 0.16, 0.05]} />
      </mesh>
      <mesh position={[0.6, 1.72, 0]} material={m.flex}>
        <boxGeometry args={[0.2, 0.3, 0.006]} />
      </mesh>
      {/* stretch-release pull tabs */}
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, -1.62, -0.07]} material={m.black}>
          <boxGeometry args={[0.28, 0.36, 0.004]} />
        </mesh>
      ))}
    </group>
  )
}

export function SpeakerModule({ m }) {
  return (
    <group position={[0, -H / 2 + 0.33, -0.02]}>
      {/* loudspeaker */}
      <RoundedBox args={[0.92, 0.42, 0.18]} radius={0.04} smoothness={2} position={[-0.72, 0, 0]} material={m.black} />
      <mesh position={[-0.72, 0, -0.091]} material={m.grille}>
        <planeGeometry args={[0.7, 0.26]} />
      </mesh>
      {/* USB-C sub-board */}
      <mesh position={[0, -0.05, 0.02]} material={m.pcb}>
        <boxGeometry args={[0.7, 0.42, 0.02]} />
      </mesh>
      <RoundedBox args={[0.38, 0.16, 0.11]} radius={0.04} smoothness={2} position={[0, -0.2, -0.02]} material={m.shield} />
      <mesh position={[0, 0.2, 0.025]} material={m.flex}>
        <boxGeometry args={[0.22, 0.5, 0.006]} />
      </mesh>
      {/* linear haptic motor */}
      <RoundedBox args={[0.86, 0.34, 0.14]} radius={0.03} smoothness={2} position={[0.74, 0.02, 0]} material={m.shield} />
      <mesh position={[0.74, 0.02, -0.072]} material={m.black}>
        <planeGeometry args={[0.5, 0.12]} />
      </mesh>
    </group>
  )
}

export function ChargingCoil({ m }) {
  const rings = useMemo(() => Array.from({ length: 9 }, (_, i) => 0.36 + i * 0.058), [])
  return (
    <group position={[0, -0.75, -0.128]}>
      {/* graphite heat spreader */}
      <mesh position={[0, 0, 0.004]} material={m.ferrite}>
        <shapeGeometry args={[roundedRect(W - 0.5, 3.5, 0.12), 12]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.ferrite}>
        <cylinderGeometry args={[0.92, 0.92, 0.008, 64]} />
      </mesh>
      {rings.map((r) => (
        <mesh key={r} position={[0, 0, -0.006]} material={m.copper}>
          <torusGeometry args={[r, 0.018, 6, 80]} />
        </mesh>
      ))}
      {/* magnet ring for snap-on chargers */}
      <mesh position={[0, 0, -0.006]} material={m.magnet}>
        <torusGeometry args={[1.12, 0.05, 8, 96]} />
      </mesh>
      {/* NFC loop */}
      <mesh position={[0, 1.55, -0.004]} material={m.copper}>
        <torusGeometry args={[0.32, 0.012, 6, 48]} />
      </mesh>
    </group>
  )
}

export function BackGlass({ m }) {
  const geo = useMemo(() => slabGeometry(W - 0.11, H - 0.11, 0.25, 0.03, 0.01), [])
  const lens = (x, y, r) => (
    <group position={[x, y, BACK - 0.09]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.ring}>
        <cylinderGeometry args={[r + 0.05, r + 0.05, 0.1, 48]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.051]} material={m.lens}>
        <cylinderGeometry args={[r, r, 0.01, 48]} />
      </mesh>
      <mesh position={[0, 0, -0.057]} material={m.ring}>
        <torusGeometry args={[r * 0.62, r * 0.025, 6, 48]} />
      </mesh>
    </group>
  )
  return (
    <group>
      <mesh geometry={geo} position={[0, 0, BACK + 0.016]} material={m.back} castShadow />
      {/* camera island */}
      <RoundedBox args={[1.32, 1.36, 0.08]} radius={0.24} smoothness={5} position={[0.62, 2.08, BACK - 0.04]} material={m.back} />
      {lens(0.36, 2.38, 0.24)}
      {lens(0.36, 1.78, 0.2)}
      <group position={[0.92, 2.38, BACK - 0.09]}>
        <RoundedBox args={[0.46, 0.46, 0.1]} radius={0.06} smoothness={3} material={m.ring} />
        <RoundedBox args={[0.34, 0.34, 0.02]} radius={0.04} smoothness={3} position={[0, 0, -0.05]} material={m.lens} />
      </group>
      <mesh position={[0.92, 1.78, BACK - 0.085]} rotation={[Math.PI / 2, 0, 0]} material={m.flash}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 24]} />
      </mesh>
      {/* microphone + LiDAR-style sensor dot */}
      <mesh position={[0.62, 2.08, BACK - 0.085]} rotation={[Math.PI / 2, 0, 0]} material={m.lens}>
        <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
      </mesh>
      {/* logo */}
      <mesh position={[0, -0.6, BACK - 0.0005]} rotation={[0, Math.PI, 0]} material={m.logo}>
        <planeGeometry args={[1.1, 0.275]} />
      </mesh>
    </group>
  )
}

/* The parts in stacking order, front (screen) to back. */
export const PART_COMPONENTS = {
  glass: CoverGlass,
  display: Display,
  frame: Frame,
  board: LogicBoard,
  camera: CameraModule,
  battery: Battery,
  speaker: SpeakerModule,
  coil: ChargingCoil,
  back: BackGlass,
}
