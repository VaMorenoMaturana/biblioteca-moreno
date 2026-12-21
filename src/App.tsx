import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Environment, PointerLockControls, Text, Float } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BookOpen, Check, ChevronDown, Compass, DoorOpen, Maximize2, ScrollText, X } from 'lucide-react'
import { initialBooks, phases, type Book, type ReadingStatus } from './data/books'

const wood = '#4b2918'
const gold = '#b99a61'

function makeProceduralTexture(kind: 'walnut' | 'parquet' | 'stone' | 'leather') {
  const canvas = document.createElement('canvas'); canvas.width=512; canvas.height=512
  const ctx=canvas.getContext('2d')!
  const palettes={walnut:['#24130d','#59351f'],parquet:['#392318','#765033'],stone:['#292522','#51483d'],leather:['#241713','#542a20']}
  ctx.fillStyle=palettes[kind][0];ctx.fillRect(0,0,512,512)
  let seed=kind.length*173
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<(kind==='stone'?1800:260);i++){
    const x=random()*512,y=random()*512,len=kind==='stone'?2+random()*12:25+random()*240
    ctx.strokeStyle=random()>.5?'rgba(205,155,93,.12)':'rgba(0,0,0,.2)'
    ctx.lineWidth=kind==='stone'?1+random()*3:.4+random()*2
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y+(random()-.5)*(kind==='stone'?18:4));ctx.stroke()
  }
  if(kind==='parquet')for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=256){ctx.strokeStyle='rgba(15,8,4,.55)';ctx.lineWidth=3;ctx.strokeRect(x+2,y+2,252,124)}
  for(let i=0;i<7000;i++){const x=random()*512,y=random()*512;ctx.fillStyle=random()>.5?'rgba(255,220,170,.025)':'rgba(0,0,0,.045)';ctx.fillRect(x,y,1,1)}
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture
}

function BookVolume({ book, position, height, color, onSelect }: { book: Book; position: [number, number, number]; height: number; color: string; onSelect: (b: Book) => void }) {
  const group = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const [opening, setOpening] = useState(false)
  const elapsed = useRef(0)
  const completed = useRef(false)
  useFrame((_, delta) => {
    if (!group.current) return
    if (opening) {
      elapsed.current = Math.min(.42, elapsed.current + delta)
      const t = elapsed.current / .42
      const eased = 1 - Math.pow(1 - t, 3)
      group.current.position.z = position[2] + eased * .95
      group.current.position.y = position[1] + eased * .16
      group.current.rotation.x = -eased * .16
      group.current.rotation.y = eased * .12
      if (t >= 1 && !completed.current) { completed.current = true; onSelect(book) }
    } else {
      group.current.scale.y = THREE.MathUtils.lerp(group.current.scale.y, hovered ? 1.055 : 1, .16)
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, position[1] + (hovered ? .035 : 0), .16)
    }
  })
  return <group ref={group} position={position} onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }} onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }} onClick={(e) => { e.stopPropagation(); if (!opening) { setOpening(true); setHovered(false) } }}>
    <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[.58, height, .16]} />
      <meshStandardMaterial color={color} roughness={.48} metalness={.04} />
    </mesh>
    <mesh position={[0, height / 2, .083]}><boxGeometry args={[.51, .018, .006]} /><meshStandardMaterial color={gold} metalness={.7} roughness={.28} /></mesh>
    <mesh position={[0, height / 2, .087]}><boxGeometry args={[.46, .006, .006]} /><meshStandardMaterial color="#d7bd87" metalness={.45} /></mesh>
    <Text position={[0, height / 2, .091]} rotation={[0, 0, Math.PI / 2]} fontSize={.075} maxWidth={height - .08} color="#ead8b3" anchorX="center" anchorY="middle">{book.title}</Text>
    {hovered && <pointLight position={[0, height / 2, .55]} intensity={1.2} distance={1.5} color="#e8c78b" />}
  </group>
}

function Shelf({ x, z, books, onSelect, surfaces }: { x: number; z: number; books: Book[]; onSelect: (b: Book) => void; surfaces: { walnut: THREE.CanvasTexture } }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 2.1, 0]} castShadow receiveShadow><boxGeometry args={[4.7, 4.2, .42]} /><meshStandardMaterial map={surfaces.walnut} bumpMap={surfaces.walnut} bumpScale={.035} color="#795239" roughness={.48} /></mesh>
    {[.35, 1.45, 2.55, 3.65].map(y => <mesh key={y} position={[0, y, .28]}><boxGeometry args={[4.8, .13, .85]} /><meshStandardMaterial map={surfaces.walnut} bumpMap={surfaces.walnut} bumpScale={.025} color="#a4774c" roughness={.4} /></mesh>)}
    {[.43,1.53,2.63,3.73].map(y=><group key={'mould-'+y}>
      <mesh position={[0,y,.72]} castShadow><boxGeometry args={[4.82,.045,.055]}/><meshStandardMaterial color="#b18a52" metalness={.52} roughness={.32}/></mesh>
      <mesh position={[0,y-.075,.68]}><boxGeometry args={[4.76,.025,.035]}/><meshStandardMaterial color="#24130d" roughness={.62}/></mesh>
    </group>)}
    {[-2.25,2.25].map(x=><group key={'pilaster-'+x} position={[x,2.1,.245]}>
      <mesh castShadow><boxGeometry args={[.16,4.15,.13]}/><meshStandardMaterial map={surfaces.walnut} color="#a4774c" roughness={.4}/></mesh>
      {[.12,4.08].map(y=><mesh position={[0,y-2.1,.025]}><boxGeometry args={[.28,.13,.2]}/><meshStandardMaterial color="#b18a52" metalness={.42} roughness={.35}/></mesh>)}
    </group>)}
    {books.slice(0, 12).map((book, i) => {
      const row = Math.floor(i / 4), col = i % 4
      const h = .58 + ((book.id * 17) % 34) / 100
      const colors = ['#6b2520', '#263b32', '#8b6a3e', '#26364a', '#593b2d', '#8b7a59']
      return <BookVolume key={book.id} book={book} position={[-1.72 + col * 1.13, .43 + row * 1.1, .36]} height={h} color={book.status === 'finished' ? '#806b45' : colors[book.id % colors.length]} onSelect={onSelect} surfaces={surfaces} />
    })}
  </group>
}

