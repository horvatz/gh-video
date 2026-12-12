import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUp } from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/source-serif-4/standard.css'
import '@fontsource-variable/source-serif-4/standard-italic.css'
import '@fontsource/allison/latin-400.css'
import './styles.css'
import { channel, site } from '@/lib/catalog'
import { brand } from '@/lib/seo'
import { Header } from '@/components/header'
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: brand, template: '%s | ' + brand },
  authors: [{ name: 'Geza Horvat', url: site + '/about/' }],
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl">
      <body id="vrh">
        <a href="#vsebina" className="skip">
          Preskoči na vsebino
        </a>
        <Header channel={channel} />
        <main id="vsebina">{children}</main>
        <footer>
          <div className="wrap">
            <Link className="signature" href="/">
              Geza Horvat
            </Link>
            <small>© {new Date().getFullYear()} Geza Horvat Video</small>
            <Link href="/about/">O avtorju</Link>
            <Link href="/legal/">Zasebnost in piškotki</Link>
            <a className="circle" aria-label="Na vrh" href="#vrh">
              <ArrowUp size={19} />
            </a>
          </div>
        </footer>
      </body>
    </html>
  )
}
