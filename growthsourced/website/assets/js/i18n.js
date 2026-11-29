/* GrowthSourced — two languages (Dutch default, English via the language button).
 *
 * How it works
 * - Every translatable text in index.html sits in <span data-i18n="key">…</span>. The Dutch text is
 *   also written directly in index.html: that is what visitors see when the page opens.
 * - TXT  : key -> [Dutch, English]
 * - ATTR : key -> [attribute, Dutch, English]   (aria-label, href, placeholder via data-i18n-attr)
 * - UI   : strings/formatting used by JavaScript (currency, dates, toasts, WhatsApp message, <title>)
 * - SL.set(lang) swaps all texts and then calls every SL.on(fn) listener so JS-built parts re-render.
 *
 * Changing a text: update index.html AND this file (both languages), then run  node tools/check-i18n.mjs
 */
window.SL = (function(){
  var TXT = {
    // ── Header (navigatie) ──
    t0: ["Werkwijze", "How it works"],
    t1: ["Resultaten", "Results"],
    t2: ["Prijs", "Pricing"],
    t3: ["Veelgestelde vragen", "FAQ"],
    t4: ["Houd me op de hoogte", "Keep me posted"],

    // ── Aankondiging bovenaan + extensie-label in de hero ──
    ann_new: ["Nieuw", "New"],
    ann_txt: ["GrowthSourced komt als Google Chrome-extensie: 7 dagen gratis, zonder betaalgegevens.", "GrowthSourced is coming as a Google Chrome extension: 7 days free, no payment details."],
    ann_link: ["Houd me op de hoogte", "Keep me posted"],
    hx_pill: ["Google Chrome-extensie · binnenkort beschikbaar", "Google Chrome extension · coming soon"],

    // ── Mobiel menu ──
    t5: ["Werkwijze", "How it works"],
    t6: ["Resultaten", "Results"],
    t7: ["Prijs", "Pricing"],
    t8: ["Veelgestelde vragen", "FAQ"],
    t9: ["Houd me op de hoogte", "Keep me posted"],

    // ── Hero + live volgerskaart ──
    t10: ["4,8 — 200+ tevreden opdrachtgevers", "4.8 — 200+ satisfied clients"],
    t11: ["Van nieuwe volger tot nieuwe klant", "From new follower to new customer"],
    t12a: ["Je Instagram groeit organisch.", "Your Instagram grows organically."],
    t12: ["Met de GrowthSourced-extensie voor Google Chrome laat je je Instagram zelf groeien. Echte mensen uit je doelgroep kiezen ervoor om je te volgen, en ze passen bij jouw merk.", "With the GrowthSourced extension for Google Chrome you grow your Instagram yourself. Real people from your target audience choose to follow you, and they fit your brand."],
    t13: ["Houd me op de hoogte", "Keep me posted"],
    t14: ["Liever appen? Kan ook", "Prefer to message? Sure"],
    t15: ["Daarna kies je zelf of je overstapt op Pro voor €24,99 per maand incl. btw. Uitsluitend echte profielen, geen nepvolgers en geen advertenties.", "Afterwards you decide whether to upgrade to Pro for €24.99 a month incl. VAT. Only real profiles, no fake followers and no ads."],
    t15g: ["Binnen 1 minuut live. 7 dagen gratis, zonder betaalgegevens.", "Live within 1 minute. 7 days free, no payment details."],
    t16: ["Jouw profiel", "Your profile"],
    t17: ["Zakelijk account · Nederland", "Business account · Netherlands"],
    t18: ["volgers", "followers"],
    t19: ["+0 deze maand", "+0 this month"],
    lc_list: ["Nieuwe volgers", "New followers"],

    // ── Hero-kaartjes ──
    hv_aud: ["Jouw doelgroep", "Your audience"],
    hv_aud1: ["Fitness", "Fitness"],
    hv_aud2: ["Food", "Food"],
    hv_aud3: ["Utrecht", "Utrecht"],
    hv_org: ["Organische groei", "Organic growth"],
    hv_real: ["Echte mensen, geen bots", "Real people, no bots"],

    // ── Niches (strook onder de hero; het #-teken zet de CSS ervoor) ──
    nc0: ["Groei binnen jouw niche", "Growth within your niche"],
    nc1: ["horeca", "hospitality"],
    nc2: ["beauty", "beauty"],
    nc3: ["fitness", "fitness"],
    nc4: ["mode", "fashion"],
    nc5: ["interieur", "interiors"],
    nc6: ["food", "food"],
    nc7: ["reizen", "travel"],
    nc8: ["coaching", "coaching"],
    nc9: ["webshops", "onlinestores"],
    nc10: ["creators", "creators"],
    nc11: ["wellness", "wellness"],
    nc12: ["lokaal", "local"],

    // ── Dit zien we vaak voorbijkomen ──
    t21: ["Dit zien we vaak voorbijkomen", "Here's what we hear a lot"],
    t22: ["Bijna elke ondernemer of maker die wij spreken herkent minstens één van deze punten.", "Almost every business owner or creator we speak to recognises at least one of these."],
    t22a: ["Je bedrijf is sterker dan je volgersaantal doet vermoeden.", "Your business is stronger than your follower count suggests."],
    t22b: ["Toch is dat getal vaak het eerste wat nieuwe klanten zien, en daar baseren ze hun oordeel op.", "Yet that number is often the first thing new customers see, and they judge you by it."],
    t23: ["Je post regelmatig, maar het volgersaantal beweegt nauwelijks.", "You post regularly, but your follower count barely moves."],
    t24: ["Sterke content verdient een groter publiek — zonder de juiste doelgroep blijft dat bereik uit.", "Strong content deserves a bigger audience — without the right targeting, that reach never comes."],
    t25: ["Volgers kopen is zinloos én riskant.", "Buying followers is pointless and risky."],
    t26: ["Nepaccounts leveren nooit klanten op, en Instagram grijpt in zodra groei er verdacht uitziet.", "Fake accounts never turn into customers, and Instagram takes action the moment growth looks suspicious."],
    pr_ag_h: ["Een agency inhuren is duur.", "Hiring a growth agency is expensive."],
    pr_ag_p: ["Voor gerichte groei met echte volgers, precies dit concept, betalen bedrijven bij een agency al snel €200 tot €500+ per maand, exclusief btw. Voor veel ondernemers en makers is dat te veel.", "For targeted growth with real followers, exactly this concept, businesses easily pay an agency €200 to €500+ a month, excluding VAT. For many entrepreneurs and creators, that's too much."],
    t27: ["De meeste automatiseringstools zijn een gok met je account.", "Most automation tools are a gamble with your account."],
    t28: ["Scraping en bot-achtige tools schenden de voorwaarden van Instagram, met accountbeperkingen als mogelijk gevolg.", "Scraping and bot-like tools violate Instagram's terms, which can lead to account restrictions."],
    t29: ["Elke dag actief zijn op Instagram kost meer tijd dan de meeste mensen hebben.", "Being active on Instagram every day takes more time than most people have."],
    t30: ["Blijvende zichtbaarheid vraagt een discipline die in de praktijk maar weinigen volhouden.", "Staying visible requires a discipline that, in practice, few people keep up."],
    vn_h: ["Het verschil tussen kopen en organisch groeien", "The difference between buying and growing organically"],
    vn_p: ["Gekochte volgers zijn nepaccounts die nooit iets met je account doen. Via GrowthSourced groei je organisch, met echte mensen die bij je bedrijf passen.", "Bought followers are fake accounts that never engage with you. With GrowthSourced, you grow organically, with real people who fit your business."],
    vn_fake_count: ["Nepaccounts", "Fake accounts"],
    vn_real_count: ["Echte volgers", "Real followers"],
    vn_done: ["Alleen echte mensen uit je niche", "Only real people from your niche"],

    // ── Calculator — Instagram-advertenties vs. GrowthSourced ──
    t31: ["Bereken wat adverteren voor volgers zou kosten", "Calculate what advertising for followers would cost"],
    t32: ["Gebaseerd op wat advertenties kosten voor volgers die echt geïnteresseerd zijn.", "Based on what ads cost for followers who are genuinely interested."],
    t33: ["Zo ziet onze targeting eruit", "This is what our targeting looks like"],
    t34: ["Past bij je doelgroep", "Fits your audience"],
    t35: ["Gefilterd", "Filtered out"],
    t36: ["Het verschil zit in de targeting:", "The difference is in the targeting:"],
    t37: ["jij kiest accounts waar jouw ideale klanten al zijn, zoals een bekend merk, een concurrent of een populaire creator in je branche. De extensie volgt hun volgers: mensen die al hebben laten zien dat ze interesse hebben in wat jij doet. Zij ontdekken jouw profiel, en wie bij je past, volgt terug.", "you choose accounts where your ideal customers already are, like a well-known brand, a competitor or a popular creator in your industry. The extension follows their followers: people who have already shown interest in what you do. They discover your profile, and the ones who fit you follow back."],
    t38: ["Jij kiest: accounts in jouw branche", "You choose: accounts in your industry"],
    t39: ["De extensie volgt: hun volgers", "The extension follows: their followers"],
    t40: ["Resultaat: wie bij je past, volgt terug", "Result: the ones who fit you follow back"],
    t41: ["Gewenste nieuwe volgers per maand", "Desired new followers per month"],
    t42: ["Geschatte advertentiekosten per volger", "Estimated ad cost per follower"],
    t43: ["Voor een echt geïnteresseerde volger ben je via betaalde Instagram-advertenties al snel €8–€10 kwijt. GrowthSourced Pro kost €24,99 per maand inclusief btw, zonder opstartkosten. De eerste 7 dagen probeer je gratis, zonder betaalgegevens.", "With paid Instagram ads, a genuinely interested follower easily costs €8–€10. GrowthSourced Pro costs €24.99 per month including VAT, with no setup fee. You try the first 7 days for free, without payment details."],
    t44: ["Kosten om dit aantal volgers te krijgen", "Cost to get this many followers"],
    t44a: ["Via Instagram-advertenties", "Via Instagram ads"],
    t45: ["€ 1.600 / maand", "€ 1,600 / month"],
    t46: ["€ 24,99 / maand", "€ 24.99 / month"],
    t47: ["Besparing per maand", "Savings per month"],
    t48: ["€ 1.575,01", "€ 1,575.01"],
    t49: ["Besparing per jaar", "Savings per year"],
    t50: ["€ 18.900,12", "€ 18,900.12"],

    // ── #werkwijze — Zo pakken we het aan ──
    t51: ["Binnen 1 minuut live", "Live within 1 minute"],
    t52: ["Je installeert de extensie, opent je Instagram in Google Chrome en kiest vergelijkbare accounts. Dat is alles: binnen 1 minuut ben je live. Daarna loopt de groei via je eigen browser en richt jij je op je content en op het contact met je nieuwe volgers.", "You install the extension, open your Instagram in Google Chrome and choose similar accounts. That's it: you're live within 1 minute. After that the growth runs through your own browser while you focus on your content and on connecting with your new followers."],
    t53: ["Installeer de extensie", "Install the extension"],
    t54: ["Voeg GrowthSourced toe aan Google Chrome en start je gratis proefweek. Je hoeft geen betaalgegevens in te vullen.", "Add GrowthSourced to Google Chrome and start your free trial week. No payment details needed."],
    ig_h: ["Open je Instagram in Google Chrome", "Open your Instagram in Google Chrome"],
    ig_p: ["Ga in Chrome naar instagram.com en log in zoals je gewend bent. De extensie werkt daar, in je eigen browser: je wachtwoord deel je met niemand, ook niet met ons.", "Go to instagram.com in Chrome and log in as usual. The extension works there, in your own browser: you share your password with no one, not even us."],
    t55: ["Kies vergelijkbare accounts", "Choose similar accounts"],
    t56: ["Je geeft vergelijkbare accounts op, bijvoorbeeld bedrijven of creators in jouw branche, en kiest of je hun volgers of de accounts die zij volgen wilt bereiken. De extensie zoekt daarin de profielen die bij je passen. Bijstellen kan altijd.", "You enter similar accounts, for example businesses or creators in your industry, and choose whether to reach their followers or the accounts they follow. The extension finds the profiles that fit you there. You can adjust it any time."],
    t59: ["Volgen, liken en ontvolgen", "Following, liking and unfollowing"],
    t60: ["De extensie volgt en liket profielen uit je doelgroep en ontvolgt wie niet terugvolgt. Verspreid over de week komen er zo echte, relevante volgers bij.", "The extension follows and likes profiles from your audience and unfollows those who don't follow back. Spread over the week, real and relevant followers come in."],
    t60c: ["Meer volgers stralen betrouwbaarheid uit", "A bigger following builds trust"],
    t63: ["Jij legt het contact", "You reach out"],
    t64: ["Je nieuwe volgers passen bij je bedrijf, dus je benadert precies de juiste mensen.", "Your new followers fit your business, so you're reaching exactly the right people."],
    t64c: ["Meer kans op nieuwe klanten", "A better chance of winning new customers"],
    t64a: ["Groei in beeld", "Growth at a glance"],
    t64b: ["Je ziet per maand hoeveel volgers erbij kwamen, zodat je precies weet wat het je oplevert.", "You see how many followers you gained each month, so you know exactly what it brings you."],

    // ── #doelgroep — Geschikt voor ──
    t65: ["Geschikt voor", "Who it's for"],
    aud1_h: ["Lokale bedrijven", "Local businesses"],
    aud1_p: ["Kapper, restaurant of sportschool: groei bij mensen in je eigen stad of regio.", "Hairdresser, restaurant or gym: grow among people in your own town or region."],
    aud2_h: ["Webshops & merken", "Online stores & brands"],
    aud2_p: ["Bereik mensen die al interesse hebben in jouw producten, zonder advertentiebudget.", "Reach people who are already interested in your products, without an ad budget."],
    aud3_h: ["Creators & influencers", "Creators & influencers"],
    aud3_p: ["Een groter, relevant publiek maakt je interessanter voor samenwerkingen met merken.", "A bigger, relevant audience makes you more attractive for brand collaborations."],
    aud4_h: ["Coaches & personal brands", "Coaches & personal brands"],
    aud4_p: ["Meer bekendheid voor jou als gezicht van je merk, bij mensen die bij je aanbod passen.", "More recognition for you as the face of your brand, among people who fit your offer."],
    aud5_h: ["Persoonlijke accounts", "Personal accounts"],
    aud5_p: ["Wil je zelf meer volgers en meer interactie op je posts? Ook dan groei je met mensen die bij je passen.", "Want more followers and more engagement on your posts? You grow with people who fit you, too."],

    // ── #resultaten — Zo ziet een maand groei eruit ──
    t72: ["Zo kan je groei eruitzien", "What your growth can look like"],
    t73: ["Een voorbeeld van een zakelijk account over vier weken, met concrete cijfers in plaats van vage inschattingen.", "An example of a business account over four weeks, with concrete figures instead of vague estimates."],
    rp_title: ["Jouw groei", "Your growth"],
    rp_sub: ["Voorbeeld · zakelijk account", "Example · business account"],
    rp_period: ["Afgelopen 4 weken", "Last 4 weeks"],
    t74: ["Nieuwe volgers", "New followers"],
    t78: ["Een voorbeeld. Hoe snel je groeit, hangt af van je niche, je content en je doelgroep.", "An example. How fast you grow depends on your niche, your content and your audience."],
    rp_reach: ["Bereik & interactie", "Reach & engagement"],
    rp_reach1: ["Accounts bereikt", "Accounts reached"],
    rp_reach2: ["Interacties", "Interactions"],
    rp_reach2s: ["Meer likes, reacties, opslagen en shares dan vorige maand", "More likes, comments, saves and shares than last month"],
    rp_chart: ["Nieuwe volgers per dag", "New followers per day"],

    // ── Dit zit erin ──
    t82: ["Dit zit erin", "What's included"],
    t83: ["De GrowthSourced-extensie voor Google Chrome, met alle functies en updates.", "The GrowthSourced extension for Google Chrome, with every feature and update."],
    t84: ["Organische volgers die passen bij je merk, je aanbod en je locatie.", "Organic followers who fit your brand, your offer and your location."],
    t85: ["Werkt in je eigen browser: je Instagram-wachtwoord deel je met niemand, ook niet met ons.", "Works in your own browser: you share your Instagram password with no one, not even us."],
    t87: ["Hulp via WhatsApp of e-mail als je ergens niet uitkomt.", "Help on WhatsApp or by email when you get stuck."],

    // ── Meer dan alleen een getal ──
    t91: ["Meer dan alleen een getal", "More than just a number"],
    t92: ["Het aantal volgers is geen doel op zich — meer relevante volgers vertaalt zich direct naar meer naamsbekendheid, en dat werkt breder door dan alleen verkoop.", "Follower count isn't a goal in itself — more relevant followers translates directly into more name recognition, and that reaches further than sales alone."],
    t93: ["Potentiële klanten onder je volgers", "Potential customers among your followers"],
    t94: ["Je nieuwe volgers passen bij wat je aanbiedt. Stuur je ze een bericht, dan komt dat bij de juiste mensen terecht.", "Your new followers fit what you offer. When you send them a message, it reaches the right people."],
    t95: ["Herkenbaarheid als persoon", "Recognition as a person"],
    t96: ["Een groter, relevant publiek zorgt dat mensen je al herkennen, nog voordat ze je echt leren kennen.", "A larger, relevant audience means people already recognise you, even before they really get to know you."],
    t97: ["Geloofwaardigheid als bedrijf", "Credibility as a company"],
    t98: ["Voor bedrijfsaccounts wekt een groeiend publiek vertrouwen bij nieuwe klanten en partners — je merk oogt gevestigder.", "For business accounts, a growing audience builds trust with new customers and partners — your brand looks more established."],

    // ── #tarieven — Hoe onze aanpak eruitziet ──
    t99: ["Eén vaste prijs", "One fixed price"],
    t100: ["Eerst 7 dagen gratis proberen, zonder betaalgegevens. Bevalt het, dan stap je over op Pro: alle functies voor één vast bedrag, zonder opstartkosten.", "Try it free for 7 days first, without payment details. If you like it, you upgrade to Pro: every feature for one fixed price, with no setup fee."],
    pf_label: ["GrowthSourced Pro", "GrowthSourced Pro"],
    pf_amount: ["€24", "€24"],
    pf_cents: [",99", ".99"],
    pf_unit: ["per maand, incl. btw", "per month, incl. VAT"],
    pf_sub: ["Eerst 7 dagen gratis, zonder betaalgegevens. Je betaalt pas als je zelf overstapt op Pro.", "First 7 days free, without payment details. You only pay once you choose to upgrade to Pro."],
    pf_cmp: ["Voor hetzelfde concept betalen bedrijven bij een agency normaal €200 tot €500+ per maand, exclusief btw. Dat is zo'n tien keer zoveel.", "For the same concept, businesses normally pay an agency €200 to €500+ a month, excluding VAT. That's about ten times as much."],
    pf_g_h: ["7 dagen gratis proberen", "Try it free for 7 days"],
    pf_g_p: ["Een week lang alle functies, zonder betaalgegevens. Na 7 dagen kies je zelf of je overstapt op Pro.", "Every feature for a week, without payment details. After 7 days you decide whether to upgrade to Pro."],
    t101: ["Alle functies", "Every feature"],
    t102: ["Geen losse pakketten of extra's: iedereen krijgt de volledige extensie.", "No separate packages or add-ons: everyone gets the full extension."],
    t103: ["Maandelijks opzegbaar", "Cancel any month"],
    t104: ["Je zit nergens aan vast: Pro loopt per maand en je kunt elke maand opzeggen.", "No lock-in: Pro runs per month and you can cancel any month."],
    t107: ["De extensie is binnenkort beschikbaar in de Chrome Web Store. Laat het ons weten, dan hoor je het als eerste.", "The extension will soon be available in the Chrome Web Store. Let us know and you'll be the first to hear."],

    // ── Veiligheid staat voorop ──
    t112: ["Veiligheid staat voorop", "Security comes first"],
    t113: ["De sleutels blijven bij jou", "The keys stay with you"],
    t114: ["De extensie werkt in je eigen browser, op je eigen Instagram. Je deelt je wachtwoord met niemand, ook niet met ons.", "The extension works in your own browser, on your own Instagram. You share your password with no one, not even us."],
    t115: ["Geen bots, geen gekochte volgers", "No bots, no bought followers"],
    t116: ["Uitsluitend echte profielen binnen jouw doelgroep, zonder kunstmatige interacties.", "Only real profiles within your target audience, with no artificial interactions."],

    // ── #faq — Veelgestelde vragen ──
    f0: ["Veelgestelde vragen", "Frequently asked questions"],
    f1: ["Over de aanpak", "About the approach"],
    f1b: ["Over je doelgroep", "About your audience"],
    f_org_q: ["Zijn het echte, organische volgers?", "Are these real, organic followers?"],
    f_org_a: ["Ja. Het zijn echte mensen uit je doelgroep die er zelf voor kiezen om je te volgen. Ze zijn niet gekocht en niet binnengehaald met advertenties.", "Yes. They're real people from your target audience who choose to follow you themselves. They aren't bought, and they don't come from ads."],
    f_gar_q: ["Hoeveel nieuwe volgers krijg ik per maand?", "How many new followers will I get each month?"],
    f_gar_a: ["200 tot 500+, maar dat hangt af van je niche, je content en je doelgroep. In je gratis proefweek zie je zelf wat de extensie voor jouw account doet.", "200 to 500+, but that depends on your niche, your content and your audience. Your free trial week shows you what the extension does for your account."],
    f_ads_q: ["Moet ik adverteren op Instagram?", "Do I need to advertise on Instagram?"],
    f_ads_a: ["Nee. Je hoeft geen advertentiebudget vrij te maken. De groei komt uit gerichte targeting van relevante profielen, niet uit betaalde campagnes.", "No. You don't need an ad budget. The growth comes from targeted outreach to relevant profiles, not from paid campaigns."],
    f2: ["Voor welk soort account werkt dit?", "Which kinds of accounts is this for?"],
    f3: ["Voor zakelijke, creator- én persoonlijke accounts: lokale bedrijven, webshops en merken, creators en influencers, coaches en personal brands, en iedereen die zelf meer volgers en interactie wil. In je gratis proefweek zie je zelf wat het voor jouw account oplevert.", "For business, creator and personal accounts: local businesses, webshops and brands, creators and influencers, coaches and personal brands, and anyone who wants more followers and engagement. Your free trial week shows you what it does for your account."],
    f4: ["Hoe stel ik mijn doelgroep in?", "How do I set up my audience?"],
    f5: ["In de extensie geef je vergelijkbare accounts op, bijvoorbeeld bedrijven of creators in jouw branche. Per account kies je of je hun volgers of de accounts die zij volgen wilt bereiken.", "In the extension you enter similar accounts, for example businesses or creators in your industry. For each account you choose whether to reach their followers or the accounts they follow."],
    f6: ["Kan ik mijn doelgroep later nog aanpassen?", "Can I change my audience later on?"],
    f7: ["Ja, altijd. Verschuift je focus, bijvoorbeeld door een nieuw product of een andere regio, dan pas je je doelgroep in de extensie aan.", "Yes, any time. If your focus shifts, for example with a new product or a different region, you change your audience in the extension."],
    f8: ["Over je account", "About your account"],
    f9: ["Wat moet ik zelf nog doen?", "What do I still need to do myself?"],
    f10: ["Twee dingen: blijven posten zoals je gewend bent, en zelf contact zoeken met nieuwe volgers die interessant voor je zijn. De extensie zorgt dat de juiste mensen je gaan volgen; het gesprek met hen voer je zelf.", "Two things: keep posting as usual, and reach out yourself to new followers who are interesting to you. The extension makes sure the right people start following you; you have the conversations yourself."],
    f11: ["Hoe zit het met mijn inloggegevens?", "What about my login details?"],
    f12: ["Die deel je met niemand, ook niet met ons. De extensie werkt in je eigen Chrome-browser, terwijl je zelf bent ingelogd op Instagram.", "You share them with no one, not even us. The extension works in your own Chrome browser while you are logged in to Instagram yourself."],
    f13: ["Wat gebeurt er als ik stop?", "What happens if I stop?"],
    f14: ["Pro loopt per maand en verlengt automatisch. Je kunt elke maand opzeggen; Pro stopt dan aan het eind van de lopende maand. De volgers die je in die tijd hebt opgebouwd, blijven gewoon van jou.", "Pro runs per month and renews automatically. You can cancel any month; Pro then ends at the end of the current month. The followers you built up in that time stay yours."],
    f15: ["Over het abonnement", "About the subscription"],
    f16: ["Wat kost het?", "What does it cost?"],
    f17: ["De eerste 7 dagen zijn gratis en daarvoor vul je geen betaalgegevens in. Wil je daarna verder, dan stap je over op Pro: €24,99 per maand, inclusief btw, zonder opstartkosten. Ter vergelijking: voor hetzelfde concept betalen bedrijven bij een agency normaal €200 tot €500+ per maand, exclusief btw. Dat is zo'n tien keer zoveel.", "The first 7 days are free and you don't enter any payment details. If you want to continue afterwards, you upgrade to Pro: €24.99 per month, including VAT, with no setup fee. For comparison: for the same concept, businesses normally pay an agency €200 to €500+ a month, excluding VAT. That's about ten times as much."],
    f_nda_q: ["Hoe werkt de gratis proefweek?", "How does the free trial week work?"],
    f_nda_a: ["Je installeert de extensie en gebruikt 7 dagen gratis alle functies. Je vult geen betaalgegevens in, dus er wordt ook niets afgeschreven. Na 7 dagen kies je zelf of je overstapt op Pro voor €24,99 per maand inclusief btw.", "You install the extension and use every feature free for 7 days. You don't enter payment details, so nothing is ever charged. After 7 days you decide whether to upgrade to Pro for €24.99 per month including VAT."],

    // ── Extensie: nieuwe FAQ, proefweek-formulier, footer ──
    f_dev_q: ["Werkt het ook op mijn telefoon?", "Does it work on my phone?"],
    f_dev_a: ["De extensie werkt in Google Chrome op je computer. Op je telefoon gebruik je Instagram gewoon zoals altijd.", "The extension works in Google Chrome on your computer. On your phone you use Instagram as always."],
    f_vps_q: ["Kan de extensie dag en nacht blijven draaien?", "Can the extension keep running day and night?"],
    f_vps_a: ["De extensie werkt zolang Chrome open staat. Wil je dat hij ook doorloopt als je eigen computer uit staat, dan kun je Chrome met de extensie op een Windows-VPS zetten: een computer in de cloud die dag en nacht aan staat. Een VPS met Windows kun je bijvoorbeeld huren bij TradingVPS. Een Starter-account is daarvoor meer dan voldoende.", "The extension works as long as Chrome is open. If you want it to keep running while your own computer is off, you can run Chrome with the extension on a Windows VPS: a computer in the cloud that stays on day and night. You can rent a Windows VPS from TradingVPS, for example. A Starter account is more than enough for this."],
    f_vps_l: ["Bekijk TradingVPS", "View TradingVPS"],
    f_vps_n: ["(doorverwijslink)", "(referral link)"],
    f_when_q: ["Wanneer is de extensie beschikbaar?", "When will the extension be available?"],
    f_when_a: ["Binnenkort: we leggen de laatste hand aan de extensie. Laat het ons weten via WhatsApp of mail, dan hoor je het als eerste zodra hij in de Chrome Web Store staat.", "Soon: we're putting the finishing touches on the extension. Let us know on WhatsApp or by email and you'll be the first to hear when it's in the Chrome Web Store."],
    st_title: ["Binnenkort beschikbaar", "Coming soon"],
    st_desc: ["De GrowthSourced-extensie voor Google Chrome is bijna klaar. Laat het ons weten, dan hoor je het als eerste.", "The GrowthSourced extension for Google Chrome is almost ready. Let us know and you'll be the first to hear."],
    st_m1: ["7 dagen gratis, geen betaalgegevens", "7 days free, no payment details"],
    st_m2: ["Pro: €24,99 p/m incl. btw", "Pro: €24.99 a month incl. VAT"],
    st_m3: ["Voor Google Chrome", "For Google Chrome"],
    st_s1h: ["Laat het ons weten", "Let us know"],
    st_s1p: ["Stuur ons een berichtje via WhatsApp of mail. Meer hoeven we niet te weten.", "Send us a message on WhatsApp or by email. That's all we need."],
    st_s2h: ["Je hoort het als eerste", "You'll be the first to know"],
    st_s2p: ["Zodra de extensie in de Chrome Web Store staat, sturen we je de link.", "As soon as the extension is in the Chrome Web Store, we'll send you the link."],
    st_s3h: ["Start je gratis week", "Start your free week"],
    st_s3p: ["Installeer de extensie en probeer alles 7 dagen gratis, zonder betaalgegevens. Bevalt het? Dan stap je over op Pro.", "Install the extension and try everything free for 7 days, without payment details. Like it? Then upgrade to Pro."],
    st_submit: ["Houd me op de hoogte via WhatsApp", "Keep me posted on WhatsApp"],
    st_note: ["Liever per mail? Stuur een berichtje naar", "Prefer email? Send a message to"],

    // ── #analyse — afsluitende CTA + boekingswidget ──
    cta_eb: ["Binnenkort beschikbaar", "Coming soon"],
    cta_h1: ["Ontdek wat Instagram", "Discover what Instagram can do"],
    cta_h2: ["voor jou", "for you"],
    cta_h3: ["kan opleveren", ""],
    cta_lede: ["De GrowthSourced-extensie voor Google Chrome is bijna klaar. Laat ons weten dat je interesse hebt, dan kun je als eerste je gratis proefweek starten.", "The GrowthSourced extension for Google Chrome is almost ready. Let us know you're interested and you can be the first to start your free trial week."],
    cta_p1: ["Alle functies", "Every feature"],
    cta_p2: ["Eerste 7 dagen gratis", "First 7 days free"],
    cta_p3: ["Geen betaalgegevens nodig", "No payment details needed"],

    // ── Footer ──
    pr_cta: ["Houd me op de hoogte", "Keep me posted"],
    faq_more: ["Staat je vraag er niet bij? Stuur ons gerust een bericht.", "Can't find your question? Feel free to send us a message."],
    faq_btn: ["Stel je vraag via WhatsApp", "Ask us on WhatsApp"],
    foot_tag: ["Gerichte groei van je Instagram, met echte volgers die bij je merk passen.", "Focused Instagram growth, with real followers who fit your brand."],
    foot_nav: ["Op deze pagina", "On this page"],
    foot_l2: ["Resultaten", "Results"],
    foot_l3: ["Prijs", "Pricing"],
    foot_contact: ["Contact", "Contact"],
    foot_priv: ["Privacyverklaring", "Privacy statement (Dutch)"],
    foot_terms: ["Algemene voorwaarden", "Terms and conditions (Dutch)"],
    foot_cook: ["Cookies", "Cookies (Dutch)"],
    rf_eyebrow: ["Doorverwijzen", "Referrals"],
    rf_h: ["Verwijs door en krijg een maand gratis", "Refer someone and get a month free"],
    rf_p: ["Ben je tevreden over je groei en ken je een ondernemer, merk of creator die ook wil groeien? Stuur ze naar GrowthSourced. Stappen ze over op Pro, dan krijg jij een maand gratis.", "Happy with your growth and know a business, brand or creator who wants to grow too? Send them to GrowthSourced. If they upgrade to Pro, you get a month free."],
    rf_s1h: ["Geef het Instagram-account door", "Pass on the Instagram account"],
    rf_s1p: ["Stuur ons via WhatsApp het Instagram-account van wie je hebt aangedragen. Meer hebben we niet nodig.", "Send us the Instagram account of the person you referred on WhatsApp. That's all we need."],
    rf_s2h: ["Zij stappen over op Pro", "They upgrade to Pro"],
    rf_s2p: ["Ze starten hun gratis proefweek. Stappen ze daarna over op Pro, dan telt de doorverwijzing.", "They start their free trial week. If they upgrade to Pro afterwards, the referral counts."],
    rf_s3h: ["Jij krijgt een maand gratis", "You get a month free"],
    rf_s3p: ["Je volgende maand Pro kost je niets. Verwijs je meer mensen door, dan krijg je per nieuwe Pro-gebruiker een maand.", "Your next month of Pro is free. Refer more people and you get a month for every new Pro user."],
    rf_btn: ["Iemand doorverwijzen via WhatsApp", "Refer someone on WhatsApp"],
    rf_note: ["Geldt voor Pro-gebruikers. Je gratis maand gaat in na de eerste betaalde maand van je nieuwe Pro-gebruiker.", "For Pro users. Your free month starts after your referral's first paid month."],
    foot_l5: ["Doorverwijzen", "Referrals"],
    t150: ["© 2026 GrowthSourced. Alle rechten voorbehouden.", "© 2026 GrowthSourced. All rights reserved."],
    t151: ["Werkwijze", "How it works"],
    t152: ["Veelgestelde vragen", "FAQ"]
  };
  var ATTR = {
    a12: ["href", "https://wa.me/31615259985?text=Hoi%20GrowthSourced!%20Laat%20me%20weten%20wanneer%20de%20Chrome-extensie%20beschikbaar%20is.", "https://wa.me/31615259985?text=Hi%20GrowthSourced!%20Let%20me%20know%20when%20the%20Chrome%20extension%20is%20available."],  // WhatsApp-knop "Houd me op de hoogte" (kaart Binnenkort beschikbaar)
    a0: ["aria-label", "Wissel tussen licht en donker", "Toggle light and dark mode"],  // thema-knop
    a1: ["aria-label", "Sluit menu", "Close menu"],  // sluitknop mobiel menu
    a2: ["href", "https://wa.me/31615259985?text=Hallo!%20Ik%20heb%20een%20vraag%20over%20de%20GrowthSourced%20Chrome-extensie.", "https://wa.me/31615259985?text=Hello!%20I%20have%20a%20question%20about%20the%20GrowthSourced%20Chrome%20extension."],  // WhatsApp-knop in de hero
    a3: ["href", "https://wa.me/31615259985?text=Hallo!%20Ik%20heb%20een%20vraag%20over%20de%20GrowthSourced%20Chrome-extensie.", "https://wa.me/31615259985?text=Hello!%20I%20have%20a%20question%20about%20the%20GrowthSourced%20Chrome%20extension."],  // WhatsApp-knop in de afsluitende CTA
    a7: ["aria-label", "Chat via WhatsApp", "Chat on WhatsApp"],  // zwevende WhatsApp-knop rechtsonder
    a10: ["href", "https://wa.me/31615259985?text=Hoi%20GrowthSourced!%20Ik%20heb%20iemand%20aangedragen.%0AInstagram-account%3A%20%40", "https://wa.me/31615259985?text=Hi%20GrowthSourced!%20I%27ve%20referred%20someone.%0AInstagram%20account%3A%20%40"],  // WhatsApp-knop bij doorverwijzen
    a11: ["aria-label", "GrowthSourced op Instagram", "GrowthSourced on Instagram"],  // Instagram-icoon in de footer
  };
  var UI = {
    nl: { locale:'nl-NL', perMonth:' / maand', thisMonth:'deze maand', hourSuffix:' uur',
          wd:['ma','di','wo','do','vr','za','zo'], wdLong:['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'],
          monthsLong:['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'],
          week:'Week', followersWord:'volgers', chartLabel:'Nieuwe volgers per dag over vier weken. Totaal per week:',
          title:"GrowthSourced | Chrome-extensie: laat je Instagram groeien met de juiste volgers", toasts:[
            ["SV", "Sportliefhebber", "Sport & gezondheid · Utrecht"],
            ["LB", "Foodie", "Eten & drinken · Amsterdam"],
            ["TK", "Lokale ondernemer", "Horeca · Eindhoven"],
            ["MJ", "Modeliefhebber", "Mode & lifestyle · Rotterdam"],
            ["RD", "Interieurfan", "Wonen & design · Zwolle"],
            ["AE", "Content creator", "Reizen · Den Haag"],
            ["NW", "Beauty-enthousiast", "Beauty & verzorging · Groningen"],
            ["PH", "Hardloper", "Sport · Leeuwarden"]
          ], fakeTags:['Nepaccount','Bot','Geen profielfoto','Ander land','Geen interesse','0 berichten','Nepaccount','Bot'], other:'EN' },
    en: { locale:'en-US', perMonth:' / month', thisMonth:'this month', hourSuffix:'',
          wd:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], wdLong:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
          monthsLong:['January','February','March','April','May','June','July','August','September','October','November','December'],
          week:'Week', followersWord:'followers', chartLabel:'New followers per day over four weeks. Weekly totals:',
          title:"GrowthSourced | Chrome extension: grow your Instagram with the right followers", toasts:[
            ["SV", "Sports fan", "Sport & health · Utrecht"],
            ["LB", "Foodie", "Food & drink · Amsterdam"],
            ["TK", "Local business owner", "Hospitality · Eindhoven"],
            ["MJ", "Fashion lover", "Fashion & lifestyle · Rotterdam"],
            ["RD", "Interior fan", "Home & design · Zwolle"],
            ["AE", "Content creator", "Travel · The Hague"],
            ["NW", "Beauty enthusiast", "Beauty & care · Groningen"],
            ["PH", "Runner", "Sport · Leeuwarden"]
          ], fakeTags:['Fake account','Bot','No profile photo','Other country','No interest','0 posts','Fake account','Bot'], other:'NL' }
  };
  var api = { lang:'nl', listeners:[], TXT:TXT, ATTR:ATTR, UI:UI }; // dictionaries exposed for tools/check-i18n.mjs
  api.t = function(k){ return UI[api.lang][k]; };
  api.on = function(fn){ api.listeners.push(fn); };
  api.set = function(lang){
    api.lang = lang;
    var idx = lang === 'en' ? 1 : 0;
    document.documentElement.lang = lang;
    document.title = UI[lang].title;
    document.querySelectorAll('[data-i18n]').forEach(function(el){ var v = TXT[el.getAttribute('data-i18n')]; if (v) el.textContent = v[idx]; });
    document.querySelectorAll('[data-i18n-attr]').forEach(function(el){
      el.getAttribute('data-i18n-attr').split(' ').forEach(function(k){ var a = ATTR[k]; if (a) el.setAttribute(a[0], a[idx+1]); });
    });
    var lt = document.getElementById('langToggle'); if (lt) lt.textContent = UI[lang].other;
    api.listeners.forEach(function(fn){ try{ fn(lang); }catch(e){} });
  };
  document.addEventListener('DOMContentLoaded', function(){
    var lt = document.getElementById('langToggle');
    if (lt) lt.addEventListener('click', function(){ api.set(api.lang === 'nl' ? 'en' : 'nl'); });
  });
  return api;
})();
