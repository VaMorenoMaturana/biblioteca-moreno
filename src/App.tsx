import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, PointerLockControls, Text, Float } from '@react-three/drei'
import * as THREE from 'three'
import { BookOpen, Check, ChevronDown, Compass, DoorOpen, Maximize2, ScrollText, X } from 'lucide-react'
import { initialBooks, phases, type Book, type ReadingStatus } from './data/books'

const wood = '#4b2918'
const gold = '#b99a61'

function Shelf({ x, z, books, onSelect }: { x: number; z: number; books: Book[]; onSelect: (b: Book) => void }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 2.1, 0]}><boxGeometry args={[4.7, 4.2, .42]} /><meshStandardMaterial color="#24140f" roughness={.72} /></mesh>
    {[.35, 1.45, 2.55, 3.65].map(y => <mesh key={y} position={[0, y, .28]}><boxGeometry args={[4.8, .13, .85]} /><meshStandardMaterial color={wood} roughness={.42} /></mesh>)}
    {books.slice(0, 12).map((book, i) => {
      const row = Math.floor(i / 4), col = i % 4
      const h = .58 + ((book.id * 17) % 34) / 100
      const colors = ['#6b2520', '#263b32', '#8b6a3e', '#26364a', '#593b2d', '#8b7a59']
      return <group key={book.id} position={[-1.72 + col * 1.13, .43 + row * 1.1, .36]}>
        <mesh position={[0, h / 2, 0]} onClick={(e) => { e.stopPropagation(); onSelect(book) }}>
          <boxGeometry args={[.78, h, .38]} />
          <meshStandardMaterial color={book.status === 'finished' ? '#6c5938' : colors[book.id % colors.length]} roughness={.55} />
        </mesh>
        <mesh position={[0, h / 2, .197]}><boxGeometry args={[.68, .025, .008]} /><meshStandardMaterial color={gold} metalness={.55} /></mesh>
        <Text position={[0, h / 2, .205]} rotation={[0, 0, Math.PI / 2]} fontSize={.075} maxWidth={h - .08} color="#ead8b3" anchorX="center" anchorY="middle">{book.title}</Text>
      </group>
    })}
  </group>
}

function Room({ books, onSelect, onScroll }: { books: Book[]; onSelect: (b: Book) => void; onScroll: () => void }) {
  const phaseBooks = phases.map((p, i) => books.filter(b => b.phase === p))
  return <>
    <color attach="background" args={['#100b08']} />
    <fog attach="fog" args={['#100b08', 13, 34]} />
    <ambientLight intensity={.55} />
    <pointLight position={[0, 6, 1]} intensity={90} distance={22} color="#ffcf8a" />
    <pointLight position={[-8, 4, -5]} intensity={48} distance={16} color="#d69b55" />
    <pointLight position={[8, 4, -5]} intensity={48} distance={16} color="#d69b55" />
    <mesh position={[0, -.18, -4]}><boxGeometry args={[22, .35, 28]} /><meshStandardMaterial color="#241710" roughness={.3} /></mesh>
    <mesh position={[0, 5.7, -4]}><boxGeometry args={[22, .3, 28]} /><meshStandardMaterial color="#241710" roughness={.8} /></mesh>
    {[-11, 11].map(x => <mesh key={x} position={[x, 2.8, -4]}><boxGeometry args={[.35, 5.8, 28]} /><meshStandardMaterial color="#321d13" roughness={.6} /></mesh>)}
    <mesh position={[0, 2.8, -18]}><boxGeometry args={[22, 5.8, .35]} /><meshStandardMaterial color="#321d13" /></mesh>
    {[-8, 8].map(x => <Shelf key={x} x={x} z={-7} books={phaseBooks[x < 0 ? 0 : 1]} onSelect={onSelect} />)}
    {[-8, 8].map(x => <Shelf key={x} x={x} z={-14} books={phaseBooks[x < 0 ? 2 : 3]} onSelect={onSelect} />)}
    <Shelf x={0} z={-17.4} books={[...phaseBooks[4], ...phaseBooks[5]]} onSelect={onSelect} />
    <group position={[0, 0, -1]}>
      <mesh position={[0, .75, -3]}><boxGeometry args={[3.5, .18, 1.8]} /><meshStandardMaterial color="#5a321c" roughness={.3} /></mesh>
      {[[-1.55,.36,-3.7],[1.55,.36,-3.7],[-1.55,.36,-2.3],[1.55,.36,-2.3]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]}><boxGeometry args={[.18,.72,.18]} /><meshStandardMaterial color="#321b12" /></mesh>)}
    </group>
    <Float speed={.7} floatIntensity={.08}><group position={[0, 1.35, -3]} onClick={onScroll}>
      <mesh><boxGeometry args={[1.2,.035,.72]} /><meshStandardMaterial color="#b99a61" roughness={.9} /></mesh>
      <Text position={[0,.035,0]} fontSize={.13} color="#352016" anchorX="center">BIBLIOTECA</Text>
    </group></Float>
    <Environment preset="apartment" />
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
    <Canvas camera={{ position: [0, 1.65, 7], fov: 67 }} shadows dpr={[1, 1.7]}>
      <Room books={books} onSelect={setSelected} onScroll={() => setShowScroll(true)} />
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