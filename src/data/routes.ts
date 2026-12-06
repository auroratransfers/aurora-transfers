import type { Lang } from "./site";
import rates from "./transferRates.json";
import { euro, transferCopy } from "./transferCopy";

export type AuroraRoute = { slug: string; from: string; to: string; distanceKm: number; duration: string; comingSoon?: boolean };

export const auroraRoutes: readonly AuroraRoute[] = [
  { slug: "dubrovnik-airport-to-old-town", from: "Dubrovnik Airport (DBV)", to: "Dubrovnik Old Town", distanceKm: 24, duration: "35 min" },
  { slug: "dubrovnik-to-kotor", from: "Dubrovnik", to: "Kotor", distanceKm: 92, duration: "2 hr 20 min" },
  { slug: "dubrovnik-to-mostar", from: "Dubrovnik", to: "Mostar", distanceKm: 145, duration: "2 hr 40 min" },
  { slug: "dubrovnik-to-split", from: "Dubrovnik", to: "Split", distanceKm: 235, duration: "3 hr 45 min" },
  { slug: "zagreb-airport-to-city", from: "Zagreb Airport (ZAG)", to: "Zagreb city centre", distanceKm: 17, duration: "25 min" },
  { slug: "zagreb-to-vienna", from: "Zagreb", to: "Vienna", distanceKm: 375, duration: "4 hr 30 min", comingSoon: true },
];

