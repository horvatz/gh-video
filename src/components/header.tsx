'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Menu, Search, X } from 'lucide-react'
import { normalize, slugify } from '@/lib/text'

const links = [
  ['/', 'Popotniški filmi'],
  ['/gallery/', 'Umetniške slike'],
  ['/about/', 'O avtorju'],
]
type Item = { label: string; href: string; image: string; detail: string; keywords?: string }
function legacy() {
  const path = location.hash.slice(1).split('?')[0].replace(/\/$/, '')
  if (['/about', '/legal', '/gallery'].includes(path)) location.replace(path + '/')
  if (/^\/video\/[\w-]{11}$/.test(path)) location.replace(path + '/')
  if (path.startsWith('/drzava/')) {
    try {
      location.replace('/drzava/' + slugify(decodeURIComponent(path.slice(8))) + '/')
    } catch {
      return
    }
  }
}
export function Header({ channel }: { channel: string }) {
  const path = usePathname()
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const home = path === '/'
  useEffect(() => {
    legacy()
    window.addEventListener('hashchange', legacy)
    return () => window.removeEventListener('hashchange', legacy)
  }, [])
  function openSearch() {
    setMenu(false)
    dialog.current?.showModal()
    input.current?.focus()
    if (!items.length) {
      setError(false)
      fetch('/search.json')
        .then((r) => r.json())
        .then(setItems)
        .catch(() => setError(true))
    }
  }
  const term = normalize(query)
  const results = items
    .filter((i) =>
      term
        ? normalize([i.label, i.detail, i.keywords].join(' ')).includes(term)
        : i.detail === 'Destinacija',
    )
    .sort((a, b) => Number(b.detail === 'Destinacija') - Number(a.detail === 'Destinacija'))
  function close() {
    setMenu(false)
    dialog.current?.close()
    setQuery('')
  }
  return (
    <header
      className={home ? 'overlay' : ''}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setMenu(false)
      }}
    >
      <div className="wrap bar">
        <Link href="/" className="signature" onClick={close}>
          Geza Horvat
        </Link>
        <nav id="nav" className={menu ? 'open' : ''} aria-label="Glavni meni">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              aria-current={
                href === path || (href === '/' && /^\/(video|drzava)\//.test(path))
                  ? 'page'
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
          <a href={channel} className="mobile-channel">
            YouTube <ArrowUpRight size={17} />
          </a>
        </nav>
        <div className="tools">
          <button className="icon" aria-label="Išči filme in destinacije" onClick={openSearch}>
            <Search size={22} />
          </button>
          <a className="channel" href={channel} target="_blank" rel="noopener noreferrer">
            <svg width="20" height="16" viewBox="0 0 24 18" aria-hidden="true">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M12 .6C2 .6 1.5 1 .8 3.2c-.8 3-.8 8.6 0 11.6C1.5 17 2 17.4 12 17.4s10-.4 11.2-2.6c.8-3 .8-8.6 0-11.6C22 1 22 .6 12 .6ZM9.7 5.4v7.2L16 9Z"
              />
            </svg>
            YouTube
            <ArrowUpRight size={15} />
          </a>
          <button
            className="icon menu"
            aria-label="Meni"
            aria-expanded={menu}
            aria-controls="nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="searchbox"
        aria-label="Iskanje"
        onClick={(e) => {
          if (e.target === dialog.current) close()
        }}
      >
        <div className="input">
          <Search />
          <input
            ref={input}
            placeholder="Išči destinacijo ali film …"
            aria-label="Iskanje"
            onKeyDown={(e) => {
              if (e.key === 'Enter')
                dialog.current?.querySelector<HTMLAnchorElement>('.matches a')?.click()
            }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="icon" aria-label="Zapri iskanje" onClick={close}>
            <X />
          </button>
        </div>
        <div className="matches" key={term}>
          <p className="tag" role="status">
            {error
              ? 'Iskanje trenutno ni na voljo'
              : !items.length
                ? 'Nalagam …'
                : !term
                  ? 'Destinacije'
                  : results.length
                    ? 'Rezultati (' + results.length + ')'
                    : 'Ni zadetkov. Poskusite z drugim iskalnim nizom.'}
          </p>
          {results.map((i) => (
            <Link prefetch={false} key={i.href} onClick={close} href={i.href}>
              <Image alt="" width={70} height={46} src={i.image} />
              <span>
                {i.label}
                <small>{i.detail}</small>
              </span>
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
      </dialog>
    </header>
  )
}
