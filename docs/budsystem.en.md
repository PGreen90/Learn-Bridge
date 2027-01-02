# Bidding System — 2 over 1 (2/1 GF)

> **The system book and source of truth.** This book defines everything rebidz
> bids. All content in the app (the Learn texts and the Bidding Practice
> exercises) is derived from it.

## 1. Overview
- **System:** Standard 2 over 1 game force (2/1 GF)
- **Base:** Natural bidding with 5-card majors, 1NT 15–17, weak two-bids
  (♦/♥/♠) and a strong, artificial 2♣. Conventions: Bergen raises, inverted
  minor raises, Stayman/transfers, splinters and slam tools (see §4–§8).

## 2. Notation standard
Every bid in a response sequence is labeled with three things:
- **Meaning** – what the bid promises (shape + strength)
- **Forcing level** – one of: Sign-off · Non-forcing · Invitational · Forcing (one round) · Game forcing · Slam interest
- **Convention** – the convention's name, or "natural"

Conventional bids are marked in the app with an alert marker (●) that shows the
meaning – like an alert at the table.

Abbreviations: **HCP** = high-card points · **GF** = game forcing ·
**M** = major (♥/♠) · **m** = minor (♣/♦).

## 3. Opening bids

| Bid | Min. length | Strength | Type / comment |
|---|---|---|---|
| **1♣** | 3+ | 12+ HCP | Natural (see the better-minor rule) |
| **1♦** | 3+ | 12+ HCP | Natural (see the better-minor rule) |
| **1♥** | 5+ | 11+ HCP | 5-card major — **11 HCP with a five-card major always opens** (seats 1–3, at any vulnerability) |
| **1♠** | 5+ | 11+ HCP | 5-card major — same rule |
| **1NT** | — | 15–17 HCP | Balanced. Conv: Stayman, Smolen, Jacoby, Minor Suit Stayman, Texas |
| **2♣** | — | 22+ HCP | Strong, conventional (forcing) |
| **2♦ / 2♥ / 2♠** | 6 | 6–11 HCP | Weak two-bids |
| **2NT** | — | 20–21 HCP | Balanced (may hold a 5-card major). Conv: **Puppet Stayman** (§4.3b), transfers, Texas, minor-suit ask, Gerber |
| **3♣ / 3♦ / 3♥ / 3♠** | 7+ | weak | Preemptive opening |
| **3NT** | 7+ (minor) | solid AKQ, no A/K outside | **Gambling 3NT** (§3.1) — alert |
| **4♣ / 4♦** | long suit | preempt | Natural preemptive opening |
| **4♥ / 4♠** | long suit | preempt (~7+ playing tricks) | Preempt to game |

**Quality upgrades of the notrump openings (total points).** A balanced hand
that is *better than its point count suggests* (many aces/controls, quality
suits, tens – measured as **starting points**) opens one level higher:
- **Good 14 → 1NT** (starting points ≥15 not vulnerable / ≥16 vulnerable, no 5-card suit).
- **Good 19 → 2NT:** a balanced 19-count with
  **starting points ≥20** (e.g. ♠AJ84 ♥AQJ9 ♦986 ♣AK – 3 aces + AK) plays like 20–21
  and opens **2NT** instead of one of a suit (where it might otherwise be passed out cheaply).
  Requires no 5-card suit (with one, the suit is better shown at the one level).

### Better-minor rule (1♣ vs 1♦, both 3+)
| Minor-suit shape | Open |
|---|---|
| 3–3 | **1♣** |
| 4–4 | **1♦** |
| 5–5 | **1♦** (so clubs can be bid naturally next time) |
| Unequal length | The **longer** minor |

### 6-5 (6-card minor + 5-card major)
The goal is to show **both** suits without being forced into a reverse you lack
the strength for:
- **Minimum (12–15 HCP): open the MAJOR** (the 5-card suit). With a minimum hand
  you cannot open the minor and then reverse into the major (a reverse promises extra).
- **16+ HCP: open the MINOR** (the 6-card suit) and then **reverse** into the major –
  this shows 6-5 with extra strength.
- A really strong 6-5 that meets the **2♣ substance requirements** (§4.4: 9/9½ playing
  tricks + sure tricks) opens **2♣** (close to game on its own), regardless of the above.
- **The rebid:** the reverse comes in all three
  response paths — after responder's one-level suit (2♥/2♠), after a 2/1 GF
  (the major is shown naturally) and **after the 1NT response** (rebidding 3m
  would hide the major — but 1NT denies only a 4-card
  major, so the 5-3 fit is found precisely through the reverse). The pattern is rare
  at the table.

### Light openings in third and fourth seat
When partner has already passed, the opening requirements are lower (the response is limited and
**Drury** §6.7 protects the partnership from getting too high):
- **3rd seat:** open **1♥/1♠ light with 10–11 HCP** (11 required when vulnerable) if the
  major is **good**: 5+ cards with **≥2 top honors (A/K/Q)** – the same
  quality measure as the Rule of 2-3-4. The point is lead direction + disruption.
  **Never** a light opening in a minor, **never** a light 1NT. After a light opening
  opener signs off (the Drury rebid 2M = "light opening").
- **4th seat – the Rule of 15 (Pearson):** with a marginal hand (9–11 HCP):
  **HCP + number of spades ≥ 15 → open**, otherwise **pass the deal out**. The spades
  decide who wins the partscore battle. No preempt/weak two in 4th seat
  below opening strength – there is no one left to preempt.
Source: bridgebum.com (Pearson points; third seat openings).

**The preempter stays silent until partner has bid** (owner decision 2026-12-21,
bug report #173): whoever opened with a weak two or a preempt at the three or
four level has described the hand and knows nothing about partner's. As long as
partner has only passed, the preempter does not bid again on their own — neither
a double nor a new bid. Partner, who knows both hands, decides. Once partner has
bid something (a raise, an ask, a double, a redouble) the opener is back in.

### 3.1 Gambling 3NT
**The 3NT opening is Gambling** — not a big balanced hand (25–27 opens
2♣ and rebids 3NT, §4.4). The style is the **aggressive** one (of the three
variants on bridgebum: aggressive / moderate / conservative):
- **Solid 7+ minor** headed by **A, K and Q** — partner counts 7 (or 8)
  tricks exactly.
- **No ace or king** in any other suit (queens and jacks are allowed).
- **No void, no 4+ side suit.**
- **Same meaning in all four seats** — fourth seat too (simpler for bots and
  humans than a special rule).
- Alertable. The explanation does not reveal **which** minor it is.

**Responder's bids** (responder doesn't know which minor partner has):
| Response | Meaning |
|---|---|
| pass | stoppers in both majors and in one minor; the other minor is stopped **or short (≤ 3 cards — then it is almost certainly partner's)**. 3NT stands. |
| 4♣ | **pass or correct**: lacks stoppers for 3NT. Opener passes with clubs, corrects to 4♦ with diamonds. Alert. |
| 4♥ / 4♠ | natural: good 6+ suit (≥ 2 of A/K/Q), to play |
| 5♣ | **pass or correct at game level**: 3+ cards in both minors and ≥ 3 sure tricks (opener's 7 + ours ≈ 11) but a hole for 3NT. Opener passes / 5♦. Alert. |
| 4NT | quantitative slam invitation — no response scheme yet; opener passes for now |

One unstopped suit is enough for 4♣ even with 12 HCP (aggressive style: the opponents run
the suit). If responder has 4+ cards in the unstopped minor it is hardly
partner's → 4♣. **Opener** corrects 4♣→4♦ / 5♣→5♦ with diamonds, passes with clubs
and passes partner's 4M.

**Defense against their Gambling 3NT (v1):** natural 4♥/4♠ with a good 6+ suit (≥ 2 of
A/K/Q) and opening strength (12+ HCP), otherwise pass — in the direct seat and in
the balancing seat.

**Deliberately outside v1:** the 4♦ slam ask (singleton ask),
opener's responses to quantitative 4NT, Klinger's defense (X = penalty, 4♣/4♦ = takeout
for the majors with preference for ♥ and ♠ respectively), and the 2♣ route's suit slam when opener
has a balanced 25+ opposite a positive suit response.

*Examples:* ♠84 ♥Q2 ♦AKQ9763 ♣53 → **3NT** · ♠5 ♥J83 ♦J4 ♣AKQT872 → **3NT** ·
♠A4 ♥73 ♦AKQ8752 ♣9 → **1♦** (outside ace) · ♠84 ♥42 ♦73 ♣AKJT763 → **3♣**
(preempt — not solid, the queen is missing). Source: bridgebum.com (Gambling 3NT; Schenken
1968).

## 4. Responses & continuations
### 4.1 Responses to 1♥ / 1♠
*(Unpassed hand, no interference. Passed hand/Drury and competition are covered later.)*

**Principles for raises (Bergen + splinters):**
- With **exactly 4 trumps** and no short suit, **Bergen raises** are used at
  the 3-level (standard): **3♣** = 7–9 HCP (constructive), **3♦** = 10–12 HCP
  (limit/invitational), **3 of the major** = 0–6 HCP (preemptive). Based on the
  Law of Total Tricks (9 trumps → the 3-level).
- With **3-card** support: simple raise to the 2-level (6–9 HCP). With **10–11 HCP**
  the hand goes through the semi-forcing 1NT and then bids **2 of the major** at
  its next turn (= exactly 10–11, three trumps; "advance slowly").
  With **12+** it bids Jacoby 2NT directly (below). Bergen requires exactly 4 trumps.
- **Jacoby 2NT** = GF raise, **3+ trumps, 12+ HCP**, no **splinter-worthy**
  short suit — unless the hand is too strong for the splinter: **14+ HCP with a
  singleton** responds Jacoby (the splinter cap below). This also covers GF hands
  whose only shortness is a **singleton A/K**
  (see the splinter rule below), and 3-card support with game values even with
  a 5-card side suit of your own (2/1 remains for hands without three-card support).
- **Balanced invitation without support** (≈11–12 HCP, at most 3-card trump) goes
  through the semi-forcing 1NT and then 2NT at the next turn – a direct 2NT is Jacoby.
- **Splinter** (4+ support + short suit, 12+ support points, **at most 13 HCP**, GF) is shown with the **ambiguous
  splinter**: the unused 3-level bid (**3♠** over 1♥, **3♥** over 1♠).
  Shows a singleton *or* a void; opener asks with a relay and responder
  reveals the short suit (see below). A direct jump to 4♣/4♦ in a new suit
  is no longer used as a splinter.
- **Never splinter with a singleton A/K**:
  the splinter's message is "devalue your honors in my short suit — count
  ruffing values". With a singleton A/K that is false: the honor takes a trick, and
  partner's valuation goes wrong in both directions. Such hands respond **Jacoby
  2NT** instead. A singleton **queen** may be splintered (it rarely takes a trick
  by itself), and a **void** is always splintered.
- **The splinter cap: 13 HCP** (sources: bridgebum and Wikipedia — the splinter
  is the *limited* hand's bid). The splinter describes the hand in a single bid
  and leaves the evaluation to opener. With **14+ HCP and a singleton** responder
  wants to steer toward slam personally and responds **Jacoby 2NT**. The cap
  applies to the singleton — a **void is splintered at any strength**, because
  4NT is unreadable with a void and Exclusion (§6.5) only grows out of the
  splinter sequence. *♠KQ95 ♥KQ73 ♦8 ♣K842 (13 HCP) → 3♠ over 1♥; with ♣KJ42
  (14 HCP) → 2NT.*
- **Weak jump shift 1♥–2♠**: **6+ spades, 5–8 HCP and
  at most two hearts** → 2♠. The preempt says "short in your suit", shuts West out of
  a balancing 1-level overcall and is to play: opener goes on only
  with **16+ and three spades** or **18+ starting points with two** (4♠), otherwise Pass.
  With 9+ HCP, three hearts or shorter spades the hand responds as before 1♠
  (forcing one round) / 2♥. Over 1♣/1♦ there is still no weak jump shift (§4.2).

- **The 6 HCP response floor has one exception for shortness in partner's suit:**
  **exactly 5 HCP, a five-card major that can be bid at the one level and a
  singleton or void in partner's opening suit** responds (1♥–**1♠**; over 1♣/1♦
  1♥ or 1♠, §4.2). A pass would otherwise leave partner in his suit opposite
  shortness, and it is responder's only chance to show the suit.
  *♠K8752 ♥9 ♦8764 ♣Q103 → 1♠ over 1♥.* Two cards in partner's suit, only four
  cards in the major, or 4 HCP → Pass as before.

#### Responses to 1♥
| Response | Meaning | Forcing level | Convention |
|---|---|---|---|
| 1♠ | 4+ ♠, 6+ HCP | Forcing (one round) | natural |
| 1NT | 6–11 HCP, no 2/1 (incl. 3-card support with 10–11) | Semi-forcing | Semi-forcing 1NT ● |
| 2♣ / 2♦ | new suit 4+ (usually 5+), 12+ HCP, without 3-card support | Game forcing | 2-over-1 GF |
| 2♥ | 3-card support, 6–9 HCP | Non-forcing | natural (simple raise) |
| 2♠ | 6+ ♠, 5–8 HCP, at most two ♥ — preemptive | Sign-off/preempt | weak jump shift |
| 2NT | 3+ support, 12+ HCP (with four trumps and a singleton: 14+ HCP) | Game forcing, slam interest | Jacoby 2NT ● |
| 3♣ | 4 trumps, 7–9 HCP (constructive) | Invitational | Bergen ● |
| 3♦ | 4 trumps, 10–12 HCP (limit) | Invitational | Bergen ● |
| 3♥ | 4 trumps, 0–6 HCP (preemptive) | Sign-off/preempt | Bergen preemptive raise ● |
| 3♠ | 4+ support, singleton (not A/K) with at most 13 HCP, or void (unknown suit) | Game forcing | Ambiguous splinter ● |
| 3NT | 13–15 HCP, balanced, exactly 2 ♥, no side suit | Sign-off | natural (to play) |
| 4♥ | 4+ support, at most 10 HCP – preempt to game | Sign-off | natural |

#### Responses to 1♠
| Response | Meaning | Forcing level | Convention |
|---|---|---|---|
| 1NT | 6–11 HCP, no 2/1 (incl. 3-card support with 10–11) | Semi-forcing | Semi-forcing 1NT ● |
| 2♣ / 2♦ / 2♥ | new suit 4+ (usually 5+), 12+ HCP, without 3-card support | Game forcing | 2-over-1 GF |
| 2♠ | 3-card support, 6–9 HCP | Non-forcing | natural (simple raise) |
| 2NT | 3+ support, 12+ HCP (with four trumps and a singleton: 14+ HCP) | Game forcing, slam interest | Jacoby 2NT ● |
| 3♣ | 4 trumps, 7–9 HCP (constructive) | Invitational | Bergen ● |
| 3♦ | 4 trumps, 10–12 HCP (limit) | Invitational | Bergen ● |
| 3♥ | 4+ support, singleton (not A/K) with at most 13 HCP, or void (unknown suit) | Game forcing | Ambiguous splinter ● |
| 3♠ | 4 trumps, 0–6 HCP (preemptive) | Sign-off/preempt | Bergen preemptive raise ● |
| 3NT | 13–15 HCP, balanced, exactly 2 ♠, no side suit | Sign-off | natural (to play) |
| 4♠ | 4+ support, at most 10 HCP – preempt to game | Sign-off | natural |

**Continuation after the semi-forcing 1NT:** Opener may pass with a minimum
balanced hand. If responder then bids a new suit, it promises 5+ cards and
**denies** support for opener's suit(s).

**Responder's second bid after 1M–1NT–2x (new suit):**
| Responder's bid | Meaning |
|---|---|
| Pass | weak hand — "may stop" in opener's second suit, even in a 5-2 fit (no 2M preference with a doubleton) |
| 2M | **exactly 10–11 with three trumps** ("advance slowly"; 12+ would have bid Jacoby directly). Opener bids 4M with **15+ with shape** (Bergen points: HCP plus length and shortness), otherwise Pass — so 12 HCP with 5-4-2-2 is enough. The measure is **support points** — the same measure that chose the 1NT route on the first response: a hand that went through 1NT with three trumps ALWAYS completes the raise |
| 2NT | 11–12 balanced without support, invitational |
| new suit at the 2-level | 5+ (usually 6), weak, to play |
| new suit at the 3-level | 6+, 10–11, invitational |
| **4 of opener's second suit, a minor** (1♠–1NT–2♦–**4♦**) | **double fit:** three trumps + 4+ in the suit with a **first- or second-round control** (ace, singleton, void or KQ) — game forcing with the major as trumps |

Opener over the double fit: **4M** with a minimum (or with no control bid
below game); with **15+ and a real heart control** below 4♠ → **4♥**
(control bid). Responder (10–11) then bids 4M — no slam interest.

**Responder's new suit at the 3-level after 1M–1NT–2x** (e.g.
1♠–1NT–2♠–3♥, 1♠–1NT–2♣–3♦, 1♥–1NT–2♦–3♣):
**6+ cards, 10–11 HCP, natural invitation, non-forcing, denies 3-card support** for
opener's major (with 3-card support the limit raise 3M takes precedence). Weaker
6-card hands bid the suit at the 2-level if there is room (weak, 5+; §5.1 above),
otherwise preference/Pass — so the 3-level bid is a jump when the suit would have
fit at the 2-level (1♠–1NT–2♣–**3♥**) and the cheapest bid when it would not
(1♠–1NT–2♠–3♥). Opener's responses:

| Opener's response | Meaning |
|---|---|
| Pass | minimum (12–13) with tolerance (2+ cards in responder's suit) |
| 3M | correction: 6+ in own suit without tolerance (at most one) — non-forcing |
| 4 of responder's major | maximum (14–15) with 3-card support or a good doubleton (A/K/Q) |
| 3NT | maximum (14–15) with stoppers in the two unbid suits |
| 5 of responder's minor | maximum with 4-card support when stoppers for notrump are missing |

Responder passes opener's response.

#### Simple raise (1♥–2♥ / 1♠–2♠) — Bergen game try
Responder's simple raise shows 3-card support, 6–9 HCP. If opener wants to make a
**game try**, opener bids **2NT** (artificial, forcing, ≈ 15–17 HCP / 6 losers)
and asks responder to describe the hand. This replaces help-suit game tries after the
simple raise – it is responder, not opener, who describes.

| Responder's answer | Meaning |
|---|---|
| 3 of a new suit | singleton/void in that suit, minimum (6–7 HCP) |
| 3 of trumps | flat 4-3-3-3 type, minimum (6–7 HCP) |
| 3NT | flat hand, maximum (8–9 HCP) |
| 4 of trumps | maximum (8–9 HCP), unbalanced (short suit but no room to show it) |

Opener then places the contract: Pass / 3 of trumps with a minimum opposite a poor
fit, otherwise game. A singleton/void opposite opener's weak suit increases the
value; honors opposite responder's short suit are wasted.

#### Bergen — opener's continuation
- After **3♣** (7–10): minimum → 3 of the major (responder passes). With extra
  strength, a game try via a new suit at the 3-level; with enough → game directly.
- After **3♦** (10–12): a minimum may stop in 3 of the major; otherwise game.
  Slam interest → cuebid.
- After the **preemptive raise** (3 of the major): Pass with < ~18 HCP, otherwise game.

#### Ambiguous splinter — relay and slam evaluation
Responder's splinter shows 4+ trumps, a short suit (singleton or void) and game
values — with a singleton at most 13 HCP (the cap above), with a void any
strength (GF). Opener asks for the short suit with a relay – or jumps directly
to game in trumps if the hand is unsuitable for slam (sign-off). The short suit
is never a singleton A/K (the splinter rule above — those hands respond Jacoby 2NT),
so opener's devaluation below stands on firm ground.

*After 1♥–3♠:* opener bids **3NT (relay)**; responder shows the short suit:

| Answer | Short suit |
|---|---|
| 4♣ | short ♣ |
| 4♦ | short ♦ |
| 4♥ | short ♠ |

*After 1♠–3♥:* opener bids **3♠ (relay)**; responder shows the short suit in
**pure steps** (lowest possible all the way = most room for control bids):

| Answer | Short suit |
|---|---|
| 3NT | short ♣ |
| 4♣ | short ♦ |
| 4♦ | short ♥ |

**The continuation:** opener starts the cuebidding round (§6.2) with the
cheapest control bid below game, or signs off in 4M — at once when the hand
is full of honors opposite the shortness (K/Q/J there are discounted; a minimum left →
4M). Responder (the captain, 12+) counts support points against opener's shown
minimum of 12: cuebids back freely, asks with 4NT with 31+ over opener's 4M sign-off
(5M is never an invitation), otherwise game.

**The keycard ask in the splinter sequence is about the opening suit** — also when
opener takes over and asks right after the short-suit answer. The splinter, the
relay and the short-suit answer are artificial and are never "the last suit bid"
(§6.1). *1♥–3♠–3NT–4♦–**4NT** asks in hearts.*

**If they double in the splinter sequence** (the splinter, the relay or the short-suit
answer), we continue as if the double had not happened: the trumps are
already agreed and the short suit is never a suit to raise.
*1♥–3♠–3NT–4♦–(X)–**4♥** with ♠AKQ ♥AT732 ♦Q753 ♣7.*

**Slam evaluation (the key):** *devalue honors opposite the short suit.*
A king or queen opposite a singleton/void is almost worthless ("wasted"); aces and
small cards opposite shortness are gold. If the hand is free of waste and strong enough →
**cuebid** controls upward (lowest first-round control first) and then
**1430 RKC Blackwood**. If the hand is full of honors opposite the shortness → stop in
game.

#### Jacoby 2NT — continuation
Responder's **2NT** = **3+ trumps, 12+ HCP**, GF, no splinter-worthy short suit
— or 14+ HCP with a singleton, too strong for the splinter.
Opener's rebids below assume at least three trumps with partner.

**Opener's rebids** (priority: 5-card side suit → short suit → 3NT → 4 of
trumps → 3 of trumps):

*After 1♥ (♥ trumps):*
| Rebid | Meaning |
|---|---|
| 3♣ / 3♦ / 3♠ | short suit (singleton or void) in the bid suit |
| 3♥ | 16+ HCP, slam interest, asks responder to continue |
| 3NT | 14–15 HCP, balanced |
| 4♣ / 4♦ | 5+ cards in the suit |
| 4♥ | minimum 12–14 HCP, balanced – sign-off |

*After 1♠ (♠ trumps):*
| Rebid | Meaning |
|---|---|
| 3♣ / 3♦ / 3♥ | short suit (singleton or void) in the bid suit |
| 3♠ | 16+ HCP, slam interest, asks responder to continue |
| 3NT | 14–15 HCP, balanced |
| 4♣ / 4♦ / 4♥ | 5+ cards in the suit |
| 4♠ | minimum 12–14 HCP, balanced – sign-off |

- **Singleton vs void:** the short-suit bid at the 3-level shows a singleton *or*
  a void. A void is shown by bidding **4 of the same suit at the next turn**.
- **Side-suit quality:** at least one top honor (ace or king) in the 5-card
  side suit shown – otherwise prefer to show the short suit.
- **Responder's continuation:** after a 3-level rebid, a new suit (not
  trumps) shows a **first-round control** (ace or void) – cuebidding upward toward slam.
- **Responder counts HCP opposite 3♥/3♠**: when opener has shown 16+ with 3 of
  the trump suit, responder decides on **HCP** whether to ask for keycards —
  15+ HCP asks with 4NT (15 + 16 = 31), 12–14 signs off in **4M**. The sign-off
  says "I cannot ask"; opener then takes over with their own HCP + responder's
  shown 12 (§6.2). So a singleton A/K is not counted twice (HCP and shortness).
  Exception: a small singleton or a void counts as usual in the support points.
  *♠K ♥J1083 ♦875 ♣AKJ43 (12 HCP): 1♥–2NT–3♥–3♠–4♦–**4♥**.*
- **A singleton ace or king earns no shortness points**: the same principle
  applies opposite opener's other rebids (4M, side suit, short suit, 3NT). There
  responder counts support points as usual, but a singleton A/K earns nothing
  for the shortness — the card is already counted in HCP. Doubletons, a small
  singleton, a void and length count as before. *♠QJ7 ♥Q10842 ♦AQ94 ♣A (15 HCP):
  1♥–2NT–4♥–**pass** (16 + 12 = 28; formerly 19 + 12 = 31 → 4NT).*
- **Passed hand / competition:** covered in later sections (passed hand: **the whole
  response structure in §6.7** — Jacoby/Bergen/splinters OFF, Drury on support points,
  2NT a natural invitation; after a takeout double: Jordan 2NT = limit raise). **A passed
  hand's 1NT is semi-forcing as before**: natural 6–11, non-forcing, opener may pass
  with a minimum balanced hand (§5.1). The only difference from an unpassed hand is that
  1NT cannot hide a 3-card limit raise — that goes through Drury (§6.7).

**The opponents overcall Jacoby 2NT.** The game force stands: neither partner
stops below 4M. Whoever is to act below game bids **4M** — opener directly over
the overcall, responder if opener passed, opener again if responder only bid 3M.
*1♥–2NT–(3♦)–**4♥**.* What pass, double and a new suit should show with extra
strength has not been decided yet.

### 4.2 Responses to 1♣ / 1♦
*(Unpassed hand, no interference. Passed hand: see "Passed hand" at the end of the section;
competition is covered later.)*

The opening promises 3+ cards (sometimes "short" via the better-minor rule) and 12+ HCP.

**Principles:**
- **Bid your longest suit first.** With only 4-card suits (or a 5-card
  MAJOR) a 4-card major is bid cheapest at the 1-level (forcing one round) — "4-card suits
  up the line".
- **Over 1♦ with game-forcing values (12+): a 5-card club suit comes BEFORE a 4-card major.**
  12+ HCP + 5-card clubs + a 4-card major → **2♣** (2-over-1 GF), which establishes the game
  force at once; the major is shown in the next round. The choice is between a 4-card suit at
  the 1-level and a 5-card suit at the 2-level: **9–11 HCP** chooses the 1-level (keep it low),
  **12+ HCP** chooses the 5-card suit. Applies **only over 1♦** — over 1♣ the
  longer diamond suit is shown cheaply at the 1-level (1♦), so there the major is bid up as usual.
  (This is standard 2/1.) **The major is then shown in the
  rebid** (§5.3): after e.g. 1♦–2♣–2♦ responder bids the
  4-card major naturally below 3NT, so a 4-4 fit is never buried in notrump —
  but only when the major is the auction's *third* suit (if three suits have already
  been bid, the bid is fourth suit forcing, §6.6, with a conventional meaning).
- **1NT** is natural and **non-forcing** (6–10 HCP), denies a 4-card major.
- **Raises are inverted:** 1m–2m = **strong** (10+ HCP, forcing, 4+ support, no
  4-card major); 1m–3m = **weak preempt** (0–6 HCP, 5+ support). The weak hand
  preempts at once, the strong hand stays low to have room to explore.
- A new suit at the 2-level without a jump = **2-over-1 GF**.
- **2-over-1 comes before the inverted raise**: with **12+ HCP and 5+ cards in the other
  minor** that suit is bid (2♣/2♦, game forcing) even with 4+ support — establishing
  the game force matters more than showing the fit; once we are game forcing there is
  time to show suits later. The support is shown in the next round (§5.3). The inverted
  raise keeps the 10–11 hands and the game-going hands without a 5-card suit of their own.
- **Weak jump shift abolished**. A weak
  6-card major **does not jump** to 2♥/2♠ – when partner has opened,
  responder keeps the bidding low and bids the major cheapest at the **1-level** (1♥/1♠,
  forcing one round) so that partner has room to describe the hand (a jump takes away e.g.
  1NT). With a really weak hand responder then rebids the suit cheaply / passes.
  (There was already no weak jump shift into the other minor either – a weak
  6-card club suit over 1♦ bids 1NT.)
- **1♦–3♣ = seven or more clubs, below game forcing**. With seven clubs notrump is
  the wrong contract (extreme shape and long clubs can play very badly in notrump),
  and 2♣ is game forcing (12+). So the hand gets a bid of its own: **3♣**, at most
  11 HCP, no 4-card major, **to play — opener passes**. Six clubs bid 1NT as before.
  *1♦–(P)–**3♣** with ♠987 ♥Q96 ♦— ♣AQJ8742 (9 HCP).*
- The "gap hand" 7–9 HCP with support but no major: bid **1NT** (the inverted
  raise requires 10+).

#### Responses to 1♣
| Response | Meaning | Forcing level | Convention |
|---|---|---|---|
| 1♦ | 4+ ♦, 6+ HCP | Forcing (one round) | natural |
| 1♥ / 1♠ | 4+ suit, 6+ HCP | Forcing (one round) | natural (4-card suits up the line) |
| 1NT | 6–10 HCP, balanced, no 4-card major | Non-forcing | natural |
| 2♣ | 4+ ♣, 10+ HCP, no 4-card major (not 12+ with 5+ ♦ → 2♦) | Forcing (one round) | Inverted minor ● |
| 2♦ | 4+ (usually 5+) ♦, 12+ HCP | Game forcing | 2-over-1 GF |
| 2NT | 11–12 HCP, balanced, stoppers, no 4-card major | Invitational | natural |
| 3♣ | 5+ ♣, 0–6 HCP | Sign-off/preempt | Inverted minor, weak ● |
| 3NT | 13–15 HCP, balanced | Sign-off | natural (to play) |

#### Responses to 1♦
| Response | Meaning | Forcing level | Convention |
|---|---|---|---|
| 1♥ / 1♠ | 4+ suit, 6+ HCP | Forcing (one round) | natural (4-card suits up the line) |
| 1NT | 6–10 HCP, balanced, no 4-card major | Non-forcing | natural |
| 2♣ | 4+ (usually 5+) ♣, 12+ HCP — **comes before a 4-card major** | Game forcing | 2-over-1 GF |
| 2♦ | 4+ ♦, 10+ HCP, no 4-card major (not 12+ with 5+ ♣ → 2♣) | Forcing (one round) | Inverted minor ● |
| 2NT | 11–12 HCP, balanced, stoppers, no 4-card major | Invitational | natural |
| 3♦ | 5+ ♦, 0–6 HCP | Sign-off/preempt | Inverted minor, weak ● |
| 3♣ | **7+ ♣**, at most 11 HCP, no 4-card major | To play | natural |
| 3NT | 13–15 HCP, balanced | Sign-off | natural (to play) |

#### Inverted minor raises — opener's continuation
After the **strong raise** (1m–2m, forcing) the partnership is usually looking for **3NT**.
Opener describes (graded):

| Rebid | Meaning |
|---|---|
| new suit | **real stopper** (A, Kx, Qxx, J10xx) in the suit, 12+, forcing – looking for 3NT |
| 2NT | balanced 12–14 HCP **with stoppers in ALL unbid suits**, no game ambitions (non-forcing) |
| 3 of the minor | **minimum 12–14** with no stopper to show (non-forcing) |
| 3NT | balanced 18–19 HCP, to play |

Refinements:
- **A "stopper" is an honor stopper**, never just length — ♠9642 is not a spade stopper.
  The cheapest stopper suit is bid first (up the line).
- **2NT promises stoppers in all unbid suits**: a
  balanced 12–14 without a stopper in a side suit (e.g. ♦762) does NOT bid 2NT — then
  the bid lies about notrump suitability and the pair goes down in 3NT even though the club fit was there.
  Without full stopper coverage opener instead shows a suit in which opener HAS a stopper
  (the stopper showing), so the pair sees where it leaks and stops in the minor.
- **3 of the minor is strictly 12–14.** A hand with **15+** ALWAYS makes a forcing bid: if there is
  no real side stopper, the best side suit is bid anyway (the "phantom stopper",
  standard practice — the same bid as the stopper showing, partner cannot tell them
  apart; the strength is shown instead in the next bid, see the brake below). So a strong
  hand can never die in 3m, and games on 25+ HCP are not passed out.
- **Responder's brake:** the stopper showing promises only 12+. With the minimum raise
  (10–12) responder answers **3m = "just a minimum"** (non-forcing). Opener passes
  with 12–14 (the partscore stands) but **pushes on with 15+**: 3NT when the hand
  covers all three side suits, otherwise a second stopper showing below 3NT if there is
  room, otherwise 5 of the minor. A **14-count with a singleton/void** in a side suit is **upgraded
  to push on** (ruffing value in the known 9-card fit; singleton +2, void +4 —
  doubleton and trump length do not count); a flat 14-count passes. After a second stopper showing responder bids 3NT when
  the rest is covered, otherwise 5 of the minor. With 13+ responder does not brake but
  goes on toward game directly (3NT when the other side suits are covered, otherwise
  5 of the minor). So the strength is shown honestly in two steps — just as real partnerships do.

**The slam zone (the cuebidding round, §6.2):** with the minor fit agreed and slam arithmetic
(the captain's hand + opener's shown minimum ≥ 30) the control bids are made — but
**only ABOVE 3NT**: below 3NT new suits are stopper-showing, above 3NT
control bids, so the two bidding languages never collide. If the captain has **no
control bid to show** above 3NT (or is clearly in the push-on zone) the captain bids
**4m = trump agreement (forcing)** with 31+ combined against opener's shown minimum:
opener shows the cheapest control, the captain asks
4NT or stops in 5m. *1♣–2♣–3NT–**4♣**–4♦ …*
The **weak raise** (1m–3m) is a sign-off – opener passes without extra
strength.

**Interference over the inverted raise — 1m–2m–(2-level overcall).**
The raise was forcing, so the pair never sells out to the
overcall. Opener chooses:

| Opener's bid | Meaning |
|---|---|
| Pass | **Forcing.** Minimum (12–13) without a stopper in their suit, without a new four-card suit and without a fifth card in the minor. Asks: "if you have a stopper, we play notrump". |
| X | The same hand type but stronger (14–15). **Not penalty.** |
| 2NT / 3NT | Stopper in their suit: 12–15 / 16+. |
| new suit | Natural four-card suit alongside five in the minor, forcing one round. |
| 3m | Five cards, 12–15, non-forcing. |
| 3 of their suit | Game forcing: 16+ and 5+ in the minor. |
| jump in a new suit | **Control bid** (short suit): 16+ with a long minor and slam interest — when notrump does not look like the final contract. |

**Responder after Pass or X never passes:** with a stopper 2NT (10–12) or 3NT
(13+); without a stopper 3m (minimum) or 3 of their suit (13+, game forcing).
Opener raises 2NT to 3NT with the X hand (14–15) and passes otherwise; 3m stands.

**After the control jump** responder shows the cheapest control (ace, king
or short suit) below 5m — with no control, 5m — and opener asks with 4NT (1430,
the minor as trumps) when all side suits are controlled, otherwise 5m. With all
five keycards the 5NT king ask follows as usual (§6.3).

**Responder after opener's new suit:** four-card
support raises — in a major to game with 13+, otherwise a simple raise (10–12). Three
cards are never raised. Without four cards the same ladder applies as after Pass and X: with
a stopper 2NT (10–12) or 3NT (13+), without a stopper 3m or 3 of their suit (13+).

**The game force stands.** After 3 of their suit (from opener or responder)
partner bids 3NT with a stopper, otherwise 4m — and 4m is never passed: the one who
created the force bids 5m.

| North | East | South | West |
|---|---|---|---|
| 1♣ | Pass | 2♣ | 2♥ |
| **4♦** | Pass | **4♠** | Pass |
| **4NT** | Pass | 5♠ | Pass |
| **5NT** | Pass | 6♦ | Pass |
| 7♣ | | | |

*North ♠J64 ♥AKJ ♦— ♣AK97643 (16 HCP), South ♠AT8 ♥T2 ♦AKQ3 ♣QJT5 (16 HCP); North
dealer, E-W vulnerable.* South's 5♠ shows two keycards and the trump queen, 6♦ the king of diamonds —
with the king of hearts the pair holds three of the four kings. Not yet decided: overcalls at
the 3-level and their double of the raise.

**3NT or 5 of the minor? (the stopper exchange).** A 2/1 pair
prefers 3NT (fewer tricks), but only when the pair together can **stop all four
suits**. If the stoppers are not enough, the pair plays the **minor-suit game 5♣/5♦** instead
of gambling on a notrump that fails on the opening lead:
- **Responder's first choice:** a balanced game-going hand (13–15) with a minor fit but
  a **really weak suit** (e.g. ♠xx or ♥xxx without an honor) does **not bid 3NT
  directly** – it goes the inverted 2m route and explores stoppers. If all
  suits are stopped, 3NT is bid as before.
- **After opener's minimum (3 of the minor, no stopper):** with game-going strength (13+) and
  an **unstopped major** responder goes to **5 of the minor** (3NT is unsafe); if both
  majors can be stopped, 3NT is bid. With only an invitation (10–12), 3 of the minor is passed.
- **After opener's stopper showing:** if the remaining side suits are covered → 3NT,
  otherwise **5 of the minor**.

#### Passed hand — inverted is OFF
When **responder is a passed hand** (partner opens 1♣/1♦ in 3rd/4th seat) there is
no force to preserve: 2-over-1 does not exist (a game force cannot exist from a
passed hand) and the inverted raise has nothing to explore with. The raise
is therefore **simple**, and **opener (the 1♣/1♦ bidder) decides whether the bidding goes
on**. The other responses (1-level suit "4-card suits up the line", 1NT 6–10 without support, 2NT
11–12 balanced without support) are as for an unpassed hand.