function CandleFlame({ position = [0,0,0] }: { position?: [number,number,number] }) {
  const flame = useRef<THREE.Mesh>(null)
  const glow = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const flicker = Math.sin(t * 17 + position[0] * 8) * .12 + Math.sin(t * 29 + position[2] * 5) * .07
    if (flame.current) {
      flame.current.scale.set(1 + flicker * .22, 1 + flicker * .34, 1 + flicker * .22)
      flame.current.rotation.z = Math.sin(t * 13 + position[0]) * .09
    }
    if (glow.current) glow.current.scale.setScalar(1 + flicker * .16)
  })
  return <group position={position}>
    <mesh ref={flame} position={[0,.085,0]} rotation={[0,0,.04]}>
      <coneGeometry args={[.027,.145,11]}/>
      <meshStandardMaterial color="#ffb347" emissive="#ff7418" emissiveIntensity={3.2} roughness={.28}/>
    </mesh>
    <mesh ref={glow} position={[0,.08,0]}>
      <sphereGeometry args={[.065,10,8]}/>
      <meshBasicMaterial color="#ff9a3d" transparent opacity={.2} depthWrite={false}/>
    </mesh>
    <mesh position={[0,.012,0]}>
      <cylinderGeometry args={[.012,.012,.035,8]}/>
      <meshStandardMaterial color="#28201a" roughness={.9}/>
    </mesh>
  </group>
}

function Chandelier({ position }: { position: [number, number, number] }) {
  const target = useMemo(() => {
    const object = new THREE.Object3D()
    object.position.set(0,-4.2,0)
    return object
  }, [])
  return <group position={position}>
    <primitive object={target}/>
    <spotLight target={target} position={[0,-.12,0]} color="#ffbd70" intensity={15} distance={10} angle={.92} penumbra={.82} decay={2} castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-camera-near={.1} shadow-camera-far={11} shadow-bias={-0.00018} shadow-normalBias={.025}/>
    <mesh position={[0,.72,0]}><cylinderGeometry args={[.045,.06,1.35,12]}/><meshStandardMaterial color="#8d693b" metalness={.88} roughness={.2}/></mesh>
    <mesh position={[0,.02,0]}><torusGeometry args={[.72,.035,8,48]}/><meshStandardMaterial color="#b18a52" metalness={.9} roughness={.18}/></mesh>
    {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <group key={i} position={[Math.cos(a)*.69,-.02,Math.sin(a)*.69]}>
      <mesh rotation={[0,0,-Math.cos(a)*.45]} position={[-Math.cos(a)*.13,-.12,-Math.sin(a)*.13]}><cylinderGeometry args={[.018,.025,.38,8]}/><meshStandardMaterial color="#a77c42" metalness={.88} roughness={.2}/></mesh>
      <mesh position={[0,-.3,0]}><cylinderGeometry args={[.045,.052,.16,16]}/><meshStandardMaterial color="#e9d9b9" roughness={.82} /></mesh>
      <CandleFlame position={[0,-.17,0]}/>
    </group>})}
    <mesh position={[0,-.42,0]}><sphereGeometry args={[.12,16,12]}/><meshStandardMaterial color="#b18a52" metalness={.92} roughness={.16}/></mesh>
  </group>
}
function WallSconce({ position, rotation = [0,0,0] }: { position: [number,number,number]; rotation?: [number,number,number] }) {
  return <group position={position} rotation={rotation}>
    <mesh position={[0,0,.02]}><boxGeometry args={[.34,.52,.09]}/><meshStandardMaterial color="#4b2b1b" roughness={.38}/></mesh>
    <mesh position={[0,.08,.1]}><cylinderGeometry args={[.025,.035,.3,10]}/><meshStandardMaterial color="#b18a52" metalness={.82} roughness={.22}/></mesh>
    <mesh position={[0,.28,.12]}><cylinderGeometry args={[.12,.075,.2,16]}/><meshStandardMaterial color="#e4c995" roughness={.82}/></mesh><CandleFlame position={[0,.4,.12]}/>

  </group>
}



function ForestLayer({ side, distance, centerZ, seed }: { side: -1 | 1; distance: number; centerZ: number; seed: number }) {
  const trunks = useRef<THREE.InstancedMesh>(null)
  const lower = useRef<THREE.InstancedMesh>(null)
  const upper = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const trees = useMemo(() => Array.from({length:9},(_,i) => ({
    z: (i-4)*1.42 + Math.sin((i+seed)*8.1)*.38,
    height: 4.2 + ((i*17+seed*11)%7)*.48,
    width: .78 + ((i*13+seed*7)%5)*.12
  })),[seed])
  useEffect(() => {
    trees.forEach((tree,i) => {
      dummy.position.set(0,tree.height*.5,tree.z)
      dummy.scale.set(1,tree.height,1)
      dummy.rotation.set(0,0,0); dummy.updateMatrix()
      trunks.current?.setMatrixAt(i,dummy.matrix)
      dummy.position.set(0,tree.height*.68,tree.z)
      dummy.scale.set(tree.width,tree.height*.48,tree.width)
      dummy.updateMatrix()
      lower.current?.setMatrixAt(i,dummy.matrix)
      dummy.position.set(0,tree.height*.94,tree.z)
      dummy.scale.set(tree.width*.72,tree.height*.36,tree.width*.72)
      dummy.updateMatrix()
      upper.current?.setMatrixAt(i,dummy.matrix)
    })
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate=true
    if (lower.current) lower.current.instanceMatrix.needsUpdate=true
    if (upper.current) upper.current.instanceMatrix.needsUpdate=true
  },[trees,dummy])
  return <group position={[side*distance,0,centerZ]}>
    <instancedMesh ref={trunks} args={[undefined,undefined,trees.length]} castShadow>
      <cylinderGeometry args={[.075,.13,1,7]}/>
      <meshStandardMaterial color="#30251b" roughness={1}/>
    </instancedMesh>
    <instancedMesh ref={lower} args={[undefined,undefined,trees.length]}>
      <coneGeometry args={[1,1,7]}/>
      <meshStandardMaterial color={distance>16?"#14251e":"#1b3025"} roughness={1}/>
    </instancedMesh>
    <instancedMesh ref={upper} args={[undefined,undefined,trees.length]}>
      <coneGeometry args={[1,1,7]}/>
      <meshStandardMaterial color={distance>16?"#1a3026":"#243b2d"} roughness={1}/>
    </instancedMesh>
  </group>
}

