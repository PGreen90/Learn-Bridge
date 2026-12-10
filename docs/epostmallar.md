# E-postmallarna på två språk (språkplanen etapp 6)

Supabase skickar två mejl åt rebidz: **bekräfta kontot** (vid registrering) och
**återställ lösenordet** ("Glömt lösenord"). Mallarna bor INTE i repot utan i
Supabase-panelen: **Authentication → Emails → Templates**. Den här filen är
sanningskällan för vad som ska stå där.

## Hur mallen väljer språk
Kontots språk sparas i kontots `user_metadata` som `sprak` (`'sv'` eller
`'en'`) — se `src/lib/backend/kontoSprak.ts`. Det sätts redan vid registreringen
(appens språk just då) och uppdateras när en inloggad användare byter språk.
Mallarna läser det som `{{ .Data.sprak }}`:

- `sprak` = `en` → engelska.
- allt annat, också konton utan språk → svenska.

Testet görs i två steg (`if .Data.sprak` först) så att ett konto utan språk aldrig
ger mallfel.

**Ämnesraden** är samma på båda språken (Supabase-fältet för ämnet tar inte
språkval på ett säkert sätt), därför står båda språken i den.

**Länken:** mallarna använder `{{ .ConfirmationURL }}`, Supabases standardlänk.
Har den nuvarande mallen i panelen en annan länk (t.ex. med `token_hash`) —
behåll den länken på båda ställena där `{{ .ConfirmationURL }}` står nedan.

## Mall 1: Confirm signup (bekräfta kontot)

**Subject:** `Bekräfta ditt konto · Confirm your account — rebidz`

```html
{{ if .Data.sprak }}{{ if eq .Data.sprak "en" }}
<h2>Welcome to rebidz</h2>
<p>Click the link to confirm your email address and activate your account:</p>
<p><a href="{{ .ConfirmationURL }}">Confirm my account</a></p>
<p>If you didn't create an account on rebidz, you can ignore this email.</p>
{{ else }}
<h2>Välkommen till rebidz</h2>
<p>Klicka på länken för att bekräfta din e-postadress och aktivera ditt konto:</p>
<p><a href="{{ .ConfirmationURL }}">Bekräfta mitt konto</a></p>
<p>Har du inte skapat något konto på rebidz kan du strunta i det här mejlet.</p>
{{ end }}{{ else }}
<h2>Välkommen till rebidz</h2>
<p>Klicka på länken för att bekräfta din e-postadress och aktivera ditt konto:</p>
<p><a href="{{ .ConfirmationURL }}">Bekräfta mitt konto</a></p>
<p>Har du inte skapat något konto på rebidz kan du strunta i det här mejlet.</p>
{{ end }}
```

## Mall 2: Reset password (återställ lösenordet)

**Subject:** `Nytt lösenord · Reset your password — rebidz`

```html
{{ if .Data.sprak }}{{ if eq .Data.sprak "en" }}
<h2>Reset your password</h2>
<p>Click the link to choose a new password for your rebidz account:</p>
<p><a href="{{ .ConfirmationURL }}">Choose a new password</a></p>
<p>If you didn't ask for a new password, you can ignore this email — your password stays the same.</p>
{{ else }}
<h2>Nytt lösenord</h2>
<p>Klicka på länken för att välja ett nytt lösenord till ditt rebidz-konto:</p>
<p><a href="{{ .ConfirmationURL }}">Välj nytt lösenord</a></p>
<p>Har du inte bett om ett nytt lösenord kan du strunta i det här mejlet — lösenordet är oförändrat.</p>
{{ end }}{{ else }}
<h2>Nytt lösenord</h2>
<p>Klicka på länken för att välja ett nytt lösenord till ditt rebidz-konto:</p>
<p><a href="{{ .ConfirmationURL }}">Välj nytt lösenord</a></p>
<p>Har du inte bett om ett nytt lösenord kan du strunta i det här mejlet — lösenordet är oförändrat.</p>
{{ end }}
```

## Provet (grinden i etapp 6)
1. Öppna `https://rebidz.com/?lang=en` och skapa ett testkonto → mejlet ska vara
   på engelska. Bekräfta.
2. Logga ut, "Forgot password" med samma adress → engelska.
3. Byt till svenska i Inställningar (inloggad), logga ut, "Glömt lösenord" igen →
   svenska.
4. Radera testkontot under Mitt konto.