| Response (passed hand) | Meaning | Forcing level |
|---|---|---|
| 2♣ / 2♦ (raise) | **6–11 HCP, 4+ support, no 4-card major** — simple raise | Non-forcing |
| 3♣ / 3♦ (jump raise) | **under 6 HCP, 5+ support** — weak, shapely, competitive | Sign-off/preempt |
| 2♦ over 1♣ / 2♣ over 1♦ | natural, 5+ in the suit, non-forcing | Non-forcing |

**Opener's continuation after the simple raise** (the same stopper language as
after the inverted raise, but measured against 6–11 instead of 10+):

| Rebid | Meaning |
|---|---|
| Pass | 12–14 — the partscore stands |
| 2NT | balanced 15–17, **invitation** to 3NT (responder goes on with 9+) |
| new suit | 15+, **real stopper** in the suit (A, Kx, Qxx, J10xx), looking for 3NT — forcing one round; with no real stopper the best side suit is bid ("phantom stopper", as in the inverted raise) |
| 3NT | 18+ with stoppers in all three side suits, to play |

**Responder's answer:** to 2NT → 3NT with 9+, otherwise Pass. To the stopper showing →
**3NT with 10+ and stoppers in the remaining side suits**, otherwise **3 of the minor =
brake** (non-forcing) — even with 10–11 without stoppers, since 5 of the minor on 25 HCP is too thin;
it is opener who pushes on. **Opener's third bid after the brake:** 15–17 →
Pass; **18+** pushes on — 3NT when the hand covers all three side suits,
otherwise a second stopper showing below 3NT if there is room, otherwise 5 of the minor. After the
second stopper showing responder bids 3NT when the rest is covered, otherwise 5 of the minor.
Passed hand → never slam.

### 4.3 Responses to 1NT (15–17 HCP, balanced)
*(Uncontested. Competition is covered later.)*

> **The notrump system always applies — even when you bid 1NT yourself.**
> If you make the notrump opening yourself in the bidding box, instead of the bid
> rebidz would have chosen, all of §4.3/§4.4 still applies: partner responds with
> Stayman/transfer/Texas/Minor Suit Stayman or the NT steps, and opener makes the
> normal rebid. The meaning of the response is read from the **bid**, never from
> partner's cards. If the opponents interfere, §7.8 takes over instead.

#### Overview
| Response | Meaning | Convention |
|---|---|---|
| Pass | 0–7 HCP, no game chance | natural |
| 2♣ | asks for a 4-card major | Stayman ● |
| 2♦ | transfer to ♥ (5+ ♥) | Jacoby transfer ● |
| 2♥ | transfer to ♠ (5+ ♠) | Jacoby transfer ● |
| 2♠ | 5-4+ in the minors, GF/slam, no 4-card major | Minor Suit Stayman ● |
| 2NT | 8–9 HCP, balanced, invitational, no 4-card major | natural |
| 3♣ / 3♦ | 6+ suit, GF with slam interest: 10+ with a singleton/void, otherwise 14+ | natural |
| 3♥ / 3♠ | 6+ suit, GF with slam interest | natural |
| 3NT | ~10–15 HCP, balanced, to play | natural |
| 4♦ / 4♥ | transfer to ♥ / ♠ (6+, game, no slam) | Texas ● |
| 4NT | quantitative slam invitation (~16–17 HCP) | natural |

#### Stayman (2♣)
2♣ asks for a 4-card major and promises at least invitational strength (≈8+ HCP)
with at least one 4-card major. Opener responds:

| Response | Meaning |
|---|---|
| 2♦ | no 4-card major |
| 2♥ | 4 ♥ (may also have 4 ♠) |
| 2♠ | 4 ♠, denies 4 ♥ |

**Responder's continuation (examples):**
- raise of opener's major: to 3 = invitational (4-card support), to 4 = sign-off.
- 2NT = invitational without a fit; 3NT = sign-off, balanced.
- after 2♦ (no major): 2♥/2♠ = 5-4 in the majors, invitational; otherwise NT by strength.

**Garbage (weak) Stayman.** A weak hand (0–7 HCP) with **exactly 4-4 in the
majors** and short clubs (4-4-4-1 or 4-4-5-0) bids 2♣ and **passes** opener's
response (2♦/2♥/2♠) – every response lands in a 4-4 fit or 4+ diamonds, better
than 1NT with a club singleton/void. No 5-card major (then transfer).

**5-4 in the majors, invitational (8–9):** after 2♣–2♦ (opener denies a major)
responder shows the **5-card** major naturally at the 2 level (2♥/2♠), not 2NT.
Opener responds: with a **maximum** 4M with 3-card support, otherwise 3NT; with
a **minimum** pass.

#### Smolen (after 1NT–2♣–2♦)
When opener has denied a 4-card major (2♦), responder shows 5-4 in the majors with
GF strength by **jumping to 3 in the _shorter_ major**:

| Responder's bid | Meaning |
|---|---|
| 3♥ | 4 ♥ + 5 ♠, GF |
| 3♠ | 4 ♠ + 5 ♥, GF |

Opener bids the 5-card major at the game level with 3-card support, otherwise 3NT
(with only a doubleton in the long suit). The point is the same as with a
transfer: the **strong hand becomes declarer**.

#### Jacoby transfer (2♦ / 2♥)
2♦ = transfer to ♥ (5+ ♥), 2♥ = transfer to ♠ (5+ ♠). Opener **completes** the
transfer by bidding the major (2♥ or 2♠ respectively) – so the strong 1NT hand
becomes declarer and is hidden from the opponents.

- **Super-accept:** with 4-card support and a maximum (~17 HCP) opener instead jumps to
  3 in the major.

**Responder's continuation after a completed transfer** (e.g. 2♦–2♥):
| Response | Meaning |
|---|---|
| Pass | 0–7 HCP, 5+ ♥, weak |
| 2♠ | 5 ♥ + 5 ♠, invitational (8–9) |
| 2NT | 5 ♥, balanced, invitational (8–9) |
| 3♣ / 3♦ | 5+ ♥ + 4+ in the suit, GF |
| 3♥ | 6+ ♥, invitational |
| 3NT | 5 ♥, balanced – opener chooses 3NT or 4♥ |
| 4♥ | 6+ ♥, sign-off |
| 4NT | quantitative slam invitation |

The spade transfer (2♥→♠) works the same way, mirrored.

**Opener's response to the new suit (3♣/3♦, game forcing):**
three cards in the major → **3M** (trump agreed), otherwise **3NT**. Over 3M
responder bids 4M, or 4NT (keycard ask) with 16+. After 2♥–2♠–**3♥** (5-5)
opener chooses their longer major at the 4 level.

**If they double** the Stayman response, the completed transfer or a later bid
(1NT–2♥–2♠–**X**), it takes no bidding space: both partners continue as if
uncontested, and a weak hand passes.

**5-5 in the majors: the transfer direction encodes the strength.**
| Strength | 1st bid | 2nd bid |
|---|---|---|
| weak (0–7) | 2♣ (Stayman) | pass a major response; over 2♦ = 2 of the better major |
| invitational (8–9) | 2♦ (transfer ♥) | 2♠ (shows 5-5, invitational) |
| GF (10+) | 2♥ (transfer ♠) | 3♥ (shows 5-5, opener chooses the major) |

**Opener's response to 2♦–2♥–2♠** (5-5, invitational): the fit is certain, choose
the longer major. Maximum → **4♥/4♠** (equal length: 4♥). Minimum → **pass** of 2♠, or
**3♥** (to play) with longer hearts.

#### Opener's response to responder's invitation (after Stayman/transfer)
The principle is the same as for all invitations (honest thresholds): **accept = more
than a bare minimum.** 1NT = 15–17 → **16–17 accepts, 15 declines** — but a 15
with a **fifth trump** in a found fit upgrades and accepts (extra trump +
ruffing value).

| Invitation | Minimum (15) | Maximum (16–17) |
|---|---|---|
| Stayman fit: raise to 3♥/3♠ | pass *(15 with 5-card trump → 4M)* | 4♥/4♠ |
| Stayman without fit: 2NT | pass | 3NT |
| Transfer + 3♥/3♠ (6+ suit) | pass | 4♥/4♠ |
| Transfer + 2NT (5-card major, balanced) | pass; with 3-card support → 3M (preference, the 5-3 fit plays better) | 4M with 3-card support, otherwise 3NT |

**Transfer + second suit in competition.**
Responder passed the completed transfer (a weak hand), the opponents balance,
and responder bids a **second suit at the three level**
(*1NT–2♦–2♥–P–(2♠)–P–P–3♣*): five cards in the transfer suit and four+ in the new one.
The bid is not forcing. Opener gives **preference**: with **at least as many cards in
the transfer suit** as in the second suit → three of the transfer suit (5-3 or 5-2 in
the shown five-card suit); with **more cards in the second suit** → pass. Opener
never jumps, not even with a maximum — responder has already limited the hand. The
same rule applies after a transfer to spades. *With ♠AKT4 ♥A32 ♦K75 ♣K63 → 3♥.*

**"Good 15" in NOTRUMP:** against a **notrump invitation** (2NT, with
or without Stayman/transfer first) opener counts **notrump points** instead of raw
HCP — a 15 with quality plays like a 16 and accepts:
- **solid honor cluster** (A-K-Q in the same suit) = +1 — three sure tricks are
  trick-takers even in a three-card suit,
- a **five-card suit** (the length point) and **aces/tens over queens/jacks** add
  as before,
- **the flatness deduction does not count** in notrump (it is meant for suit contracts).

A **flat quacky 15** (queens and jacks, no suit to set up) still
declines. The floor of 16 is thus unchanged — it is the *valuation* of the hand that
became more honest (example: ♠T72 ♥A83 ♦QT97 ♣AKQ → 3NT, which makes).

#### 3♣ / 3♦ — long minor with slam interest
6+ cards, no four-card major, **game forcing**: **10+ HCP with a singleton or
void**, otherwise **14+**. Weaker long minors pass or bid notrump as
before; 5-4+ in the minors with 13+ goes via 2♠. Opener shows major-suit stoppers:

| Opener's response | Meaning |
|---|---|
| 3NT | stoppers in both majors |
| 3♥ / 3♠ | stopper only in that major, forcing |
| 4 of the minor | no major-suit stopper, forcing |

Responder counts slam values: **16+**, where a singleton (+3) or void (+5) in
the major opener does *not* stop is included. With slam values **4m
sets trump** (forcing, never Gerber) and opener shows their cheapest control. Without:
pass 3NT, 3NT with their own stopper in the gap, otherwise 5m. With their own stopper in the gap,
16 pure HCP are required for 4m. *1NT–3♣–3♠–**4♣** … 6♣ with ♠A76 ♥Q ♦Q6 ♣KQJ9762 opposite
♠KQJ5 ♥93 ♦AJ543 ♣A5.* Applies over our uncontested
1NT opening.

#### Texas transfer (4♦ / 4♥)
For a long major with **game strength but no slam interest**:

| Response | Meaning |
|---|---|
| 4♦ | transfer to ♥ (6+ ♥, game) |
| 4♥ | transfer to ♠ (6+ ♠, game) |

Opener completes (4♥ or 4♠ respectively). Difference from Jacoby: **Texas** = straight to
game without slam interest; **Jacoby followed by a new forcing bid** = milder
slam interest (gives opener room to show a good hand).

#### Minor Suit Stayman (2♠)
2♠ = 5-4+ in the minors (4-4 only with strong slam hands), GF/slam interest,
denies a 4-card major. Asks for opener's 4-card minor:

| Opener's rebid | Meaning |
|---|---|
| 2NT | no 4-card minor; both majors stopped |
| 3♣ | 4+ ♣ (bid with 4-4 in the minors) |
| 3♦ | 4+ ♦, denies 4 ♣ |
| 3♥ / 3♠ | stopper in the suit (looking for 3NT), forcing |
| 3NT | no 4-card minor, maximum, both majors stopped |
| 4♣ / 4♦ | 4+ in the minor, maximum |

Responder passes with a minimum or bids naturally with more. **Slam in the minor:**
the NT-unsafe hand (a hole in a major) with **31+
combined opposite the shown 15** bids **4m = sets trump (forcing)** — opener shows their
cheapest control, responder asks 4NT or stops in 5m. The NT-safe hand asks 4NT
directly (slam in notrump). *1NT–2♠–3♣–**4♣**–4♦–4♥–4NT …*

### 4.3b Responses to 2NT (20–21 HCP, balanced) — Puppet Stayman
*(Also applies after 2♣–2♦–**2NT (22–24)** — same
structure, thresholds two points lower — and, with thresholds against 15–18, after our
direct 2NT overcall over their weak two/preempt (§7.7).)*

2NT does not use 1NT's response structure: opposite 20–21, **5 HCP** is enough for game, so
there are no invitational bids. Opener may be **5-3-3-2 with a 5-card
major**, and therefore 3♣ is **Puppet Stayman** — the ask is FIRST for a
5-card major, secondarily for a 4-card one. (Ordinary Stayman found only 4-4.)

#### Overview
| Response | Meaning | Convention |
|---|---|---|
| Pass | 0–4 HCP | natural |
| 3♣ | 5+ HCP and **at least one 3-card major** (no 5-card major of own): asks for opener's 5-card, otherwise 4-card major | Puppet Stayman ● |
| 3♦ | transfer to ♥ (5+ ♥) | transfer ● |
| 3♥ | transfer to ♠ (5+ ♠) | transfer ● |
| 3♠ | 5-4+ in the minors, slam interest (11+) | minor-suit ask ● |
| 3NT | 5–10 HCP without a 3-card major — to play | natural |
| 4♣ | 13+ balanced without a 4-card major — ace ask (§6.4) | Gerber ● |
| 4♦ / 4♥ | 6+ ♥ / 6+ ♠, game values (the slam hand asks 4NT afterwards) | Texas ● |
| 4NT | 11–12 balanced without a 3-card major — quantitative | natural |
| 6NT | 13+ balanced without a 3-card major | to play |

Priority when several fit: transfer (5+ major) → Puppet with a 4-card major
→ the minor-suit ask → Puppet with a 3-card major → the notrump ladder. The Gerber hand (13+
without a 4-card major) asks 4♣ directly.

#### Puppet Stayman (3♣)
**Opener's responses:**
| Response | Meaning |
|---|---|
| 3♦ | no 5-card major, but **at least one 4-card** major |
| 3♥ | **5 hearts** |
| 3♠ | **5 spades** |
| 3NT | neither a 4- nor a 5-card major (non-forcing) |

**Responder's continuation after 3♦** — responder bids the major they do **not**
hold, so that the strong hand becomes declarer in the 4-4 fit:
| Responder's bid | Meaning | Opener |
|---|---|---|
| 3♥ | 4 **spades** (not 4 hearts) | 4♠ with 4 spades, otherwise 3NT |
| 3♠ | 4 **hearts** (not 4 spades) | 4♥ with 4 hearts, otherwise 3NT |
| 4♦ | **both** majors (4-4 or 5♠-4♥), no slam ambition | bids their 4-card major — the fit is guaranteed; with 4-4 the **better** one (most HCP, equal → 4♥) |
| 4♣ | both majors **with slam interest** (11+) | bids their major at the 4 level; responder asks 4NT (11+ = 31 opposite the shown 20; 5M is never an invitation) |
| 3NT | no 4-card major (was looking for 5-3) | to play |
| 4NT / 6NT | no 4-card major, 11–12 / 13+ | quantitative / to play |

**After 3♥/3♠ (opener's 5-card major):** 3+ support → 4 of the major; otherwise 3NT (11–12
→ 4NT quantitative, 13+ → 6NT). With support and **slam values (11+)**
responder sets trump with the other major — **3♠ over 3♥, 4♥ over 3♠** (says
nothing about that suit) — and opener starts the cuebidding (cheapest control
below 4M, §6.2) or stops in 4M; the captain counts HCP against the shown 20: **31+
asks** 4NT RKC (5M is never an invitation), otherwise game. **4NT directly over a
Puppet response is always quantitative** (no fit): opener bids 6NT with a
maximum, otherwise passes.

**After 3NT:** pass; 11–12 → 4NT quantitative; 13+ → 6NT.

**After opener's 3NT over responder's major-suit showing** (3♥/3♠/4♦ → 3NT, or transfer +
3♠ → 3NT): no fit — 11–12 → 4NT quantitative (opener bids 6NT with a maximum),
13+ → 6NT, otherwise pass. **After opener's 4M** (fit found): 11+ → 4NT RKC
(31 opposite the shown 20; 5M is never an invitation), otherwise pass — the same
after 4♣/4♦ and after transfer + 3♠/4♥.

#### 5-4 and 5-5 in the majors (Smolen is NOT played over 2NT)
Smolen and Puppet use the same bids after 3♣–3♦ with different meanings, so
Smolen is off over 2NT (it remains over 1NT). Instead:
| Hand | Route |
|---|---|
| **5♥ + 4♠** | transfer 3♦ → 3♥, then **3♠** = 4 spades, game forcing (below 3NT). Opener: 4♠ with 4 spades · 4♥ with 3 hearts · otherwise 3NT |
| **5♠ + 4♥** | **3♣** Puppet: 3♠ → 4♠ · 3♥ → 4♥ · 3♦ → **4♦** (both; opener chooses, fit guaranteed) · 3NT → pass |
| **5-5** | transfer 3♥ → 3♠, then **4♥** = 5+ hearts as well; opener bids 4♠ with more spades than hearts, otherwise 4♥ stands (a balanced hand never has a doubleton in both) |
| weak 5-4 (0–4) | transfer to the 5-card suit, sign-off |

*Why the hybrid:* the route via transfer + 4♥ for 5♠4♥ goes past 3NT and can
force a 4-3 fit; the route via 3♣ + 4♦ for 5♥4♠ loses the 5-3 fit when
opener has three hearts without a 4-card major. The hybrid avoids both.

#### Transfer (3♦ / 3♥) — continuation
| Responder's second bid | Meaning |
|---|---|
| Pass | 0–4 HCP, sign-off |
| 3♠ (after 3♦–3♥) | 5 ♥ + 4 ♠, game forcing (see above) |
| 4♥ (after 3♥–3♠) | 5 ♠ + 5 ♥, opener chooses |
| 3NT | exactly a 5-card major, balanced, 5–10 HCP — opener chooses 3NT or 4M (3+ support) |
| 4NT | exactly 5 cards, balanced, **11–12** — quantitative: opener bids 6M with a maximum and 3-card support, 6NT with a maximum, otherwise passes |
| 6NT | exactly 5 cards, balanced, 13+ |
| 4M | 6+ in the major (a weak hand that still wants to play game; with game values 6+ goes via Texas) |

**Texas (4♦/4♥) and slam:** a 6+ major with game values always goes via Texas. Over
the completion, game stands — except in the slam zone (13+ opposite 20, 11+ opposite 22), where
responder asks **4NT = RKC in the major** (trump is known: 6+ opposite opener's 2+).

**The slam routes apply equally after 2♣–2♦–2NT** (opposite a shown 22: game from 3,
invitation from 9, slam from 11). **Over the 2NT overcall** there are no suit-slam routes
(the opponents have opened): the trump-setting 3♠/4♥ and 4♣ are not used there —
only 4M, 4♦ and quantitative 4NT.

### 4.3c Overcalls of our 2NT opening

When an opponent overcalls in a suit at the three level directly over our 2NT
(bug report #169, owner decision 2026-12-18), Puppet Stayman no longer applies.
Responder bids as follows:

- **Pass** = 0–4 HCP.
- **Double** = at least one four-card major and 5+ HCP. Not penalty – the
  double replaces Stayman. Opener bids a four-card major (hearts before
  spades), else 3NT. If opener bids 3♥ and responder only has spades, responder
  corrects to 3♠; opener raises with four spades, else 3NT.
- **3♥ / 3♠** = five-card suit and 5+ HCP, forcing. Opener raises to game with
  three cards, else 3NT.
- **3NT** = to play, 5+ HCP with no major to show.

If the overcall is in a major, the double promises the other major. Over their
3♠ there is no 3♥ left: six hearts bid 4♥ directly, five go through the double.

**Opener reopens.** If the overcall is passed round to opener, opener doubles.
Responder (0–4 HCP) takes out into the longest suit – a four-card major comes
first – or passes for penalty with four cards in their suit. Opener passes the
takeout.

### 4.4 Responses to 2♣ (strong, artificial)
2♣ promises a **strong balanced** hand (22+ HCP) or a **strong unbalanced** hand that meets
the substance requirements: **at least 9 playing tricks** if the longest suit is a
major, **9½ with a minor** (one trick short of game; the minor-suit hand is further
from its game and prefers to look for 3NT via the 1 level) — **and at least 3 quick
tricks** (AK=2, AQ=1½, A=1, KQ=1, Kx=½; defensive strength, so a preemptive hand never
pretends to be strong). An honor-heavy hand with **8½ playing tricks and 4+ quick
tricks** (e.g. three aces) also opens 2♣. Forcing. Balanced ranges: 22–24
(→ 2NT rebid), **25–27 (→ 3NT rebid)** and **28–30 (→ 4NT rebid)** — since the
3NT opening is Gambling (§3.1).

**Responder's responses (2♦ waiting bid):**
| Response | Meaning |
|---|---|
| 2♦ | 0–7 HCP, artificial waiting bid (most common) |
| 2♥ / 2♠ | 8+ HCP, 5+ suit, positive GF |
| 2NT | 8+ HCP, balanced, GF |
| 3♣ / 3♦ | 8+ HCP, 5+ suit, positive GF |

**Opener's rebid after 2♦:**
| Rebid | Meaning | Forcing? |
|---|---|---|
| 2♥ / 2♠ | 5+ suit, natural | Forcing (one round) |
| 2NT | 22–24 HCP, balanced | Non-forcing |
| 3♣ / 3♦ | 5+ suit, natural | Forcing (one round) |
| 3NT | 25–27 HCP, balanced | Non-forcing — responder (0–7) passes; 33 cannot be reached opposite a shown 25 |
| 4NT | 28–30 HCP, balanced | Non-forcing — responder passes with 0–4, bids 6NT with 5+ (7NT with 9+) |

- After **2NT (22–24)** responder uses the 2NT conventions (**Puppet Stayman**,
  transfers, Texas, minor-suit ask — §4.3b) just as over a 2NT opening, but with
  22–24 HCP opposite (game already from 3 HCP).
- **2♣–2NT (positive, 8+ balanced)** opposite a balanced **25+**: opener
  knows about the slam (25 + 8 = 33) and bids **6NT** directly, **7NT** with 29+ (37).
  The captain on responder's side otherwise counts only against the shown 22.
- After a **natural suit rebid** game is forced (except for the second negative);
  responder shows support, a new suit (5+) or NT naturally. **After 2♣–2♦–2♥/2♠
  the whole response structure is natural**: **3♣ = 0–7 HCP, 5+ clubs · 3♦ = 0–7 HCP,
  5+ diamonds** (bid your real suit, keep the auction alive so the 2♣ opener can
  describe once more) · a 5-card major is shown naturally (2♠ over 2♥, 3♥ over 2♠) ·
  3+ support → 4M · and the artificial **"I have nothing" warning is 2NT** (second
  negative: 0–3 HCP, no 5-card suit, no fit — says nothing about notrump). With no fit, no
  5-card suit and 4–7 HCP, responder bids 3NT.
- **The major before 3NT:** after opener's **minor rebid** (2♣–2♦–3♣/3♦)
  responder without support and without a 5-card suit of their own shows a **4-card major**
  below 3NT (cheapest first: hearts before spades). This finds a 4-4 major fit
  — and without a fit OPENER bids the notrump, so 3NT is played from the strong hand
  instead of from responder's empty one. Only without a 4-card major does it become 3NT.
  The rule also applies with responder's own 5-card **minor**
  that would **go past 3NT** (4♣/4♦) — the major below 3NT comes first (3♥ finds
  the 4-4 heart fit instead of 4♣ → 5♣). A 5-card major of their own, or a
  minor that fits below 3NT, is shown naturally.
- **2♣ is not a club suit:** the artificial opening bid never
  counts as a bid suit — neither when the forcing sequence looks for a suit of one's own
  to rebid nor when partner counts the fit ("has bid clubs twice"
  requires two GENUINE club bids). In the forcing sequence, **majors are also rebid
  before minors** (higher-ranking suit first).
- **Never raise the rebid on a doubleton with your own shown 6-card suit:** opener's
  second bid in their own suit in the forcing sequence is often FORCED (promises only 5+).
  Responder with only two cards there and their own already-shown 6-card suit **rebids
  that suit** instead of raising (2♣–2♦–3♣–3♠–4♣ → **4♠**, not 5♣ with ♣85).
- **Opener's suit twice after a positive response = trump:** if responder has
  responded positively and rebid their own suit (no fit for opener's) and opener
  rebids their suit a second time (6+), responder counts on **2+ cards** there for 8+
  known trumps: opener's suit is trump and captaincy applies against the shown 22 —
  31+ → **4NT** (the keycard ask in opener's suit, the last genuinely bid suit; in
  31–32 control bids first if there is room). Below the zone, game is placed as
  usual. *2♣–2♠–3♣–3♠–4♣–**4NT**–5♦ (0/3 = three with certainty opposite 22+)
  –**5NT** (king ask) –**7♣** (two side kings) with ♠AQ864 ♥J7 ♦A974 ♣JT (12)
  opposite ♠3 ♥AKQ5 ♦K ♣AKQ8753 (21).* Grand slam = five keycards + three of
  four kings (§6.1).

**Second negative:** after opener's forcing bid (suit rebid), responder's
**cheapest minor** shows 0–3 HCP (a real bust). All other bids confirm at least
a little something and keep the game force.

#### Continuations — after a positive and after a negative response

**After a positive response** (strength/fit with responder): the partnership is in a game force.
- Find a common trump suit and **evaluate slam** with captaincy: once trump is
  found (opener supports responder's suit, or responder has 3+ cards in
  opener's natural suit rebid) **responder (the captain)** counts their own hand
  against the 2♣ opening's **shown minimum of 22** (22+ HCP balanced or ~9+
  playing tricks ≈ the same playing value): **33+ → drive** with **1430 RKC Blackwood**
  (aces + trump queen, details in §6) — **also 31–32** (5M
  is never an invitation; in a minor, 4m sets trump first, §6.2); otherwise
  game is placed. After opener's **own major** (2♣–3♦–3M) there is no 5M
  invitation — there slam interest is shown with control bids in a new suit, and the hand
  with no control bid to show bids 4M directly (the rule below). **Cuebids**
  you make yourself per §6.2 are read as usual.
- **Without trump** the same captaincy math applies, but **no keycard ask until
  trump is set**: a bare 4NT after opener's suit rebid is the keycard ask in
  **opener's** suit (the last bid suit, §6.1), so
  responder with a **self-sufficient** suit of their own (6+ with at least two of A/K/Q)
  **rebids it naturally** first (the game force stands) and looks for slam in
  the continuation — never 4NT directly for their own suit. **6NT directly** is bid
  only when opener's rebid was **3NT** (strength shown balanced = real
  HCP); after a **suit rebid** without a fit the "22" may be a playing-trick hand
  whose length yields no notrump tricks without a fit → the auction continues naturally. In
  31–32 without trump the normal game auction stands (no quantitative
  invitation there yet).
- **How OPENER reads the captain's bids after their suit rebid** (2♣–positive–
  3y): **4NT is the keycard ask in y** — the last bid
  suit (opener cannot see whether responder has 3+ support or is asking for a
  self-sufficient suit of their own). A
  **control bid in a NEW suit at the 4 level** (above 3NT, below game in y —
  never responder's own suit) **sets opener's major as trump** and shows
  3+ support with slam interest: 4♣ over 3♥/3♠, 4♥ over 3♠ (the balanced
  2NT responder already cuebids at the 3 level: 2♣–2NT–3♥–3♠). A new suit at the 3 level
  after a positive suit response (2♣–3♦–3♥–3♠) is natural, not a control bid. **3+ support
  with no control bid to show → 4M directly** (fast arrival, no slam ambition —
  same logic as after a reverse, §6.6); with 33+ opposite the shown 22 the captain asks
  4NT directly. Responder's rebid of their **own** suit (2♣–3♦–3♥–4♦ **and**
  2♣–3♦–3♠–4♦ — same bid, same meaning) is **natural**: 6+ cards, or 5
  in an unbalanced hand (singleton/void somewhere, or a good suit with two of
  A/K/Q in anything other than 5-3-3-2); it denies 3-card support and the game force stands.
  Without support and without a rebid: a new suit below 3NT (5+, or a 4-card major —
  the major before notrump), otherwise **3NT** directly (5-3-3-2 bids notrump even
  with a good suit). Opener **corrects 3NT to 4M with 6+** in their major, otherwise
  3NT stands. **Opener's support for responder's new suit (2♣–2♦–2x–3y) requires three
  cards** — the artificial 2♦ waiting bid is not a diamond suit (2♦ + 3♦ is not
  "diamonds twice = 6+"); without three cards opener rebids a good 5-card suit or
  bids notrump.
- Responder's **simple raise** below 3NT after their positive response
  (2♣–2♥–2♠–3♠) = slam interest; **raising directly to game** = minimum without
  slam interest (at the 4 level slam interest is shown with the control bid in a new suit,
  the rule above).
- Balanced: after a 2NT rebid (22–24) responder sets the level with the NT steps
  (Stayman/transfers, or quantitatively toward 6NT with ~10+ HCP).
- *Example:* 2♣ – 2♥ (5+ ♥, 8+) – 3♥ (support, slam interest) – cuebids – 1430 RKC
  – 6♥.
- **Solid suit of one's own without a fit:** if responder has shown their suit twice
  (positive response + rebid) and opener has rebid their own suit twice
  (no fit), and responder's suit is **solid** (AKQJ + 6 cards or AKQ + 7 —
  plays without support), responder bids **6 of their own suit** when the slam zone is reached opposite
  2♣'s shown 22 (own HCP + 22 ≥ 33) or when the suit alone yields 9+ tricks.
  A grand slam requires certainty → never 7. *2♣–3♣–3♥–4♣–4♥–**6♣** with ♠Q5 ♥82 ♦KT5
  ♣AKQJT3.*

**After a negative response** (negative 2♦, possibly second negative): opener has the very strong hand but
almost nothing opposite.
- After 2♦ opener rebids: **2NT (22–24)** – responder passes with 0–2 HCP,
  otherwise system bids (Stayman/transfer); **suit rebid (forcing one round)** – responder
  looks for game.
- With a real bust responder shows **second negative = 2NT** over
  opener's 2♥/2♠ (0–3 HCP, no 5-card suit, no fit; 3♣ is natural clubs).
  Then opener knows there is nothing opposite and can:
  - **rebid their own suit low** (3♥/3♠) = non-forcing, responder may pass
    (partscore when game is hopeless),
  - **bid game** anyway (e.g. a solid long suit that is enough on its own),
  - **3NT** = very strong balanced hand, to play.
- *Example:* 2♣ – 2♦ (0–7) – 2♠ (forcing) – 2NT (second negative, 0–3) – 3♠ (non-forcing,
  responder may pass). With ♣A9543 and 5 HCP, responder bids **3♣** instead (natural).

### 4.5 Responses to weak two openings (2♦ / 2♥ / 2♠)
The opening shows a 6-card suit and 6–11 HCP (weak). Responses:

| Response | Meaning | Convention |
|---|---|---|
| Pass | no game chance — **also 11–14 without a fit** that lacks a cheap suit of its own | natural |
| raise (e.g. 2♥–3♥) | preemptive raise, increases the pressure (not invitational) | natural |
| new suit | natural, 5+ suit, forcing one round — **at the 2 level from 11 HCP, at the 3 level ~15+ is required** | natural |
| 2NT | artificial ask about strength + suit quality | Ogust ● |
| 3NT / 4 level | to play | natural |

**Ogust (the 2NT response):** opener responds in steps:

| Opener's response | Strength | Suit quality |
|---|---|---|
| 3♣ | minimum (6–8 HCP) | poor (1 top honor) |
| 3♦ | minimum (6–8 HCP) | good (2 top honors) |
| 3♥ | maximum (9–11 HCP) | poor (1 top honor) |
| 3♠ | maximum (9–11 HCP) | good (2 top honors) |
| 3NT | maximum (9–11 HCP) | excellent (all 3 top honors) |

Memory aid: *"Minors are Minimum, 1-2-1-2-3"* (♣/♦ = minimum; the number of
top honors follows 1-2-1-2-3). Top honors = ace/king/queen in the trump suit.
Responder then places the contract based on min/max and suit quality. **With 3+
support and game values — 16+ HCP, or 13+ opposite a maximum — game is placed
in the suit** (5m/4M) even opposite a minimum (e.g. ♠– ♥AQ95 ♦KQ2 ♣AQT743
belongs in 5♦, not 3♦). If the opponents overcall AFTER opener's Ogust response, responder still
places the contract as if uncontested; if the placement does not fit (3♦ below their 3♠), game is bid with
16+ and a fit, a competitive raise with 13+ and a fit, otherwise pass (§7.8 b).

**A new suit is forcing:** after e.g. 2♥–2♠ (forcing) opener shows support, rebids
their suit (minimum) or shows a side suit. **Level limit:**
the force compels opener's weak hand (6–11 HCP) to keep bidding — a new suit that
must be bid at the **3 level** (e.g. 2♥–3♣) therefore requires a really good hand
(~15+). With 11–14, no fit and no cheap suit of their own, responder **passes**
instead — partner's preempt is best left alone. *(Competition and passed hands are covered
later.)*

### 4.6 Responses to preemptive openings (3 and 4 level)
The preempt denies 12+ HCP and takes away bidding space – **responder is captain** and
usually decides at once. The openings are in §3 (3 level: 7+ suit, weak; 4 level:
long suit, preemptive).

| Response | Meaning |
|---|---|
| Pass | most common – no game |
| raise (e.g. 3♥–4♥) | preemptive/sign-off, increases the pressure (ambiguous for the opponents) |
| new suit | natural, 5+ suit, **forcing one round** |
| 3NT | to play (stoppers in the side suits, counts on 9 tricks). **Over 3♣/3♦:** 16+ HCP, an honor (A/K/Q) and at least two cards in partner's suit, stoppers in all three side suits — otherwise pass |
| 4NT | keycard ask (1430 RKC) with a big fitting hand |

**Opener's rebid after a new suit (forcing):** rebid own suit = minimum/poor;
raise responder's suit = support; show a side honor ("feature") = maximum.

**4-level preempts (4♥/4♠):** little room left – responder passes, or bids slam
via 4NT (1430 RKC). A new suit = control/cuebid toward slam.