function ForestWindow({ side, z }: { side: -1 | 1; z: number }) {
  return <group position={[side * 10.76, 0, z]}>
    {/* Bosque volumétrico en capas: árboles cercanos, intermedios y horizonte */}
    {[3.2,8,15,25].map((distance,i)=><ForestLayer key={distance} side={side} distance={distance} centerZ={0} seed={i+(z< -9?4:0)}/>)}
    <mesh position={[side*18,-.16,0]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[48,34]}/>
      <meshStandardMaterial color="#101a14" roughness={1}/>
    </mesh>
    <mesh position={[side*25,4.05,-.82]} rotation={[0,Math.PI/2,0]}><circleGeometry args={[.43,32]}/><meshBasicMaterial color="#d5d9d1"/></mesh>
    <mesh position={[side*24.96,4.05,-.82]} rotation={[0,Math.PI/2,0]}><circleGeometry args={[.7,32]}/><meshBasicMaterial color="#aabac0" transparent opacity={.1} depthWrite={false}/></mesh>
    {/* Vidrio frío y carpintería de nogal */}
    <mesh position={[0,3.0,0]}><boxGeometry args={[.055,3.55,3.35]}/><meshPhysicalMaterial color="#9fb6c2" roughness={.12} metalness={.06} transparent opacity={.12} transmission={.18}/></mesh>
    {[-1.72,1.72].map(p=><mesh key={p} position={[0,3,p]} castShadow><boxGeometry args={[.22,4.05,.18]}/><meshStandardMaterial color="#3b2418" roughness={.32}/></mesh>)}
    {[1.0,4.98].map(y=><mesh key={y} position={[0,y,0]} castShadow><boxGeometry args={[.24,.2,3.62]}/><meshStandardMaterial color="#4a2b1b" roughness={.34}/></mesh>)}
    <mesh position={[0,3,-.02]}><boxGeometry args={[.24,3.65,.13]}/><meshStandardMaterial color="#5a3822" roughness={.38}/></mesh>
    <mesh position={[0,3,0]}><boxGeometry args={[.25,.13,3.42]}/><meshStandardMaterial color="#5a3822" roughness={.38}/></mesh>
    <mesh position={[0,1.02,0]} castShadow><boxGeometry args={[.34,.16,3.7]}/><meshStandardMaterial color="#9b7545" roughness={.34} metalness={.25}/></mesh>
  </group>
}
function AtmosphericDust() {
  const points = useRef<THREE.Points>(null)
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const data = new Float32Array(240 * 3)
    for (let i=0;i<240;i++) {
      data[i*3] = Math.sin(i*127.1)*9.4
      data[i*3+1] = .45 + ((i*37)%490)/100
      data[i*3+2] = -18 + ((i*53)%280)/10
    }
    g.setAttribute('position', new THREE.BufferAttribute(data,3))
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_,delta) => {
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute
    const a = attr.array as Float32Array
    for (let i=0;i<240;i++) {
      a[i*3] += Math.sin(i*1.7 + a[i*3+1]) * delta * .018
      a[i*3+1] += delta * (.014 + (i%7)*.006)
      if (a[i*3+1] > 5.45) a[i*3+1] = .35
    }
    attr.needsUpdate = true
  })
  return <points ref={points} geometry={geometry} frustumCulled={false}>
    <pointsMaterial color="#e7d8b8" size={.024} transparent opacity={.3} depthWrite={false} sizeAttenuation/>
  </points>
}