const routeCopy = {
  hr: {
    tag: "Privatna ruta Aurora", indexTitle: "Popularne privatne rute kroz Hrvatsku i srednju Europu", indexIntro: "Odaberite polazište i odredište koje odgovara vašem planu. Udaljenosti i trajanja su okvirni; prije potvrde provjeravamo stvarnu rutu, granice, prtljagu i klasu vozila.", routeTitle: (route: AuroraRoute) => `Privatni transfer: ${route.from} do ${route.to}`,
    intro: (route: AuroraRoute) => `Putujte od ${route.from} do ${route.to} privatnim vozilom rezerviranim samo za vas i vašu grupu. Planiramo polazište, vrijeme, prtljagu i eventualna stajanja prije nego što potvrdimo vožnju.`,
    facts: ["Cijena transfera", "Procijenjeno trajanje", "Procijenjena cestovna udaljenost"], includedTitle: "Što planiramo prije potvrde", included: ["Točnu adresu ili točku susreta", "Veličinu grupe i stvarnu količinu prtljage", "Klasi vozila koja odgovara putovanju", "Granice, pauze i posebne zahtjeve ako su potrebni"], cta: "Zatražite ovu rutu", comingSoon: "Uskoro", comingSoonNotice: "Ova dugolinijska ruta priprema se za otvaranje. Pratite nas za obavijest čim rezervacije postanu dostupne.", status: "Status", faqTitle: "Pitanja za ovu rutu", faqs: [
      { question: "Je li prikazana cijena konačna?", answer: "Konačna cijena ovisi o datumu, vozilu i eventualnim dodacima. Provjerite cjenik usluga ili nam pošaljite upit." },
      { question: "Mogu li dodati stajanje?", answer: "Da. U napomeni navedite željena stajanja, a mi ćemo potvrditi kako utječu na vrijeme i cijenu." },
      { question: "Što je s prelaskom granice?", answer: "Za prekogranične rute provjeravamo raspored, uvjete prelaska i realno vrijeme putovanja prije potvrde." }
    ]
  },
  en: {
    tag: "Aurora private route", indexTitle: "Popular private routes across Croatia and Central Europe", indexIntro: "Choose the pickup point and destination that suit your plan. Distances and travel times are approximate; before confirmation we check the actual route, borders, luggage and vehicle class.", routeTitle: (route: AuroraRoute) => `Private transfer: ${route.from} to ${route.to}`,
    intro: (route: AuroraRoute) => `Travel from ${route.from} to ${route.to} in a private vehicle reserved only for you and your party. We plan the pickup, timing, luggage and any agreed stops before confirming the ride.`,
    facts: ["Transfer price", "Estimated duration", "Estimated road distance"], includedTitle: "What we plan before confirmation", included: ["Your exact address or meeting point", "Group size and real luggage volume", "A vehicle class that fits the journey", "Borders, breaks and special requirements when needed"], cta: "Request this route", comingSoon: "Coming soon", comingSoonNotice: "This long-distance route is being prepared for launch. Follow Aurora for an update when bookings become available.", status: "Status", faqTitle: "Questions about this route", faqs: [
      { question: "Is the displayed price final?", answer: "Your final price depends on the date, vehicle and any extras. Check the service prices or send us a request." },
      { question: "Can I add a stop?", answer: "Yes. Add the requested stops in your message and we will confirm how they affect time and price." },
      { question: "What about border crossings?", answer: "For cross-border routes, we check timing, crossing conditions and realistic travel time before confirmation." }
    ]
  },
  de: {
    tag: "Aurora Privatrouten", indexTitle: "Beliebte Privatrouten durch Kroatien und Mitteleuropa", indexIntro: "Wählen Sie Abholort und Ziel passend zu Ihrem Plan. Entfernungen und Fahrtzeiten sind Richtwerte; vor der Bestätigung prüfen wir Route, Grenzen, Gepäck und Fahrzeugklasse.", routeTitle: (route: AuroraRoute) => `Privattransfer: ${route.from} nach ${route.to}`,
    intro: (route: AuroraRoute) => `Reisen Sie von ${route.from} nach ${route.to} in einem Privatfahrzeug, das nur für Sie und Ihre Gruppe reserviert ist. Vor der Bestätigung planen wir Abholung, Zeit, Gepäck und vereinbarte Stopps.`,
    facts: ["Transferpreis", "Geschätzte Dauer", "Geschätzte Straßenentfernung"], includedTitle: "Was wir vor der Bestätigung planen", included: ["Ihre genaue Adresse oder den Treffpunkt", "Gruppengröße und tatsächliches Gepäckvolumen", "Eine passende Fahrzeugklasse", "Grenzen, Pausen und besondere Anforderungen bei Bedarf"], cta: "Diese Route anfragen", comingSoon: "Demnächst", comingSoonNotice: "Diese Fernroute wird für den Start vorbereitet. Folgen Sie Aurora für eine Nachricht, sobald Buchungen möglich sind.", status: "Status", faqTitle: "Fragen zu dieser Route", faqs: [
      { question: "Ist der angezeigte Preis endgültig?", answer: "Der Endpreis richtet sich nach Reisedatum, Fahrzeug und Extras. Prüfen Sie den Tarif oder senden Sie uns eine Anfrage." },
      { question: "Kann ich einen Stopp hinzufügen?", answer: "Ja. Nennen Sie gewünschte Stopps in Ihrer Nachricht; wir bestätigen deren Einfluss auf Zeit und Preis." },
      { question: "Was gilt bei Grenzübertritten?", answer: "Bei grenzüberschreitenden Routen prüfen wir Zeitplan, Übergangsbedingungen und realistische Fahrzeit vor der Bestätigung." }
    ]
  },
  fr: {
    tag: "Itinéraire privé Aurora", indexTitle: "Itinéraires privés populaires à travers la Croatie et l'Europe centrale", indexIntro: "Choisissez le départ et la destination qui correspondent à votre programme. Les distances et durées affichées sont indicatives ; avant confirmation, nous vérifions l'itinéraire réel, les frontières, les bagages et la catégorie de véhicule.", routeTitle: (route: AuroraRoute) => `Transfert privé : ${route.from} vers ${route.to}`,
    intro: (route: AuroraRoute) => `Voyagez de ${route.from} à ${route.to} dans un véhicule privé réservé uniquement pour vous et votre groupe. Nous planifions départ, horaire, bagages et arrêts convenus avant de confirmer le trajet.`,
    facts: ["Prix du transfert", "Durée estimée", "Distance routière estimée"], includedTitle: "Ce que nous préparons avant confirmation", included: ["Votre adresse exacte ou point de rencontre", "La taille du groupe et le volume réel des bagages", "Une catégorie de véhicule adaptée au voyage", "Frontières, pauses et besoins particuliers si nécessaire"], cta: "Demander cet itinéraire", comingSoon: "Bientôt disponible", comingSoonNotice: "Cette liaison longue distance est en préparation. Suivez Aurora pour être informé dès l'ouverture des réservations.", status: "Statut", faqTitle: "Questions sur cet itinéraire", faqs: [
      { question: "Le prix affiché est-il définitif ?", answer: "Le prix final dépend de la date, du véhicule et des options. Consultez le tarif ou demandez un devis." },
      { question: "Puis-je ajouter un arrêt ?", answer: "Oui. Indiquez les arrêts souhaités dans votre message et nous confirmerons leur impact sur le temps et le prix." },
      { question: "Qu'en est-il des passages de frontière ?", answer: "Pour les itinéraires transfrontaliers, nous vérifions horaire, conditions de passage et durée réaliste avant confirmation." }
    ]
  }
} as const;

export function getRouteBySlug(slug: string | undefined) {
  return auroraRoutes.find((route) => route.slug === slug);
}

export function getRoutePrice(route: AuroraRoute, lang: Lang) {
  if (route.slug !== "dubrovnik-airport-to-old-town") return transferCopy[lang].onRequest;
  const amount = Math.min(...rates.dubrovnik.map((row) => row.comfort));
  const prefix = { hr: "Od", en: "From", de: "Ab", fr: "À partir de" }[lang];
  return `${prefix} ${euro(amount, lang)}`;
}

export function getRouteCopy(lang: Lang) {
  return routeCopy[lang] || routeCopy.en;
}
