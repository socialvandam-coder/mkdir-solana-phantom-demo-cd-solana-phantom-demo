# GrowthSourced — website (Chrome-extensie, binnenkort)

Kopie van www.growthsourced.com (29 november 2026), omgezet van de dienst voor €249,99 per maand naar een Google Chrome-extensie
die klanten zelf gebruiken: **7 dagen gratis zonder betaalgegevens, daarna Pro voor €24,99 per maand inclusief btw**.

De extensie is nog niet klaar. De site meldt hem daarom als "binnenkort beschikbaar" en verzamelt interesse via WhatsApp en e-mail.
Er zit geen betaalsysteem in de website.

## Wat is er veranderd ten opzichte van de huidige site

- **Bovenaan:** een aankondigingsbalk "Nieuw: GrowthSourced komt als Google Chrome-extensie" en in de hero het label
  "Google Chrome-extensie · binnenkort beschikbaar". De paginatitel begint met "Chrome-extensie".
- **Prijs:** 7 dagen gratis zonder betaalgegevens; wie verder wil, stapt over op Pro voor €24,99 per maand incl. btw, maandelijks opzegbaar. De rekentool rekent met €24,99 en zonder opstartkosten.
- **Vervallen:** €249,99 per maand, €75 opstartkosten, de volgersgarantie (minimaal 200 per maand), het kennismakingsgesprek,
  de afsprakenplanner (Google Agenda-koppeling) en het inloggen via de VPS.
- **Knoppen** "Vrijblijvend kennismaken" zijn nu "Houd me op de hoogte"; ze gaan naar de kaart "Binnenkort beschikbaar" (`#start`),
  met een WhatsApp-knop en het e-mailadres.
- **Werkwijze, FAQ en "Dit zit erin"** gaan over de extensie (installeren, doelgroep instellen, volgen/liken/ontvolgen, targeting bijstellen).
  De FAQ heeft nieuwe vragen over de proefweek, wanneer de extensie komt en of het op je telefoon werkt.
- **Juridisch:** voorwaarden, privacy- en cookieverklaring zijn aangepast (abonnement, proefweek, herroepingsrecht, geen VPS of planner meer).
- Alles staat in het Nederlands én Engels (`assets/js/i18n.js`).

## Landingspagina (funnel)

`website/extensie.html` (www.growthsourced.com/extensie.html) is een losse pagina met één doel: mensen op de lijst zetten
voor de extensie, via WhatsApp of mail. Geen menu, alleen het GrowthSourced-logo (gaat naar de hoofdsite) en steeds dezelfde knop.
Opbouw: prijsvergelijking met een agency, herkenbare problemen, zo werkt het, wat je krijgt + prijs, voor wie, zonder risico,
vragen en een afsluitende oproep. Op telefoons staat de knop vast onderin. De pagina is alleen in het Nederlands.
Het WhatsApp-bericht van deze pagina ("Zet me op de lijst voor de Chrome-extensie") wijkt af van de hoofdsite, zodat je ziet
welke aanmeldingen via de funnel binnenkomen. Gebruik deze link voor advertenties en in je Instagram-bio.

## Bestanden

```
website/
  index.html               de pagina (Nederlandse tekst staat direct in de HTML)
  extensie.html            de landingspagina (funnel), alleen Nederlands, eigen stijlen bovenin het bestand
  assets/js/i18n.js        alle teksten in NL en EN — pas een tekst altijd hier én in index.html aan
  assets/js/main.js        menu, thema, rekentool, voorbeeldgrafiek, FAQ
  assets/css/style.css     opmaak (nieuw onderaan: aankondigingsbalk, extensie-label, kaart "Binnenkort beschikbaar")
  juridisch/               algemene voorwaarden, privacyverklaring, cookieverklaring
```

Lokaal bekijken: `cd website && python3 -m http.server 8000` en open http://localhost:8000. Publiceren gaat zoals nu:
de map `website/` uploaden naar Cloudflare.

## Als de extensie klaar is

1. **Knoppen:** verander de teksten met sleutel `t4`, `t9`, `t13`, `pr_cta` en `ann_link` ("Houd me op de hoogte") in bijvoorbeeld
   "Probeer 7 dagen gratis" en laat ze naar de Chrome Web Store wijzen.
2. **Kaart `#start`** in `index.html`: vervang "Binnenkort beschikbaar" door de installatiestappen en een knop naar de Chrome Web Store.
3. **Aankondiging en label** (`ann_txt`, `hx_pill`): "binnenkort" weghalen, en de FAQ-vraag `f_when_q` aanpassen of verwijderen.
4. **Privacyverklaring:** aanvullen met welke gegevens de extensie verwerkt. De Chrome Web Store vraagt hier ook om.
5. **Betalen** start je vanuit de extensie, niet vanaf de website.