function ReadingChair({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {/* Estructura de nogal y patas torneadas */}
    {[[-.57,.28,-.48],[.57,.28,-.48],[-.57,.28,.48],[.57,.28,.48]].map(([x,y,z],i)=><group key={i} position={[x,y,z]}>
      <mesh castShadow><cylinderGeometry args={[.075,.095,.56,12]}/><meshStandardMaterial color="#392216" roughness={.38}/></mesh>
      <mesh position={[0,.27,0]}><cylinderGeometry args={[.095,.07,.07,12]}/><meshStandardMaterial color="#a77c42" metalness={.72} roughness={.28}/></mesh>
      <mesh position={[0,-.24,0]}><sphereGeometry args={[.09,12,8]}/><meshStandardMaterial color="#392216" roughness={.42}/></mesh>
    </group>)}
    {/* Asiento acolchado */}
    <mesh position={[0,.62,0]} castShadow receiveShadow><boxGeometry args={[1.28,.24,1.18]}/><meshStandardMaterial map={surfaces.leather} bumpMap={surfaces.leather} bumpScale={.018} color="#9a5140" roughness={.78}/></mesh>
    <mesh position={[0,.76,-.02]}><boxGeometry args={[1.12,.035,1.02]}/><meshStandardMaterial color="#63352a" roughness={.86}/></mesh>
    {/* Respaldo alto y ligeramente reclinado */}
    <group position={[0,1.34,-.49]} rotation={[-.09,0,0]}>
      <mesh castShadow><boxGeometry args={[1.28,1.18,.22]}/><meshStandardMaterial color="#542a21" roughness={.82}/></mesh>
      <mesh position={[0,0,.12]}><boxGeometry args={[1.08,.98,.025]}/><meshStandardMaterial color="#542a21" roughness={.78}/></mesh>
      <mesh position={[0,.48,.14]}><boxGeometry args={[1.18,.07,.05]}/><meshStandardMaterial color="#392216" roughness={.42}/></mesh>
      {[-.48,.48].map(x=><mesh key={x} position={[x,0,.15]}><sphereGeometry args={[.045,10,8]}/><meshStandardMaterial color="#a77c42" metalness={.72} roughness={.3}/></mesh>)}
    </group>
    {/* Brazos de madera con tapizado */}
    {[-.69,.69].map(x=><group key={x} position={[x,.94,0]}>
      <mesh position={[0,-.08,0]} castShadow><boxGeometry args={[.16,.55,1.05]}/><meshStandardMaterial color="#392216" roughness={.42}/></mesh>
      <mesh position={[0,.2,.02]}><boxGeometry args={[.2,.13,1.1]}/><meshStandardMaterial color="#542a21" roughness={.82}/></mesh>
      <mesh position={[0,.27,.02]}><boxGeometry args={[.17,.025,1.02]}/><meshStandardMaterial color="#a77c42" metalness={.72} roughness={.3}/></mesh>
    </group>)}
    {/* Tachuelas discretas */}
    {Array.from({length:7},(_,i)=><mesh key={i} position={[-.48+i*.16,1.34,-.355]}><sphereGeometry args={[.018,8,6]}/><meshStandardMaterial color="#a77c42" metalness={.72} roughness={.3}/></mesh>)}
  </group>
}

function CarvedPanel({ position, rotation = [0,0,0] }: { position: [number,number,number]; rotation?: [number,number,number] }) {
  return <group position={position} rotation={rotation}>
    <mesh><boxGeometry args={[1.65,1.55,.08]}/><meshStandardMaterial color="#3a2116" roughness={.58}/></mesh>
    <mesh position={[0,0,.05]}><boxGeometry args={[1.48,1.38,.025]}/><meshStandardMaterial color="#24150f" roughness={.65}/></mesh>
    <mesh position={[0,0,.07]}><boxGeometry args={[1.32,1.22,.018]}/><meshStandardMaterial color="#51321f" roughness={.52}/></mesh>
    {[[-.72,0],[.72,0]].map(([x,y],i)=><mesh key={i} position={[x,y,.08]}><boxGeometry args={[.035,1.48,.035]}/><meshStandardMaterial color="#9b7545" metalness={.45} roughness={.35}/></mesh>)}
    {[[-0.0,-.68],[0,.68]].map(([x,y],i)=><mesh key={i} position={[x,y,.08]}><boxGeometry args={[1.48,.035,.035]}/><meshStandardMaterial color="#9b7545" metalness={.45} roughness={.35}/></mesh>)}
  </group>
}

function Fireplace({ position, rotation = 0 }: { position: [number,number,number]; rotation?: number }) {
  const flames = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  const ember = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const flicker = .82 + Math.sin(t*13)*.09 + Math.sin(t*23+1.7)*.06 + Math.sin(t*37)*.025
    if (flames.current) {
      flames.current.children.forEach((child,i) => {
        child.scale.y = flicker * (1 + Math.sin(t*(11+i*2)+i)*.12)
        child.rotation.z = Math.sin(t*(9+i)+i*1.8)*.055
      })
    }
    if (light.current) light.current.intensity = 7.5 + Math.sin(t*15)*1.05 + Math.sin(t*27)*.65
    if (ember.current) ember.current.material && ((ember.current.material as THREE.MeshStandardMaterial).emissiveIntensity = .8 + Math.sin(t*19)*.35)
  })
  return <group position={position} rotation={[0,rotation,0]}>
    {/* Zócalo de piedra y hogar */}
    <mesh position={[0,.18,.34]} castShadow receiveShadow><boxGeometry args={[4.05,.36,1.05]}/><meshStandardMaterial color="#51463a" roughness={.92}/></mesh>
    <mesh position={[0,1.62,0]} castShadow receiveShadow><boxGeometry args={[3.8,3.15,.42]}/><meshStandardMaterial color="#3a2418" roughness={.68}/></mesh>
    {/* Boca profunda */}
    <mesh position={[0,1.15,.225]}><boxGeometry args={[2.35,1.72,.08]}/><meshStandardMaterial color="#090807" roughness={1}/></mesh>
    <mesh position={[0,2.12,.32]} castShadow><boxGeometry args={[3.25,.24,.68]}/><meshStandardMaterial color="#5a3924" roughness={.42}/></mesh>
    <mesh position={[0,2.27,.34]} castShadow><boxGeometry args={[3.48,.12,.78]}/><meshStandardMaterial color="#8a6744" roughness={.48}/></mesh>
    {[-1.48,1.48].map(x=><group key={x} position={[x,1.15,.38]}>
      <mesh castShadow><boxGeometry args={[.24,1.95,.62]}/><meshStandardMaterial color="#6d4a2c" roughness={.58}/></mesh>
      <mesh position={[0,0,.34]}><boxGeometry args={[.07,1.7,.05]}/><meshStandardMaterial color="#b18a52" metalness={.48} roughness={.4}/></mesh>
    </group>)}
    <mesh position={[0,.48,.44]} castShadow><boxGeometry args={[2.95,.18,.7]}/><meshStandardMaterial color="#6b4a30" roughness={.58}/></mesh>
    {/* Refractario oscuro */}
    <mesh position={[0,1.12,.13]}><boxGeometry args={[2.52,1.82,.12]}/><meshStandardMaterial color="#17110d" roughness={.98}/></mesh>
    {[-.62,.0,.62].map((x,i)=><group key={i} position={[x,.58,.62]} rotation={[0,0,(i-1)*-.12]}>
      <mesh castShadow><cylinderGeometry args={[.105,.12,1.42,10]}/><meshStandardMaterial color="#38251a" roughness={.96}/></mesh>
      <mesh position={[0,.02,.11]} rotation={[0,0,.08]}><cylinderGeometry args={[.018,.018,1.18,8]}/><meshStandardMaterial color="#17110c" roughness={1}/></mesh>
    </group>)}
    <group ref={flames} position={[0,.66,.64]}>
      {[-.55,-.2,.18,.52].map((x,i)=><mesh key={i} position={[x,.42+(i%2)*.12,0]} rotation={[0,0,(i-1.5)*.12]} castShadow>
        <coneGeometry args={[.22-(i%2)*.035,1.05+(i%3)*.18,12]}/>
        <meshStandardMaterial color={i%2?"#ff8a24":"#ffb13b"} emissive={i%2?"#ff4b08":"#ff7a12"} emissiveIntensity={2.8} roughness={.3}/>
      </mesh>)}
      <mesh position={[0,.2,-.08]}><sphereGeometry args={[.34,14,10]}/><meshBasicMaterial color="#ff6a12" transparent opacity={.34}/></mesh>
    </group>
    <mesh ref={ember} position={[.2,.34,.78]}><sphereGeometry args={[.055,8,6]}/><meshStandardMaterial color="#ff6b16" emissive="#ff3d00" emissiveIntensity={1}/></mesh>
    <pointLight ref={light} position={[0,1.12,1.15]} color="#ff8a32" intensity={8} distance={9} decay={2}/>
    {/* Piedra lateral y detalles de talla */}
    {[-1.82,1.82].map(x=><mesh key={x} position={[x,1.62,.26]} castShadow><boxGeometry args={[.12,3.0,.58]}/><meshStandardMaterial color="#9a7954" roughness={.88}/></mesh>)}
  </group>
}

