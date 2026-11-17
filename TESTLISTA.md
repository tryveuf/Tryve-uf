# Testlista före lansering

Gå igenom hela listan på den publicerade sajten (eller en deploy preview) **både på mobil och dator**. Bocka av med `[x]`. Testa med en riktig mobil, inte bara datorns mobilläge.

## Förberedelser

- [ ] Alla `[platshållare]` (gul bakgrund) i Om oss, Frågor & svar, Köpvillkor och Integritetspolicy är ifyllda.
- [ ] Rätt Swish-nummer i `SWISH_PAYEE` och i texten på Om oss.
- [ ] Produkter, priser, bilder och lagersaldon stämmer i Supabase.
- [ ] Alla miljövariabler finns i Netlify (se README avsnitt 8). `SITE_URL` är `https://tryve.se`.
- [ ] Köpvillkoren har lästs igenom av er UF-rådgivare. Det är beslutat om moms tillkommer eller inte.
- [ ] `pnpm run check` och `pnpm test` går igenom lokalt.

## Domän och säkerhet

- [ ] `https://tryve.se` visar sajten med hänglås (giltigt certifikat).
- [ ] `http://tryve.se` och `https://www.tryve.se` skickas vidare till `https://tryve.se`.
- [ ] `https://tryve.se/finns-inte` visar 404-sidan.
- [ ] `https://tryve.se/api/admin/orders` utan inloggning ger "Du behöver logga in" (401), alltså ingen orderdata.
- [ ] Kontrollera säkerhetsrubrikerna på <https://securityheaders.com>. Betyget ska vara A eller bättre.
- [ ] GitHub-repot är privat och innehåller ingen `.env`-fil eller några nycklar.

## Butiken

- [ ] Startsidan visar loggan, rubriken och utvalda produkter. Knappen **Handla nu** leder till produkterna.
- [ ] Produktsidan visar alla aktiva produkter med pris och storlekar.
- [ ] En produkt där alla storlekar har lager 0 visar **Slut i lager** och går inte att beställa.
- [ ] Sidorna fungerar i både stående och liggande läge på mobilen, utan sidledsscroll.
- [ ] TRYVE står exakt i mitten av sidhuvudet på både mobil och dator. Varukorgen är en ikon till höger med ett litet svart antal.
- [ ] Mobil: menyknappen till vänster fäller ut länkarna (Produkter, Bli ambassadör, Om oss, Frågor & svar). Escape och ett klick på en länk stänger menyn. Dator: länkarna står till vänster.
- [ ] Sidfotens länkar och FAQ-sektionerna fungerar.
- [ ] Hela loggan syns på startsidan och 404-sidan, T-märket på ambassadörssidan och i webbläsarfliken. Ingenstans står "Tryve UF" utom i köpvillkoren och integritetspolicyn (företagsnamnet).
- [ ] Typsnitten laddas: rubriker och text i Inter, "TRYVE" och små etiketter i det breda Michroma. Inga fel om typsnitt i webbläsarens konsol.
- [ ] Tabba med tangentbordet till en svart knapp: den blir rak och får en tydlig fokusram.

## Produktsidor

- [ ] Klick på produktens namn eller bild (på startsidan och produktsidan) öppnar `/produkt/?id=…`.
- [ ] Produktsidan visar stora bilder, pris, beskrivning, storlek som knappar (slut i lager överstruket), antal och **Lägg i varukorgen**.
- [ ] **Lägg i varukorgen** utan vald storlek ger "Välj … först". Med val läggs rätt antal till och siffran i sidhuvudet ökar.
- [ ] Flare tights kostar 450 kr, finns i XS–XL och visar produktbilden. Komplettera texten i Supabase, och material och storleksguide i `src/client/productInfo.ts`.
- [ ] "Passar bra ihop med" visar de andra produkterna.
- [ ] En felaktig länk (`/produkt/?id=finns-inte`) visar "Produkten hittades inte".
- [ ] På dator ligger bilderna till vänster och köpdelen till höger. På mobil ligger de under varandra.
- [ ] Hela produktbilden syns utan beskärning, både på kortet och på produktsidan.
- [ ] Märket "Nyhet" och färgen "Svart" syns på kortet och ovanför produktnamnet. Rutan **Passform** stämmer med plagget (texten ligger i `productInfo.ts`).
- [ ] På mobil dyker en köprad upp längst ner när man scrollat förbi **Lägg i varukorgen**. Utan vald storlek scrollar den upp och visar "Välj … först".

