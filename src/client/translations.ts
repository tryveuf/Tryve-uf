/**
 * Engelska översättningar. Nyckeln är den svenska texten exakt som den står på
 * sajten (med mellanslag och radbrytningar ihopslagna till ett mellanslag).
 *
 * Lägger du till eller ändrar en svensk text: lägg in den engelska här också.
 * `pnpm test` (translations.test.ts) talar om vilka texter som saknas.
 *
 * Produktnamn och beskrivningar kommer från databasen och översätts inte här.
 */

export const EN: Readonly<Record<string, string>> = {
  // --- Sidhuvud, sidfot och sidtitlar ---
  'Hoppa till innehållet': 'Skip to content',
  Meny: 'Menu',
  'Stäng menyn': 'Close menu',
  Huvudmeny: 'Main menu',
  Sidfot: 'Footer',
  'Tryve – till startsidan': 'Tryve – to the home page',
  'Tryve – till toppen av sidan': 'Tryve – back to top',
  Produkter: 'Products',
  'Bli ambassadör': 'Become an ambassador',
  'Om oss': 'About us',
  'Om oss & kontakt': 'About us & contact',
  'Frågor & svar': 'FAQ',
  Köpvillkor: 'Terms of purchase',
  Integritetspolicy: 'Privacy policy',
  'Till kassan': 'To checkout',
  'Varukorg, tom': 'Cart, empty',
  'Varukorg, {count} varor': 'Cart, {count} items',
  '1 vara i varukorgen': '1 item in your cart',
  '{count} varor i varukorgen': '{count} items in your cart',
  'Betala enkelt med Swish. Leverans med PostNord.': 'Pay easily with Swish. Delivery by PostNord.',
  'Tryve – by women, for women': 'Tryve – by women, for women',
  'Produkter – Tryve': 'Products – Tryve',
  'Produkt – Tryve': 'Product – Tryve',
  'Kassa – Tryve': 'Checkout – Tryve',
  'Orderbekräftelse – Tryve': 'Order confirmation – Tryve',
  'Bli ambassadör – Tryve': 'Become an ambassador – Tryve',
  'Om oss – Tryve': 'About us – Tryve',
  'Frågor & svar – Tryve': 'FAQ – Tryve',
  'Köpvillkor – Tryve': 'Terms of purchase – Tryve',
  'Integritetspolicy – Tryve': 'Privacy policy – Tryve',
  'Sidan finns inte – Tryve': 'Page not found – Tryve',

  // --- Startsidan ---
  'Ny kollektion': 'New collection',
  'Handla nu': 'Shop now',
  'Se alla': 'See all',
  Ambassadör: 'Ambassador',
  'Bli en del av Tryve': 'Become part of Tryve',
  'Vill du representera Tryve i dina kanaler? Skicka en ansökan så hör vi av oss.':
    'Want to represent Tryve on your channels? Send an application and we will get back to you.',

  // --- Produkter och produktsidan ---
  storleksguiden: 'size guide',
  Produkt: 'Product',
  Brödsmulor: 'Breadcrumbs',
  'Hämtar produkten …': 'Loading product …',
  'Passar bra ihop med': 'Goes well with',
  'Slå på JavaScript för att se produkterna och beställa.':
    'Turn on JavaScript to see the products and order.',
  'Slå på JavaScript för att se produkten och beställa.':
    'Turn on JavaScript to see the product and order.',
  Storlek: 'Size',
  Variant: 'Variant',
  'Slut i lager': 'Out of stock',
  'slut i lager': 'out of stock',
  'En storlek': 'One size',
  'Storlek {size}': 'Size {size}',
  'Storlekar {first}–{last}': 'Sizes {first}–{last}',
  'Välj {label}': 'Choose {label}',
  'Välj {label} först.': 'Choose {label} first.',
  'Lägg till': 'Add',
  'Lägg {name} i varukorgen': 'Add {name} to cart',
  '{label} för {name}': '{label} for {name}',
  'Du har redan {max} st i varukorgen, det är max per vara.':
    'You already have {max} in your cart, which is the maximum per item.',
  'Tillagd: {name}, {size}.': 'Added: {name}, {size}.',
  'Tillagd: {name}.': 'Added: {name}.',
  'Tillagd: {count} × {name}, {size}.': 'Added: {count} × {name}, {size}.',
  'Tillagd: {count} × {name}.': 'Added: {count} × {name}.',
  'Inga produkter just nu – kom tillbaka snart!': 'No products right now – come back soon!',
  'Kunde inte hämta produkterna.': 'Could not load the products.',
  'Kunde inte hämta produkten.': 'Could not load the product.',
  Storleksguide: 'Size guide',
  Antal: 'Quantity',
  'Minska antal': 'Decrease quantity',
  'Öka antal': 'Increase quantity',
  'Lägg i varukorgen': 'Add to cart',
  'Slut i lager just nu. Kom tillbaka snart!': 'Out of stock right now. Come back soon!',
  'Betala enkelt med Swish': 'Pay easily with Swish',
  'Leverans med PostNord': 'Delivery by PostNord',
  '14 dagars ångerrätt': '14-day right of withdrawal',
  'Om produkten': 'About the product',
  'Flare tights i tre färger': 'Flare tights in three colors',
  'Svart, vinröd och mörkgrön. Välj storlek och längd, Short eller Regular.':
    'Black, burgundy and dark green. Choose your size and length, Short or Regular.',
  'Flare tights i {color}': 'Flare tights in {color}',
  Vinröd: 'Burgundy',
  Mörkgrön: 'Dark green',
  Färg: 'Color',
  Längd: 'Length',
  och: 'and',
  'Välj storlek först.': 'Choose a size first.',
  'Välj längd först.': 'Choose a length first.',
  '{variant} är slut just nu. Välj en annan storlek eller längd.':
    '{variant} is sold out right now. Choose another size or length.',
  'Två längder: Short och Regular': 'Two lengths: Short and Regular',
  'Plaggets mått i centimeter. Välj längd efter hur långa ben du har: Short är kortare än Regular.':
    'Garment measurements in centimeters. Choose the length for your legs: Short is shorter than Regular.',
  EU: 'EU',
  'Höft (cm)': 'Hip (cm)',
  'Längd (cm)': 'Length (cm)',
  'Midja (cm)': 'Waist (cm)',
  Sammanfattning: 'Summary',
  'Swish-betalningen öppnar snart. Vi mejlar dig när du kan betala, och din beställning är sparad så länge.':
    'Swish payment opens soon. We will email you when you can pay, and your order is saved until then.',
  Passform: 'Fit',
  Svart: 'Black',
  Nyhet: 'New',
  'Hög midja': 'High waist',
  'Utsvängda ben': 'Flared legs',
  'TRYVE i vitt på midjebandet': 'TRYVE in white on the waistband',
  'Mellan två storlekar? Välj den mindre för tajtare passform och den större för ledigare.':
    'Between two sizes? Choose the smaller one for a tighter fit and the larger one for a looser fit.',
  'Leverans & retur': 'Delivery & returns',
  'Leverans med PostNord inom 1–3 arbetsdagar. Frakt {fee} kr.':
    'Delivery by PostNord within 1–3 business days. Shipping {fee} SEK.',
  '14 dagars ångerrätt från att du fått paketet.':
    '14-day right of withdrawal from when you receive the package.',
  'Läs köpvillkoren': 'Read the terms of purchase',
  'Hittades inte': 'Not found',
  'Produkten hittades inte': 'Product not found',
  'Till alla produkter': 'To all products',
  'Länken kan vara gammal, eller så säljer vi inte produkten längre.':
    'The link may be old, or we no longer sell the product.',
  '{name}, bild {index} av {total}': '{name}, image {index} of {total}',
  'Föregående bild': 'Previous image',
  'Nästa bild': 'Next image',
  bildspel: 'slideshow',
  'Bilder på {name}': 'Images of {name}',
  'Visa bild {index} av {total}': 'Show image {index} of {total}',

  // --- Kassan ---
  Kassa: 'Checkout',
  '(valfritt)': '(optional)',
  'Hämtar varukorgen …': 'Loading your cart …',
  'Slå på JavaScript för att kunna beställa.': 'Turn on JavaScript to be able to order.',
  'Varukorgen är tom.': 'Your cart is empty.',
  'Till produkterna': 'To the products',
  '1. Din varukorg': '1. Your cart',
  '+ Lägg till fler produkter': '+ Add more products',
  '2. Dina uppgifter': '2. Your details',
  'Fullständigt namn': 'Full name',
  'E-postadress': 'Email address',
  'Hit skickar vi orderbekräftelsen.': 'We send the order confirmation here.',
  'Hjälper oss att hitta din betalning om något strular.':
    'Helps us find your payment if something goes wrong.',
  '3. Adress och leverans': '3. Address and delivery',
  Gatuadress: 'Street address',
  Postnummer: 'Postal code',
  Ort: 'City',
  'Leverans med PostNord inom 1–3 arbetsdagar. Frakt 49 kr.':
    'Delivery by PostNord within 1–3 business days. Shipping 49 SEK.',
  Webbplats: 'Website',
  köpvillkoren: 'the terms of purchase',
  integritetspolicyn: 'the privacy policy',
  'Skicka beställning': 'Place order',
  'Skickar beställningen …': 'Placing your order …',
  'Efter att du skickat beställningen betalar du med Swish på nästa sida.':
    'After placing your order you pay with Swish on the next page.',
  Varukorg: 'Cart',
  Namn: 'Name',
  'E-post': 'Email',
  Mobilnummer: 'Cell phone number',
  Kommentar: 'Comment',
  Godkännande: 'Consent',
  'Okänd produkt': 'Unknown product',
  'Ta bort': 'Remove',
  'Slut i lager – ta bort raden': 'Out of stock – remove the line',
  'Minska antal {name}': 'Decrease quantity of {name}',
  'Öka antal {name}': 'Increase quantity of {name}',
  'Antal {name}': 'Quantity of {name}',
  Varor: 'Items',
  Frakt: 'Shipping',
  Gratis: 'Free',
  '49 kr': '49 SEK',
  'Att betala': 'To pay',
  'Moms tillkommer inte – Tryve är inte momsregistrerat.':
    'No VAT is added – Tryve is not registered for VAT.',
  'Något i varukorgen är slut i lager. Ta bort det för att kunna beställa.':
    'Something in your cart is out of stock. Remove it to be able to order.',
  'Kontrollera de markerade fälten.': 'Please check the highlighted fields.',
  'Något gick fel. Försök igen.': 'Something went wrong. Please try again.',

  // --- Orderbekräftelsen ---
  'Hämtar din beställning …': 'Loading your order …',
  'Slå på JavaScript för att se din beställning och betala.':
    'Turn on JavaScript to see your order and pay.',
  Order: 'Order',
  Betala: 'Pay',
  'Betala {amount}': 'Pay {amount}',
  'Betala med': 'Pay with',
  Ordernummer: 'Order number',
  Beställd: 'Ordered',
  '{count} st': '{count} pcs',
  Adress: 'Address',
  Leverans: 'Delivery',
  Kollinummer: 'Tracking number',
  Belopp: 'Amount',
  Meddelande: 'Message',
  'Öppna Swish-appen på mobilen, tryck på': 'Open the Swish app on your phone, tap',
  Skanna: 'Scan',
  'och rikta kameran mot koden.': 'and point the camera at the code.',
  'QR-kod för Swish-betalning': 'QR code for Swish payment',
  'Uppgifterna är ifyllda i förväg. Vi bekräftar betalningen så snart vi sett den, oftast inom ett dygn, och mejlar dig.':
    'The details are filled in for you. We confirm the payment as soon as we have seen it, usually within a day, and email you.',
  'QR-koden kunde inte visas. Öppna den här sidan på mobilen och tryck på knappen igen.':
    'The QR code could not be shown. Open this page on your phone and tap the button again.',
  'Sidan uppdateras automatiskt när betalningen är klar.':
    'The page updates automatically when the payment is done.',
  'Swish öppnas … Kommer du tillbaka hit utan att ha betalat? Tryck på knappen igen.':
    'Opening Swish … Back here without having paid? Tap the button again.',
  'Visa QR-kod i stället': 'Show QR code instead',
  'Kunde inte starta Swish.': 'Could not start Swish.',
  'Har du redan betalat? Då behöver du inte göra något mer. Vi kontrollerar betalningen och mejlar dig när den är registrerad. Betala inte igen.':
    'Already paid? Then you do not need to do anything else. We check the payment and email you when it is registered. Do not pay again.',
  'Swish-appen öppnas med allt ifyllt.': 'The Swish app opens with everything filled in.',
  'En QR-kod visas som du skannar med Swish-appen.':
    'A QR code is shown that you scan with the Swish app.',
  'Följ din order': 'Track your order',
  'Steg {step} av {total}:': 'Step {step} of {total}:',
  'Beställning mottagen': 'Order received',
  'Väntar på din Swish-betalning.': 'Waiting for your Swish payment.',
  'Betalning bekräftad': 'Payment confirmed',
  'Vi packar din beställning.': 'We are packing your order.',
  'Skickad med PostNord': 'Shipped with PostNord',
  'Följ paketet med kollinumret.': 'Follow the package with the tracking number.',
  'Kollinummer (PostNord):': 'Tracking number (PostNord):',
  'Spåra paketet hos PostNord': 'Track the package at PostNord',
  'Sidan uppdateras automatiskt när statusen ändras. Du kan också öppna den igen via länken i ditt bekräftelsemejl.':
    'The page updates automatically when the status changes. You can also open it again from the link in your confirmation email.',
  'Slutför din beställning': 'Complete your order',
  'Beställningen är avbruten': 'The order has been canceled',
  'Tack för din beställning!': 'Thank you for your order!',
  'Vi har mejlat dig en länk till den här sidan, så att du kan betala senare om du vill.':
    'We have emailed you a link to this page, so you can pay later if you like.',
  'Spara mejlet från oss – länken i det leder hit om du vill se din beställning igen.':
    'Keep our email – the link in it leads here if you want to see your order again.',
  'Beställningen hittades inte': 'Order not found',
  'Något gick fel.': 'Something went wrong.',
  'Din order behandlas först när vi har bekräftat att betalningen har kommit in till oss. Vi stämmer av inkomna Swish-betalningar manuellt, oftast inom ett dygn, och den här sidan uppdateras automatiskt när betalningen är registrerad. Du får även en bekräftelse via e-post.':
    'Your order is processed once we have confirmed that your payment has reached us. We reconcile Swish payments manually, usually within a day, and this page updates automatically when the payment is registered. You will also get a confirmation by email.',
  'Tack! Vi har tagit emot din betalning. Nu packar vi din beställning och skickar den inom 1–3 arbetsdagar.':
    'Thank you! We have received your payment. We are now packing your order and will ship it within 1–3 business days.',
  'Din beställning är skickad med PostNord.': 'Your order has been shipped with PostNord.',
  'Din beställning är skickad med PostNord. Kollinumret för spårning dyker upp här så snart vi har registrerat det.':
    'Your order has been shipped with PostNord. The tracking number will appear here as soon as we have registered it.',
  'Din beställning är levererad. Tack för att du handlar hos Tryve!':
    'Your order has been delivered. Thank you for shopping with Tryve!',
  'Beställningen är avbruten. Kontakta oss om du har frågor.':
    'The order has been canceled. Contact us if you have any questions.',
  'Väntar på betalning': 'Awaiting payment',
  Betald: 'Paid',
  Packad: 'Packed',
  Skickad: 'Shipped',
  Levererad: 'Delivered',
  Avbruten: 'Canceled',

  // --- Bli ambassadör ---
  'Bli ambassadör och en del av vår familj': 'Become an ambassador and part of our family',
  'Fyll i formuläret så går vi igenom din ansökan och hör av oss via e-post. Alla fält utom meddelandet är obligatoriska.':
    'Fill in the form and we will review your application and get back to you by email. All fields except the message are required.',
  'Slå på JavaScript för att kunna skicka ansökan.':
    'Turn on JavaScript to be able to send your application.',
  'Tack för din ansökan!': 'Thank you for your application!',
  'Vi har skickat en bekräftelse till din e-post och hör av oss så snart vi har gått igenom den.':
    'We have sent a confirmation to your email and will get back to you as soon as we have reviewed it.',
  'Om dig': 'About you',
  Förnamn: 'First name',
  Efternamn: 'Last name',
  Stad: 'City',
  Instagram: 'Instagram',
  'Dina kanaler': 'Your channels',
  'Kontot måste vara offentligt, inte privat.': 'The account must be public, not private.',
  'Skicka ansökan': 'Send application',
  'Skickar ansökan …': 'Sending application …',
  dittnamn: 'yourname',
  'namn@exempel.se': 'name@example.com',

  // --- Felmeddelanden från valideringen ---
  'Okänd produkt.': 'Unknown product.',
  'Välj storlek.': 'Choose a size.',
  'Okänd storlek.': 'Unknown size.',
  'Ogiltigt antal.': 'Invalid quantity.',
  'Antal måste vara ett heltal.': 'The quantity must be a whole number.',
  'Minst 1 st.': 'At least 1.',
  'Högst 10 st av samma vara.': 'At most 10 of the same item.',
  'Varukorgen är tom. Lägg till minst en produkt.': 'Your cart is empty. Add at least one product.',
  'Högst 20 olika varor per beställning.': 'At most 20 different items per order.',
  'Fyll i ditt namn.': 'Please enter your name.',
  'Namnet får vara högst 100 tecken.': 'The name can be at most 100 characters.',
  'Skriv både för- och efternamn.': 'Please enter both first and last name.',
  'Fyll i din e-postadress.': 'Please enter your email address.',
  'E-postadressen är för lång.': 'The email address is too long.',
  'E-postadressen ser inte rätt ut. Kontrollera att den har formen namn@exempel.se.':
    'The email address does not look right. Check that it looks like name@example.com.',
  'Ange ett svenskt mobilnummer, t.ex. 070-123 45 67, eller lämna fältet tomt.':
    'Enter a Swedish cell phone number, e.g. 070-123 45 67, or leave the field empty.',
  'Fyll i gatuadress.': 'Please enter your street address.',
  'Adressen får vara högst 120 tecken.': 'The address can be at most 120 characters.',
  'Adressen ser för kort ut.': 'The address looks too short.',
  'Fyll i postnummer.': 'Please enter your postal code.',
  'Postnumret ska vara 5 siffror, t.ex. 123 45.': 'The postal code must be 5 digits, e.g. 123 45.',
  'Fyll i ort.': 'Please enter your city.',
  'Orten får vara högst 60 tecken.': 'The city can be at most 60 characters.',
  'Kommentaren får vara högst 500 tecken.': 'The comment can be at most 500 characters.',
  'Du måste godkänna köpvillkoren och integritetspolicyn för att kunna beställa.':
    'You must accept the terms of purchase and the privacy policy to be able to order.',
  'Fyll i ditt förnamn.': 'Please enter your first name.',
  'Fyll i ditt efternamn.': 'Please enter your last name.',
  'Fyll i din stad.': 'Please enter your city.',
  'Fyll i ditt Instagramkonto.': 'Please enter your Instagram account.',
  'Skriv användarnamnet, t.ex. @dittnamn (bokstäver, siffror, punkt och understreck).':
    'Enter the username, e.g. @yourname (letters, digits, dots and underscores).',
  'Högst {max} tecken.': 'At most {max} characters.',
  'Högst 60 tecken.': 'At most 60 characters.',
  'Högst 1000 tecken.': 'At most 1000 characters.',
  'Du måste godkänna att vi behandlar dina uppgifter enligt integritetspolicyn.':
    'You must agree that we process your data according to the privacy policy.',

  // --- Felmeddelanden från servern ---
  'Ingen kontakt med servern. Kontrollera din internetanslutning och försök igen.':
    'No connection to the server. Check your internet connection and try again.',
  'Något gick fel. Försök igen om en stund.': 'Something went wrong. Please try again in a moment.',
  'Något gick fel hos oss. Försök igen om en stund.':
    'Something went wrong on our side. Please try again in a moment.',
  'Oväntat svar från servern.': 'Unexpected response from the server.',
  'För många försök på kort tid. Vänta några minuter och försök igen.':
    'Too many attempts in a short time. Wait a few minutes and try again.',
  'Anropet kom inte från vår sajt.': 'The request did not come from our site.',
  'Metoden stöds inte.': 'Method not supported.',
  'Ogiltig förfrågan.': 'Invalid request.',
  'Förfrågan är för stor.': 'The request is too large.',
  'Beställningen kunde inte skickas.': 'The order could not be sent.',
  'Ansökan kunde inte skickas.': 'The application could not be sent.',
  'Vi har redan fått din ansökan. Vi hör av oss så snart vi kan!':
    'We have already received your application. We will get back to you as soon as we can!',
  'En produkt i varukorgen finns inte längre.': 'A product in your cart is no longer available.',
  'Ta bort produkten som inte längre finns och försök igen.':
    'Remove the product that is no longer available and try again.',
  'En vara': 'An item',
  'Ordern finns inte.': 'The order does not exist.',
  'Ordern kan inte återaktiveras eftersom varan är slut i lager.':
    'The order cannot be reactivated because the item is out of stock.',
  'Vi hittar inte beställningen.': 'We cannot find the order.',
  'Vi hittar inte beställningen. Kontrollera länken i ditt bekräftelsemejl.':
    'We cannot find the order. Check the link in your confirmation email.',
  'Den här beställningen är redan betald eller avbruten.':
    'This order has already been paid or canceled.',

  // --- 404 ---
  'Sidan finns inte': 'Page not found',
  'Länken kan vara felstavad eller gammal.': 'The link may be misspelled or old.',
};

