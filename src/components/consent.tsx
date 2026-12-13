'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play, ShieldCheck, SlidersHorizontal, X } from 'lucide-react'
import {
  type Choice,
  type Preference,
  expiresAt,
  lifetimeDays,
  preferenceKey,
  readPreference,
  savePreference,
} from '@/lib/consent'
import { embed } from '@/lib/text'
import './consent.css'

type Film = { id: string; title: string; photo: string }
type Access = {
  preference: Preference | null
  playing: string | null
  request: (film: Film) => void
  settings: () => void
  stop: () => void
  revoke: () => void
}

const Consent = createContext<Access | null>(null)

export function useConsent() {
  const context = useContext(Consent)
  if (!context) throw Error('Missing ConsentProvider')
  return context
}

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const [page, setPage] = useState(path)
  const [preference, setPreference] = useState<Preference | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [prompt, setPrompt] = useState<Film | 'settings' | null>(null)
  const [storageFailed, setStorageFailed] = useState(false)
  // A read-only store may still contain an old grant after withdrawal.
  const ignoreStoredChoice = useRef(false)

  // A one-time grant ends with this player. Never resume it on back navigation.
  if (page !== path) {
    setPage(path)
    setPrompt(null)
    setPlaying(null)
  }

  useEffect(() => {
    function refresh() {
      const saved = ignoreStoredChoice.current ? null : readPreference()
      setPreference(saved)
      if (!saved || saved.youtube === 'deny') setPlaying(null)
    }
    function onStorage(event: StorageEvent) {
      if (event.key === preferenceKey || event.key === null) {
        ignoreStoredChoice.current = false
        setStorageFailed(false)
        refresh()
      }
    }
    function onRestore(event: PageTransitionEvent) {
      if (event.persisted) refresh()
    }
    // The old Vue banner did not obtain specific YouTube permission.
    try {
      localStorage.removeItem('cookie:accepted')
    } catch {
      /* Optional storage */
    }
    refresh()
    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', onRestore)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pageshow', onRestore)
    }
  }, [])

  useEffect(() => {
    if (!preference) return
    const expiry = expiresAt(preference)
    const granted = preference.youtube === 'allow'
    let timer: number
    function check() {
      const remaining = expiry - Date.now()
      if (remaining <= 0) {
        if (granted) setPlaying(null)
        setPreference(readPreference())
        return
      }
      // Browsers limit individual timeouts to a signed 32-bit delay.
      timer = window.setTimeout(check, Math.min(remaining, 2147483647))
    }
    check()
    return () => window.clearTimeout(timer)
  }, [preference])

  function request(film: Film) {
    const saved = ignoreStoredChoice.current ? null : readPreference()
    setPreference(saved)
    if (saved?.youtube === 'allow') setPlaying(film.id)
    else setPrompt(film)
  }
  function choose(choice: Choice | 'once') {
    if (choice !== 'once') {
      const saved = savePreference(choice)
      ignoreStoredChoice.current = !saved
      setPreference(saved)
      setStorageFailed(!saved)
    }
    if (choice === 'deny') setPlaying(null)
    else if (prompt && prompt !== 'settings') setPlaying(prompt.id)
    setPrompt(null)
  }
  const stop = () => setPlaying(null)

  return (
    <Consent.Provider
      value={{
        preference,
        playing,
        request,
        settings: () => setPrompt('settings'),
        stop,
        revoke: () => {
          if (preference?.youtube === 'allow') choose('deny')
          else stop()
        },
      }}
    >
      {children}
      {prompt && (
        <ConsentDialog
          film={prompt === 'settings' ? null : prompt}
          preference={preference}
          choose={choose}
          close={() => setPrompt(null)}
        />
      )}
      {storageFailed && (
        <div className="consent-warning" role="status">
          Brskalnik ni shranil izbire. Preverite nastavitve shrambe ali izbrišite podatke te strani.
          <button
            className="icon"
            aria-label="Zapri obvestilo"
            onClick={() => setStorageFailed(false)}
          >
            <X size={18} />
          </button>
        </div>
      )}
    </Consent.Provider>
  )
}

