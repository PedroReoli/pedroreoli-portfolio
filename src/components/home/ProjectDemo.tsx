import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Check, Layers, Download, FileText, MousePointer2, Play, Search, ZoomIn, ZoomOut } from 'lucide-react'
import demos from '@content/demos.json'
import { useLanguage } from '@/context/LanguageContext'
import { projectsContent } from '@/data/content'

function PortalGallery() {
  const { language } = useLanguage()
  const copy = demos[language]
  const [current, select] = useState(0)
  const [mode, setMode] = useState<'overview' | 'zoom' | 'layers'>('overview')
  const zoom = mode === 'zoom'
  const layers = mode === 'layers'
  const viewport = useRef<HTMLDivElement>(null)
  const zoomButton = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (zoom) viewport.current?.focus({ preventScroll: true })
  }, [zoom])
  const images = projectsContent.corporateProjectImages
  const image = images[current]
  return (
    <div className="demo demo--portal">
      <div className="demo__panel" data-mode={mode}>
        <div key={current} className="portal-viewport" ref={viewport}
          tabIndex={zoom ? 0 : undefined} role={zoom ? 'region' : undefined}
          aria-label={zoom ? copy.pan : undefined}
          onKeyDown={event => {
            if (zoom && event.key === 'Escape') {
              setMode('overview')
              zoomButton.current?.focus({ preventScroll: true })
            }
          }}>
          <div className="portal-screen">
            <img src={image.src} srcSet={image.srcSet} sizes={zoom ? '1200px' : '(max-width: 900px) 92vw, 54vw'}
              alt={image.alt[language]} loading="lazy" decoding="async" className={zoom ? 'is-zoomed' : ''} />
            {current === 0 && ['navigation', 'admin', 'sales'].map(part => (
              <img key={part} className={`portal-layer portal-layer--${part}`} alt="" aria-hidden="true"
                src={image.src} srcSet={image.srcSet} sizes="(max-width: 900px) 92vw, 54vw" loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </div>
      <p className="portal-caption" aria-live="polite">{zoom ? copy.pan : image.alt[language]}</p>
      <div className="demo__controls" role="group" aria-label={copy.gallery}>
        {images.map((item, index) => (
          <button key={item.src} aria-label={item.alt[language]} aria-pressed={current === index}
            onClick={() => { select(index); setMode('overview') }}>0{index + 1}</button>
        ))}
        <button ref={zoomButton} onClick={() => setMode(zoom ? 'overview' : 'zoom')} aria-label={zoom ? copy.reset : copy.zoom}>
          {zoom ? <ZoomOut size={18}/> : <ZoomIn size={18}/>}
        </button>
        <button aria-pressed={layers} onClick={() => {
          select(0)
          setMode(layers ? 'overview' : 'layers')
        }}>
          <Layers size={16}/>{copy.layers}
        </button>
      </div>
    </div>
  )
}

function AgentDemo() {
  const { language } = useLanguage()
  const copy = demos[language]
  const [task, choose] = useState(0)
  const [step, setStep] = useState(-1)
  const running = step >= 0 && step < 2
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setStep(step + 1), 950)
    return () => clearTimeout(timer)
  }, [running, step])

  return (
    <div className="demo demo--agent">
      <div className="demo__head"><span>{copy.simulation} / MCP</span><span>0{Math.max(0, step + 1)} / 03</span></div>
      <div className="demo__panel">
        <div className="demo__window" data-step={step}>
          <div className="demo__bar"><i/><i/><i/></div>
          <div className="demo__field"><Search size={16}/>{step >= 1 ? '#2048' : copy.fields[task]}</div>
          <div className="demo__result">{step === 2 ? <><Check size={17}/>{copy.results[task]}</> : copy.actions[task]}</div>
          {step >= 0 && <MousePointer2 className="demo__pointer" aria-hidden="true" />}
        </div>
        <p aria-live="polite">{step < 0 ? copy.tasks[task] : copy.steps[step]}</p>
      </div>
      <div className="demo__controls">
        {copy.tasks.map((name, index) => (
          <button key={name} aria-pressed={task === index} onClick={() => { choose(index); setStep(-1) }}>{name}</button>
        ))}
        <button disabled={running} onClick={() => setStep(0)}><Play size={14}/>{running ? copy.running : copy.run}</button>
      </div>
    </div>
  )
}

function AccessibilityDemo() {
  const { language } = useLanguage()
  const copy = demos[language]
  const [selected, select] = useState(0)
  const surface = useRef<HTMLDivElement>(null)
  const [center, setCenter] = useState({ x: 0, y: 0 })
  useLayoutEffect(() => {
    const panel = surface.current
    const target = panel?.querySelector<HTMLButtonElement>('button[aria-pressed=true]')
    if (!panel || !target || !window.ResizeObserver) return
    const observer = new ResizeObserver(() => {
      setCenter({
        x: Math.round(target.offsetLeft + target.offsetWidth / 2),
        y: Math.round(target.offsetTop + target.offsetHeight / 2),
      })
    })
    observer.observe(panel)
    observer.observe(target)
    return () => observer.disconnect()
  }, [selected, language])
  const roles = ['searchbox', 'link', 'button']
  return (
    <div className="demo demo--argos">
      <div className="demo__head"><span>{copy.simulation} / AXTree</span><span>{copy.inspect}</span></div>
      <div className="demo__panel">
        <div className="demo__window" ref={surface}>
          <div className="demo__bar"><i/><i/><i/></div>
          {[Search, FileText, Download].map((Icon, index) => (
            <button key={roles[index]} aria-pressed={selected === index} onClick={() => select(index)}>
              <Icon size={16}/>{copy.targets[index]}
            </button>
          ))}
        </div>
      </div>
      <div className="demo__output" aria-live="polite">
        <span>{copy.next}</span>
        <span className="demo__coordinates">X {center.x} · Y {center.y} px</span>
        <code>{selected === 0 ? 'focus' : 'click'}({roles[selected]}, "{copy.targets[selected]}")</code>
      </div>
    </div>
  )
}

export function ProjectDemo({ id }: { id: string }) {
  switch (id) {
    case 'autocom3': return <PortalGallery />
    case 'achilles': return <AgentDemo />
    case 'argos': return <AccessibilityDemo />
    default: return null
  }
}
