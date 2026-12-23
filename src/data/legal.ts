import type { Lang } from "./site";

export const requestLabels = {
  hr: {privacy:"Politika privatnosti", terms:"Uvjeti rezervacije", submit:"Pošalji upit", notice:"Slanjem upita ne plaćate vožnju. Rezervacija vrijedi tek nakon naše pisane potvrde.", contact:"Pružatelj usluge i voditelj obrade"},
  en: {privacy:"Privacy notice", terms:"Booking terms", submit:"Request a transfer", notice:"No payment is taken. Your transfer is only booked once we confirm it in writing.", contact:"Service provider and data controller"},
  de: {privacy:"Datenschutz", terms:"Buchungsbedingungen", submit:"Transfer anfragen", notice:"Die Anfrage ist kostenlos. Die Fahrt ist erst nach unserer schriftlichen Bestätigung gebucht.", contact:"Anbieterin und Verantwortliche"},
  fr: {privacy:"Confidentialité", terms:"Conditions de réservation", submit:"Faire une demande", notice:"Aucun paiement en ligne. Votre trajet n’est réservé qu’après notre confirmation écrite.", contact:"Prestataire et responsable du traitement"}
} satisfies Record<Lang, Record<string, string>>;

export const legal = {
  hr: {
    privacy: [
      ["Sigurnost rezervacije","Bilježimo pristup kontaktima putnika, klikove za poziv, poruke i odgovore o otkazivanju. Radi sprječavanja zlouporabe ovlaštene osobe mogu usporediti vrijeme i rutu otkazane vožnje s dostupnim podacima o lokaciji službenih vozila. Ne snimamo razgovore."],
      ["Vaši podaci", "Za ponudu i organizaciju prijevoza koristimo ime, e-poštu, telefon, rutu, termine, broj putnika, vozilo i detalje koje dodate, primjerice broj leta. Bez obveznih podataka ne možemo obraditi zahtjev. Ne upisujte zdravstvene podatke ni podatke kartice. Ako rezervirate za drugu osobu, obavijestite je o ovoj politici."],
      ["Svrhe i pravne osnove", "Podatke koristimo za radnje na vaš zahtjev prije sklapanja ugovora i izvršenje ugovora. Zakonske obveze obuhvaćaju račune i prigovore. Zbog legitimnih interesa odgovaranja na poslovne upite, sigurnosti, sprječavanja zlouporabe i rješavanja sporova bilježimo komunikaciju, tehničke zapise, promjene statusa i incidente. O rezervacijama odlučuje naš tim."],
      ["Lokacija i privatna poveznica", "Poveznica daje pristup statusu vožnje. Ne dijelite je. Kod sigurnosne prijave možete dopustiti jednokratno slanje lokacije. Privolu možete povući u postavkama uređaja bez utjecaja na prethodnu obradu. Ako lokacija nije dostupna, uz prijavu se može spremiti posljednji poznati položaj vozila. Prijava ne poziva hitne službe."],
      ["Primatelji", "Nužnim podacima pristupaju ovlaštene osobe, dodijeljeni vozač, dogovoreni partneri i pružatelji hostinga, baze i e-pošte (Vercel, Neon, Resend). Učitavanje karte može otkriti IP adresu pružatelju karte. Za prijenos izvan EGP-a relevantni su odluka o primjerenosti ili standardne ugovorne klauzule. Za detalje i primjerak zaštitnih mjera javite nam se."],
      ["Čuvanje i prava", "Podatke čuvamo dok su potrebni za odgovor, vožnju, zakonske rokove ili pravne zahtjeve, zatim ih brišemo ili anonimiziramo. Zatražite pristup, ispravak, brisanje, ograničenje ili prijenos podataka te uložite prigovor na temelju svoje situacije. Možete se obratiti AZOP-u ili nadležnom tijelu za zaštitu podataka."]
    ],
    terms: [
      ["Upit i potvrda", "Automatska poruka potvrđuje primitak, ne dostupnost vozila. Provjerite datume, lokalno vrijeme polaska, adrese, prtljagu i broj putnika za oba smjera. O promjeni leta odmah nas obavijestite."],
      ["Cijena i plaćanje", "Cijene su u eurima po vozilu i smjeru, osim ako je naveden ukupan iznos. Dostupnost, konačnu cijenu, dodatke, način plaćanja i eventualne uvjete otkazivanja dogovaramo prije pisane potvrde. Na stranici ne naplaćujemo kartice."],
      ["Promjene i otkazivanje", "Pošaljite zahtjev putem privatne poveznice ili e-poštom s oznakom vožnje. Za hitne promjene nazovite. Provjerite jeste li dobili našu potvrdu za svaki smjer."],
      ["Pisani prigovori", "Prigovor možete poslati e-poštom ili poštom na adresu u nastavku. Navedite kontakt i opis problema. Potvrdit ćemo primitak i pisano odgovoriti u roku od 15 dana od primitka. Vaša zakonska prava ostaju nepromijenjena."]
    ]
  },
  en: {
    privacy: [
      ["Booking safety","We log access to passenger contact details, call clicks, messages and cancellation responses. To prevent misuse, authorised staff may compare cancelled journeys with available fleet location data around the scheduled time. We do not record calls."],
      ["Your information", "We use your name, email, phone, route, times, party size, vehicle choice and optional details such as flight number to quote and arrange travel. Required details are necessary to process requests. Do not enter medical or card details. Tell any passenger you book for about this notice."],
      ["Purposes and legal bases", "We act on your request before a contract and to perform the contract. Legal obligations cover invoices and complaints. We keep messages, technical logs, status changes and incident reports for our legitimate interests in answering business enquiries, safety, preventing abuse and handling disputes. People decide on bookings."],
      ["Location and private link", "Your link gives access to ride status. Keep it private. You can consent to sharing your location once with a safety report. Withdraw permission in device settings without affecting prior processing. If unavailable, the last known vehicle position may be recorded instead. Reporting does not call emergency services."],
      ["Recipients", "Authorised staff, the assigned driver, agreed partners and hosting, database and email providers (Vercel, Neon, Resend) receive necessary data. Loading a map can share your IP address with the map provider. Transfers outside the EEA require an adequacy decision or safeguards such as standard contractual clauses. Contact us for details and a copy of safeguards."],
      ["Retention and rights", "We keep data as needed for enquiries, travel, statutory periods and legal claims, then delete or anonymise it. Contact us for access, correction, deletion, restriction or portability, or to object on grounds relating to your situation. You may complain to Croatia’s AZOP or your local data protection authority."]
    ],
    terms: [
      ["Request and confirmation", "An automatic receipt does not guarantee availability. Check dates, local pickup times, addresses, luggage and passenger counts for each leg. Tell us promptly if your flight changes."],
      ["Price and payment", "Prices are in euros per vehicle per leg unless a total is shown. We agree availability, final price, extras, payment method and any cancellation conditions before written confirmation. No card is charged on this site."],
      ["Changes and cancellations", "Use the private link or email your ride reference and request. Call for urgent changes. Check that you have our confirmation for each leg."],
      ["Written complaints", "Email or post your complaint to the address below. Include contact details and a description. We acknowledge receipt and respond in writing within 15 days of receipt. Your statutory rights are unaffected."]
    ]
  },
  de: {
    privacy: [
      ["Sicherheit der Buchung","Wir protokollieren Zugriffe auf Kontaktdaten, Anrufklicks, Nachrichten und Antworten zu Stornierungen. Zum Schutz vor Missbrauch können Befugte stornierte Fahrten mit verfügbaren Standortdaten der Flotte zur geplanten Zeit abgleichen. Anrufe werden nicht aufgezeichnet."],
      ["Ihre Daten", "Für Angebot und Fahrt benötigen wir Name, E-Mail, Telefon, Strecke, Zeiten, Personenzahl und Fahrzeugwahl. Angaben wie die Flugnummer sind freiwillig. Ohne Pflichtangaben ist die Bearbeitung nicht möglich. Geben Sie keine Gesundheits- oder Kartendaten ein. Informieren Sie Mitreisende über diesen Hinweis."],
      ["Zwecke und Rechtsgrundlagen", "Wir bearbeiten Anfragen zur Vertragsanbahnung und Vertragserfüllung sowie Rechnungen und Beschwerden aufgrund gesetzlicher Pflichten. Unser berechtigtes Interesse an der Bearbeitung geschäftlicher Anfragen, Sicherheit, Missbrauchsschutz und Streitklärung begründet die Speicherung von Nachrichten, technischen Protokollen, Statusänderungen und Vorfällen. Unser Team entscheidet über Buchungen."],
      ["Standort und privater Link", "Ihr Link zeigt den Fahrtstatus. Geben Sie ihn nicht weiter. Bei einer Sicherheitsmeldung können Sie der einmaligen Standortübermittlung zustimmen. Der Widerruf in den Geräteeinstellungen gilt für die Zukunft. Ist kein Standort verfügbar, kann die letzte bekannte Fahrzeugposition gespeichert werden. Eine Meldung löst keinen Notruf aus."],
      ["Empfänger", "Befugte Mitarbeiter, Fahrer, vereinbarte Partner sowie Hosting-, Datenbank- und E-Mail-Dienste (Vercel, Neon, Resend) erhalten erforderliche Daten. Kartenanbieter können Ihre IP-Adresse sehen. Für Übermittlungen außerhalb des EWR sind ein Angemessenheitsbeschluss oder Garantien wie Standardvertragsklauseln erforderlich. Einzelheiten und Kopien erhalten Sie auf Anfrage."],
      ["Speicherdauer und Rechte", "Nach Bearbeitung der Anfrage, Durchführung der Fahrt und Ablauf gesetzlicher Aufbewahrungs- und Anspruchsfristen löschen oder anonymisieren wir die Daten. Kontaktieren Sie uns für Auskunft, Berichtigung, Löschung, Einschränkung, Übertragbarkeit oder Widerspruch aus Gründen Ihrer besonderen Situation. Sie können sich bei der kroatischen AZOP oder Ihrer Datenschutzbehörde beschweren."]
    ],
    terms: [
      ["Anfrage und Bestätigung", "Eine automatische Eingangsbestätigung garantiert keine Verfügbarkeit. Prüfen Sie Datum, lokale Abholzeit, Adressen, Gepäck und Personenzahl pro Fahrt. Teilen Sie uns Flugänderungen sofort mit."],
      ["Preis und Zahlung", "Preise gelten in Euro pro Fahrzeug und Strecke, sofern kein Gesamtpreis ausgewiesen ist. Verfügbarkeit, Endpreis, Extras, Zahlung und eventuelle Stornobedingungen vereinbaren wir vor der schriftlichen Bestätigung. Keine Kartenbelastung auf dieser Website."],
      ["Änderung und Stornierung", "Nutzen Sie den privaten Link oder senden Sie Ihre Anfrage mit der Fahrtnummer per E-Mail. In dringenden Fällen rufen Sie uns an. Prüfen Sie die Bestätigung für jede Strecke."],
      ["Schriftliche Beschwerden", "Senden Sie uns eine Beschreibung und Kontaktdaten per E-Mail oder Post an die unten genannte Adresse. Wir bestätigen den Eingang und antworten innerhalb von 15 Tagen nach Eingang schriftlich. Gesetzliche Rechte bleiben unberührt."]
    ]
  },
  fr: {
    privacy: [
      ["Sécurité des réservations","Nous enregistrons les accès aux coordonnées, les clics d’appel, les messages et les réponses aux annulations. Pour prévenir les abus, le personnel habilité peut comparer les trajets annulés aux positions disponibles des véhicules autour de l’heure prévue. Les appels ne sont pas enregistrés."],
      ["Vos données", "Pour établir un devis et organiser le trajet, nous utilisons nom, e-mail, téléphone, itinéraire, horaires, nombre de passagers, véhicule et précisions facultatives comme le numéro de vol. Les champs obligatoires sont nécessaires au traitement. Ne saisissez aucune donnée médicale ou bancaire. Informez les personnes pour lesquelles vous réservez."],
      ["Finalités et bases légales", "Nous traitons vos demandes précontractuelles et exécutons le contrat. La facturation et les réclamations relèvent de nos obligations légales. Notre intérêt légitime à répondre aux demandes professionnelles, assurer la sécurité, prévenir les abus et régler les litiges justifie la conservation des messages, journaux techniques, changements de statut et incidents. Notre équipe décide des réservations."],
      ["Position et lien privé", "Le lien donne accès au statut du trajet. Gardez-le confidentiel. Lors d’une alerte, vous pouvez consentir à un partage ponctuel de votre position. Retirez cette autorisation dans les réglages sans effet rétroactif. À défaut, la dernière position connue du véhicule peut être enregistrée. Le signalement ne contacte pas les secours."],
      ["Destinataires", "Personnel autorisé, chauffeur attribué, partenaires convenus et prestataires d’hébergement, de base de données et d’e-mail (Vercel, Neon, Resend) reçoivent les données nécessaires. Le fournisseur de carte peut voir votre adresse IP. Les transferts hors EEE nécessitent une décision d’adéquation ou des garanties comme les clauses contractuelles types. Demandez-nous les détails et une copie des garanties."],
      ["Conservation et droits", "Les données sont supprimées ou anonymisées après traitement de la demande, réalisation du trajet et expiration des délais légaux et de recours. Contactez-nous pour exercer vos droits d’accès, rectification, effacement, limitation, portabilité ou opposition liée à votre situation. Vous pouvez saisir l’AZOP en Croatie ou votre autorité de protection des données."]
    ],
    terms: [
      ["Demande et confirmation", "L’accusé automatique ne garantit pas la disponibilité. Vérifiez les dates, heures locales, adresses, bagages et passagers pour chaque trajet. Prévenez-nous dès que votre vol change."],
      ["Prix et paiement", "Sauf mention d’un total, les prix sont en euros par véhicule et par trajet. Nous convenons de la disponibilité, du prix final, des suppléments, du paiement et des éventuelles conditions d’annulation avant confirmation écrite. Aucun débit en ligne."],
      ["Modifications et annulations", "Utilisez le lien privé ou envoyez votre demande avec la référence par e-mail. Pour tout changement urgent, appelez-nous. Vérifiez notre confirmation pour chaque trajet."],
      ["Réclamations écrites", "Envoyez vos coordonnées et une description par e-mail ou courrier à l’adresse ci-dessous. Nous accusons réception et répondons par écrit dans les 15 jours suivant la réception. Vos droits légaux restent inchangés."]
    ]
  }
} satisfies Record<Lang, Record<"privacy" | "terms", [string,string][]>>;