function ForestDoor({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const hinge = useRef<THREE.Group>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => { onOpenChange(open) }, [open, onOpenChange])
  useFrame((_, delta) => {
    if (hinge.current) hinge.current.rotation.y = THREE.MathUtils.damp(hinge.current.rotation.y, open ? Math.PI / 2 : 0, 5, delta)
  })
  return <group position={[11,0,3.4]}>
    {/* Marco de nogal y dintel */}
    <mesh position={[0,1.52,0]} castShadow receiveShadow><boxGeometry args={[.34,3.08,.22]}/><meshStandardMaterial color="#24150f" roughness={.62}/></mesh>
    {[-.08,2.88].map(z=><mesh key={z} position={[0,1.52,z]} castShadow><boxGeometry args={[.34,3.04,.22]}/><meshStandardMaterial color="#684329" roughness={.42}/></mesh>)}
    <mesh position={[0,3.04,1.4]} castShadow><boxGeometry args={[.42,.24,3.0]}/><meshStandardMaterial color="#9a7546" metalness={.25} roughness={.42}/></mesh>
    <mesh position={[-.015,1.52,1.4]}><boxGeometry args={[.08,2.82,2.76]}/><meshStandardMaterial color="#9b7545" metalness={.32} roughness={.42}/></mesh>
    <group ref={hinge}>
      <group position={[0,0,0]}>
        <mesh position={[0,1.46,1.38]} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); setOpen(v => !v) }}>
          <boxGeometry args={[.16,2.84,2.68]}/>
          <meshStandardMaterial color="#3a2116" roughness={.48}/>
        </mesh>
        {[.55,1.42,2.28].map(y=><group key={y}>
          <mesh position={[-.092,y,1.38]} onClick={(e)=>{e.stopPropagation();setOpen(v=>!v)}}><boxGeometry args={[.018,.065,2.35]}/><meshStandardMaterial color="#a17a49" metalness={.55} roughness={.34}/></mesh>
        </group>)}
        {[-.35,.35].map(z=><mesh key={z} position={[-.095,1.46,1.38+z]} onClick={(e)=>{e.stopPropagation();setOpen(v=>!v)}}><boxGeometry args={[.02,2.48,.055]}/><meshStandardMaterial color="#6e4a2c" roughness={.38}/></mesh>)}
        <mesh position={[-.14,1.35,2.42]} onClick={(e)=>{e.stopPropagation();setOpen(v=>!v)}}><sphereGeometry args={[.085,16,12]}/><meshStandardMaterial color="#c19a57" metalness={.9} roughness={.2}/></mesh>
        <mesh position={[-.15,1.35,2.32]}><cylinderGeometry args={[.035,.035,.12,12]}/><meshStandardMaterial color="#b18a52" metalness={.9} roughness={.2}/></mesh>
      </group>
    </group>
    <group position={[10.76,3.35,4.8]} rotation={[0,Math.PI/2,0]} onClick={(e)=>{e.stopPropagation();setOpen(v=>!v)}}>
      <Text fontSize={.19} color="#e5c58b" anchorX="center" anchorY="middle" outlineWidth={.012} outlineColor="#1b100a">{open ? 'REGRESAR A LA BIBLIOTECA' : 'SALIR AL BOSQUE'}</Text>
    </group>
    <pointLight position={[.3,2.2,1.4]} color="#c6a16a" intensity={open ? 1.8 : .65} distance={4}/>
  </group>
}

function FirstPersonMovement({ doorOpen }: { doorOpen: boolean }) {
  const { camera } = useThree()
  const keys = useRef<Record<string, boolean>>({})
  const direction = useRef(new THREE.Vector3())
  const right = useRef(new THREE.Vector3())
  const forward = useRef(new THREE.Vector3())
  const walkTime = useRef(0)
  const colliders = useMemo(() => [
    // Estanterías laterales: cajas ajustadas a la profundidad física del mueble.
    { minX:-10.42, maxX:-5.58, minZ:-14.58, maxZ:-13.22 },
    { minX:5.58, maxX:10.42, minZ:-14.58, maxZ:-13.22 },
    { minX:-10.42, maxX:-5.58, minZ:-7.58, maxZ:-6.22 },
    { minX:5.58, maxX:10.42, minZ:-7.58, maxZ:-6.22 },
    // Estantería del muro del fondo.
    { minX:-2.48, maxX:2.48, minZ:-18.28, maxZ:-16.52 },
    // Mesa central y sillones.
    { minX:-1.92, maxX:1.92, minZ:-4.08, maxZ:-1.96 },
    { minX:-3.88, maxX:-2.42, minZ:-4.92, maxZ:-3.38 },
    { minX:2.42, maxX:3.88, minZ:-4.92, maxZ:-3.38 },
    // Columnas interiores: dimensiones próximas a la geometría real.
    { minX:-5.28, maxX:-4.72, minZ:-2.32, maxZ:-1.68 },
    { minX:4.72, maxX:5.28, minZ:-2.32, maxZ:-1.68 },
    // Chimenea del muro izquierdo.
    { minX:-11.22, maxX:-10.02, minZ:2.62, maxZ:6.98 },
    // Jambas de la nueva puerta exterior.
    { minX:10.68, maxX:11.32, minZ:3.12, maxZ:3.72 },
    { minX:10.68, maxX:11.32, minZ:5.98, maxZ:6.58 }
  ], [])
  const blocked = (x:number,z:number) => {
    const radius = .27
    const inside = x <= 10.18
    if (x < -10.18 || x > 30 || z < (inside ? -17.18 : -3.5) || z > (inside ? 9.18 : 13.5)) return true
    // El umbral solo queda libre cuando la hoja está completamente abierta.
    if (x > 10.18 && (!doorOpen || z < 3.55 || z > 6.05)) return true
    return colliders.some(c => {
      const closestX = THREE.MathUtils.clamp(x,c.minX,c.maxX)
      const closestZ = THREE.MathUtils.clamp(z,c.minZ,c.maxZ)
      return (x-closestX)**2 + (z-closestZ)**2 < radius**2
    })
  }
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (['INPUT','TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return
      const key = event.key.toLowerCase()
      if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
        keys.current[key] = true
        event.preventDefault()
      }
    }
    const up = (event: KeyboardEvent) => { keys.current[event.key.toLowerCase()] = false }
    const clear = () => { keys.current = {} }
    window.addEventListener('keydown',down)
    window.addEventListener('keyup',up)
    window.addEventListener('blur',clear)
    document.addEventListener('pointerlockchange',clear)
    return () => {
      window.removeEventListener('keydown',down)
      window.removeEventListener('keyup',up)
      window.removeEventListener('blur',clear)
      document.removeEventListener('pointerlockchange',clear)
    }
  },[])
  useFrame((_,delta) => {
    if (!document.pointerLockElement || document.querySelector('.overlay')) return
    const k=keys.current
    const f=Number(!!(k.w||k.arrowup))-Number(!!(k.s||k.arrowdown))
    const side=Number(!!(k.d||k.arrowright))-Number(!!(k.a||k.arrowleft))
    if (!f&&!side) { camera.position.y=THREE.MathUtils.lerp(camera.position.y,1.78,.12); return }
    camera.getWorldDirection(direction.current)
    direction.current.y=0
    direction.current.normalize()
    right.current.crossVectors(direction.current,camera.up).normalize()
    forward.current.copy(direction.current).multiplyScalar(f)
    right.current.multiplyScalar(side)
    forward.current.add(right.current).normalize().multiplyScalar(Math.min(delta,.04)*3.35)
    const nx=camera.position.x+forward.current.x
    const nz=camera.position.z+forward.current.z
    // Separar ejes permite deslizar junto a muebles y paredes sin atravesarlos.
    if (!blocked(nx,camera.position.z)) camera.position.x=nx
    if (!blocked(camera.position.x,nz)) camera.position.z=nz
    walkTime.current+=delta*9
    camera.position.y=THREE.MathUtils.lerp(camera.position.y,1.78+Math.sin(walkTime.current)*.025,.18)
  })
  return null
}

