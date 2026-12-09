// Om rebidz: appens förklarande sida för nya ögon. Nås från startsidans
// "Ny här?"-länk och sidfoten.
//
// Omskriven 2026-11-11 (nästa nivå etapp 2, inför klubbjakten): den förra
// versionen sa "ingen inloggning och inget konto" och nämnde varken
// tävlingarna, MP/IMP eller Spela med vänner — det nya användare faktiskt möter.
//
// Texten bor i språkkatalogen (t.about, språkplanen etapp 2). Meningar med
// fetstil eller länk mitt i går genom <Rik>, så de stannar hela i katalogen.

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Panel } from '../components/Panel'
import { TyckTillKnapp } from '../components/TyckTill'
import { useInstallera } from '../lib/installera'
import { useSprak, useT } from '../i18n/hooks'
import { Rik } from '../i18n/Rik'

/** Ett läge i listan: rubrik som länk + en rad om vad det är. */
function Mode({ to, title, children }: { to: string; title: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className="font-semibold text-accent underline-offset-2 hover:underline">
        {title}
      </Link>{' '}
      <span className="text-ink-soft">— {children}</span>
    </li>
  )
}

const LANK = 'text-accent underline'

export function Om() {
  const t = useT()
  const a = t.about
  // Filmen har svenskt tal: den visas bara på svenska tills en engelsk version
  // finns (språkplanen "Efteråt"). Pseudospråket räknas som svenska.
  const sprak = useSprak()
  const visaFilm = sprak === 'sv' || sprak === 'pseudo'
  // Installera-knappen visas bara där webbläsaren erbjuder installation.
  const { kan, installera } = useInstallera()
  return (
    <div className="space-y-6">
      <PageHeader title={a.title}>{a.intro}</PageHeader>

      {/* Filmen "Så funkar rebidz" (2026-12-09): en minut, stående, med tal.
          Ligger i public/video och precachas inte av service workern (bara
          js/css/html/bilder) — den hämtas först när någon trycker play. */}
      {visaFilm && (
        <Panel>
          <h2 className="mb-1 text-lg font-semibold">{a.filmHeading}</h2>
          <p className="mb-3 text-sm text-ink-soft">{a.filmText}</p>
          <video
            controls
            playsInline
            preload="none"
            poster="/video/sa-funkar-rebidz.jpg"
            aria-label={a.filmAria}
            className="mx-auto block aspect-[9/16] w-full max-w-[18rem] rounded-2xl bg-emerald-950 shadow-lg"
          >
            <source src="/video/sa-funkar-rebidz.mp4" type="video/mp4" />
          </video>
        </Panel>
      )}

      <Panel>
        <h2 className="mb-2 text-lg font-semibold">{a.firstHeading}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>
            <strong>{a.southBold}</strong> {a.southRest}
          </li>
          <li>
            <Rik
              text={a.systemText}
              delar={{
                system: <strong>{a.systemName}</strong>,
                lank: (
                  <Link to="/sa-bjuder-rebidz" className={LANK}>
                    {a.systemLink}
                  </Link>
                ),
              }}
            />
          </li>
          <li>
            <Rik text={a.tapText} delar={{ fet: <strong>{a.tapBold}</strong> }} />
          </li>
          <li>
            <Rik text={a.accountText} delar={{ fet: <strong>{a.accountBold}</strong> }} />
          </li>
        </ul>
      </Panel>

      <Panel>
        <h2 className="mb-2 text-lg font-semibold">{a.dailyHeading}</h2>
        <p className="text-sm text-ink-soft">{a.dailyText}</p>
        <ul className="mt-3 space-y-2 text-sm">
          <Mode to="/spela-kort/tavling" title={t.competition.names.mp}>
            {a.mpText}
          </Mode>
          <Mode to="/spela-kort/tavling?form=imp" title={t.competition.names.imp}>
            {a.impText}
          </Mode>
        </ul>
        <h3 className="mt-4 text-sm font-semibold text-ink">{t.competition.names.guld}</h3>
        <p className="mt-1 text-sm text-ink-soft">
          <Rik
            text={a.starText}
            delar={{
              lank: (
                <Link to="/spela-kort/tavling?form=guld" className={LANK}>
                  {a.starLink}
                </Link>
              ),
            }}
          />
        </p>
        <p className="mt-3 text-sm text-ink-soft">{a.afterText}</p>
      </Panel>

      <Panel>
        <h2 className="mb-2 text-lg font-semibold">{a.moreHeading}</h2>
        <ul className="space-y-2 text-sm">
          <Mode to="/spela-kort" title={t.nav.playHand}>
            {a.modePlayHand}
          </Mode>
          <Mode to="/spela-med-vanner" title={t.nav.playWithFriends}>
            {a.modeFriends}
          </Mode>
          <Mode to="/budtraning" title={t.nav.biddingPractice}>
            {a.modeBidding}
          </Mode>
          <Mode to="/motspel" title={t.nav.defensivePlay}>
            {a.modeDefense}
          </Mode>
          <Mode to="/budvisning" title={t.nav.watchBidding}>
            {a.modeWatch}
          </Mode>
          <Mode to="/budsystem" title={t.nav.biddingSystem}>
            {a.modeSystem}
          </Mode>
        </ul>
      </Panel>

      <Panel>
        <h2 className="mb-2 text-lg font-semibold">{a.tipsHeading}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>
            <Rik
              text={a.tipMenu}
              delar={{
                fet: <strong>{a.tipMenuBold}</strong>,
                lank: (
                  <Link to="/installningar" className={LANK}>
                    {t.nav.settings}
                  </Link>
                ),
              }}
            />
          </li>
          <li>
            <Rik text={a.tipReview} delar={{ fet: <strong>{a.tipReviewBold}</strong> }} />
          </li>
          <li>{a.tipSaved}</li>
          <li>
            {a.tipInstall}
            {kan && (
              <>
                {' '}
                <button type="button" onClick={() => void installera()} className={`${LANK} font-semibold`}>
                  {a.installNow}
                </button>
              </>
            )}
          </li>
        </ul>
      </Panel>

      <Panel>
        <h2 className="mb-2 text-lg font-semibold">{a.helpHeading}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>
            <Rik text={a.helpReport} delar={{ fet: <strong>{a.helpReportBold}</strong> }} />
          </li>
          <li>
            <Rik
              text={a.helpMissing}
              delar={{
                fet: <strong>{a.helpMissingBold}</strong>,
                lank: <TyckTillKnapp className={LANK}>{a.helpMissingLink}</TyckTillKnapp>,
              }}
            />
          </li>
        </ul>
      </Panel>
    </div>
  )
}
