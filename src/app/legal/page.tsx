import { ChevronDown, ShieldCheck } from 'lucide-react'
import { ConsentSettings, ConsentStatus } from '@/components/consent'
import { email } from '@/lib/catalog'
import { lifetimeDays, preferenceKey } from '@/lib/consent'
import { meta } from '@/lib/seo'
import './privacy.css'

export const metadata = meta(
  '/legal/',
  'Zasebnost in piškotki',
  'Spremenite dovoljenje za YouTube in preverite, katere podatke obdelujemo pri brskanju, iskanju in predvajanju filmov.',
)

function Topic({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details>
      <summary>
        {title}
        <ChevronDown size={20} />
      </summary>
      <div>{children}</div>
    </details>
  )
}

export default function Privacy() {
  return (
    <article className="wrap privacy">
      <p className="tag">Geza Horvat Video</p>
      <h1>
        Zasebnost in <em>piškotki</em>
      </h1>
      <p className="privacy-lead">
        Za brskanje po filmih, iskanje in ogled slik ne potrebujete piškotkov. Vi odločate, ali se
        lahko ob predvajanju filma naloži YouTube.
      </p>

      <section className="preferences" aria-label="Vaša izbira">
        <div className="shield">
          <ShieldCheck size={26} />
        </div>
        <div>
          <h2>Vaša izbira</h2>
          <ConsentStatus />
        </div>
        <ConsentSettings />
      </section>
      <section className="privacy-topics">
        <h2>Kako ravnamo s podatki</h2>
        <Topic title="Kaj se zgodi ob obisku strani?">
          <p>
            Upravljavec strani je Geza Horvat. Pisati mu lahko na{' '}
            <a href={'mailto:' + email}>{email}</a>. Stran nima lastnih oglasnih ali analitičnih
            sledilnikov. Iskanje poteka v vašem brskalniku. Iskalnih nizov ne pošiljamo na strežnik.
          </p>
          <p>
            Stran gostuje na{' '}
            <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages">
              GitHub Pages
            </a>
            . Za dostavo vsebin in varnost je potrebna obdelava naslova IP in podatkov o zahtevi.
            Naš zakoniti interes je varno in zanesljivo delovanje strani (člen 6(1)(f) GDPR). GitHub
            zaradi varnosti beleži naslove IP. Čas hrambe je odvisen od namena in zakonskih
            obveznosti ponudnika.
          </p>
        </Topic>
        <Topic title="Kaj lahko izberem pri predvajanju?">
          <p>
            Predvajalnik je privzeto izklopljen. Povezavo z YouTubom vzpostavimo samo ob vaši
            privolitvi (člen 6(1)(a) GDPR in 225. člen ZEKom-2) in šele po zahtevi za predvajanje.
          </p>
          <ul>
            <li>
              <strong>Zavrni za {lifetimeDays} dni.</strong> Predvajalnik ostane izklopljen. Brez
              nove privolitve se tudi pri naslednjem filmu ne naloži.
            </li>
            <li>
              <strong>Dovoli samo za ta ogled.</strong> Dovoljenje velja do zaprtja predvajalnika,
              preklica ali odhoda s strani. Vaša shranjena izbira se ne spremeni.
            </li>
            <li>
              <strong>Dovoli za {lifetimeDays} dni.</strong> Dovoljenje velja za vse filme v tem
              brskalniku. Če ste izbrali film, se začne predvajati. Vsak naslednji film zaženete
              sami.
            </li>
          </ul>
          <p>
            Povezava »Odpri na YouTubu« vas odpelje neposredno na YouTube. Tam veljajo pravila
            ponudnika. Obisk zunanje strani ne spremeni vaše izbire tukaj.
          </p>
        </Topic>
        <Topic title="Katere podatke prejme YouTube?">
          <p>
            Uporabljamo{' '}
            <a href="https://support.google.com/youtube/answer/171780?hl=sl">
              način izboljšane zasebnosti
            </a>{' '}
            na domeni youtube-nocookie.com. YouTube (Google Ireland Limited) prejme naslov IP,
            izvorno spletno mesto, podatke o brskalniku in napravi, oznako filma ter podatke o
            predvajanju. Google lahko za delovanje predvajalnika uporabi piškotke ali druge oblike
            shrambe. Morebitni oglasi v tem načinu niso prilagojeni posamezniku.
          </p>
          <p>
            Več o Googlovi nadaljnji obdelavi je v{' '}
            <a href="https://policies.google.com/privacy?hl=sl">pravilniku o zasebnosti</a> in{' '}
            <a href="https://policies.google.com/technologies/retention?hl=sl">
              pojasnilih o hrambi podatkov
            </a>
            .
          </p>
        </Topic>
        <Topic title="Kaj ostane v brskalniku in kako dolgo?">
          <p>
            Za upoštevanje vaše odločitve v lokalni shrambi te strani hranimo le zapis{' '}
            <code>{preferenceKey}</code> z izbiro za YouTube, časom in različico soglasja. Zapis ne
            vsebuje osebnega identifikatorja. Dovoljenje in zavrnitev veljata enako dolgo,{' '}
            {lifetimeDays} dni. Po poteku ali spremembi različice zapis ob naslednjem obisku
            izbrišemo. Če je shramba blokirana, izbire morda ne bo mogoče ohraniti.
          </p>
          <p>
            Po privolitvi lahko YouTube v svoji shrambi ustvari dodatne zapise. Pri preverjanju
            predvajalnika smo opazili naslednje.
          </p>
          <dl>
            <dt>ytidb::LAST_RESULT_ENTRY_KEY</dt>
            <dd>
              Rezultat preverjanja dostopa do zbirke IndexedDB. Ob preverjanju je bila veljavnost 30
              dni.
            </dd>
            <dt>yt-icons-last-purged</dt>
            <dd>
              Čas zadnjega čiščenja predpomnilnika ikon. Brez določenega roka, do čiščenja shrambe.
            </dd>
            <dt>YtIdbMeta</dt>
            <dd>
              Podatki o lokalnih zbirkah predvajalnika v IndexedDB. Brez določenega roka, do izbrisa
              zbirke.
            </dd>
          </dl>
          <p>
            Zapisi in njihovo trajanje so odvisni tudi od brskalnika, nastavitev in različice
            predvajalnika. Podrobnosti objavlja Google v{' '}
            <a href="https://policies.google.com/technologies/cookies?hl=sl">
              pregledu piškotkov in podobnih tehnologij
            </a>
            .
          </p>
        </Topic>
        <Topic title="Kako prekličem privolitev?">
          <p>
            Izberite »Prekliči privolitev« ob predvajalniku ali odprite »Nastavitve piškotkov« na
            vrhu te strani ali v nogi vsake strani. Preklic ustavi predvajanje in prepreči novo
            nalaganje predvajalnika brez vašega dovoljenja. Na zakonitost obdelave pred preklicem ne
            vpliva.
          </p>
          <p>
            Stran ne more izbrisati podatkov, ki jih je Google že shranil pod svojimi domenami.
            Odstranite jih lahko v nastavitvah brskalnika za podatke spletnih mest. Če izbrišete
            tudi podatke te strani, bo YouTube spet privzeto izklopljen.
          </p>
        </Topic>
        <Topic title="Ali se podatki prenašajo zunaj EGP?">
          <p>
            GitHub in Google lahko podatke obdelujeta tudi zunaj Evropskega gospodarskega prostora,
            med drugim v ZDA. Podrobnosti o zaščitnih ukrepih, vključno s sklepi o ustreznosti in
            standardnimi pogodbenimi določili, so v{' '}
            <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement#international-data-transfers">
              GitHubovi izjavi o zasebnosti
            </a>{' '}
            in{' '}
            <a href="https://policies.google.com/privacy/frameworks?hl=sl">
              Googlovih pravilih za prenose podatkov
            </a>
            .
          </p>
        </Topic>
        <Topic title="Kakšne so moje pravice?">
          <p>
            Glede na okoliščine lahko zahtevate dostop, popravek, izbris, omejitev obdelave in
            prenosljivost podatkov. Obdelavi na podlagi zakonitega interesa lahko ugovarjate. Za
            uveljavljanje pravic pišite Gezi Horvatu na <a href={'mailto:' + email}>{email}</a>.
          </p>
          <p>
            Pritožbo lahko vložite pri{' '}
            <a href="https://www.ip-rs.si/">Informacijskem pooblaščencu Republike Slovenije</a>.
          </p>
        </Topic>
      </section>
      <p className="privacy-date">
        Zadnja posodobitev <time dateTime="2026-12-13">13. 12. 2026</time>
      </p>
    </article>
  )
}
