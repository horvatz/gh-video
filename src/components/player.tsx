'use client'
import Image from 'next/image'
import { Play } from 'lucide-react'
import { useConsent, Withdraw, YouTubeFrame } from './consent'
export function Player({
  id,
  title,
  embeddable,
}: {
  id: string
  title: string
  embeddable: boolean
}) {
  const { playing, request, preference } = useConsent()
  if (playing === id)
    return (
      <>
        <YouTubeFrame id={id} title={title} className="player" />
        <Withdraw />
      </>
    )
  const preview = (
    <>
      <Image
        src={'/posters/' + id + '.webp'}
        alt=""
        width={1120}
        height={630}
        loading="eager"
        fetchPriority="high"
      />
      <span>
        <Play size={28} fill="currentColor" />
      </span>
    </>
  )
  return embeddable ? (
    <button
      className="player"
      onClick={() => request({ id, title, photo: '/posters/' + id + '.webp' })}
      aria-haspopup={preference?.youtube === 'allow' ? undefined : 'dialog'}
      aria-label="Predvajaj film na YouTubu"
    >
      {preview}
    </button>
  ) : (
    <a className="player" href={'https://youtu.be/' + id} aria-label="Odpri na YouTubu">
      {preview}
    </a>
  )
}
