import { Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { currentTheme, toggleTheme } from '../lib/theme'
import { NY_VERSION_EVENT, type NyVersionDetail } from '../lib/sw-events'
import { farUppdateraSjalv } from '../lib/uppdatering'
import { BrandMark, Wordmark } from './BrandMark'
import { useAuth } from './AuthProvider'
import { TyckTillKnapp } from './TyckTill'
import { NyhetsRuta, VersionsKnapp } from './Nyheter'
// Versionsnumret i sidfoten läses ur package.json — EN sanning, aldrig
// hårdkodat i UI:t (ägarbeslut 2026-08-02: © + grundår + version i sidfoten).
import pkg from '../../package.json'
import { Byt } from './Byt'
import { VaxUrNav } from './VaxUr'
import { t as katalog } from '../i18n/sprak'
import { useT } from '../i18n/hooks'

// Etiketterna bor i språkkatalogen (språkplanen etapp 1): `nyckel` pekar in i t.nav.
const NAV = [
  { to: '/', nyckel: 'home', end: true },
  { to: '/budtraning', nyckel: 'biddingPractice', end: false },
  { to: '/motspel', nyckel: 'defensivePlay', end: false },
  { to: '/budvisning', nyckel: 'watchBidding', end: false },
  { to: '/spela-kort', nyckel: 'playHand', end: false },
  { to: '/spela-med-vanner', nyckel: 'playWithFriends', end: false },
  { to: '/budsystem', nyckel: 'biddingSystem', end: false },
  { to: '/installningar', nyckel: 'settings', end: false },
] as const

/** Diskret laddningsindikator medan en lat-laddad sida hämtas: guldspadern
 *  som andas mjukt (faceliften 2026-08-02 — ersatte den generiska snurrande
 *  ringen; sådana detaljer gör "app" av en webbsida). */
function PageLoading() {
  return (
    <div className="flex justify-center py-24" role="status" aria-label={katalog().nav.loadingPage}>
      <BrandMark bare className="gold-pulse h-10 w-10" />
    </div>
  )
}

/** Appens ram: topbar med meny + ytan där varje sida visas (Outlet).
 *  Under 1024 px (lg) döljs länkraden bakom en ☰-knapp som fäller ut menyn;
 *  från 1024 px visas länkarna i rad. Gränsen flyttades från 640 px
 *  (impeccable-provet 2026-10-27): hela länkraden mäter ~843 px, så mellan
 *  640 och ~1000 px bröts den till två rader på alla skärmar. */
export function Layout() {
  const t = useT()
  const [theme, setTheme] = useState(currentTheme)
  const [menuOpen, setMenuOpen] = useState(false)
  // Mobilmenyns tangentbordsstöd (impeccable-provet 2026-10-27): Escape stänger
  // menyn och fokus går tillbaka till ☰; vid öppning flyttas fokus till första
  // länken så tangentbords- och skärmläsaranvändare hamnar inne i menyn.
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!menuOpen) return
    menuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])
  // "Ny version finns"-raden (Etapp A 2026-08-02): pwa-update.ts skickar en
  // window-händelse när en ny version av appen väntar. null = ingen rad.
  const [nyVersion, setNyVersion] = useState<NyVersionDetail | null>(null)
  useEffect(() => {
    const onNyVersion = (e: Event) => {
      setNyVersion((e as CustomEvent<NyVersionDetail>).detail)
    }
    window.addEventListener(NY_VERSION_EVENT, onNyVersion)
    return () => window.removeEventListener(NY_VERSION_EVENT, onNyVersion)
  }, [])
  // Kontot (Beslut B etapp 1): topbaren visar "Logga in" när man är utloggad,
  // och visningsnamnet (→ Mitt konto) när man är inloggad. Under laddningen
  // visas inget så det inte blinkar till fel läge.
  const { loading: authLoading, signedIn, profile } = useAuth()

  const location = useLocation()
  // Spelbordet går "full-bleed": duken fyller hela skärmen edge-to-edge utan ram
  // eller marginal (ägarbeslut 2026-07-31). Övriga sidor behåller den centrerade,
  // paddade spalten.
  // startsWith: även Dagens giv (/spela-kort/dagens) spelas i helskärm.
  // /bord/ = vänner-bordet (Beslut B etapp 4) — samma helskärm, vinröd duk.
  const immersive =
    location.pathname.startsWith('/spela-kort') || location.pathname.startsWith('/bord/')
  // På en lugn sida (startsidan, läs-sidorna) byter appen version SJÄLV — ingen
  // ska missa en nyhet för att de inte tryckt Uppdatera (ägarbeslut 2026-11-12).
  // Prövas när en ny version upptäcks OCH varje gång man byter sida, så den som
  // spelar klart en giv får nya versionen när hen går tillbaka till startsidan.
  // Högst ett försök per sidladdning (updateSW laddar om sidan).
  const uppdateratSjalv = useRef(false)
  useEffect(() => {
    if (nyVersion === null || uppdateratSjalv.current) return
    if (!farUppdateraSjalv(location.pathname, document)) return
    uppdateratSjalv.current = true
    nyVersion.update()
  }, [nyVersion, location.pathname])

  // Ljust/mörkt läge: månen tänder mörkret, solen släcker det.
  // Ikonknapparna (tema + ☰) är 40 px i FASTA pixlar med −4 px vertikal marginal
  // (impeccable-provet 2026-10-27): större träffyta utan att sidhuvudet växer,
  // och i px — inte rem — så de inte sväller till 80 px och trycker ut logotypen
  // ur sidhuvudet när användaren kör 200 % textstorlek.
  const themeButton = (
    <button
      type="button"
      onClick={() => setTheme(toggleTheme())}
      className="focus-ring -my-[4px] flex h-[40px] w-[40px] items-center justify-center rounded-lg text-base hover:bg-white/10 transition-colors"
      aria-label={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
      title={theme === 'dark' ? t.theme.lightMode : t.theme.darkMode}
    >
      <Byt nyckel={theme}>{theme === 'dark' ? '☀️' : '🌙'}</Byt>
    </button>
  )

  function navLinkClass(isActive: boolean): string {
    // Aktiv flik: diskret guldmarkering (mjuk guldton + guldtext + fin guldkant)
    // i stället för den skrikiga vita pillen (ägarbeslut 2026-07-31). Inaktiva
    // länkar något dämpade så den aktiva sticker ut lugnt; guldton vid hover.
    return `focus-ring px-2 xl:px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-gold-400/15 text-gold-100 ring-1 ring-inset ring-gold-400/30'
        : 'text-white/80 hover:bg-white/10 hover:text-gold-100'
    }`
  }

  function menuLinkClass(isActive: boolean): string {
    // Glasmenyns länkar (2026-08-02): EGEN färgsättning skild från emerald-
    // barens vita — iOS-materialens grej är mörk text på ljust glas (ljust
    // läge) resp. ljus text på mörkt glas. text-ink följer läget via tokens.
    return `focus-ring block rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-gold-400/20 text-gold-700 ring-1 ring-inset ring-gold-400/30 dark:text-gold-200'
        : 'text-ink hover:bg-hover-veil'
    }`
  }

  // Kontopillret i topbaren: guldkantad så det står lugnt skilt från de vita
  // navlänkarna. Samma stil för "Logga in" och för visningsnamnet.
  function accountPillClass(isActive: boolean): string {
    return `focus-ring ml-1 rounded-lg px-2 xl:px-3 py-1.5 text-sm font-medium ring-1 ring-inset ring-gold-400/40 transition-colors ${
      isActive ? 'bg-gold-400/15 text-gold-100' : 'text-white/90 hover:bg-white/10 hover:text-gold-100'
    }`
  }

  // Kontots mål + etikett beror på inloggningsläget.
  const accountTo = signedIn ? '/konto' : '/logga-in'
  const accountLabel = signedIn ? (profile?.display_name ?? t.nav.myAccount) : t.nav.logIn

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Guldlinjen under sidhuvudet följer med på VARJE flik = klubbtemat.
          Toppmarginalen = safe-area-inset-top: i PWA-helskärm på iPhone ligger
          innehållet annars under statusraden (klocka/batteri) – marginalen skjuter
          ner sidhuvudet och låter det emerald-gröna fylla ut bakom statusraden.
          Blir 0 i vanlig webbläsare, så inget ändras där. */}
      {/* Spelbordet är helt immersivt (ägarbeslut 2026-07-31): ingen menyrad —
          man tar sig ut via "Avsluta spel" i ⋮-menyn. Övriga sidor har headern. */}
      {!immersive && (
      <header className="relative border-b border-gold-400/40 bg-brand-bar text-white shadow pt-[env(safe-area-inset-top)]">
        {/* Sidhuvudet är bredare (max-w-7xl) än sidspalten (max-w-3xl) så hela
            länkraden ryms på EN rad; innehållet under behåller sin smala spalt.
            Breddat 2026-12-09 (ägarbeslut): den svenska raden bröts redan till
            två rader och den engelska är längre. Mellan 1024 och 1279 px har
            länkarna smalare sidmarginal (px-2) så den svenska raden ryms där
            också; den engelska ryms på en rad från ca 1180 px (mätt 2026-12-09). */}
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          {/* Logotypen + ordmärket (tvåfärgat guldserif-skimmer, spader-prick på
              i:et, frameless). "re"/"z" ärver text-white från baren. */}
          <NavLink to="/" className="flex items-center gap-2 whitespace-nowrap">
            <BrandMark bare className="h-7 w-7" />
            <Wordmark className="text-xl" />
          </NavLink>

          {/* Större skärmar: alla länkar i rad. */}
          <nav aria-label={t.nav.mainMenu} className="hidden lg:flex flex-wrap items-center gap-1 ml-auto">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => navLinkClass(isActive)}
              >
                {t.nav[item.nyckel]}
              </NavLink>
            ))}
            {!authLoading && (
              <NavLink
                to={accountTo}
                className={({ isActive }) => accountPillClass(isActive)}
              >
                {accountLabel}
              </NavLink>
            )}
            {themeButton}
          </nav>

          {/* Mobil/surfplatta (< 1024 px): temaknappen + ☰ som fäller ut menyn. */}
          <div className="ml-auto flex items-center gap-1 lg:hidden">
            {themeButton}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="focus-ring -my-[4px] flex h-[40px] w-[40px] items-center justify-center rounded-lg text-lg hover:bg-white/10 transition-colors"
              aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={menuOpen}
              aria-controls="mobilmeny"
            >
              <Byt nyckel={menuOpen ? 'stang' : 'meny'}>{menuOpen ? '✕' : '☰'}</Byt>
            </button>
          </div>
        </div>

        {/* Mobil: den utfällda menyn (faceliften 2026-08-02, "iphone glass"):
            en frostad glaslista som SVÄVAR över sidinnehållet (absolut position
            — trycker aldrig ner sidan) och glider ner mjukt ur ☰-knappen
            (menu-drop; med ett färskt tryck växer den i stället ut ur ☰ och
            krymper tillbaka dit när den stängs — VaxUrNav, 2026-12-04). Glaset: halvgenomskinlig brand-bar + backdrop-blur, så
            innehållet bakom skymtar suddigt igenom. Guldhårlinje i ramen.
            Klick utanför (det osynliga heltäckande lagret) stänger, liksom
            Escape (se effekten ovan); val av sida stänger som förr. Lagret är
            en ren klickyta utan tangentbordsfokus — förr var det en knapp som
            skärmläsaren läste som ett andra "Stäng menyn" bredvid ✕. */}
        {menuOpen && (
          <>
            <div
              aria-hidden
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-30 cursor-default lg:hidden"
            />
            {/* iOS-materialen (ägarfeedback 2026-08-02 "får inte iphone-
                känslan"): ljust läge = LJUST glas (vit/65) med mörk text —
                som iOS:s egna menyer — mörkt läge = mörkt glas (club-900/55)
                med ljus text. Då kan glaset vara riktigt genomskinligt utan
                att texten blir oläslig, och blur-2xl ger ordentlig frost. */}
            <VaxUrNav
              id="mobilmeny"
              extraRef={menuRef}
              aria-label={t.nav.mainMenu}
              className="menu-drop absolute right-3 top-full z-40 mt-2 flex w-60 flex-col gap-1 rounded-2xl bg-white/65 p-2 shadow-xl ring-1 ring-gold-400/30 backdrop-blur-2xl backdrop-saturate-150 dark:bg-club-900/55 lg:hidden"
            >
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => menuLinkClass(isActive)}
                >
                  {t.nav[item.nyckel]}
                </NavLink>
              ))}
              {!authLoading && (
                <NavLink
                  to={accountTo}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => menuLinkClass(isActive)}
                >
                  {accountLabel}
                </NavLink>
              )}
            </VaxUrNav>
          </>
        )}
      </header>
      )}
      {/* Mobil: mindre luft + safe-area-marginal i botten så iPhones egna
          gränssnitt (verktygsfältet/hemindikatorn) aldrig täcker korten. */}
      {/* Säkra zoner: topp-insättningen ligger på sidhuvudet, botten här. Vänster/
          höger via max(1rem, inset) så innehållet aldrig hamnar under ett sidourtag
          eller rundat hörn i liggande läge — och aldrig mindre än den vanliga
          1rem-marginalen i stående (där sidoinsättningen är 0). */}
      <main
        className={
          immersive
            ? 'w-full'
            : 'max-w-3xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:py-8'
        }
      >
        {/* key per adress → innehållet tonar in vid varje sidbyte (page-in). */}
        <div key={location.pathname} className="page-in">
          {/* Sidorna laddas lat (route-baserad kod-uppdelning, konkurrensplanen
              Fas 0 c): varje sida är en egen JS-chunk som hämtas först när man
              går dit. Fallbacken visas de bråkdelar av en sekund det tar första
              gången — menyramen ovanför står kvar hela tiden. */}
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      {/* Sidfoten (faceliften 2026-08-02): klubbsignaturen ger varje sida ett
          golv — guldhårlinje + ordmärket i serifen, som kolofonen i en bok.
          Inte i spelvyn (immersiv) — där finns inget att scrolla förbi. */}
      {/* "Ny version finns"-raden: en diskret glaspill, samma material som
          mobilmenyn. Visas på ALLA sidor (även spelbordet — där är den extra
          viktig: gamla versionens sidor kan sluta gå att ladda). På lugna sidor
          laddar appen om själv (effekten ovan); annars väljer användaren när
          (en pågående giv ska aldrig kastas av en uppdatering). ✕ döljer raden
          för sessionen. Vid spelbordet ligger raden UPPTILL: i nederkant täckte
          den korten i handen (2026-11-12). */}
      {/* "Uppdatering vX.Y.Z" (ägarbeslut 2026-11-12): en gång per version, bara
          på lugna sidor. Väntar tills inloggningsläget är känt. */}
      {!authLoading && <NyhetsRuta pathname={location.pathname} signedIn={signedIn} />}
      {nyVersion !== null && (
        <div
          data-testid="ny-version"
          className={`fixed inset-x-0 z-50 flex justify-center px-4 ${
            immersive
              ? 'top-[calc(0.5rem+env(safe-area-inset-top))]'
              : 'bottom-[calc(0.75rem+env(safe-area-inset-bottom))]'
          }`}
        >
          <div className="flex items-center gap-3 rounded-2xl bg-white/75 px-4 py-2 shadow-xl ring-1 ring-gold-400/40 backdrop-blur-2xl backdrop-saturate-150 dark:bg-club-900/70">
            <span className="text-sm text-ink">{t.newVersion.available}</span>
            <button
              type="button"
              onClick={() => nyVersion.update()}
              className="focus-ring rounded-lg bg-emerald-600 px-3 py-1 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              {t.newVersion.update}
            </button>
            <button
              type="button"
              onClick={() => setNyVersion(null)}
              aria-label={t.newVersion.hide}
              className="text-sm text-ink-faint hover:text-ink"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      {!immersive && (
        <footer className="pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 px-4">
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-gold-400/60 to-transparent" />
            {/* "Est." (ägarbeslut 2026-08-02, valt framför "grundat"/"sedan"):
                klubbskyltarnas graverade stämpel — och behöver aldrig
                översättas när engelskan kommer (Fas 5).
                Länkarna har py-1.5 + lika stor negativ marginal (impeccable-
                provet 2026-10-27): träffytan växer från 15 till 27 px utan att
                raden flyttar sig. */}
            <p className="text-xs text-ink-muted">
              © <span className="font-brand text-sm">rebidz</span> · Est. 2026 ·
              <VersionsKnapp
                version={pkg.version}
                className="-my-1.5 inline-block py-1.5 underline underline-offset-2 hover:text-ink"
              />{' '}
              ·{' '}
              <NavLink to="/om" className="-my-1.5 inline-block py-1.5 underline underline-offset-2 hover:text-ink">
                {t.footer.about}
              </NavLink>{' '}
              ·{' '}
              <TyckTillKnapp className="-my-1.5 inline-block py-1.5 font-semibold underline underline-offset-2 hover:text-ink" />{' '}
              ·{' '}
              <NavLink to="/integritet" className="-my-1.5 inline-block py-1.5 underline underline-offset-2 hover:text-ink">
                {t.footer.privacy}
              </NavLink>{' '}
              ·{' '}
              <NavLink to="/villkor" className="-my-1.5 inline-block py-1.5 underline underline-offset-2 hover:text-ink">
                {t.footer.terms}
              </NavLink>
            </p>
          </div>
        </footer>
      )}
    </div>
  )
}
