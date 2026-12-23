import type { Lang } from "./site";

export type ServiceKind = "private-transfer" | "airport-arrival" | "hourly-chauffeur" | "group-transfer" | "airport-concierge";

type ServiceOption = { value: ServiceKind; title: string; text: string };
type AddonOption = { value: string; title: string; text: string; price: string; included?: boolean };

type BookingExperience = {
  serviceLabel: string;
  serviceHint: string;
  serviceScrollPrevious: string;
  serviceScrollNext: string;
  addonLabel: string;
  addonHint: string;
  hoursLabel: string;
  hoursHint: string;
  hoursSuffix: string;
  services: readonly ServiceOption[];
  addons: readonly AddonOption[];
};

const bookingExperience = {
  hr: {
    serviceLabel: "Vrsta usluge",
    serviceHint: "Odaberite način na koji želite putovati.",
    serviceScrollPrevious: "Prikaži prethodne usluge",
    serviceScrollNext: "Prikaži sljedeće usluge",
    addonLabel: "Detalji za mirniji dolazak",
    addonHint: "Dodajte ono što je važno za vašu grupu.",
    hoursLabel: "Trajanje usluge",
    hoursHint: "Za vožnje po satu odaberite koliko vremena želite rezervirati.",
    hoursSuffix: "sata",
    services: [
      { value: "private-transfer", title: "Privatni transfer", text: "Unaprijed rezervirana vožnja od vrata do vrata, za svaku rutu i termin." },
      { value: "airport-arrival", title: "Dolazak iz zračne luke", text: "Doček nakon slijetanja, miran dolazak do smještaja." },
      { value: "hourly-chauffeur", title: "Vozač po satu", text: "Vozač i vozilo ostaju uz vas za plan koji se može mijenjati." },
      { value: "group-transfer", title: "Transfer za grupu", text: "Usklađena vožnja za obitelji, događaje, krstarenja i više prtljage." },
      { value: "airport-concierge", title: "Airport concierge", text: "Koordiniran dolazak, doček i dodatna pomoć preko odabranih partnera." },
    ],
    addons: [
      { value: "meet-greet", title: "Doček s natpisom", text: "Vozač vas čeka na dogovorenom mjestu.", price: "+15 EUR" },
      { value: "child-seat", title: "Dječja sjedalica", text: "Navedite dob djeteta u napomeni.", price: "+8 EUR" },
      { value: "extra-luggage", title: "Dodatna prtljaga", text: "Za sportske torbe, kolica ili veće kofere.", price: "+12 EUR" },
      { value: "accessible", title: "Pristupačno putovanje", text: "Javite nam potrebnu pomoć unaprijed.", price: "Na upit" },
      { value: "pet-friendly", title: "Putovanje s ljubimcem", text: "Provjerit ćemo odgovarajuće vozilo.", price: "+10 EUR" }
    ]
  },
  en: {
    serviceLabel: "Service type",
    serviceHint: "Choose the way you would like to travel.",
    serviceScrollPrevious: "Show previous services",
    serviceScrollNext: "Show more services",
    addonLabel: "Details for an easier arrival",
    addonHint: "Add what matters for your party.",
    hoursLabel: "Service duration",
    hoursHint: "For by-the-hour rides, choose how long you would like to reserve your driver and vehicle.",
    hoursSuffix: "hours",
    services: [
      { value: "private-transfer", title: "Private transfer", text: "Pre-booked, door-to-door travel for any route and departure time." },
      { value: "airport-arrival", title: "Airport arrival", text: "Meet your driver after landing, at the agreed meeting point." },
      { value: "hourly-chauffeur", title: "By the hour", text: "Keep a private vehicle and driver close for plans that can change." },
      { value: "group-transfer", title: "Group transfer", text: "Coordinated rides for families, events, cruise guests and larger luggage." },
      { value: "airport-concierge", title: "Airport concierge", text: "Arrival coordination, meet and greet and tailored help through selected partners." },
    ],
    addons: [
      { value: "meet-greet", title: "Meet and greet sign", text: "Your driver waits at the agreed point.", price: "+15 EUR" },
      { value: "child-seat", title: "Child seat", text: "Add the child's age in your note.", price: "+8 EUR" },
      { value: "extra-luggage", title: "Extra luggage", text: "For sports gear, strollers or larger cases.", price: "+12 EUR" },
      { value: "accessible", title: "Accessible travel", text: "Tell us about any required assistance in advance.", price: "On request" },
      { value: "pet-friendly", title: "Pet-friendly travel", text: "We will confirm a suitable vehicle.", price: "+10 EUR" }
    ]
  },
  de: {
    serviceLabel: "Art der Fahrt",
    serviceHint: "Wählen Sie, wie Sie reisen möchten.",
    serviceScrollPrevious: "Vorherige Services anzeigen",
    serviceScrollNext: "Weitere Services anzeigen",
    addonLabel: "Details für eine entspannte Ankunft",
    addonHint: "Ergänzen Sie, was für Ihre Gruppe wichtig ist.",
    hoursLabel: "Dauer der Leistung",
    hoursHint: "Für Stundenfahrten wählen Sie, wie lange Fahrer und Fahrzeug für Sie reserviert werden sollen.",
    hoursSuffix: "Stunden",
    services: [
      { value: "private-transfer", title: "Privattransfer", text: "Vorab gebuchte Tür-zu-Tür-Fahrt für jede Route und jede Abfahrtszeit." },
      { value: "airport-arrival", title: "Ankunft am Flughafen", text: "Treffen Sie Ihren Fahrer nach der Landung am vereinbarten Treffpunkt." },
      { value: "hourly-chauffeur", title: "Fahrer stundenweise", text: "Fahrer und Fahrzeug bleiben für einen flexibel planbaren Tag bei Ihnen." },
      { value: "group-transfer", title: "Gruppentransfer", text: "Koordinierte Fahrten für Familien, Events, Kreuzfahrtgäste und großes Gepäck." },
      { value: "airport-concierge", title: "Airport Concierge", text: "Ankunftskoordination, Empfang und maßgeschneiderte Hilfe über ausgewählte Partner." },
    ],
    addons: [
      { value: "meet-greet", title: "Empfangsschild", text: "Ihr Fahrer wartet am vereinbarten Treffpunkt.", price: "+15 EUR" },
      { value: "child-seat", title: "Kindersitz", text: "Bitte geben Sie das Alter des Kindes in der Nachricht an.", price: "+8 EUR" },
      { value: "extra-luggage", title: "Zusätzliches Gepäck", text: "Für Sportausrüstung, Kinderwagen oder größere Koffer.", price: "+12 EUR" },
      { value: "accessible", title: "Barrierefreies Reisen", text: "Teilen Sie uns benötigte Hilfe bitte vorher mit.", price: "Auf Anfrage" },
      { value: "pet-friendly", title: "Reise mit Haustier", text: "Wir bestätigen ein passendes Fahrzeug.", price: "+10 EUR" }
    ]
  },
  fr: {
    serviceLabel: "Type de service",
    serviceHint: "Choisissez la façon dont vous souhaitez voyager.",
    serviceScrollPrevious: "Afficher les services précédents",
    serviceScrollNext: "Afficher plus de services",
    addonLabel: "Les détails d'une arrivée plus simple",
    addonHint: "Ajoutez ce qui compte pour votre groupe.",
    hoursLabel: "Durée du service",
    hoursHint: "Pour un chauffeur à l'heure, choisissez la durée de réservation du véhicule et du chauffeur.",
    hoursSuffix: "heures",
    services: [
      { value: "private-transfer", title: "Transfert privé", text: "Trajet porte à porte réservé à l'avance, pour tout itinéraire et tout horaire." },
      { value: "airport-arrival", title: "Arrivée à l'aéroport", text: "Accueil après l'atterrissage et arrivée sereine à votre hébergement." },
      { value: "hourly-chauffeur", title: "Chauffeur à l'heure", text: "Gardez un véhicule privé et un chauffeur disponibles pour un programme flexible." },
      { value: "group-transfer", title: "Transfert de groupe", text: "Trajets coordonnés pour familles, événements, croisiéristes et bagages volumineux." },
      { value: "airport-concierge", title: "Concierge aéroport", text: "Coordination de l'arrivée, accueil et assistance sur mesure via des partenaires sélectionnés." },
    ],
    addons: [
      { value: "meet-greet", title: "Pancarte d'accueil", text: "Votre chauffeur vous attend au point convenu.", price: "+15 EUR" },
      { value: "child-seat", title: "Siège enfant", text: "Indiquez l'âge de l'enfant dans votre message.", price: "+8 EUR" },
      { value: "extra-luggage", title: "Bagages supplémentaires", text: "Pour du matériel de sport, une poussette ou de grandes valises.", price: "+12 EUR" },
      { value: "accessible", title: "Voyage accessible", text: "Indiquez-nous à l'avance toute assistance nécessaire.", price: "Sur demande" },
      { value: "pet-friendly", title: "Voyage avec animal", text: "Nous confirmerons un véhicule adapté.", price: "+10 EUR" }
    ]
  }
} as const satisfies Record<Lang, BookingExperience>;

export function getBookingExperience(lang: Lang): BookingExperience {
  return bookingExperience[lang] || bookingExperience.en;
}