function Room({ books, onSelect, onScroll, onDoorChange }: { books: Book[]; onSelect: (b: Book) => void; onScroll: () => void; onDoorChange: (open: boolean) => void }) {
  const phaseBooks = phases.map((p, i) => books.filter(b => b.phase === p))
  const surfaces = useMemo(() => ({ walnut: makeProceduralTexture('walnut'), parquet: makeProceduralTexture('parquet'), stone: makeProceduralTexture('stone'), leather: makeProceduralTexture('leather') }), [])
  useEffect(() => () => Object.values(surfaces).forEach(texture => texture.dispose()), [surfaces])
  surfaces.walnut.repeat.set(2.2,1.4); surfaces.parquet.repeat.set(1.15,1.15); surfaces.stone.repeat.set(2.4,1.8); surfaces.leather.repeat.set(1.2,1.2)
  return <>
    <color attach="background" args={['#100b08']} />
    <fog attach="fog" args={['#100b08', 13, 34]} />
    <ambientLight intensity={.14} />
    <hemisphereLight args={["#9aaec0", "#160d09", .3]} />
    <directionalLight position={[-5,9,6]} intensity={2.25} color="#f2d9ae" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-near={.1} shadow-camera-far={38} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.00004} shadow-normalBias={0.012} shadow-radius={1} />
    <pointLight position={[0, 6, 1]} intensity={34} distance={22} color="#ffcf8a" />
    <pointLight position={[-8, 4, -5]} intensity={17} distance={16} color="#d69b55" />
    <pointLight position={[8, 4, -5]} intensity={17} distance={16} color="#d69b55" />
    <mesh position={[0, -.18, -4]} receiveShadow castShadow><boxGeometry args={[22, .35, 28]} /><meshStandardMaterial map={surfaces.walnut} bumpMap={surfaces.walnut} bumpScale={.045} color="#765238" roughness={.48} /></mesh>
    {Array.from({length:11},(_,row)=>Array.from({length:11},(_,col)=><mesh key={row+'-'+col} position={[-10+col*2,-.002,-17+row*2.6]} receiveShadow>
      <boxGeometry args={[1.96,.018,2.56]}/><meshStandardMaterial map={surfaces.parquet} bumpMap={surfaces.parquet} bumpScale={.035} color="#a17a52" roughness={.42} metalness={.015}/>
    </mesh>))}
    {[-9,-6,-3,0,3,6,9].map(x=><mesh key={x} position={[x,.012,-4]}><boxGeometry args={[.025,.012,27.5]}/><meshStandardMaterial color="#9a7546" metalness={.42} roughness={.3}/></mesh>)}
    <mesh position={[0, 5.7, -4]} castShadow receiveShadow><boxGeometry args={[22, .3, 28]} /><meshStandardMaterial color="#21150f" roughness={.82} /></mesh>
    {[-16,-12,-8,-4,0,4,8].map(z=><group key={z} position={[0,5.42,z]}>
      <mesh><boxGeometry args={[21.4,.34,.34]}/><meshStandardMaterial color="#5b3924" roughness={.42}/></mesh>
      <mesh position={[0,-.19,0]}><boxGeometry args={[21.1,.035,.38]}/><meshStandardMaterial color="#a17a49" metalness={.3} roughness={.38}/></mesh>
    </group>)}
    {[-8,-4,0,4,8].map(x=><mesh key={x} position={[x,5.42,-4]}><boxGeometry args={[.28,.34,27.2]}/><meshStandardMaterial color="#51321f" roughness={.46}/></mesh>)}
    {([-1,1] as const).map(side => <group key={side}>
      {side === 1 ? <>
        <mesh position={[side*11,2.8,-.5]}><boxGeometry args={[.35,5.8,7.8]}/><meshStandardMaterial color="#321d13" roughness={.62}/></mesh>
        <mesh position={[side*11,2.8,8.1]}><boxGeometry args={[.35,5.8,3.8]}/><meshStandardMaterial color="#321d13" roughness={.62}/></mesh>
      </> : [-15.8,-9,2.8].map((z,i)=><mesh key={z} position={[side*11,2.8,z]}><boxGeometry args={[.35,5.8,[4.4,2.8,14.4][i]]}/><meshStandardMaterial color="#321d13" roughness={.62}/></mesh>)}
      {[-12,-6].map(z=><group key={z}>
        <mesh position={[side*11,3.0,z-1.78]}><boxGeometry args={[.35,3.55,.16]}/><meshStandardMaterial color="#321d13" roughness={.6}/></mesh>
        <mesh position={[side*11,3.0,z+1.78]}><boxGeometry args={[.35,3.55,.16]}/><meshStandardMaterial color="#321d13" roughness={.6}/></mesh>
        <mesh position={[side*11,5.25,z]}><boxGeometry args={[.35,1.1,3.4]}/><meshStandardMaterial color="#321d13" roughness={.6}/></mesh>
        <mesh position={[side*11,.72,z]}><boxGeometry args={[.35,.86,3.4]}/><meshStandardMaterial color="#321d13" roughness={.6}/></mesh>
        <ForestWindow side={side} z={z}/>
      </group>)}
    </group>)}
    <mesh position={[0, 2.8, -18]} receiveShadow><boxGeometry args={[22, 5.8, .35]} /><meshStandardMaterial map={surfaces.walnut} bumpMap={surfaces.walnut} bumpScale={.025} color="#6a432c" roughness={.58} /></mesh>
    {[-8.8,-6.9,6.9,8.8].map(x=><CarvedPanel key={x} position={[x,2.75,-17.78]}/>)}
    {[-7.2,7.2].map(x=><WallSconce key={x} position={[x,3.7,-17.55]}/>)}
    {[-8.5,-4.3,0,4.3,8.5].map(x=><group key={x} position={[x,0,-17.68]}>
      <mesh position={[0,2.8,0]}><boxGeometry args={[.18,5.4,.18]}/><meshStandardMaterial color="#8b663c" metalness={.35} roughness={.38}/></mesh>
      <mesh position={[0,5.48,0]}><boxGeometry args={[.38,.16,.38]}/><meshStandardMaterial color="#b18a52" metalness={.65} roughness={.28}/></mesh>
    </group>)}
    {[-8, 8].map(x => <Shelf key={x} x={x} z={-7} books={phaseBooks[x < 0 ? 0 : 1]} onSelect={onSelect} surfaces={surfaces} />)}
    {[-8, 8].map(x => <Shelf key={x} x={x} z={-14} books={phaseBooks[x < 0 ? 2 : 3]} onSelect={onSelect} surfaces={surfaces} />)}
    <Shelf x={0} z={-17.4} books={[...phaseBooks[4], ...phaseBooks[5]]} onSelect={onSelect} surfaces={surfaces} />
    {[-10.72,10.72].flatMap(x=>[-5,-11,-17].map(z=><WallSconce key={x+'-'+z} position={[x*.995,3.4,z]} rotation={[0,x<0?Math.PI/2:-Math.PI/2,0]}/>))}
    {[-10.65, 10.65].map(x => <group key={x} position={[x,0,0]}>
      {[ -3, -9, -15 ].map(z => <group key={z} position={[0,0,z]}>
        <mesh position={[0,2.8,0]} castShadow receiveShadow><boxGeometry args={[.42,5.6,.55]}/><meshStandardMaterial map={surfaces.walnut} bumpMap={surfaces.walnut} bumpScale={.025} color="#946744" roughness={.42}/></mesh>
        <mesh position={[0,5.55,0]}><boxGeometry args={[.72,.18,.82]}/><meshStandardMaterial color="#9a7546" metalness={.25} roughness={.4}/></mesh>
        <mesh position={[0,.12,0]}><boxGeometry args={[.72,.24,.82]}/><meshStandardMaterial color="#9a7546" metalness={.25} roughness={.4}/></mesh>

      </group>)}
    </group>)}
    <Fireplace position={[-10.62,0,4.8]} rotation={Math.PI/2} />
    <ForestDoor onOpenChange={onDoorChange}/>
    {/* Sendero exterior: bosque visible y transitable al cruzar el umbral. */}
    <group position={[11,0,4.8]}>
      {[2.8,6.5,12,20].map((distance,i)=><ForestLayer key={distance} side={1} distance={distance} centerZ={0} seed={20+i}/>)}
      <mesh position={[18,-.2,0]} rotation={[-Math.PI/2,0,0]} receiveShadow>
        <planeGeometry args={[38,25]}/>
        <meshStandardMaterial color="#17231a" roughness={1}/>
      </mesh>
      <mesh position={[3.2,.015,0]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[5.5,2.8]}/>
        <meshStandardMaterial color="#514331" roughness={1}/>
      </mesh>
    </group>
    <mesh position={[0,.025,-7.4]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[3.2,64]}/><meshStandardMaterial color="#392018" roughness={.96}/></mesh>
    <mesh position={[0,.03,-7.4]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[2.88,3.02,96]}/><meshStandardMaterial color="#a17a49" metalness={.3} roughness={.55}/></mesh>
    <mesh position={[0,.034,-7.4]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[2.48,2.52,96]}/><meshStandardMaterial color="#a17a49" metalness={.3} roughness={.55}/></mesh>
    <Chandelier position={[0,5.05,-7.4]}/>
    <Chandelier position={[0,5.05,-14.4]}/>
    <Chandelier position={[0,5.05,-1.2]}/>
    <mesh position={[0,.032,-7.4]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[2.7,2.82,64]}/><meshStandardMaterial color="#b18a52" metalness={.45} roughness={.5}/></mesh>
    {[-5,5].map(x => <group key={x} position={[x,0,-2]}>
      <mesh position={[0,2.4,0]}><boxGeometry args={[.22,4.8,.28]}/><meshStandardMaterial color="#6a4328" roughness={.4}/></mesh>
      <mesh position={[0,4.85,0]}><boxGeometry args={[.65,.22,.7]}/><meshStandardMaterial color="#a17c4c" metalness={.35}/></mesh>
      <mesh position={[0,.12,0]}><boxGeometry args={[.65,.24,.7]}/><meshStandardMaterial color="#a17c4c" metalness={.35}/></mesh>
    </group>)}
    <ReadingChair position={[-3.15,0,-4.15]} rotation={Math.PI/2} />
    <ReadingChair position={[3.15,0,-4.15]} rotation={-Math.PI/2} />
    <group position={[0, 0, -1]}>
      <mesh position={[0,.78,-3]} castShadow receiveShadow><boxGeometry args={[3.65,.2,1.95]}/><meshStandardMaterial color="#633b24" roughness={.27} metalness={.04}/></mesh>
      <mesh position={[0,.665,-3]}><boxGeometry args={[3.35,.09,1.65]}/><meshStandardMaterial color="#3c2418" roughness={.45}/></mesh>
      {[[-1.58,.35,-3.78],[1.58,.35,-3.78],[-1.58,.35,-2.22],[1.58,.35,-2.22]].map(([x,y,z],i)=><group key={i} position={[x,y,z]}>
        <mesh castShadow><boxGeometry args={[.2,.7,.2]}/><meshStandardMaterial color="#432718" roughness={.4}/></mesh>
        <mesh position={[0,.34,0]}><boxGeometry args={[.3,.08,.3]}/><meshStandardMaterial color="#a17a49" metalness={.3}/></mesh>
      </group>)}
      <mesh position={[0,.91,-3]} rotation={[0,.12,0]}><boxGeometry args={[.78,.08,.58]}/><meshStandardMaterial color="#6c2520" roughness={.7}/></mesh>
      <mesh position={[.08,.99,-3]} rotation={[0,.12,0]}><boxGeometry args={[.74,.018,.54]}/><meshStandardMaterial color="#d7bd87" roughness={.9}/></mesh>
      <mesh position={[-.85,.91,-3.05]}><cylinderGeometry args={[.055,.075,.28,12]}/><meshStandardMaterial color="#b18a52" metalness={.82} roughness={.22}/></mesh>
      <mesh position={[-.85,1.12,-3.05]}><cylinderGeometry args={[.065,.04,.18,12]}/><meshStandardMaterial color="#e4c995" emissive="#a86a2b" emissiveIntensity={.7}/></mesh>
      <pointLight position={[-.85,1.2,-3.05]} intensity={2.5} distance={3} color="#ffc879"/>
    </group>
    <Float speed={.7} floatIntensity={.08}><group position={[0, 1.35, -3]} onClick={onScroll}>
      <mesh><boxGeometry args={[1.2,.035,.72]} /><meshStandardMaterial color="#b99a61" roughness={.9} /></mesh>
      <Text position={[0,.035,0]} fontSize={.13} color="#352016" anchorX="center">BIBLIOTECA</Text>
    </group></Float>
    <AtmosphericDust />
    <Environment preset="night" background={false} />
    <PointerLockControls />
  </>
}

