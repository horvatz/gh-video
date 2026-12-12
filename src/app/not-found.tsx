import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
export const metadata = { title: 'Strani ni mogoče najti' }
export default function NotFound() {
  return (
    <div className="wrap missing">
      <p className="tag">Napaka 404</p>
      <h1>Strani ni mogoče najti.</h1>
      <p>Izberite drugo destinacijo ali poiščite film po naslovu.</p>
      <Link className="button dark" href="/">
        <ArrowLeft size={18} /> Na prvo stran
      </Link>
    </div>
  )
}
