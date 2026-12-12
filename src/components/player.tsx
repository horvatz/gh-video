'use client'
import Image from 'next/image'
import { Play } from 'lucide-react'
import { useState } from 'react'
import { embed } from '@/lib/text'
export function Player({
  id,
  title,
  embeddable,
}: {
  id: string
  title: string
  embeddable: boolean
}) {
  const [active, setActive] = useState(false)
  if (active)
    return (
      <iframe
        className="player"
        src={embed(id) + '?autoplay=1'}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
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
      onClick={() => setActive(true)}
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
