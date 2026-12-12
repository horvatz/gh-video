import Link from 'next/link'
import Image from 'next/image'
import { Play } from 'lucide-react'
import { films, title } from '@/lib/catalog'
import { duration } from '@/lib/text'

export function FilmCard({ id }: { id: string }) {
  return (
    <Link href={'/video/' + id + '/'} className="film" prefetch={false}>
      <div className="shot">
        <Image src={'/posters/' + id + '.webp'} width={640} height={360} alt="" />
        <span className="circle">
          <Play size={16} fill="currentColor" />
        </span>
        <time dateTime={films[id].duration}>{duration(films[id].duration)}</time>
      </div>
      <h3>{title(id)}</h3>
    </Link>
  )
}
