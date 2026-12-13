import Image from 'next/image'
import Link from 'next/link'

export function Signature({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="signature" onClick={onClick}>
      <Image src="/geza-horvat.svg" alt="Geza Horvat" width={234} height={87} loading="eager" />
    </Link>
  )
}