## Varukorg

- [ ] En produkt med flera bilder (kolumnen `gallery`) visar pilar. Pilarna på bildens sidor glider mjukt till nästa och föregående bild, och efter sista bilden börjar den om. Miniatyrerna och piltangenterna fungerar också.
- [ ] På mobilen går det att svepa mellan bilderna, och sidan scrollar fortfarande uppåt och nedåt som vanligt.
- [ ] Rullistan på varje produkt visar bara storlekar som finns i lager. **Lägg till** utan val ger "Välj … först".
- [ ] Att lägga till produkter ökar siffran på varukorgsikonen i sidhuvudet. På mobilen syns raden "Till kassan" längst ner.
- [ ] Varukorgen finns kvar efter omladdning av sidan och i en ny flik.
- [ ] I kassan fungerar + / − och **Ta bort**, och totalen räknas om. En tom varukorg visar "Varukorgen är tom".
- [ ] Sätt lagret för en vara i varukorgen till 0 i Supabase och skicka: ingen order skapas, och meddelandet säger vilken vara som tagit slut.
- [ ] Efter en lyckad beställning är varukorgen tom.

## Kassan och validering

- [ ] Kassan visar frakt 49 kr, och Swish-beloppet i ordern är varor + frakt.
- [ ] Att skicka ett tomt formulär ger svenska felmeddelanden vid varje fält och en sammanfattning högst upp.
- [ ] Felaktig e-post (`test@`), postnummer med 4 siffror, namn utan efternamn och felaktigt mobilnummer ger tydliga fel.
- [ ] Det går inte att beställa utan att kryssa i godkännandet av köpvillkoren.
- [ ] Mobilnummer och kommentar går att lämna tomma.
- [ ] Med tangentbordet (Tab) går det att nå alla fält, och fokus syns tydligt.

## Beställning och e-post

- [ ] Orderbekräftelsesidan visar **Följ din order**. Sätt ordern till Betald i admin: inom ca 20 sekunder byts steget till "Betalning bekräftad" utan att sidan laddas om.

- [ ] En testbeställning ger ordernummer `TU-2026-0001` (sedan 0002 …) och leder till orderbekräftelsen.
- [ ] Lagret i Supabase ändras **inte** när en order skapas. När ordern sätts till Betald minskar lagret med rätt antal. Tabellen `order_items` har en rad per vara.
- [ ] Kunden får ett bekräftelsemejl (inte i skräpposten) med ordernummer, sammanfattning och Swish-instruktioner.
- [ ] Tryve får en notis till `SHOP_EMAIL`.
- [ ] Länken i mejlet öppnar orderbekräftelsen.
- [ ] En ändrad länk (fel token) ger "Vi hittar inte beställningen".

## Språk

- [ ] Knappen **EN** i sidhuvudet byter till engelska på alla sidor (meny, startsida, produkter, kassa, orderbekräftelse, ambassadör, FAQ, köpvillkor, integritetspolicy) och visar sedan **SV**.
- [ ] Språket finns kvar när man byter sida och laddar om. **SV** byter tillbaka.
- [ ] På engelska ger ett tomt kassaformulär engelska felmeddelanden.

## Bli ambassadör

- [ ] `/bli-ambassador/` nås från menyn, startsidan och sidfoten.
- [ ] Ett tomt formulär ger svenska fel vid varje fält och en sammanfattning högst upp.
- [ ] Instagram går att skriva som `@namn`, `namn` eller en länk till profilen. Otillåtna tecken (t.ex. å) ger ett tydligt fel.
- [ ] En korrekt ansökan visar "Tack för din ansökan!", hamnar i Supabase → `ambassador_applications`, och ger kvitto till den sökande och notis till `SHOP_EMAIL`.
- [ ] Samma e-post igen samma dygn ger "Vi har redan fått din ansökan".

## Färgomröstning