function ConsentDialog({
  film,
  preference,
  choose,
  close,
}: {
  film: Film | null
  preference: Preference | null
  choose: (choice: Choice | 'once') => void
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  const granted = preference?.youtube === 'allow'
  return (
    <dialog
      ref={ref}
      className="consent-dialog"
      aria-labelledby="consent-heading"
      aria-describedby="consent-detail consent-scope"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <div className="consent-cover">
          <Image src={film?.photo ?? '/places/slovenija.webp'} alt="" fill loading="eager" />
          <span>
            <ShieldCheck size={18} /> Geza Horvat · Zasebnost
          </span>
          <button className="icon" aria-label="Zapri brez sprememb" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="consent-body">
          <h2 id="consent-heading">
            {film ? (
              <>
                Dovolite <em>YouTube?</em>
              </>
            ) : (
              <>
                Nastavitve <em>piškotkov</em>
              </>
            )}
          </h2>
          {film && <p className="consent-film">{film.title}</p>}
          {(!film || preference) && <ConsentStatus />}
          <p id="consent-detail">
            Za predvajanje filma YouTube (Google Ireland Limited) prejme vaš naslov IP ter podatke o
            napravi in ogledu. Uporabi lahko piškotke in lokalno shrambo ter podatke obdeluje tudi v
            ZDA.
          </p>
          <p id="consent-scope">
            Izbiro za vse filme shranimo za {lifetimeDays} dni. Privolitev lahko kadar koli
            prekličete v nogi strani. Po zbirki lahko brskate tudi brez nje.
          </p>
          <Link className="privacy-link" href="/legal/" onClick={close}>
            Zasebnost in piškotki <ArrowUpRight size={15} />
          </Link>
          <div className="consent-choices">
            <button data-action="deny" className="button dark" onClick={() => choose('deny')}>
              {granted ? 'Prekliči privolitev' : `Zavrni za ${lifetimeDays} dni`}
            </button>
            {granted ? (
              <button className="button dark" onClick={close}>
                Zapri
              </button>
            ) : (
              <button data-action="allow" className="button dark" onClick={() => choose('allow')}>
                Dovoli za {lifetimeDays} dni
              </button>
            )}
          </div>
          {film && (
            <button className="once" onClick={() => choose('once')}>
              <Play size={15} /> Dovoli samo za ta ogled
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}

export function ConsentStatus() {
  const { preference, playing } = useConsent()
  const once = playing && preference?.youtube !== 'allow'
  return (
    <div className="consent-status" role="status">
      <span data-enabled={once || preference?.youtube === 'allow'}>
        YouTube je{' '}
        {once
          ? 'dovoljen samo za ta ogled'
          : preference?.youtube === 'allow'
            ? 'dovoljen'
            : 'izklopljen'}
      </span>
      {!once && preference && (
        <small>do {new Date(expiresAt(preference)).toLocaleDateString('sl-SI')}</small>
      )}
    </div>
  )
}

export function ConsentSettings() {
  const { settings } = useConsent()
  return (
    <button className="consent-settings" aria-haspopup="dialog" onClick={settings}>
      <SlidersHorizontal size={16} /> Nastavitve piškotkov
    </button>
  )
}

export function Withdraw() {
  const { revoke } = useConsent()
  return (
    <button className="withdraw" onClick={revoke}>
      <ShieldCheck size={16} />
      Prekliči privolitev
    </button>
  )
}

// The only YouTube frame in the application. Neither route may bypass the gate.
export function YouTubeFrame({
  id,
  title,
  className,
}: {
  id: string
  title: string
  className?: string
}) {
  const { playing } = useConsent()
  if (playing !== id) return null
  return (
    <iframe
      className={className}
      src={embed(id) + '?autoplay=1'}
      title={title}
      referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    />
  )
}
