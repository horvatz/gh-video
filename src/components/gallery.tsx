'use client'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { filters, paintings } from '@/data/paintings'

export function Gallery({ sizes }: { sizes: Record<number, { width: number; height: number }> }) {
  const [category, setCategory] = useState(filters[0])
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const touch = useRef(0)
  const works = paintings.filter((w) => category === filters[0] || w.group === category)
  const current = works[index]
  const move = (delta: number) => setIndex((i) => (i + delta + works.length) % works.length)
  return (
    <>
      <div className="filters" aria-label="Motivi">
        {filters.map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => {
              setCategory(c)
              setIndex(0)
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="paintings">
        {works.map(({ id, alt }, i) => (
          <button
            key={id}
            className="tile"
            onClick={() => {
              setIndex(i)
              dialog.current?.showModal()
            }}
          >
            <Image src={'/art/' + id + '-small.webp'} alt={alt} {...sizes[id]} />
            <Maximize2 size={20} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Ogled slike"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const x = e.changedTouches[0].clientX - touch.current
          if (Math.abs(x) > 55) move(x > 0 ? -1 : 1)
        }}
      >
        <button className="icon" aria-label="Zapri sliko" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <button className="circle" aria-label="Prejšnja slika" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <Image
          key={current.id}
          src={'/art/' + current.id + '.webp'}
          width={1920}
          height={1920}
          alt={current.alt}
        />
        <button className="circle" aria-label="Naslednja slika" onClick={() => move(1)}>
          <ArrowRight />
        </button>
        <p aria-live="polite">
          {current.alt}{' '}
          <span>
            {index + 1} / {works.length}
          </span>
        </p>
      </dialog>
    </>
  )
}
