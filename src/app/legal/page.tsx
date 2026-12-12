import { meta } from '@/lib/seo'
import { email } from '@/lib/catalog'
export const metadata = meta(
  '/legal/',
  'Zasebnost in piškotki',
  'Kako delujeta iskanje in predvajanje filmov na strani Geza Horvat Video ter kdaj se vzpostavi povezava z YouTubom.',
)
export default function Privacy() {
  return (
    <article className="wrap article">
      <p className="tag">Geza Horvat Video</p>
      <h1>
        Zasebnost in <em>piškotki</em>
      </h1>
      <h2>Brskanje in iskanje</h2>
      <p>
        Za ogled strani, iskanje po zbirki in pregledovanje slik ne uporabljamo analitičnih ali
        oglaševalskih piškotkov. Iskanje poteka v vašem brskalniku. Iskalnih nizov ne pošiljamo na
        strežnik.
      </p>
      <h2>Predvajanje filmov</h2>
      <p>
        Predvajalnik YouTube se naloži šele, ko izberete predvajanje filma. Pred tem so na strani
        prikazane le lokalno shranjene naslovne slike.
      </p>
      <p>
        Ob predvajanju se brskalnik poveže s storitvijo YouTube v načinu izboljšane zasebnosti prek
        domene youtube-nocookie.com. Google lahko pri tem prejme podatke o povezavi in napravi ter
        uporabi piškotke ali lokalno shrambo brskalnika.
      </p>
      <p>
        Več o tem najdete v{' '}
        <a href="https://support.google.com/youtube/answer/171780?hl=sl">
          navodilih za vdelane videoposnetke
        </a>{' '}
        in <a href="https://policies.google.com/privacy?hl=sl">Googlovem pravilniku o zasebnosti</a>
        .
      </p>
      <h2>Stik</h2>
      <p>
        Za vprašanja o zasebnosti pišite Gezi Horvatu na <a href={'mailto:' + email}>{email}</a>.
      </p>
    </article>
  )
}