/**
 * Hela stycken med länkar och fetstil, för element med data-i18n-html="nyckel".
 * Svenskan står i HTML-filen. Håll strukturen (rubriker, länkar) likadan här.
 */
export const EN_HTML: Readonly<Record<string, string>> = {
  'hem-rubrik': 'By women,<br />for women.',
  'produkter-intro':
    'Choose a product to order. Unsure about the size? See the <a href="/vanliga-fragor/#storleksguide">size guide</a>.',
  'kassa-valfritt':
    'You do not need to fill in fields marked <span class="optional">(optional)</span>. Everything else is required.',
  'kassa-mobil': 'Cell phone number for Swish <span class="optional">(optional)</span>',
  'kassa-kommentar': 'Other comments <span class="optional">(optional)</span>',
  'kassa-villkor':
    'I accept the <a href="/kopvillkor/" target="_blank" rel="noopener">terms of purchase</a> and that my data is processed according to the <a href="/integritetspolicy/" target="_blank" rel="noopener">privacy policy</a>.',
  'ambassador-meddelande':
    'Why do you want to become an ambassador? <span class="optional">(optional)</span>',
  'ambassador-samtycke':
    'I agree that my data is processed according to the <a href="/integritetspolicy/" target="_blank" rel="noopener">privacy policy</a>.',

  'om-oss': `
        <header class="page-header">
          <p class="eyebrow">About us</p>
          <h1>By women, for women.</h1>
        </header>
        <div class="prose">
          <p>Tryve is a young enterprise (UF company) founded this year. Our design follows our logo: straight lines, plenty of space and a clear focus. Order on your phone and pay easily with Swish.</p>

          <h2 id="kontakt">Contact</h2>
          <p>
            Email: <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a><br />
            Instagram: <a href="https://www.instagram.com/tryveuf/" target="_blank" rel="noopener">@tryveuf</a><br />
            TikTok: <a href="https://www.tiktok.com/@tryveuf" target="_blank" rel="noopener">@tryveuf</a><br />
            Company type: UF company within Junior Achievement Sweden (Ung Företagsamhet)<br />
            Address: Tryve UF, Onsala kyrkväg 3, Onsala, Sweden
          </p>
          <p class="muted">We normally reply within 24 hours on weekdays.</p>
        </div>`,

  'vanliga-fragor': `
        <header class="page-header">
          <h1>FAQ</h1>
        </header>

        <div class="faq">
          <h2>Delivery</h2>
          <details>
            <summary>When will I get my order?</summary>
            <div><p>We ship within 1–3 business days after the payment is registered.</p></div>
          </details>
          <details>
            <summary>How much is shipping?</summary>
            <div><p>All orders are shipped to your home with PostNord, and shipping costs 49 SEK.</p></div>
          </details>
          <details>
            <summary>How do I know my order went through?</summary>
            <div><p>You get a confirmation email straight away with your order number (e.g. TU-2026-0001). You get another email when we have registered your payment and one when your order has shipped. Can't find the email? Check your spam folder.</p></div>
          </details>

          <h2>Payment</h2>
          <details>
            <summary>How do I pay?</summary>
            <div><p>With Swish. After placing your order, tap <strong>Pay with Swish</strong>. On your phone the Swish app opens with everything filled in. On a computer a QR code is shown that you scan with the Swish app.</p></div>
          </details>
          <details>
            <summary>I have paid, but my order still says “Awaiting payment”.</summary>
            <div><p>We reconcile payments against Swish manually, usually within a day. You get an email when the payment is registered. You do not need to pay again.</p></div>
          </details>
          <details>
            <summary>Can I pay for someone else?</summary>
            <div><p>Yes! Fill in the name and address of the person who should receive the package.</p></div>
          </details>

          <h2 id="storleksguide">Sizes</h2>
          <details>
            <summary>Which size should I choose?</summary>
            <div><p>Flare tights come in sizes S, M and L and in two lengths, Short and Regular. Garment measurements in centimeters:</p><table><thead><tr><th>Size</th><th>EU</th><th>Hip</th><th>Length</th><th>Waist</th></tr></thead><tbody><tr><th>S</th><td>36</td><td>82</td><td>107</td><td>49</td></tr><tr><th>M</th><td>38</td><td>86</td><td>109</td><td>53</td></tr><tr><th>L</th><td>40</td><td>90</td><td>110</td><td>57</td></tr></tbody></table><p>Choose Short if you have shorter legs. If you are unsure, email <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a> and we will help you.</p></div>
          </details>

          <h2>Exchanges and returns</h2>
          <details>
            <summary>Can I exchange for another size?</summary>
            <div><p>Yes, as long as the garment is unused and the size is in stock. Email <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a> with your order number.</p></div>
          </details>
          <details>
            <summary>Can I cancel my purchase?</summary>
            <div><p>Yes. You have a 14-day right of withdrawal from the day you received the item. Read more in the <a href="/kopvillkor/">terms of purchase</a>.</p></div>
          </details>
          <details>
            <summary>The item is damaged or wrong – what do I do?</summary>
            <div><p>Contact us as soon as possible at <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a> with your order number and preferably a photo. We will arrange a new item or your money back.</p></div>
          </details>
        </div>`,

  kopvillkor: `
        <header class="page-header">
          <h1>Terms of purchase</h1>
          <p class="muted">Valid from 22 October 2026. This is a translation – the Swedish version applies.</p>
        </header>
        <div class="prose">

          <h2>1. Seller</h2>
          <p>Tryve UF, a young enterprise (UF company) within Junior Achievement Sweden (Ung Företagsamhet). Address: Onsala kyrkväg 3, Onsala, Sweden. Email: <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a>.</p>

          <h2>2. Ordering and agreement</h2>
          <p>You can order if you are at least 18 years old, or if you are younger and have your guardian's consent. The agreement is made when you have received our order confirmation by email. We reserve the right to decline or cancel an order in case of obvious errors, for example incorrect prices or suspected fraud. If you have paid, you will then get your money back.</p>

          <h2>3. Prices</h2>
          <p>All prices are in Swedish kronor (SEK). Tryve UF is not registered for VAT, so no VAT is added. All orders are shipped to your home with PostNord, and a shipping fee of 49 SEK is added and shown at checkout before you order. The price that applies is the one shown when you place your order.</p>

          <h2>4. Payment</h2>
          <p>Payment is made with Swish when you order. Items are not reserved until the payment is registered, so if an item runs out before then, we will contact you. The order is delivered only once the payment is registered. If the order is not paid within 7 days, it is canceled automatically.</p>

          <h2>5. Delivery</h2>
          <p>We ship the order within 1–3 business days after the payment is registered. If the delivery is delayed, we will let you know. If the delivery is more than 30 days late, you have the right to cancel the purchase and get your money back.</p>

          <h2>6. Right of withdrawal (14 days)</h2>
          <p>Under the Swedish Distance Contracts Act you have the right to withdraw from the purchase within 14 days from the day you received the item. Let us know at <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a> with your order number. You can also use the Swedish Consumer Agency's <a href="https://www.konsumentverket.se/" rel="noopener">standard withdrawal form</a>.</p>
          <ul>
            <li>Send the item back no later than 14 days after notifying us. You pay for the return shipping.</li>
            <li>We refund the full amount, including the original shipping, no later than 14 days after receiving your notice. We may wait with the refund until we have received the item back.</li>
            <li>You may examine the item as you would in a store. If the item has been used more than that, we may deduct the loss in value.</li>
          </ul>
          <p><strong>Exception:</strong> The right of withdrawal does not apply to items made to your specifications or clearly personalized, for example garments with your name printed or embroidered. It is clearly stated on the product if the exception applies.</p>

          <h2>7. Complaints</h2>
          <p>If the item is faulty you have the right to make a complaint under the Swedish Consumer Sales Act, for up to three years after receiving the item. Contact us within a reasonable time after discovering the fault. Contacting us within two months always counts as a reasonable time. We pay for the return of an approved complaint and offer repair, a new item, a price reduction or your money back.</p>

          <h2>8. Personal data</h2>
          <p>We process your personal data according to our <a href="/integritetspolicy/">privacy policy</a>.</p>

          <h2>9. Disputes</h2>
          <p>Contact us first and we will find a solution. If we cannot agree, you can turn to the National Board for Consumer Disputes (ARN), <a href="https://www.arn.se/" rel="noopener">arn.se</a>. We follow ARN's recommendations.</p>
        </div>`,

  integritetspolicy: `
        <header class="page-header">
          <h1>Privacy policy</h1>
          <p class="muted">Last updated 22 October 2026. This is a translation – the Swedish version applies.</p>
        </header>
        <div class="prose">
          <p>We only collect the data needed to deliver your order. Here we explain what data that is, why we need it, how long we keep it and what rights you have under the General Data Protection Regulation (GDPR).</p>

          <h2>Data controller</h2>
          <p>Tryve UF, a young enterprise (UF company) within Junior Achievement Sweden (Ung Företagsamhet), Onsala kyrkväg 3, Onsala, Sweden. Contact: <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a>.</p>

          <h2>What data we collect and why</h2>
          <div class="table-wrap">
            <table>
            <thead><tr><th scope="col">Data</th><th scope="col">Why</th><th scope="col">Legal basis</th></tr></thead>
            <tbody>
              <tr><td>Name and delivery address</td><td>To ship your order</td><td>Contract</td></tr>
              <tr><td>Email address</td><td>Order confirmation and updates about payment and delivery</td><td>Contract</td></tr>
              <tr><td>Cell phone number (optional)</td><td>To match your Swish payment with your order</td><td>Contract</td></tr>
              <tr><td>Comment (optional)</td><td>Anything you want to tell us about the order</td><td>Contract</td></tr>
              <tr><td>Ambassador application: name, email, city, Instagram account and message</td><td>To review your application and reply to you</td><td>Consent</td></tr>
              <tr><td>Order number, product, amount and date</td><td>Bookkeeping</td><td>Legal obligation (Swedish Bookkeeping Act)</td></tr>
              <tr><td>Scrambled (hashed) IP address</td><td>Protection against spam and intrusion attempts</td><td>Legitimate interest</td></tr>
            </tbody>
          </table>
          </div>
          <p>We do not use your data for marketing and never sell it on.</p>

          <h2>How long we keep the data</h2>
          <ul>
            <li>Name, address, email, cell phone number and comment are deleted automatically <strong>6 months</strong> after the order has been shipped or canceled.</li>
            <li>Order number, date, product and amount are kept for <strong>7 years</strong>, as required by the Swedish Bookkeeping Act.</li>
            <li>Ambassador applications are deleted automatically <strong>6 months</strong> after they were sent.</li>
            <li>Scrambled IP addresses are deleted after <strong>one day</strong>.</li>
          </ul>

          <h2>Who handles the data for us</h2>
          <p>We use these services (data processors), which may only handle the data according to our instructions:</p>
          <ul>
            <li><strong>Netlify</strong> – hosts the website. May process data in the USA under the EU–US Data Privacy Framework and the EU standard contractual clauses.</li>
            <li><strong>Supabase</strong> – database where orders are stored, on servers in the EU (Stockholm).</li>
            <li><strong>Resend</strong> – sends email. May process data in the USA under the Data Privacy Framework and standard contractual clauses.</li>
            <li><strong>Swish / your bank</strong> – handles the payment. The bank is itself responsible for its processing.</li>
            <li><strong>The carrier</strong> (e.g. PostNord) – receives your name and delivery address to deliver the package.</li>
          </ul>

          <h2>Cookies and storage in the browser</h2>
          <p>We use no tracking or marketing cookies and no analytics service. Your cart and your language choice are stored in your own browser (localStorage), so they remain when you change pages. If you arrive via a QR code, we temporarily store in the browser (sessionStorage) which QR code you used, so we know which sales channel works. That data is deleted when you close the tab. The admin panel uses a necessary login cookie.</p>

          <h2>Your rights</h2>
          <p>You have the right to know what data we have about you, to have errors corrected, to have data deleted (unless the law requires us to keep it), to restrict the processing, to object to processing based on legitimate interest and to get your data in a machine-readable format. Email <a href="mailto:tryve.uf@gmail.com">tryve.uf@gmail.com</a> and we will reply within one month.</p>
          <p>If you are unhappy with how we handle your data, you can complain to the Swedish Authority for Privacy Protection (IMY), <a href="https://www.imy.se/" rel="noopener">imy.se</a>.</p>
        </div>`,
};