- [ ] `/fargomrostning/` nås från nyheten "Hjälp oss välja nästa färg" på startsidan och från sidfoten, och visar två frågor: färg (fyra bilder) och storlek (S, M, L).
- [ ] På dator zoomar färgbilden in lite och ramen blir svart när muspekaren är över den, både i enkäten och i nyheten på startsidan. Den grå syns tydligt mot bakgrunden.
- [ ] Bilderna visar tightsen i svart, vinrött, brunt och grått med samma pose, ljus och TRYVE-logga. Ett klick på en bild väljer färgen (svart namnrad).
- [ ] Skicka utan svar, e-post eller godkännande ger fel vid varje fråga och en sammanfattning högst upp.
- [ ] Ett korrekt svar visar "Tack för dina svar!" och hamnar i Supabase → `survey_responses`. Samma e-post igen ger "Du har redan svarat".
- [ ] Admin → **Färgomröstning** visar antal svar, populäraste färg, vanligaste storlek och en tabell per fråga. **Exportera svar (CSV)** öppnas i Excel.
- [ ] Sidan fungerar på engelska (EN).

## Swish läge A

- [ ] **Utan Swish-nummer** (`SWISH_PAYEE` tomt): betalsidan visar "Swish-betalningen öppnar snart" och knappen går inte att trycka på. Bekräftelsemejlet skickas utan Swish-nummer.
- [ ] **Mobil (iPhone och Android):** ett tryck på **Betala med Swish** öppnar Swish-appen direkt med rätt nummer, **hela varukorgens belopp** och ordernumret som meddelande. Fälten går inte att ändra.
- [ ] **Dator:** en QR-kod visas. Skanna den med Swish-appen och kontrollera samma uppgifter.
- [ ] Gör en riktig betalning på 1 kr (tillfällig testprodukt) och kontrollera att den syns i Swish Företag-appen med ordernumret.
- [ ] Efter betalning i appen kommer kunden tillbaka till orderbekräftelsen.
- [ ] Sätt ordern till **Betald** i admin. Kunden får mejlet "Betalning mottagen" och orderbekräftelsen visar Betald.
- [ ] Sätt ordern till **Skickad**. Kunden får mejlet "På väg".
- [ ] Ta bort testprodukten och testordrarna efteråt.

## Swish läge B (bara om ni byter till Swish Handel)

- [ ] Hela flödet testat i Swish testmiljö (MSS) med testcertifikat.
- [ ] Mobil: appen öppnas via betalförfrågan. Efter betalning blir ordern **Betald** automatiskt och kunden får mejl.
- [ ] Dator: QR-koden visas och orderbekräftelsen uppdateras av sig själv efter betalning.
- [ ] En avbruten betalning lämnar ordern som **Väntar på betalning**, och kunden kan försöka igen.
- [ ] Skarpt certifikat och `SWISH_API_BASE` för produktion är inlagda. En skarp betalning på 1 kr är testad.

## QR-koder

- [ ] Skapa en QR-affisch för t.ex. `butik` och ladda ner både PNG och PDF.
- [ ] PDF:en skrivs ut skarpt i A4 och A5.
- [ ] Den utskrivna koden skannad med iPhone och Android leder till `/bestall/?kalla=qr-butik`, och sidan laddar snabbt på mobildata.
- [ ] En beställning via QR-koden får källan `qr-butik` i admin, även om man först klickar runt på sajten.
- [ ] En beställning direkt via sajten får källan `webb`.

## Admin

- [ ] Fel lösenord ger "Fel användarnamn eller lösenord". Efter för många försök kommer meddelandet om att vänta.
- [ ] Inloggning som `admin` visar riktiga ordrar.
- [ ] Inloggning som `demo` visar bannern **Demoläge** och bara påhittade namn (`@example.com`). Statusändringar sparas inte.
- [ ] Sök, alla filter (status, vara, källa) och sortering på kolumnrubriker fungerar.
- [ ] **Avbruten** frågar om bekräftelse. Var ordern betald läggs varan tillbaka i lager.
- [ ] Sammanställningen visar rätt antal per produkt, storlek och källa och rätt totalsumma.
- [ ] CSV-exporten öppnas i Excel med å, ä, ö och rätt kolumner.
- [ ] Filtrera på "Betald" och tryck **Skriv ut ordrar**: en packsedel per order (ordernummer, adress, varor med kryssrutor, totalt), och ingen sedel delas mellan två sidor.
- [ ] **Ta bort** på en testorder: bekräftelserutan visas, ordern försvinner och senare ordrar samma år får ett nummer lägre (0009 blir 0008). Kundens gamla länk till ordersidan fungerar fortfarande.
- [ ] **Logga ut** fungerar. Att sedan gå tillbaka till `/admin/` kräver ny inloggning.

## Efter lansering

- [ ] Netlify → Logs → Functions visar inga fel efter de första beställningarna.
- [ ] Nästa dag: loggen för `dailyMaintenance` visar "Underhåll klart".