function App() {
  const [books, setBooks] = useState<Book[]>(() => {
    try { const saved = localStorage.getItem('moreno-books'); return saved ? JSON.parse(saved) as Book[] : initialBooks } catch { return initialBooks }
  })
  const [selected, setSelected] = useState<Book | null>(null)
  const [showScroll, setShowScroll] = useState(true)
  const [help, setHelp] = useState(false)
  const [mobileMode, setMobileMode] = useState(false)
  const [doorOpen, setDoorOpen] = useState(false)
  useEffect(() => { localStorage.setItem('moreno-books', JSON.stringify(books)) }, [books])
  useEffect(() => { setMobileMode(window.matchMedia('(pointer: coarse)').matches) }, [])
  const stats = useMemo(() => ({
    total: books.length,
    finished: books.filter(b => b.status === 'finished').length,
    reading: books.filter(b => b.status === 'reading').length,
    pending: books.filter(b => b.status === 'pending').length,
    progress: Math.round(books.reduce((sum,b) => sum + (b.pages > 0 ? Math.min(100, b.page / b.pages * 100) : b.status === 'finished' ? 100 : 0), 0) / books.length)
  }), [books])
  const updateBook = (updated: Book) => { setBooks(old => old.map(b => b.id === updated.id ? updated : b)); setSelected(updated) }
  const updateStatus = (status: ReadingStatus) => { if (!selected) return; updateBook({ ...selected, status, page: status === 'finished' && selected.pages ? selected.pages : selected.page }) }
  const progress = (b: Book) => b.pages ? Math.round(Math.min(100, b.page / b.pages * 100)) : b.status === 'finished' ? 100 : 0
  return <main className="app-shell">
    <Canvas camera={{ position: [0, 1.78, 7], fov: 62 }} shadows dpr={[1, 1.15]} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}>
      <Room books={books} onSelect={setSelected} onScroll={() => setShowScroll(true)} onDoorChange={setDoorOpen} />
      <FirstPersonMovement doorOpen={doorOpen} />
    </Canvas>
    <header className="topbar">
      <div className="brand-mark">M</div><div><div className="brand-title">Biblioteca Moreno</div><div className="brand-subtitle">SAPIENTIA · DISCIPLINA · VIRTUS</div></div>
      <div className="topbar-right"><span className="live-dot"/> COLECCIÓN PRIVADA <button className="icon-button" onClick={() => setHelp(!help)} aria-label="Ayuda"><Compass size={17}/></button></div>
    </header>
    <div className="side-hint"><span>W A S D</span> MOVERSE <i/> <span>MOUSE</span> MIRAR <i/> <span>CLIC</span> SELECCIONAR</div>
    <button className="scroll-tab" onClick={() => setShowScroll(true)}><ScrollText size={16}/> PERGAMINO</button>
    <button className="explore-tab" onClick={() => { document.querySelector('canvas')?.requestPointerLock?.() }}><Maximize2 size={15}/> ENTRAR A EXPLORAR</button>
    {showScroll && <div className="overlay parchment-overlay">
      <section className="parchment">
        <button className="close-button" onClick={() => setShowScroll(false)} aria-label="Cerrar"><X size={19}/></button>
        <div className="parchment-kicker">ARCHIVUM · COLECCIÓN PERSONAL</div>
        <h1>Biblioteca <em>Moreno</em></h1>
        <p className="parchment-intro">Un espacio dedicado al cultivo del carácter, la razón y la sabiduría.</p>
        <div className="stats-grid">
          <div><strong>{stats.total}</strong><span>VOLÚMENES</span></div><div><strong>{stats.finished}</strong><span>CONCLUIDOS</span></div><div><strong>{stats.reading}</strong><span>EN LECTURA</span></div><div><strong>{stats.progress}%</strong><span>AVANCE GLOBAL</span></div>
        </div>
        <div className="annual-line"><span>OBJETIVO ANUAL</span><strong>{stats.finished} / 6 LIBROS</strong><div className="annual-track"><i style={{width: Math.min(100, stats.finished / 6 * 100) + '%'}}/></div></div>
        <div className="phase-list">{phases.map((phase, i) => <div className="phase-row" key={phase}><div className="phase-heading"><span>0{i+1}</span><b>{phase}</b><small>{books.filter(b=>b.phase===phase).filter(b=>b.status==='finished').length}/{books.filter(b=>b.phase===phase).length}</small></div><div className="phase-books">{books.filter(b=>b.phase===phase).map(b=><button key={b.id} className="book-line" onClick={()=>{setSelected(b);setShowScroll(false)}}><span className={'status-dot '+b.status}/><span>{b.title}</span><small>{b.status==='finished'?'Finalizado':b.status==='reading'?'En lectura':'Pendiente'}</small><ChevronDown size={13}/></button>)}</div></div>)}</div>
        <div className="parchment-footer">EX LIBRIS · MORENO · MMXXVI</div>
      </section>
    </div>}
    {selected && <div className="overlay detail-overlay"><section className="book-detail">
      <button className="close-button" onClick={()=>setSelected(null)} aria-label="Cerrar"><X size={19}/></button>
      <div className="detail-kicker">VOLUMEN Nº {String(selected.id).padStart(3,'0')} · {selected.phase.toUpperCase()}</div>
      <div className="detail-cover"><BookOpen size={35}/><span>EX LIBRIS<br/>MORENO</span></div>
      <h2>{selected.title}</h2><p className="detail-author">{selected.author}</p>
      <div className="progress-label"><span>AVANCE DE LECTURA</span><strong>{progress(selected)}%</strong></div><div className="progress-track"><i style={{width: progress(selected)+'%'}}/></div>
      <div className="form-grid"><label>PÁGINA ACTUAL<input type="number" min="0" value={selected.page} onChange={e=>updateBook({...selected,page:Math.max(0,Number(e.target.value))})}/></label><label>TOTAL DE PÁGINAS<input type="number" min="0" value={selected.pages || ''} placeholder="Por definir" onChange={e=>updateBook({...selected,pages:Math.max(0,Number(e.target.value))})}/></label></div>
      <label className="notes-label">NOTAS Y REFLEXIONES<textarea value={selected.notes || ''} onChange={e=>updateBook({...selected,notes:e.target.value})} placeholder="Ideas, citas y aprendizajes que desea conservar..."/></label>
      <div className="status-actions"><button onClick={()=>updateStatus('pending')} className={selected.status==='pending'?'active':''}>Pendiente</button><button onClick={()=>updateStatus('reading')} className={selected.status==='reading'?'active':''}>En lectura</button><button onClick={()=>updateStatus('finished')} className={selected.status==='finished'?'active':''}><Check size={14}/> Finalizado</button></div>
      <button className="save-button" onClick={()=>setSelected(null)}>GUARDAR REGISTRO</button>
    </section></div>}
    {help && <div className="help-card"><button onClick={()=>setHelp(false)}><X size={15}/></button><b>Cómo explorar</b><p>Pulse «Entrar a explorar» y haga clic en el escenario para activar el movimiento.</p><p><kbd>W A S D</kbd> desplazarse · <kbd>ESC</kbd> liberar cursor · Clic en un libro para abrir su ficha.</p><p>En el pergamino puede consultar y seleccionar cualquier volumen.</p></div>}
    {mobileMode && <div className="mobile-note">Para una experiencia completa, abra la biblioteca en un computador. En móvil puede consultar el pergamino y editar sus libros.</div>}
    <div className="bottom-caption">ALA PRINCIPAL <span>·</span> SALÓN DE LECTURA</div>
  </main>
}
export default App