**Rule of 2-3-4 (for opener):** dare to go down up to **2** tricks at unfavorable vulnerability,
**3** at equal vulnerability, **4** at favorable vulnerability (doubled, weighed against the opponents' game).
Governs how high you dare to preempt.

**Suit quality at the 3 level (bug report #148, owner decision 2026-12-16).** In
**first and second seat** partner is unlimited behind you and must be able to trust
the suit: the preempt promises **two of the top three** (A/K/Q) **or three of the
top five** honors (A/K/Q/J/10). *♥AJT8765* and *♦KQT9843* open; *♦Q986432*,
*♣K976532* and *♥QT98632* pass. In **third seat** partner has already passed —
there you preempt freely as before (one top honor is enough). Vulnerable still
needs two top honors in every seat, and the 4 level (eight cards) is unchanged.
The consequence for responder: over 3♣/3♦, **3NT** is bid only when the suit can
be run — an honor and at least two cards in it — and all three side suits are
stopped. Sources: bridgebum.com (Preempts), Larry Cohen (Preemptive openings).

## 5. Rebids (opener's second bid)
Opener's second bid **describes the hand** – strength and shape – so that responder can
place the contract. Three strength levels govern the choice:

| Level | HCP | Typical rebid |
|---|---|---|
| Minimum | 12–15 | simplest possible: rebid the suit, cheap new suit, 1NT |
| Medium | 16–18 | jump rebid, show strength (invitational) |
| Maximum | 19+ | jump shift (forcing), strong NT, game forcing |

**Principles:**
- **Reverse** = rebidding a *higher* new suit at the 2-level than your first suit (e.g.
  1♦–1♠–2♥). Promises **extra** (~17+ starting points) and a longer first suit. Forcing (one round).
  A 5-4 hand too weak to reverse rebids the catch-all 1NT,
  which lets responder's NMF find the hidden 4-card major if there is a fit.
- **Jump shift in a new suit** (e.g. 1♦–1♠–3♣) = 19+ HCP, game forcing.
- The strength zones for reverse/jump shift are
  counted in **max(HCP, starting points)** – shape (length + quality suits) may LIFT
  a hand into the reverse zone (≥17) and the jump-shift zone (≥19),
  never lower it below HCP. A 6-4 with 15 HCP / 19 starting points reverses; a 13 HCP
  5-4 that only reaches 16 starting points is too weak and rebids its suit.
  Responder may **never pass** a jump shift: responder places the contract
  (4M with 3-card support / 3NT with a stopper in the fourth suit / 5m with a fit).
  Source: bridgebum.com ("16+ points", not strictly HCP).
- **Slam gate after a reverse/jump shift:** responder
  (the captain) counts the hand against the **shown minimum** (reverse 16,
  jump shift 19) once a trump suit is secured on responder's own knowledge — 4+ own cards in
  opener's second suit, or 3+ in opener's first (which promises 5+ after a
  reverse and a major opening; 4+ is required opposite a jump shift after a minor opening):
  with a **major as trumps**: **31+ → 4NT RKC** (5M is never an invitation);
  with a **minor as trumps**: **31+ → 4m sets trumps (forcing)**
  — opener shows the cheapest control, the captain cuebids/asks 4NT/stops
  in 5m (§6.2). Otherwise the normal
  game route. **Exception (§6.6):** after a reverse
  into a **major** with 4+ support, 4NT is not asked directly — responder raises first
  (cheap = strong, jump = weak, fast arrival) and the cuebidding round is opened by
  opener; the keycard ask comes after the control bids.
- **1x–1y–2NT** = 18–19 HCP balanced (too strong for a 1NT opening).
- In a **2/1 GF auction** the partnership is already committed to game – opener then bids
  naturally and at a calm pace (shows shape first, saves the strength message).

**After 1♣/1♦–1NT.** Opener passes with a balanced minimum, bids 3NT with 18+
balanced and jumps to **three of the minor** with 6+ cards and 16+ HCP (invitational).
**A seven-card minor with a singleton or void never plays 1NT:** when the shape is
worth an invitation (16+ starting points) opener jumps to 3m even below 16 HCP.
*1♣–1NT with ♠— ♥K953 ♦KT ♣AKT8654 (13 HCP) → **3♣**.* **If they double the opening
and partner responds 1NT (1m–(X)–1NT)** the same rebids apply as undisturbed.

### 5.1 After a semi-forcing 1NT (1♥–1NT / 1♠–1NT)
Because 1NT is *semi*-forcing, opener may **pass** with a minimum balanced hand
and no good rebid. Otherwise opener describes hand and strength. **The same applies when
responder is a passed hand**: same bid,
same rebids — 1NT then merely does not hide a 3-card limit raise (Drury, §6.7).

*After 1♥–1NT:*
| Rebid | Meaning |
|---|---|
| Pass | minimum balanced, no better rebid |
| 2♣ / 2♦ | natural new suit, 3+ (2♣ sometimes only 2–3 with 4-5-2-2) |
| 2♥ | 6+ ♥, minimum (12–15 HCP) |
| 2♠ | reverse: 16+ HCP, 5-4 in the majors (5 ♥, 4 ♠) |
| 2NT | 18–19 HCP, balanced, invites 3NT |
| 3♣ / 3♦ | jump shift, 16+ HCP, 5-4+, forcing |
| 3♥ | 6+ ♥, 16–18 HCP, invitational |
| 4♥ | 6+ ♥, ~19+ HCP, to play |

**Responder's answer to the jump shift:** responder PLACES the contract —
a fit in the **jump-shift suit** comes before preference: with 4+ support and ~8+
support points game is set in the fit (4♥ after 1♠–1NT–3♥; after a minor jump
3NT only with stoppers in the unbid suits, otherwise 5m). A 3-card preference
to opener's major with game values is lifted to **4M** — never a
3M stop below the force. Weak hands (under ~8 support points) give preference
at the cheapest level as before.

**4m in the jump-shift minor sets trumps (forcing)** — the same pattern as after
a suit response (§6.9 step 5), except that the jump shift over 1NT shows 16+: responder with
support and slam interest bids 4m, opener shows the **cheapest control —
even in own hearts/spades** (1♥–1NT–3♦–4♦–**4♥** = heart control, not a
game placement), responder cuebids further, and opener ALWAYS answers
partner's control bid (next control below 5m, otherwise 5m) — a control bid is
never passed. The captain (responder) asks 4NT in the slam zone or stops in 5m.
rebidz's own responder (6–10 HCP) seldom reaches 31 combined and therefore places 5m/3NT
directly; 4m is the route for anyone who wants to investigate.
*1♥–1NT–3♦–4♦–4♥ (control) –4♠ (control) –5♣ (control) –5♦ (sign-off).*

*After 1♠–1NT:*
| Rebid | Meaning |
|---|---|
| Pass | minimum balanced, no better rebid |
| 2♣ / 2♦ | natural new suit, 3+ |
| 2♥ | natural, 4+ ♥, 12–15 HCP (5-4 in the suits, not a reverse) |
| 2♠ | 6+ ♠, minimum (12–15 HCP) |
| 2NT | 18–19 HCP, balanced, invites 3NT |
| 3♣ / 3♦ | jump shift, 16+ HCP, forcing |
| 3♠ | 6+ ♠, 16–18 HCP, invitational |
| 4♠ | 6+ ♠, ~19+ HCP, to play |

**Responder's second bid:** preference to opener's suit (weak), pass of a
natural minor rebid with support, or a raise/NT showing 11–12 (invitational). A
new suit by responder after 1NT promises 5+ cards and denies support (see the note in §4.1).
**Opener's jump to 3M (6+, 16–18, invitational) is accepted with 8+ HCP and at least two
trumps** (8-card fit); with a singleton responder passes regardless of points.

**Responder's own suit at the 2-level** (e.g. 1♠–1NT–2♣–**2♦**/**2♥**):
natural, **5+ cards (usually 6)**, weak hand without support — **to play**,
opener passes (opener has already shown a minimum with the rebid). With **6+ cards**
the own suit comes before a 2-card preference (6-1 plays better than 5-2); with
only 5 cards responder gives preference first. The bid only fits between opener's rebid and
opener's major (after 1♥–1NT–2♦ there is no such 2-level bid).

**Opener's THIRD bid — an invitation must always be answered:**
an invitation from responder may never be left unanswered. Opener judges on
**Bergen points** (shape counts, never below HCP) against what responder has shown (10–12):

| Responder's invitation | Opener's answer |
|---|---|
| 2M after our **new suit** (3-card support, exactly 10–11) | 15+ Bergen pts → **4M** · otherwise pass |
| 3M after our **2M rebid** (3-card support, 10–11) | 15+ Bergen pts → **4M** · otherwise pass |
| 2NT after our **2M rebid** (6+ cards) | 15+ Bergen pts → **4M** · otherwise **3M** — notrump is never played when we have promised six cards |
| 2NT after a **new suit** (the 5-4 hand) | 14+ HCP → **3NT** · otherwise pass |

That the 2NT invitation is *always* corrected to the major after a 6-card rebid is
the point: the 1NT responder may hold only two cards in the suit, but 6-2 plays better than
notrump on a hand without side strength.

### 5.2 After a 1-level suit response (1x–1y)
Responder has shown 4+ cards and 6+ HCP (forcing one round). Opener looks primarily for a
**major fit** and describes the strength. Menu:

**Support for responder's suit (4 cards):**
| Rebid | Meaning |
|---|---|
| raise (1♣–1♥–2♥) | 4-card support, minimum 12–15 |
| jump raise (1♣–1♥–3♥) | 4-card support, 16–18, invitational |
| raise to game (1♣–1♥–4♥) | 4-card support, ~19+, unbalanced/distributional |

**Opener's third bid when responder invites (1m–1M–2M–3M):** opener **always** answers
the invitation — **14+
support points** counted against the known fit accept (**4M**), otherwise pass.
*Example: 15 HCP + four trumps + a singleton spade (≈18 support points) accepts the
3♥ invitation — 26 HCP on a 9-card fit belongs in game.*

**Own or new suit (no 4-card major fit):**
| Rebid | Meaning |
|---|---|
| new suit "cheaply" (1♣–1♦–1♥, 1♣–1♥–1♠) | 4+ new suit (4-card suits up the line), 12+, forcing (one round) |
| lower new suit at the 2-level (1♥–1♠–2♣/2♦) | natural 4+ (2♣ sometimes 3), 12+, non-forcing |
| rebid own suit (1♥–1♠–2♥) | 6+ cards, minimum 12–15 |
| jump in own suit (1♥–1♠–3♥) | 6+ cards, **16+** starting points, invitational |
| jump to game in own MAJOR (1♥–1♠–4♥) | 6+ cards, **19+** starting points |

**Responder's second bid after 1♥–1♠–2♥:** opener has shown 6+ hearts and 12–15.

| Responder's bid | Meaning |
|---|---|
| pass | 6–9 HCP, even with five spades — "we have shown our hands" |
| 2♠ | **5+ spades, 10+ HCP — semi-forcing:** opener passes only with 12–13 and at most two spades |
| 2NT | 11–12 balanced, **denies 3-card heart support**, invites 3NT |
| 3♥ / 4♥ | 3+ hearts (6-3 fit): 11–12 invitational / 13+ game |
| 3NT | 13+ without heart support |

**Opener's third bid over 2♠:** three spades → 3♠ (12–13, non-forcing) or 4♠
(14–15); at most two spades → pass (12–13) or **3♥** (14–15, 6+ hearts,
invitational). Responder then places the contract: 4♠ after 3♠ only with 12; after 3♥ pass with
10–11, 4♥ with 12 and two hearts, 3NT with 12 and a singleton.

**The steps weigh STARTING POINTS, not raw HCP.** The same measure
as the reverse and the jump shift in the same rebid position — a 6-card suit adds
length points, so a 15-count with `AQT983` is effectively an 18 and should jump.
Starting points are floored at HCP, so the locked rule applies: **total points may only
upgrade, never downgrade** — a flat 15 still rebids 2 of the suit.
A **minor** stops at the 3-level even with 19+ (5m is too high to bid on a
hand partner has not yet heard about); only a major is bid to game.

**Balanced hands (the NT steps):**
| Rebid | Meaning |
|---|---|
| 1NT (1♣–1♥–1NT) | 12–14, balanced (15–17 would have opened 1NT) |
| 2NT (jump, 1♣–1♥–2NT) | 18–19, balanced |

**Responder's systems on after the 2NT rebid (checkback).** Opener's
2NT (18–19 bal) *denies* both 4-card support for responder's suit (opener would have raised) and a
4-card major that could be shown cheaply (with 4 spades after responder's 1♥, opener would have
bid **1♠**). Two major fits can still be hidden; responder looks for them
instead of blindly guessing 3NT:
- **Direct 3♥/3♠** (responder rebids an **own 5-card** major) = looks for
  opener's hidden **3-card support** (5-3). Opener raises to **4M** with 3-card support, otherwise
  **3NT**.
- **3♣ = checkback** after a **1♠ response** with **4 hearts** (⇒ 5+ spades, otherwise
  responder would have bid 1♥ up the line). 3♣ asks for opener's **hidden 4-card
  heart suit** (the only major opener could not show cheaply — 2♥ would be a reverse)
  or **3-card spade support**. Opener answers: **3♥** with 4 hearts (4-4),
  otherwise **3♠** with 3-card spade support (5-3), otherwise **3NT**. Responder places
  game in the fit (4♥/4♠) or passes 3NT.
- **3NT** otherwise (no major to hunt).

Responder promises 5+ in the suit throughout this branch, so a **4-3 fit is never played**.
Opener is already limited to 18–19 and
responder has promised game values by responding → the auction always drives to
game.

**Extra strength / forcing:**
| Rebid | Meaning |
|---|---|
| reverse (1♣–1♥–2♦) | 16+ HCP, longer first suit, forcing (one round) |
| jump shift new suit (1♦–1♥–3♣) | 19+ HCP, game forcing |

**After the reverse, when responder GIVES PREFERENCE back (1♣–1♥–2♦–3♣):**
the reverse is forcing for one round but not game forcing, so
**a 17 minimum may pass the preference**. With **18+** opener drives to game:
**3NT** with a stopper in the unbid suit *and* at least a doubleton in partner's suit,
otherwise **game in the preferred fit** (5m/4M). *Example:
♠K72 ♥6 ♦AKQ4 ♣AQ973 (18 HCP) after 3♣ — 28 HCP combined must reach game.
Singleton heart → no NT → 5♣.*

Opener can also **splinter** (jump in a new suit, e.g. 1♣–1♥–3♠/4♦) to show
4-card support + a short suit + extra strength, the same way responder does in §4.1.

**Slam in responder's OWN suit after opener's jump shift.** The jump shift (1♦–1♥–3♣) shows
19+ and is game forcing. Responder with
**6+ in the own 1-level major** counts **own HCP + 19**: **33+ → 4NT (1430 RKC)
directly**, with the own suit as trumps — "can we play 7NT, what is missing for that?" —
and places the slam in that suit (6M; 7 only with certainty). Below 33,
game is placed in the own suit (4M = to play). Partner reads a bare 4NT as
keycard ask in the jump-shift suit — with these points the asking suit does not
matter. *Example: ♠K54 ♥AKQJT973 ♦Q ♣7 (15 HCP) → **4NT**, 5♦ (0/3) →
**6♥**.*

**Slam after opener's jump raise.** Opener
jump-raised your major (**1x–1M–3M**, showing **16–18** with 4-card support) → trumps
are already agreed. You (the captain) count **your own hand against the shown
minimum of 16** — never partner's actual cards:
- **17+ support points** (17+16 ≥ 33) → **drive**: ask for keycards (**1430 RKC**) and
  place **6 of the major** (7 with all five keycards + three of the four kings in the
  partnership via 5NT, §6.1).
- **15–16 support points** (31–32 combined) → **also 4NT** (5M is
  never an invitation; the keycards decide — two missing → 5M).
- Below that → the normal route (accept 4M with game values, otherwise pass).
If the keycard response shows that **two keycards are missing**, the captain stops in **5M**.
The built-in ambiguity of the response (0 or 3 / 1 or 4) is resolved with your own hand; if it
cannot be, the higher number is assumed opposite a shown 15+ hand (a strong hand is in practice never
without keycards), otherwise the lower — and then **partner, holding the higher number,
corrects to 6** (classic mechanics: "with 3, bid on over the sign-off").
**Process of elimination:** if partner has
shown **16+ HCP**, "0 or 3" is **3 with certainty** — such a hand cannot be
without keycards — and therefore counts as a basis for a **grand slam** (the 5NT ask when
all five keycards are known, §6.1). "1 or 4" remains an
inference (one ace with 16+ is entirely possible). *Example: 1♦–1♥–3♣–4NT–5♦–5NT–6♦–
**7♥** with ♠K54 ♥AKQJT973 ♦Q ♣7 opposite the jump shift's 19+.*

**A passed hand's new suit is natural and non-forcing.** A responder who passed
before the opening cannot have a game force. When that hand bids a new suit in
the second round (without a jump) it is natural with a long suit (5+ cards) and
**non-forcing** — no fourth suit, no one-round force. Opener **passes** with two
or more cards in the suit. *P–1♥–1♠–2♦–**3♣**: opener with ♠9 ♥A6432 ♦KQ643 ♣A2
passes.*

### 5.3 In a 2/1 GF auction
After a **2/1 response** (e.g. 1♥–2♣) game is already assured. Then:
- **Bid naturally and calmly** – opener does not need to jump to show strength.
- **"Fast arrival":** a quick route to game (directly to 4 of the suit) shows a **minimum**;
  taking detours shows **extra / slam interest**.
- **New suit** = natural shape, forcing (the whole auction is forcing anyway).
  This applies **also to responder's new suit in round 2** (1♠–2♣–2♦–2♥, 1♥–2♣–2♦–2♠,
  1♠–2♥–3♣–3♦): **there is no fourth suit forcing once 2/1 is established** — the game force
  is enough once, the bid shows 4+ cards ("one game force is enough").
  Responder shows a 4-card
  major before 3NT; without a stopper and without a natural bid responder gives preference or
  rebids the suit. Opener — knowing the force stands — **raises with four**,
  bids **notrump with a stopper** in the unbid suit (cheapest), shows **own
  length** (6+ in the opening suit, 5+ in the second suit) or gives **preference** to
  responder's suit with 3+; as a last resort the cheapest notrump (pass is forbidden).
- **2NT** = balanced without extra shape (~12–15) — **forcing**, partner may never
  pass it; **rebid own suit** = 6+;
  **support for responder's suit** = fit.
- **Jump / splinter** = short suit and slam interest.
- **Responder's delayed support for opener's minor:** after 1m–2m′–2NT responder sets trumps with **3m** only with
  **slam interest** (support points + opener's shown 12 reach the maybe zone of 31+,
  the slam gate §6); otherwise 3NT is the natural game even with a fit. Opener
  answers **3NT** as a notrump suggestion when all side suits are covered (the captain may
  pass), otherwise **4m** (the force stands). Then the cuebidding round over 3NT / 1430 RKC
  as after an inverted raise (§6.2). Example: ♠AKJ ♥— ♦AJ84 ♣AT8753 opposite
  1♦: 2♣–(2NT)–3♦–(4♦)–4NT–(5♠)–6♦.
- **Responder's JUMP to 4m after 1m–2m′–2NT** (e.g. 1♦–2♣–2NT–**4♦**, 1♣–2♦–2NT–**4♣**) =
  **trumps set + slam drive past 3NT**: 4+ support, driving toward slam (33+ against
  opener's shown 12, captaincy §5.2) and no notrump hand (a short suit
  somewhere). Opener answers as in the cuebidding round (§6.2): **cheapest
  control bid** (4♥/4♠, 4♦ over 4♣), otherwise **5m** with no control to show;
  the captain (responder) asks 4NT when ready. rebidz's own bots keep bidding
  the cheap 3m (more room for control bids below game) — this rule applies when
  a human jumps. *Rejected: 4m as to play (throws away the slam) and Minorwood
  (a new convention).*
- **Responder's rebid with an own 4-card major:** shown naturally
  below 3NT when it is the auction's **third** suit (opener rebid the own suit
  or supported responder's) — fulfilling the 2/1 rule's promise that the major comes in
  the rebid (§4.2). Priority: **delayed support for opener's major first**
  (a known 5-3 fit beats a hypothetical 4-4), the major before
  3NT. If three suits have already been bid, the major-suit bid is fourth suit forcing instead (§6.6).

### 5.4 Opener's rebid in competition (after partner's simple raise)
You open **1♥/1♠**, an opponent overcalls, partner raises to **2M** and the
other opponent squeezes in a bid (e.g. **1♥–(1♠)–2♥–(2♠)** or
**1♠–(2♥)–2♠–(3♥)**). Now opener must choose – do not pass blindly:

| Opener's bid | Meaning |
|---|---|
| Pass | dead minimum – defend their contract |
| **3M** | minimum but **6th trump** (9+ trumps combined) → compete on the Law of Total Tricks (non-forcing) |
| **X** | **maximal double = game try** (~15–17 total points, game interest) |
| **4M** | game (18+ total points) |

**Why X = game try and not penalty here?** The opponents' squeezed-in bid takes away
the room for the cuebid (the usual game-try route). In *exactly this situation*
opener's X therefore means **game try**, not penalty – the penalty double is deliberately given up.
Partner (who raised) judges: **4M** with a **maximum** for the raise (8+ support points),
otherwise back to **3M** (declines). The floors mirror the uncontested acceptance (§5.2):
15+ = game try, 18+ = game.

### 5.5 A forcing bid may never be passed — even when you take your own route
A **forcing** bid means partner has promised to bid again: you may not pass. rebidz
reads the force directly from the **bids actually made** in uncontested auctions and
forces a natural minimum bid instead of a pass — even when you
take your own route:

| Force | Example | Who may not pass |
|---|---|---|
| **2/1 = game forcing** | 1♠–2♦ … 2♠ | both – until game is reached |
| **New suit = forcing (one round)** | 1♦–1♠ | opener must rebid |
| **Reverse = forcing (one round)** | 1♣–1♥–2♦ | responder must respond |

The minimum bid is chosen naturally: rebid an own 5+ suit → support partner (3+ cards) →
new suit → cheapest notrump.

**General safeguard:**
as a final rule: if partner's latest bid
is **forcing according to its explanation** (forcing one round / game forcing), not answered by
the opponents, and no other rule has produced a bid, the same natural minimum bid is forced.
And a **cuebid in their suit never counts as a game bid**:
in 2♦–P–2NT–P–3♣–(3♠)–**4♠** the 4♠ is not a spade game to pass.

**In competition (the opponents have overcalled) forcing bids still apply — but milder.**
An overcall "borrows" room, so a free 2-over-1 promises values **without promising
game**. Therefore all forcing bids in a contested auction are **forcing for one round** (partner may not
pass, but the auction may stop *below* game), never game forcing:

| Force in competition | Example | Who may not pass |
|---|---|---|
| **Free bid (new suit)** | 1♦–(1♠)–2♣ | opener must rebid |
| **Free bid at the 1-level** | 1♣–(1♦)–1♠ | opener must rebid |
| **Reverse** | 1♣–1♥–(1♠)–2♦ | responder must respond |

A free bid = an **own new suit** you freely choose to bid over the overcall
(you could have passed). It promises real values and is forcing for one round. **The levels:**
the 1-level from 6 HCP, the 2-level from 10, **the 3-level from 12** (5+ suit; so 1♠–(2♥) with
♠– ♥J98 ♦KJ7 ♣AKQJ982 does not pass). Exceptions that
are *not* this force: a **jump** (may be weak/preemptive), a **cuebid in their
suit** (= a support raise, handled separately), a **passed hand** (already limited),
**X + own suit** (the doubler's new suit = invitational, non-forcing),
a suit **opener has already bid** (= a raise, not a new suit) and
a bid at **game level** (game is the goal, no one-round force remains).

### 5.6 The right level with a fit — minor game is bid with game values
If you have a **fit in partner's minor** and **game values** (13+ support points) you should reach
game, not stop at an invitational jump. Balanced hand → **3NT**; otherwise
**5 of the minor**. (A merely *invitational* fit, 11–12 support points, still raises
calmly to the 3-level – it is never bid to game.)

Two obvious points rebidz follows: **artificial bids are not a suit to support**
(partner's Stayman 2♣/3♣ or a transfer directly over our own side's notrump does not promise
the suit, §4.3), and **partner's completed game bid is respected** — when
partner's 3NT/4♥/4♠/5-minor stands uncontested, rebidz does not invent a "raise" to
another strain (e.g. 1NT–2♣–2♦–3NT is never pulled to 5♣ on a 4-card
club suit).

### 5.7 New Minor Forcing (NMF)
When you have responded a **major at the 1-level** and opener rebids **1NT** (12–14 bal),
opener's hand may hide **3 cards in your major** (a 5-3 fit) or an own 4-card
major. NMF finds it: you bid the **unused minor** (2♣/2♦) as an
**artificial, forcing** asking bid — it says nothing about the minor, only *"describe
your hand"*.

| Auction | The NMF bid |
|---|---|
| 1♣–1♥–1NT | **2♦** |
| 1♦–1♥–1NT | **2♣** |
| 1♥–1♠–1NT | **2♣ / 2♦** (bid the stronger = suggests a stopper) |

**Requirement: 5-card major + GAME FORCING — 13+ pure HCP.** NMF may also be used by
the hand with **5+ cards in opener's minor and slam values (19+ HCP)** — it raises
the minor in the next round (see "Suit showing with slam values" below).
Uncontested auctions only; if the 1NT rebid is contested, other tools apply. The price:
you give up the natural weak 2-level bid in the NMF minor. NMF applies **also when
opener's 1NT was the catch-all rebid** (§5.2 step 7) — it is still
a 1NT rebid and responder treats it the same way.

**The invitational hand (11–12 HCP) does not use NMF:**

| Responder's hand after 1m–1M–1NT | Bid |
|---|---|
| 11–12 HCP, **five-card** major | **2NT** — invitational (so it may hide five cards in the major) |
| 11–12 HCP, **six-card** major | **4M directly** — 1NT promises two cards, so the 6-2 fit is known |
| 13+ HCP, five-card major | **NMF** (game forcing) |

Opener answers the **2NT invitation** with **pass (minimum 12) or 3NT (maximum
13–14)** — regardless of support for partner's major (a 5-3 fit
in the major will sometimes be played in notrump, the price of simplicity).

**Passed hand:** a passed hand cannot be game forcing,
so the new minor is **natural** — **5+ in the major and 4+ in the minor, 8+ HCP,
non-forcing**. The bid asks partner to **choose a suit and stay low**: opener bids
**2M with 3+ cards** in the major, otherwise **passes** in the minor; responder then
passes. Below 8 HCP the passed hand is silent (we play 1NT); 11–12 without a minor
to show → 2NT as an unpassed hand.

*Example: 1♦–1♠–1NT with ♠AQT865 ♥KJ98 ♦J ♣97
(11 HCP, six spades) → **4♠ directly**.*

**Opener's answers** (in priority order). Min/max is split at **12 / 13–14**:
13 is a maximum worth accepting (the same
threshold as the quantitative 4NT acceptance), 12 is a dead minimum — so responder's
strong hand can tell a "dead 12" (→ game) from "13–14" (→ slam):
1. **4-card other major** → bid it at the cheapest level (hunts 4-4; does not show min/max
   here — a jump would eat up responder's room to raise the minor).
2. **3-card support** for your major → `2M` (minimum 12) / jump `3M` (maximum 13–14).
3. **Stopper in the unbid suit** → `2NT` (min 12) / `3NT` (max 13–14).
4. **4 cards in the NMF minor** → raise it (`3m`).
5. None of the above → **rebid own suit** (last resort – NMF is forcing, pass is forbidden).

**Your placement — always game (NMF was game forcing, passing below game is
forbidden):** if opener has shown **support** → `4M`. If opener showed **notrump/no
fit** (2NT, raised NMF minor or rebid own suit) → `3NT` — but with **6+ cards
in your major** → `4M` (opener's notrump promises 2+ cards, so the fit is certain on your own
hand). Opener's min/max (jump/3NT = maximum) is used by the slam count below.

**Suit showing with slam values (19+ HCP).** If opener showed
no support, you rebid **`3M` = 6+ cards, slam interest, game forcing** — opener
sets trumps with `4M` (the notrump promised 2+ cards), and you ask **`4NT` (1430 RKC)**
with 33+ counted against the shown 12, invite with `5M` with 31–32. With **5+ cards in opener's
minor** you raise instead: **`3m` = 5+ support, slam interest, game forcing** —
opener suggests `3NT` with stoppers in all side suits, otherwise `4m` (trumps
confirmed), and the cuebidding round (§6.2) is conducted over 3NT/4m: 33+ → 4NT, 31–32 →
cheapest control bid (or `4m` over 3NT as an invitation). Below 19 HCP the
placement above applies — slam with a known suit never goes via 4♣/4NT directly over the notrump.

**Slam after the 1NT rebid.** Opener's
1NT rebid shows **12–14**. You (the captain) count **your own hand in HCP against the
shown range** — never partner's actual cards, and short suits do not lift
the valuation (partner has only said "notrump"). Four routes, in this order:
1. **A suit to show** — a 6+ own major, 5+ cards in opener's minor, OR
   a **4-card major with slam values (19+)** → **New Minor
   Forcing** and then the suit showing above (`3M` / `3m`); slam is asked with
   **4NT RKC in the agreed trump suit**. Slam with a known suit **never** goes via
   4♣/4NT directly over the notrump. The 4-card-major hand keeps the auction
   LOW via NMF (game is known) and then lands in **3NT opposite a dead 12** but
   **6NT opposite an acceptable 13–14** (the exploration reveals opener's min/max).
2. **Balanced hand with no suit to show, aiming for notrump, 21+ HCP** (can count 33 opposite
   partner's minimum of 12) → **Gerber 4♣** (§6.4: 4♣ is Gerber also over an
   NT *rebid*) — opposite such a narrow range the aces are the real unknown,
   the strength you count yourself: place **6NT** (stop in 4NT if two aces are missing;
   7NT only with all aces + grand slam zone opposite the minimum).
3. **Balanced hand WITHOUT a major (1♦ response), on the border at 19–20 HCP** (slam only if
   opener has a maximum) → **quantitative 4NT**: opener bids 6NT with 13–14, passes
   with 12. **4NT directly over the notrump rebid is always quantitative** (as in
   standard 2/1). (A 19–20 hand WITH a 4-card major uses NMF instead, point 1.)
4. No slam ambition → **3NT** (or the NMF route to game).
Direct invitations `5M` / `4♦` / `4♣` over the notrump do not exist: 4♣ is Gerber
(§6.4) and 5M/4♦ were replaced by the NMF route.
A hidden 4-4 fit cannot be *known* without peeking → it is not hunted here.
The bots follow the same rules as a human: they may **miss** a slam that happens to
be there (e.g. with only 4-card support in opener's minor) — that is system-correct.

### 5.8 Opener's round-2 bid in competition after partner's new suit / 1NT
The sister case of §5.4 (which covered partner's *raise*). You open **1 of a suit**, an
opponent overcalls, partner responds with a **free new suit** or **1NT** (not a
raise), and the opponents **compete over the response** (e.g. **1♣–(1♦)–1♥–(2♦)**,
**1♥–(1♠)–2♣–(2♠)** or **1♣–(1♦)–1NT–(2♦)**). Now the one-round force is technically off –
the opponents have "borrowed" the room – so the choice is yours. Do not pass away a strong
hand:

| Opener's bid | Meaning |
|---|---|
| **4M** | 18+ total points **with a major fit** → game |
| **3NT** | 18+, balanced hand with a **stopper in their suit** |
| **cuebid in their suit** | 15+ without a clear natural game → **extra / (game) forcing** – help me choose the right game |
| **invitational jump raise** (e.g. 3♥) | 15–17 **with a major fit** → natural invitation |
| **3M / rebid own suit** | minimum but an **own 6+ suit** → compete (Law of Total Tricks) |
| **simple raise** | minimum **with a fit** → compete |
| Pass | minimum without a long suit or fit → don't sell out, but don't raise either |

**Partner's response was FORCED by your own (reopening) double:**
in **1♦–(2♠)–P–(P)–X–(P)–3♣–(3♠)–?** 3♣ promises **zero** HCP,
not 6+, so the table above does not apply: **no cuebid, no game force.** With a fit
opener counts Bergen points against a response that may be empty: **27+ → minor
game (5m) / 24+ → 4M**, **21+ → invitational raise** (the cheapest raise,
non-forcing — partner goes on with a maximum), otherwise **pass** — the preempt stands.
*Example: ♠— ♥A874 ♦AJ753 ♣AKT8 (16 HCP, 25 Bergen points) bids 4♣, not a 4♠ cuebid that
would force partner to 5♣.* If partner's forced response stands (no
further competition), opener raises it **only with 4+ cards** — the response promises four, not
five.
**The same applies when they redouble your double or bid on over the response
(bug report #195, 2026-12-25):** the response still promises zero HCP and four cards,
so there is no cuebid or game force. **With three cards in partner's suit (owner
decisions 2026-12-26 and 2026-12-28):** if the response stands, opener passes — partner
ran and was forced to bid. **If they bid on over the response**, opener competes **when
not vulnerable** with the cheapest raise on **18+ HCP** (non-forcing) — also when that
raise is the major-suit game 4♥/4♠, but never to the five level and at most once.
**Vulnerable, opener passes**, as with fewer than 18 HCP: ten tricks on seven trumps
opposite a hand that may be empty costs too much when vulnerable.
*1♥–P–P–(1♠)–P–(2♠)–P–P–X–(XX)–3♣–(3♠) with ♠6 ♥AKJ42 ♦K963 ♣AK2 (18 HCP): 4♣ not
vulnerable, pass vulnerable. If they pass 3♣: pass. 1♦–P–P–(1♠)–P–(2♠)–P–P–X–P–3♥–(3♠)
with ♠6 ♥AK4 ♦AKJ42 ♣K963 (18 HCP): 4♥ not vulnerable, pass vulnerable. Previously the
guard did not see the response behind the redouble, and the hand cuebid 4♠ opposite a
partner who had passed the opening.*

**When partner's free major-suit bid stands (they pass):** the bid
promises **5+** (the negative double takes care of the 4-card case), so opener raises with
**3-card support** on the same scale as §5.2: **12–15 simple raise, 16–18
jump raise (invitational), 19+ game.** **Exception:
over 1♦ after a minor opening (1♣–(1♦)–1♥/1♠) the free bid promises only
four** — the double would have promised both majors — so opener raises and competes
only with **four** cards (§7.4). Responder then counts **Bergen points**
against the known fit (length in the own trump suit counts): **14+ → game, 12–13 →
invitation 3M** (opener accepts with 14+ support points), otherwise pass. *Example:
1♦–(1♥)–1♠–P–2♠–P–4♠ with ♠KQ87432 opposite ♠AJ9 — 11 tricks.*
The same 3-card rule applies in the table above when they compete over the free
major-suit bid.

**Invitation in opener's second suit (uncontested, feedback #159, 2026-12-21):**
when responder jump-raises the major opener showed with the rebid
(1♣–1♥–1♠–**3♠**) it is an invitation — with game values responder would have
gone through fourth suit forcing. Opener **accepts with 14+ support points
(4♠), otherwise passes**. *Ex:* ♠Q652 ♥KJ ♦K72 ♣A852 (13 HCP) → pass.

**When partner's free MINOR-suit bid at the 2-level stands:**
the bid promises 5+ and 10+ HCP, so opener raises with 3-card support —
**12–13 → 3m** (simple raise, partner goes on with extra), **14+ → 3NT with a
stopper in their suit**, otherwise **4m** (jump raise = invitation to 5m).
*Example: 1♥–(1♠)–2♣–P with ♠63 ♥KQJ96 ♦A7
♣JT98 → **3♣**, not 5♣ — no spade stopper and far from eleven tricks.*

**Without support for the free bid:** the free bid is forcing for one round (§5.5), so opener always bids:
**own 6+ suit → rebid** it · **stopper in their suit → cheapest notrump**
(semi-balanced is enough; 18–19 jumps in notrump; the minimum notrump only without a 5-card
major — that is rebid instead) · **NO stopper + 5-4** (5 in the opening suit + 4 in a
higher new suit) → **the higher suit** at opening strength (this is NOT
a 17+ reverse, but a shape-showing 5-4 bid without a stopper) · **lower new
suit** (4+) naturally · last **rebid the opening suit** (5 cards, minimum).
*1♣–(1♦)–1♠–P with ♠6 ♥KQ84 ♦85 ♣AQJ85 (5♣-4♥, no diamond stopper) → **2♥**
(5-4 without a stopper); with ♦A5 ♣AKJ85 (diamond stopper but a singleton spade → neither 2NT nor
5-4) → 2♥ (17+ reverse).*

**Responder's continuation after the free bid** when opener did *not* raise
(rebid own suit, new suit or notrump, with only passes after): **own 6+ suit →
game in the major** with 13+ including length and at least 10 HCP, otherwise rebid
(invitational) — the own suit comes **before** thin support for partner's rebid
suit (*1♦–(1♠)–2♥–P–3♦–P with ♠A ♥AKJ87542 ♦T97 ♣7 → **4♥**, not 5♦*) ·
**13+**: game with a fit (3+ opposite a rebid 6+ suit, 4+ opposite a new suit: 4M, 3NT
with a stopper, otherwise 5m), **3NT** with a stopper in their suit, otherwise **cuebid in their
suit = game forcing** (partner bids 3NT with a stopper) · **10–12** with 3+ support
for a rebid 6+ suit → cheapest raise (invitational, if it fits at the 3-level) ·
otherwise **pass** — opener showed a minimum. Opener's **reverse or jump** is
forcing and never passed (the forcing safeguard §5.5).

**After opener's 5-4 bid** (the higher new suit = 5-4 without a stopper):
responder rebids an **own 6+ suit** (e.g. 3♥ after a free 2♥
bid → finds the 8-card fit), **3NT** with a **stopper in their suit + opening values**
(12+), **2NT** with a **stopper** without full opening values (10–11); otherwise support/pass.

**Opener's cuebid promises no support** (report #144, 2026-12-13): the cuebid shows extra
values (15+) without a clear natural bid — with support opener raises directly. The
explanation now says so; it used to read "strong raise of partner's suit". *1♣–(1♦)–1♥–(2♦)–
**3♦** with ♠KT8 ♥A2 ♦K3 ♣KQJ642: South with a diamond stopper bids 3NT, not 3♥.*

**The answer to opener's cuebid** ("help me choose game" in the table above): the cuebid is
forcing — **stopper in their suit → 3NT** · **3+ support for partner's shown 5+ major
→ 4M** · **own 6+ suit → rebid** (game in a major) · **4+ support for partner's
suit → cheapest raise** (partner places the contract) · last the cheapest notrump.
**If the opponent doubles the cuebid nothing changes** — the force still stands and the answer is the same
(*1♣–(2♠)–X–(P)–3♣–(P)–3♠–(X) → **4♣**, not pass*).

**The fit is measured against what the response promised:** a **free** major-suit bid promises 5+ (three
is enough), an **uncontested** 1-level response (1x–P–1y–overcall) promises 4+ — then four are required;
exactly three is the support double's case (§7.4).

**The thresholds mirror §5.4:** ~15 = show extra, 18 = drive to game, an own
6th card competes on a minimum. **The cuebid in the opponents' suit** is the tool to
show extra without a clear natural bid (e.g. 17 HCP with a long suit but no stopper
in their suit → cuebid and ask for a stopper for 3NT). Strength is measured as **support points when
there is a fit** (shape lifts), otherwise pure HCP – so a long weak suit never inflates
the hand into a false game force.

### 5.9 Opener's reopening when partner PASSED the overcall
The sister case of §5.8: here partner said **nothing** (passed the overcall), so opener
risks **selling out** in round 2. Two situations, depending on what RHO did:

**A) RHO competed** (e.g. **1♣–(1♠)–P–(2♠)**). Partner passed, but the opponents
bid on. Opener does not sell out a good hand:

| Opener's bid | Meaning |
|---|---|
| **rebid own suit** (e.g. 3♣) | **own 6+ suit** → compete (Law of Total Tricks) |
| **X (reopening)** | 15+ HCP and **short (≤2) in their suit** → takeout, partner chooses a suit |
| Pass | minimum without a long suit / without shortness in their suit — **and ALWAYS when their last bid is game** (the Law applies at partscore levels; 5♥ on a 6-card suit over their 4♠ opposite a passed partner is a gift) |

**B) RHO passed too** – the overcall has been passed around to opener in the **balancing
seat** (e.g. **1♠–(2♥)–P–P**). Partner often makes a **trap pass** (sitting with the overcaller's
suit behind and waiting for you to reopen). This applies **also to 1-level overcalls**
(e.g. **1♣–(1♠)–P–P**). Opener
reopens willingly:

| Opener's bid | Meaning |
|---|---|
| **X (reopening)** | **short (singleton/void) in their suit** → takeout; partner can **convert to penalty** by passing |
| **rebid own suit** (e.g. 2♠) | **own 6+ suit** → compete, don't sell out with a 6-card suit |
| **X (reopening)** | 15+ HCP (extra) even without shortness in their suit |
| **rebid own suit** (e.g. 2♣) | **own 5-card opening suit AND short (≤2) in their suit** → compete; shortness makes a fit likely, partner often holds length/values elsewhere |
| Pass | balanced minimum, **3+ in their suit**, no own length → sell out (partner had a chance) |

**Balancing philosophy:** in the balancing seat partner is **marked with values**
(otherwise the opponents would have bid on), so a reopening with **shortness in their suit** is
cheap – and a trap pass by partner (length + honors in their suit) becomes a **penalty**
when partner converts your takeout double.

**Responder's answer to the reopening double:** the X is for takeout and may not be passed out quietly. With **length
AND honors in their suit** (4+ cards with 4+ HCP in the suit, or 5+ with 3+) →
**penalty pass** (trap pass, §7.3); otherwise the **longest suit outside theirs**
at the cheapest level (partner's opening suit counts with 3+ support), **5+ major and 12+ →
game**. *1♥–(2♦)–P–P–X–P with ♠T64 ♥94 ♦6532 ♣K954 → **3♣** — four small
diamonds are no penalty pass.* **If they
redouble the X nothing changes**: the answer is the same as without XX —
*1♥–(1♠)–P–(2♥)–P–(2♠)–P–P–X–(XX)–? with ♠A ♥965432 ♦543 ♣654 → **3♥**, never
pass* (otherwise they play a redoubled partscore nobody wanted to penalize). **Never a
suit the opponents have bid** (a bid in the overcaller's suit would be read as a
cue-raise); only our own opening suit may be
chosen, even when they have cuebid it.

**They run after our penalty pass.** When partner left our double in for penalty
the hand is ours. If they run to a new suit **up to and including the three
level** they never play undoubled:

- **It applies whoever opened**: our one-level opening with a double that was
  left in, or **their one-level suit opening** where we doubled the opening
  suit — directly, in the balancing seat or after their single raise — and
  partner left the double in. Doubles of artificial bids do not count.
- **Every double from us is penalty** — from both hands. Partner sits.
- **First hand** (directly after the escape) doubles with **four cards in the escape
  suit, or three with two honors**. With too little it **passes** — and **the pass is forcing**.
- **Bidding your own suit instead of doubling** shows a hand that does not want to defend:
  **6+ cards in your own suit and at most a singleton in the escape suit**.
- **Last hand** (after partner's forcing pass) **never passes**: it doubles with **three
  or more cards** in the escape suit, otherwise gives **preference to partner's suit** with two
  cards (**at the four level it takes four cards**), otherwise bids a five-card suit of its
  own — and doubles anyway if no bid is available.
- **At the four level and higher** nothing is forcing; a pass may stand.

*P–1♠–(2♥)–P–(P)–X–(P)–P–(3♦)–? with ♠KJ9853 ♥2 ♦KQT5 ♣T5 → **X**, and partner
sits.*

*(1♥)–P–(P)–X–(P)–P–(2♣)–? with ♠QJ107 ♥65 ♦K1092 ♣AKQ → **X** (they opened,
the balancing double was left in). P–1♣–(2♥)–P–(P)–X–(P)–P–(3♦)–P–(P)–? with
♠J7 ♥AJ865 ♦92 ♣10943 → **4♣** (four cards in partner's suit; with three → X).*

**Partner's preference over the reopening double.** If partner passed the overcall
and bids your suit only after your reopening double (*1♥–(1♠)–P–(P)–X–(P)–2♥*), it is
a **preference from a hand too weak to raise — at most 5 HCP** — not a competitive
raise of 6–9. Game is never bid directly: **19+ HCP invite with 3M, otherwise pass.**
Partner **accepts with three trumps and the top of the pass (4–5 HCP)**, otherwise
passes. *♠AK8 ♥T6542 ♦AKQ ♣K3 (19 HCP) → **3♥**, not 4♥; partner with ♠QT ♥QJ7 ♦8543
♣T952 raises to 4♥.*

**A late double of their game is penalty.** If opener has already **passed once**
after opening and the opponents then bid game, the double is **penalty, not a
reopening double** — a hand that wanted to compete would have bid earlier. Partner
**passes**. *1♦–(2♣)–P–(2♦)–P–(3♣)–P–(5♣)–X: partner with ♠T432 ♥T876 ♦J853 ♣3
passes and does not pull to 5♥.* If opener doubles their game **directly**, without
having passed (*1♥–(4♠)–P–(P)–X*), it is still a reopening double.

**A raise from the hand that passed the opening.** If partner passed your opening
and raises only in the next round (*1♠–P–P–(2♥)–P–(P)–2♠*), the pass showed **fewer
than 6 HCP** — the raise only competes for the partscore. Same verdict as above:
**19+ HCP invite with 3M, otherwise pass**; partner accepts with three trumps and
4–5 HCP. *♠KQJ82 ♥KQ763 ♦– ♣AT2 (15 HCP) passes 2♠.*

### 5.10 Opener's notrump rebid when our MINOR has been raised in competition
You open **1♣/1♦**, an opponent overcalls in a suit, and partner **raises your
minor** (e.g. **1♦–(1♠)–2♦**). With a **strong hand suitable for notrump** (balanced or an own 6+
minor) and a **stopper in the opponent's suit** you show the strength in notrump instead of a
quiet suit bid that sells out cheaply (otherwise a 19-count reached only 2 of a suit):

| Opener's bid | Meaning |
|---|---|
| **3NT** | 20+ HCP, stopper in their suit → game (to play) |
| **2NT** | 18–19 HCP, stopper in their suit → **invitational** |
| (other) | under 18 → as before (compete / pass) |

After the **2NT invitation** the **raiser** judges: with a **maximum for the raise (8+ HCP)**
the raiser bids **3NT**, otherwise **passes** (stops in 2NT). A balanced 19-count with extra
quality (starting points ≥20) has usually already upgraded its **opening** to 2NT (§3), so
this branch catches 18–19 without that quality plus strong distributional hands.

### 5.11 Opener's answer to partner's CUE-raise — 3NT before 5m
You open 1 of a suit, an opponent overcalls, and partner **cuebids their
suit** (= a limit raise or better in your suit, forcing). Opener's answer:

| Opener's bid | Meaning |
|---|---|
| **3NT** | **balanced hand + stopper in their suit** (minor fit) → the right game is 9 tricks, not 11 |
| game in our suit (4M/5m) | maximum (15+) without the notrump option |
| cheapest rebid in our suit | minimum, **unbalanced hand or no stopper** |

- **The point:** with a **minor fit** 3NT is the natural
  game. If opener always went back to the cheapest level on a minimum, a cuebidder
  without a stopper would bid 5m — even when the stopper sat with opener (e.g. ♣K2 behind
  the overcaller) and 3NT was making. So opener bids 3NT directly with a balanced hand +
  stopper, regardless of min/max (the cuebid drives to game anyway — this chooses the
  BETTER game).
- The minimum return therefore honestly means **"unbalanced hand or no stopper"** —
  the cuebidder's continuation (3NT with an own stopper, otherwise 5m) becomes an informed
  choice instead of a gamble.
- **A major fit is unaffected:** there 4M is the right game as before.
- **The cuebidder's continuation with limit values:** the cuebid
  promises "a limit raise OR BETTER". If opener returns at the **cheapest level** (minimum)
  and the cuebidder has only **limit values (under 13 support points)**, the auction stops
  there — the force was for one round, not to game. With genuine game values (13+) the
  auction is driven to game as before.

## 6. Conventions
*(One section per convention, added one at a time.)*
Planned per the convention card: Stayman, Smolen, Jacoby transfers, Minor Suit
Stayman, Texas, Splinters, fourth suit forcing, takeout double, Michaels,
Drury, Jacoby 2NT, 1430 RKC Blackwood, Sjöberg 5NT, Gerber.

Adopted: **Bergen raises** (standard), **ambiguous splinters** and **Bergen
game tries** (§4.1), **inverted minor raises** (§4.2), plus **Stayman**, **Jacoby transfers**,
**Smolen**, **Texas** and **Minor Suit Stayman** (§4.3), **strong 2♣ with
2♦ waiting** (§4.4), **Ogust** over weak twos (§4.5), plus **1430 RKC
Blackwood**, **cuebids**, **Sjöberg 5NT**, **Gerber**, **Exclusion Blackwood**, **fourth suit forcing** and **Drury**
(two-way Reverse) (§6), plus defense/competition (§7): **DONT** against 1NT,
**takeout doubles**, **negative/responsive/support doubles**, **systems on + stolen bid** after interference over 1NT,
**Michaels + Unusual 2NT** and **Mathe**. Sources: bridgebum.com,
svenskbridge.se.

**Honest slam gates (core principle).** All slam investigation
follows the same human rule — every decision is made on **your own hand + what partner
has SHOWN through the bidding**, never on partner's actual cards:
- **Captaincy:** your own hand + partner's shown **minimum** ≥ 33 → **drive**
  (ask for keycards/aces). 31–32 (slam only if partner has extras) → in **notrump**
  a quantitative 4NT (partner accepts with more than a bare minimum); with a **trump suit**
  4NT is asked here too — **5♥/5♠ is never an invitation** (if you have enough
  points, you ask for keycards), and in a minor 4m sets the trump suit first (§6.2).
  Below 31: settle for game.
  *Example:* after the jump rebid **1m–1M–3m** (shows 16–18, 6+ suit)
  responder with 3+ support and **15+** support points bids **4m** = trump suit set (§6.2);
  control bids follow, 4NT in the slam zone, otherwise 5m. Below 15: 3NT or pass.
- **Inference:** ace/keycard responses are read against your own hand (5♣ = "1 or 4":
  if I already hold 2, it is 1). If the ambiguity cannot be resolved, the **higher** number
  is assumed opposite a shown 15+ hand, otherwise the **lower** — and then **partner
  corrects with the higher number by bidding 6 themselves** over the sign-off.
- **Grand slam:** unambiguously all five
  keycards → the asker **always** looks for a grand slam, regardless of point range. The
  grand is bid with **at least three of the four kings** in the partnership (the trump
  king is one of the keycards, so two side kings are enough), otherwise a small slam.
- **The trump queen:** a grand slam also requires the trump queen,
  unless the partnership has ten known trumps. If the queen is unknown, the **queen ask
  is made first** (where one exists): if the queen is denied it is a small slam; if it is
  shown together with a side king, the kings are counted directly. If the asker holds the
  queen, or it was shown with the 5♠ response, they go straight to the 5NT king ask
  (§6.3). If there is no queen ask (minor-suit trumps, hearts after 5♦), 5NT is asked and
  it is a small slam unless the queen is known.
- **Consequence:** the bots bid like humans — they can miss a slam that happens to
  make, and occasionally bid one that goes down. That is system-correct.

### 6.1 1430 RKC Blackwood
A slam tool once **a trump suit is agreed**. **4NT** asks for the five
**keycards** = the 4 aces + **the trump king**. **If no trump suit is set**, a
bare 4NT is the keycard ask in the partnership's **last naturally bid suit** ("last bid
suit"): 1♦–1♠–2♥–4NT = hearts (even after a jump shift),
2♣–2♠–3♥–4NT = hearts, 1♠–2♣–2♦–4NT = diamonds. Over partner's **notrump bid**
(1NT/2NT rebid, notrump opening) 4NT is quantitative (§5.7, §6.8). The bots
always set the trump suit first (raise, control bid in a new suit) and ask a bare
4NT only in the last bid suit — the ambiguity only arises after a
human's bid.

**4NT always refers to the last GENUINELY bid suit.**
Conventions, control bids and other artificial bids don't count — only suits that
were bid naturally. The rule applies equally to the asker and the responder:
**both count keycards in the same suit.**
- **The captain with a long suit of their own** (e.g. 1♦–1♥–3♣–**4NT** with six hearts and
  slam values): the ask refers to **clubs** — the jump-shift suit, the last genuinely
  bid suit. Partner answers for clubs and the captain reads the answer in clubs, but
  **places the contract in their own suit** — if it is self-sufficient (8+ cards, or
  6+ with two of ace/king/queen). If it is not, the contract is played in partner's
  suit. On this route neither a queen ask nor a king ask is made (the answers would
  refer to the counting suit, not the contract), so no grand slam is bid.
- **A raised major never gives way to a minor** (owner decision 2026-12-26, bug
  report #196). After 1♦–1♠–2♠–3♦–4♦–**4NT** both partners have bid diamonds, but
  spades have been raised and are trumps: **3♦ is a game try** (values in
  diamonds), **4♦ is a control bid** accepting the try, and **4NT asks in
  spades**. Opener's answer to the game try: 3♠ declines, 4♠ accepts, and a suit
  bid in between accepts and shows a control. *♠KJ85 ♥84 ♦AJ82 ♣K86 answers 5♥
  (two keycards without the trump queen: ♠K and ♦A). Previously the explanation
  of 4NT said "diamonds as trumps" although the answer was counted in spades.*
  When the partnership has agreed two suits of the same rank (two majors or two
  minors), the ask refers to the last one bid.
- **If the partnership's last natural bid was notrump**, 4NT is quantitative (§6.8) — then
  the captain bids their suit naturally first.
- **Either partner may ask for keycards — even in the middle of a
  control-bidding round.** After 2♣–2NT–3♦–**4♠**
  (control bid, diamonds are trumps) opener's **4NT** is the keycard ask for **diamonds**:
  the 4♠ control bid does not bid spades. Partner responds in steps (5♣ = 1/4 …) and
  the asker stops in **5♦**, never in 5♠.

**The slam decision after the response — ask for the queen when
you can.** The basic rule: **always ask as much as the
bidding allows, and preferably make control bids before the keycard ask.** It applies
whoever asked:
| Keycards in the partnership | Trump queen | Decision |
|---|---|---|
| 5 | — | **always 5NT** (king ask): three of four kings in the partnership → grand slam, otherwise small slam (the queen does not decide) |
| 4 | secured | always small slam |
| 4 | not secured | **ask for the queen if possible** (shown → small slam, denied → stop) · if it can't be asked for: **8+ known trumps → small slam**, otherwise stop · if the response (5♥) already denied the queen: stop |
| fewer | — | stop at five of the trump suit |

*Secured queen* = you hold it, the response showed it (5♠), or the partnership demonstrably
has 10+ trumps. **Ten known trumps count as the trump queen for both seats**: if you
open 1♠ and partner responds Jacoby 2NT with five trumps, you have
ten together — partner then answers "with the queen" to the keycard ask (5♠) and "yes" to
the queen ask, even without the queen. *Known trumps* = your own length + partner's
**shown** length (opened major 5, own bid suit 4 — 5 after strong 2♣ — raise 3, Jacoby 4).
**A keycard ask in your suit without a raise shows no length** (bug report #174,
2026-12-21): 4NT refers to the last genuinely bid suit but promises no support —
only your own length counts. *1♥–1♠–3♥–4NT with ♥AKJ9762: seven known trumps,
the answer is 5♥ (two without the queen), not 5♠.*

**Responses (1430 version):**
| Response | Keycards |
|---|---|
| 5♣ | 1 or 4 |
| 5♦ | 0 or 3 |
| 5♥ | 2 (or 5) **without** the trump queen |
| 5♠ | 2 (or 5) **with** the trump queen |

- **Trump queen in the response (5♠/5♥):** you show the queen if you **hold it**, or if
  the partnership **demonstrably has 10+ trumps** (your length + partner's *shown* length) —
  then length replaces the queen. If you have only 5+ trumps yourself but a known total of
  **fewer than 10** (e.g. partner has only shown 3+), you tell the truth (**5♥, without
  the queen**) and let the asker decide on their own hand. We never assume the queen
  without solid grounds.
- **Trump queen ask:** after a 5♣/5♦ response the cheapest non-trump bid asks for the
  trump queen. Responses: return to trumps = **no** queen; another suit bid = **queen +
  king** in that suit; 5NT = queen **without** side kings.
- **The queen ask exists only when it fits below five of the trump suit**: spades
  trumps → 5♦ over 5♣ and 5♥ over 5♦; hearts trumps → 5♦ over 5♣. If the
  cheapest step lies **above** five of the trump suit (hearts trumps after the 5♦ response,
  all minor-suit trumps), partner cannot deny it at the five level — the bid is then
  **not** the queen ask, for either of you. After the **5♥/5♠ response** there is no ask
  either: the response has already denied or shown the queen. With **four** keycards, no
  ask and no secured queen, the asker stops at five of the trump suit (pass if the response
  was five of the trump suit); with **all five** the small slam is bid anyway (table above).
- **The responder reads the trump suit as it stood when they answered the keycard ask** —
  the artificial step response (5♣ after a 1♣ opening) is never a suit. The queen is
  shown on length only with a proven 10-card fit, as in the keycard response.
- **The asker makes the queen ask when the queen decides the slam.** If exactly one
  keycard is missing (the grand is out) but **the trump queen is not secured** — you don't
  hold it, the partnership hasn't proven 10+ trumps, and the response wasn't 5♠ — then the
  choice is **small slam or game**, and it hinges on the queen. Bid the **queen ask**
  instead of guessing six of the trump suit: if the queen is shown you bid the small slam,
  if it is denied game stands (the missing keycard is already a loser, so a lost trump
  queen would be the second — the slam fails). *Example:* you hold
  ♠AK842 ♥AKQ73 ♦AK ♣x, partner has raised your spades and responded **5♦** (0/3 →
  0 opposite your four); ♣A is out, so without the trump queen 6♠ goes down → **5♥** asks
  for the queen. This applies **whoever** asks — even when the strong
  **opener** drives the slam after a raise (e.g. 2♣–2♦–2♠–4♠–4NT).
- **5NT = king ask** (promises all 5 keycards + the trump queen) – we play
  **Sjöberg 5NT**, see §6.3.
- **The five-of-trumps sign-off after an ambiguous response** (5♣ = 1 or 4, 5♦ = 0
  or 3) means *"pass with the lower number, bid on with the higher"*:
  the responder holding **4 (or 3) keycards raises to six of the trump suit
  themselves**. The same applies in competition.
- Used after e.g. splinters, Jacoby 2NT, a fit after 2♣ or cuebid sequences –
  when trumps are agreed and you know that two controls are not missing.

### 6.2 Cuebids (control bids)
When **a trump suit is agreed in a forcing auction**, a bid in a new suit is not
natural but shows a **control**:
- **A control = the opponents cannot take two quick tricks in the suit**:
  **the ace, the king and queen together, a singleton or a void**. A lone king does not
  count.
- Controls are shown **cheapest first** and upward.
- Skipping a suit denies a control there – so partner sees where the leak is.
- **A denied control stops the slam:** if partner skipped a suit with a more
  expensive control bid and the captain has **neither a control nor the king**
  in that suit, the captain does not ask with 4NT — game stands. Own control
  bids below game are still shown. With the king the captain asks as before
  (partner may hold the queen). A **sign-off** in game denies nothing. *Hearts
  are trumps: partner bids 4♦, skipping 4♣. With ♣J72 → 4♥; with ♣A72 or ♣K72
  → 4NT.*
- **Four of the agreed minor is not game:** after *1♥–2♦–3♦–4♦* diamonds are
  trumps and **every new suit at the four level is a control bid** — even in a
  suit you have bid yourself (4♥). Opener shows the cheapest control; a control
  bid is never passed.
- **Always ask as much as the bidding allows, and preferably make control bids before
  the keycard ask.**
- **The trump suit is set first when the control bids wouldn't fit otherwise**: after
  strong 2♣ + a positive response + opener's own minor at the
  three level, responder raises with **4-card support** to **4m** — the trump suit is set
  and opener shows their cheapest control. (With 3-card support, as before: 4NT in a
  clear slam zone.) *2♣–2♠–3♣–**4♣**–4♦–4♠ …*
- **Control bids before the keycard ask apply in ALL contexts**:
  both partners owe it to each other to show controls. That doesn't mean we
  must go to slam, but we shall show our hand. **Jumping from the four level to six
  without asking for keycards is forbidden.** (This covers 1m–1M–3m–4m, reverses/jump
  shifts, MSS and inverted minors. Strong 2♣ already went via control bids + 4NT.)
- **4m after opener's jump in their own minor (1m–1M–3m–4m)** = **a fit in the trump suit
  and a preference for the suit over notrump** (opener has shown 16+ and six cards). Game
  forcing, 3+ support and 15+ support points. After 4m: **control bids** (opener starts,
  cheapest first), **4NT** when the captain is in the slam zone, or **5m** with no
  controls and nothing more to show.
  *1♦–1♠–3♦–**4♦**–4♥ (control) –4♠ (control) –5♣ (control) –5♦ (sign-off)* ·
  *1♦–1♠–3♦–**4♦**–4♥–4NT–5♦–6♦.*
- **4m after a reverse/jump shift in one of opener's minors**
  — the same pattern: **4m sets the trump suit (forcing)** with 31+ combined (support
  points floored at HCP, opposite the shown 16 after a reverse, 19 after a jump shift; 3+
  support in opener's first suit after a reverse, 4+ in the second suit and in the minor
  opening of the jump shift).
  Opener shows their cheapest control — even in their own shown suit
  (1♦–1♠–3♣–4♣–**4♦** = diamond control) and in partner's major
  (1♣–1♥–2♦–4♦–**4♥** = heart control, not a placement) — then 4NT in the slam zone
  or 5m.
  *1♣–1♠–2♥–**4♣**–4♦–4♥–4♠–4NT–5♠–6♣* · *1♦–1♥–3♣–**4♣**–4♦–4♥–5♣* (no
  slam zone → game).
- **You don't need all the controls to bid 4NT**.
  The control bids must be fitted in BEFORE the keycard ask — they may never shut it out.
  The captain in a clear slam zone (33+) asks 4NT as soon as they have no more
  control bids to show, even when a suit lacks a control. With minor-suit trumps
  (game lies above 4NT) the captain would rather ask than make a control bid
  that leaves partner no room below 4NT (4♠). If the control bids have nevertheless
  gone past 4NT and every side suit is controlled, the small slam is bid on the controls.

Cuebids are used to look for slam **before** 1430 RKC: when both have shown controls
in the side suits and no hole is visible, 4NT asks for keycards.
*Example:* 1♠–2♣–2♠ (fit) –4♣ (cue, ♣ control) –4♦ (cue ♦) –4NT (1430 RKC).

*Engine note:* the bots cuebid in their own slam investigations when **game is
established (GF) and the trump suit is agreed**. The principle: a cue below game is
**free** — if one hand shows a control and partner has nothing extra, the partnership
just drops back to game. So there is **no point threshold for cuebidding**; judgment lies
instead in the decision to go **past** game (4NT RKC / slam), which requires both controls
(at most one side suit without a first-round control) and trick values. Cuebids
**are only an addition** — if the driving hand has no free cue, the old
routes (drive 33+ / invite 31–32) remain unchanged. Active in:
**Jacoby 2NT**, **New Minor Forcing → opener's delayed major support**, as well as
**inverted minors**, **the 2♣ branch after a positive response + set trump suit**, and
**the captain's raise of opener's second major after a 2/1** (1♥–2♦–2♠–3♠: the raise
sets the major, opener starts the cue round — as after a reverse + cheap
raise) (all genuinely agreed trumps). Two minor-suit rules protect
the bidding language: (1) in a minor fit, cues start only **ABOVE 3NT** — below 3NT new
suits are stopper-showing (§4.2); (2) in a **clear driving zone (33+)** the cue round is
skipped with minor-suit trumps and the captain asks 4NT directly, since 5m lies above 4NT
and the cuebids could otherwise eat up the asking room. **The minor-suit slam invitation
past 4m is the cue round**:
5m after partner's 4m is game, to play; the captain with 31–32 shows the
cheapest control (4♥/4♠ over 4♦; 4♦/4♥/4♠ over 4♣), partner cues
back with extras or bids 5m with a minimum, 33+ asks 4NT directly — and
the hand without a cheap control bids 5m, a system-correct miss (4NT as an
invitation collides with the keycard ask; Minorwood is a later question). Reverses/jump
shifts in a minor follow the same pattern via 4m (§6.2 above).
If **you** cuebid in standard order
(cheapest first), the bot follows along; a cue in another order has no rule
yet (the engine doesn't follow).

**The general rule**: **once the suit is set — major or
minor — a new suit at the four level is always a control bid**, regardless of the
auction, and a control bid is **never passed**. Set = both have bid the suit naturally
(an inverted minor raise and Stayman responses count; the Stayman ask, transfers,
fourth suit, splinters and control bids do not) — **or an artificial raise of partner's
suit: Bergen (3♣/3♦) and Drury set the trump suit** (1♥–3♦–**4♣** used to be passed). The only control bid at the three level:
**3♠ when hearts are set** (1♣–1♥–3♥–**3♠**). Below the four level the natural
meanings otherwise apply (stopper showing below 3NT in a minor, §4.2; the help-suit
invite). Game in a major we have bid ourselves (1♦–1♠–2♣–2♦–2♥–**4♥**) is to play, not a
control bid. The response: your cheapest own control at the four level,
otherwise the trump suit (4M; in a minor 5m). **Control = ace, king-queen, singleton or
void — whatever the length** (KQxxx and Axxx count, a king without the queen does not).
If you have the control, you show it — but the limited hand does not go past game to
show it: with a control only above game (4♠ with hearts as trumps) it stops in 4M, and
**the strong hand decides** where the contract goes, e.g. with the keycard ask.

**Partner places the game — the strong hand takes the chance**: when partner bids game in
a suit we have both bid (1♦–1♠–2♣–2♦–2♥–**4♥**), they place the contract — probably
about 12 HCP. If I have a strong hand that **has not been able to show itself** (a
one-level suit opening, no jumps, reverses or notrump bids of my own), I count my own
hand (distribution included) against partner's roughly 12:
**31+ → 4NT** (1430) and the decision is made on the responses — **no slam invitation**
here; four aces and the trump queen in the partnership is always slam, two missing
keycards → 5M. Otherwise pass. If I have already shown the strength (e.g. the 18–19 2NT
rebid), partner counted on it → pass.

**Control bids after an invitation with major-suit trumps**: a control bid in a new suit
**above 3M and below 4M** forces to game by itself — even when the raise was only an
invitation (1♣–1♥–**3♥**–4♣). It is forcing and **never passed**: partner shows their
cheapest own first-round control below game (4♦ with the ace/void in diamonds)
or stops in 4♥. A control bid **above** game (1♣–1♥–3♥–**4♠**) is also a
control bid and never passed, but has little logical relevance: partner stops in
**5♥**, so the bidding is never forced above the five level — if the captain wants to go
on, they would rather ask for keycards (4NT), especially in a major.

**A double of a control bid or of an answer to the ace ask = lead-directing
(bug report #193, owner decision 2026-12-23).** A control bid, Gerber and the
answers to the ace ask do not show the suit. When the opponents double such a
bid there is nothing to ask for takeout of:

- **The double** shows length and honors in the suit and asks for that lead —
  the doubler is happy to defend if they stop there.
- **The doubler's partner passes**, also over their redouble. There is no
  obligation to respond and no escape: the doubler holds the length.
- **The doubled side** bids on as if the double had not happened. It never
  redoubles to play in the suit of the control bid, and never passes out the
  doubled bid. If someone redoubles anyway, partner returns to the trump suit.

*Example: 1♥–2NT–3♥–3♠–4♦–(X): X = diamond lead. The doubler's partner passes
with ♠Q1097542 ♥75 ♦9 ♣1098 (previously the hand "escaped" the redouble to 5♣
on three small, down ten), and responder asks 4NT exactly as without the double.*

**Opener takes over as captain with slam values (bug report #189, owner
decision 2026-12-23).** In the control-bid round responder is captain, and
opener only shows controls. But when opener has no more control bids below
game, opener counts too: **own HCP + partner's shown minimum 31+ and at most
one uncontrolled side suit → 4NT** (the keycard ask) instead of signing off in
game; 33+ always asks. Where opener has shown only a minimum after a 2-over-1
and responder raised the new major, the stricter limit 33 applies. Partner's
shown minimum is read from the response: positive response to 2♣ = 8,
2-over-1, Jacoby 2NT and splinter = 12, inverted minor = 10, new suit at the
one level = 6. Without a stated floor (2♣–2♦, the responses to notrump
openings) opener does not take over.
*Example: 2♣–2♥–3♥–4♣ with ♠AKJ ♥AQ6 ♦KJ1097 ♣AQ (24 HCP): no control bid
below 4♥ (♦K alone is not a control, ♠A lies above game), but 24 + 8 = 32 →
4NT; the 5♣ answer shows one keycard → 6♥. Previously opener signed off in 4♥
and responder correctly passed with 8 opposite a shown 22. With 22 HCP (22 + 8
= 30) opener signs off in 4♥ as before.*

### 6.3 Sjöberg 5NT (king ask)
After 4NT RKC the keycard asker can bid **5NT** to ask for kings before a
grand slam (promises that no keycards are missing; it is always asked with
all five keycards, and the trump queen need not be secured). This applies regardless of
who made the keycard ask — including when opener asks.
Unlike standard, the responder shows **which** king – not how many:

| Response | Meaning |
|---|---|
| 6 of a new suit | the king in that suit (cheapest first) |
| 6 of the trump suit | no side king |
| 7 of the trump suit | two or all three useful kings |

The point: knowing exactly which king partner holds decides whether a side suit provides
enough tricks for a grand slam (e.g. K-Q opposite the ace).

**The trump queen is required for a grand slam:** the asker bids 7
only with the trump queen in place — held themselves or shown with the 5♠ response — unless
the partnership has ten known trumps. Otherwise it is a small slam even with the kings.
If the queen is unknown, the queen ask (§6.1) is made before 5NT when it exists.

| North | South |
|---|---|
| … | 4NT |
| 5♦ (0 or 3) | **5♥** (queen ask) |
| 6♦ (spade queen + diamond king) | 7♠ |

*Spades are trumps. South ♠J762 ♥A5 ♦AQ6 ♣KQ84 has no spade queen but has the club king;
North ♠AKQ85 ♥K43 ♦K72 ♣A2.*

**The captain's decision after the response:** own side kings +
partner's shown ≥ 2 (= three of four kings with the trump king) → **7 of the trump suit**;
otherwise 6 of the trump suit. If partner's king suit lies **above** six of the trump suit
(minor-suit trumps: 6♦ with clubs as trumps) there is no six of the trump suit to return to
→ **6NT** (all aces and the trump king in the partnership).
*2♣–2♠–3♣–3♠–4♣–4NT–5♦–5NT–**7♣** (North ♥K ♦K);
with ♥K held by the opponents instead: 5NT–6♦ (only ♦K) –**6NT**.*

### 6.4 Gerber (ace ask over NT)
**4♣ directly over partner's natural notrump is Gerber – an ace ask – wherever
notrump is established as the game**: over 1NT/2NT openings, over 1NT and 2NT rebids and
over **every natural 3NT** (opener's or responder's, placement or
rebid). Gerber always takes precedence over quantitative bids and jumps. The weak hand
that set 3NT knows nothing about partner's strength — so the captain (any seat) asks for
aces *before* a jump to 6NT. Used for slam hands where NT is "trumps" (against a suit
contract, 1430 RKC is used instead). Over a 1NT/2NT *rebid* only the **balanced hand
without a 5-card suit to show** asks (§5.7): a suit of one's own is shown first via New
Minor Forcing/checkback, and the slam goes via 4NT RKC in the agreed trump suit — Gerber
never asks for a suit.

**Captaincy governs the ask:** your own hand + partner's **shown minimum** ≥ 33 →
**4♣**; 31–32 → **quantitative 4NT** (partner bids 6NT with more than a minimum);
below that, game stands. Shown minimum for the notrump bid: 2NT rebid 18 · 3NT as
opener's placement 12 · responder's 3NT 13 (after a 2NT rebid or jump shift 6,
after a reverse or opener's 16–18 invitation 8) · responder's 2NT 11. Strong 2♣
has its own notrump system (§4.4) and is outside this. **Also after our negative
double** (1♦–(1♥)–X–P–1NT/2NT/3NT): a balanced doubler without a five-card suit counts
against the shown 12 — 21+ → 4♣, 19–20 → 4NT.

**Ace responses:**
| Response | Aces |
|---|---|
| 4♦ | 0 or 4 |
| 4♥ | 1 |
| 4♠ | 2 |
| 4NT | 3 |

**5♣ = king ask** (after the ace response):
| Response | Kings |
|---|---|
| 5♦ | 0 or 4 |
| 5♥ | 1 |
| 5♠ | 2 |
| 5NT | 3 |

**When 4♣ is NOT Gerber:** if the bid does not come directly over partner's natural
notrump, if a trump suit is already set (then 4♣ is a control bid, §6.2 — e.g. over
NMF's 3NT suggestion with a minor fit, or after an inverted minor), or if
the bidder has already bid clubs twice themselves (1♣–1♥–3♣–3NT–4♣ is natural).
Opener's 3-card support after fourth suit forcing sets no trump suit (§6.6) — a 4♣ over
a later 3NT is Gerber.

**Gerber is always answered.** Every 4♣ that is explained as Gerber gets its ace
answer, even on routes where the computer itself does not ask — e.g.
*2♣–2♦–2NT–3♦–3♥–3NT–**4♣***: responder with no ace bids **4♦**. The asker stops in
4NT when two aces are missing, otherwise bids 6NT.

**Gerber after an overcall.** When
an opponent overcalls at the four level directly over our Gerber ask (4♦, 4♥ or
4♠), the answer is counted from the overcall. The focus is the slam, not
penalising the overcall:

| Answer | Aces |
|---|---|
| Pass | 0 |
| X | 1 |
| cheapest bid | 2 |
| next step | 3 |
| the step after that | 4 |

Example *1NT–(P)–4♣–(4♥)*: Pass = 0, X = 1, 4♠ = 2, 4NT = 3. Over 4♠ the steps
move up: 4NT = 2, 5♣ = 3. The pass and the double are answers, never suggestions
to play there: the asker always bids on — 4NT when two aces are missing (5NT if
4NT has already been passed; partner's own 4NT answer is passed), the 5♣ king
ask when there is room, otherwise 6NT. If the opponents bid once more after the
answer, the structure no longer applies.

### 6.5 Exclusion Blackwood (five-level Voidwood) — *advanced/optional*
When **a trump suit is agreed** in a slam-oriented auction, a **jump to the
five level in a side suit** is Exclusion: "I am **void** in this suit – count
keycards but **ignore the ace of the void suit**".

**Responses (1430 steps, the ace of the void suit excluded):**
| Step | Keycards |
|---|---|
| 1st step | 1 or 4 |
| 2nd step | 0 or 3 |
| 3rd step | 2 without the trump queen |
| 4th step | 2 with the trump queen |

- **Trump queen ask:** the cheapest non-trump bid after the response (as in 1430 RKC, §6.1).
- **Boundary with the rest of the system:** only a **jump to the five level in a side
  suit** is Exclusion. Early splinters (§4.1) and Jacoby four-level bids (§4.1) are left
  untouched. Memory aid: **splinter early, Exclusion late; cuebids creep,
  Exclusion jumps.**

### 6.6 Fourth suit forcing (FSF)
When the partnership has bid **three suits**, a bid in the **fourth suit is artificial
and forcing** – not natural. It shows game values and asks partner to describe
more (usually: do we have a stopper for 3NT, or a hidden fit?).

We play **fourth suit = game forcing (GF)**. *(Alternative: forcing one round with
invitational strength 10+ – may be changed later.)*

*Examples:* 1♦–1♠–2♣–2♥ (fourth suit), 1♣–1♥–1♠–2♦ (fourth suit),
1♦–1♠–2♥–3♣ (fourth suit **after a reverse** — the auction is already game forcing,
but the stopper question for 3NT is real).

**Partner's responses (in priority order):**
1. show 3-card support for partner's major,
2. rebid a suit to show extra length (6-4 / 5-5),
3. bid NT with a stopper in the fourth suit,
4. (rarely) raise the fourth suit with 4 cards.

**Responder's continuation when opener showed 3-card support.** The support promises
**three** cards (with four, opener would have raised directly), so responder with
**only four** in the major has no 8-card fit:
**3NT** = an ordinary game hand, to play; **2NT** = **18+, forcing with slam interest**
— opener bids **3NT with a minimum (12–14)** and **4NT with a maximum (15–17)**,
and responder places **6NT** with 33+ combined; over opener's 3NT (minimum)
21+ asks with **Gerber 4♣** and 19–20 invites with **4NT** (§6.4), otherwise pass.
**4M** only with **5+ cards**.
*1♣–1♥–1♠–2♦–2♥–**3NT** (♥AQ65, 16 HCP)* · *1♣–1♥–1♠–2♦–2♥–**2NT**–4NT–6NT*
*(♥AQ65 with 20 HCP opposite opener's 16).*

**When fourth suit forcing does NOT apply:** passed hand, the opponents interfere, all
four suits bid at the one level, or responder has already made a jump shift / 2-over-1
(after a 2/1, responder's new suit is natural). After opener's **reverse** it does
apply (see the example above): opener responds with the same priority — 3-card support in
responder's major, extra length, 3NT with a stopper, a raise of the fourth suit with
four cards — and responder places the contract (4M in the fit, otherwise 3NT).

**Weak hand without a fit: preference or 1NT.** After
**1♦–1♥–2♣** opener has 5+ diamonds and 4+ clubs — the diamonds may be longer (6-4) —
so a weak hand goes **back to the first suit with two cards** (2♦), even with
three clubs. After **1♣–1♥–1♠** the clubs may be only three cards, so a weak hand
(6–10) with **exactly two** in opener's first suit and no fit bids **1NT**
instead of giving preference into a possible 5-card fit. *1♣–1♥–1♠–**1NT** with ♠AJ7
♥T7532 ♦T98 ♣J4 (6 HCP).*

**A fit in opener's SECOND suit = the usual raise ladder.**
If responder has 4+ cards in the suit opener showed in round 2 (e.g. 1♣–1♥–1♠), they
raise **according to support points**, just like all other raises in the system:

| Support points | Raise of opener's major |
|---|---|
| below 10 | cheapest raise (2♠) |
| 10–12 | jump raise = invitation (3♠) |
| 13+ | game (4♠) |

Two exceptions: (a) after a **reverse in a major** (1♦–1♠–2♥) the partnership almost
always goes to game, so the raise is split according to **fast arrival**:
**cheap raise (3♥) = strong** — 4+ support and opening values of one's own
(12+ support points), slam interest, **game forcing**; opener starts the cue round
(§6.2) with their cheapest control bid below game, even in their own suit
(3♠/4♣/4♦), or signs off in 4♥ without a control; responder cues back, asks
4NT with 33+ opposite the shown 16 (controls counted) or signs off in 4♥ — and over
opener's 4♥ sign-off responder still drives 4NT with 33+, and invites with 5♥ on 31–32.
**Jump to game (4♥) = the weaker hand** with 4+ support, no slam ambition.
No partscore escape is needed. A reverse in a minor (1♣–1♥–2♦) is raised cheaply
as before (4♦ = slam invitation, §5). (b) a **minor raise** is already at the
three level and is not graded upward (game in a minor needs eleven tricks — the route
goes via 3NT or the fourth suit).

**Opener's 1NT fallback is narrowed:** with a
**singleton/void in responder's suit** and a **5-card suit** of their own, opener
rebids the suit (two of the suit, minimum) instead of a lopsided 1NT — 1NT with a
singleton in partner's suit lies about the shape. *Example: 1=4=3=5 after 1♣–1♠
rebids 2♣, not 1NT.*

**Responder's rebid of their OWN suit is graded the same way.** With 6+ cards in their
own suit and no fit in opener's suits:

| Strength (HCP) | Responder's second bid |
|---|---|
| ≤ 10 | cheapest rebid (minimum, opener may pass) |
| 11–12 | **jump invite** in the suit (e.g. 1♦–1♥–1♠–3♥) |
| 13+ | **fourth suit (GF)** — the force places the game |

A cheap rebid says minimum, and opener correctly passes it. *Example: ♠73 ♥AKT743
♦KT7 ♣AQ (16 HCP) after 1♦–1♥–1♠ must not rebid 2♥ — 30 HCP combined would die in 2♥.
The hand goes the fourth-suit route instead, and the partnership reaches 3NT.*

### 6.7 Drury (two-way Reverse)
Applies when **responder is a passed hand** and partner opens **1♥/1♠ in 3rd/4th
seat** (where light openings are common). Limits the raise so you don't end up
too high.

**A passed hand plays Jacoby OFF, Bergen OFF and splinters OFF — Drury takes all
limit raises.** The threshold is measured in **support points**, not HCP: the hand with
4 trumps and a short suit goes into Drury, never into Jacoby/splinter. The full structure
after a pass:

| Response (passed hand) | Meaning | Forcing level / convention |
|---|---|---|
| 2♣ | limit raise **10–12 support points**, exactly **3** trumps | Drury (two-way) ● |
| 2♦ | limit raise **10–12 support points**, **4+** trumps | Drury (two-way) ● |
| 2♥ / 2♠ (raise) | 6–9 with 3+ support — simple raise (opener's 2NT game try as usual) | Non-forcing |
| 3♥ / 3♠ (jump raise) | preemptive: 4+ support, under 6 HCP (opener bids 4M only with 18+) | Sign-off |
| 4♥ / 4♠ | 5+ trumps, weak and shapely (under 10 support points) | Sign-off |
| 2NT | **natural invitation**: 11+ HCP balanced, at most 2 trumps — opener bids 3NT with 14+ (4M with 6+ trumps), 3M = minimum with 6+ trumps, otherwise pass | Invitational |
| 3♣ / 3♦ | natural, 6+ suit, weak (6–9) — opener passes with a minimum, bids 3NT with 16+ balanced, 4M with 16+ and 6+ trumps | Non-forcing |
| 1NT | semi-forcing as usual (§4.1, §5.1) | Semi-forcing |
| 1♠ over 1♥ | 4+ spades, as usual | Forcing (one round) |

**Opener's rebids:**
- **rebidding the major** (2♥/2♠) = light opening, **sign-off** (responder passes).
- **anything else** (new suit, game) = a real opening, accepts game / shows
  values.

Since responder is already a passed hand, everything is limited to game (no slam).

**The passed hand's other responses**: 1NT over
1♥/1♠ is semi-forcing as usual (§4.1, §5.1). Over **1♣/1♦** the
inverted raise is OFF — 2m = simple raise 6–11, non-forcing (§4.2 "Passed
hand").

### 6.8 Quantitative raise of partner's natural 3NT
When partner places the contract in a **natural 3NT** in an ordinary suit auction, that
is not automatically the last word. Captaincy (§5.2, honest slam gates) applies
here too: **your own hand + partner's SHOWN minimum ≥ 33 → drive.**

If partner **opened at the one level in a suit**, the shown minimum is **12 HCP** (the
fixed rule: a 12-point hand always opens). The threshold is therefore:

| Your hand | Action over partner's 3NT (Gerber first) |
|---|---|
| **21+ HCP** | **4♣ Gerber** — the slam zone (33) is reached even opposite partner's minimum; 6NT on the ace response, a 4NT stop if two aces are missing |
| **19–20 HCP** | **4NT quantitative** (31–32) — partner bids 6NT with more than a minimum, otherwise passes |
| 18 or less | pass — 3NT stands (better a system-correct miss than a gamble) |

The conditions are deliberately narrow: partner's 3NT must be the **last bid** of the
auction, the opponents must have been **silent** (their bids can turn 3NT into a
competitive bid rather than a show of strength), and your own hand must not have a
**void** — wild distribution doesn't belong in 6NT. Notrump openings have their own gates
(quantitative 4NT and Gerber, §4.3/§6.4). The same rule applies to **opener** over
responder's natural 3NT (shown minimum 13 after 1x–3NT, see §6.4). Aces are checked
via Gerber; **a grand slam requires certainty** (5♣ king ask, §6.4) → otherwise the
ceiling is 6NT.

*Background: the auction 1♣–1♥–1♠–2♦–2♥–3♦–3NT was passed out with 21 HCP
opposite the opening hand. The slam gates existed only in the named patterns of the
standard sequences (Jacoby 2NT, inverted minor, the 1NT rebid, MSS) — an ordinary suit
auction that ended in 3NT had no gate at all. The deal produced 12 tricks.*

### 6.9 Opener's slam try after responder's 3NT (the mirror case)
§6.8 applies to the captain who **hears** partner's natural 3NT. The mirror image is the
opener who **themselves** has extras: they have made an invitational jump in their minor
and responder has accepted game with 3NT.

The auction **1m–1X–3m (invitational jump)–3NT**. Opener's jump showed 16+ with 6+ in the
minor, and responder's 3NT accepted game. If opener has **genuine slam value
that they know of themselves — 19+ HCP with the running 6-card minor, no void** — they
make **a quantitative slam try: 4NT**. Responder raises to **6NT with a
maximum** for their acceptance (top of the range, or a fitting top honor K/A
in opener's minor), otherwise responder **passes** and 4NT stands.

Narrow on purpose (only genuine extras): from opener's seat
a 16–18 hand with a running minor is **indistinguishable** from a thin 26-HCP slam that
only makes double dummy, so only 19+ makes the try — otherwise pass (better a
system-correct miss than a blow-up). No control check, and a grand slam requires
certainty → the ceiling is 6NT.

*Background: North
♠K ♥AK3 ♦AT5 ♣AQT843 (20 HCP) opened 1♣, jumped to 3♣, and passed responder's 3NT,
although ♣K92 opposite let 6NT produce 12 tricks. Opener had no route at all to go further
(the bare pass).*

### 6.10 Slam invite in competition (control-complete 4NT)
The cue machinery in §6.2 lives in the standard sequences (Jacoby 2NT / NMF). But a
fit can also arise **through competition** — a negative/takeout double +
raise, a free response — and there was previously no slam route at all there: the
strong captain simply passed in game.

In competition an extra principle of caution applies: **cuebids leak information
to the opponents** (they guide their lead and defense). So the captain doesn't cuebid
when they don't need to. The rule (step 1, "control-complete 4NT"):

If the captain, after a **major-suit fit has been established in competition**, has all
of this —
- **genuine extras**: 17+ starting points, or 16+ with **3 controls** (A = 1 per ace,
  K counted via the A+K sum ≥ 3),
- **a first-round control (ace or void) in ALL three side suits** — they don't need
  to ask for controls, only for aces,
- and partner has **shown extras through a jump** (not just answered under compulsion) —

then they ask **4NT (RKC) directly**, without a cue round. The placement after the
response is conservative: **6M only when the keycard response is unambiguous** and the
keycard total is ≥ 4, otherwise stop in 5M. **A grand slam is never bid** from the
competitive situation.

Hands with genuine extras but **incomplete** controls (they would need a
cue round to find partner's control) are NOT covered by step 1. **Step 2**
covers them in the **cue-raise situation** — the control-bidding round after
1M–(overcall)–cue, and responder's 4NT with 16+ when all side suits are controlled
between us, see **§7.8 c**. Other competitive fits (negative double + raise,
free response) still have only step 1's control-complete 4NT.

*Background: South ♠KJT ♥A73 ♦AK97 ♣A95
(19, balanced) made a strong double over 1♥, partner responded FREELY 3♠, and South
raised to 4♠ and passed, although 6♠ made. Controls in everything, 19 HCP, partner showed
extras — still there was no way to ask.*


## 7. Competitive bidding
> Bidding when the opponents have opened (overcalls, doubles) and in competition after
> our own opening. Signals and leads: §8.

### 7.1 Overcalls and advances
- **Simple overcall** (1 or 2 level): good **5+ suit**, ~8–16 HCP. Suit quality comes
  before points.
- **Jump overcall** (e.g. (1♦)–2♠): **weak**, 6-card suit, preemptive (like a weak
  two). **If partner has already passed**, the six-card suit jumps with the full **6–10
  HCP** (*P–(1♣)–? with ♠QT8542 ♥A ♦KT32 ♣J5 → **2♠***); if partner has not passed,
  8–10 HCP overcalls at the 1 level and only 6–7 jumps. **Advancer over the jump
  overcall:** **3NT with 15+ HCP and a stopper** in their suit (takes precedence over
  the raise — nine tricks on partner's six-card suit); **new suit = 5+ cards and 15+
  HCP, non-forcing** (the overcaller raises with 3+ support, otherwise passes/corrects to
  own suit); **with support but no game interest: pass** — the raise is not needed; if
  the opponents bid 3x, advancer competes with **4m** (competitive, not invitational).
- **1NT overcall:** 15–18 HCP, good stopper in their suit — **play the same system as
  over a 1NT opening** (Stayman, transfers etc., §4.3), but with 15–18 HCP. Advancer's
  continuation after Stayman is also the same: **Smolen** (game-forcing 5-4 → jump
  in the shorter major after the overcaller's 2♦) and **garbage** (weak 5-5 → 2 of the
  better major, pass-or-correct). The **transfers and invitations** are also as after
  the opening: 0–7 passes, 8–9 invites, 10+ bids game.
  **If advancer's Minor Suit Stayman is interfered with** (1x–1NT–P–2♠–(their suit
  bid below 3NT)), the overcaller bids **3NT as a sign-off with a stopper in their
  suit** — we know too little about advancer's strength to go up in the minors. An
  artificial system response (Stayman, transfer, 2♠) is never a suit to raise "with a
  fit". *1♥–1NT–P–2♠–(3♥)–**3NT**.*
- **Balancing (pass-out seat):** after their 1-level opening and two passes, fourth
  hand has the whole §7 arsenal (overcall/X/Michaels/Unusual 2NT) — the deal is not
  passed out with a clear action in hand.
- **"Borrow a king" in balancing:** in the pass-out seat partner is marked with
  values (the opponents stopped low), so you may act **~3 HCP lighter** than in direct
  seat. The floors drop by a king:

  | Action | Direct seat | Balancing |
  |---|---|---|
  | Simple overcall (5+ suit) | 8 HCP | **5 HCP** |
  | Takeout X (short in their suit, support for the others) | 12 (10 with perfect 4-card shape) | **9** (shape **7**) |
  | 1NT overcall (balanced w. stopper) | 15–18 | **11–14** (classic reopening 1NT) |

- **The advancer discount:** the player who ANSWERS partner's balancing action knows
  that the king has already been borrowed — otherwise the same king is counted twice
  and partscore values are inflated to game. So, in general, over ALL openings we
  balance against (the 1 level here; weak twos/preempts in §7.7):
  - **Responding to partner's balancing 1NT (11–14):** the whole notrump system
    (§4.3) with all thresholds **3 HCP higher** — **11–12 = invitation, 13+ = game**,
    weaker hands stop. The 1NT bidder accepts the invitation with 13–14. Their X
    along the way changes nothing.
    *1♦–P–P–1NT–P–2♥–P–2♠ with ♠KT983 ♥Q4 ♦T4 ♣A654 (9) → **pass**.*
  - **Raising partner's balancing overcall:** support points **−3**, and without
    genuine game values *after* the discount the raise is capped at the **3 level**.
    Example: 1♥–P–P–1♠–P — 11 support points raises to 2♠ (not an invitational 3♠),
    14 bids an invitational 3♠ (not 4♠).
  - **Responding to partner's balancing X:** the thresholds for a jump (9–11) and a
    cuebid (12+) are counted on **HCP −3**. Example: 1♥–P–P–X–P — 10 HCP responds
    the cheapest 1♠ (not the jump to 2♠), 13 HCP jumps to 2♠ (not a cuebid).
  Direct seat is unaffected. The balancer pushes on with genuine extras — the
  discount only moves WHO carries the show of strength to the one who actually
  has it.
- **17+ never sells out.** If a 17+ hand fits no window — too strong for the capped
  overcall (ceiling 16), the wrong shape for the takeout X (requires shortness in
  their suit), and without a 5+ suit of its own to show — **it doubles anyway**
  instead of passing. The outlet is the same one the §7.7 defense already has against
  weak twos and preempts. The typical case: a 20-count whose only long suit is
  **opener's own** (KQJ964 of hearts over their 1♥) — a pass would sell 1♥ on the
  spot. The X is takeout: partner must respond, and the strong hand describes itself
  on the next round.

  Michaels / Unusual 2NT (shape bids, 5-5) and the strong 17+ X are unchanged —
  they rest on shape/strength, not on the borrowed-king room. Suit quality and
  shortness in their suit are still required; the king only lowers the HCP threshold
  on top of the shape requirements.
- **Total points for the overcall floors:** the floors for a **simple overcall** and
  a **takeout X** read **total points** — `max(HCP, starting points)` ("never
  downgrade", the same measure used throughout rebidz) — so a hand with good shape
  overcalls one floor earlier (e.g. 7 HCP with a KQJ109 five-card suit = 9 starting
  points → 1♠ in direct seat). **Additive** on top of "borrow a king": total points
  are the shape lever, the king is the seat lever — so in balancing, e.g., the floor
  of 5 is read in total points. Two guards on the lift:
  - **The quality guard:** the lift requires a **quality suit** (3+ of the top 5 in
    the overcall suit) — "suit quality comes before points". Two length points on
    junk suits (5-5 with QJ975) are not enough; without a quality suit the raw HCP
    floors apply.
  - **The preempt guard:** preemptive material (6+ suit with raw 6–10 HCP) is not
    lifted — it should remain a weak jump overcall, not be turned into a
    "constructive" overcall.
  **Raw HCP is kept** where shape does not belong: the 1NT windows (notrump
  valuation), the overcall ceiling of 16 and the whole 17+ steering (X first).
  Advancer's fit thresholds (cue = limit raise+ at 11+, fit-jump at 10+) read
  **support points** `max(HCP, support points)` — the same measure the other raises
  use.

**The overcaller's preference between advancer's two suits:** if partner (advancer)
has shown two suits of their own (the first promises 5+) and the second is the latest
bid, the overcaller chooses with the same criteria as advancer's preference (below):
if the preference costs no level, equal or longer support in the first suit is
enough; if it costs a level, a difference of 2+ cards is required; never past game,
better support in the second suit → pass. *1♦–(1♥)–P–(1♠)–X–P–P–(2♣)–P–**2♠** with
♠KT9 ♥AT876 ♦73 ♣J87.*

**Responses to partner's simple overcall:**
| Response | Meaning |
|---|---|
| raise | support, competitive/preemptive (not invitational in itself) |
| **cuebid in their suit** | limit raise or better (good support, forcing) |
| new suit | natural, constructive, non-forcing |
| 1NT / 2NT | natural, stopper in their suit, suitable strength |
| fit-jump (jump in a new suit) | good support + own side suit, invitational+ |

**Advancer with support would rather PASS than bid a new suit.** The overcall
promises 5+, so **3+ support is a fit**. If the hand is not good enough for a raise
(e.g. a minimum opposite partner's **balancing overcall**, where the king has already
been borrowed — the discount above), advancer **passes** and **competes further if
the opponents bid again**: opposite a 1-level overcall, 3+ support with **6+ HCP**
raises to the **2 level** as soon as the opponents have bid or doubled after the
overcall (8+ trumps, the Law of Total Tricks) — whatever the support points say after
the discount; the 3 level requires the usual points. A new suit **denies support** and
is bid only without a fit. Otherwise advancer after a balancing overcall responds with
the same table as in direct seat (new suit 5+/8+, notrump with a stopper), with the
discount on the raise.
*1♦–P–P–(1♥)–P–? with ♠KQ42 ♥QJ32 ♦J2 ♣653 → **pass** (not 1♠, which can end in a
4-2 fit); if opener bids 2♦ → **2♥**.*

**The overcaller corrects to own suit after advancer's new suit.** Advancer's new
suit is non-forcing — but with **at most two cards** there, the overcaller goes
**back to own 5+ suit** at the cheapest level (non-forcing; at the 3 level only with
6+ cards, never past game). With 3+ cards in advancer's suit the overcaller passes or
raises as usual (5-3 is enough). *…–(1♥)–P–(1♠)–P → **2♥** with ♠53 ♥AT965.*

**The overcaller's rebid after advancer's 1NT.** After 1x–(1y)–P–(1NT)–P advancer
has shown **8–10 HCP, a balanced hand and a stopper** in the opening suit. The
overcaller bids naturally:

| Overcaller's bid | Meaning |
|---|---|
| pass | balanced hand with a five-card suit (5-4-2-2 included) |
| 2 of own suit | six cards, minimum — sign-off |
| 3 of own suit | six good cards (two of ace/king/queen) and 14–16 HCP — invitation |
| 4♥ / 4♠ | seven cards and 12+ HCP |
| new lower suit at the 2 level | four cards and a singleton or void on the side — non-forcing, advancer picks the suit |

A thin six-card suit, or a seven-card suit below 12 HCP, settles for the 2 level.
In a minor there is no game to jump to: the good long minor with 14–16 HCP invites
with 3♣/3♦. *1♣–(1♠)–P–(1NT)–P → **4♠** with ♠AKJ9832 ♥– ♦K742 ♣Q5.*

**The overcaller after advancer's simple raise.** After 1x–(1M)–P–(2M) — even with
their double in between — the raise promises **6–9 with support**. The overcaller
(total points, as for the overcall floors):
- **under 16 → pass**;
- **16–17 with a 4-card side suit** (not theirs) below 3M → **new suit = game
  try**: 5+ in the overcall suit and 4 in the new one, **non-forcing**;
- **16–17 without a side suit → 3M = game invitation**;
- **18+ → 4M directly** (the try can be declined, so a game hand does not ask).

**If opener bids again after the raise** (1♣–(1♥)–2♣–(2♥)–2♠/3♣–?): the raise
promises 3+ support, so with a **six-card overcall suit** we have nine trumps →
**3M competitive, non-forcing** (the Law of Total Tricks). **18+ → 4M**. Five cards
under 18 → pass (eight trumps are not enough for the 3 level). If their bid is above
3M, only 4M (18+) remains. *♠KT73 ♥KQ7632 ♦K6 ♣A (15 HCP) → **3♥**.*

**Compete to 3M over their bid even with five cards — "both, each for its own
reason":**
- **The overcaller with only five cards** competes **3M not vulnerable with 13+
  HCP** ("we probably have as many points as the opponents or more, and the
  higher-ranking suit"). **Vulnerable**, the overcaller passes and lets partner decide.
- **Advancer with FOUR trumps** always competes **3M** when the bidding comes back
  (the overcall promises five → nine trumps = the 3 level, the Law of Total Tricks),
  regardless of vulnerability. With three trumps advancer passes as usual.
- A **3M over their bid is always a competitive bid, never an invitation** —
  partner passes even with a maximum (the game-invitational 3M exists only when the
  opponents have passed after the raise).

*(1♦)–1♠–(X)–2♠–(3♥)–**3♠** with ♠AQT98 ♥J5 ♦A4 ♣QT43 (13 HCP, not vulnerable).
Vulnerable, South passes, and North with ♠K742 bids 3♠ when the bidding comes back.*

Advancer answers the try/invitation: **3M = minimum (6–7), sign-off** — the
overcaller passes; **4M = maximum (8–9)**; over the 3M invitation, pass or 4M. Major
overcalls only. *1♦–(1♥)–P–(2♥)–X–? with ♠AKQ4 ♥QJ8542 ♦A65 ♣— (16 HCP, 19 total
points) → **4♥**; with ♠AKQ4 ♥QJ854 ♦K65 ♣32 (17 total points) → **2♠** (try), and
advancer with ♠982 ♥T76 ♦KJ3 ♣AJ74 (9) → **4♥**.*

**The overcaller after partner's double of their bid over the overcall.** In
(2♦)–2♥–(3♦)–**X**–P–? partner's double is cooperative: values, short in their suit
— "partner chooses". The overcaller does **not** sit for it with **at most one card in
their suit or a 6+ suit of their own**: rebid the suit — **game with 7+ cards, or 6+
and 11+ HCP**, otherwise the cheapest level. With 2+ in their suit and at most five
of their own the double stands (pass = penalty). *North with ♠Q84 ♥KQJ8762 ♦— ♣Q97
bids 4♥ over 3♦ doubled.*

**The overcaller's second suit = "choose".** If partner overcalls and then bids a
**new suit** (e.g. 1♥–(1♠)–3♥–P–P–**4♦**), partner shows two suits and asks advancer
to **choose** — it is not a strength bid to pass on points. Advancer gives
**preference to the overcall suit** when support is better there, **regardless of
points**: if the preference costs no level (the overcall suit ranks above the other,
4♦ → **4♠**), equal or longer length in the overcall suit is enough; if it costs a
level (1♦ overcall, then 2♠ → 3♦), a clear difference (2+ cards) is required. Never
past game. Better support in the other suit → pass/raise as usual.
*With ♠K9873 ♦T86, advancer bids **4♠** over 4♦ — it costs nothing.*

**Advancer competes up to the fit (the Law of Total Tricks):** if partner overcalled
at the **2 level**, that promises a good **6+ suit**, so **3-card support = 9-card
fit**. If the opponents then find their own fit (e.g. **1♠–(2♥)–2♠**), advancer
should **not sell out** but compete:

| Advancer's bid | Meaning |
|---|---|
| **3 of partner's suit** (e.g. 3♥) | 3-card support (9-card fit) → compete on the Law of Total Tricks (non-forcing) |
| **game** (4M) | 3-card support + genuine game values (13+ support points) |
| Pass | too weak (< ~8 support points) — don't compete on a bust; or the competition has already pushed the bidding to the 4 level without game values |

The law: with **9 combined trumps** the 3 level is safe to compete to (if it goes
down, their contract would usually have made). A **1-level** overcall (only 5+
promised) requires **4-card** support to compete to the 3 level.

**Advancer responds to a 2-level overcall with the same table as at the 1 level.**
When responder has passed, e.g. **1♥–(2♣)–P–?**:

| Advancer's response | Meaning |
|---|---|
| **cue in their suit** (2♥) | limit raise or better: 3+ support, 11+ support points, forcing |
| **raise** (3♣) | 3+ support, at least **6 support points** (the raise lands at the 3 level) |
| **new suit** (2♠) | natural, constructive, non-forcing: 5+ cards, 8+ HCP — only at the 2 level and never their suit |
| **2NT** | balanced hand with a stopper in their suit, 11+ HCP (there is no 1NT over a 2-level overcall) |
| fit-jump | 4+ support + own 5+ side suit, 10+ support points |
| pass | none of the above (e.g. 8–10 balanced without support) |

**Advancer's new suit is bid at the cheapest level:** over **1♦–(1♥)–P** advancer
with 5+ spades and 8+ HCP bids **1♠**, not 2♠ (an unmotivated jump).

**The overcaller answers the fit-jump:** with **extras** (12+ total points, or a 6+
suit of their own with 10+) **game in the overcall suit** (minor: 3NT with a stopper
in their suit if there is room, otherwise 5m); without extras the **cheapest
return** to the overcall suit (non-forcing) — if that return is at the game level it
is bid anyway, since the fit-jump is invitational+. *After 1♠–(2♥)–P–4♦–P the
overcaller returns to 4♥, not 5♦.*

**A jump to game in one's own suit is to play, not a fit-jump** (bug report
#182, 2026-12-21): the advancer's **4♥/4♠** (or 5m) over partner's overcall places
the contract. The overcaller **passes** — the game bid is not raised, not even
when they double (5♥/5♠ is never an invitation, §6). *1♣–(2♦)–X–4♠–(X): the
overcaller passes with ♠T32 ♥K7 ♦QJ8652 ♣42, not 5♠.*

**3-card support opposite a 1-level overcall = 8 trumps → raise to the 2 level.**
The overcall promises 5+, so three cards are a fit: advancer **makes a simple raise
from 6 HCP** — even when the opponents have already raised
(**1♥–(1♠)–2♥–2♠** with ♠A75 ♥AQT ♦9873 ♣983), and even when partner has since
passed (competitive raise). Never a jump or game on three cards, and if they push the
cheapest raise to the **3 level**, advancer passes (8 trumps do not compete there).

**The overcaller answers the cuebid when the opponents are silent.** Advancer's cue
is forcing — if the overcaller passes, the cuebid is played in the opponents' suit
(1♦–(1♠)–P–(2♦\*)–P–**P**–P leaves advancer playing 2♦). The overcaller values in
total points (HCP with length points):

| The overcaller's answer to the cuebid | Meaning |
|---|---|
| **game in the major** (4M) | extras: **14+** total points (14 + the cuebid's 11 = game) |
| **3NT** | minor-suit overcall, 14+ **with a stopper** in their suit |
| **cheapest return** to own suit (e.g. 2♠) | minimum (under 14) — non-forcing |

The cuebidder then continues. After a **major-suit overcall** the cue-raise is **not
game forcing** — the overcall can be 8 HCP:

| The cuebidder's second bid after the minimum answer | Meaning |
|---|---|
| **pass** | pure limit raise (under 13 support points) |
| **3M** | invitation, **13–14** support points — the overcaller raises with more than a minimum (11+), otherwise passes |
| **cue again** (e.g. 3♣) | **15+** (15–18): forcing. The overcaller bids **4M with 10+** total points, **3M with a weak overcall** — and 3M is passed |
| **4M** | 19+ support points, or when the second cue does not fit below 3M |

**Never 3NT with a singleton or void** when the major-suit fit is known.
*1♣–1♥–P–2♣–P–2♥–P–? with ♠87654 ♥A64 ♦— ♣AKJ92 (18 support points) → **3♣**;
opposite ♠QJT ♥KQ873 ♦972 ♣86 the overcaller answers 3♥ and that is passed.*
After a **minor-suit overcall** the usual applies: a pure limit raise passes, 13+
drives to game (3NT with a stopper in their suit, otherwise 5m).

**The overcaller does not sell out after partner's cue-raise either:** the mirror of
the rule above. If advancer cuebid their suit (limit raise or better in your suit) and
the opponents then competed further **before** you could answer the cue — e.g.
**1♥–(1♠)–P–(2♥\*)–3♥** where 2♥\* is advancer's spade raise — you may **never
pass** and leave the deal: the cue-raise has already promised the fit.

| The overcaller's bid over their competition | Meaning |
|---|---|
| **game** in your suit (e.g. 4♠) | extras: **own 6+ suit** or **14+ HCP** — bid game rather than sell out |
| **cheapest own suit** (e.g. 3♠) | minimum overcall — compete up to the fit (non-forcing), never sell out below it |
| Pass | only if your suit has already been pushed to the 4 level without game values |

**Raising a partner who just PASSED:** if partner's last call in a competitive
auction was a **pass**, partner has shown a minimum without game interest. All raises
of partner's suit are then only **competitive** — cheapest level, never an
invitational jump or a blast to game, and never up to the game level (a negative
doubler with 13 support points does not bid 5♣ after opener has just passed — 2♣
competes just enough, and partner can bid on with extras).

### 7.2 Two-suited overcalls (Michaels + Unusual 2NT)
Two ways to show **5-5** (or better) directly:
- **Michaels cuebid** (cue of their suit):
  - cue of their **minor** (e.g. (1♣)–2♣) = **both majors**.
  - cue of their **major** (e.g. (1♠)–2♠) = **the other major + diamonds**.
  - **The principle: Michaels ALWAYS shows the two HIGHEST unbid suits, Unusual
    2NT the two LOWEST.** Both suits are therefore always known. Consequence:
    **major + clubs** over their major (♠+♣ over 1♥, ♥+♣ over 1♠) has no two-suited
    bid — that hand overcalls naturally in the major.
- **Unusual 2NT** (jump to 2NT) = the **two lowest unbid suits**.
  - **Floor 8 HCP**: shape (5-5) alone is not enough. With only a stray point or two
    the two-suited bid forces partner to the 3 level with neither defense nor
    trick-taking strength, so under 8 HCP the hand **passes**. The ceiling is open
    (5-5 is weak *or* strong). The floor is flat — unlike the simple §7 overcalls,
    the shape bid "borrows" no king in balancing.

**Strength zones:** play "two zones" — either **weak** (preempt-like, ~8–11 HCP)
or **strong** (game-going), avoid the middle.

**Advancer:** gives **preference to whichever of partner's shown suits advancer is
longest in** (equal length → the major; in an **uncontested** auction after Michaels
or Unusual 2NT → the cheaper, see the tables below). In an **uncontested** auction
advancer may **never pass** — the two-suiter must be taken out. If the opponents are
in the auction there is **room to pass**. Without a major fit over a Michaels of a
major, advancer gives preference to partner's **diamonds** (3♦) — there is no 3♣
pass-or-correct; the suits are known.

**Michaels continuations, uncontested** (apply as long as the opponents are silent
after the Michaels bid):

| Advancer's bid | Meaning |
|---|---|
| **Preference at the lowest level** (2♥/2♠; 3♥ over their 1♠) | **Sign-off.** Forced — may have **0 points**. Equal length in partner's majors → the **cheaper** (hearts): the escape to spades remains. |
| **Cue in their suit** (3♣/3♦; 3♥ over their 1♥) | **Game interest, forcing:** 8+ HCP and 3+ support in one of partner's majors. |
| **Jump to 3♥/3♠** | **Preemptive:** four-card support and under 8 HCP (the Law of Total Tricks). Not an invitation. |
| **3NT** | Sign-off: 15+ HCP, no three-card support, stopper in their suit. |
| **Own suit** (the fourth suit, lowest level) | **Only with at most ONE card in BOTH of partner's suits** and a six-card suit of its own. Natural, non-forcing — the overcaller passes. With two cards in either of partner's suits, normal preference is given. |
| **3♦** (over Michaels of a major, without major support) | **Preference to partner's diamonds — sign-off**, forced, may have 0 points. The overcaller passes. |
| **4♥ over their 1♠** | Support and 12+ HCP (the preference is already at the 3 level, there is no room for the cue). |

**The overcaller after the sign-off** — partner may have 0 points, so the
overcaller's own hand carries the weight (deliberately low thresholds, with a bit of
gambling): **up to 14 HCP pass · 15–17 invitation (3M) · 18+ 4M.** If the
preference is already at the 3 level there is no invitation: 18+ bids game, otherwise
pass. Advancer **accepts the invitation with 8+ HCP.** *(1♦)–P–P–2♦–P–2♠ with
♠K9532 ♥AQJ63 ♦Q4 ♣K (15 HCP) → **3♠**, not 4♠.*

**After advancer's cue** the overcaller shows strength: **up to 10 HCP → the
cheapest suit at the lowest level** (3♥ — says nothing about which major is better);
**11+ = game forcing: 3♠**, or **4M directly with a six-card major**. Advancer then
places the contract in the fit: opposite the weak answer game with 12+ HCP,
otherwise stop (pass / 3♠); opposite the strong answer always game. *(The
overcaller's 11+ bids are rebidz's own extension — standard descriptions only say
"all other bids are game forcing".)*

**After the preemptive jump:** 16+ HCP → 4M, otherwise pass.

**Late cue after their 1NT response:**
*(1♣)–pass–(1NT)–pass–(pass)–**2♣*** and *(1♦)–pass–(1NT)–pass–(pass)–**2♦***.
The hand that passed over the opening comes back when they have stopped in 1NT. A
5-5 hand would have bid Michaels directly, so the late cue promises **both majors, at
least 4-4, and 13+ HCP**. The rebidz bots bid it on exactly those requirements (4+/4+
in the majors, 13+ HCP). Partner may **never pass**:

| Advancer's bid | Meaning |
|---|---|
| **2♥ / 2♠** | **Preference** to the longer major (equal length → hearts). Sign-off, forced — may have 0 points. The overcaller passes. |
| **Cue 3♣ / 3♦** | **Game interest, forcing:** 8+ HCP and 3+ support in a major. |

**No preemptive jump** here (unlike direct Michaels) — partner may have only four
cards, so nine trumps are not guaranteed. *♠KQ964 ♥J65 ♦865 ♣J8 → 2♠.*
After the cue (rebidz's provisional interpretation): the overcaller's **3♥** =
minimum 13–14 (says nothing about the majors), **3♠** = maximum 15+ (game
forcing); advancer then places the contract in the fit (opposite a minimum: game with
12+, otherwise stop).

**Slam exploration is systems on** — no Michaels special. The usual competitive slam
rule (§6.10) applies: a strong captain with first-round control in all side suits and
a known major fit asks with **4NT (1430)**. The overcaller's **strong answer to the
cue** counts as "partner has shown extras" (the requirement otherwise met by a jump).
Trumps are the major — **a cuebid in the opponents' suit never sets trumps**.

**Continuations after Unusual 2NT, uncontested** (as much of the Michaels structure
as can be adapted, plus specific rules for the minor-suit fit; apply as long as the
opponents are silent after 2NT). 2NT shows the two lowest unbid suits: over 1♥/1♠ =
**♣+♦** · over 1♦ = **♣+♥** · over 1♣ = **♦+♥**. **2NT is forcing** — partner may
never pass uncontested.

| Advancer's bid | Meaning |
|---|---|
| **Preference at the lowest level** (3♣/3♦/3♥) | **Sign-off.** Forced — may have **0 points**. With 3+ hearts, hearts is chosen (like the Michaels major); otherwise the longer suit, equal length → the **cheaper**. |
| **Cue in their suit — heart fit** (3♣ over 1♣, 3♦ over 1♦) | **Game interest, forcing:** 8+ HCP and 3+ hearts (as with Michaels). |
| **Cue in their suit — minor fit** (3♥ over 1♥, 3♠ over 1♠) | **Game interest, forcing:** **11+ HCP** and 3+ support in a minor. The floor is higher than with Michaels because the cue is **above** the preference level and forces to the 4 level. |
| **Jump to 4♣/4♦** | **Preemptive:** four-card support and under 8 HCP. Not an invitation. |
| **5♣/5♦ directly** | Support and **12+ HCP**. Over their major, **four-card** support is required (with three-card support the cue asks first); over their minor, without heart support, three-card support is enough — there is no minor-suit cue there. |
| **3NT** | Sign-off: 15+ HCP, no three-card support in either of partner's suits, stopper in their suit. |
| **Own suit** (the fourth suit, 3 level) | **Only with at most ONE card in BOTH of partner's suits** and a six-card suit of its own. Natural, non-forcing — the overcaller passes. |

**The overcaller after the sign-off** — partner may have 0 points:
- **Minor** (game requires eleven tricks — "one notch higher"):
  **up to 16 HCP pass · 17–19 invitation 4m · 20+ 5m.** Advancer **accepts the
  invitation with 8+ HCP.**
- **Hearts** (the preference is already at the 3 level, no room for an invitation):
  **18+ → 4♥, otherwise pass** — the same as Michaels over their 1♠.

**After advancer's cue** the overcaller shows strength: **up to 10 HCP → the
cheapest suit at the lowest level** (3♦/3♥ with a heart fit · **4♣** over their
major); **11+ = game forcing:** **4♥** with a heart fit · over their major **4♦**
(partner chooses game in the fit), or **5m directly with a six-card minor**. Advancer
then places the contract in the fit: opposite the weak answer **4♥ with 12+ HCP** /
**5m with 15+ HCP**, otherwise stop; opposite the strong answer always game. *(The
answers to the minor-suit cue — 4♣ weak / 4♦ strong — and the 15 threshold are
rebidz's own adaptation of the Michaels pattern.)*

**After the preemptive jump to 4m:** 16+ HCP → 5m, otherwise pass.

**Slam = systems on:** **if the points for slam are confirmed and we are at the 4
level → 4NT (1430 RKC)** — even with a minor as trumps. "Confirmed" is captaincy:
own HCP + partner's **shown minimum** ≥ 33. Example: the overcaller invites with 4♣
(shows 17+) and advancer has 16+ → 4NT; the overcaller's strong answer to the cue
shows 11+. The responses are the usual steps with the agreed suit as trumps. If the
response is **above 5 of the trump suit** (clubs/diamonds), only the slam remains —
the points were confirmed, so it is bid. With a heart fit the usual competitive slam
rule (§6.10) also applies.

If the opponents enter the auction after 2NT, the general rules apply (preference one
level higher, escape, the strong hand bids on).

**Responder over THEIR Unusual 2NT:** in addition to raising partner's major
(§7.8 e), responder bids **4 of the other major to play** with **opening strength
(12+ HCP) and a self-sufficient suit** — six cards with AKQ, or seven with at least
two of A/K/Q. *1♥–(2NT)–? with ♠AKQJ865 ♥Q4 ♦3 ♣K82 → **4♠**.* Only over Unusual
2NT (over Michaels the other major is theirs).

**The preference applies even when the opponents have raised their own suit:**
after **1♠–(2NT)–3♠**, advancer gives preference with **4♣/4♦** — the bid just lands
one level higher. The room to pass in competition is explicit: at the **4 level**
4+ cards in the suit OR 8+ HCP are required, at the **5 level** 4+ cards AND 8+ HCP.
*1♥–(2NT)–4♥ with ♣Q2 ♦9 and 10 HCP → pass, not 5♣.*

**The two-suited overcaller's own continuation:**
- **Doubled without preference:** the bid is artificial and must never be played →
  escape to the longest shown suit.
- **The opponents bid over it and partner passed:** only the **strong zone** bids
  on — **15+ HCP, or 13+ with 6-5** — then the longest shown suit at the cheapest
  level, never past game. *1♥–(2NT)–4♥–P–P with ♦A8643 ♣AKT732 (20 HCP) →
  5♣.* Weak zone → pass (partner had nothing to say; it is not the overcaller's hand
  to bid on).

**After the preference in competition.** If the opponents have bid in between
(*(1♦)–2♦–(X)–2♥–(2♠)*), partner's choice is still only a choice between your two
suits — it may be a singleton and zero points. The same threshold as undisturbed:
**up to 14 HCP pass.** *♠KQJT52 ♥KQT96 ♦5 ♣8 (11 HCP) → **pass**, not 4♥.*

### 7.3 Takeout Double
The takeout double is our most important double. It asks partner to **bid
their best unbid suit**; it is a request for *information*, not a penalty. The
requirements change with how many suits the opponents have already bid.

**After one bid suit (their opening, e.g. (1♣)):**
- Short in their suit (**at most 2**), **3+ cards in each of the three unbid
  suits**, from **10 HCP**.
- If you hold a good **5-card suit** of your own, you prefer a natural
  overcall – then it is not a takeout situation.
- **Balanced opening hand with three cards in their suit:** a 4-3-3-3 with
  **12+ HCP** and support for all three unbid suits **also doubles** — it has
  no other way into the auction (too weak for the 1NT overcall, or no stopper,
  and no 5-card suit). Below 12 HCP the balanced hand passes. *P–(1♣)–? with
  ♠AKQ9 ♥QT4 ♦K82 ♣642 (14 HCP) → X.*

**The strong hand (17+ HCP) – double first, show the suit later:**
- A hand with **17+ HCP** is **too strong for a simple overcall**: partner may
  pass the overcall, and a cold game is missed. So it **doubles** first
  (takeout, **regardless of shape**) and **then bids its own suit** on the next
  round. The sequence itself – double first, then bid the suit – already shows
  a **strong one-suiter** that partner may not pass; **no jump** is needed to
  show the strength. *Ex:* (1♣)–X–(P)–1♥–(P)–**1♠**.

*The continuation – we take it slowly (partner's response was forced and may
be 0 HCP):*
- **Partner (the advancer) must respond** to the strong hand's suit – a forced
  bid that **promises no points**:
  - With **3-card support** for the suit: **simple raise** (0–3 HCP) · **jump
    raise** (4–6 HCP, invitational) · **game** (7–9 HCP) · **cuebid in their
    suit** (10+ HCP, game + slam interest). The cuebid is made only when it fits
    **below game**: if they have raised past it, game is bid directly (bug report
    #188, 2026-12-25 — *1♣–X–2♣–3♣–P–3♥–(4♣): 4♥, not 5♣*).
  - **Without support:** rebid an **own suit** (5+ long), otherwise the
    **second-longest unbid suit**.
- **The strong hand then decides** (after a response without support): with a
  **5-card suit**, or 6+ but **under 22 total points**, it rebids the suit at
  the **lowest level** (partscore – never game opposite a broke partner). With
  a **6+ card suit and 22+ total points** it **jumps** to the **three level =
  game forcing**.
- **Partner over the three-level jump:** **game in the suit** with 1–2 card
  support, otherwise **3NT** (denies any support).
- **The free-bid rule:** a *forced* bid promises nothing, but if partner bids
  **voluntarily again** (on the next round, or despite interference by the
  opponents) it shows **values**.
- **The strong doubler WITHOUT a suit of its own:** a balanced 17+ hand that
  doubled and has no 5+ unbid suit does not sell out in round 2 either.
  Opposite partner's **jump** (9–11): game — 4M with 4-card support, otherwise
  3NT with a stopper in their suit, otherwise 5m with 4-card support. Opposite
  partner's **cheap response** (0–8): 4-card support for the major → raise
  (17–18 one level, 19–21 jump raise, 22+ game); otherwise notrump with a
  stopper — 17–19 cheapest notrump, 20–21 2NT, 22+ 3NT. *1♦–X–P–3♣–P–**3NT**
  with ♠Q432 ♥AQJ9 ♦AQ4 ♣A2.*

**The natural overcall over two bid suits — the sandwich seat:** partner has
passed and both opponents have shown values, so only the **sound simple
overcall**: **5+ cards in an unbid suit** — at the one level a quality suit
(3 of the top 5) from **10 HCP**, at the two level **11+ HCP** with 6+ cards
(or 5 with quality). Ceiling 16 (17+ doubles). No jump overcalls and no
sandwich 1NT (pass and balance instead). *(1♦)–P–(1♥) with ♠AQJ85 ♥63 ♦K92
♣T74 → **1♠**; with ♣J8532 and 11 HCP → pass.* The double below is tried
before the overcall.

**After two bid suits (opening + response, e.g. (1♦)–(P)–(1♥)):**
- When the opponents have already bid **two** suits, X promises **4-4 in the
  two unbid suits** (here ♠ + ♣), from **10 HCP**. Partner has only two suits
  to choose between, so **exactly 4-4** is required (with a 5-card unbid suit
  you prefer to overcall).
- **The strong one-suiter doubles here too:** with **17+ HCP and a 5+ unbid
  suit of its own** an overcall that can be passed out is too risky –
  **double first and show the suit on the next round**, exactly as over the
  opening alone. The continuation is the same as above (forced response, the
  strong rebid, the support steps). *Ex:* (1♦)–(P)–(1♥)–**X**, then **2♠**
  over partner's forced 2♣.
- **Double followed by an own suit is strong but not forcing** (bug report
  #170, owner decision 2026-12-18). The advancer answers the strong rebid as
  follows: **without support** (at most two cards in the doubler's suit) always
  pass with **fewer than 6 HCP** and bid on only with 6+. **With support** (3+
  cards): **0–3 HCP pass**, **4–7 HCP invite** (jump raise), **8+ HCP game**.
  *Ex:* P–(1♣)–X–(P)–1♦–(P)–1♥ with ♠T72 ♥Q7 ♦J962 ♣5432 → **pass**. Because the rebid can
  be passed, **the doubler jumps one level with 20+ HCP** (never beyond game);
  with 17–19 the suit is bid at the lowest level.
- The advancer **never responds in one of their bid suits**.
- The whole situation is an ordinary decision from your own hand: rebidz
  doubles with 4-4 in the unbid suits from 10 HCP in every auction.

**Against their weak twos and preempts (same tool, stronger requirements):**
- The action is more dangerous at a higher level, so the floor is higher.
  **Against a weak two:** **12 HCP** (not vulnerable) / **13 HCP**
  (vulnerable) in direct seat, **10 HCP** in balancing seat. **Against a
  preempt** at the three level or higher: **14+ HCP**. The shape is the same –
  short in their suit, support for the unbid suits.
- **In balancing seat against a weak two** the X may also be *offshape* with
  **up to 3 cards in their suit** (in direct seat at most 2) – in the
  pass-out seat a double with three small in their suit is standard. The HCP
  floor of 10 still applies.

**The advancer's response (partner of the doubler):**
- **Never** passes the double. Bids the **longest unbid suit**, as cheaply as
  possible; with equal length, the major / the higher suit is chosen.
- With values of their own, the advancer **jumps** in the suit (invitational+)
  or **cuebids** their suit (game forcing, asks for partner's best suit).
- **The doubler's answer to the cuebid:** the cuebid primarily hunts for the
  major-suit fit — the doubler shows the **cheapest 4-card major first**;
  without a 4-card major, **3NT with a stopper** in their suit, otherwise the
  longest unbid suit as cheaply as possible. The cuebid may **never** be
  passed — not even when the opponents make a penalty double of it.
- **The suit in the answer to the cuebid promises exactly FOUR:** the suit the
  doubler shows in answer to the cuebid is a *four-card* message, and
  **rebidding** it (e.g. forced on by a pointless intermediate response) does
  **not** make it longer. The cuebidding advancer therefore never raises it to
  game with a doubleton — a known 4-2 "fit" is no fit.
- **The cuebidding advancer's decision when the doubler's second rebid is
  low:** the advancer has already shown values with the cuebid and may neither
  raise without a rule nor pass below game. With **3-card support**, game is
  placed in the doubler's suit; without a fit but with **12+ HCP and a stopper
  in their suit(s)**, **3NT** is bid; only after that may the auction die in
  the partscore.

**When the opponents bid OVER the double:**
If opener's side raises — (1♣)–X–(2♣) — the advancer is no longer *forced* to
respond, but the information stands: partner has shown 10+ with shape. The
advancer speaks **freely according to values and shape**:
- **12+:** **3NT** with a stopper in their suit(s), otherwise a **cuebid**
  (game forcing).
- **9–11:** **jump bid** in an own 5+ suit (invitational), otherwise **2NT**
  with a stopper.
- **6–8:** **cheapest bid** in an own 5+ suit at the two level.
- **Extreme shape** (6+ suit or 5-5) may bid cheaply **regardless of points**
  — partner did promise support for the unbid suits.
- After their **redouble (XX)** the obligation applies again: the advancer
  **always runs** to the best suit (sitting in their redoubled contract is
  never the plan).
**The doubler's raise of the response** scales with what the response showed:
partner's **jump (9–11)** is accepted to a major-suit game with **15+ support
points**; the **free non-jump (~6–9)** is raised to game only with **19+**
(major) / 21+ (minor) and gets a **simple raise (invitational)** with 16–18;
**the escape over XX is never raised** (it promises no points). With 17+ HCP
the strong doubler's own sequence (X + own suit) applies as before. **The
doubler's raise promises a fit relative to what the response showed** (a raise
must promise 4+, otherwise we risk a 4-3 fit): opposite the **forced
response** (promises four cards), a simple raise, an acceptance, game and the
competitive raise on the Law of Total Tricks all require **4+ support** — with
three cards the doubler passes. Opposite the **free response** (jump bid,
"long suit", 6–8 with 5+ — always 5+ cards) three is enough (8-card fit).
*1♦–(X)–P–1♠–P with ♠Q85 ♥AJ98 ♦9 ♣AKT87 (14 HCP) → pass; but
1♣–(X)–2♣–3♠(free jump)–P with ♠Q63 ♥AKQJT ♦6543 ♣2 → 4♠ stands.*

**Repeated takeout double.**
After partner's **forced** response the opponents bid again
(**1♠–X–P–2♥–2♠–?**). The doubler may not sell out: without a fit (4+
opposite the forced response, 3+ opposite a free one) and without the strong
one-suiter's own suit, the doubler **doubles again** = a repeated takeout,
promising only **an opening hand (13+ HCP)** and likely shape (**at most two
cards** in each of their suits). Not over their game bid, and not when
partner's response was an escape from their redouble (then we defend).
**Partner may never pass:** with two equally long unbid suits, bid the **next
suit**; with **five cards** in the first suit, rebid it; with a longer other
unbid suit, bid that; no notrump. *East ♠A8 ♥AT2 ♦AKT9 ♣AQ43 (21 HCP) → X
again; West ♠J63 ♥J8753 ♦J3 ♣J62 → 3♥ (five cards).*
- **Partner's 2NT (9–11 with a stopper) is raised to 3NT with 14+ HCP** by the
  doubler (e.g. ♠54 ♥AJ54 ♦AJ6 ♣KJ98); with less, the doubler is content.
- **The doubler answers partner's responsive double** like a takeout double
  (best unbid suit, jump, or **cuebid with 12+**), and **the advancer answers
  that cuebid** the way the doubler would have answered a cuebid: cheapest
  4-card major first, otherwise 3NT with a stopper, otherwise the longest
  unbid suit (♠5432 ♥T ♦J974 ♣AK86 → 3♠ over 1♥–(X)–2♥–(X)–P–(3♥)–P).
- **The doubler's CUEBID raise of the advancer's advance = strong raise,
  FORCING.** If the advancer has advanced a major at the one level and the
  doubler then bids **the opponents' suit** (a cuebid), the cuebid shows a
  hand too strong to simply raise (17+) and **may never be passed** (e.g.
  `1♣–X–1♠–2♣` must not be passed out in 2♣). The cuebid does not guarantee
  that the advance was a 4-card suit, so **the advancer answers by confirming
  or redirecting**, and shows strength around the **8 HCP boundary**:
  - **4+ in the major:** under 8 HCP → **cheapest major** (e.g. 2♠); 8+ →
    **jump in the major** (3♠).
  - **under 4 in the major:** under 8 HCP → **2NT**; 8+ → **3NT** (redirects
    to notrump).

  **The doubler then places** at least game: **4M** over the fit answer
  (2M/3M), **3NT** over 2NT, pass over 3NT. *Slam exploration over the
  advancer's maximum (3M/3NT) is not yet part of the system.* *Example:* South
  ♠AQJ9 ♥Q8 ♦KQ63 ♣AK3 (21 HCP) doubles 1♣, North advances 1♠, South cuebids
  **2♣**; North (4 spades, 6 HCP) answers **2♠** and South raises to **4♠**.

**Partner rebids a suit you have already passed.** If you passed partner's suit
(you have said "minimum") and partner then merely **rebids the same suit** in
competition, the rebid competes for the partscore — it shows nothing new. You
**pass**; no jump to game.
*(1♦)–X–(1♥)–1♠–(P)–P–(2♦)–2♠–(P)–**pass** with ♠K62 ♥QT87 ♦K ♣KJ543.*

### 7.4 Other doubles (negative, responsive, support)
- **The negative doubler with slam values** opposite opener's suit answer:
  **4NT** (keycard ask in opener's suit) with a fit and 31+ combined opposite a
  shown 12 (16 after a jump). Fit = four cards, three in a rebid ♦/♥/♠.
  Without a fit: **6NT** with a balanced hand, stopper and 33 combined.
  *1♦–(2♥)–X–P–3♦–**4NT** with ♠AT84 ♥KQJ ♦KQ73 ♣AK.*
- **Negative double** (when *we* have opened and they have overcalled):
  responder's double = takeout, typically showing the unbid suits (especially
  unbid majors), ~6+ HCP. *Ex:* 1♦–(1♠)–X = 4+ ♥. **Never with support for
  partner's opened major:** if responder has **3+ cards in the major partner
  opened**, a negative double is NEVER made — a negative double denies (does
  not show) support, so the fit would be hidden. Responder shows it instead:
  **competitive raise** (6–9, cheapest level) or **cuebid in their suit**
  (limit raise+, 10+, forcing), even with a 4-card major on the side (the
  support comes before looking for a side suit). Applies only after a major
  opening; after 1♣/1♦ responder doubles as usual (a minor is not 'supported'
  the same way).
  **What the double promises — according to the experts (Cohen, Walker,
  Pavlicek, bridgebum, the BWS surveys):**
  - **1♣–(1♦)–X = both majors, at least 4-4.** A single four-card major is bid
    naturally with **1♥/1♠ (four cards are enough there)**; with 5-4 the
    five-card suit is bid first. Opener raises the free one-level bid over 1♦
    only with **four** cards (§5.8).
  - **One major unbid, 1m–(1♥)–X = exactly four spades**, 1♠ = 5+. Over 1♠, X
    shows four or more hearts.
  - **Both majors unbid but the overcall at the two level, 1♦–(2♣)–X = at
    least ONE four-card major**, not both. Five-card major: bid it with
    **10+** (free 2-over-1, §5.5), double with 9, otherwise pass. 5-4 in both
    majors doubles.
  - **No major unbid, 1♥–(1♠)–X = at least 4-4 in the minors.**
  - **Strength (Pavlicek): 6+ over a one-level overcall, 7+ when opener can
    answer in an unbid suit at the two level (1♦–(2♣)), 9+ when the answer is
    forced up to the three level (1♦–(2♠), three-level overcall).**
  **Opener's answer to the ambiguous double (1♦–(2♣)–X):** never jump in a
  major the doubler may lack (Walker). **13–15: bid your major without a
  jump** (the cheaper one with both); **16+: cuebid their suit (forcing)** —
  the doubler shows the major (four+), otherwise an own 5+ suit, 3NT with a
  stopper, otherwise the opening suit. **If opener bid the wrong major** (the
  doubler has at most two there and four in the other), the doubler gives
  **preference to the opening suit = shows the other major** (Pavlicek);
  opener bids it with four, otherwise passes (the preference is non-forcing).
  *1♦–(2♣)–X–P–2♥–P–3♦–P–3♠.* Other answers as over a takeout double.
  **If fourth hand bids on over the double, e.g. 1♦–(2♣)–X–(3♣)–?, opener
  STILL answers** — the double asks for an answer and staying silent can be
  costly (almost like passing a major-suit ask or a transfer). In order:
  **(1) unbid 4-card major → bid it** as cheaply as possible (may be minimum,
  non-forcing); **(2) otherwise an own 5+ opening suit → rebid it**;
  **(3) otherwise X — "show your hand"** (forcing one round). Applies at the
  three level and lower; over their four-level bid the usual game rules
  decide.
  **Six cards in an opened minor are rebid even at the four level:**
  *1♦–(1♥)–X–(3♥)–? with ♠— ♥Q76 ♦AJT876 ♣A963 → **4♦**, not X* — with only
  five diamonds it is still X.
  **Four-four in both unbid majors → X = "pick a major"** (owner decision
  2026-12-22, bug report #185): bidding one of them risks a 4-3 fit when partner
  holds the other. The double therefore has two meanings, and the doubler
  answers both the same way: **a four-card major before notrump and other
  suits** (the longer; equal → the cheaper), also when the opponents redouble.
  With four or more cards in the opening suit, that suit is raised first (#88). The opener passes the answer
  with three or more cards (four-card support and 15+ HCP → game) and returns
  to the opening suit with two or fewer. *1♦–(2♣)–X–(3♣)–? with ♠AJ75 ♥Q865
  ♦A765 ♣9: X; partner with ♠Q843 ♥J93 bids 3♠.*
  **The doubler shows the hand over the X** (opener may be minimum — never
  blast to game): 4+ support for the opening suit → cheapest raise (major: 4M
  from 13 support points, void/singleton counted); otherwise an own 5+ unbid
  suit (a major even at the four level if they have pushed it up); otherwise
  notrump with a stopper in **both** their suits; otherwise a 4-card unbid
  suit; otherwise pass (penalty). *Example: West ♠T ♥AK96 ♦AT742 ♣953 bids
  3♥ over 3♣, and East (♠A865 ♥T754 ♦KQ985 ♣—) raises to 4♥.*
  **Opener's notrump answer:** notrump at the **one level** (1NT) is fine on a
  minimum with a stopper, but at the **two level+** notrump requires **extra
  (~15+)** — a minimum opener prefers to show (without raising the level, in
  order) **another unbid 4+ suit**, then the **5-card rebid** (e.g.
  1♦–(2♣)–X–P–**2♦**), and takes notrump-with-a-stopper only as a last resort.
  A **balanced 18–19 with a stopper JUMPS** one step in notrump (e.g.
  1♦–(2♣)–X–P–**3NT**) — otherwise the same 2NT as with 15 is bid and the
  strength can never be shown, so a safe game is missed; an unbalanced 18
  (5-card side suit) stays at 2NT and describes the shape.
  **An own 6-card major is rebid BEFORE notrump:** if opener has a **6-card
  major** (and not 4-card support for the major the X promises), it is shown
  — cheapest with a minimum, **jumping with 16+** — before a notrump bid. A
  major-suit game beats notrump, so a known 6-card major must not be hidden in
  NT (1♥–(2♦)–X–P with ♠7 ♥AJT865 ♦KQ ♣AQJ9, 17 HCP → **3♥**, not 2NT). A
  6-card *minor*, on the other hand, is rebid after notrump (3NT beats 5m).
  **The raising rule for the doubler:** a cheap forced rebid in a non-1M suit
  promises only 5 cards → no doubleton raise at all; if the rebid showed 6+
  (had to go up a level), or the 1♥/1♠ opening already promised 5+, a
  doubleton may be raised — but only with **game values** (13+ support
  points). A simple/invitational raise on a doubleton only pushes partner's
  minimum higher.
  **The doubler's weak preference:** if opener's forced answer lands in a suit
  the doubler supports **worse than the opening suit**, the doubler gives
  preference even with only **6–9 HCP** — the same criteria as the advancer's
  preference (§7.1): if it costs no level, an equally long or longer opening
  suit (at least 3 cards) is enough; if it costs a level, a difference of 2+
  cards is required; never past game. *1♦–(1♠)–X–P–2♣–P–**2♦** with ♦K752
  ♣73.*
  **The doubler's invitational continuation:** opener's answer is *forced* and
  may be an emergency rebid — but a doubler in the **invitational zone (~9–12
  HCP)** does not pass it. In order: **invitational preference** with 3-card
  support for partner's *opened* suit (from 11 HCP one step up, e.g. 3♥), **own
  5+ suit as cheaply as possible** (a 6-card suit is already enough from 9
  HCP), or **2NT** with a balanced hand and a stopper in their suit. If the
  doubler instead has **a fit for the answered suit**, the doubler raises as
  usual (the raising rules above come first). **X + own suit is NOT
  forcing** (it is weaker than bidding the suit directly) — opener may pass on
  a minimum and raises/accepts only with extra. Under 9 HCP: pass.
  **The doubler's game:** with **13+** and a fit for the answer the doubler
  raises to game (the raising rules); without a fit, the doubler bids **3NT**
  when partner answered **notrump** (minimum with a stopper) or when the
  doubler is **balanced with a stopper** in their suit. Opposite partner's
  notrump answer, **2NT = 10–12** (invitational, non-forcing).
  *1♦–(1♠)–X–P–1NT–P–**3NT** with ♠54 ♥AJ54 ♦AJ6 ♣KJ98.* Unbalanced 13+ hands
  without a stopper **cuebid their suit = game forcing**: partner bids 3NT
  with a stopper, otherwise a suit. *1♦–(1♠)–X–P–2♣–P with ♠63 ♥AQJ85 ♦KQ84
  ♣A7 → **2♠**.* **The same with a fit for partner's minor:** 3NT always
  promises a stopper in their suit — without a stopper the doubler asks with
  the cuebid (once), partner bids 3NT with a stopper and otherwise rebids the
  suit (never notrump without a stopper), then 5m. *1♣–(1♦)–X–P–2♣–P with
  ♠QJ72 ♥QJT5 ♦64 ♣AJT → **2♦**, not 3NT; partner with singleton ♦K → 3♣ →
  5♣.* **The cuebid is forcing even when the opponents double it:** the answer
  is the same as undoubled — *1♣–(2♠)–X–(P)–3♣–(P)–3♠–(X) with ♠876 ♥T86 ♦AT5
  ♣AKQT → **4♣**, not pass (passing would sell out to 3♠X)*; the same applies
  when opener's cuebid is doubled — the doubler shows the major anyway.
  **The strength for the ask opposite opener's MINIMUM rebid:** the cheap
  answer showed 12–14, so the arithmetic is known. The stopper ask (and 3NT
  directly with a stopper) is made on **pure HCP** — 3NT is the target, shape
  does not help and a forced rebid promises no known fit — **not vulnerable
  13+, vulnerable 14+**. **5m requires 16+ HCP** (29 combined). If partner
  denies a stopper (rebids the suit), **the asker passes 4m** — "compete as
  low as possible". Without a game try: at the three level **pass** (no
  invitation — 3♣ + two steps would be 5♣), at the two level a 4m invitation
  only with 15+ support points, 11–14 → simple raise to 3m (competitive).
  *1♣–(2♠)–X–(P)–3♣–(P) with ♠K ♥KQJ9 ♦K942 ♣8752 (12 HCP, vulnerable) →
  **pass**; 13 HCP asks not vulnerable but passes vulnerable; 14 HCP asks,
  passes 4♣ when partner denies; 16 HCP → 5♣. With 11 HCP, vulnerable, and a
  fit for partner's clubs → **3♣**, not a cuebid.*
  **The doubler's answer to opener's invitational jump:** opener's **jump** in
  a suit (own 6-card suit rebid, or 4-card support for the doubler's shown
  major) shows **16–18 and invites**; the doubler accepts with **8+ total
  points** (support points with 3+ support, otherwise starting points — total
  points never lower the count) → 4M, otherwise pass. **The acceptance
  requires a fit:** **two cards** opposite opener's own 6-card suit (8
  trumps), **four** in "my shown major" (the jump assumed the double promised
  four) — without a fit, pass, regardless of points (1♠–(2♦)–X–P–3♠–P with ♠–
  ♥8632 ♦K85 ♣A97543 → pass). Minor-suit jump: 3NT with a stopper in their
  suit (8+), 5m with 4+ support (10+), otherwise pass.
  *1♥–(2♦)–X–P–3♥–P–**4♥** with ♠AK43 ♥94 ♦94 ♣85432.*
- **Responsive double:** when they have bid *and raised* a suit (e.g.
  (1♥)–X–(2♥)–X) = our double is takeout, usually the two unbid suits.
  Applies after **responder's** raise to the two level (not opener's rebid of
  the suit), from 7 HCP with 3+ cards in two unbid suits and no own 5-card
  suit; it comes **before** the free response in §7.3.
  **The responsive doubler's continuation:** partner's choice of suit after my
  responsive double is **forced** and promises nothing beyond the takeout
  double (12–15) — I count opposite 12: in a major **13+ support points →
  game**, 10–12 → raise (invitational); in a minor only 13+ → one level;
  otherwise **pass**.
  **A raise and game require 4+ support:** partner's choice promises four
  cards — with three I pass.
- **Support double:** after 1m–(P)–1M–(overcall), opener's **double shows
  exactly 3-card support** for partner's major (direct raise = 4-card
  support). Gives exact length information in competition.
  **Applies also when BOTH opponents have bid:** 1♣–(1♦)–1♠–(2♦)–**X** =
  exactly three spades, whether the free 1M bid promised four or five cards. A
  direct raise promises four. The answers are the same as below — the double
  is never passed out.
  **Responder's answer:** the double is takeout and may **never be passed
  out** — a pass is allowed only as a **deliberate penalty pass** (at most 12
  HCP and the penalty double requirements in their suit: 2+ sure trump
  tricks). Otherwise responder bids naturally according to strength:
  - **Game values (13+, support points with 5+ trumps):** **4M** with a
    five-card major (the 5-3 fit is known); **3NT** with a stopper in their
    suit and at least a doubleton in opener's suit; otherwise **4M on the 4-3
    fit** (a short side suit gives ruffs in the short hand).
  - **Invitational (10–12):** **3M** with a five-card major — but after our
    **minor opening, 4M directly** with five (so that 3M there is always four
    cards); an own **6+ side suit** as cheaply as possible (natural);
    **invitational raise to 3 of opener's suit** with support (4+ cards, or 3
    with an honor) — after the minor opening only when **the minor is longer
    than the major**; **2NT** with a stopper in their suit; otherwise (minor
    opening) **3M on the 4-3 fit**.
  - **Minimum:** **2M** with a five-card major, otherwise a **cheap
    preference** to opener's suit (after a minor opening only when the minor
    is longer), as a last resort 2M on the 4-3 fit.
  **The major before the minor:** opener's 1♣/1♦ promises only three cards,
  so the minor is chosen only when it is **known to be longer** — with 3-4 in
  both, the major's 4-3 is better. *1♣–(P)–1♥–(1♠)–X–(P)–**3♥** with ♠6 ♥K642
  ♦KJ963 ♣A74.*
  **Opener's continuation:** responder's two-level answers and preferences are
  minimum and may be passed; **2NT/3M/invitational raise are accepted with
  15+** (Bergen points when there is a fit — a balanced hand with a stopper
  chooses 3NT over 5m). After our **minor opening**, responder's **3M is only
  four cards** — 4-3 is no known fit, so with 15+ and **a stopper in their
  suit 3NT is bid**, without a stopper 4M (the fit is not known, so we play
  notrump). Responder's **new suit is a free bid in competition = forcing (one
  round)** (§5.5) and is never passed: with 3-card support (the suit promises
  6+) it is raised — to game with 15+ — and without support opener bids
  notrump with a stopper, an own 6+ suit or preference to responder's major.
  Responder's **game bids always stand**.

**The support doubler when partner shows a second suit.** If the opponents bid on
and partner shows a new suit after your support double (*1♣–1♠–(2♦)–X–(3♦)–3♥*),
partner asks you to choose: **four cards in the new suit → raise it, otherwise
preference back to the first suit at the lowest level** (3♠). You do not rebid your
opening suit. *♠752 ♥K4 ♦AJ4 ♣AT872 → **3♠**.*

**The negative doubler when partner's answer is doubled.** If opener picks the major
you do not hold (at most two cards) you give preference back to the opening suit —
and that holds **even when the opponents double** the answer.
*1♦–(2♣)–X–P–2♠–(X) with ♠84 ♥QT986 ♦A74 ♣QJ7 → **3♦**.*

### 7.5 Our 1NT interfered with — systems on + stolen bid
When partner has opened 1NT (15–17) and **RHO intervenes** — with a double or a
bid at the 2-level, **natural or artificial makes no difference** — ONE
structure applies: **the system stays on** (systems on), and if the opponent has bid
exactly the bid you wanted to make, **a double means "that bid"** (*stolen bid*).

| Their bid | Responder's tools |
|---|---|
| **X** | The whole system as undisturbed: Stayman, transfers, 2♠ (Minor Suit Stayman), the 3-level, Texas, 4NT. **XX = values, 8+**, balanced hand — we own the deal. |
| **2♣** | **X = Stayman** (stolen bid). 2♦/2♥ = transfers, 2♠ = MSS, Texas etc. as undisturbed. |
| **2♦** | **X = transfer to hearts** (stolen bid, even with a weak hand). 2♥ = transfer to spades, 2♠ = MSS. Stayman is lost: a hand with a four-card major takes **the balanced route** (below). |
| **2♥ / 2♠** | **Lebensohl** (see below): **2NT = relay to 3♣**, a direct suit at the 3-level = game forcing, **X = takeout, 8+**, 2♠ over 2♥ = sign-off. |
| **3-level and higher** | X = penalty/values. |

**Applies over all 2-level overcalls:**
- **Texas** (4♦ = hearts, 4♥ = spades; 6+ cards, game values without slam interest)
  always stays on. *♠Q87 ♥KQT985 ♦Q2 ♣JT over 1NT–(2♣) → **4♦**,
  opener 4♥.*
- **The balanced route (over 2♣/2♦)** — balanced hand with values and no system bid: with a **likely stopper**
  in their suit **2NT (8–9) / 3NT (10+)**; **without a stopper pass first**, and **penalty X
  on the second round** if the bidding comes back — requires **8+ HCP and at least three
  cards in the suit they are playing**.
- Bids that lie ABOVE their bid keep their undisturbed meaning.

**Opener:**
- After a **stolen bid** opener responds exactly as undisturbed (2♦/2♥/2♠ to Stayman,
  completes the transfer).
- **Systems on applies all the way** — even opener's *third* bid is exactly as
  undisturbed. After a transfer + **2NT invitation** (five cards, 8–9): a minimum without
  3-card support **passes**, a minimum with support corrects to **3M**, a maximum bids
  **3NT** without support / **4M** with support. After a transfer + **3NT** (choice of games):
  **4M with 3+ support**, otherwise pass. After Stayman (also X = stolen bid) +
  invitation: pass / game according to strength. *Example:
  1NT–(2♣)–2♥–2♠–2NT with ♠AT ♥AK98 ♦QT86 ♣Q95 (15 HCP, two spades) → **pass**.*
- **Reopening** (1NT – 2x – pass – pass): opener **passes**, except with a
  **five-card major that can be bid at the 2-level**.
- **The response to opener's reopening double** (1NT – 2x – pass – pass – **X** –
  pass): the double is **takeout**.
  Responder bids their **longest suit outside theirs**, as cheaply as possible (equal length:
  the major before the minor) — and sits only with **length and honors in
  their suit** (four cards with 4+ HCP in the suit, or five cards with 3+ =
  penalty pass, the same measure as §5.9). rebidz's own opener does not reopen with
  a double; the rule applies when you do it yourself. *Example:
  1NT–(2♦)–P–(P)–X–(P) with ♠84 ♥J95 ♦K5 ♣J98542 → **3♣**.*

**Lebensohl over their 2♥/2♠.** Over a major there is no room for a sign-off, an
invitation and a forcing bid all at the 2-level. The solution is that **2NT is not
natural**: it asks opener to bid **3♣**, and responder then describes the hand. The
same bid therefore means different things **directly** and **via 2NT**:

| Responder's hand | Bid |
|---|---|
| **Weak (0–7) with a long suit** | **2♠ over their 2♥** = sign-off. Otherwise **2NT → 3♣ →** pass (clubs) or a suit **below theirs** = sign-off. Six cards, or five cards with 5–7 HCP. |
| **Invitation (8–9) with 5+ spades over 2♥** | **2NT → 3♣ → 3♠** — the suit ranked above theirs, so it could have been a sign-off at the 2-level; via 2NT it is invitational. |
| **8–9 otherwise** | **X = takeout double** (8+). With four cards in their suit responder passes instead. |
| **Game forcing (10+) with a suit** | **Directly at the 3-level** = game forcing: a five-card major, or a six-card minor (five cards in an unbalanced hand). |
| **10+ with four cards in the other major** | **The cue bid (3 of their suit) = Stayman.** Direct = **without** a stopper, via 2NT = **with** a stopper. |
| **10+ otherwise** | **3NT.** Direct = **without** a stopper in their suit, via 2NT = **with** a stopper. |

The rule of thumb is **"slow shows"**: if responder goes through 2NT he has a
stopper in their suit; if he bids 3NT or the cue bid directly he does not.

**Opener:**
- **Over 2NT: always 3♣** — whatever the hand. Opener then **passes** a sign-off
  even with a maximum. Over the invitational 3♠: **4♠ with 17 and three spades** (or
  16 with four), 3NT with 17, two spades and a stopper, otherwise pass.
- **Over X (takeout):** opener **may pass for penalty** with **four cards in their
  suit, or three cards with two honors**. Otherwise: **four cards in the other
  major** are bid as cheaply as possible (2♠ or 3♥); without them **2NT (minimum) /
  3NT (17)** with a stopper; without a stopper **the longest minor at the 3-level**.
  Responder places the contract: with four cards in the major, 9 HCP invites (3♠) or
  goes to game (over 3♥), otherwise pass.
- **Over a direct suit (game forcing):** a major with **three-card support → 4M**,
  otherwise **3NT**. A minor: **3NT with a stopper**, otherwise a raise with
  three-card support.
- **Over the cue bid (Stayman):** four cards in the other major → **3♠ / 4♥**.
  Otherwise 3NT — but after the **direct** cue bid only with a stopper of his own;
  if neither has one, opener runs to the longest minor at the 4-level.
- **Over a direct 3NT (no stopper):** pass with a stopper, otherwise **4 of the
  longest minor**.

*Example: 1NT–(2♠) with ♠53 ♥T97654 ♦T53 ♣AJ (5 HCP) → **2NT**, opener 3♣, **3♥** =
sign-off that opener passes.*

What **disappeared** over 2♥/2♠: the value double with a four-card major, the
transfers at the 3-level, the natural 2NT invitation (that hand now doubles) and
2♠ over 2♥ as Minor Suit Stayman. **Texas at the 4-level stays on.** Over X, 2♣
and 2♦ nothing changes — systems on and stolen bid apply there.

**Fourth hand intervenes after the transfer** —
1NT–(pass/X/2x)–transfer–(**suit bid**), the same if 1NT itself was undisturbed:
- **Opener with 3–4-card support** for the transferred suit lets **the points decide**,
  counted **with distribution** and with **unprotected honors in their suit
  deducted** (a queen without the ace/king beside it −2, a jack without a higher honor
  −1 — the bidding has shown they are badly placed): **under 16 → compete** with the lowest
  bid in the suit (3M), **16+ → game (4M)**. If their bid has already taken the 3-level,
  the minimum hand passes. 3M is **not an invitation** — it is the duty to compete with a fit.
- **Opener without support** (at most two cards) **passes**; the penalty double with sure
  trump tricks in their suit remains available.
- **Responder:** if the transfer was **to play** (the target was 2M), responder is **silent**.
  With **8+ HCP or 10+ with distribution** responder takes us **to game** — 4M over
  partner's competitive bid. If partner has **passed** (at most two cards): **4M with a
  six-card suit, 3NT with five cards**.
- **Opener's X is penalty** — sure trump tricks in their suit, no artificial
  meaning.
- **If fourth hand doubles the transfer bid itself: systems on** — opener
  completes as usual.
- *Example: 1NT–(2♣)–2♥–(3♣) with ♠AKT9 ♥K8 ♦KJ87 ♣Q63 →
  18 with distribution − 2 for ♣Q = 16 → **4♠**.*

> This structure replaced both the Lebensohl core (2NT relay, direct 3-level = forcing) and
> the value double against DONT. **Lebensohl has since returned over 2♥/2♠**, where
> systems on was not enough. Scope: the structure applies to overcalls in the **direct seat**;
> if fourth hand also enters after responder's bid, the general
> competitive rules take over.

### 7.6 Against the opponents' 1NT — DONT
DONT (Disturb Opponents' NoTrump): show all one- and two-suited hands at the 2-level
and be able to stop low. **Exception (§7.5):** a **strong one-suiter** (6+ cards,
11–15 HCP) overcalls **naturally** instead of via the DONT X. DONT thus handles
two-suiters and weaker one-suiters; the strong one-suiter bids its suit.

| Bid | Meaning |
|---|---|
| X | one-suiter (usually 6+); relay to 2♣ |
| 2♣ | ♣ + a higher suit (5-4+) |
| 2♦ | ♦ + a higher suit (5-4+) |
| 2♥ | ♥ + ♠ (5-4+) |
| 2♠ | spades only (6+), weaker than X followed by 2♠ |

**Advancer:** after X, 2♣ is bid as pass-or-correct; after a two-suited bid, advancer
passes with support, otherwise asks/corrects with the next step — after **2♥ (♥+♠)**
advancer always chooses **the longer major**: more spades than hearts → **2♠** (to play),
as many or more hearts → pass (♠T963 ♥AK3 → 2♠). **The common-sense layer never bids DONT**
(or any other convention) on its own — if the hand had fit the convention, the system would
already have bid it. Light, shapely hands are allowed
– even lighter in the reopening seat (balancing).

**The DONT doubler's own continuation when the relay did not happen:**
if the opponent bids a suit over our X so that partner cannot relay to 2♣ (and
partner passes), the doubler shows the one-suiter personally — at the **2-level always** (that is
what the X promised), at the **3-level only with substance** (12+ HCP or 7+ cards).
*1NT–(X)–2♦–P–3♣–**3♠** with ♠KQT763 ♥K9 ♦AQ ♣KJ2.* The opener on the
other side **passes** partner's natural escape over our double (it is to
play).

**X of their artificial response to notrump** (1NT–P–2♣/2♦/2♥/2♠–**X**, also the 2NT responses,
Texas and after their notrump overcall) shows **length and honors in the doubled suit**.
Not a takeout double, non-forcing. The same applies to X of the 2♦ response to Stayman. X of
the completed transfer (1NT–P–2♥–P–2♠–**X**) is takeout: short in spades.

**The DONT bidder after partner's choice.** Partner's 2♠ over your 2♥ (hearts +
spades) is a **choice between your two suits and promises no points — you pass.**
The same applies when partner's relay hits your higher suit (2♣ = clubs + diamonds,
partner 2♦): pass, not 3♦. *♠AQ94 ♥Q9872 ♦43 ♣J5 after (1NT)–2♥–2♠ → **pass**.*

### 7.7 Against conventional and weak openings
**Advancer over partner's 3-level overcall (not a jump) over their weak two**:
**new suit = natural 5+ (6+ at the
4-level), 12+ HCP, a clear denial of partner's suit** (at most 2 cards), forcing one
round. **The overcaller responds:** stopper in their suit → **3NT**; 3+ support for advancer's
suit → **game** there; otherwise a rebid of their own 6+ suit, last of all pass. **Partner's
balancing 2NT** (12–15) is answered with **systems on** (see below):
transfers, 3♣ Puppet and 3NT from 11 HCP, otherwise pass. After partner's **weak jump overcall** and their raise (1♦–2♠–3♦),
advancer passes without 15+.

> **The takeout double** against their weak twos and preempts is described in full in
> §7.3 (Takeout Double) – only the other tools are listed here.
- **Against a strong 1♣ (Mathe):** X = **both majors**, 1NT = **both minors**,
  suit bids natural.
- **Against weak twos:** after partner's takeout double, advancer responds with level awareness
  (§7.3) — Lebensohl in that situation is a planned refinement, not yet built; 2NT overcall
  = 15–18 balanced with a stopper; cuebid = strong/Michaels-like (5-5 in two
  side suits, 15+, forcing). **Advancer's response to the cuebid:**
  preference to the longest side suit, but **equal-length suits are decided by
  the cheapest level** — with 3-3, choose the suit that can be bid one level lower (e.g.
  3♥ before 4♣ after (2♦)–3♦), never an unnecessary level increase on small cards.
- **Systems on after the direct 2NT overcall (15–18):**
  over partner's natural 2NT overcall, respond as over a 2NT opening, but with
  a little more (the overcall is 15–18, not 20–21): **3♣ = Puppet Stayman** (9+ and
  at least one 3-card major; responses and continuations as in §4.3b, thresholds against
  15–18), **3♦ = transfer to hearts**, **3♥ = transfer
  to spades**, **3NT = to play** (9+, balanced without a 3-card major),
  pass = weak. The overcaller completes the transfer with **3 of the
  major**, or **super-accepts with 4 of the major** with a maximum (17–18) and
  3-card support. After a simple completion, advancer rebids: **pass** (~6–8,
  stays at the 3-level), **3NT** (~9–10, promises a stopper in their suit → the overcaller chooses
  3NT or game in the major) or **4 of the major** (promises 6 cards and 5+ HCP).
  **Also the balancing 2NT (12–15), and also when doubled:** the same structure
  applies after *(2♠)–P–P–2NT*, with the thresholds three HCP higher: 3♣ Puppet
  and 3NT from **11 HCP**, a six-card suit to game from **8 HCP** (5 HCP when
  direct). The transfer is bid with a five-card major **at any strength**. The
  overcaller then always completes simply — no super-accept when balancing.
  **If they double 2NT** (direct or balancing) only the transfers apply, as an
  **escape**: five-card major → transfer, otherwise pass (with values 2NT
  doubled stands); no super-accept.
  *♠93 ♥KJT732 ♦Q98 ♣94 after (2♠)–P–P–2NT–(X): 3♦, partner 3♥, pass.*
  **If the transfer is doubled (owner decision 2026-12-21, bug report #173):**
  the notrump bidder **always completes**, even doubled and with only two
  cards — whoever bid notrump obeys partner all the way to the final contract.
  A pass would have meant "I would rather play the doubled bid". No
  super-accept. If they then bid over the completed suit, the advancer passes
  without game values (six-card suit + the points above → 4M): the transfer has
  already shown the hand.
- **Our weak two, their balancing 2NT and transfer (owner decision 2026-12-21,
  bug report #173):** after *2♠–(P)–P–(2NT)–P–(3♦)* the opener's partner sits
  behind the transfer. **Double = values, 12+ HCP** — of the artificial bid,
  saying nothing about the suit. The opener is then **obliged to rebid the suit
  at the three level** (promising neither extra length nor strength — "we have
  only competed this far"), and the doubler passes: the values were not enough
  for game. If the opener's suit does not fit at the three level there is no
  obligation. Without the double the preempter stays silent (§3).
  *♠52 ♥A84 ♦KJT7 ♣AJ72 after 2♠–(P)–P–(2NT)–P–(3♦): X. Then (3♥)–3♠–passed out.*
- **Balancing against weak twos:** if the weak
  two is passed around to the pass-out seat (e.g. 2♥–P–P–?), **"borrow a king"**
  (§7.1) applies here too:
  | Action | Direct seat | Balancing |
  |---|---|---|
  | Natural overcall (5+ suit) that fits at the **2-level** | 10 HCP | **7 HCP** |
  | Natural overcall that requires the **3-level** | 10 HCP | 10 HCP |
  | Takeout X | 12/13 HCP, at most 2 cards in their suit | **10 HCP, at most 3 cards** (offshape ok) |
  | 2NT (balanced with a stopper) | 15–18 | **12–15** |
  **The advancer discount:** the player responding to a *balancing overcall* over their weak
  two knows that the king has already been borrowed → raises count **support points −3** and
  are capped at the **3-level** without genuine game values after the discount (otherwise
  the same king is valued twice and the 2♠ balance is blown up to 4♠ going down). *The
  discount is GENERAL — it applies to all balancing actions,
  including at the 1-level, and also to the response to partner's balancing X. The full rule: §7.1.*
- **The ceiling — strong hands against weak twos:**
  **3NT = to play** with a stopper in their suit and either
  **balanced above the 2NT window** (19+ direct / **16+ in balancing**, borrowed
  king) or a **strong 6+ minor** (at least two of A-K-Q = a source of tricks) from
  **15 HCP**. If the hand can double instead (short in their suit), **X is chosen before
  3NT** even with 19+ — the double is more flexible and the strong hand describes
  itself on the next round. And a hand with **17+** that fits no window
  **never sells out**: it doubles (takeout) rather than passes.
- **Against Multi 2♦** (weak two in an unknown major): 2NT = 15–18 balanced; 2♥/2♠ =
  natural overcall. (The takeout double: §7.3.)
- **Against preempts (3-level+):** 3NT = to play (stopper + tricks, balanced 16+);
  suit bids natural (**13–16** — stronger hands double first and show the suit
  afterwards); a hand with **17+** that fits no window **never sells
  out** — it doubles (takeout), just as against weak twos.
  (The takeout double, 14+: §7.3.)
- **Against their raised preempt:** the preempt windows apply
  also when the opponents have bid **an opening + a preemptive raise in the same suit to
  the 3-level** — `2♠–P–3♠–?` or `1♣–P–3♣–?`. The defense comes in both **directly
  over the raise** and **in balancing** when the raise is passed out. Two things
  differ from a pure preemptive opening:
  - **3NT to play requires more** — they have shown an opening + a fit, so the floor is
    **19 direct / 16 in balancing** (the same as against a weak two). Below that,
    X is better: a balanced 16 with a Kx holding doubles instead of standing
    in a thin 3NT.
  - **Balancing borrows a king for X and suit bids:** X from **11 HCP** (at most 3
    cards in their suit, offshape ok), natural overcall from **10**. The loan
    applies **only at the 3-level** — against their 4-level openings the full floors
    remain (a borrowed king at the 4-level only bought expensive sacrifices).
  If partner is forced to respond to the double at **the 3-level or higher**, with equal
  suit length the **stronger suit in honors** is chosen (A832 before J982) — at the 1–2 level
  the major-first rule applies as before.
  **The double over their preemptive raise in the direct seat is stronger:**
  **a good 13+ with distribution** (13+
  total points), **at most two cards** in their suit, support for the others and no
  5-card suit of its own (that hand overcalls naturally). Balancing keeps the king loan (11,
  three cards ok). **Responder jumps directly to 4M** with **5+ major, 7+ HCP and
  control of their suit** — losing at most one trick: ace, king, queen, singleton
  or void — this is competition, we do not let them have their 4 of the suit. Without
  control or below 7, the forced 3M applies. *(2♦)–P–(3♦)–X–P: South ♠QT2
  ♥97652 ♦A8 ♣J53 (7 HCP) → 4♥.* Raises *past* the 3-level (e.g. `2♠–P–4♠`)
  are deliberately left alone — entering at the 4-level promises more than the windows hold.

### 7.8 When the opponents interfere with our own opening
Competition works both ways: if *we* bid artificially/preemptively and an
opponent interferes, partner responds with a real decision instead of passing.

**(a) They interfere with our 1NT** (a double or a 2-level bid, natural or artificial):
see **§7.5 — systems on + stolen bid**. The old
split (value X against DONT, Lebensohl against natural overcalls) is gone.

**(b) They interfere with our weak two / preempt** (takeout X or an overcall):
- Their **takeout double → XX = values/penalty interest** (10+ HCP).
  **With support for partner's weak two, raise the preempt instead** (owner
  decision 2026-12-25, report #197): three or more cards and fewer than 13 HCP
  → **3x**. Partner is weak and they have shown an opening hand, so there is no
  need to show points — take their room away. The redouble is for the hand
  **without support**, and for 13+ with support (then the hand is ours).
  *2♦–(X) with ♠J1093 ♥J8 ♦A94 ♣AJ53 (11 HCP): 3♦, not XX.* A 3-level preempt
  is unchanged.
- Against a **suit overcall** with **3+ support and 13+ HCP → cuebid in their suit** = strong
  raise (limit raise or better), **forcing**.
- **2NT = Ogust, systems on, forcing** — the same thresholds as undisturbed (11+ with 3+ support,
  15+ without a fit), when 2NT fits over the overcall. Opener responds in the Ogust steps
  as undisturbed and responder places the contract as undisturbed (their overcall is ignored).
- **3NT = to play, 18+ HCP with a stopper** in their suit.
- **New suit = natural 5+, 12+ HCP, denies 2-card support** for our suit (at most 1
  card), **forcing one round** — opener supports/rebids as undisturbed.
- **A double of their bid at the 3-level = penalty** (4+ cards in their suit and 12+,
  or 3 cards and 15+) — also on the second round after a pass.
- **A double of their 2-level overcall = takeout**: the
  two unbid suits **of equal length, at least 4-4**, **denies our suit completely**
  (at most 1 card), 10+ HCP; asks partner to bid the **longer** of them (opener
  responds at the lowest level, non-forcing). *2♦–(2♥)–X with ♠KQ84 ♥9532 ♦7 ♣AJ86;
  opener with ♠T94 ♣A7 responds 2♠.*
  **The doubler passes the answer, even when they double it** (bug report #181,
  2026-12-21): the answer is non-forcing and may be on two cards, so it is not raised.
  *2♦–(2♠)–X–P–3♣–(X): pass, not 5♣.*
  **At most two cards in each of partner's suits** (owner decision 2026-12-21,
  bug report #181): the opener bids **2NT with a stopper in their suit** (natural,
  non-forcing), otherwise **rebids the suit** (3x, non-forcing) — six cards
  opposite partner's one beats a 4-2. The doubler **takes out 2NT with a five-card
  suit** (equal length → the cheaper) and otherwise passes; the opener passes the
  takeout. *2♦–(2♠)–X with ♠QJ6 ♥J5 ♦AJ9874 ♣94: 2NT. Without a spade stopper: 3♦.*
- **Exactly two cards in our suit** (a hand that would otherwise have doubled): **3x = competitive
  raise, non-forcing** — the double denies support, so two-card support is shown here.
- Otherwise **continue the preempt**: raise our suit one step with a fit (a weak two requires
  3-card support, a preempt needs only 2) – the Law of Total Tricks.
- Otherwise **pass**.

**Opener responds to partner's cuebid — never passes** (this also applies
when Ogust came before the overcall, e.g. 2♦–P–2NT–P–3♣–(3♠)–4♠; over a 4-level cuebid the answer is 5m/4M). Major: **4M** (game; partner goes on toward slam with
control bids if they wish). Minor: **maximum (9–11 HCP) with a stopper in their suit →
3NT**, otherwise **the lowest bid in our own suit (4m)** — even with a maximum without a stopper
("let partner raise"; partner raises to 5m with
game values, otherwise passes). *North ♠652 ♥K74 ♦AT9743 ♣J → **4♦**; with ♠A52
and 10 HCP → **3NT**; with ♥KQ4 (10 HCP) but ♠652 → **4♦**.*

**(c) The cuebid raise of our 1♥/1♠ — the continuation** (e.g. 1♥–(2♦)–3♦, the opponents silent). Responder's
cuebid promises a limit raise or better with 3+ support (§7.1). Opener's **strength is not
decisive** — opener is obliged to give partner the chance to keep describing, and
**never jumps to game when a control bid below game is available**:
- **≤12 HCP → 3M** (minimum, sign-off; partner passes with limit values, otherwise goes
  on to 3NT/4M as before).
- **14–15 HCP, balanced, stopper in their suit → 3NT** (preferred). Partner
  chooses: **pass** (balanced hand, three-card support), **4M** (4+ trumps or unbalanced hand)
  or a **control bid** (16+, slam interest).
- **13+ HCP → control bid**, the cheapest: **a genuine control = ace, singleton, void
  or king and queen together** (♠AQ5 → 3♠; ♠K85, a lone king, does NOT count — Kxx
  is a control only if you know 100% where the ace is, which rebidz never
  assumes). Their suit can also be control-bid (4♦ with ♦A6 or a singleton). If there is
  no control → **4M**.
- **The control-bidding round:** responder **cuebids their own control regardless of strength**
  (♠K84 ♥Q73 ♦A6 ♣QJ965, 12 HCP → 4♦ over opener's 3♠, not 4♥); a skipped
  suit denies a control. Opener shows their next control above partner's cuebid,
  otherwise **4M = nothing more to show**. Responder without a new control **stops in 4M**.
- **4NT (1430 RKC) below the slam gate:** responder with **16+ HCP** asks with 4NT when
  **all side suits are controlled between us** (control-bid by either of us
  or a genuine control in one's own hand) — "we can handle the 5-level, the overcaller has the rest of
  the points". Opener responds in the 1430 steps, responder places the contract (6M only on an
  unambiguous keycard response, §6.10). Control bids before 4NT: ♠K84 ♥KQ7 ♦A6 ♣AJ965 (17) bids
  4♣ over 3♠ and 4NT only after opener's 4♥.

*Examples: ♠K85 ♥AQ964 ♦K73 ♣84 (12) → 3♥ · ♠KQ5 ♥AJ964 ♦KT3 ♣Q4 (15)
→ 3NT · ♠AQ5 ♥KQ964 ♦872 ♣K4 (14) → 3♠ · ♠AQ85 ♥AKJ64 ♦3 ♣K84 (17) → 3♠, never
4♥ · ♠KJ54 ♥AQ964 ♦73 ♣KJ (14, only lone kings) → 4♥. Full auction: North ♠AQ5
♥AJT96 ♦83 ♣K42, South ♠K84 ♥KQ7 ♦A6 ♣AJ965: 1♥–(2♦)–3♦–P–3♠–P–4♣–P–4♥–P–4NT–P–5♥–P–6♥.*
A minor-suit opener's response to the cuebid raise is unchanged (the 3NT route before 5m, §5).
If the opponents bid or double after the cuebid, the competitive rules take over (§7.1).

**(h) Responder's notrump with a stopper over their suit overcall — graded**. Balanced hand = balanced or
5-4-2-2, with a stopper in their suit, without a negative double/free bid in a major/fit:

| The overcall | 1NT | 2NT | 3NT |
|---|---|---|---|
| at the 1-level | 8–10 HCP | 11–12 HCP (invitational) | 13+ HCP |
| at the 2-level | — | 10–12 HCP (invitational) | 13+ HCP |

**(c) Penalty-double their escape after our XX.** If we open 1NT, they interfere with DONT and
partner **redoubles** (XX = *we own the hand*), our side **penalty-doubles** every
escape bid when they run to a suit – step by step, until they have to play
doubled. Applies **only** after our 1NT + XX (where we demonstrably own the hand), not
after our weak twos/preempts.

**(e) They overcall 1NT or with a two-suited overcall over our 1♥/1♠.**

| Situation | Responder's bid | Meaning |
|---|---|---|
| **1M–(1NT)** | **X** | **10+ HCP** = penalty — we have the balance of strength against their 15–18 |
| | **2M** | 3+ support, **6–9 HCP** — competitive raise |
| | pass | otherwise |
| **1M–(2NT / Michaels cuebid)** | **4M** | 4+ support and **10+ support points**, or **3-card support and 13+ support points** — direct game |
| | **3M** | 4+ support (9 trumps), weaker — **competitive** raise, not preemptive; or 3-card support with 10–12 |
| | pass | otherwise |

The opponents have shown 5-5, so the Law of Total Tricks carries 3M with nine trumps
regardless of points. Only after a major-suit opening; after 1♣/1♦ the old
rules apply. "Unusual vs unusual" (cuebids in their suits as limit raise+) is not
played.

**Support for a MINOR requires four cards — even in competition.**
Responder's raises of partner's opening suit when they have
interfered — the competitive raise (6–9) over a 1NT overcall and suit overcalls, and the raise
over their X — require **3+ cards in a major** but **4+ cards in a minor**,
the same floor as undisturbed (1♣/1♦–2m = 4+). `1♦–(1NT)` with ♠T74 ♥K62 ♦J83 ♣A752
(8 HCP) is **pass**, not 2♦; with ♦J832, raise to 2♦.

**The cuebid after our minor-suit opening.**
"In the cuebid situation it is more important to convey the points than
the support." The cuebid in their suit is either a **limit raise or better with 4+ support**
(10+), or **12+ without a natural bid** — then it promises **no support** and is
**game forcing** (opener responds as in §5.11: 3NT with a stopper, otherwise the cheapest
return; the cuebidder continues to game). **10–11 with three cards in
the minor, without a stopper and without another bid → 1NT** ("11 or less 1NT, 12+
cuebid"; only over a 1-level overcall — 8–9 passes). A natural bid always comes
first: a free bid in a 5-card suit, notrump with a stopper, a negative double.
*1♦–(1♠)–**2♠** with ♠862 ♥AK5 ♦KJ7 ♣Q943 (13 HCP, game forcing) · the same shape with
10–11 HCP → **1NT** · ♠JT ♥QJ9 ♦Q72 ♣AJ942 → **2♣** (free bid).* If they overcall in **our own**
minor, the "cuebid" would be a raise — the 12+ cuebid does not apply
there. After our **overcall** (5+), 3+ is still enough for the cuebid (§7.1).

**Dead honors in their shown suit are discounted.** After a **Michaels** cuebid, one of the shown suits is
known (over 1♥ = spades, over 1♠ = hearts), and it normally sits with the opponents, 5 cards.
Honors we hold there are dead — they sit under the overcaller's ace/king. Before
the strength of the raise is judged, we therefore deduct the high-card points in that suit: `1♥–(2♥
Michaels)` with ♠Q9832 ♥AJ74 ♦T2 ♣Q9 would otherwise count as 11 support points (9 HCP + two
doubletons) and jump to 4♥, but ♠Q is dead → 7 working HCP, 9 support points →
**3♥ (competitive), not game**. The deduction applies only to Michaels (the known suit);
Unusual 2NT (both minors) is counted at full support points.

**(f) They double our response — systems on.** After 1♦–(P)–1♥–(X) the double takes no bidding space: **opener
makes their normal rebid** (1NT 12–14, simple raise, rebid of the suit, reverse …) and
responder their normal second bid (NMF, fourth suit forcing, preference …) exactly as
undisturbed. A redouble (XX = 18+) is
not played yet.

**(g) Weak escape over partner's 2NT rebid in competition.** After e.g. 1♣–(1♠)–P–(2♠)–2NT
(opener 18–19 balanced with a stopper), responder, who has only passed, may bid **3 of
a major = 5+ cards, too weak for notrump (under 8 HCP), to play** — opener
passes (the bid is a sign-off). With 8+ the usual routes apply (3NT). *North
♠7 ♥JT652 ♦K953 ♣T62 → **3♥**.*

**(d) They double our 1♥/1♠ opening — Jordan 2NT and the continuation.**
After **1M–(X)** responder's **2NT is Jordan/Truscott**: an artificial
**limit raise or better** (10+, 4+ trumps) — the jump raise directly to 3M
thus becomes purely preemptive. Source: bridgebum (jordan_2nt.php). **Only after
a major-suit opening**: after
**1♣/1♦–(X)**, (i) applies — **1♥/1♠ with a four-card major, XX with 8+ without one**, otherwise a raise with
**4+** (the minor promises only three) or pass.

**Opener never passes Jordan** (it shows two-way strength and awaits
information). The continuation (only 3M/4M — no new-suit game try
at present): opener counts **support points** against the known 9-card fit,

| Opener's rebid | Meaning |
|---|---|
| 3M | minimum (≤14 support points) – sign-off against the limit part |
| 4M | game values (15+ support points) |

**The Jordan bidder after opener's 3M sign-off:** with a pure limit raise (10–12)
responder **passes**; with **13+ support points** (game strength — the "or better" part)
responder **raises to 4M** — the sign-off must never die with game in hand. If
advancer bids on over 2NT, normal competitive judgment applies instead.

**The redoubler's second bid — 1M–(X)–XX–(their suit)–P–(P)–?**
Opener's pass after our XX is **not a minimum** — it
means "nothing of my own to say, you decide". The redoubler (10+ shown) chooses:

| Redoubler's bid | Meaning |
|---|---|
| **4M** | 3+ support and **13+ support points** — game, to play |
| **3M** | 3+ support and **10–12 support points** — invitational; opener raises with **14+** (Bergen points), otherwise pass |
| **X** | without support: **4+ cards with honors** (5+ HCP) in the suit they escaped to — **penalty**, we own the deal; opener passes |
| otherwise | the usual routes (free bid, notrump, pass) |

2M is never bid — XX already promised 10+. *West ♠AKJ86 ♥765
♦642 ♣A2 (12 HCP, 14 support points) after 1♥–(X)–XX–(1♠)–P–(P) bids 4♥, not 2♥.* **Note:** XX after 1M now shows exactly three-card support and 8+, and opener bids 2M/3M/4M personally (see (i)); the table above applies when opener has nonetheless passed over an escape below 2M. The minor-suit opening: see (i).

**(h) Opener after partner's competitive raise, and after their X + partner's
pass.** Partner's simple raise of our opening suit
after their double or overcall (1x–(X)–2x, 1x–(1y)–2x) is a
**competitive raise: 6–9 with support, non-forcing**. Opener **passes below
game values** — never a new 4-card suit at the 2-level. With genuine extras:
major **18+ support points → 4M**; minor **18–19 balanced with stoppers in their
shown suits → 2NT (invitational)**, **20+ → 3NT**. The game tries at 15–17 (Bergen
2NT / 3M / help suit) in competition are **not built** — an open question.
Undisturbed raise: §4.1.

After **their takeout double, partner's pass and advancer's response**
(1♥–(X)–P–(1♠)), opener rebids **6+ in the opening suit as cheaply as possible** (non-forcing,
"extra length"). Other hands
pass as before.

**(h) Our redouble at the 3-level or higher = "we play here".** If they double our contract at the 3-level or higher and
one of us **redoubles**, it shows strength and says the contract is to be played
where it stands: **partner always passes**. *(1♥)–2♦–(P)–3♠–(4♥)–4♠–(P)–P–(X)–XX–(P)–?
→* **pass**. Applies to a genuine contract: notrump, a suit we have bid twice,
or at least game. If they bid on over the redouble, the situation is free.
The redouble at the 1-level: see (i).

**(i) The redouble at the 1-level.** Three situations — all
built on the same idea as the rest of §7.8: the redouble says something concrete,
and we never sell out the deal afterwards.

**1♥/1♠–(X): XX = exactly three-card support and 8+ HCP.** The fit is known immediately, so we
do not penalize at the 1–2 level but look for game in the major.

| Responder's hand after 1M–(X) | Bid |
|---|---|
| Four-card support, 10+ HCP | **2NT** (Jordan, (d)) |
| **Exactly three-card support, 8+ HCP** | **XX** |
| Support with less | **2M** (competitive raise) |
| No support | **natural, as if the double did not exist**: 1♠ over 1♥ with 4+ ♠ and 6+ HCP · new suit at the 2-level with 10+ (forcing one round) · 1NT with 8+ · otherwise pass |

**Opener after XX shows only strength:** **2M** = weak opening (under 14) ·
**3M** = 14–15 · **4M** = 16+. The same ladder when fourth hand escapes; if 2M can no
longer be bid, the weak hand passes (partner knows the fit). The redoubler:
over **2M** pass with 8–10, **3M** with 11–12 (opener raises with 13), **4M** with
13+; over **3M** → **4M** with 10+; if opener passed their escape, the redoubler competes
in the fit with 10+ (at most 3M). *1♥–(X)–XX–(P)–? with ♠A2 ♥KQ873 ♦KQ3
♣J52 (15 HCP) → **3♥**.*

**1♣/1♦–(X): XX = 8+ HCP without a four-card major.** With a four-card major (6+
HCP), **1♥/1♠** is bid as usual — then opener knows which suit it is. After
1x–(X)–1y the whole normal line continues (the double is read as a pass) as
long as they do not bid further. After XX there is no known fit:

- **They pass** → opener passes (we sit in 1m redoubled and *they* must escape);
  a weak hand with 6+ cards rebids the minor directly.
- **They escape** → opener: **X = penalty** with four good cards in their suit (5+ HCP
  there) · **notrump** with a balanced hand and a stopper · **the other minor** (4+) or a
  five-card major · **the minor again** with 6+ · otherwise **pass, which is forcing**.
- **The redoubler** never passes out their escape: **X = penalty** · notrump with a stopper
  (**1NT** 8–10, **2NT** 11–12, **3NT** 13+) · **support** with 4+ in partner's
  minor · own five-card suit · as a last resort, rather 1NT or back to
  partner's suit than pass. Opener passes the penalty double and the natural
  bids, and raises 2NT to 3NT with 14+.

*1♦–(X)–XX–(1♠)–P–(P)–? with ♠K94 ♥K32 ♦843 ♣QJ52 (9 HCP) → **1NT**.*

**The support redouble: 1x–(P)–1M–(X)–XX = exactly three cards in partner's major.**
The same promise as the support double (§7.4) — they doubled instead of overcalling.
Says nothing about strength; also applies when they overcalled before the response
(1♣–(1♦)–1♠–(X)–XX). With four-card support opener raises as usual, with two opener makes
their normal rebid. **Responder** (never passes the redouble):

| Responder's hand | Bid |
|---|---|
| Five cards in the major (8-card fit) | **2M** up to 10 HCP · **3M** 11–12 · **4M** 13+ |
| Only four cards (4-3 fit) | **3NT** with 13+ · balanced hand **1NT** (up to 10) / **2NT** (11–12) · unbalanced: back to opener's suit with 4+ support, otherwise 2M |

Opener weighs the response: over **2M** → 3M with 16–18, 4M with 19+; over **3M** and
**2NT** (invitations) → game with 14+; over **1NT** → 2NT with 17+; otherwise pass.

The redouble after our **weak two/preempt** ((b) above, 10+) and after our
**1NT** are unchanged.

### 7.9 They interfere with our strong 2♣
**The 2♣ opener never passes out their overcall.** If they overcall in a suit over our
2♣ (and perhaps raise it) and responder passes, opener bids **as naturally
as possible**:
- **long suit** (5+ cards; six or more even at the 5-level) → the suit as cheaply as possible,
  natural;
- **balanced hand with a stopper** in their suit → **notrump** (2NT, with 25+ or when 2NT
  does not fit: 3NT);
- **otherwise a double — it forces partner to bid.** Responder then bids their
  **longest suit** as cheaply as possible and promises nothing (may have zero points).

*2♣–(2♠)–P–(P)–**3♦** with ♠AQ ♥A ♦AKJT964 ♣A85 (22 HCP).*

**Overcall after responder's bid (2♣–P–response–(overcall)):** the system continues as undisturbed when the bid fits.
- **After the 2♦ waiting bid:** balanced hand with a stopper → **2NT = 22–24**, **3NT =
  25–27**, then the 2NT system (Puppet, transfers). Otherwise as above: own
  five-card suit (forcing), or an X that forces partner. 2♦ is not a diamond suit.
- **After a positive suit response:** 3+ support → **raise as undisturbed**
  (*2♣–3♦–(3♥)–**4♦***). **X is penalty and only without support.** Responder pulls X
  to **6NT with 11+ and a stopper** in their suit (33 combined), otherwise pass.

**Responder's free suit bid over the overcall:** *2♣–(2♥)–3♣* is an **own suit, 5+
cards, game forcing** — 2♣ is artificial, so the bid is never a raise. Opener bids on
as after a positive response (support with 3+, otherwise an own suit or notrump) and
**never passes**. *♠AJT65 ♥A ♦AKQJ ♣QJ9 after 2♣–(2♥)–3♣ → **4♣**.*

**Responder's first turn over the overcall:** everything means what it looks like.
- **An own suit** = five cards and **8+ HCP**, the same strength as a positive
  response undisturbed. Game forcing. *♠73 ♥J985 ♦32 ♣AKT52 (8 HCP) over 2♣–(2♥) → **3♣**.*
- **2NT** (3NT when 2NT is not available) = 8+ HCP, balanced **with a stopper** in
  their suit.
- **X = penalty:** at least four cards with two honors in their suit. Opener leaves
  it in.
- **Pass** = a weak hand, **or no good bid** (values without a five-card suit and
  without a stopper). The pass never ends the auction — opener does not pass out the
  overcall.
- **Opener's suit bid after the pass is forcing for one round** (*2♣–(2♥)–P–(P)–2♠*).
  When opener bids the suit as cheaply as possible, responder reads it exactly as
  after the waiting bid 2♦: three-card support raises to game, an own five-card
  suit is shown, and a bust (0–3) without support or a suit bids **2NT** (second
  negative).

### 7.10 Forcing pass — they bid over our game
When **our side opened** and **bid game voluntarily**, and the opponents bid on,
the deal is ours: **we never pass them out undoubled.**

- **First hand** (the one sitting directly after their bid): **X = penalty** — at
  least two cards in their suit and nothing that suggests bidding higher. **Pass =
  forcing** — a singleton or void in their suit; leaves the choice to partner. **A
  bid = wants to play higher** — a void in their suit and extra trump length.
- **The last hand never passes** after partner's forcing pass: **X**, or **bids
  on** with shortness (singleton/void) in their suit and **extra length** — one
  card more than promised (six if I bid the suit first, four if I supported partner).
- We bid on only at the **5-level** — never to slam on a guess.

**Does not apply** when our game was a **preempt or a sacrifice**: after a
preemptive opening or a weak two, after responder's direct jump to 4 of opener's
major (*1♠–(2♥)–4♠*), or when the opponents bid game before we did.

*Example: P–1♠–(3♦)–P–P–3♠–P–4♥–(5♦). West ♠KQJ943 ♥K9 ♦76 ♣AK5 (16 HCP, two
diamonds) → **X**.*

### 7.11 Penalty double of their 3NT
When the opponents land in **3NT** I ask myself two things: **what does it take
to make 3NT**, and **do I hold a stopper in the long suit they have shown?**

- **They do not have the points** when I hold **20+ HCP myself** (partner then
  usually has 2–5 more), or when we have **25+ together** with what partner has
  shown by opening (one of a suit 11 · 1NT 15 · 2NT 20).
- Then they need their **long suit** to find the tricks. With **any stopper at
  all** in every suit they have shown (ace · king with one more card · queen with
  two more · jack-ten fourth) → **X = penalty**.
- **Five sure tricks outside their suit** are enough with fewer points: with a
  stopper in their suit I get in whoever leads and take my five. **Without a
  stopper** I double when **I am on lead myself** and can take the tricks at
  once, or when **partner is on lead and leads my bid suit**: I have bid a single
  suit, hold the ace there, and partner has no suit of their own. If my running
  suit is unbid I need a stopper — partner cannot know. Sure tricks are the top cards in sequence from the ace (A · A-K · A-K-Q …);
  with four top cards in sequence and at least six cards the whole suit counts.
- On points alone the rule does not apply without a stopper in their suit, nor
  when they have shown no suit at all — a long running suit may then be enough for them.
- Partner **lets the double stand**.

*Example: P–P–P–2NT–(3♠)–X–(3NT). South ♠A107 ♥A65 ♦AQ3 ♣AQ74 (20 HCP, a spade
stopper) → **X**. If South passes, North doubles with ♠KJ and 9 HCP opposite
partner's 2NT. Five tricks: 1♥–(3♠)–P–(3NT), South ♠K7 ♥AKQJ62 ♦A3 ♣742 (17 HCP) → **X** —
seven sure tricks and a spade stopper. Partner on lead: 1♥–(3NT)–P–P, South ♠72 ♥AKQJ62
♦A3 ♣742 (14 HCP) → **X**, North leads a heart.* The rule also steers the opponents' choice: East (6 HCP, a passed
hand) no longer runs from 3♠ doubled to 3NT, because 3NT now gets doubled.

## 8. Signals & leads
> The defense's signals. We play count-heavy, low-ambiguity methods that
> suit the precision philosophy of 2/1.

### 8.1 Signals — high encourages
We play **standard (upright) signals** for **both attitude and count**,
on the first ~2 tricks of a suit:

- **Attitude** (on the suit led / partner's suit): **high card = encourages**
  (I like the suit), **low card = discourages**.
- **Count:** **high-low = even** number, **low-high = odd**.

Once attitude/count has been shown, the cards switch to **suit preference**
(Lavinthal, §8.2).

**Suit preference after attitude.**
In a **suit contract**, when partner **continues their suit** and you have already shown
attitude in it, your next card says which suit you want — the same language as the
discard in §8.2:
- **high card (seven or higher)** = the **higher** of the two other suits,
- **low card (five or lower)** = the **lower** — or nothing.

The two other suits are never the trump suit and never the suit being played. Only ask for
a suit where you hold the **queen or better**; if you have nothing to ask for, play low.
The card is chosen only among spot cards you can spare — a ten or an honor is never sacrificed.
*Example: 4♣ by West. Partner cashes ♠A and you play ♠7 (encouraging with ♠Q-7-5-4).
Partner continues ♠K: you play ♠4, which asks for diamonds (the lower of diamonds and
hearts) — you hold ♦A-J.* In **notrump** no suit preference is given this way:
there are three other suits and the card would be ambiguous.

*The bots* give suit preference, read it (a high card promises the queen or better
in the suit) and switch to the requested suit when they get in — as after a high
discard.

### 8.2 Discards — Lavinthal
When you cannot follow suit and **discard**, the **first discard shows suit preference**
by the size of the card (in a suit you don't want):
- **high card = I want the higher** of the other suits,
- **low card = the lower** suit.

**Which two suits the discard chooses between.** Never the discarded suit and
never trumps. In **notrump** the suit led doesn't count either: you are void there and
have nothing to gain. That always leaves exactly two suits. *Example: 3NT, partner
leads a spade, you are void and discard a club — the card chooses between diamonds
and hearts.* In a **suit contract** the suit led does count: asking for it means
asking for a ruff.

**High and low.** **Seven or higher** is high, **five or lower** is low, and
the six says nothing. **Only a high card is a real request:** it promises the queen
or higher in the requested suit. A low card means *the lower suit, or
nothing* — a player with nothing to ask for also plays low.

### 8.3 Leads
**Spot cards (3rd/5th best)** – against both suit and NT contracts:
- **3rd best** from an **even** length (e.g. the 3rd card from a 4-card suit),
- **5th best (lowest)** from an **odd** length (5-card suit).

This reveals length/count to partner immediately.

**Honor leads (standard – top of sequence):**
| Holding | Lead |
|---|---|
| A-K-x(+) | **A** |
| K-Q-x(+) | **K** |
| Q-J-x(+) | **Q** |
| J-T-x(+) | **J** |
| T-9-x(+) | **T** (also from T-9-8) |
| A-K (doubleton) | **A**, then K |

**Interior/broken sequences** (a high honor with a gap down to a connected
run) – lead the top of the **interior** run, not the high honor:
| Holding | Lead |
|---|---|
| K-J-T(-x) | **J** |
| K-T-9(-x) | **T** |
| Q-T-9(-x) | **T** |
| A-J-T(-x) | **J** (against NT; against a suit contract lead the ace – never underlead an ace) |
| A-Q-J(-T) | **Q** (against NT; against a suit contract the ace) |

- **Unambiguous top:** the ace is led from A-K (top of sequence), so **A = A-K** and
  **K = K-Q** – no ambiguity at the top.
- Against **NT** the same honor tops are led; you usually choose your **longest/best**
  suit and the lead is 3rd/5th as above.

> **Note:** we lead *top of sequence* – the ace from A-K. Rusinow (second highest)
> remains a possible future variant (see §8.4).

**Never underlead an ace against a suit contract.** Against a suit contract (especially costly
against a slam – declarer's singleton king becomes a free trick and the ace dies unused) the
bot on lead chooses the **longest suit that does not require underleading an ace**
instead of leading low under the ace in its longest suit. If every suit has an
unprotected ace, it **cashes** the ace in the longest suit. Against **NT** the classic
longest-suit doctrine applies unchanged (underleading an ace/4th best is normal there). **The same
ace rule also applies when the bot gets in mid-hand** and leads from its longest
suit (not just on the opening lead).

**Also in partner's suit.** If I hold the ace
in partner's bid suit against a suit contract I lead the **ace**, not a low
card under it. Example: ♠A965 in partner's spades against 3♥ → **♠A** (♠6 gave
declarer's ♠Q a trick).

**Against a notrump slam the lead is passive.** Against
6NT and 7NT declarer has the tricks — a lead from an honor gives away
the twelfth. The order: partner's bid suit if I hold it, otherwise the top of
a sequence, otherwise the **longest suit without an honor** (jack or higher), and
only last the suit with the lowest top honor. Example: ♠Q82 ♥A53 ♦854 ♣9763 against 6NT
→ a club, never ♥3 from the ace. *(Sources: Karen Walker, Funbridge, Advancing
in Bridge.)*

**Artificial notrump responses are not a bid suit.** Stayman, Puppet, transfers and
Texas — and the denial 2♦/3♦ — do not show the suit that is bid. They therefore do
not count as "the opponents' suit" when the lead is chosen: after 2NT–3♣–3NT
clubs may be led like any other suit.

**Against NT, "longest AND strongest" is chosen.** Length comes first (notrump is a race to
establish a long suit); with equal length the greatest honor strength is chosen, and with equal
strength a **major** (the opponents more often stop to check the majors).

**The bidding guides the lead.** When the bot makes the opening lead against a contract that was bid
(defender, trick 1) it weighs the auction — in priority order:
1. **Partner's bid suit** is led readily ("may be wrong but is rarely wrong").
2. Against **NT**: the longest/strongest suit the opponents have **not** bid.
3. Against **suit contracts** the lead is **passive**: the bot avoids leading *away from* an
   honor tenace (such as K-J-x-x-x, A-Q-x-x-x) or into the opponents'
   suits. With short trumps and a **singleton** the singleton is led for a **ruff**;
   if the opponents bid 3+ suits (crossruff position) a **trump** is led; otherwise the safest
   unbid suit. Trump leads: two/four small → lowest, three small → middle.
   **Cuebids don't count as bid suits:** a control bid shows
   an ace/void, not length — this shows in the bid explanation and triggers neither the
   crossruff rule nor "avoid their suit".

This is the doctrine behind, for example, ♠K-J-8-4-3 being led passively away from against
4♥ (don't lead away from the tenace) but attacked as the longest suit against 3NT.

**What the bots read from the opening lead.** Only in **notrump**:
there you lead from your longest suit, so the lead promises four or more cards and
an honor from a sequence promises the card below. Against a **suit contract** the lead is not read at all
— there the least risky suit is chosen, and it may be the king from K-6. Better
fewer conclusions than false ones.

### 8.4 What we (deliberately) don't play
- **Smith Echo** – no; we use standard attitude (high encourages) on the
  suit led in notrump defense.
- **Upside-down signals (UDCA)** – no.
- **Rusinow honor leads** – not yet (see §8.3); a possible future upgrade.

### 8.5 How the bots signal
The bots (as defenders) give the §8 signals in actual play, not just in theory.
The rules for *which* card they choose:

- **Attitude** (I follow to partner's suit without winning): I **encourage**
  (play high) in three situations — any one is enough:
  1. I hold the **queen or higher** in the suit,
  2. in a suit contract: a **short suit** (doubleton/singleton about to ruff),
  3. in **notrump**, against partner's **honor lead** (ten or higher): **four cards
     or more** in the suit. Length makes the suit the defense's source of tricks.
     *♣J-6-4-3-2 against partner's ♣A → the six.* In a suit contract length does
     not count: it just gets ruffed.

  Otherwise I **discourage** (play my lowest).
- **Count** (I follow to the opponents' suit without winning): **even** number =
  high card (high-low), **odd** number = low card (low-high). **Not in the
  trump suit:** when declarer draws trumps I follow
  with my lowest. A high trump may be worth a trick, and count there
  helps declarer more than partner.
- **Lavinthal** (my first discard): the honor guard picks a **safe** suit
  to discard from, and the size of the card points to the suit I want partner to
  play – **high** = the higher of the two other suits, **low** = the lower.
  The bot asks only for a suit where it holds the **queen or higher**, and only with a card
  that can be read (seven+ for high, five− for low). If that isn't possible in the safe
  suit, another honorless suit is tried. If the bot has nothing to ask for it plays
  low, which promises nothing (§8.2).
- **Suit preference after attitude** (partner continues their suit in a
  suit contract, §8.1): the same limits and the same requirements as Lavinthal — seven+ asks for
  the higher suit, five− for the lower, and only a suit with the queen or better.
  Partner reads the card and switches to the suit when it was a real request (high).

**The guard rule (important):** a signal must never
be a gross blunder — *you don't sacrifice an unprotected guard*.
- **Five cards or more:** the honors and the **ten** are guards and are never sacrificed.
  The spot cards below them are free: in a long suit it is the length that produces tricks, so a
  nine or an eight costs nothing. *10-8-6-5-4 → the eight signals high. 9-8-4-3-2 →
  the nine.*
- **Three or four cards:** the bot keeps its **two highest cards** as guards and
  signals among the rest – a top card might otherwise expose a stopper or a
  length trick (♣10 from 10-8-2). **Without an honor or the ten** there is nothing to guard —
  then all spot cards are free (♣8 from 8-7-5: sometimes you need to be able to
  play a throwaway card).
- **Encouraging with an honor in three or four cards:** if I hold
  the **queen or higher**, the card just below the honors carries the encouragement — *the eight
  from Q-8-2, the seven from K-Q-7-3*. Here the high card is the message itself; with
  only the two free I would be discouraging with the queen in hand. **The ten and the
  honors are still never sacrificed** (*Q-10-2 → the two*). Without the queen (J-8-2,
  10-8-2) the guard stays and I discourage with my lowest.

A signal reads only your own hand (never
partner's hidden cards), so in rare cases it can still cost a trick when
partner's cards make the spot card valuable; that is honest bridge and pays for itself
when partner *reads* the signal. In short suits where every card is needed the
bot prefers to play low without signaling. Bots on the **declaring side** never signal
(signals are the defense's language).

**The bots READ attitude and count.** When the bot's reasoning thinks
through which hands the others can hold, it asks for each imagined hand what a
human asks at the table: *"would partner have played that card from that
hand?"* The answer comes from **the same rule** the signaler uses, so
the player and the reader can never mean different things. A hand that would have
had a choice and by the rule would have played the **opposite** card is eliminated:

- **Attitude (partner led the suit).** A **high** card fits only
  a hand that encourages: the queen or higher, a short suit in a suit contract, or —
  in notrump against an honor lead — four cards or more. A **low** card fits
  only a hand that has none of these. *Example: West leads ♥A against
  notrump and East plays ♥2. Now West knows East holds neither ♥Q-5-2 (would have played
  the five) nor four hearts (would have encouraged with the length).*
- **Count (declarer played the suit).** A **high** card fits only
  an even number, a **low** one only an odd number. *Example: declarer plays
  spades and West plays ♠7. East counts: ♠7-3 fits, ♠7-4-3 does not.* In
  the trump suit no count is given, so none is read either.
- **A forced card says nothing.** ♥2 from ♥Q-2 is the only free card and
  eliminates nothing; ♠7 from ♠K-7 likewise. A **middle card** the rule doesn't
  recognize (♠7 from ♠8-7-4-3) isn't read either — better a missed reading than a false one.

**What counts as a signal.** Only a spot card (below the ten) that a
defender plays when following suit, during the **first five tricks** and the
first two times the suit is played, without winning the trick. In third and fourth seat
a card that goes **over** the highest card in the trick is an attempt to win, not a
signal. (After the first five tricks the bots' reasoning calculates every card, and
then the cards carry no signal.) If no imagined layout is consistent with the signals —
someone at the table is not signaling by the system — the signals are dropped first;
what the bidding showed still stands.

**Declarer reads too.** Signals are cards in the open: a bot playing as declarer sees
the defense's attitude and count and takes them into account, just like a human.

**The opening leader heeds partner's discouragement.** The opening leader reads partner's
card at trick one: if it is **provably partner's lowest** (all lower cards in
the suit are visible — in your own hand, in dummy or played — and at least two higher spot cards
are unseen), partner has discouraged.

- **Suit contract: switch immediately.** Partner has neither the queen nor a short suit,
  so the suit has nothing more to give. *Example: you lead ♥A from ♥A-K-7-5,
  dummy has ♥J-6-4 and partner plays ♥2. The king is saved and you switch.*
- **But read dummy first.** If dummy's honor is **now bare** under your
  top card, cash it. *Example: dummy had ♥Q-4 and played the four — the queen is bare,
  you cash the king.*
- **Notrump, honor lead: switch.** *Example: you lead ♥K from ♥K-Q-10-5,
  the king holds the trick and partner plays their lowest. Declarer has
  ace-jack; one more card gives away a trick. You switch and wait for
  partner to play through.*
- **Notrump, but the suit is solid at the top: continue.** The switch applies only when one more card
  *can* give away a trick — when there is a **gap** between your two highest
  cards. Without a gap the continuation costs nothing, and the suit is pushed on.
  *Example: you lead ♦K from ♦K-Q-J-10-7, dummy ducks with the ace and
  partner plays their lowest. You continue with the queen. Likewise ♣Q-9-8 remaining when
  the jack and ten have already been played.*
- **Notrump, spot card from a long suit: continue anyway.** The length produces the tricks;
  the discouragement only says partner has no honor there. (In a suit contract
  you switch even then.)
- **The switch suit** — "there may be another safe play, or a weak
  dummy to exploit": first choice is the top of **your own sequence** (♦J from ♦J-10-9);
  otherwise **through dummy's broken honors** when dummy plays second (K-x,
  A-Q — the missing honor may be with partner, over dummy) or **up
  to dummy's weakness** when dummy plays last. Prefer an **unbid** suit to
  one the opponents have bid, and **not the suit declarer is establishing**. Never away from a bare honor if anything else is available,
  never under an ace against a suit contract, never a trump.
- If partner encourages, or the card is not certainly the lowest, the
  suit led is continued as before.

**The human's signals are read too.**
The bots assume the human plays the same §8 system as they do — the hand review
already explains the human's cards by the same rules. The opening lead's *doctrine*
(longest suit) is still assumed only for bots.

**Partner's Lavinthal discard is obeyed.** Partner's **first discard** of the deal
asks for a suit: **high card (7+) = the higher** of the two other suits (§8.2),
**low (5 or lower) = the lower**; a six says nothing. After a **high** discard **the defender plays the requested
suit as soon as they get in — the ace first if they hold it, otherwise by the lead doctrine** — before
continuing the suit led (partner was void in it). A **low** discard is a
hint, not an order: a player with nothing to ask for also plays low, so it is obeyed
only when the suit led has nothing more to give. The defender doesn't give away
an honor along the way, though: if a higher card in the suit is visible in dummy, the
lowest card is played instead (♥4 from K-4 against dummy's ♥A-5, not the king). After a **high** discard
the bots' reasoning also gives partner at least the queen in the requested suit; a low discard
promises nothing. *Example (2NT by West):
South discarded ♥7 on North's diamond lead; North, in with ♣K, plays
♠A and then spades rather than continuing diamonds.* Measured play strength (bot vs bot, 20 seeded deals):
the decoding reduced declarer's net tricks (better defense), within the noise.

### 8.6 Defensive technique — third hand high
Classic defensive doctrine: **if I am third hand** (my partner led to the trick) and
an opponent is currently winning, I play an **honor** to force out
declarer's – never a low spot card. The cheap card gives the trick away:
the **hidden declarer** behind me beats it just as cheaply (example: North
held ♥KJ1065, partner led ♥3, dummy played ♥4 – North played ♥5 and East won with
♥9 where an honor would have forced out East's ace).

Card choice: **the LOWEST honor (10+)** among my winning cards. It forces
out declarer's honor but never wastes a higher one than necessary:
- **Connected top** (K-Q-J) → lowest of the sequence (**J**), saving K and Q.
- **Tenace** (A-Q-10 over declarer's J/K) → the **lowest honor (10)**,
  so the ace stays OVER that king. Playing the ace "third hand high" crushes
  it on partner's low lead and makes declarer's king/jack good (measured: −1
  trick).
- **Single honor** among spot cards (K among small) → that card (**K**), forcing the ace.
- **Only spot cards** (no honor to promote) → third hand high is skipped, and the
  old rule (cheapest winner) stands.

**High over an unseen gap.** A card lower
than my highest is right in only two cases: the cards are **equivalent**
(touching, K-Q → Q) or the lower card is a **finesse against an honor that
lies in dummy** (K-J over dummy's queen → J). If the card in between is **unseen**
the lower honor is no finesse — it loses to declarer's hidden card — and
I play the high one. Example: ♠KJ843, partner leads ♠6, dummy's singleton seven has been
played and the queen is not visible → **♠K**. *(Sources: Larry Cohen, Pavlicek, BridgeHands.)*

The rule applies **only against the hidden declarer**. If the open **dummy** is
behind me, the card choice follows the ordinary rule (the cheapest winner that dummy
doesn't beat, see above) – and if dummy's ace can take everything I have, the honor is dead anyway,
so I save it and play low. In a suit contract the rule is skipped if a
remaining opponent has shown a void in the suit (and can ruff – a top card wasted
on a ruff is no gain). Double-dummy confirmed: third hand low gives declarer an extra trick.

**The right card — neither too high nor too low.** The choice weighs four things:
partner's lead, dummy (even when it has already played before me), my own hand and what is
UNSEEN. Dummy has played, so only unseen higher cards can beat me — mine, dummy's and played
cards cannot, nor can those partner has shown with the opening lead (honor lead = top
of sequence → the honor below is with partner). Five additions, all in suit contracts and notrump:
- **Dummy beat partner's lead:** the rule applies then too — ♥K from K754
  when dummy has played ♥6 from AQ986 and declarer sits hidden last (♥7 lost to ♥J).
- **A — don't underplay:** if my lowest honor can be beaten by an unseen card but I
  have a card that NO unseen card beats, the lowest such card is played. K-J → **K**
  when the queen is unseen and the ace is in dummy; Q-10 → **Q** when partner's
  ace lead has promised the king. If there is no such card the lowest honor stands
  (A-Q-10 → 10, the tenace is kept).
- **B — don't overtake partner's winning card with an equivalent one:** if no
  unseen card lies between partner's card and mine (K on partner's Q when the ace is out)
  my card solves nothing — the same ace beats both. I duck/signal.
- **B2 — don't spend the guard:** an honor sitting directly over dummy's honor
  (Q over dummy's A-J, K over Q-J-10) that CAN be beaten by an unseen card
  is saved; it kills dummy's card as long as I hold it. An honor that no unseen
  card can beat wins the trick safely and is always played.
- **C — save the master over dummy's honor:** if my ace sits directly over dummy's
  king and I have a lower honor (J+) that wins the trick, that card is played — the ace
  keeps its grip on the king (A-J-4 over dummy's K-10 → **J**).
- **D — force dummy's honor when everything is visible:** if dummy plays last,
  declarer has already played and I cannot beat dummy's top card, I play my lowest
  card that only dummy's honors beat (♠8 from 10-9-8-2 against dummy's K-7-6) —
  dummy has to spend the king instead of winning with the six.

### 8.7 Defensive technique — take the sure trick that defeats the contract
If the defense needs **exactly one more trick to defeat the contract** and the defender on lead has
a **sure trick** — the master in a side suit (all higher cards are played or in
their own hand), dummy cannot ruff (follows suit or has no trumps) and
declarer has not shown a void in the suit — **they take it now**. It is the last
chance: if you wait, declarer can discard the loser or force it
out. The rule takes precedence over the bots' Monte Carlo search, which only sees double-dummy-equal
alternatives (on the original deal ♥7 was "as good" as ♣Q but relied on
declarer being unable to escape the club loser; a low club let the contract make).
Example (4♠ by East, six tricks played, the defense has three): North ♥Q97 ♦Q ♣Q62,
♣A and ♣K gone, dummy has clubs → **♣Q** at once.

**Several sure tricks.** The rule also applies
when more than one trick is missing: **if my sure tricks are enough to defeat the contract I take
them**, one at a time. Example (3NT by West, the defense has three tricks): North is on lead
with ♠Q (master), ♠2 and ♥A → ♠Q, ♠2 and ♥A — down two instead of making.

**The strict version:** if the defender sees that dummy has **only
one card left** in a suit where the defender holds the master, it is **forbidden to
play low** in that suit from hand — switch suits or, nine times out of ten, cash
the master. The bots cash it (same honest conditions: dummy cannot ruff,
declarer not shown void). This applies regardless of the trick count; if it is also
the setting trick it is mandatory. If more tricks are needed and dummy has more cards in the
suit, the whole picture is weighed as before.

**Only in suit contracts.** The strict version protects
against declarer discarding dummy's last card and ruffing — which cannot happen in
**notrump**. There only the setting-trick rule above applies. *Example: 1NT by South, West has
♥A-Q-7-5 in front of South's ♥K-8-3 and dummy has only ♥10 left. Cashing ♥A makes South's
king good; in notrump West waits.*

**Void by counting:** "declarer has not
shown a void" also means a *counted* void. If all the suit's remaining
cards are visible in your own hand + dummy (13 − played − own − dummy's = 0 unseen),
no hidden hand can follow suit — declarer ruffs the master, and it is not a
sure trick. Example (4♥ by West, eight tricks played, the defense has three):
North ♦KT65 ♣T, dummy ♦Q4, seven diamonds played and partner has already discarded on
diamonds → ♦K gets ruffed; the right play is **♣T** (partner led ♣Q = ♣J behind it, West must
follow with ♣8), which defeats the contract.

### 8.8 Declaring side's third hand — no "cheapest win" against a hidden hand behind
When the declaring side (dummy or declarer) is **third hand** and a **hidden
defender plays last**, "win as cheaply as possible" may only mean (a) a **sure
trick** — all higher cards in the suit are played or in our two hands —
or (b) a **genuine finesse against a single missing card** (♥J from AJ87 when only ♥K is
out; the queen from KQ2 against the ace). A card that **several unseen cards** can beat is a
**low finesse** and is never played; then we go **up with our highest** (lowest of
equals).
*Example (3NT by West):
West's ♦2 toward dummy's ♦A74, North ♦6 — dummy played ♦7 "cheapest" and South's ♦8 won;
South got in and ran seven clubs, 3NT −3 instead of +1. This kind
of low finesse rarely works out for declarer. DD: ♦A 7 tricks,
♦7 6.* Fourth hand and the defense (§8.6) are not affected.

**Free overtake:** if partner leads to the trick
with a card that an unseen opponent behind can beat, third hand goes up with its
**cheapest sure card** even when second hand has followed suit — provided it is
**free**: after the card, the side still has at least as many cards that beat everything
outstanding as there are outstanding cards in the suit. *♠T toward dummy's ♠AQ42 with only
♠J out → ♠Q (♠A and ♠K remain); otherwise dummy would play ♠2 ("partner is already winning") and
the jack would take a trick that could never be lost.* A genuine finesse (♠Q against ♠A42 with
♠K out) does not meet the condition and stands.

### 8.9 Declarer's hold-up in notrump
**The rule:** duck the first trick and hold up the ace one round —
the standard way to cut the defenders' communication in a
notrump contract. If the opponents lead a suit where **the ace in the declaring side's hand is
our only stopper** (no king or queen in either of our hands) and it is the
suit's **first round**, the declaring side **ducks** with a spot card: the short
hand becomes void when the suit is continued and the long hand cannot get in via
partner. Conditions: notrump only, the ace plus at least one spot card, the duck must not be
the setting trick, partner's card in the trick doesn't win it anyway, no jack in the suit
(with AJx a finesse is preferred) and no running side suit in our
hands (7+ cards with AKQ or 8+ with AK and the queen/jack — then the tricks are already there).
*Example (3NT by West): North ♣4, dummy ♣5,
South ♣K — West took ♣A at once; South (seven clubs) got in with ♦8 and ran the suit,
3NT −3. If West holds up, North (two clubs) is void: DD 10 tricks against 7.*

### 8.10 Unblocking — make partner's cards good
**The rule:** count the remaining spades — you know partner started with
five — and throw the jack so partner's cards become good. When I am about to play a
card in a suit (following suit, or leading it mid-hand) **I count the suit**:
my own hand, the open hand, the cards that have fallen and what the bidding has shown about the
hidden hands' length (simple overcall = 5+, jump overcall = 6+, major-suit opening = 5+,
the opening lead against notrump = 4+). I play the suit out on **every distribution
the count allows** and play a **higher card** than the normal choice when
it **never gives fewer tricks and sometimes more**. This applies to both sides: the defender
who throws the jack under declarer's queen, and declarer who throws the ace
under dummy's king when dummy has no entry.
Conditions: only genuine unblocking — the card must not win a trick that the normal
choice leaves to the opponents (hold-up, duck and finesse are decided by their own rules,
§8.6–§8.9) — and **never in the trump suit** (trumps are also worth ruffs in other
suits). If the count cannot rule out that my card is a stopper, for example
when partner has not bid the suit and declarer may hold the ten, I keep the card.
**Partner is cashing a trick in the long suit shown in the bidding.**
In notrump, when partner is winning the current trick in a suit where
the bidding has shown more cards than I will have left, the blockage is the
main risk. Then it is enough that the higher card **gains in total and is worse on
at most one layout in four** — the requirement "never fewer tricks" does not apply here. Example:
partner opened a weak 2♥ and cashes ♥A, I have ♥J6 left and dummy is void →
**♥J** (only declarer's bare ten punishes it). Without shown length in partner's hand
the main rule stands. *(Sources: bridgebum.com/unblocking_play.php, ACBL, Pavlicek.)*
*Example (1NT by East after 1♣–1♠–1NT): South
♠J865 led ♠6, North ♠K and ♠A, then ♠4 to East's ♠Q — South played ♠8 and
kept the jack. North has five spades (the overcall), dummy had one, South four →
East is out when the queen falls, and North's ♠T9 are good if South's jack is gone.
East let North in with ♦A: with the jack thrown 1NT+1, with the jack kept +3.*

### 8.11 Continuing the opening-lead suit — look at dummy first
When I as a defender get in mid-hand I continue our side's lead suit
(§8) — but first **I look at dummy's visible cards** in that suit. Two guards:
- **(a) Dummy plays next and beats everything I have** (its lowest card in the suit is
  higher than my highest): the trick is dummy's whatever I play, so I play my
  **lowest card** and save the honor — it grows into a trick once dummy's
  cards are gone. *Example (3♣ by West):* North ♥J2 against
  dummy's bare ♥A — **♥2**, not ♥J; the jack becomes good over West's ♥T43 once
  the ace has fallen. Play a low heart instead, and the jack grows into a winner.
  **If partner has switched suits** I play **partner's switch suit** instead —
  better what partner asked for than a trick handed to dummy.
- **(b) Dummy plays last and holds the suit's strength** (at least two cards, the suit's
  master and at least as many cards as I have): I do **not** lead up to it —
  every card there runs straight into dummy's strength, and dummy chooses the cheapest after
  both partner and I have played. Instead I continue **partner's latest
  switch suit** (the suit partner switched to); if partner has not switched,
  the ordinary lead rules apply. *Example (3NT by East):*
  North ♠Q7 up to dummy's ♠AJ94 after South's ♠5 lead — double dummy gives
  spades 0 tricks for NS, hearts/clubs 1. Partner had switched to ♥6 → North
  plays **hearts**, not ♠Q. Leading the queen of spades only makes
  dummy's cards good — not a good play.
Only honest information is used: your own hand, dummy and the cards that have fallen.
The guards apply to rule-of-thumb play (more cards left than the Monte Carlo window).

### 8.12 Declaring side in a suit contract: ruff in the short trump hand first
When the declaring side is in the lead in a **suit contract** and I see both our hands,
I look for a **ruff in the short trump hand** before drawing trumps or
cashing: if partner is **void in a side suit**, has trumps left and **no more trumps
than I do**, our side has **trump majority** against the unseen trumps, and I have a
**real loser** in the suit (at most a nine that is not a
sure winner) — then I play the loser for a ruff. A ruff in the short hand
is an extra trick (the long hand's trumps take their tricks anyway); if I draw trumps
first the ruff disappears, and if I cash first the opponents have time to discard. A ruff
in the LONG trump hand doesn't count (it gives nothing extra), and an honor is never led
to a ruff; with more trumps out than we hold together (weak trumps) I refrain —
the ruff easily becomes an overruff. *Example (4♠ by North, trick 3):* South (dummy)
♠QJ94 ♥AT95 ♦K75 opposite North's ♠T86 ♥– ♦964 ♣K9732 — ♥5 to a ruff in North (DD 8
tricks) instead of drawing trumps with ♠Q (7).
Only honest information: your own hand, dummy and played cards. Applies to rule-of-thumb
play (more cards left than the Monte Carlo window). Based on double-dummy measurement of each
alternative before it was built (6 positions better, 0 worse on two datasets).
**The ruffing hand follows through** (without this, leading toward the ruff is worthless
— the ruff was never taken): (a) if partner has played a loser toward my
void and "wins" the trick only until the opponent behind me plays (partner's
card is no sure trick), **I ruff** instead of discarding; partner's
sure winners are never ruffed. (b) A ruff is a trick in itself: the declaring side's
third hand that is void **ruffs low** and does not go "up with the top" (§8.8 is
a suit rule, not a ruffing rule — ♠J instead of ♠5 let the
opponents' ♠T9 grow). *Same deal, trick 2:* South ♥5, West ♥2 — North ruffs
with ♠2 (DD 10) instead of discarding ♣2 (8).

### 8.13 Defense: never give a ruff-and-discard
Against a **suit contract** the defender never leads a suit where **both
dummy and declarer are void** and both still have trumps. Then
declarer ruffs in one hand and **discards a loser** from the other — almost
always a trick given away. The rule takes precedence over "continue the opening-lead suit" (§8) and
also applies to the fallback lead from the longest suit: if there is another suit to play,
it is played (a trump or a side suit).
Declarer's void can be **shown** (declarer has already ruffed or discarded in the
suit) or **counted**: all the cards I can't see in the suit fit within what partner
promised in the bidding. *Example (2♠ by North, West opened 1♥):* East has
six hearts, partner promised five, dummy had one and North played ♥A on the lead —
thirteen hearts, so North is void. East, in with ♠A, does **not** play ♥2 (ruff
in hand, club discard from dummy) but switches; the same goes for West two tricks
later. Only honest information: your own hand, dummy, played cards and
the bidding's promises. Applies to rule-of-thumb play (more cards left than the Monte Carlo
window, where the double-dummy calculation already sees the ruff).

**Ruff in the short trump hand.** The same ban
applies when **dummy is void** in the suit and came down with **at most three trumps**
— even if declarer's void is not proven. If declarer has a card left in the
suit, it is a loser that now gets ruffed for free in the short trump hand; if
declarer is void it is a ruff-and-discard. The suit has nothing more to give the defense, so
the defender switches. *Example (3♠ by West):* North leads ♥8 from
♥K-10-8-5, South takes ♥A and returns a heart to North's king; dummy's ♥Q-4 are
gone and dummy has ♠Q-8-3. North does **not** play a third heart. Exception:
partner has **shown a void** in the suit and sits after dummy — then partner can
overruff. If dummy has four or more trumps the rule does not apply (then it may
be right to shorten dummy's trumps).

**The exception: a harmless ruff and discard (owner decision 2026-12-25, report
#192).** A ruff and discard is only a gift when the discard removes a loser. The
defender on lead therefore **prefers** the ruff and discard to opening
declarer's only side suit when all four conditions hold:
1. declarer's hand is **fully counted** suit by suit (shown voids, the promises
   of the auction and the number of cards left);
2. all of declarer's and dummy's cards outside trumps are in **one and the same
   suit, the same number in both hands**;
3. **neither defender has as many cards** in that suit (otherwise the last round
   is ruffed after the discard), and partner has at least one;
4. you do not hold the top card of the suit (then you take it).

*Example (6♠ by South):* declarer has eliminated hearts and clubs and throws
West in, who has ♥K103 ♦104 left. Dummy has ♠8 ♦AJ82. East showed out on the
second trump (South had five spades), South has ruffed a heart and the clubs are
fully counted — so South has ♠Q and four diamonds. West leads **a heart**: a
discard from a four-four suit changes nothing, and declarer has to find the
diamond queen unaided. ♦10 would have solved the suit (jack on it, and the nine
and eight stand up after the king and ace). If a single condition fails, the ban
applies as usual.

### 8.14 Defense: the ace of your own bid suit, then another
When the opening-lead suit is dead under §8.13 and the defender holds **the ace in a suit
they bid themselves** (naturally, with five cards or more), **the ace is cashed** — and
the next time the defender is in, **the suit is continued** with the lowest card.
The idea: partner may be short in the suit and get a ruff.
*Example (3♠ by
West, North overcalled 2♦):* North has ♦A-7-5-3-2, dummy ♦K-9-4. North cashes
♦A and plays ♦2 — South had a singleton diamond and ruffs. The rule does not apply if
partner has shown a void in trumps. Only honest information: your own hand and your own
bids.

### 8.15 Defense: as long as dummy
When you must discard as a defender and dummy holds **three or more cards** in a suit
where you hold **the same number** and can beat dummy's lowest card: **keep the suit**
and discard from another one. Otherwise dummy's last card becomes a trick. If you are
already shorter than dummy the rule does not apply, and a card that is the highest
unplayed card of its suit is never discarded for the sake of the rule. *4♠ by North:
dummy has ♥A73 left, West ♥QT4 and ♣K7. West discards clubs twice and keeps ♥QT4 — the
queen of hearts takes a trick.* Only honest information: your own hand and dummy.

### 8.16 Defense: three rules from bug reports #160, #162 and #163 (2026-12-16)
**Wait with the top trumps behind dummy (#160).** If you hold trump winners and
also a lower trump that is beaten only by trumps **visible in dummy**, do not
cash the tops — they will not run away. *North ♥AKT behind dummy's ♥J874: if
North cashes ace and king, dummy's jack scores over the ten. If North waits,
declarer must broach the suit and North takes all three.*

**Ruff and discard, late in the hand too (#162).** §8.13 applies in every
position: never a suit where both dummy and declarer are void (except the fully
counted, harmless ruff and discard in §8.13). It also counts
when dummy has no trumps — declarer ruffs in hand and dummy throws a loser. Not
even partner's suit-preference discard (Lavinthal) is followed into a ruff and
discard.

**Partner's long suit at notrump is returned (#163).** When partner has
**promised five cards** in a suit in the auction and has **led the suit**, you
return it when you get in — before a lone ace in another suit. Two cards left:
the higher first; three or more: the lowest. *South transfers to hearts and leads
the ♥2 to North's queen: North returns the ♥T, not the ♦A.*

**The hand picture reads artificial bids correctly.** A transfer over 1NT/2NT
shows five cards in the suit above (not the suit bid), and the Michaels cuebid
shows 5-5. Previously *1NT–2♦* was read as diamonds, and the bots miscounted
partner's hand on defense. Tests: `play-bot-felrapport-160-163.test.ts`.

### 8.17 Defense: the switch goes to partner's bid suit
When the led suit is dead under §8.13 and you have to switch: if **partner has
bid a suit** in the auction you lead **that** — not your own longest side suit.
Exceptions: the opponents have bid the suit too, or dummy is void there with
trumps left. *3♣ by North, East overcalled 2♥: West has won two spade tricks and
dummy is void in spades. West leads the ♥T (from ♥T9) through declarer's ♥K8 —
two heart tricks and down one.* Honest information only: your own hand, dummy and
the bidding.

### 8.18 Defense: the ace in second seat against a small slam
Declarer leads from hand toward dummy, I sit next with the ace, and **all
honors in the suit (K–10) are visible or played** — mine, dummy's or already
gone. Then declarer has nothing to guess: ducking wins no trick, it only gives
away one more. Against a **small slam** I take the ace. If an honor is unseen (the queen
hidden behind dummy's K-J) "second hand low" stands, and the rule applies neither
against game nor in the trump suit. *6NT by West: West leads ♥6 toward dummy's
♥KJ104, the queen fell on the first trick. North with ♥A5 takes the ace — twelve tricks
instead of thirteen.* The rule has no direct source support (Larry Cohen: the ace in second
seat is usually wrong, because declarer should be left to guess); it therefore applies only
when there is no guess.

### 8.19 Defense: giving partner a ruff in the suit partner led
In a **suit contract**: partner has **led a side suit and played high, then
low** in it — a doubleton. When I get in **I count the suit**: if exactly **one
card is unseen** (not in my hand, not in dummy, not played), partner had two
cards and is void, and the last card is with declarer. Then I lead the suit
**for the ruff**, before cashing and before continuing the opening-lead suit.
- The ruff is **counted, not guessed**: with two or more unseen cards partner's
  high-low may be four cards, and the rule does not apply. Low-high shows an
  odd number — no ruff.
- Partner must **still be able to hold a trump**, and dummy must not be able to ruff first.
- **The card I lead is suit preference** (§8.1): my **highest** spot card asks for the
  **higher** of the two other suits back, my **lowest** for the **lower** —
  the one where I hold a sure entry. With no entry I lead my lowest card.

*4♠ by West: South cashes ♦A-K, switches to ♥J (which holds) and continues ♥2 to
North's king. North has ♥764 left, dummy ♥10, and only ♥A is unseen. North leads
**♥4** for South's ruff — the lowest heart asks for clubs, where North holds the ace.*
Sources: high-low from a doubleton asks for a ruff (Larry Cohen); the card you give
the ruff with is suit preference (bridgebum).
