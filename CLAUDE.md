# Tryve — webbshop

Webbshop för Tryve (UF-företag). Hostas på Netlify,
domänen ligger hos Loopia. Backend är Netlify Functions, och alla hemligheter ligger i Netlifys miljövariabler.
Kod och kommentarer skrivs på svenska. Användaren är student, så förklara steg pedagogiskt.

## Utvecklingsriktlinjer (SI)

Följ SI:s riktlinjer i `C:\code\knowledgebase\*.md`:

- `frontend.md` — strikt tsconfig (TS7), oxlint, oxfmt, filnamnskonvention, Vitest + RTL
- `security.md` — supply-chain-härdning (särskilt avsnittet om pnpm: `minimumReleaseAge: 10080`,
  `allowBuilds`, `--frozen-lockfile`, exakta versioner) och CVE-scanning
- `containers.md`, `go.md`, `dotnet.md` — gäller bara om projektet får Docker, Go eller .NET

Prioritetsordning: projektets egen kod/CLAUDE.md > snävare KB-sektion > generell KB > egna vanor.
KB-kopian är en ögonblicksbild från 2026-10-18, och https://knowledge.dev.wearesi.se är källan till sanning.
Kontrollera mot den när du har nät och en detalj spelar roll.

Kontrollera ändringen mot de sidor som gäller innan du säger att den är klar. Minst:
`tsc --noEmit && oxlint --type-aware && oxfmt --check` och testerna.

Anpassning till detta projekt:
- TypeScript överallt, både frontend och Netlify Functions, med pnpm som pakethanterare.
- Versioner som anges i config eller docs måste ha klarat 7 dagars cooldown.
- Validera extern data (formulär, Swish-callback, databassvar) vid körning, t.ex. med zod/valibot,
  i stället för att använda typ-casts.

## Projektet

- Stack: Vite (flera sidor, ren TS utan ramverk), Netlify Functions (`netlify/functions/`), Supabase via REST
  och databasfunktioner (`supabase/schema.sql`), valibot för validering, Resend för e-post.
- Design: svartvit och minimalistisk enligt Tryves designsystem (canvas: https://claude.ai/artifact/EYB1rPjSKYCwKzwzACW6Mx).
  Tokens ligger i `src/styles/main.css` `:root`. Radie 0, inga skuggor, Sand bara som yta, T-snitt (clip-path) på
  primärknappar och etiketter. Typsnitt: Inter och Michroma, självhostade via @fontsource (CSP tillåter bara 'self').
- Logotyp: i `public/logo/`. `tryve-stor.png` är hela loggan (stora T:et med TRYVE) och visas bara stort, på startsidan och vid admininloggningen. Överallt annars (sidhuvud, sidfot, admin, mejl, affisch) används ordbilden `tryve-text.png`, aldrig TRYVE skrivet i ett typsnitt och aldrig T:et ensamt.
  Namnet visas som "Tryve"/"TRYVE" (utan UF), centrerat i sidhuvudet. "Tryve UF" används bara som juridiskt
  företagsnamn i köpvillkor och integritetspolicy. Domänen är tryve.se och GitHub-repot är tryveuf/Tryve-uf.
- Produkter: Flare tights (379 kr) i tre färger, en produkt per färg i `supabase/seed.sql`: `flare-tights-svart`, `-vinrod`, `-morkgron`
  (färgval och storleksguide i `src/client/productInfo.ts`). Varianter är storlek + längd, t.ex. "M Regular" (S/M/L, Short/Regular,
  se `src/shared/variants.ts`). Bilder i `public/bilder/flare-tights/`. Ingen färgomröstning. Inga paket,
  klassbeställningar, kampanjer eller skolhämtning. Alla ordrar skickas hem med PostNord (49 kr).
- Bli ambassadör: `/bli-ambassador/` sparar ansökningar i `ambassador_applications` via `/api/ambassador`.
  Inget ambassadörskonto eller lösenord finns ännu.
- Språk: svenska (standard) och amerikansk engelska (color, favorite, gray, canceled, package) via knappen EN/SV. Svenskan i HTML är nyckeln, engelskan ligger i
  `src/client/translations.ts`. Ny text märks med data-i18n/data-i18n-attr/data-i18n-html eller t('…'), och
  translations.test.ts larmar om en översättning saknas.
- Varukorg: flera varor per order (`order_items`) och en Swish-betalning per order. Varukorgen sparas i localStorage.
- Swish läge A: "Betala med Swish" ska vara en riktig `swish://`-länk som är färdig när sidan laddats, så att den
  öppnar appen på första trycket. Använd aldrig navigering efter ett await, eftersom iOS Safari blockerar den.
- Swish: `SWISH_MODE=manual` (läge A) eller `commerce` (läge B). All Swish-kod finns i `netlify/lib/swish/`.
- Kommandon: `pnpm run check`, `pnpm test`, `pnpm run build` och `netlify dev` för lokal körning.
- README.md (guide för studenter) och TESTLISTA.md ska hållas uppdaterade när funktioner ändras.

## Miljö

- Windows 11 och PowerShell 5.1.
- Node.js, pnpm och Git saknades på datorn 2026-10-18 och måste installeras innan lokal körning.
