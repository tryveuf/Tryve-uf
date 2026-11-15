# Granskning av eu.dfyne.com (2026-11-15)

DFYNE är ett brittiskt träningsklädesmärke med en stor Shopify-butik. Vi har
tittat på startsidan, kollektionen "Flares" och produktsidan för Impact Flares
för att se vad som kan vara användbart för Tryve. Målet är inte att kopiera
deras sajt, utan att plocka idéer som passar en liten UF-butik med en produkt
och Tryves egna designsystem (svartvitt, radie 0, Michroma-etiketter).

## Utseende

| Vad DFYNE gör | Kommentar för Tryve |
| --- | --- |
| Svart smal remsa överst med leveranslöfte ("Free express delivery") och små länkar (Kontakt, Spåra order) | Provades men togs bort på Tryves begäran. Förmånerna visas i stället på produktsidan. |
| Logotypen centrerad, meny till vänster, sök/konto/varukorg till höger | Tryve har redan samma upplägg. |
| Stor hero-bild över hela bredden med kampanjnamn i versaler och en knapp | Tryve har en hero med logotypen. Byt till en stor bild av tightsen när ni har kampanjfoton. |
| Etiketter i versaler med luftig spärrning ("STRONG IS FEMININE", "VIEW ALL") | Samma känsla som Tryves Michroma-etiketter. Används redan. |
| Produktfoton mot ljus bakgrund, hela plagget syns | Tryve visar nu hela bilden utan beskärning. |
| Märken på produktkort: "NEW", "Limited Edition", "Sold Out" | **Byggt:** märket "Nyhet" på kortet och produktsidan. |
| Färgnamnet under produktnamnet ("Midnight Black") | **Byggt:** "Svart" på kortet och som etikett ovanför rubriken. |
| Betyg med stjärnor och antal recensioner | Kräver riktiga recensioner. Vänta tills ni har kunder (aldrig påhittade). |

## Produktsidan

| Vad DFYNE gör | Kommentar för Tryve |
| --- | --- |
| Brödsmulor (Home / Womens / Pants / Impact Flares) | Finns redan. |
| Flera bilder i rutnät, två i bredd på dator | Galleriet finns. Lägg till fler vinklar (fram, bak, detalj på midjebandet). |
| Etikett "Wearing XS" på bilden | Bra för storleksval. Lägg till när ni vet vilken storlek modellen har. |
| Färgval med små bilder | Bara en färg nu. Bygg när det finns fler färger. |
| Storleksknappar XS–XL | Finns redan. |
| Benlängd (Short/Regular/Tall) med rekommenderad längd | Bara aktuellt om ni tar in flera längder. |
| "What's my size?" öppnar en storlekstabell | Finns som "Storleksguide" när måtten fylls i i `src/client/productInfo.ts`. |
| Passformsruta: "True to size. Mellan två storlekar? Välj mindre för fastare passform" | **Byggt:** ruta för passform. Texten ligger i `productInfo.ts` och ska kontrolleras mot plagget. |
| Stor svart "Add to cart" som följer med när man scrollar | **Byggt:** köpknapp längst ner på mobilen när den vanliga knappen scrollats bort. |
| Förmåner med ikoner (fri frakt över X, 60 dagars retur) | **Byggt:** ikoner för Swish, PostNord och ångerrätt. |
| Delbetalning (Klarna, Shop Pay) | Inte aktuellt, Tryve tar Swish. |
| Dragspel: Full details, Model size, Delivery & returns | **Byggt:** "Om produkten" och "Leverans & retur". "Modellen bär" läggs till när uppgiften finns. |
| "Complete the look" och "Recently viewed" | Kräver fler produkter. |

## Kollektionssidan

| Vad DFYNE gör | Kommentar för Tryve |
| --- | --- |
| Filter (i lager, färg, storlek) och sortering (pris, nyast) | Onödigt med en produkt. Bygg när sortimentet växer. |
| Antal produkter och val av rutnätsstorlek | Samma sak. |

## Övrigt

| Vad DFYNE gör | Kommentar för Tryve |
| --- | --- |
| "Athlete styles": bilder på ambassadörer med @namn och "Shop the fit" | Passar Tryves ambassadörsprogram. Lägg till på startsidan när ni har godkända ambassadörer och deras tillstånd att visa bilderna. |
| Nyhetsbrev med 10 % rabatt på första köpet | Kräver rabattkoder och ett e-postverktyg. Senare. |
| Spåra order i topplänkarna | Tryve har orderstatus via länken i bekräftelsemejlet. Kan länkas när det finns en sida för att söka på ordernummer. |
| Cookiebanner | Tryve använder bara localStorage för varukorg och språk, inga spårningscookies, så ingen banner behövs. |
| Val av land och valuta | Inte aktuellt, Tryve säljer i Sverige i kronor. |
