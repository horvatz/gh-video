'use client'
import { useRef, useState, useLayoutEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Film,
  LayoutGrid,
  List,
  MapPin,
  Play,
  Search,
  X,
} from 'lucide-react'
import type { highlights, Place } from '@/lib/catalog'
import { useConsent, Withdraw, YouTubeFrame } from './consent'
import { normalize, countLabel, duration } from '@/lib/text'

export function Hero({
  slides,
  total,
  count,
}: {
  slides: typeof highlights
  total: number
  count: number
}) {
  const [index, setIndex] = useState(0)
  const { playing, request, stop } = useConsent()
  const dialog = useRef<HTMLDialogElement>(null)
  const current = slides[index]
  const active = playing === current.id
  useLayoutEffect(() => {
    if (!active) return
    const cinema = dialog.current!
    cinema.showModal()
    return () => cinema.close()
  }, [active])
  const change = (delta: number) => setIndex((index + slides.length + delta) % slides.length)
  return (
    <section className="hero" aria-label="Izbrani filmi">
      <picture key={current.slug} className={'backdrop ' + current.slug}>
        <source
          media="(max-width: 700px)"
          srcSet={'/places/' + current.slug + '.webp 1x, /places/' + current.slug + '-wide.webp 2x'}
        />
        <Image
          src={'/places/' + current.slug + '-wide.webp'}
          alt=""
          fill
          fetchPriority="high"
          loading="eager"
        />
      </picture>
      <div className="wrap stage">
        <div className="intro">
          <p className="tag">Geza Horvat Video</p>
          <h1>
            Svet skozi
            <br />
            <em>moje oči</em>
          </h1>
          <p className="sub">
            {total} popotniških filmov s {count} destinacij po svetu.
          </p>
          <div className="actions">
            <button
              className="button primary"
              title="Predvajaj na YouTubu"
              aria-haspopup="dialog"
              onClick={() => {
                request({
                  id: current.id,
                  title: current.location + ', ' + current.country,
                  photo: '/places/' + current.slug + '.webp',
                })
              }}
            >
              <Play size={17} fill="currentColor" /> Predvajaj film
            </button>
            <a href="#destinacije">
              Vse destinacije <ArrowDown size={17} />
            </a>
          </div>
        </div>
        <div className="herobottom">
          <div className="controls">
            <button className="circle" aria-label="Prejšnji film" onClick={() => change(-1)}>
              <ArrowLeft size={20} />
            </button>
            <button className="circle" aria-label="Naslednji film" onClick={() => change(1)}>
              <ArrowRight size={20} />
            </button>
            <span>0{index + 1}</span>
            <div className="progress">
              <div style={{ width: ((index + 1) * 100) / slides.length + '%' }} />
            </div>
            <span>0{slides.length}</span>
          </div>
          <Link aria-live="polite" className="location" href={'/video/' + current.id + '/'}>
            <MapPin size={17} />
            {current.location}, {current.country}
          </Link>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="cinema"
        aria-label={current.location}
        onCancel={stop}
        onClick={(e) => {
          if (e.target === dialog.current) stop()
        }}
      >
        <div>
          <strong>
            {current.location}, {current.country} · {duration(current.duration)}
          </strong>
          <button className="icon" aria-label="Zapri film" onClick={stop}>
            <X />
          </button>
        </div>
        {active && <YouTubeFrame id={current.id} title={current.location} />}
        <div className="movie-links">
          <Withdraw />
          <Link href={'/video/' + current.id + '/'}>
            O filmu <ArrowUpRight size={15} />
          </Link>
          <a href={'https://youtu.be/' + current.id}>
            Odpri na YouTubu <ArrowUpRight size={15} />
          </a>
        </div>
      </dialog>
    </section>
  )
}

export function Explorer({ places }: { places: Place[] }) {
  const [term, setTerm] = useState('')
  const [list, setList] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const results = places.filter((p) => normalize(p.name).includes(normalize(term)))
  const limit = !term && !expanded && !list
  return (
    <section className="wrap explore" id="destinacije">
      <div className="section-head">
        <h2>
          Destinacije <sup aria-live="polite">{results.length}</sup>
        </h2>
        <div className="options">
          <label>
            <Search size={19} />
            <input
              aria-label="Išči destinacijo"
              placeholder="Išči destinacijo …"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
            {term && (
              <button aria-label="Počisti" className="icon" onClick={() => setTerm('')}>
                <X size={17} />
              </button>
            )}
          </label>
          <div className="switch">
            <button aria-label="Mreža" aria-pressed={!list} onClick={() => setList(false)}>
              <LayoutGrid size={18} />
            </button>
            <button aria-label="Seznam" aria-pressed={list} onClick={() => setList(true)}>
              <List size={20} />
            </button>
          </div>
        </div>
      </div>
      <div className={'places ' + (list ? 'rows' : '') + (limit ? ' limited' : '')} id="kraji">
        {results.map((p) => (
          <Link className="place" key={p.slug} href={'/drzava/' + p.slug + '/'} prefetch={false}>
            <Image src={p.cover} alt="" width={560} height={440} />
            <div>
              <h3>{p.name}</h3>
              <span>
                <Film size={15} />
                {countLabel(p.count)}
              </span>
            </div>
            <span className="circle">
              <ArrowUpRight size={18} />
            </span>
          </Link>
        ))}
      </div>
      {results.length === 0 && (
        <p className="empty" role="status">
          Te destinacije ni v zbirki. <button onClick={() => setTerm('')}>Prikaži vse</button>
        </p>
      )}
      {!term && !list && (
        <button
          className="button more"
          aria-controls="kraji"
          aria-expanded={expanded}
          onClick={() => {
            setExpanded(!expanded)
            if (expanded) document.getElementById('destinacije')?.scrollIntoView()
          }}
        >
          {expanded ? 'Prikaži manj' : 'Vse destinacije (' + places.length + ')'}{' '}
          <ChevronDown size={17} />
        </button>
      )}
    </section>
  )
}
